// Takes the picture of each component that the MCP server shows to agents.
// Needs the site running and Google Chrome. BASE_URL is optional. Pass names to redo only those.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";
import { components } from "../content/components.ts";
import { detailPath } from "../content/sections.ts";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const only = process.argv.slice(2);
const jobs = components.filter((c) => !only.length || only.includes(c.slug));
const browser = await chromium.launch({ channel: "chrome" });
mkdirSync("mcp/previews", { recursive: true });
await Promise.all(Array.from({ length: 4 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 }, colorScheme: "light" });
  for (let c; (c = jobs.shift()); ) {
    await page.goto(base + detailPath(c), { waitUntil: "load" });
    await page.addStyleTag({ content: "nextjs-portal { display: none; }" });
    await page.waitForTimeout(1500); // entrances
    await page.locator(".states .stage").first().screenshot({ path: `mcp/previews/${c.slug}.jpg`, type: "jpeg", quality: 72 });
  }
}));
await browser.close();
