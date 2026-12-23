// Real-browser check: axe, overflow and console errors for each page, width and theme.
// Needs the site running and Google Chrome. BASE_URL, SHOTS (a folder) and PART ("1/3", to split the work) are optional.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";
import { components } from "../content/components.ts";
import { detailPath, sectionNames } from "../content/sections.ts";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const pages = ["/", "/agents", ...sectionNames.map((s) => `/${s}`), ...components.map(detailPath)];
const browser = await chromium.launch({ channel: "chrome" });
const problems: string[] = [];

const check = async (path: string, width: number, theme: "light" | "dark") => {
  const id = `${path} ${width}px ${theme}`;
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("pageerror", (error) => problems.push(`${id}: ${error.message}`));
  page.on("console", (message) => message.type() === "error" && problems.push(`${id}: ${message.text()}`));
  await page.goto(base + path, { waitUntil: "load" });
  if (path === "/") await page.getByRole("button", { name: "Deploy", exact: true }).waitFor();
  await page.waitForTimeout(350); // hydration, and the delayed placeholders of loading tables
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (overflow > 0) problems.push(`${id}: overflows by ${overflow}px`);
  await page.evaluate(axe);
  const violations = await page.evaluate(async () => {
    const result = await (globalThis as any).axe.run();
    return result.violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => n.target.join(" ")).join(", ")}`);
  });
  problems.push(...violations.map((v: string) => `${id}: ${v}`));
  if (process.env.SHOTS) {
    const name = path === "/" ? "home" : path.split("/").pop();
    await page.screenshot({ path: `${process.env.SHOTS}/${name}-${width}-${theme}.png`, fullPage: true });
  }
  await context.close();
};

const jobs = pages.flatMap((path) => [320, 768, 1440].flatMap((width) => (["light", "dark"] as const).map((theme) => () => check(path, width, theme))));
const [part, parts] = (process.env.PART ?? "1/1").split("/").map(Number);
jobs.splice(0, jobs.length, ...jobs.filter((_, index) => index % parts === part - 1));
const total = jobs.length;
await Promise.all(Array.from({ length: 6 }, async () => { for (let job; (job = jobs.shift()); ) await job(); }));

await browser.close();
console.log(problems.length ? problems.join("\n") : `${total} views clean`);
process.exit(problems.length ? 1 : 0);
