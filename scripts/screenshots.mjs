// Takes new homepage screenshots of the four projects.
// All: node scripts/screenshots.mjs     One: node scripts/screenshots.mjs phoenix
import { join } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

const SITES = {
  phoenix: "https://phoenix-racing-website.vercel.app/",
  applytrack: "https://applytrack-gamma-self.vercel.app/",
  "focus-desk": "https://focus-desk-xi.vercel.app/",
  attendly: "https://bunkwise-blond.vercel.app/",
};
const only = process.argv.slice(2);
const options = { headless: false, args: ["--hide-scrollbars"] };
const browser = await chromium.launch({ ...options, channel: "msedge" })
  .catch(() => chromium.launch({ ...options, channel: "chrome" }));

for (const [name, url] of Object.entries(SITES)) {
  if (only.length && !only.includes(name)) continue;
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
  try {
    // Skips the Phoenix opening
    await context.addInitScript(() => { try { localStorage.setItem("opened", "1"); } catch {} });
    const page = await context.newPage();
    await page.goto(url, { timeout: 90000, waitUntil: "load" });
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(4000);
    const picture = await page.screenshot({ type: "png" });
    await sharp(picture).resize(1600, 1000).webp({ quality: 86 })
      .toFile(join(process.cwd(), "public", "projects", `${name}.webp`));
    console.log(`saved ${name}.webp`);
  } catch (error) {
    console.error(`${name} failed: ${error.message.split("\n")[0]}`);
  }
  await context.close();
}
await browser.close();