// Records the eight Phoenix clips. Run: node scripts/record-phoenix.mjs
// One clip only: node scripts/record-phoenix.mjs car
// Your local copy: node scripts/record-phoenix.mjs http://localhost:3000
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
const LONG = { timeout: 90000 };
const HIDE = `
  .pl-skip { visibility: hidden !important; }
  html:not(.clip-opening) .site-header, .s3d-play { display: none !important; }
  .ix-label, .cs-pick, .cs-head { opacity: 0 !important; }
`;

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

const open = async (page, path, scene) => {
  await page.goto(BASE + path, LONG);
  await page.waitForFunction(() => document.documentElement.classList.contains("is-loaded"), null, LONG);
  if (scene) await page.waitForSelector(`#${scene}.is-ready`, { ...LONG, state: "attached" });
  await page.evaluate(() => document.documentElement.classList.add("tour-off"));
};

// Scrolls a 3D scene from one stop to another
const glide = (page, id, from, to, ms) =>
  page.evaluate(({ id, from, to, ms }) => new Promise((done) => {
    const el = document.getElementById(id);
    const last = el.querySelectorAll(".s3d-stop").length - 1;
    const top = scrollY + el.getBoundingClientRect().top;
    const y = (stop) => top + ((el.offsetHeight - innerHeight) * stop) / last;
    const start = performance.now();
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - start) / ms));
      scrollTo(0, y(from) + (y(to) - y(from)) * ((1 - Math.cos(Math.PI * k)) / 2));
      if (k < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  }), { id, from, to, ms });

const centre = (page, selector) =>
  page.evaluate((s) => {
    const box = document.querySelector(s).getBoundingClientRect();
    scrollTo(0, scrollY + box.top + box.height / 2 - innerHeight / 2);
  }, selector);

const press = (page, selector, index = 0) =>
  page.evaluate(({ selector, index }) => document.querySelectorAll(selector)[index].click(), { selector, index });

// crop: [x, y, size] in page pixels. loop: play forwards, then backwards.
const RIGHT = [540, 0, 900];
const SHOTS = {
  opening: {
    size: [900, 900], crop: [0, 0, 900],
    async run(page, clip) {
      await page.goto(`${BASE}/contact`, LONG);
      await clip.start();
      await page.goto(`${BASE}/?intro`, LONG);
      await page.evaluate(() => document.documentElement.classList.add("clip-opening"));
      await page.waitForFunction(() => {
        const label = document.querySelector(".pl-label");
        return label && Number(getComputedStyle(label).opacity) > 0.05;
      }, null, LONG);
      clip.mark();
      await page.waitForFunction(() => document.documentElement.classList.contains("intro-seen"), null, LONG);
      await wait(900);
    },
  },
  car: {
    size: [1440, 900], crop: RIGHT, loop: true,
    async run(page, clip) {
      await open(page, "/ashwath", "car-3d");
      await glide(page, "car-3d", 2.1, 2.1, 50);
      await wait(1800);
      await clip.start();
      await glide(page, "car-3d", 2.1, 3.24, 3800);
      await wait(1000);
    },
  },
  chain: {
    size: [1440, 900], crop: RIGHT,
    async run(page, clip) {
      await open(page, "/ashwath", "car-3d");
      await glide(page, "car-3d", 4.2, 4.2, 50);
      await wait(2200);
      await clip.start();
      await wait(6000);
    },
  },
  battery: {
    size: [1440, 900], crop: RIGHT, loop: true,
    async run(page, clip) {
      await open(page, "/ashwath", "tsac-3d");
      await glide(page, "tsac-3d", 0.02, 0.02, 50);
      await wait(2200);
      await clip.start();
      await glide(page, "tsac-3d", 0.02, 2.24, 5200);
      await wait(1000);
    },
  },
  drawings: {
    size: [900, 900], crop: [133, 133, 634],
    async run(page, clip) {
      await open(page, "/ashwath");
      await clip.start();
      await centre(page, ".ix-drive .ia-sheet");
      clip.mark();
      await wait(6000);
    },
  },
  names: {
    size: [1440, 900], crop: [54, 20, 860],
    async run(page, clip) {
      await open(page, "/garage");
      await centre(page, ".cs");
      await wait(1500);
      await clip.start();
      await wait(1000);
      await press(page, ".cs-arrow", 1);
      await wait(2500);
      await press(page, ".cs-arrow", 1);
      await wait(2500);
    },
  },
  crew: {
    size: [900, 900], crop: [0, 0, 900],
    async run(page, clip) {
      await open(page, "/crew");
      await centre(page, ".dw-orbit");
      await wait(3000);
      await clip.start();
      await wait(700);
      for (const n of [1, 3, 5]) {
        await press(page, ".dw-node", n);
        await wait(1500);
      }
      await press(page, ".dw-all");
      await wait(900);
    },
  },
  phone: {
    size: [390, 844], phone: true, loop: true,
    async run(page, clip) {
      await open(page, "/ashwath", "car-3d");
      await wait(1500);
      await clip.start();
      await glide(page, "car-3d", 0, 1.24, 4500);
      await wait(900);
    },
  },
};

