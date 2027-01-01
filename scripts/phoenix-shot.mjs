// Takes the Phoenix homepage picture after its opening has finished.
// node scripts/phoenix-shot.mjs        uses whatever moment the video is at
// node scripts/phoenix-shot.mjs 3      uses the video at 3 seconds
import { join } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

const second = process.argv[2] ? Number(process.argv[2]) : null;
const options = { headless: false, args: ["--hide-scrollbars"] };
const browser = await chromium.launch({ ...options, channel: "msedge" })
  .catch(() => chromium.launch({ ...options, channel: "chrome" }));

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
  await page.goto("https://phoenix-racing-website.vercel.app/", { timeout: 90000, waitUntil: "load" });

  console.log("Waiting for the opening to finish...");
  await page.waitForFunction(() => {
    const opening = document.querySelector(".opening");
    const heading = document.querySelector("main h1");
    const finished = !opening || getComputedStyle(opening).display === "none";
    return finished && heading && Number(getComputedStyle(heading).opacity) > 0.95;
  }, null, { timeout: 90000 });
  await page.waitForTimeout(2500);

  if (second !== null) {
    await page.evaluate((time) => new Promise((done) => {
      const video = document.querySelector("video");
      if (!video) return done();
      video.pause();
      video.addEventListener("seeked", () => done(), { once: true });
      video.currentTime = time;
      setTimeout(done, 5000);
    }), second);
    await page.waitForTimeout(500);
  }

  const picture = await page.screenshot({ type: "png" });
  await sharp(picture).resize(1600, 1000).webp({ quality: 86 })
    .toFile(join(process.cwd(), "public", "projects", "phoenix.webp"));
  console.log("saved phoenix.webp");
} catch (error) {
  console.error(`failed: ${error.message.split("\n")[0]}`);
} finally {
  await browser.close();
}