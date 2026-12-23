// Films the real components for social posts: exactly 60 frames a second, however slow the computer is.
// Needs the site running with `next dev`, Google Chrome and ffmpeg. Usage: node scripts/film.ts <folder> [shot…]
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium, type Locator, type Page } from "playwright-core";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const [folder, ...only] = process.argv.slice(2);
if (!folder) throw new Error("Say where to save the videos");
mkdirSync(folder, { recursive: true });

type Spot = [x: number, y: number] | Locator;
type Hand = { page: Page; to: (spot: Spot, seconds?: number) => void; click: () => void; down: () => void; up: () => void; type: (text: string, seconds?: number) => void; press: (key: string) => void };
type Act = [at: number, act: (hand: Hand) => void];
const wide = { width: 1280, height: 720 };
const square = { width: 720, height: 720 };
const named = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).last();

/** Learns, hatches, speaks and gets a name. The pace is 1 for the calm version. */
const raise = (start: number, pace: number): Act[] => [
  [start, ({ page, to }) => to(page.getByLabel("Address of a site"), 0.7 * pace)],
  [start + 0.75 * pace, ({ click }) => click()],
  [start + 0.9 * pace, ({ type }) => type("acme.com", 0.6 * pace)],
  [start + 1.700 * pace, ({ press }) => press("Enter")],
];
const shots: Record<string, { size: typeof wide; acts: Act[]; still?: number[] }> = {
  launch: {
    size: wide,
    still: [2.400, 14.700, 26.600, 34, 42.8],
    acts: [
      [1.200, ({ to }) => to([300, 250], 0.01)], [1.300, ({ to }) => to([980, 330], 1.600)],
      [5.950, ({ page, to }) => to(named(page, /^Allow/), 0.9)], [7, ({ click }) => click()], [7.500, ({ to }) => to([1130, 660], 0.9)],
      [10.8, ({ to }) => to([1240, 700], 1)],
      ...raise(21, 0.62),
      [23.85, ({ page, to }) => to(named(page, "Continue"), 0.6)], [24.55, ({ click }) => click()],
      [25.3, ({ page, to }) => to(page.getByText("Playful, with a wink"), 0.55)], [25.9, ({ click }) => click()],
      [28.7, ({ to }) => to([330, 420], 0.8)], [29.5, ({ to }) => to([900, 420], 1.400)], [31.4, ({ to }) => to([340, 430], 1)], [32.5, ({ to }) => to([980, 430], 2)],
      [35.4, ({ to }) => to([820, 420], 0.6)], [36.05, ({ down }) => down()], [36.1, ({ to }) => to([330, 430], 0.45)], [36.56, ({ up }) => up()],
      [39.6, ({ to }) => to([700, 520], 0.9)], [40.6, ({ to }) => to([1190, 330], 1.8)], [42.4, ({ to }) => to([760, 420], 1)],
    ],
  },
  watch: { size: square, still: [3.900], acts: [[2.300, ({ to }) => to([600, 640], 0.01)], [2.800, ({ page, to }) => to(named(page, /^Allow/), 1.100)], [4.600, ({ click }) => click()], [5.200, ({ to }) => to([640, 610], 1)]] },
  router: { size: wide, still: [6.800], acts: [[7.200, ({ to }) => to([1180, 690], 0.01)], [7.900, ({ page, to }) => to(named(page, "Move I want to talk to a person"), 0.9)], [9, ({ click }) => click()], [9.450, ({ page, to }) => to(page.getByRole("menuitem", { name: "It’s for Helper" }), 0.6)], [10.250, ({ click }) => click()], [10.900, ({ to }) => to([1180, 690], 1)]] },
  line: { size: square, still: [5], acts: [] },
  hatch: {
    size: wide,
    still: [4.900, 11.600, 21.500],
    acts: [
      ...raise(0.9, 1),
      [4.700, ({ page, to }) => to(named(page, "Continue"), 0.8)], [5.700, ({ click }) => click()],
      [6.900, ({ page, to }) => to(page.getByText("Short and clear"), 0.7)], [7.700, ({ click }) => click()], [8.800, ({ page, to }) => to(page.getByText("Playful, with a wink"), 0.6)], [9.500, ({ click }) => click()],
      [10.900, ({ page, to }) => to(named(page, "Continue"), 0.7)], [11.700, ({ click }) => click()],
      ...(["sprout", "drop", "puff"] as const).flatMap((body, i): Act[] => [[12.600 + i * 0.95, ({ page, to }) => to(page.locator(`label:has(input[aria-label="${body}"])`), 0.5)], [13.150 + i * 0.95, ({ click }) => click()]]),
      [15.500, ({ page, to }) => to(page.locator('label:has(input[aria-label="violet"])'), 0.5)], [16.050, ({ click }) => click()],
      [16.700, ({ page, to }) => to(page.getByLabel("Name", { exact: true }), 0.6)], [17.350, ({ click }) => click()], [17.500, ({ type }) => type("Nube", 0.5)],
      [18.300, ({ page, to }) => to(named(page, "Continue"), 0.7)], [19.050, ({ click }) => click()],
      [19.700, ({ page, to }) => to(page.getByLabel("Your question"), 0.6)], [20.350, ({ click }) => click()], [20.450, ({ type }) => type("Can I return a lamp?", 0.9)], [21.450, ({ press }) => press("Enter")],
      [22, ({ to }) => to([600, 640], 0.9)],
    ],
  },
  year: { size: wide, still: [3.700, 9.500], acts: [[1.900, ({ to }) => to([1180, 640], 0.01)], [2.100, ({ to }) => to([1080, 400], 0.8)], [3, ({ to }) => to([430, 420], 1.900)], [6.700, ({ to }) => to([360, 470], 0.8)], [7.900, ({ to }) => to([1090, 460], 3.600)]] },
  search: {
    size: wide,
    still: [5.200, 12.500],
    acts: [
      [0.900, ({ to }) => to([1040, 640], 0.01)], [1, ({ page, to }) => to(page.getByRole("combobox"), 0.9)], [2, ({ click }) => click()],
      [3.200, ({ type }) => type("chart", 0.7)], ...[5.600, 6.500, 7.400].map((at): Act => [at, ({ press }) => press("ArrowDown")]),
      [8.700, ({ page, to }) => to(page.getByRole("button", { name: "Clear the search" }), 0.7)], [9.500, ({ click }) => click()], [9.900, ({ type }) => type("approve", 0.8)], [10.300, ({ to }) => to([1130, 660], 0.9)],
    ],
  },
  copilot: { size: wide, still: [8, 16.200], acts: [] },
  itbcp: { size: { width: 1600, height: 1080 }, still: [4.900], acts: [] },
  meditech: { size: { width: 1552, height: 660 }, still: [4.900], acts: [] },
  bsf: { size: { width: 1710, height: 620 }, still: [4.900], acts: [] },
  logos: { size: square, still: [4], acts: [[2, ({ to }) => to([600, 640], 0.01)], [2.300, ({ to }) => to([560, 380], 0.7)], [3.050, ({ down }) => down()], [3.100, ({ to }) => to([130, 385], 0.4)], [3.520, ({ up }) => up()], [4.800, ({ to }) => to([150, 510], 0.8)], [5.700, ({ down }) => down()], [5.750, ({ to }) => to([600, 505], 0.4)], [6.170, ({ up }) => up()]] },
};