function makeClip(page) {
  const frames = [];
  let cdp, from = 0;
  return {
    async start() {
      cdp = await page.context().newCDPSession(page);
      cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
        frames.push({ data, at: metadata.timestamp ?? Date.now() / 1000 });
        cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
      });
      await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, everyNthFrame: 1 });
      from = Date.now() / 1000;
    },
    mark() { from = Date.now() / 1000; },
    async stop() {
      const end = Date.now() / 1000;
      await cdp.send("Page.stopScreencast");
      const first = Math.max(0, frames.findLastIndex((f) => f.at <= from));
      const kept = frames.slice(first);
      if (kept.length < 10) throw new Error("Too few frames. Keep the browser window open and visible.");
      kept[0].at = Math.max(kept[0].at, from);
      return { frames: kept, end };
    },
  };
}

function encode(name, shot, { frames, end }) {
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

    const [w, h] = shot.size;
    const [x, y, size] = shot.crop ?? [0, 0, 0];
    const shape = shot.phone
      ? "scale=-2:648,pad=720:720:(ow-iw)/2:(oh-ih)/2:color=0xff7444"
      : `crop=iw*${size / w}:ih*${size / h}:iw*${x / w}:ih*${y / h},scale=720:720`;
    const filter = shot.loop
      ? `[0:v]fps=30,${shape},setsar=1,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1[v]`
      : `[0:v]fps=30,${shape},setsar=1[v]`;
    execFileSync(ffmpeg, [
      "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "list.txt",
      "-filter_complex", filter, "-map", "[v]", "-an", "-c:v", "libx264", "-preset", "slow",
      "-crf", "25", "-pix_fmt", "yuv420p", "-movflags", "+faststart", join(OUT, `${name}.mp4`),
    ], { cwd: dir, stdio: "inherit" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const launch = async () => {
  const options = { headless: false, args: ["--hide-scrollbars", "--disable-backgrounding-occluded-windows"] };
  try { return await chromium.launch({ ...options, channel: "msedge" }); }
  catch { return chromium.launch({ ...options, channel: "chrome" }); }
};

mkdirSync(OUT, { recursive: true });
const browser = await launch();
const failed = [];
for (const [name, shot] of Object.entries(SHOTS)) {
  if (ONLY.length && !ONLY.includes(name)) continue;
  console.log(`Recording ${name}...`);
  const context = await browser.newContext({
    viewport: { width: shot.size[0], height: shot.size[1] },
    deviceScaleFactor: 1, reducedMotion: "no-preference",
    isMobile: !!shot.phone, hasTouch: !!shot.phone,
  });
  try {
    await context.addInitScript((css) => {
      document.addEventListener("DOMContentLoaded", () => {
        if (location.pathname === "/") document.documentElement.classList.add("clip-opening");
        const style = document.createElement("style");
        style.textContent = css;
        document.head.append(style);
      });
    }, HIDE);
    const page = await context.newPage();
    const clip = makeClip(page);
    await shot.run(page, clip);
    encode(name, shot, await clip.stop());
    console.log(`  saved ${name}.mp4`);
  } catch (error) {
    failed.push(name);
    console.error(`  ${name} failed:`, error.message);
  }
  await context.close();
}
await browser.close();
console.log(failed.length ? `Try again: node scripts/record-phoenix.mjs ${failed.join(" ")}` : "All done.");