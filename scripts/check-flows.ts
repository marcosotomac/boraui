// Uses the components like a person would, in a real browser with motion on.
// Needs the site running and Google Chrome. BASE_URL is optional.
import assert from "node:assert/strict";
import { chromium, type Page } from "playwright-core";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome" });
const focused = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute("aria-label") || document.activeElement?.textContent || document.activeElement?.tagName);
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" }).first();

const flows: Record<string, (page: Page) => Promise<void>> = {
  async "home: approve with the keyboard"(page) {
    await page.goto(base);
    await button(page, "Deploy").focus();
    await page.keyboard.press("Enter");
    await page.getByText("Approved", { exact: true }).waitFor();
    assert.match(String(await focused(page)), /Approved/);
    await button(page, "Run again").waitFor();
  },
  async "home: find a piece without the mouse"(page) {
    await page.goto(base);
    await page.waitForLoadState("networkidle");
    await page.keyboard.press("/");
    await page.keyboard.type("tide");
    await page.getByRole("option", { name: /Tide Chart/ }).waitFor();
    await page.keyboard.press("Enter");
    await page.waitForURL("**/components/tide-chart");
  },
  async "header: walk the sheet and search from any page"(page) {
    await page.goto(`${base}/agents`);
    await page.waitForLoadState("networkidle");
    const nav = page.getByRole("navigation", { name: "Main" }), visuals = nav.getByRole("button", { name: "Visuals" });
    await visuals.focus();
    await page.keyboard.press("ArrowDown");
    await page.waitForFunction(() => document.activeElement?.textContent?.startsWith("Charts"));
    await page.keyboard.press("Escape");
    assert.equal(await visuals.evaluate((el) => el === document.activeElement), true, "gives the focus back");
    await nav.getByRole("button", { name: "Interface" }).hover();
    await page.getByRole("group", { name: "Interface" }).getByRole("link", { name: /^Screens/ }).click();
    await page.waitForURL("**/screens");
    await page.keyboard.press("ControlOrMeta+k");
    await page.keyboard.type("mac mouse");
    await page.getByRole("option", { name: "Mac Mouse" }).waitFor();
    await page.keyboard.press("Enter");
    await page.waitForURL("**/interactive/mac-mouse");
  },
  async "mac apps: type in Rex and ask T3 Code"(page) {
    await page.goto(`${base}/interactive/mac-desktop`);
    const mac = page.locator(".bora-macos").first(), ask = mac.getByRole("textbox", { name: "Ask T3 Code" });
    await ask.fill("Add a clock");
    await ask.press("Enter");
    await mac.getByText("Working 1s").waitFor();
    await mac.getByRole("button", { name: "Stop" }).click();
    await mac.getByText("Stopped. Nothing was changed.").waitFor();
    await mac.locator(".bora-mac").getByRole("button", { name: /^Rex/ }).click();
    const shell = mac.getByRole("textbox", { name: "Rex, type a command" }).first();
    await shell.fill("bora add flap-board");
    await shell.press("Enter");
    await mac.getByText("components/boraui/flap-board.tsx").waitFor();
    await mac.locator(".bora-mac").getByRole("button", { name: /^Tailscale/ }).click();
    await mac.getByRole("switch", { name: "Tailscale" }).click();
    await mac.getByText("Not connected").waitFor();
  },
  async "click wheel: turn it, go in and come back"(page) {
    await page.goto(`${base}/interactive/click-wheel`);
    const pod = page.locator(".bora-pod").first(), wheel = pod.locator(".bora-pod__wheel"), chosen = pod.getByRole("option", { selected: true });
    await wheel.scrollIntoViewIfNeeded();
    const box = (await wheel.boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height / 2, reach = box.width * 0.38;
    await page.mouse.move(x + reach, y);
    await page.mouse.down();
    for (let i = 1; i <= 20; i++) await page.mouse.move(x + reach * Math.cos(i / 20), y + reach * Math.sin(i / 20));
    await page.mouse.up();
    assert.match((await chosen.textContent())!, /^Cursor/);
    await page.mouse.click(x, y);
    await pod.getByText("Rename the billing module").waitFor();
    await page.mouse.click(x, y - reach);
    await pod.getByText("Rename the billing module").waitFor({ state: "detached" });
    await pod.getByRole("listbox").press("ArrowDown");
    assert.match((await chosen.textContent())!, /^Gemini/);
  },
  async "flap board: only the letters that change turn"(page) {
    await page.goto(`${base}/interactive/flap-board`);
    const board = page.locator(".bora-flap").nth(1), row = board.getByRole("row").nth(1);
    const seen = () => row.locator(".bora-flap__word i > span:first-child").evaluateAll((all) => all.map((one) => one.textContent).join("").replace(/\s+/g, " ").trim());
    await board.scrollIntoViewIfNeeded();
    await page.waitForTimeout(2200);
    assert.equal(await seen(), "LA 2005CUSCO 08:40");
    await board.getByRole("button", { name: "LA 2005" }).press("Enter");
    await page.waitForTimeout(2200);
    assert.equal(await seen(), "LA 2005CUSCO DELAYED");
  },
  async "ipad: open an app, put another beside it and go home"(page) {
    await page.goto(`${base}/interactive/ipad-home`);
    await page.waitForLoadState("networkidle");
    const pad = page.getByRole("group", { name: "iPad", exact: true }).first();
    await pad.getByRole("button", { name: /^Claude/ }).click();
    await pad.getByRole("button", { name: "Draft the release note" }).click();
    await pad.getByText("Want it shorter?").waitFor();
    await pad.getByRole("button", { name: "Share the screen" }).click();
    await pad.getByRole("menuitem", { name: "Sketch" }).click();
    await pad.getByRole("separator", { name: "Claude beside Sketch" }).press("ArrowRight");
    assert.equal(await pad.getByRole("separator").getAttribute("aria-valuenow"), "67");
    await pad.getByRole("button", { name: "Go home" }).click();
    await pad.getByRole("button", { name: "Show open apps" }).press("Enter");
    await pad.getByRole("button", { name: "Close Sketch" }).click();
    await pad.getByRole("button", { name: "Go to Claude" }).press("Enter");
    await pad.getByRole("button", { name: "Lock it" }).click();
    await pad.getByRole("button", { name: "Wake it up" }).click();
    await pad.getByRole("button", { name: /Swipe up/ }).press("Enter");
    await pad.getByRole("button", { name: "Share the screen" }).waitFor();
  },
  async "watch: open an app from the hive and answer a tap"(page) {
    await page.goto(`${base}/interactive/apple-watch`);
    await page.waitForLoadState("networkidle");
    const watch = page.getByRole("group", { name: "Apple Watch", exact: true });
    await watch.getByRole("button", { name: "Show the apps" }).click();
    await watch.getByRole("button", { name: "Runs", exact: true }).click();
    await watch.getByText("Read the contracts").waitFor();
    await page.getByRole("button", { name: "Tap my wrist" }).click();
    await watch.getByRole("button", { name: "Yes, go on" }).click();
    await page.getByText("You said yes to Claude Code.").waitFor();
    await watch.getByRole("alertdialog").waitFor({ state: "detached" });
    await watch.getByRole("button", { name: "Control Center" }).click();
    await watch.getByRole("button", { name: "Torch" }).click();
    await watch.getByRole("button", { name: "Turn the torch off" }).click();
  },
  async "table: play a card, read the past, follow a name"(page) {
    await page.goto(`${base}/interactive/card-table`);
    const table = page.getByRole("region", { name: "Card table" });
    await table.scrollIntoViewIfNeeded();
    await table.getByText("5 in your hand").waitFor();
    await table.getByRole("button", { name: "Play Gemini, queen" }).press("Enter");
    await table.getByText("4 in your hand").waitFor();
    await table.getByRole("button", { name: "Gather all" }).click();
    await table.getByText("Your hand is empty, 13 in the deck").waitFor();
    await page.goto(`${base}/blocks/odds-card`);
    const odds = page.getByRole("article", { name: "Will the release ship on Friday?" });
    await odds.getByRole("slider", { name: "Back in time" }).press("ArrowLeft");
    await odds.getByText("Yesterday").waitFor({ state: "attached" });
    await odds.getByRole("button", { name: /^Yes/ }).click();
    await odds.getByRole("button", { name: /if you are right/ }).click();
    await odds.getByText("50 points on Yes").waitFor();
    await page.goto(`${base}/blocks/knockout-tree`);
    const cup = page.getByRole("region", { name: "A friendly game of chess" });
    await cup.getByRole("button", { name: "Claude 3, goes on" }).click();
    assert.equal(await cup.getByRole("button", { name: "Claude 3, goes on" }).getAttribute("aria-pressed"), "true");
    await page.goto(`${base}/motion/people-row`);
    const row = page.getByRole("group", { name: "Who is working" });
    await row.getByRole("button", { name: "Show 3 more" }).click();
    await row.getByRole("img", { name: "Copilot, On call" }).waitFor();
  },
  async "tray: send a file, try again and take one out"(page) {
    await page.goto(`${base}/blocks/attach-tray`);
    const tray = page.getByRole("region", { name: "Attachments" });
    await tray.getByRole("button", { name: "Play voice-note.wav" }).waitFor();
    await tray.locator("input[type=file]").setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") });
    await tray.getByText("5 B", { exact: true }).waitFor();
    await tray.getByRole("button", { name: "Send contract-final-v3.pdf again" }).click();
    await tray.getByText("2.5 MB", { exact: true }).waitFor();
    await tray.getByRole("button", { name: "Take out notes.txt" }).click();
    await tray.getByText("notes.txt").waitFor({ state: "detached" });
  },
  async "door: a wrong code, then the right one"(page) {
    await page.goto(`${base}/blocks/sign-in-sheet`);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    const sheet = page.getByRole("dialog", { name: "Good to see you" });
    await sheet.getByRole("button", { name: "Go on with email" }).click();
    await sheet.getByRole("textbox", { name: "Your email" }).fill("ana@acme.com");
    await sheet.getByRole("button", { name: "Send me the code" }).click();
    const code = sheet.getByRole("textbox", { name: "The code, 6 figures" });
    await code.pressSequentially("000000");
    await sheet.getByText("That is not the code. Look again.").waitFor();
    await code.pressSequentially("482719");
    await sheet.getByRole("heading", { name: "You are in" }).waitFor();
    await sheet.waitFor({ state: "hidden" });
    await page.getByRole("button", { name: "Sign in again" }).waitFor();
  },
  async "swap: too much, all of it and trade places"(page) {
    await page.goto(`${base}/blocks/swap-panel`);
    const swap = page.getByRole("group", { name: "Swap" });
    const give = swap.getByRole("textbox", { name: "You give" });
    await give.fill("9000");
    assert(await swap.getByRole("button", { name: "Not enough USD" }).isDisabled());
    await swap.getByRole("button", { name: "All of it" }).click();
    assert.equal(await give.inputValue(), "1,840.5");
    await swap.getByRole("button", { name: "Trade places" }).click();
    await swap.getByRole("button", { name: "You give: EUR, Euro. Change it" }).waitFor();
    await swap.getByRole("button", { name: "You get: USD, US dollar. Change it" }).click();
    await swap.getByRole("option", { name: /Peruvian sol/ }).click();
    await swap.getByRole("button", { name: "You get: PEN, Peruvian sol. Change it" }).waitFor();
  },
  async "mega nav: down into the sheet and back, and on a phone"(page) {
    await page.goto(`${base}/navigation/mega-nav`);
    const wide = page.locator(".bora-mega").first();
    await wide.getByRole("button", { name: "Boats" }).press("ArrowDown");
    await wide.getByRole("link", { name: "Coast 12" }).waitFor();
    await page.keyboard.press("Escape");
    await wide.getByRole("link", { name: "Coast 12" }).waitFor({ state: "hidden" });
    const phone = page.locator(".bora-mega").nth(1);
    await phone.getByRole("button", { name: "Open the menu" }).click();
    await phone.getByRole("button", { name: "Kites" }).click();
    await phone.getByRole("link", { name: "Two lines" }).waitFor();
    await phone.getByRole("button", { name: "Back" }).click();
    await phone.getByRole("button", { name: "Weather" }).waitFor();
  },
  async "gust, rows and ruler: words that return, one open and a jump"(page) {
    await page.goto(`${base}/motion/gust-field`);
    const boat = page.getByRole("textbox", { name: "A name for the boat" });
    await boat.fill("Alba");
    await boat.press("Enter");
    await page.getByText("There is already a boat called Alba.").waitFor();
    assert.equal(await boat.inputValue(), "Alba");
    await page.goto(`${base}/motion/loose-rows`);
    const rows = page.locator(".bora-letgo").first();
    const agent = rows.getByRole("button", { name: "Can my agent install them?" });
    await agent.click();
    assert.equal(await agent.getAttribute("aria-expanded"), "true");
    assert.equal(await rows.locator('[aria-expanded="true"]').count(), 1);
    await page.goto(`${base}/motion/scroll-ruler`);
    const ruler = page.getByRole("scrollbar", { name: "Parts of the day" });
    await ruler.press("End");
    await page.locator('.bora-rule[aria-valuetext="Home"]').waitFor();
  },
  async "island: it splits, asks and becomes one"(page) {
    await page.goto(`${base}/interactive/live-island`);
    const island = page.getByRole("region", { name: "Going on now" });
    await page.getByRole("button", { name: "Music", exact: true }).click();
    await island.getByRole("button", { name: "South Wind. Open" }).click();
    await island.getByText("Marea").waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "It needs a yes" }).click();
    await island.getByRole("button", { name: "Push it" }).click();
    await island.getByRole("button", { name: "South Wind. Open" }).waitFor();
  },
  async "ember page: answer the month, move the limit, ask the books"(page) {
    await page.goto(`${base}/pages/ember-page`);
    await page.getByRole("button", { name: "Leave it out" }).first().click();
    await page.getByText("Left out").first().waitFor();
    await page.getByRole("button", { name: "What do cards cost us?" }).first().click();
    await page.getByText(/about \$45 of every/).first().waitFor();
    await page.getByRole("slider", { name: /Small differences/ }).first().press("End");
    await page.getByText("24 of 24").first().waitFor();
    await page.getByRole("button", { name: "By month" }).first().click();
    await page.getByRole("button", { name: /^Freight, \$17,450/ }).first().focus();
    await page.getByText("From Gmail").first().waitFor();
  },
  async "loom page: weave, finish a thread, teach a rule, add people"(page) {
    await page.goto(`${base}/pages/loom-page`);
    await page.getByRole("button", { name: "Weave the week" }).first().click();
    await page.getByRole("link", { name: "5 threads, done by Friday" }).first().waitFor();
    await page.getByRole("button", { name: /^Draw the page, Joon/ }).first().click();
    await page.getByText("2 of 5 finished").first().waitFor();
    await page.getByRole("button", { name: "Who is free on Thursday?" }).first().click();
    await page.getByText(/^Joon, all day/).first().waitFor();
    await page.getByRole("button", { name: "Try the rule" }).first().click();
    await page.getByRole("button", { name: "It worked. Again?" }).first().waitFor();
    await page.getByRole("slider", { name: /People/ }).first().press("End");
    await page.locator(".bora-loom__plans [data-dark]", { hasText: "60" }).first().waitFor();
  },
  async "backgrounds: paint, change the look and stay sharp"(page) {
    for (const [slug, look] of [["peaks", "Night"], ["harbor", "Dusk"], ["city", "Paper"], ["pines", "Embers"], ["orbit", "Sea"], ["viaduct", "Winter"]]) {
      await page.goto(`${base}/backgrounds/pixel-${slug}`);
      const canvas = page.locator(".px canvas").first();
      await page.waitForTimeout(400);
      const count = await canvas.evaluate((el) => { const view = el as HTMLCanvasElement; return new Set(new Uint32Array(view.getContext("2d")!.getImageData(0, 0, view.width, view.height).data.buffer)).size; });
      assert.ok(count > 9 && count < 27, `${slug} paints with ${count} colors`);
      await page.getByRole("button", { name: look, exact: true }).click();
      await page.locator(`.px button[aria-pressed=true]:text-is("${look}")`).waitFor();
    }
  },
  async "desks: money, free time and rollouts answer"(page) {
    await page.goto(`${base}/screens/collect-screen`);
    await page.getByRole("button", { name: "Fable Kitchens" }).click();
    await page.getByRole("radio", { name: "Firm" }).press("Space");
    assert.match(await page.getByRole("textbox", { name: "Message" }).inputValue(), /by Wednesday/);
    await page.getByRole("button", { name: "Send it" }).click();
    await page.getByRole("button", { name: "Sent", exact: true }).waitFor();
    await page.goto(`${base}/screens/free-time-screen`);
    await page.getByRole("button", { name: "Theo Brandt" }).click();
    await page.getByText(/^4 people/).waitFor();
    await page.getByRole("button", { name: /^Book / }).click();
    await page.getByText("4 invitations sent.").waitFor();
    await page.goto(`${base}/screens/rollout-screen`);
    const gate = page.getByRole("slider", { name: "Gate" });
    await gate.press("PageUp");
    assert.equal(await gate.getAttribute("aria-valuetext"), "99.60%, 3 held");
    await page.getByRole("button", { name: "Roll it back" }).click();
    await page.getByRole("button", { name: "Rolled back" }).waitFor();
  },
  async "desks: an agent rides the track and opens the next step"(page) {
    await page.goto(`${base}/screens/launch-plan-screen`);
    await page.getByRole("button", { name: "Show each stage. Open" }).click();
    await page.getByRole("button", { name: /^Codex/ }).click();
    await page.getByRole("button", { name: "Send Codex" }).click();
    await page.getByRole("button", { name: "Show each stage. Codex is working" }).waitFor();
    await page.getByRole("button", { name: "Write what changed. Open" }).waitFor();
    await page.goto(`${base}/screens/usage-profile-screen`);
    await page.getByRole("radio", { name: "In all" }).press("Space");
    await page.locator("[data-view=total]").waitFor();
  },
  async "desks: roles, tickets, shifts and reach"(page) {
    await page.goto(`${base}/screens/team-screen`);
    await page.getByRole("button", { name: "Samir Okoye is Maker. Change" }).click();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await page.getByText("1 change", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Go back" }).click();
    await page.getByRole("button", { name: "Samir Okoye is Maker. Change" }).waitFor();
    await page.goto(`${base}/screens/tickets-screen`);
    await page.getByRole("button", { name: /Can I change the address/ }).press("Alt+ArrowRight");
    await page.getByRole("region", { name: "With us" }).getByText("Can I change the address?").waitFor();
    await page.getByRole("button", { name: "Answer on WhatsApp" }).click();
    await page.getByRole("region", { name: "With them" }).getByText("The lamp came without its cable").waitFor();
    await page.goto(`${base}/screens/agent-ops-screen`);
    await page.getByRole("tab", { name: /^Spent/ }).click();
    await page.getByRole("button", { name: "Teach it the new name" }).click();
    await page.getByText("17 runs", { exact: true }).waitFor();
    await page.goto(`${base}/screens/reach-screen`);
    await page.getByRole("radio", { name: "Money" }).press("Space");
    await page.getByText("Each band is money", { exact: true }).waitFor();
  },
  async "safe: three numbers and the door opens"(page) {
    await page.goto(`${base}/interactive/safe-dial`);
    const safe = page.getByRole("group", { name: "Send 12,400 invoices" });
    const turn = async (to: number, ...keys: [string, number][]) => {
      const dial = safe.getByRole("slider", { name: `Dial. Turn it to ${to} and let it rest` });
      for (const [key, times] of keys) for (let i = 0; i < times; i++) await dial.press(key);
    };
    await turn(24, ["PageUp", 2], ["ArrowRight", 4]);
    await turn(71, ["PageDown", 5], ["ArrowLeft", 3]);
    await turn(8, ["PageUp", 3], ["ArrowRight", 7]);
    await safe.getByRole("button", { name: "Close the door" }).click();
    await safe.getByRole("slider", { name: "Dial. Turn it to 24 and let it rest" }).waitFor();
  },
  async "glances: drag, merge, fly and read"(page) {
    await page.goto(`${base}/glances/water-fill`);
    const water = page.getByRole("slider", { name: "Water today" });
    await water.press("End");
    assert.equal(await water.getAttribute("aria-valuetext"), "2.5 of 2.5 L");
    await page.goto(`${base}/glances/branch-bridge`);
    await page.getByRole("button", { name: "Merge pull request 248" }).click();
    await page.getByText("Merged", { exact: true }).waitFor();
    await page.goto(`${base}/glances/flight-arc`);
    const plane = page.getByRole("slider", { name: "Along the way" }).first();
    await plane.press("End");
    assert.equal(await plane.getAttribute("aria-valuetext"), "07:20");
    await page.goto(`${base}/glances/sleep-steps`);
    const night = page.getByRole("slider", { name: "Sleep, hour by hour" });
    await night.press("Home");
    assert.equal(await night.getAttribute("aria-valuetext"), "23:16, Light");
  },
  async "record deck: play it and push it back"(page) {
    await page.goto(`${base}/interactive/record-deck`);
    await page.waitForLoadState("networkidle");
    const record = page.getByRole("slider", { name: "Checkout fix" }), at = async () => Number(await record.getAttribute("aria-valuenow"));
    await page.getByRole("button", { name: "Play", exact: true }).first().click();
    await page.waitForTimeout(1500);
    await page.getByRole("button", { name: "Pause", exact: true }).first().click();
    assert.ok(await at() > 4, "it moves");
    await page.waitForTimeout(1600);
    await record.scrollIntoViewIfNeeded();
    const box = (await record.boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height / 2, before = await at();
    await page.mouse.move(x + 90, y);
    await page.mouse.down();
    for (let i = 1; i <= 20; i++) await page.mouse.move(x + 90 * Math.cos(-i / 10), y + 90 * Math.sin(-i / 10));
    assert.ok(await at() < before, "it goes back with the hand");
    await page.mouse.up();
    await record.press("End");
    assert.equal(await at(), 312);
  },
  async "share: take a picture and save it"(page) {
    await page.goto(`${base}/charts/treemap`);
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /^Share a picture/ }).first().click();
    const dialog = page.getByRole("dialog", { name: "Share this" });
    await dialog.getByRole("radio", { name: "Bone" }).check({ force: true });
    const [file] = await Promise.all([page.waitForEvent("download"), dialog.getByRole("button", { name: "Save PNG" }).click()]);
    assert.equal(file.suggestedFilename(), "boraui-treemap.png");
  },
  async "library: the list stays where you pressed"(page) {
    const index = page.getByRole("navigation", { name: "Library", exact: true });
    const top = async (name: string) => (await index.getByRole("link", { name, exact: true }).boundingBox())!.y;
    await page.goto(`${base}/screens/setup-screen`);
    await page.waitForLoadState("networkidle");
    assert.ok(await index.getByRole("link", { name: "Setup Screen", exact: true }).evaluate((el) => el.getBoundingClientRect().bottom < innerHeight), "opens at the current piece");
    for (const [name, path] of [["Home Screen", "screens/home-screen"], ["Mail Screen", "screens/mail-screen"], ["Logo Breeze", "blocks/logo-breeze"]]) {
      await page.mouse.move(900, 500);
      await page.mouse.wheel(0, 700);
      await page.waitForFunction(() => scrollY > 300);
      await page.waitForTimeout(300); // the wheel settles
      await index.getByRole("link", { name, exact: true }).hover(); // brings it into view
      const before = await top(name);
      await index.getByRole("link", { name, exact: true }).click();
      await page.waitForURL(`**/${path}`);
      await page.waitForFunction(() => scrollY < 200); // up to where the piece begins
      const after = await top(name);
      assert.ok(Math.abs(after - before) < 3, `${name} moved from ${before} to ${after}`);
    }
  },
  async "menu: arrows, typing, choice and focus"(page) {
    await page.goto(`${base}/components/menu`);
    const trigger = button(page, "Model: Balanced");
    await trigger.focus();
    await page.keyboard.press("ArrowDown");
    assert.match(String(await focused(page)), /^Balanced/, "starts on the checked item");
    await page.keyboard.press("d");
    assert.match(String(await focused(page)), /^Deep/);
    const [menu, anchor] = await Promise.all([page.getByRole("menu").boundingBox(), trigger.boundingBox()]);
    assert.ok(menu && anchor && Math.abs(menu.x - anchor.x) < 12 && Math.abs(menu.y - anchor.y) < menu.height + 60, "sits next to its button");
    await page.keyboard.press("Enter");
    assert.match(String(await focused(page)), /Model: Deep/);
    await button(page, "Model: Deep").click();
    await page.getByRole("menu").waitFor();
    await button(page, "Model: Deep").click();
    await page.getByRole("menu").waitFor({ state: "hidden" });
    await button(page, "Model: Deep").click();
    await page.keyboard.press("Escape");
    await page.getByRole("menu").waitFor({ state: "hidden" });
    assert.match(String(await focused(page)), /Model: Deep/);
  },
  async "command menu: search and run"(page) {
    await page.goto(`${base}/components/command-menu`);
    await button(page, "Search commands").waitFor();
    await page.waitForTimeout(300);
    await page.keyboard.press("Control+k");
    await page.getByRole("combobox").fill("cost");
    assert.equal(await page.getByRole("option").count(), 1);
    await page.keyboard.press("Enter");
    await page.getByRole("region", { name: "Notifications" }).getByText("Usage").waitFor();
    await page.keyboard.press("Control+k");
    await page.getByRole("combobox").fill("zzz");
    await page.getByText("Nothing matches").first().waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("combobox").waitFor({ state: "hidden" });
    await page.keyboard.press("Control+k");
    await page.getByRole("combobox").waitFor();
    assert.equal(await page.getByRole("combobox").inputValue(), "", "starts clean");
  },
  async "dialog: Escape, outside click and focus"(page) {
    await page.goto(`${base}/components/dialog`);
    const open = button(page, /^Rename “/);
    for (const close of [() => page.keyboard.press("Escape"), () => page.mouse.click(8, 8), () => button(page, "Close").click()]) {
      await open.click();
      await page.getByRole("dialog").waitFor();
      assert.equal(await page.evaluate(() => document.activeElement?.tagName), "INPUT");
      await close();
      await page.getByRole("dialog").waitFor({ state: "hidden" });
      assert.match(String(await focused(page)), /^Rename/);
    }
    await open.click();
    await page.getByRole("textbox", { name: "Name" }).fill("Launch");
    await page.keyboard.press("Enter");
    await button(page, "Rename “Launch”").waitFor();
  },
  async "toast: undo, and hover stops the clock"(page) {
    await page.goto(`${base}/components/toast`);
    await button(page, "Archive").click();
    await button(page, "Undo").click();
    const restored = page.getByText("Project restored");
    await restored.hover();
    await page.waitForTimeout(4600);
    assert.ok(await restored.isVisible());
    await page.mouse.move(5, 5);
    await restored.waitFor({ state: "detached", timeout: 6000 });
  },
  async "composer: new line, failed send and retry"(page) {
    await page.goto(`${base}/components/composer`);
    const field = page.getByRole("textbox", { name: "Message that fails once" });
    await field.fill("One");
    await page.keyboard.press("Shift+Enter");
    await page.keyboard.type("two");
    await page.keyboard.press("Enter");
    assert.equal(await field.inputValue(), "", "clears at once");
    await page.getByText("wasn’t sent").first().waitFor();
    assert.equal(await field.inputValue(), "One\ntwo", "gives the draft back");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(700);
    assert.equal(await field.inputValue(), "");
    await page.locator("input[type=file]").first().setInputFiles({ name: "note.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") });
    await button(page, "Remove note.pdf").click();
    assert.equal(await page.getByText("note.pdf").count(), 0);
  },
  async "composer: model, freedom, folder and dictation"(page) {
    await page.goto(`${base}/components/composer`);
    const stage = page.locator(".states .stage").first();
    const field = stage.getByRole("textbox");
    await stage.getByRole("button", { name: "Model: Auto" }).click();
    await page.getByRole("menuitemradio", { name: /Kimi/ }).click();
    await stage.getByRole("button", { name: "Model: Kimi" }).waitFor();
    await stage.getByRole("button", { name: "Work in a folder" }).click();
    await page.getByRole("menuitemradio", { name: "acme-web" }).click();
    await stage.getByRole("button", { name: "Folder: acme-web" }).waitFor();
    await field.fill("Please");
    await stage.getByRole("button", { name: "Dictate" }).click();
    await page.waitForFunction(() => (document.querySelector(".states textarea") as HTMLTextAreaElement).value.endsWith("jacket in blue."));
    assert.match(await field.inputValue(), /^Please Tell Ana/, "adds to the draft");
    await stage.getByRole("button", { name: "Stop dictating" }).click();
    await stage.getByRole("button", { name: "Send" }).click();
    assert.equal(await field.inputValue(), "");
    await stage.getByRole("button", { name: "Stop" }).waitFor();
  },
  async "conversation: follows, but not someone who reads"(page) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}/components/conversation`);
    const log = page.getByRole("log").first();
    const gap = () => log.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop);
    await log.evaluate((el) => (el.style.maxHeight = "190px"));
    await page.waitForTimeout(100);
    await button(page, "Try again").click();
    await page.waitForTimeout(1500);
    assert.ok((await gap()) < 4, "follows the answer");
    await log.hover();
    await page.mouse.wheel(0, -160);
    await page.waitForTimeout(900);
    const away = await gap();
    assert.ok(away > 60, `stays where the reader is (${away})`);
    await button(page, "Latest").click();
    assert.ok((await gap()) < 4);
  },
  async "conversation: a knot goes back to its question"(page) {
    await page.goto(`${base}/components/conversation`);
    const log = page.getByRole("log").first();
    await button(page, "Do I pay for the shipping?").click();
    await page.waitForTimeout(900);
    const [question, box] = await Promise.all([log.getByText("Do I pay for the shipping?").boundingBox(), log.boundingBox()]);
    assert.ok(question && box && question.y - box.y > 0 && question.y - box.y < 80, "the question is at the top");
    assert.equal(await button(page, "Do I pay for the shipping?").getAttribute("aria-current"), "step");
  },
  async "sources: a citation shows its words"(page) {
    await page.goto(`${base}/components/sources`);
    const words = page.locator(".bora-citation__card", { hasText: "with its tags" });
    assert.equal(await words.isVisible(), false);
    await page.getByRole("link", { name: "Source 3: Ana in #returns" }).hover();
    await words.waitFor();
    await page.keyboard.press("Escape");
    await words.waitFor({ state: "hidden" });
  },
  async "contact lines: drag the plug to another line"(page) {
    await page.goto(`${base}/pages/contact-lines-page`);
    const [plug, socket] = [page.locator(".bora-lines__plug").first(), page.locator('[data-socket="call"]').first()];
    await plug.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const [from, to] = [(await plug.boundingBox())!, (await socket.boundingBox())!];
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
    await page.mouse.up();
    await page.getByRole("button", { name: "Pick an hour" }).waitFor();
    assert.ok(await page.getByRole("radio", { name: /A call/ }).isChecked());
    await page.waitForTimeout(1500);
    const [tip, hole] = [(await plug.boundingBox())!, (await socket.boundingBox())!];
    assert.ok(Math.abs(tip.x + tip.width / 2 - hole.x - hole.width / 2) < 3, "the plug rests in its socket");
  },
  async "contact letter: folds, flies and tells what is next"(page) {
    await page.goto(`${base}/pages/contact-letter-page`);
    const letter = page.locator(".bora-post").first();
    await letter.getByLabel("Your name").fill("Rosa Pinto");
    await letter.getByLabel("Your message").fill("The bread is ready");
    await letter.getByLabel("Your email").fill("rosa@miga.pt");
    assert.equal(await letter.evaluate((el) => el.closest(".desktop__frame")!.scrollLeft), 0, "the page does not slide away");
    await letter.getByRole("button", { name: "Send the letter" }).click();
    await letter.getByRole("heading", { name: "It’s on its way, Rosa." }).waitFor();
    await letter.getByRole("button", { name: "Write another one" }).click();
    assert.equal(await letter.getByLabel("Your message").inputValue(), "");
  },
  async "range slider: the ruler slides under the needle"(page) {
    await page.goto(`${base}/components/range-slider`);
    const ruler = page.locator('.bora-slider[data-variant="ruler"]').first();
    await ruler.scrollIntoViewIfNeeded();
    const input = ruler.getByRole("slider");
    const before = Number(await input.inputValue());
    const box = (await ruler.locator(".bora-slider__grip").boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 60, box.y + box.height / 2, { steps: 6 });
    await page.mouse.up();
    assert.ok(Number(await input.inputValue()) > before, "pulling left moves on");
    await page.keyboard.press("ArrowLeft");
  },
  async "agent tree: keyboard"(page) {
    await page.goto(`${base}/components/agent-tree`);
    await page.getByRole("treeitem", { name: /^Writer/ }).focus();
    await page.keyboard.press("ArrowLeft");
    assert.equal(await page.getByRole("treeitem", { name: /^Editor/ }).count(), 0);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    assert.match(String(await focused(page)), /^Editor/);
    await page.keyboard.press("Home");
    await page.keyboard.press("Enter");
    assert.equal(await page.getByRole("treeitem", { name: /^Lead/ }).getAttribute("aria-selected"), "true");
    assert.match(String(await focused(page)), /\$0\.125/, "adds up the branch");
  },
  async "data table: sort and select"(page) {
    await page.goto(`${base}/components/data-table`);
    const table = page.getByRole("table", { name: "Runs", exact: true });
    await table.getByRole("button", { name: "Cost" }).click();
    assert.match(String(await table.getByRole("row").nth(1).textContent()), /Refund queue/);
    await table.getByRole("button", { name: "Cost" }).click();
    assert.match(String(await table.getByRole("row").nth(1).textContent()), /Pricing research/);
    await table.getByRole("checkbox", { name: "Select all" }).check();
    assert.equal(await table.getByRole("checkbox", { checked: true }).count(), 5);
  },
  async "question card: needs an answer, then keeps it"(page) {
    await page.goto(`${base}/components/question-card`);
    await button(page, "Answer").click();
    await page.getByText("Pick an answer first.").first().waitFor();
    await page.getByRole("textbox", { name: "Your own answer" }).first().fill("A trial");
    await button(page, "Answer").click();
    await page.getByText("A trial").waitFor();
    await page.waitForTimeout(100);
    assert.match(String(await focused(page)), /A trial/);
  },
  async "bar chart: arrow keys"(page) {
    await page.goto(`${base}/charts/bar-chart`);
    await page.getByRole("group", { name: /^Runs per day/ }).focus();
    await page.keyboard.press("End");
    await page.keyboard.press("ArrowLeft");
    await page.getByRole("status").filter({ hasText: "Sat: 18" }).waitFor();
  },
  async "inbox: answer everything"(page) {
    await page.goto(`${base}/components/approval-inbox`);
    for (const name of ["Publish", "Send", "Keep them"]) await button(page, name).click();
    await page.getByText("You’re up to date").nth(1).waitFor();
  },
  async "agent chat: approve, then send and stop"(page) {
    await page.goto(`${base}/components/agent-chat`);
    await button(page, "Refund").click();
    await page.getByText("Approved", { exact: true }).waitFor();
    await page.getByText("I sent the confirmation.").waitFor({ timeout: 9000 });
    const field = page.getByRole("textbox", { name: "Message" });
    await field.fill("And the shoes?");
    await page.keyboard.press("Enter");
    await button(page, "Stop").click();
    await button(page, "Send").waitFor();
    assert.equal(await page.evaluate(() => document.activeElement?.tagName), "TEXTAREA");
  },
  async "chat screen: drawer on a phone"(page) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}/components/chat-screen`);
    await button(page, "Open chats").click();
    await page.getByRole("dialog").getByRole("button", { name: "Homepage headline" }).click();
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    await page.getByRole("heading", { name: "Homepage headline" }).waitFor();
  },
  async "settings: check, save and delete"(page) {
    await page.goto(`${base}/components/settings-screen`);
    await page.getByRole("textbox", { name: "Daily limit" }).fill("lots");
    await button(page, "Save changes").click();
    await page.getByText("Enter an amount").first().waitFor();
    await page.getByRole("textbox", { name: "Daily limit" }).fill("30");
    await page.getByRole("switch", { name: "Deleting files" }).check();
    await button(page, "Save changes").click();
    await page.getByText("Saved", { exact: true }).waitFor();
    await button(page, "Delete…").click();
    await button(page, "Delete agent").click();
    await page.getByRole("dialog").waitFor({ state: "hidden" });
  },
  async "hold button: letting go cancels, holding confirms, a click asks twice"(page) {
    await page.goto(`${base}/components/hold-button`);
    const hold = button(page, "Delete 3 backups");
    await hold.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await hold.hover();
    await page.mouse.down();
    await page.waitForTimeout(400);
    await page.mouse.up();
    await page.waitForTimeout(1300);
    assert.ok(await hold.isVisible(), "an early release does nothing");
    await hold.focus();
    await page.keyboard.down("Enter");
    await button(page, "Backups deleted").waitFor();
    await page.keyboard.up("Enter");
    const publish = button(page, "Publish the page");
    await publish.evaluate((el: HTMLElement) => el.click());
    await page.getByText("Press once more to confirm").first().waitFor();
    await publish.evaluate((el: HTMLElement) => el.click());
    await button(page, "Published").waitFor();
  },
  async "soft send: hold, release and deliver"(page) {
    await page.goto(`${base}/components/soft-send`);
    await button(page, "Hold it").click();
    await page.waitForTimeout(1200);
    assert.ok(await button(page, "Let it go").isVisible(), "it waits while held");
    await button(page, "Don’t send").click();
    await page.getByText("It stayed here").first().waitFor();
    await button(page, "Start over").click();
    await page.getByText("Delivered").first().waitFor({ timeout: 12_000 });
  },
  async "replay and autonomy: keyboard"(page) {
    await page.goto(`${base}/components/run-replay`);
    const slider = page.getByRole("slider", { name: "Moment" }).first();
    await slider.focus();
    await page.waitForTimeout(300);
    await page.keyboard.press("ArrowRight");
    assert.match(String(await slider.getAttribute("aria-valuetext")), /0:02\.3, Researcher/);
    await button(page, "Play").click();
    await page.waitForTimeout(500);
    await button(page, "Pause").click();
    await page.goto(`${base}/components/autonomy-dial`);
    await page.getByRole("radio", { name: "Routine" }).first().focus();
    await page.waitForTimeout(300);
    await page.keyboard.press("ArrowRight");
    assert.ok(await page.getByRole("radio", { name: "Full" }).isChecked());
    await page.getByText("It acts within the daily limit").waitFor();
  },
  async "decision deck: drag, undo and a failed answer"(page) {
    await page.goto(`${base}/blocks/decision-deck`);
    const deck = page.getByRole("group", { name: "Decisions" }).first();
    const card = deck.getByRole("article", { name: "Refund $48.00 to Ana?" });
    await card.scrollIntoViewIfNeeded();
    const box = (await card.boundingBox())!;
    await page.mouse.move(box.x + 120, box.y + 60);
    await page.mouse.down();
    await page.mouse.move(box.x + 300, box.y + 60, { steps: 8 });
    await page.mouse.up();
    await deck.getByText("Approved. 3 left").waitFor();
    await deck.getByRole("button", { name: "Undo" }).click();
    await deck.getByText("4 waiting").waitFor();
    const flaky = page.getByRole("group", { name: "Decisions" }).nth(1);
    await flaky.getByRole("button", { name: "Refund" }).click();
    await flaky.getByText("That answer wasn’t saved. The card is back.").waitFor();
  },
  async "margin review: accept an idea"(page) {
    await page.goto(`${base}/blocks/margin-review`);
    await page.getByText("3 ideas in the margin").waitFor();
    await button(page, /Editor/).click();
    await button(page, /^(Use|Accept|Take|Apply)/).click();
    await page.getByText("Replies are now two times faster.").first().waitFor();
    await page.getByText("2 ideas in the margin").waitFor();
  },
  async "connector ring: connect an app"(page) {
    await page.goto(`${base}/blocks/connector-ring`);
    await button(page, "Outlook, not connected").click();
    await button(page, "Connect").click();
    await button(page, "Outlook, connected").waitFor();
  },
  async "app shell: narrow sidebar and phone drawer"(page) {
    await page.goto(`${base}/blocks/app-shell`);
    await button(page, "Narrow the sidebar").click();
    await button(page, "Widen the sidebar").click();
    await page.setViewportSize({ width: 390, height: 800 });
    await button(page, "Open the menu").click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await menu.getByRole("button", { name: /Memory/ }).click();
    await menu.waitFor({ state: "hidden" });
  },
  async "mission: undo the day and come back"(page) {
    await page.goto(`${base}/screens/mission-screen`);
    await button(page, "Publish it").waitFor();
    await page.getByRole("slider", { name: "Time of day" }).fill("9");
    await page.getByText("Not yet", { exact: true }).waitFor();
    assert.equal(await button(page, "Publish it").count(), 0, "no answer in the past");
    await button(page, "Back to now").click();
    await button(page, /Invoices, it failed/i).click();
    await button(page, "Add the receipts").waitFor();
  },
  async "apps: search, filter and connect"(page) {
    await page.goto(`${base}/screens/apps-screen`);
    await page.getByRole("searchbox", { name: "Search apps" }).fill("whats");
    assert.equal(await page.getByRole("list", { name: "Directory" }).getByRole("listitem").count(), 1);
    await button(page, "Connect WhatsApp").click();
    await button(page, "Manage WhatsApp").waitFor();
    await button(page, "WhatsApp, used by Support").waitFor();
  },
  async "mail: choose a version and send it"(page) {
    await page.goto(`${base}/screens/mail-screen`);
    await button(page, /Jonas Weber/).click();
    const reply = page.getByRole("textbox", { name: "Reply to Jonas Weber" });
    await button(page, "Short").click();
    assert.match(await reply.inputValue(), /Sorry about that/);
    await button(page, "Send").click();
    await page.getByRole("heading", { name: "Forty lamps for our Lisbon shop" }).waitFor();
    await page.getByText("Support sent your answer").first().waitFor();
  },
  async "live: take over the page and give it back"(page) {
    await page.goto(`${base}/screens/live-screen`);
    await page.getByText("Step 3 of 6").waitFor();
    await button(page, "Take over").click();
    await page.getByRole("button", { name: /2038/ }).click();
    await page.getByRole("button", { name: "Download 1" }).waitFor();
    await button(page, "Give it back to Billing").click();
    await page.getByText("Welcome back. Billing continues from here.").waitFor();
  },
  async "memory jar: read with the keyboard"(page) {
    await page.goto(`${base}/illustrations/illustration-jar`);
    await button(page, "Lisbon pays in euros").focus();
    await page.getByRole("status").getByText("Lisbon pays in euros").waitFor();
  },
  async "sign in: errors in order"(page) {
    await page.goto(`${base}/components/sign-in`);
    await button(page, "Sign in").click();
    await page.getByText("Enter your email.").first().waitFor();
    assert.equal(await page.evaluate(() => (document.activeElement as HTMLInputElement).name), "email");
    await page.getByRole("textbox", { name: "Email" }).fill("ana@example.com");
    await page.getByRole("textbox", { name: "Password" }).fill("nope");
    await page.keyboard.press("Enter");
    await page.getByText("The email or password is wrong.").waitFor();
    assert.equal(await page.getByRole("textbox", { name: "Email" }).inputValue(), "ana@example.com");
  },
  async "pricing: another amount picks another plan"(page) {
    await page.goto(`${base}/pages/pricing-page`);
    const slider = page.getByRole("slider", { name: "jobs a month" });
    await slider.focus();
    assert.match(String(await slider.getAttribute("aria-valuetext")), /Team fits/);
    await page.keyboard.press("End");
    assert.match(String(await slider.getAttribute("aria-valuetext")), /30,000 .* House fits/);
    await page.keyboard.press("Home");
    assert.match(String(await slider.getAttribute("aria-valuetext")), /Solo fits/);
  },
  async "sign-in page: they close their eyes, then celebrate"(page) {
    await page.goto(`${base}/pages/sign-in-page`);
    const door = page.locator("[data-mood]").first();
    await door.getByRole("textbox", { name: "Email" }).fill("ana@example.com");
    await page.locator('[data-mood="reading"]').waitFor();
    await door.getByLabel("Password", { exact: true }).fill("secret");
    await page.locator('[data-mood="private"]').waitFor();
    await page.keyboard.press("Enter");
    await page.locator('[data-mood="glad"]').waitFor();
  },
  async "compare: plays by itself and winds back"(page) {
    await page.goto(`${base}/pages/compare-page`);
    await page.getByRole("group", { name: "Refund a damaged jacket" }).scrollIntoViewIfNeeded();
    await page.getByText("Done in 9 min").waitFor();
    const slider = page.getByRole("slider", { name: "Time" });
    await slider.focus();
    await page.keyboard.press("Home");
    assert.match(String(await slider.getAttribute("aria-valuetext")), /^09:00/);
    await button(page, "Play").waitFor();
  },
  async "status: look back at a bad day"(page) {
    await page.goto(`${base}/pages/status-page`);
    const slider = page.getByRole("slider", { name: "Look back" }).first();
    await slider.focus();
    for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowLeft");
    await page.getByText("Calendar had trouble for 9 min").waitFor();
  },
  async "changelog: only what was fixed"(page) {
    await page.goto(`${base}/pages/changelog-page`);
    await page.getByRole("radio", { name: "Fixed" }).press("Space");
    await page.getByRole("heading", { name: "More freedom, one step at a time" }).waitFor({ state: "hidden" });
    await page.getByText("Usage adds up the same on every page").waitFor();
  },
  async "drift-list: finish quickly and bring them back"(page) {
    await page.goto(`${base}/motion/drift-list`);
    const rows = page.getByRole("list", { name: "Queue" }).getByRole("listitem");
    await page.getByRole("radio", { name: "Quickest" }).check({ force: true });
    await rows.first().getByText("File the meeting notes").waitFor();
    await button(page, "Done: Refund three orders").click();
    await button(page, "Done: File the meeting notes").click();
    await page.waitForTimeout(900);
    assert.equal(await rows.count(), 2);
    await button(page, "Bring them back").click();
    await page.waitForTimeout(900);
    assert.equal(await rows.count(), 4);
    assert.ok(await rows.evaluateAll((all) => all.every((row, i) => i === 0 || row.getBoundingClientRect().top >= all[i - 1].getBoundingClientRect().bottom - 1)), "settles without overlaps");
  },
  async "rewrite-text: ends with the last version asked for"(page) {
    await page.goto(`${base}/motion/rewrite-text`);
    for (const tone of ["Shorter", "Warmer", "Shorter"]) await page.getByRole("radio", { name: tone }).check({ force: true });
    await page.waitForTimeout(1500);
    const text = (await page.locator(".states .stage").first().innerText()).replace(/\s+/g, " ");
    assert.match(text, /Hi Ana, we have refunded \$48 to your card\. You can keep the jacket\.$/);
  },
  async "page-peel: pull it with the mouse and the keyboard"(page) {
    await page.goto(`${base}/motion/page-peel`);
    const slider = page.getByRole("slider").first();
    await slider.scrollIntoViewIfNeeded();
    const before = Number(await slider.inputValue());
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    assert.notEqual(Number(await slider.inputValue()), before);
  },
  async "wind-tabs: arrows move the panel"(page) {
    await page.goto(`${base}/motion/wind-tabs`);
    await page.getByRole("tab", { name: /Steps/ }).focus();
    await page.keyboard.press("ArrowRight");
    await page.getByText("damaged-jacket.jpg").waitFor();
    await page.keyboard.press("End");
    await page.getByText("12,480").waitFor();
    assert.equal(await page.getByRole("tabpanel").count(), 1);
  },
  async "fold-away: archive and undo halfway"(page) {
    await page.goto(`${base}/motion/fold-away`);
    const archive = page.getByRole("button", { name: /from Shipping/ });
    await archive.click();
    await page.waitForTimeout(150);
    await button(page, "Undo").click();
    await page.waitForTimeout(1200);
    await archive.click();
    await page.waitForTimeout(1200);
    assert.equal(await archive.count(), 0, "out of reach once folded");
  },
  async "source-tether: a claim shows its source"(page) {
    await page.goto(`${base}/motion/source-tether`);
    const claim = page.getByRole("button", { name: "$18,400" });
    await claim.click();
    assert.equal(await claim.getAttribute("aria-pressed"), "true");
    await claim.click();
    assert.equal(await claim.getAttribute("aria-pressed"), "false");
  },
  async "flow-canvas: move, connect and run"(page) {
    await page.goto(`${base}/blocks/flow-canvas`);
    const canvas = page.getByRole("group", { name: "Refund a damaged order" });
    await canvas.scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    const step = canvas.getByRole("button", { name: /^Ask Get a yes/ });
    const before = (await step.boundingBox())!;
    await page.mouse.move(before.x + 60, before.y + 20);
    await page.mouse.down();
    await page.mouse.move(before.x + 30, before.y + 70, { steps: 8 });
    await page.mouse.up();
    assert.ok((await step.boundingBox())!.y > before.y + 30, "follows the pointer");
    assert.equal(await step.getAttribute("aria-pressed"), "false", "a drag isn't a click");
    await canvas.getByRole("button", { name: "Connect Get a yes" }).dragTo(canvas.getByRole("button", { name: /^Do Refund the order/ }));
    await canvas.getByRole("button", { name: /Get a yes.*Then Refund the order/ }).waitFor();
    await canvas.getByRole("button", { name: "Run it" }).click();
    await page.locator(".bora-flow__parcel").first().waitFor();
    await canvas.getByRole("button", { name: "Run it again" }).waitFor({ timeout: 9000 });
  },
  async "flow-screen: a piece lands where it is dropped, or after the last"(page) {
    await page.goto(`${base}/screens/flow-screen`, { waitUntil: "networkidle" });
    const steps = page.locator("[data-step]");
    const count = await steps.count();
    await button(page, /^Add Writer/).dragTo(page.getByRole("group", { name: "Refund a damaged order" }), { targetPosition: { x: 150, y: 60 } });
    await page.waitForFunction((n) => document.querySelectorAll("[data-step]").length === n, count + 1);
    await page.getByRole("textbox", { name: "Name" }).fill("Thank them");
    await page.getByRole("button", { name: /Thank them/ }).first().waitFor();
    await button(page, /^Add Reviewer/).click();
    await page.getByRole("button", { name: /Thank them.*Then Reviewer/ }).first().waitFor();
    await button(page, "Remove this step").click();
    assert.equal(await steps.count(), count + 1);
  },
  async "workbench: answer the agent that is stuck"(page) {
    await page.goto(`${base}/screens/workbench-screen`);
    const bench = page.locator(".states .stage").first();
    await bench.getByRole("button", { name: "Use Salesforce" }).first().click();
    await bench.getByText("Found them. Researcher is reading 48 deals.").waitFor();
    await bench.getByText("The report is ready", { exact: false }).waitFor({ timeout: 10000 });
  },
  async "analyst: ask with the pointer and keep the answer"(page) {
    await page.goto(`${base}/screens/analyst-screen`);
    const chart = page.getByRole("group", { name: /^Weekly revenue/ }).first();
    await chart.scrollIntoViewIfNeeded();
    const box = (await chart.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.55, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2, { steps: 6 });
    await page.mouse.up();
    await button(page, /^Ask about W\d+ to W\d+/).click();
    await page.getByText("School starts again in those weeks", { exact: false }).waitFor();
    await button(page, "Keep Week by week in the report").click();
    await button(page, "Take Week by week out").waitFor();
  },
  async "files: by agents, then as a list"(page) {
    await page.goto(`${base}/screens/files-screen`);
    await page.getByRole("radio", { name: "Agents" }).check({ force: true });
    assert.equal(await page.getByText("lamp-04-window.jpg").count(), 0);
    await button(page, "Show as a list").click();
    await button(page, "Show pages").waitFor();
    await page.locator("input[type=file]").first().setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("x") });
    await page.getByRole("radio", { name: "Everyone" }).check({ force: true });
    await page.getByText("notes.txt").waitFor();
  },
  async "hatch-screen: an assistant is born, named and answers"(page) {
    await page.goto(`${base}/screens/hatch-screen`);
    const next = button(page, "Continue");
    assert.ok(await next.isDisabled(), "nothing to learn from yet");
    await page.getByLabel("Address of a site").fill("broken.com");
    await page.keyboard.press("Enter");
    await page.getByText(/broken\.com didn’t open/).waitFor();
    await page.getByLabel("Address of a site").fill("acme.com");
    await page.keyboard.press("Enter");
    await page.getByText(/^\d+ pages$/).waitFor();
    await next.click();
    await page.getByRole("heading", { name: "How should it speak?" }).waitFor();
    assert.match(String(await focused(page)), /How should it speak/, "the keyboard follows the step");
    await page.getByText("Short and clear").click();
    await next.click();
    await page.getByLabel("Name", { exact: true }).fill("Nube");
    await next.click();
    await page.getByText(/I’m Nube/).first().waitFor();
    await page.getByLabel("Your question").fill("Can I return a lamp?");
    await page.keyboard.press("Enter");
    await page.getByText(/on your returns page/).first().waitFor();
    await button(page, "Let it work").click();
    await page.getByText("Nube is on your site").waitFor();
  },
  async "agent-watch: says yes with one key"(page) {
    await page.goto(`${base}/components/agent-watch`);
    await button(page, /^Allow/).waitFor({ timeout: 9000 });
    await page.getByRole("article", { name: /Publisher/ }).focus();
    await page.keyboard.press("y");
    await page.getByText("Publishing 3.2").waitFor();
  },
  async "agent-router: a letter changes desks"(page) {
    await page.goto(`${base}/components/agent-router`);
    await button(page, "Hold the mail").click();
    await button(page, "Move The new password fails").click();
    await page.getByRole("menuitem", { name: "It’s for Ana" }).click();
    await page.getByRole("listitem", { name: "Ana" }).getByText("The new password fails").waitFor();
  },
  async "creator: try the work, walk the year and copy the address"(page) {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(`${base}/creator`);
    await button(page, "Instagram sales").click();
    await page.getByText("Of course. Is Thursday at 4 good?").waitFor();
    await button(page, "42 pallets").click();
    assert.equal(await page.getByRole("region", { name: "SAP" }).getAttribute("data-on"), "true", "the answer points at SAP");
    await button(page, "See the architecture").first().click();
    await page.getByRole("img", { name: /Architecture of the ITBCP copilot/ }).waitFor();
    await page.keyboard.press("Escape");
    const year = page.getByRole("slider", { name: /Contributions/ });
    await year.focus();
    await page.keyboard.press("ArrowLeft");
    assert.match((await year.getAttribute("aria-valuetext"))!, /day, .*contributions?$/, "reads one day");
    await page.getByRole("radio", { name: "Meadow" }).check({ force: true });
    const meadow = page.getByRole("slider", { name: /Contributions/ });
    await meadow.focus();
    const best = await meadow.getAttribute("aria-valuetext");
    assert.match(best!, /\d+ contributions/);
    await page.keyboard.press("Home");
    assert.notEqual(await meadow.getAttribute("aria-valuetext"), best);
    await button(page, "Copy the address").click();
    await page.getByText("Address copied").waitFor();
    assert.match(await page.evaluate(() => navigator.clipboard.readText()), /@/);
  },
  async "sounds: play a bar, find one and save it"(page) {
    await page.goto(`${base}/sounds`);
    await button(page, "Play Send").click();
    await page.getByRole("searchbox", { name: "Search sounds" }).fill("coin");
    await button(page, "Play Send").waitFor({ state: "detached" });
    const saved = page.waitForEvent("download");
    await page.getByRole("button", { name: /^Save .* as a file$/ }).first().click();
    assert.match((await saved).suggestedFilename(), /^bora-.*\.wav$/);
    await page.getByRole("textbox", { name: "Type something and listen" }).pressSequentially("hello");
  },
  async "interactive: a miniature opens its page"(page) {
    await page.goto(`${base}/interactive`);
    await page.waitForLoadState("networkidle");
    await page.getByRole("radio", { name: "Grid" }).check({ force: true });
    await page.locator(".tile").filter({ hasText: "Vane Field" }).locator(".miniature").click();
    await page.waitForURL("**/interactive/vane-field");
  },
  async "date range: pull across two months"(page) {
    await page.goto(`${base}/blocks/date-range`);
    const day = (id: string) => page.locator(`[data-day="${id}"]`).first();
    await day("2026-11-19").scrollIntoViewIfNeeded();
    await day("2026-11-19").dragTo(day("2026-12-16"));
    await page.getByText("28 days", { exact: true }).waitFor();
    await button(page, "Last month").click();
    await page.getByText("30 days", { exact: true }).waitFor();
  },
  async "inbox panes: archive with the keyboard and bring it back"(page) {
    await page.goto(`${base}/blocks/inbox-panes`);
    await page.getByRole("button", { name: /^Marta Quispe/ }).click();
    await page.keyboard.press("e");
    await page.getByRole("button", { name: /^Marta Quispe/ }).waitFor({ state: "detached" });
    await button(page, "Undo").click();
    await page.getByRole("button", { name: /^Marta Quispe/ }).waitFor();
  },
  async "talk rooms: write and get an answer"(page) {
    await page.goto(`${base}/blocks/talk-rooms`);
    await page.getByRole("textbox", { name: "Write to Leo Vidal" }).fill("Sent");
    await page.keyboard.press("Enter");
    await page.getByRole("log").getByText("Perfect, I’m on it.").waitFor();
  },
  async "waitlist page: join and light a window"(page) {
    await page.goto(`${base}/pages/waitlist-page`);
    await page.getByRole("textbox", { name: "Your email" }).first().fill("ana@example.com");
    await page.keyboard.press("Enter");
    await page.getByText("You’re number 1,248").first().waitFor();
  },
  async "navbars: open, change, scroll and come back with the keyboard"(page) {
    for (const [slug, first, link, next, other] of [["nav-sheet", "Connect", "Slack", "Learn", "Recipes"], ["quiet-nav", "Product", "Bench", "Resources", "Methods"], ["ledger-nav", "Products", "Checkout", "Developers", "Command line"], ["glass-nav", "Commands", "Clipboard", "Extensions", "GitHub"], ["curtain-nav", "Products", "Gateway", "Resources", "Templates"]]) {
      await page.goto(`${base}/navigation/${slug}`);
      const nav = page.locator("main .nv__page").first();
      await nav.getByRole("button", { name: first, exact: true }).hover();
      await nav.getByRole("link", { name: link }).first().waitFor();
      await nav.getByRole("button", { name: next, exact: true }).hover();
      await nav.getByRole("link", { name: other }).first().waitFor();
      await nav.getByRole("link", { name: link }).first().waitFor({ state: "hidden" });
      await nav.getByRole("button", { name: first, exact: true }).focus();
      await page.keyboard.press("ArrowDown");
      await page.waitForFunction((name) => document.activeElement?.textContent?.includes(name), slug === "quiet-nav" ? "Intake" : slug === "glass-nav" ? "Find anything" : slug === "curtain-nav" ? "Runtime" : link);
      await page.keyboard.press("Escape");
      assert.equal(await nav.getByRole("button", { name: first, exact: true }).evaluate((el) => el === document.activeElement), true);
    }
    await page.goto(`${base}/navigation/chapter-nav`);
    const air = page.locator("main .nv__page").first();
    await air.evaluate((el) => el.scrollTo(0, 620));
    await air.locator('[aria-current="location"]').filter({ hasText: "Battery" }).waitFor();
    await page.goto(`${base}/navigation/tuck-nav`);
    const app = page.locator("main .nv__page").first();
    await app.getByRole("button", { name: "Project: storefront" }).click();
    await page.keyboard.type("supp");
    await page.keyboard.press("Enter");
    await app.getByRole("button", { name: "Project: support-agent" }).waitFor();
    await app.getByRole("button", { name: "Traces" }).click();
    await app.getByRole("heading", { name: "Traces" }).waitFor();
    await page.goto(`${base}/navigation/journey-nav`);
    const rada = page.locator("main .nv__page").first();
    await rada.getByRole("button", { name: "Where: Search destinations" }).click();
    await rada.getByRole("button", { name: "Puerto Fuy Tents under the pines" }).click();
    await rada.getByRole("button", { name: "This weekend" }).click();
    await rada.getByRole("button", { name: "One more: Adults" }).click();
    await rada.getByRole("button", { name: "One more: Adults" }).click();
    await rada.getByRole("button", { name: "Search", exact: true }).click();
    await rada.getByRole("status").filter({ hasText: "Puerto Fuy · This weekend · 2 adults" }).waitFor();
  },
  async "sidebars: fold, resize, look inside, write, pin, drill and swipe"(page) {
    const open = async (slug: string) => { await page.goto(`${base}/navigation/${slug}`); return page.locator("main .nv__page").first(); };
    const frame = await open("side-frame");
    const edge = frame.getByRole("separator", { name: "Width of the side" });
    const spot = (await edge.boundingBox())!;
    await page.mouse.move(spot.x + spot.width / 2, spot.y + 200);
    await page.mouse.down();
    await page.mouse.move(spot.x + 60, spot.y + 200, { steps: 6 });
    await page.mouse.up();
    await page.waitForFunction(() => Number(document.querySelector("main [role=separator]")?.getAttribute("aria-valuenow")) > 280);
    await edge.focus();
    await page.keyboard.press("Control+\\");
    await edge.waitFor({ state: "detached" });
    await page.mouse.move(spot.x + 300, spot.y + 200);
    await frame.locator(".bora-sideframe__near").hover();
    await frame.getByRole("button", { name: "Floor plan.pdf" }).click();
    await frame.getByRole("status").filter({ hasText: "Floor plan.pdf" }).waitFor();
    const pages = await open("page-sidebar");
    await pages.getByRole("button", { name: "Handbook", exact: true }).hover();
    await pages.getByRole("button", { name: "Add a page inside Handbook" }).click();
    await page.keyboard.type("Where we eat");
    await page.keyboard.press("Enter");
    await pages.getByRole("heading", { name: "Where we eat" }).waitFor();
    const chat = await open("chat-sidebar");
    await chat.getByRole("button", { name: "Why this query is slow", exact: true }).hover();
    await chat.getByRole("button", { name: "Options for Why this query is slow" }).click();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await chat.getByRole("group", { name: "Pinned" }).getByRole("button", { name: "Why this query is slow", exact: true }).waitFor();
    await chat.getByRole("button", { name: "Letter to the landlord", exact: true }).hover();
    await chat.getByRole("button", { name: "Options for Letter to the landlord" }).click();
    await chat.getByRole("menuitem", { name: "Delete" }).click();
    await chat.getByRole("button", { name: "Undo" }).click();
    await chat.getByRole("button", { name: "Letter to the landlord", exact: true }).waitFor();
    const rooms = await open("channel-sidebar");
    await rooms.getByRole("button", { name: "Channels", exact: true }).click();
    await rooms.getByRole("button", { name: /^suppliers/ }).waitFor({ state: "hidden" });
    await rooms.getByRole("button", { name: /^launch-january/ }).click();
    await rooms.getByRole("status").filter({ hasText: "# launch-january" }).waitFor();
    const drill = await open("drill-sidebar");
    await drill.getByRole("button", { name: "Database" }).focus();
    await page.keyboard.press("Enter");
    await drill.getByRole("button", { name: "Back from Database" }).waitFor();
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => document.activeElement?.textContent === "Database");
    await drill.getByRole("searchbox", { name: "Find a page" }).fill("goog");
    await page.keyboard.press("Enter");
    await drill.getByRole("button", { name: "Back from Providers" }).waitFor();
    const tabs = await open("space-sidebar");
    await tabs.getByRole("button", { name: "Home", exact: true }).click();
    await tabs.getByRole("button", { name: "WhatsApp" }).click();
    await tabs.getByRole("status").filter({ hasText: "WhatsApp" }).waitFor();
    const rail = await open("rail-sidebar");
    await rail.getByRole("button", { name: "Inbox", exact: true }).click();
    await rail.getByRole("button", { name: "VES-214 is blocked" }).click();
    await rail.getByRole("status").filter({ hasText: "VES-214 is blocked" }).waitFor();
    await page.setViewportSize({ width: 360, height: 760 });
    const phone = await open("rail-sidebar");
    await phone.getByRole("button", { name: "Side panel" }).click();
    await phone.getByRole("button", { name: "Release notes" }).click();
    await phone.getByRole("button", { name: "Release notes" }).waitFor({ state: "hidden" });
  },
  async "paper scenes: find, gather, read, stamp, compare and watch"(page) {
    await page.goto(`${base}/illustrations/illustration-drawer`);
    await page.getByRole("searchbox", { name: "Find a shipment" }).first().fill("figs");
    await page.getByRole("button", { name: "Izmir", pressed: true }).first().waitFor();
    await page.getByRole("searchbox", { name: "Find a shipment" }).first().fill("zzz");
    await page.getByText("Nothing about “zzz”").first().waitFor();
    await page.goto(`${base}/illustrations/illustration-wires`);
    await page.getByRole("button", { name: "Packing list.pdf, from Google Drive" }).first().click();
    await page.getByRole("button", { name: "Photo of the seal.jpg, from WhatsApp" }).first().click();
    await page.getByText("Everything is here").first().waitFor();
    await page.goto(`${base}/illustrations/illustration-reader`);
    const ruler = page.getByRole("slider", { name: "Ruler" }).first();
    const box = (await ruler.boundingBox())!;
    await page.mouse.move(box.x + 60, box.y + 12);
    await page.mouse.down();
    await page.mouse.move(box.x + 60, box.y + 130, { steps: 6 });
    await page.mouse.up();
    await page.getByText("2 to put right").first().waitFor();
    await ruler.press("Home");
    await page.getByText("Nothing marked so far").first().waitFor();
    await page.goto(`${base}/illustrations/illustration-stamps`);
    await page.getByRole("button", { name: "Accounts: Paid" }).first().click();
    await page.getByRole("button", { name: "Customs: Cleared" }).first().click();
    await page.getByText("Stamped by every desk").first().waitFor();
    await page.goto(`${base}/illustrations/illustration-versions`);
    const edge = page.getByRole("slider", { name: "Between Monday and Thursday" }).first();
    await edge.press("End");
    assert.equal(await edge.inputValue(), "100");
    await page.goto(`${base}/illustrations/illustration-watch`);
    await page.getByRole("button", { name: "Ask for it: Insurance" }).first().click();
    await page.getByRole("button", { name: "Asked: Insurance" }).first().waitFor();
    await page.getByRole("switch", { name: "Watch this shipment" }).first().click();
    assert.equal(await page.getByRole("button", { name: "Ask for it: Certificate of origin" }).first().isDisabled(), true);
  },
};