/** Runs in the page. From roll() on, time only moves when we say so, also for CSS. */
function takeTheClock() {
  const real = { now: performance.now.bind(performance), date: Date.now, raf: requestAnimationFrame.bind(window), timeout: setTimeout.bind(window), clear: clearTimeout.bind(window), clearInterval: clearInterval.bind(window), interval: setInterval.bind(window) };
  let [on, time, from, day, ids] = [false, 0, 0, 0, 1e9];
  const timers = new Map<number, { at: number; every?: number; run: () => void }>();
  let frames = new Map<number, FrameRequestCallback>();
  const born = new WeakMap<Animation, number>();
  performance.now = () => (on ? from + time : real.now());
  Date.now = () => (on ? day + time : real.date());
  const add = (run: TimerHandler, wait = 0, every: boolean, args: unknown[]) => { const id = ids++; timers.set(id, { at: time + Math.max(1, wait || 0), every: every ? Math.max(1, wait) : undefined, run: () => (run as (...args: unknown[]) => void)(...args) }); return id; };
  window.setTimeout = ((run: TimerHandler, wait?: number, ...args: unknown[]) => (on ? add(run, wait, false, args) : real.timeout(run, wait, ...args))) as typeof setTimeout;
  window.setInterval = ((run: TimerHandler, wait?: number, ...args: unknown[]) => (on ? add(run, wait, true, args) : real.interval(run, wait, ...args))) as typeof setInterval;
  window.clearTimeout = (id) => { timers.delete(id as number) || real.clear(id as number); };
  window.clearInterval = (id) => { timers.delete(id as number) || real.clearInterval(id as number); };
  window.requestAnimationFrame = (run) => { if (!on) return real.raf(run); const id = ids++; frames.set(id, run); return id; };
  const cancel = cancelAnimationFrame.bind(window);
  window.cancelAnimationFrame = (id) => { frames.delete(id) || cancel(id); };
  const settled = () => new Promise<void>((done) => real.raf(() => { const channel = new MessageChannel(); channel.port1.onmessage = () => done(); channel.port2.postMessage(0); }));
  function css() {
    for (const animation of document.getAnimations()) {
      if (!(animation.timeline instanceof DocumentTimeline)) continue;
      if (!born.has(animation)) { if (animation.playState === "finished") continue; born.set(animation, time); animation.pause(); }
      const past = time - born.get(animation)!;
      const end = Number(animation.effect?.getComputedTiming().endTime ?? 0);
      if (past >= end) { if (animation.playState !== "finished") animation.finish(); } else animation.currentTime = past;
    }
  }
  Object.assign(window, {
    async roll() { [from, day, on] = [real.now(), real.date(), true]; dispatchEvent(new Event("roll")); await settled(); css(); },
    async tick(ms: number) {
      const until = time + ms;
      for (;;) {
        const next = [...timers].filter(([, timer]) => timer.at <= until).sort((a, b) => a[1].at - b[1].at)[0];
        if (!next) break;
        const [id, timer] = next;
        time = Math.max(time, timer.at);
        if (timer.every) timer.at += timer.every; else timers.delete(id);
        timer.run();
      }
      time = until;
      const due = frames;
      frames = new Map();
      for (const run of due.values()) run(from + time);
      await settled();
      css();
      await settled();
    },
  });
}

