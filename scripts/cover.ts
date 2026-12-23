// Takes the picture that a link to the site shows. Needs the site running with `next dev` and Google Chrome.
import { chromium } from "playwright-core";

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2, colorScheme: "light" });
await page.goto(`${process.env.BASE_URL ?? "http://localhost:3000"}/cover`, { waitUntil: "networkidle" });
await page.addStyleTag({ content: "nextjs-portal { display: none; }" });
await page.waitForTimeout(2500); // entrances
await page.screenshot({ path: "public/cover.jpg", type: "jpeg", quality: 90 });
await browser.close();
