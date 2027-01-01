// Records only the chain and the three drawings.
// Both: node scripts/record-two.mjs     One: node scripts/record-two.mjs drawings
// Your local copy: node scripts/record-two.mjs http://localhost:3000
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ffmpeg from "ffmpeg-static";
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const BASE = (args.find((a) => a.startsWith("http")) ?? "https://phoenix-racing-website.vercel.app").replace(/\/$/, "");
const ONLY = args.filter((a) => !a.startsWith("http"));
const OUT = join(process.cwd(), "public", "work", "phoenix");
const TRIES = 4;
const LONG = { timeout: 180000 };
const CSS = `
  .site-header, .s3d-play { display: none !important; }
  .ia-sheet { aspect-ratio: 1 / 1 !important; }
  .ix-drive .ix-label text { font-size: 34px !important; }
  .ix-tsac text.ix-label-t { font-size: 24px !important; }
`;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function openAshwath(page) {
  await page.goto(`${BASE}/ashwath`, { ...LONG, waitUntil: "load" });
  await page.waitForFunction(() => document.documentElement.classList.contains("is-loaded"), null, LONG);
  await page.evaluate(() => document.documentElement.classList.add("tour-off"));
}

const SHOTS = {
  chain: {
    size: [1440, 900],
    async run(page, clip) {
      await openAshwath(page);
      const state = await page.waitForFunction(() => {
        const list = document.getElementById("car-3d")?.classList;
        return list?.contains("is-ready") ? "ready" : list?.contains("is-flat") ? "flat" : false;
      }, null, LONG);
      if ((await state.jsonValue()) === "flat") throw new Error("the 3D car did not load");
      await page.evaluate(() => {
        const el = document.getElementById("car-3d");
        const last = el.querySelectorAll(".s3d-stop").length - 1;
        scrollTo(0, scrollY + el.getBoundingClientRect().top + ((el.offsetHeight - innerHeight) * 4.24) / last);
      });
      await wait(3000);
      await clip.start();
      await wait(6000);
      return { crop: [540, 0, 900], out: 720, speed: 1 };
    },
  },

  drawings: {
    size: [900, 900],
    async run(page, clip) {
      await openAshwath(page);
      // Every line drawing must be here before we start
      const missing = await page.evaluate(async () => {
        const urls = [...document.querySelectorAll("#drawings image")].map((n) => n.getAttribute("href"));
        const load = (src) => new Promise((done) => {
          const img = new Image();
          img.onload = () => done(null);
          img.onerror = () => done(src);
          img.src = src;
        });
        return (await Promise.all([...new Set(urls)].map(load))).filter(Boolean);
      });
      if (missing.length) throw new Error(`${missing.length} drawing files did not load`);

      // A small resize makes the page measure its scroll positions again
      await page.setViewportSize({ width: 900, height: 880 });
      await wait(800);
      await page.setViewportSize({ width: 900, height: 900 });
      await wait(1200);

      const show = (name) => page.evaluate((n) => {
        const box = document.querySelector(`.${n} .ia-sheet`).getBoundingClientRect();
        scrollTo(0, scrollY + box.top + box.height / 2 - innerHeight / 2);
      }, name);

      await clip.start();
      await show("ix-chassis");
      clip.mark();
      await wait(4200);
      await show("ix-drive");
      await wait(6400);
      await show("ix-tsac");
      await wait(6400);

      const crop = await page.evaluate(() => {
        const box = document.querySelector(".ix-tsac .ia-sheet").getBoundingClientRect();
        return [Math.ceil(box.left), Math.ceil(box.top), Math.floor(Math.min(box.width, box.height)) - 2];
      });
      return { crop, out: 840, speed: 1.35 };
    },
  },
};

function makeClip(page) {
  const frames = [];
  let cdp = null, from = 0;
  return {
    async start() {
      cdp = await page.context().newCDPSession(page);
      cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
        frames.push({ data, at: metadata.timestamp ?? Date.now() / 1000 });
        cdp?.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
      });
      await cdp.send("Page.startScreencast", { format: "jpeg", quality: 94, everyNthFrame: 1 });
      from = Date.now() / 1000;
    },
    mark() { from = Date.now() / 1000; },
    async stop() {
      const end = Date.now() / 1000;
      await this.close();
      const kept = frames.slice(Math.max(0, frames.findLastIndex((f) => f.at <= from)));
      if (kept.length < 10) throw new Error(`only ${kept.length} frames. Keep the browser window visible`);
      kept[0].at = Math.max(kept[0].at, from);
      return { frames: kept, end };
    },
    async close() {
      const old = cdp;
      cdp = null;
      if (!old) return;
      await old.send("Page.stopScreencast").catch(() => {});
      await old.detach().catch(() => {});
    },
  };
}

function encode(name, [w, h], { crop: [x, y, size], out, speed }, { frames, end }) {
  const dir = mkdtempSync(join(tmpdir(), "phoenix-"));
  try {
    const lines = [];
    frames.forEach((frame, i) => {
      const file = `f${String(i).padStart(5, "0")}.jpg`;
      writeFileSync(join(dir, file), Buffer.from(frame.data, "base64"));
      const next = i < frames.length - 1 ? frames[i + 1].at : end;
      lines.push(`file '${file}'`, `duration ${Math.max(0.001, next - frame.at).toFixed(4)}`);
      if (i === frames.length - 1) lines.push(`file '${file}'`);
    });
    writeFileSync(join(dir, "list.txt"), lines.join("\n"));
    const filter = [
      `setpts=PTS/${speed}`, "fps=30",
      `crop=iw*${size / w}:ih*${size / h}:iw*${x / w}:ih*${y / h}`,
      `scale=${out}:${out}`, "setsar=1",
    ].join(",");
    execFileSync(ffmpeg, [
      "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "list.txt", "-vf", filter,
      "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p",
      "-movflags", "+faststart", join(OUT, `${name}.mp4`),
    ], { cwd: dir, stdio: "inherit" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// One browser profile for everything, so a retry doesn't download it all again
const launch = async () => {
  const profile = (channel) => chromium.launchPersistentContext(join(tmpdir(), `phoenix-recorder-${channel}`), {
    channel, headless: false, viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1, reducedMotion: "no-preference",
    args: ["--hide-scrollbars", "--disable-backgrounding-occluded-windows"],
  });
  try { return await profile("msedge"); } catch { return profile("chrome"); }
};

mkdirSync(OUT, { recursive: true });
const context = await launch();
await context.addInitScript((css) => {
  document.addEventListener("DOMContentLoaded", () => {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
  });
}, CSS);

const failed = [];
for (const [name, shot] of Object.entries(SHOTS)) {
  if (ONLY.length && !ONLY.includes(name)) continue;
  let saved = false;
  for (let attempt = 1; attempt <= TRIES && !saved; attempt++) {
    console.log(`Recording ${name}, try ${attempt} of ${TRIES}...`);
    const page = await context.newPage();
    const clip = makeClip(page);
    try {
      await page.setViewportSize({ width: shot.size[0], height: shot.size[1] });
      const how = await shot.run(page, clip);
      encode(name, shot.size, how, await clip.stop());
      saved = true;
      console.log(`  saved ${name}.mp4`);
    } catch (error) {
      console.error(`  did not work: ${error.message.split("\n")[0]}`);
      await clip.close();
      await wait(3000);
    }
    await page.close().catch(() => {});
  }
  if (!saved) failed.push(name);
}
await context.close();
console.log(failed.length ? `Still missing: ${failed.join(", ")}` : "All done.");