const browser = await chromium.launch({ channel: "chrome" });
async function film(name: string) {
  const { size, acts, still = [] } = shots[name];
  const context = await browser.newContext({ viewport: size, deviceScaleFactor: 1.5, colorScheme: "light" });
  const page = await context.newPage();
  page.on("pageerror", (error) => console.log(name, error.message));
  await page.addInitScript({ content: `(${takeTheClock.toString()})()` });
  await page.goto(`${base}/reel/${name}`);
  await page.waitForFunction(() => document.documentElement.dataset.reel);
  await page.addStyleTag({ content: "nextjs-portal { display: none; }" });
  await page.waitForTimeout(800);
  const seconds = Number(await page.evaluate(() => document.documentElement.dataset.reel));
  const total = Math.round((process.env.SECONDS ? Math.min(seconds, Number(process.env.SECONDS)) : seconds) * 60);
  const skip = Number(process.env.EVERY ?? 1);
  const clip = { x: 0, y: 0, ...size, scale: 1.5 };
  const camera = await context.newCDPSession(page);
  const ffmpeg = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", `${60 / skip}`, "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-vf", "crop=trunc(iw/2)*2:trunc(ih/2)*2,scale=out_color_matrix=bt709:out_range=tv", "-movflags", "+faststart", `${folder}/${name}.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
  const saved = new Promise((done) => ffmpeg.on("close", done));

  let place: [number, number] = [size.width + 40, size.height + 40];
  let glide: { from: [number, number]; to: [number, number]; at: number; long: number } | undefined;
  const queue = [...acts].sort((a, b) => a[0] - b[0]);
  const later: { frame: number; run: () => Promise<unknown> }[] = [];
  await page.evaluate(() => (window as unknown as { roll: () => Promise<void> }).roll());
  for (let frame = 0; frame < total; frame++) {
    const now = frame / 60;
    const jobs: Promise<unknown>[] = [];
    while (queue[0]?.[0] <= now) {
      const [, act] = queue.shift()!;
      act({
        page,
        to: (spot, long = 0.8) => { jobs.push((async () => { let to = spot as [number, number]; if (!Array.isArray(spot)) { const box = await spot.boundingBox({ timeout: 2000 }).catch(() => null); if (!box) return console.log(name, now, "nothing to point at"); to = [box.x + Math.min(box.width / 2, 130), box.y + box.height * 0.55]; } glide = { from: place, to, at: now, long }; })()); },
        click: () => { jobs.push(page.mouse.down()); later.push({ frame: frame + 7, run: () => page.mouse.up() }); },
        down: () => { jobs.push(page.mouse.down()); }, up: () => { jobs.push(page.mouse.up()); },
        type: (text, long = 0.6) => [...text].forEach((letter, i) => later.push({ frame: frame + Math.round((i / text.length) * long * 60), run: () => page.keyboard.type(letter) })),
        press: (key) => { jobs.push(page.keyboard.press(key)); },
      });
    }
    await Promise.all(jobs);
    for (const job of later.filter((item) => item.frame === frame)) await job.run();
    if (glide) {
      const part = Math.min(1, (now - glide.at) / glide.long);
      const ease = part ** 3 * (10 - 15 * part + 6 * part * part);
      // People draw a slight curve, never a ruler line
      const bow = Math.sin(ease * Math.PI) * Math.min(26, Math.hypot(glide.to[0] - glide.from[0], glide.to[1] - glide.from[1]) * 0.07);
      place = [glide.from[0] + (glide.to[0] - glide.from[0]) * ease, glide.from[1] + (glide.to[1] - glide.from[1]) * ease - bow];
      await page.mouse.move(...place);
      if (part === 1) glide = undefined;
    }
    await page.evaluate(() => (window as unknown as { tick: (ms: number) => Promise<void> }).tick(1000 / 60));
    const keep = still.findIndex((at) => Math.round(at * 60) === frame);
    if (keep >= 0) writeFileSync(`${folder}/${name}-${keep + 1}.png`, Buffer.from((await camera.send("Page.captureScreenshot", { format: "png", clip })).data, "base64"));
    if (frame % skip) continue;
    const { data } = await camera.send("Page.captureScreenshot", { format: "jpeg", quality: 96, optimizeForSpeed: true, clip });
    if (!ffmpeg.stdin.write(Buffer.from(data, "base64"))) await new Promise((done) => ffmpeg.stdin.once("drain", done));
  }
  ffmpeg.stdin.end();
  await saved;
  await context.close();
  console.log(`${name}: ${(total / 60).toFixed(1)} s`);
}
const list = only.length ? only : Object.keys(shots);
await Promise.all(Array.from({ length: 3 }, async () => { for (let name; (name = list.shift()); ) await film(name); }));
await browser.close();