let failed = 0;
// ONLY="mail|live" runs the flows whose name matches
const jobs = Object.entries(flows).filter(([name]) => new RegExp(process.env.ONLY ?? "").test(name));
const total = jobs.length;
await Promise.all(Array.from({ length: 5 }, async () => {
  for (let job; (job = jobs.shift()); ) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    context.setDefaultTimeout(6000);
    // A test is not a visit
    await context.route("https://static.cloudflareinsights.com/**", (route) => route.fulfill({ contentType: "text/javascript", body: "" }));
    const page = await context.newPage();
    // Nobody can press a button before React is listening to it
    const goto = page.goto.bind(page);
    page.goto = async (...args) => {
      const response = await goto(...args);
      await page.waitForFunction(() => [...document.querySelectorAll("main :is(button, input, textarea)")].every((el) => Object.keys(el).some((key) => key.startsWith("__reactProps"))));
      return response;
    };
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    try {
      await job[1](page);
      assert.deepEqual(errors, []);
    } catch (error) {
      failed++;
      console.log(`FAIL ${job[0]}\n  ${String((error as Error).message).split("\n").slice(0, 6).join("\n  ")}`);
    }
    await context.close();
  }
}));
await browser.close();
console.log(`${total - failed} of ${total} flows pass`);
process.exit(failed ? 1 : 0);
