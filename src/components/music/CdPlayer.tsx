"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import type { RefObject } from "react";

export type MusicTrack = {
  id: string;
  title: string;
  artist: string;
  cover: string;
  color: string;
  hasCover: boolean;
};

type Signed = { url: string; expiresAt: number };

const fresh = (signed: Signed | undefined): signed is Signed =>
  !!signed && Date.now() < signed.expiresAt;

const isNotAllowed = (error: unknown) =>
  error instanceof Error && error.name === "NotAllowedError";

function initials(title: string) {
  return title.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
}

function DiscArt({ track, clipId }: { track: MusicTrack; clipId: string }) {
  return (
    <svg className="cd-art" viewBox="0 0 100 100" aria-hidden="true">
      <defs><clipPath id={clipId}><circle cx="50" cy="50" r="24" /></clipPath></defs>
      <circle cx="50" cy="50" r="49" fill="#1d1d1e" />
      {track.hasCover ? (
        <image href={track.cover} x="26" y="26" width="48" height="48" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clipId})`} />
      ) : (
        <>
          <circle cx="50" cy="50" r="24" fill={track.color} />
          <text x="50" y="56" textAnchor="middle" fill="var(--paper)" className="display" fontSize="18">{initials(track.title)}</text>
        </>
      )}
      <circle cx="50" cy="50" r="4" fill="var(--ink)" />
    </svg>
  );
}

function BaseDiscArt({ text, rotorRef }: { text: string; rotorRef: RefObject<SVGGElement | null> }) {
  return (
    <svg className="cd-base-art" viewBox="0 0 200 200" aria-hidden="true">
      <defs><path id="cd-player-ring" d="M 100 100 m -80 0 a 80 80 0 1 1 160 0 a 80 80 0 1 1 -160 0" /></defs>
      <g ref={rotorRef} className="cd-base-rotor">
        <circle cx="100" cy="100" r="98" fill="var(--paper)" />
        <text fill="var(--ink)" fontFamily="var(--font-geist-mono)" fontSize="12.5" letterSpacing=".1em">
          <textPath href="#cd-player-ring" textLength="496" lengthAdjust="spacing">{text}</textPath>
        </text>
      </g>
    </svg>
  );
}

function FlightCopy({ source, hero, className, offsetX = 0 }: { source: Element; hero: HTMLElement; className: string; offsetX?: number }) {
  const rect = source.getBoundingClientRect();
  const heroRect = hero.getBoundingClientRect();
  const sourceSvg = source.matches("svg") ? source : source.querySelector("svg");
  if (!sourceSvg) return null;
  const copy = sourceSvg.cloneNode(true) as SVGSVGElement;
  copy.classList.add("cd-flight-art");
  const node = document.createElement("div");
  node.className = className;
  node.style.left = `${rect.left - heroRect.left + offsetX}px`;
  node.style.top = `${rect.top - heroRect.top}px`;
  node.style.width = `${rect.width}px`;
  node.style.height = `${rect.height}px`;
  node.appendChild(copy);
  hero.appendChild(node);
  return node;
}

export function CdPlayer({ tracks, baseText, volume }: { tracks: MusicTrack[]; baseText: string; volume: number }) {
  const heroRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLDivElement>(null);
  const baseRecordRef = useRef<HTMLDivElement>(null);
  const baseDiscSpinRef = useRef<HTMLDivElement>(null);
  const rotorRef = useRef<SVGGElement>(null);
  const slotRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentRef = useRef<number | null>(null);
  const audioTrackIdRef = useRef<string | null>(null);
  const playingRef = useRef(false);
  const lockRef = useRef(false);
  const signed = useRef(new Map<string, Signed>());
  const pendingUrls = useRef(new Map<string, Promise<string>>());
  const retriedTrackRef = useRef<string | null>(null);
  const resumeAfterRefreshRef = useRef(false);
  const pendingResumeAtRef = useRef<number | null>(null);
  const unlockingRef = useRef(false);
  const unlockPromiseRef = useRef<Promise<void> | null>(null);
  const reduced = useReducedMotion();
  const [current, setCurrent] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [baseVisible, setBaseVisible] = useState(false);
  const [ejected, setEjected] = useState<number | null>(null);
  const [touchTooltip, setTouchTooltip] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const tooltipTimer = useRef<number | null>(null);

  const changePlaying = useCallback((value: boolean) => {
    playingRef.current = value;
    setPlaying(value);
  }, []);

  const getUrl = useCallback(async (id: string, force = false): Promise<string> => {
    const hit = signed.current.get(id);
    if (!force && fresh(hit)) return hit.url;
    if (!force) {
      const pending = pendingUrls.current.get(id);
      if (pending) return pending;
    }

    const request = fetch(`/api/music/${encodeURIComponent(id)}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`music ${response.status}`);
        const data = await response.json() as Signed;
        if (typeof data.url !== "string" || !data.url || !Number.isFinite(data.expiresAt) || data.expiresAt <= Date.now()) {
          throw new Error("Invalid signed link");
        }
        const existing = signed.current.get(id);
        if (!existing || data.expiresAt > existing.expiresAt) signed.current.set(id, data);
        return data.url;
      });

    if (!force) pendingUrls.current.set(id, request);
    try {
      return await request;
    } finally {
      if (pendingUrls.current.get(id) === request) pendingUrls.current.delete(id);
    }
  }, []);

  useEffect(() => {
    void Promise.allSettled(tracks.map((track) => getUrl(track.id)));
    const refresh = window.setInterval(() => {
      const expiring = tracks.filter((track) => {
        const cached = signed.current.get(track.id);
        return cached && cached.expiresAt - Date.now() <= 10 * 60 * 1000;
      });
      void Promise.allSettled(expiring.map((track) => getUrl(track.id, true)));
    }, 50 * 60 * 1000);
    return () => window.clearInterval(refresh);
  }, [getUrl, tracks]);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audio.volume = volume;
    audioRef.current = audio;
    audio.onplaying = () => {
      retriedTrackRef.current = null;
      if (!unlockingRef.current) {
        resumeAfterRefreshRef.current = false;
        pendingResumeAtRef.current = null;
        changePlaying(true);
      }
    };
    audio.onended = () => {
      const index = currentRef.current;
      changePlaying(false);
      resumeAfterRefreshRef.current = false;
      audio.currentTime = 0;
      if (index !== null) setAnnouncement(`${tracks[index].title} finished`);
    };
    audio.onerror = () => {
      if (audio.error?.code === 1) return;
      const id = audioTrackIdRef.current;
      const index = tracks.findIndex((track) => track.id === id);
      if (!id || index < 0) return;
      const shouldResume = playingRef.current || resumeAfterRefreshRef.current;
      changePlaying(false);
      if (retriedTrackRef.current === id) {
        resumeAfterRefreshRef.current = false;
        setAnnouncement(`Couldn't play ${tracks[index].title}`);
        return;
      }

      retriedTrackRef.current = id;
      const resumeAt = pendingResumeAtRef.current ?? audio.currentTime;
      resumeAfterRefreshRef.current = shouldResume;
      void getUrl(id, true).then((url) => {
        if (audioTrackIdRef.current !== id) return;
        audio.pause();
        audio.muted = false;
        audio.addEventListener("loadedmetadata", () => {
          if (audioTrackIdRef.current !== id) return;
          try {
            audio.currentTime = Number.isFinite(resumeAt)
              ? Math.min(resumeAt, Number.isFinite(audio.duration) ? audio.duration : resumeAt)
              : 0;
          } catch {
            pendingResumeAtRef.current = null;
            resumeAfterRefreshRef.current = false;
            changePlaying(false);
            setAnnouncement(`Couldn't play ${tracks[index].title}`);
            return;
          }
          if (!shouldResume) {
            pendingResumeAtRef.current = null;
            resumeAfterRefreshRef.current = false;
            return;
          }
          void audio.play().then(() => {
            pendingResumeAtRef.current = null;
            resumeAfterRefreshRef.current = false;
            changePlaying(true);
            setAnnouncement(`Now playing: ${tracks[index].title} by ${tracks[index].artist}`);
          }).catch((error: unknown) => {
            pendingResumeAtRef.current = null;
            resumeAfterRefreshRef.current = false;
            changePlaying(false);
            setAnnouncement(isNotAllowed(error)
              ? `Tap play to start ${tracks[index].title}`
              : `Couldn't play ${tracks[index].title}`);
          });
        }, { once: true });
        audio.src = url;
        audio.load();
      }).catch(() => {
        if (audioTrackIdRef.current !== id) return;
        pendingResumeAtRef.current = null;
        resumeAfterRefreshRef.current = false;
        changePlaying(false);
        setAnnouncement(`Couldn't play ${tracks[index].title}`);
      });
    };
    return () => {
      audio.pause();
      audio.onplaying = null;
      audio.onended = null;
      audio.onerror = null;
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;
      if (tooltipTimer.current !== null) window.clearTimeout(tooltipTimer.current);
    };
  }, [changePlaying, getUrl, tracks, volume]);

  const playTrack = useCallback(async (index: number) => {
    const audio = audioRef.current;
    if (!audio) throw new Error("Audio is not available");
    const track = tracks[index];
    if (!track) throw new Error("Unknown track");
    const unlock = unlockPromiseRef.current;
    if (unlock) await unlock;
    unlockPromiseRef.current = null;
    if (currentRef.current !== index) return;

    audio.pause();
    audio.muted = false;
    try {
      const url = await getUrl(track.id);
      if (currentRef.current !== index) return;
      audioTrackIdRef.current = track.id;
      resumeAfterRefreshRef.current = true;
      audio.src = url;
      retriedTrackRef.current = null;
      resumeAfterRefreshRef.current = false;
      pendingResumeAtRef.current = null;
      await audio.play();
      if (currentRef.current === index) {
        changePlaying(true);
        resumeAfterRefreshRef.current = false;
        setAnnouncement(`Now playing: ${track.title} by ${track.artist}`);
      }
    } catch (error) {
      if (currentRef.current !== index) return;
      changePlaying(false);
      if (isNotAllowed(error) || retriedTrackRef.current !== track.id) {
        resumeAfterRefreshRef.current = false;
      }
      setAnnouncement(isNotAllowed(error)
        ? `Tap play to start ${track.title}`
        : `Couldn't play ${track.title}`);
    }
  }, [changePlaying, getUrl, tracks]);

  const prepareTrackFromGesture = useCallback((index: number, track: MusicTrack) => {
    const audio = audioRef.current;
    if (!audio) return;
    const cached = signed.current.get(track.id);
    unlockingRef.current = false;
    unlockPromiseRef.current = null;
    audioTrackIdRef.current = track.id;
    retriedTrackRef.current = null;
    resumeAfterRefreshRef.current = false;
    pendingResumeAtRef.current = null;

    if (fresh(cached)) {
      audio.src = cached.url;
      audio.muted = true;
      unlockingRef.current = true;
      const unlock = audio.play().then(() => {
        if (audioTrackIdRef.current !== track.id) return;
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
      }).catch(() => {
        if (audioTrackIdRef.current === track.id) audio.muted = false;
      }).finally(() => {
        if (audioTrackIdRef.current === track.id) unlockingRef.current = false;
      });
      unlockPromiseRef.current = unlock;
      return;
    }

    void getUrl(track.id).then((url) => {
      if (currentRef.current !== index || audioTrackIdRef.current !== track.id) return;
      audio.src = url;
    }).catch(() => {});
  }, [getUrl]);

  const chooseTrack = useCallback(async (index: number, slot: HTMLButtonElement | null) => {
    if (lockRef.current || !slot || currentRef.current === index) return;
    const selectedTrack = tracks[index];
    if (!selectedTrack) return;
    const hero = heroRef.current;
    const base = baseRef.current;
    const oldIndex = currentRef.current;
    const baseRect = baseRecordRef.current?.getBoundingClientRect();
    const baseArt = baseRecordRef.current?.querySelector("svg");
    const slotArt = slot.querySelector("svg");
    if (!hero || !base || !slotArt) return;

    lockRef.current = true;
    audioRef.current?.pause();
    changePlaying(false);
    retriedTrackRef.current = null;
    resumeAfterRefreshRef.current = false;
    pendingResumeAtRef.current = null;
    setAnnouncement("");

    if (oldIndex !== null && baseRect && baseArt) {
      setBaseVisible(false);
      setEjected(oldIndex);
    }
    currentRef.current = index;
    setCurrent(index);
    setBaseVisible(false);
    prepareTrackFromGesture(index, selectedTrack);

    if (reduced) {
      setBaseVisible(true);
      const fade = baseRecordRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
      if (fade) await fade.finished;
      lockRef.current = false;
      await playTrack(index);
      return;
    }

    const flightPromises: Promise<unknown>[] = [];
    if (oldIndex !== null && baseRect && baseArt) {
      const oldSlot = slotRefs.current[oldIndex];
      if (oldSlot) {
        const oldRect = oldSlot.getBoundingClientRect();
        const eject = FlightCopy({ source: baseArt, hero, className: "cd-flight-eject" });
        if (eject) {
          const dx = oldRect.left - baseRect.left;
          const dy = oldRect.top - baseRect.top;
          const animation = eject.animate([
            { transform: "translate(0,0) scale(1) rotate(0deg)", offset: 0 },
            { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 40}px) scale(.84) rotate(-160deg)`, offset: 0.5 },
            { transform: `translate(${dx}px,${dy}px) scale(${100 / 148}) rotate(-300deg)`, offset: 1 },
          ], { duration: 620, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
          flightPromises.push(animation.finished.finally(() => {
            eject.remove();
            setEjected(null);
          }));
        }
      }
    }

    await new Promise<void>((resolve) => window.setTimeout(resolve, oldIndex === null ? 0 : 180));
    const baseNow = base.getBoundingClientRect();
    const sourceRect = slot.getBoundingClientRect();
    const mobileSlideOffset = window.matchMedia("(max-width: 899px)").matches ? -36 : -46;
    const offsetX = window.matchMedia("(hover: none)").matches && !slot.matches(":hover, :focus-visible") ? mobileSlideOffset : 0;
    const sourceLeft = sourceRect.left + offsetX;
    const dx = baseNow.left + baseNow.width / 2 - (sourceLeft + sourceRect.width / 2);
    const dy = baseNow.top + baseNow.height / 2 - (sourceRect.top + sourceRect.height / 2);
    const insert = FlightCopy({ source: slotArt, hero, className: "cd-flight-insert", offsetX });
    if (insert) {
      const animation = insert.animate([
        { transform: "translate(0,0) scale(1) rotate(0deg)", offset: 0 },
        { transform: `translate(${dx * 0.55}px,${dy - 70}px) scale(1.48,1.12) rotate(210deg)`, offset: 0.55 },
        { transform: `translate(${dx}px,${dy}px) scale(1.48,1.05) rotate(330deg)`, offset: 0.85 },
        { transform: `translate(${dx}px,${dy}px) scale(1.48) rotate(360deg)`, offset: 1 },
      ], { duration: 900, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" });
      flightPromises.push(animation.finished.finally(() => insert.remove()));
    }

    await Promise.all(flightPromises);
    setBaseVisible(true);
    const settle = baseRecordRef.current?.animate(
      [
        { transform: "translate(-50%,-50%) scale(1.06)" },
        { transform: "translate(-50%,-50%) scale(.97)" },
        { transform: "translate(-50%,-50%) scale(1)" },
      ],
      { duration: 300, easing: "ease-out" },
    );
    if (settle) await settle.finished;
    lockRef.current = false;

    if (window.matchMedia("(hover: none)").matches) {
      setTouchTooltip(index);
      if (tooltipTimer.current !== null) window.clearTimeout(tooltipTimer.current);
      tooltipTimer.current = window.setTimeout(() => setTouchTooltip(null), 1500);
    }
    await playTrack(index);
  }, [changePlaying, playTrack, prepareTrackFromGesture, reduced, tracks]);

  const togglePlayback = useCallback(async () => {
    if (currentRef.current === null) {
      if (tracks[0]) await chooseTrack(0, slotRefs.current[0]);
      return;
    }
    const audio = audioRef.current;
    const track = tracks[currentRef.current];
    if (!audio || !track) return;
    if (playingRef.current) {
      audio.pause();
      changePlaying(false);
      resumeAfterRefreshRef.current = false;
      setAnnouncement("Paused");
    } else {
      try {
        const resumeAt = audio.currentTime;
        const cached = signed.current.get(track.id);
        if (!fresh(cached)) {
          resumeAfterRefreshRef.current = true;
          pendingResumeAtRef.current = resumeAt;
          const url = await getUrl(track.id, true);
          if (currentRef.current === null || tracks[currentRef.current]?.id !== track.id) return;
          audioTrackIdRef.current = track.id;
          audio.addEventListener("loadedmetadata", () => {
            if (audioTrackIdRef.current !== track.id) return;
            try {
              audio.currentTime = Number.isFinite(resumeAt)
                ? Math.min(resumeAt, Number.isFinite(audio.duration) ? audio.duration : resumeAt)
                : 0;
              pendingResumeAtRef.current = null;
            } catch {
              pendingResumeAtRef.current = null;
            }
          }, { once: true });
          audio.src = url;
          audio.load();
        }
        audio.muted = false;
        resumeAfterRefreshRef.current = true;
        await audio.play();
        changePlaying(true);
        resumeAfterRefreshRef.current = false;
        setAnnouncement(`Now playing: ${track.title} by ${track.artist}`);
      } catch (error) {
        changePlaying(false);
        if (isNotAllowed(error) || retriedTrackRef.current !== track.id) {
          resumeAfterRefreshRef.current = false;
        }
        setAnnouncement(isNotAllowed(error)
          ? `Tap play to start ${track.title}`
          : `Couldn't play ${track.title}`);
      }
    }
  }, [changePlaying, chooseTrack, getUrl, tracks]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    let frame = 0;
    let previous = 0;
    let active = false;
    let cdSpeed = 0;
    let baseAngle = 0;
    let discAngle = 0;
    const stop = () => {
      active = false;
      cancelAnimationFrame(frame);
    };
    const tick = (time: number) => {
      if (!active || document.visibilityState === "hidden") return;
      const dt = previous ? Math.min((time - previous) / 1000, 0.05) : 0;
      previous = time;
      if (!reduced) {
        baseAngle = (baseAngle + dt * 18) % 360;
        const target = playingRef.current ? 120 : 0;
        cdSpeed += (target - cdSpeed) * Math.min(1, dt * 3);
        discAngle = (discAngle + cdSpeed * dt) % 360;
        if (rotorRef.current) rotorRef.current.style.transform = `rotate(${baseAngle}deg)`;
        if (baseDiscSpinRef.current) baseDiscSpinRef.current.style.transform = `rotate(${discAngle}deg)`;
      } else {
        cdSpeed = 0;
      }
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (active || document.visibilityState === "hidden") return;
      active = true;
      previous = 0;
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting ? start() : stop());
    observer.observe(hero);
    const onVisibility = () => document.visibilityState === "hidden" ? stop() : start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced]);

  const currentTrack = current === null ? null : tracks[current];

  return (
    <div ref={heroRef} className="hero-player-area" aria-label="Music player">
      <div className="cd-base" ref={baseRef}>
        <BaseDiscArt text={baseText} rotorRef={rotorRef} />
        {currentTrack ? (
          <>
            <div className={`cd-base-record ${baseVisible ? "visible" : ""}`} ref={baseRecordRef}>
              <div className="cd-base-record-spin" ref={baseDiscSpinRef}>
                <DiscArt track={currentTrack} clipId={`base-${currentTrack.id}`} />
              </div>
            </div>
            {touchTooltip === current && <span className="cd-base-tooltip"><strong className="display">{currentTrack.title}</strong><small>{currentTrack.artist}</small></span>}
            <button type="button" className={`cd-center-control ${playing ? "is-playing" : ""}`} aria-label={playing ? "Pause" : "Play"} onClick={() => void togglePlayback()}>
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="11" fill="var(--hot)" />
                {playing ? <path d="M45 44h4v12h-4zM51 44h4v12h-4z" fill="var(--ink)" /> : <path d="M47 44 47 56 57 50Z" fill="var(--ink)" />}
              </svg>
            </button>
          </>
        ) : (
          <button type="button" className="cd-center-control cd-empty-control" aria-label={`Play ${tracks[0].title}`} onClick={() => void togglePlayback()}>
            <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="2.25" fill="var(--hot)" /></svg>
          </button>
        )}
      </div>
      <div className="cd-stack" aria-label="Choose a track">
        {tracks.map((track, index) => {
          const empty = index === current || index === ejected;
          return (
            <button
              ref={(node) => { slotRefs.current[index] = node; }}
              type="button"
              key={track.id}
              className={`cd-stack-button ${empty ? "empty-slot" : ""}`}
              style={{ top: `calc(${index} * var(--cd-stack-step))`, zIndex: index + 1 }}
              aria-label={`Load ${track.title} by ${track.artist}`}
              aria-hidden={empty || undefined}
              tabIndex={empty ? -1 : 0}
              disabled={empty}
              onClick={() => void chooseTrack(index, slotRefs.current[index])}
            >
              <DiscArt track={track} clipId={`stack-${track.id}`} />
              <span className="cd-tooltip">
                <strong className="display">{track.title}</strong>
                <small className="label">{track.artist}</small>
              </span>
            </button>
          );
        })}
      </div>
      <span className="visually-hidden" aria-live="polite">{announcement}</span>
    </div>
  );
}
