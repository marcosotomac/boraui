"use client";

import { useState, type ReactNode } from "react";
import type { AiBrand } from "../../registry/boraui/ai-logo";
import { AgentOpsScreen, type AgentOpsScreenProps } from "../../registry/boraui/agent-ops-screen";
import { CollectScreen, type CollectScreenProps } from "../../registry/boraui/collect-screen";
import { DeskFrame, DeskIcon } from "../../registry/boraui/desk-frame";
import { FreeTimeScreen, type FreePerson } from "../../registry/boraui/free-time-screen";
import { LaunchPlanScreen } from "../../registry/boraui/launch-plan-screen";
import { ReachScreen } from "../../registry/boraui/reach-screen";
import { RolloutScreen } from "../../registry/boraui/rollout-screen";
import { TeamScreen, type TeamMember } from "../../registry/boraui/team-screen";
import { TicketsScreen, type SupportTicket } from "../../registry/boraui/tickets-screen";
import { UsageProfileScreen, type UsagePeriod } from "../../registry/boraui/usage-profile-screen";
import { Desktop } from "../desktop";
import { wait, type Examples } from "./shared";

/** Small marks of the companies in the demos, drawn for them. */
export const Mark = ({ children, box = 24 }: { children: ReactNode; box?: number }) => <svg viewBox={`0 0 ${box} ${box}`} width="25" height="25" fill="currentColor" aria-hidden="true">{children}</svg>;
export const quarry = <Mark><path d="M3 3h11v5H8v8h5v5H3Z" /><path d="M16.5 10.5H21V21h-4.5Z" opacity=".5" /></Mark>;
export const heron = <Mark><path d="M12 2a10 10 0 0 1 10 10H12Z" /><path d="M2 12a10 10 0 0 0 10 10V12Z" /><circle cx="6.5" cy="6.5" r="4" opacity=".45" /></Mark>;

const weeks = [[41, 0, 0], [38, 0, 0], [52, 0, 0], [35, 0, 0], [58, 0, 0], [63, 0, 0], [47, 0, 0], [66, 0, 0], [54, 0, 0], [71, 0, 0], [48.65, 29.24, 0], [0, 38.9, 18], [0, 21.4, 31], [0, 9.8, 38]];
const labels = ["Oct 5", "Oct 12", "Oct 19", "Oct 26", "Nov 2", "Nov 9", "Nov 16", "Nov 23", "Nov 30", "Dec 7", "Dec 14", "Dec 21", "Dec 28", "Jan 4"];
const invoices: CollectScreenProps["invoices"] = [
  { id: "QR-2087", customer: "Northgate Tiles", amount: 17600, due: "12 days late", state: "late", facts: [["Usually pays", "4 days late"], ["Owes in all", "$24,350"], ["Last reminder", "Dec 9"]], draft: { warm: "Hi Lena, QR-2087 for $17,600 was due on December 2. Can you send it this week, or tell me the day it goes out? If something in the order was not right, I would rather hear it now.", firm: "Lena, QR-2087 for $17,600 is 12 days late, and this is our second note. Please pay it by Friday, December 18. New orders wait until it is settled." } },
  { id: "QR-2091", customer: "Fable Kitchens", amount: 8420, due: "5 days late", state: "late", facts: [["Usually pays", "On the day"], ["Owes in all", "$8,420"], ["Last reminder", "None yet"]], draft: { warm: "Hi Tomas, you are always on time, so I guess QR-2091 for $8,420 got lost in the mail. Here it is again, just in case.", firm: "Tomas, QR-2091 for $8,420 was due on December 9. Please send it by Wednesday." } },
  { id: "QR-2094", customer: "Oslo Terrazzo", amount: 6950, due: "2 days late", state: "late", facts: [["Usually pays", "9 days late"], ["Owes in all", "$13,900"], ["Last reminder", "None yet"]], draft: { warm: "Hi Ingrid, a quick note: QR-2094 for $6,950 was due on Saturday. Shall I send the bank details again?", firm: "Ingrid, QR-2094 for $6,950 is late, and QR-2102 is due next week. Please settle the first one before then." } },
  { id: "QR-2099", customer: "Marlow & Finch", amount: 12480, due: "Thu, Dec 17", state: "promised", facts: [["Said so", "Yesterday, by mail"], ["Keeps its word", "8 of 8 times"]] },
  { id: "QR-2102", customer: "Halden Architects", amount: 9810, due: "Fri, Dec 18", state: "promised", facts: [["Said so", "Friday, on the phone"], ["Keeps its word", "5 of 6 times"]] },
  { id: "QR-2085", customer: "Brae Hotels", amount: 21300, due: "Paid today", state: "paid", facts: [["Paid", "2 days early"], ["This year", "$148,200"]] },
];

function Collect() {
  const [place, setPlace] = useState("owed");
  return (
    <Desktop title="Quarry" height={870}>
      <CollectScreen
        frame={{ brand: { name: "Quarry", logo: quarry }, team: { name: "Quarry Stone Co.", note: "Workshop, 24 people" }, accent: "#b5452b", tone: "light", current: place, onNavigate: setPlace, title: "Money owed", note: "Monday, December 14",
          nav: [{ id: "home", label: "Today", icon: "home" }, { id: "owed", label: "Money owed", icon: "money", count: 6 }, { id: "sent", label: "Reminders", icon: "send", count: 3 }, { id: "customers", label: "Customers", icon: "people" }, { id: "jobs", label: "Jobs", icon: "layers" }],
          groups: [{ label: "Accounts", items: [{ id: "bank", label: "Current account", dot: "#2f6f78", note: "$84k" }, { id: "tax", label: "Set aside for tax", dot: "#e2a043", note: "$19k" }] }],
          meter: { label: "December goal", value: "$168,200", of: "$240k", part: 0.7 }, person: { name: "Ines Duarte", role: "Accounts" }, tools: <button type="button" className="bora-desk__btn"><DeskIcon name="plus" size={15} />New invoice</button> }}
        weeks={weeks.map(([paid, promised, planned], i) => ({ label: labels[i], paid: paid * 1000, promised: promised * 1000, planned: planned * 1000 }))}
        now={10} goal={82000}
        figures={[{ label: "Late", value: "$32,970", note: "3 invoices", tone: "bad" }, { label: "Promised", value: "$22,290", note: "This week" }, { label: "They take", value: "27 days", note: "4 fewer than in fall", tone: "good" }]}
        invoices={invoices} onSend={() => wait(900)} />
    </Desktop>
  );
}

const people: FreePerson[] = [
  { id: "ada", name: "Ada Lindqvist", busy: [[0, 9, 10.5], [0, 14, 15], [1, 11, 12.5], [2, 9.5, 11], [2, 15, 17], [3, 13, 14], [4, 9, 10]], focus: [[1, 15, 17]] },
  { id: "theo", name: "Theo Brandt", busy: [[0, 10, 12], [1, 9, 10], [1, 13, 15], [2, 11.5, 13], [3, 9, 10.5], [3, 16, 18], [4, 14, 16]], focus: [[0, 15, 18], [4, 9, 11]] },
  { id: "mira", name: "Mira Costa", busy: [[0, 9, 10], [0, 13, 14], [1, 10, 11.5], [2, 14, 16], [3, 15, 17], [4, 11, 12]], focus: [[2, 9, 12]] },
  { id: "ken", name: "Ken Adeyemi", busy: [[0, 11, 12.5], [0, 16, 17.5], [1, 9.5, 11], [1, 16, 17], [2, 13, 14.5], [3, 9.5, 10.5], [3, 14, 15], [4, 10, 11.5], [4, 15, 17]], focus: [] },
  { id: "sofia", name: "Sofia Renner", busy: [[0, 9, 11], [1, 14, 15.5], [2, 10, 11], [2, 16, 18], [3, 9, 10], [4, 13, 14]], focus: [[1, 9, 11], [3, 13, 15]] },
];
function FreeTime() {
  const [place, setPlace] = useState("week");
  return (
    <Desktop title="Heron" height={800}>
      <FreeTimeScreen topic="Kitchen launch review" people={people} days={["Mon 14", "Tue 15", "Wed 16", "Thu 17", "Fri 18"]} onBook={() => wait(1100)}
        asks={[{ id: "a1", from: "Jonas Weil", what: "Budget for spring", when: "Wed, 11:30" }, { id: "a2", from: "Priya Nair", what: "Coffee, no agenda", when: "Fri, 15:00" }]}
        frame={{ brand: { name: "Heron", logo: heron }, team: { name: "Launch team", note: "Lisbon and Berlin" }, accent: "#2f6f78", tone: "light", current: place, onNavigate: setPlace, title: "Find a time", note: "December 14 to 18",
          nav: [{ id: "week", label: "Find a time", icon: "clock" }, { id: "calendar", label: "Calendar", icon: "calendar" }, { id: "links", label: "Booking pages", icon: "link", count: 4 }, { id: "asked", label: "Asked of you", icon: "inbox", count: 2 }, { id: "team", label: "Team", icon: "people" }],
          groups: [{ label: "Kept free", items: [{ id: "lunch", label: "Lunch", dot: "#e2a043", note: "13:00" }, { id: "alone", label: "Time alone", dot: "#2f6f78", note: "6 h" }] }],
          meter: { label: "Meetings this week", value: "11 h", of: "16 h you allow", part: 0.69 }, person: { name: "Ada Lindqvist", role: "Product" } }} />
    </Desktop>
  );
}

function Frame() {
  const [place, setPlace] = useState("rooms");
  return (
    <DeskFrame brand={{ name: "Heron", logo: heron }} accent="#2f6f78" current={place} onNavigate={setPlace} title={place === "rooms" ? "Rooms" : place === "people" ? "People" : "Bookings"} note="Lisbon"
      nav={[{ id: "rooms", label: "Rooms", icon: "building", count: 5 }, { id: "bookings", label: "Bookings", icon: "calendar", count: 12 }, { id: "people", label: "People", icon: "people" }]}
      meter={{ label: "Desks taken", value: "31", of: "48", part: 31 / 48 }} person={{ name: "Ada Lindqvist", role: "Office" }}
      tools={<button type="button" className="bora-desk__btn" data-main=""><DeskIcon name="plus" size={15} />Book</button>}>
      <ul className="desk-rooms">{[["The long table", "Free until 15:00", 12], ["Window room", "Ada, until 11:30", 4], ["Phone corner", "Free all day", 1], ["Workshop", "Launch team, until 17:00", 20], ["Library", "Free until 13:00", 6]].map(([name, note, seats]) => <li key={name}><strong>{name}</strong><span>{note}</span><small>{seats} {seats === 1 ? "seat" : "seats"}</small></li>)}</ul>
    </DeskFrame>
  );
}

const dice = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const kiln = <Mark><path d="M12 2c5 0 9 4 9 9v11H3V11c0-5 4-9 9-9Zm0 8a4 4 0 0 0-4 4v4h8v-4a4 4 0 0 0-4-4Z" fillRule="evenodd" /></Mark>;
const builds = [["iOS", 62, 0.5], ["Android", 74, 0.85], ["Web", 40, 0.34]].map(([platform, many, spread], row) => { const next = dice(41 + row * 17); return { platform: String(platform), rates: Array.from({ length: Number(many) }, () => Math.max(98.05, 99.93 - (next() + next()) ** 2 * Number(spread) * 0.62)) }; });
function Rollouts() {
  const [gate, setGate] = useState(99.35), [place, setPlace] = useState("rollouts");
  return (
    <Desktop tone="dark" title="Kiln" height={870}>
      <RolloutScreen gate={gate} onGate={setGate} builds={builds} stages={["Team", "5%", "25%", "50%", "Everybody"]} onRollBack={() => wait(1400)}
        figures={[{ label: "Going out", value: "4 releases", note: "1 more than last week", bars: [2, 3, 1, 4, 2, 3, 4] }, { label: "Without a crash", value: "99.61%", note: "All apps, 7 days", bars: [60, 66, 62, 71, 69, 78, 83] }, { label: "To reach everybody", value: "31 hours", note: "From the first person", bars: [52, 47, 49, 40, 38, 36, 31] }]}
        releases={[
          { id: "r1", app: "Checkout", version: "8.4.0", platform: "Android", rate: 98.92, stage: 2, since: "3 h ago", crashes: [{ title: "Card form closes itself", where: "CardFields.kt:118", count: 412 }, { title: "Out of memory in receipt", where: "ReceiptBitmap.kt:47", count: 167 }, { title: "Timeout after paying", where: "PayClient.kt:203", count: 58 }] },
          { id: "r2", app: "Scanner", version: "3.1.2", platform: "iOS", rate: 99.41, stage: 3, since: "5 h ago", crashes: [{ title: "Camera taken by a call", where: "ScanSession.swift:88", count: 73 }, { title: "Torch on old phones", where: "Torch.swift:31", count: 19 }] },
          { id: "r3", app: "Home", version: "12.0.1", platform: "iOS", rate: 99.78, stage: 4, since: "9 h ago", crashes: [{ title: "Widget reads an empty list", where: "HomeWidget.swift:142", count: 22 }] },
          { id: "r4", app: "Orders", version: "5.7.0", platform: "Web", rate: 99.87, stage: 5, since: "Yesterday" },
          { id: "r5", app: "Loyalty", version: "2.2.4", platform: "Android", rate: 99.52, stage: 1, since: "40 min ago", crashes: [{ title: "Stamp animation on tablets", where: "StampView.kt:64", count: 11 }] }]}
        frame={{ brand: { name: "Kiln", logo: kiln }, team: { name: "Bakery apps", note: "5 apps, 3 platforms" }, accent: "#e2a043", tone: "dark", current: place, onNavigate: setPlace, title: "Rollouts", note: "Last three weeks",
          nav: [{ id: "rollouts", label: "Rollouts", icon: "layers", count: 5 }, { id: "crashes", label: "Crashes", icon: "bug", count: 14 }, { id: "flags", label: "Flags", icon: "flag", count: 23 }, { id: "health", label: "Health", icon: "pulse" }, { id: "rules", label: "Rules", icon: "shield" }],
          groups: [{ label: "Platforms", items: [{ id: "ios", label: "iOS", dot: "#d6d3cc", note: "12.0.1" }, { id: "android", label: "Android", dot: "#7fae8c", note: "8.4.0" }, { id: "web", label: "Web", dot: "#e2a043", note: "5.7.0" }] }],
          meter: { label: "On the last version", value: "1.84 M", of: "2.3 M phones", part: 0.8 }, person: { name: "Noor Haddad", role: "Releases" }, tools: <button type="button" className="bora-desk__btn"><DeskIcon name="plus" size={15} />New rollout</button> }} />
    </Desktop>
  );
}

const tally = <Mark><path d="M3 4h4v16H3zM10 9h4v11h-4zM17 2h4v18h-4z" /></Mark>;
const year = (() => { const next = dice(2027); return Array.from({ length: 364 }, (_, i) => { const rest = i % 7 > 4 ? 0.34 : 0.9, push = 0.3 + (i / 364) * 1.3 + Math.sin(i / 23) * 0.32; return i < 352 && next() > rest ? 0 : Math.round((0.3 + next() * next() * 3) * push * 9.4e6); }); })();
const spent = (days: number) => year.slice(-days).reduce((all, day) => all + day, 0);
const share = <Row extends [AiBrand, string, number]>(days: number, rows: Row[]) => rows.map(([brand, name, part]) => ({ brand, name, tokens: Math.round(spent(days) * part) }));
const work: UsagePeriod[] = [
  { id: "7", label: "7 days", agents: share(7, [["claude-code", "Claude Code", 0.53], ["codex", "Codex", 0.34], ["cursor", "Cursor", 0.1], ["gemini", "Gemini CLI", 0.03]]), models: share(7, [["claude", "Claude", 0.6], ["openai", "GPT", 0.31], ["gemini", "Gemini", 0.05], ["kimi", "Kimi", 0.04]]) },
  { id: "30", label: "30 days", agents: share(30, [["claude-code", "Claude Code", 0.44], ["codex", "Codex", 0.35], ["cursor", "Cursor", 0.17], ["gemini", "Gemini CLI", 0.04]]), models: share(30, [["claude", "Claude", 0.53], ["openai", "GPT", 0.35], ["gemini", "Gemini", 0.07], ["kimi", "Kimi", 0.05]]) },
  { id: "all", label: "The year", agents: share(364, [["codex", "Codex", 0.4], ["claude-code", "Claude Code", 0.34], ["cursor", "Cursor", 0.21], ["gemini", "Gemini CLI", 0.05]]), models: share(364, [["claude", "Claude", 0.43], ["openai", "GPT", 0.39], ["gemini", "Gemini", 0.11], ["deepseek", "DeepSeek", 0.07]]) },
];
function Usage() {
  const [place, setPlace] = useState("you");
  return (
    <Desktop tone="dark" title="Tally" height={870}>
      <UsageProfileScreen person={{ name: "Rafael Prado", handle: "@rafa, with agents since 2024" }} days={year} until="2026-12-14" periods={work} facts={[{ label: "Merged", value: "418" }]}
        frame={{ brand: { name: "Tally", logo: tally }, accent: "#e0672f", tone: "dark", current: place, onNavigate: setPlace, title: "You",
          nav: [{ id: "you", label: "You", icon: "person" }, { id: "team", label: "Team", icon: "people", count: 9 }, { id: "sessions", label: "Sessions", icon: "chat" }, { id: "budgets", label: "Budgets", icon: "scale" }, { id: "keys", label: "Keys", icon: "key", count: 3 }],
          groups: [{ label: "Projects", items: [{ id: "api", label: "orchard-api", icon: "folder" }, { id: "web", label: "orchard-web", icon: "folder" }, { id: "docs", label: "handbook", icon: "folder" }] }],
          meter: { label: "December budget", value: "$142", of: "$200", part: 0.71 }, person: { name: "Rafael Prado", role: "Platform" } }} />
    </Desktop>
  );
}

const slipway = <Mark><path d="M2 20 12 3l3.2 5.4L8.5 20Z" /><path d="m17 11.5 5 8.5H12Z" opacity=".5" /></Mark>;
function LaunchPlan() {
  const [place, setPlace] = useState("plan");
  return (
    <Desktop tone="dark" title="Slipway" height={800}>
      <LaunchPlanScreen onLaunch={(_, agent) => wait(agent === "codex" ? 5200 : 4300)}
        steps={[
          { id: "S-41", title: "Agree on how it looks", about: "Three drafts, one picked. Quiet while it works, clear when it is over.", repo: "harbor-web", branch: "design/updates", doneBy: "claude-code" },
          { id: "S-42", title: "Remember where it was", about: "If the machine restarts halfway, the update goes on from the same place.", repo: "harbor-api", branch: "feat/resume", needs: ["S-41"], doneBy: "codex" },
          { id: "S-43", title: "Say what is happening", about: "One line for each stage, in words people use.", repo: "harbor-web", branch: "feat/stage-lines", needs: ["S-41"], doneBy: "claude-code" },
          { id: "S-44", title: "Undo a bad update", about: "One button takes the machine back to yesterday, and nothing of today’s work is lost.", repo: "harbor-api", branch: "feat/undo-update", needs: ["S-42"] },
          { id: "S-45", title: "Show each stage", about: "The bar follows the real work. It never waits at ninety nine.", repo: "harbor-web", branch: "feat/install-stages", needs: ["S-42", "S-43"] },
          { id: "S-46", title: "Try forty old machines", about: "The slowest one we support has four gigabytes and a tired disk.", repo: "harbor-lab", branch: "test/old-machines", needs: ["S-44", "S-45"] },
          { id: "S-47", title: "Write what changed", about: "Half a page, with one picture of the new stages.", repo: "handbook", branch: "docs/4-0", needs: ["S-45"] },
          { id: "S-48", title: "Version 4.0", about: "First to the team, then to everybody on Friday.", repo: "harbor-web", branch: "release/4.0", needs: ["S-46", "S-47"] }]}
        agents={[{ brand: "claude-code", name: "Claude Code" }, { brand: "codex", name: "Codex" }, { brand: "gemini", name: "Gemini", problem: "Signed out" }]}
        log={[{ id: "l1", title: "Say what is happening", note: "Claude Code finished it", time: "17:58" }, { id: "l2", title: "Remember where it was", note: "Codex finished it", time: "17:44" }, { id: "l3", title: "Agree on how it looks", note: "Claude Code finished it", time: "17:20" }]}
        frame={{ brand: { name: "Slipway", logo: slipway }, team: { name: "Harbor", note: "3 repositories" }, accent: "#d9c39a", tone: "dark", current: place, onNavigate: setPlace, title: "Version 4.0", note: "Leaves on Friday, December 18",
          nav: [{ id: "plan", label: "Track", icon: "route" }, { id: "changes", label: "Changes", icon: "layers", count: 2 }, { id: "sessions", label: "Sessions", icon: "chat" }, { id: "log", label: "Log", icon: "book" }],
          groups: [{ label: "Repositories", items: [{ id: "web", label: "harbor-web", icon: "folder", note: "+31" }, { id: "api", label: "harbor-api", icon: "folder", note: "+8" }, { id: "docs", label: "handbook", icon: "folder" }] }],
          person: { name: "Elena Vogt", role: "Lead" }, tools: <button type="button" className="bora-desk__btn"><DeskIcon name="plus" size={15} />New ticket</button> }} />
    </Desktop>
  );
}

const lodge = <Mark><path d="M12 2 2 10v12h7v-8h6v8h7V10Z" /></Mark>;
const members: TeamMember[] = [
  { id: "ines", name: "Vera Aldana", mail: "vera@lodge.studio", role: "owner", week: [14, 9, 17, 12, 20, 2, 0], seen: "Now", you: true, safe: true },
  { id: "otto", name: "Otto Fjeld", mail: "otto@lodge.studio", role: "admin", week: [8, 12, 6, 15, 9, 0, 0], seen: "12 min ago", safe: true },
  { id: "lin", name: "Lin Zhao", mail: "lin@lodge.studio", role: "maker", week: [21, 18, 24, 16, 19, 5, 3], seen: "1 h ago", safe: true },
  { id: "samir", name: "Samir Okoye", mail: "samir@lodge.studio", role: "maker", week: [4, 0, 7, 9, 3, 0, 0], seen: "Yesterday" },
  { id: "june", name: "June Harlow", mail: "june@harlowbooks.com", role: "guest", week: [0, 2, 0, 1, 0, 0, 0], seen: "Thursday" }];
function Team() {
  const [place, setPlace] = useState("team");
  return (
    <Desktop title="Lodge" height={870}>
      <TeamScreen settings={{ name: "Lodge Studio", address: "lodge-studio", region: "eu", rules: ["devices", "export"] }} domain=".lodge.app" onSave={() => wait(900)} onInvite={() => wait(700)} members={members}
        regions={[{ value: "eu", label: "Europe", note: "Frankfurt, and it never leaves" }, { value: "us", label: "America", note: "Virginia, closest to most of your customers" }, { value: "sa", label: "Brazil", note: "São Paulo, fastest for the south" }]}
        rules={[{ id: "passkeys", title: "Passkeys for everybody", about: "A finger or a face, and no password to steal", worth: 40 }, { id: "devices", title: "Known computers only", about: "A new one waits for an admin", worth: 25 }, { id: "sleep", title: "Leave after eight hours", about: "Nobody stays signed in overnight", worth: 15 }, { id: "export", title: "Two people to export", about: "One asks and another one says yes", worth: 20 }]}
        roles={[{ id: "owner", name: "Owner", can: "Everything, and the bill" }, { id: "admin", name: "Admin", can: "People, rules and every project" }, { id: "maker", name: "Maker", can: "Creates and changes projects" }, { id: "guest", name: "Guest", can: "Sees and comments what you share" }]}
        frame={{ brand: { name: "Lodge", logo: lodge }, team: { name: "Lodge Studio", note: "Five people" }, accent: "#56693a", tone: "light", current: place, onNavigate: setPlace, title: "Team and access",
          nav: [{ id: "team", label: "Team and access", icon: "people" }, { id: "you", label: "You", icon: "person" }, { id: "bill", label: "Bill", icon: "money" }, { id: "alerts", label: "Alerts", icon: "bell" }, { id: "keys", label: "Keys", icon: "key", count: 4 }, { id: "log", label: "Log", icon: "book" }],
          groups: [{ label: "Projects", items: [{ id: "atlas", label: "Atlas of rivers", icon: "folder" }, { id: "winter", label: "Winter catalog", icon: "folder" }, { id: "site", label: "New site", icon: "folder" }] }],
          meter: { label: "Seats", value: "5", of: "8", part: 0.625 }, person: { name: "Vera Aldana", role: "Owner" } }} />
    </Desktop>
  );
}

const parcel = <Mark><path d="M2 7.5 12 2l10 5.5V9L12 14.5 2 9Z" /><path d="M2 12v5l10 5.5V17.5ZM22 12v5l-10 5.5V17.5Z" opacity=".55" /></Mark>;
const tickets: SupportTicket[] = [
  { id: "P-318", subject: "The lamp came without its cable", customer: "Clara Boumans", from: "whatsapp", column: "new", fuse: [9, 60], text: "Hi! It arrived today and it is beautiful, but there is no cable in the box. I looked twice. We have people over on Saturday, can it be here by then?", facts: [["Order", "Arc lamp, $184"], ["With you since", "2022, 6 orders"], ["Cable in stock", "41 in Utrecht"]], answer: "Hi Clara, sorry about that. A cable leaves Utrecht this afternoon and gets to you on Thursday, well before Saturday. Nothing to pay and nothing to send back." },
  { id: "P-321", subject: "Can I change the address?", customer: "Dario Neri", from: "instagram", column: "new", fuse: [38, 60], text: "I moved last week and forgot to tell you. The order is from this morning. New address is in my profile.", facts: [["Order", "Two stools, $260"], ["Leaves", "Tomorrow, 8:00"]], answer: "Hi Dario, done. Both stools go to the new address, and they still leave tomorrow morning." },
  { id: "P-324", subject: "Invoice with the company name", customer: "Halden Architects", from: "gmail", column: "new", fuse: [205, 240], text: "Could you send the invoice of November again, made out to Halden Architects BV? Our accountant needs it before the end of the month.", facts: [["Orders in November", "3, $1,942"]] },
  { id: "P-309", subject: "The oak shelf is a little bent", customer: "Maud Kessler", from: "gmail", column: "ours", fuse: [26, 120], who: "Ada Lindqvist", text: "I attach three pictures. It holds, but you can see it from the sofa and now I can’t stop looking at it.", facts: [["Order", "Oak shelf, $320"], ["Bought", "19 days ago"]], answer: "Hi Maud, I see it in the second picture, and I would not stop looking either. We can send a new one on Monday and take this one back the same day." },
  { id: "P-312", subject: "Wholesale prices for a hotel", customer: "Brae Hotels", from: "slack", column: "ours", who: "Theo Brandt", fuse: [310, 480], text: "We are furnishing 24 rooms in spring. Is there a price for that many lamps, and could you hold them until March?", facts: [["Would be", "24 Arc lamps, $4,416"]] },
  { id: "P-301", subject: "It says delivered, but it isn’t", customer: "Ivo Marsh", from: "whatsapp", column: "theirs", who: "Ada Lindqvist", text: "The app says it was left with a neighbour. I asked all of them.", facts: [["Carrier", "Looking for it since Monday"]] },
  { id: "P-296", subject: "How do I clean the linen shade?", customer: "Noa Peretz", from: "instagram", column: "theirs", who: "Theo Brandt", text: "There is a coffee stain. Don’t ask.", facts: [["Owns", "Linen shade, sand"]] }];
function Tickets() {
  const [place, setPlace] = useState("board");
  return (
    <Desktop title="Parcel" height={850}>
      <TicketsScreen tickets={tickets} answered="theirs" onAnswer={() => wait(1000)} columns={[{ id: "new", label: "New", empty: "Nobody is waiting" }, { id: "ours", label: "With us", empty: "Nothing on your side" }, { id: "theirs", label: "With them", empty: "Nobody owes you an answer" }, { id: "done", label: "Solved", empty: "Drop here what is solved" }]}
        frame={{ brand: { name: "Parcel", logo: parcel }, team: { name: "Studio shop", note: "Support, 3 people" }, accent: "#c8431f", tone: "light", current: place, onNavigate: setPlace, title: "Support", note: "Tuesday, 10:42",
          nav: [{ id: "board", label: "Board", icon: "layers", count: 7 }, { id: "yours", label: "Yours", icon: "inbox", count: 2 }, { id: "customers", label: "Customers", icon: "people" }, { id: "answers", label: "Saved answers", icon: "chat", count: 18 }, { id: "guide", label: "Help pages", icon: "book" }],
          groups: [{ label: "On shift", items: [{ id: "ada", label: "Ada", dot: "#4d8a63", note: "2" }, { id: "theo", label: "Theo", dot: "#4d8a63", note: "2" }, { id: "mira", label: "Mira", dot: "#a9a7a1", note: "At 13:00" }] }],
          meter: { label: "Answered in time", value: "94", of: "100 this week", part: 0.94 }, person: { name: "Ada Lindqvist", role: "Support" } }} />
    </Desktop>
  );
}

const foreman = <Mark><circle cx="6" cy="6" r="4" /><circle cx="18" cy="6" r="4" /><circle cx="6" cy="18" r="4" /><path d="M14 14h8v8h-8z" opacity=".45" /></Mark>;
const day = Array.from({ length: 24 }, (_, i) => `${String((i + 11) % 24).padStart(2, "0")}:00`);
const runs = [64, 71, 82, 88, 97, 91, 84, 72, 58, 41, 33, 24, 19, 17, 15, 18, 26, 47, 78, 104, 118, 109, 121, 126], failed = [1, 0, 2, 1, 1, 3, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 2, 9, 12, 6, 2, 1, 1];
const beat = (seed: number, slow: number[], bad: number[] = []) => Array.from({ length: 24 }, (_, i) => bad.includes(i) ? 0 : slow.includes((i + seed) % 24) ? 0.5 : 1);
const crew: AgentOpsScreenProps["agents"] = [
  { id: "a1", name: "Reply to customers", brand: "claude", job: "Mail and WhatsApp", runs: 612, cost: 18.4, state: "working", beat: beat(2, [5]) },
  { id: "a2", name: "Match payments", brand: "openai", job: "Bank, SAP and Stripe", runs: 431, cost: 9.12, state: "waiting", beat: beat(1, [20], [18, 19, 20]) },
  { id: "a3", name: "Read contracts", brand: "gemini", job: "New files in Drive", runs: 208, cost: 6.75, state: "working", beat: beat(0, [9, 10]) },
  { id: "a4", name: "Fix small bugs", brand: "codex", job: "Issues with a red label", runs: 173, cost: 14.2, state: "working", beat: beat(4, [22], [19]) },
  { id: "a5", name: "Translate the shop", brand: "mistral", job: "Six languages", runs: 79, cost: 1.08, state: "stopped", beat: beat(7, []) }];
function AgentOps() {
  const [place, setPlace] = useState("shift");
  return (
    <Desktop title="Foreman" height={870}>
      <AgentOpsScreen hours={day} agents={crew} marks={[{ hour: 18, label: "The bank changed its files" }]} onFix={() => wait(1600)}
        measures={[{ id: "runs", label: "Runs", values: runs, bad: failed, note: "18% more than yesterday", tone: "good" }, { id: "cost", label: "Spent", values: runs.map((n, i) => n * 0.031 + (i % 5) * 0.12), format: { style: "currency", currency: "USD" }, note: "Under the $80 a day" }, { id: "wait", label: "Waited for a person", values: [4, 6, 5, 7, 9, 8, 5, 3, 2, 1, 0, 0, 0, 0, 0, 1, 3, 8, 14, 11, 7, 6, 5, 4], note: "Mostly before lunch", format: { maximumFractionDigits: 0 } }, { id: "time", label: "Minutes for each run", values: runs.map((n, i) => 1.4 + (failed[i] > 5 ? 1.9 : 0.2) + (i % 4) * 0.12), by: "mean", format: { minimumFractionDigits: 1, maximumFractionDigits: 1 }, note: "Slower since 5:00", tone: "bad" }]}
        reasons={[{ label: "A column has a new name", count: 27, fix: "Teach it the new name" }, { label: "The bank took too long", count: 11, fix: "Wait a little more" }, { label: "Not allowed to open", count: 6, fix: "Ask for access" }]}
        feed={[{ id: "f1", agent: "Match payments", text: "needs you for one transfer", time: "10:41", tone: "wait" }, { id: "f2", agent: "Fix small bugs", text: "opened a change for the menu", time: "10:38", tone: "good" }, { id: "f3", agent: "Reply to customers", text: "answered 14 mails", time: "10:30", tone: "good" }, { id: "f4", agent: "Match payments", text: "could not read a file", time: "10:22", tone: "bad" }]}
        frame={{ brand: { name: "Foreman", logo: foreman }, team: { name: "Operations", note: "Five agents" }, accent: "#2b2b2e", tone: "light", current: place, onNavigate: setPlace, title: "The shift", note: "Last 24 hours",
          nav: [{ id: "shift", label: "The shift", icon: "pulse" }, { id: "agents", label: "Agents", icon: "bot", count: 5 }, { id: "needs", label: "Needs you", icon: "inbox", count: 1 }, { id: "routes", label: "Routes", icon: "route" }, { id: "limits", label: "Limits", icon: "sliders" }, { id: "alarms", label: "Alarms", icon: "alarm" }],
          groups: [{ label: "Places", items: [{ id: "live", label: "Live", dot: "#4d8a63" }, { id: "test", label: "Practice", dot: "#e2a043" }] }],
          meter: { label: "Budget for today", value: "$56", of: "$80", part: 0.7 }, person: { name: "Marta Oliva", role: "Operations" } }} />
    </Desktop>
  );
}

const overtone = <Mark><path d="M3 9h3v6H3zM8 5h3v14H8zM13 2h3v20h-3zM18 7h3v10h-3z" /></Mark>;
function Reach() {
  const [place, setPlace] = useState("flow");
  return (
    <Desktop title="Overtone" height={870}>
      <ReachScreen onTell={() => setPlace("money")} flows={[
        { format: "Long talks", app: "youtube", minutes: 612400, earned: 2204 }, { format: "Long talks", app: "instagram", minutes: 148200, earned: 326 }, { format: "Long talks", app: "tiktok", minutes: 171900 },
        { format: "Field notes", app: "youtube", minutes: 268300, earned: 1127 }, { format: "Field notes", app: "instagram", minutes: 331700, earned: 1824 }, { format: "Field notes", app: "tiktok", minutes: 246100 },
        { format: "Small lessons", app: "youtube", minutes: 192800, earned: 598 }, { format: "Small lessons", app: "instagram", minutes: 121500, earned: 279 }, { format: "Small lessons", app: "tiktok", minutes: 134600 }]}
        pieces={[{ id: "p1", title: "A night with the last lighthouse keeper", format: "Field notes", app: "instagram", minutes: 118400, earned: 688, when: "Nov 21" }, { id: "p2", title: "Two hours on how bridges fall", format: "Long talks", app: "youtube", minutes: 164200, earned: 612, when: "Oct 30" }, { id: "p3", title: "What salt does to a harbor", format: "Field notes", app: "youtube", minutes: 81700, earned: 371, when: "Dec 4" }, { id: "p4", title: "Tie one knot for everything", format: "Small lessons", app: "youtube", minutes: 72300, earned: 233, when: "Nov 9" }]}
        frame={{ brand: { name: "Overtone", logo: overtone }, team: { name: "Salt & Iron", note: "Three apps" }, accent: "#c07a1c", tone: "light", current: place, onNavigate: setPlace, title: "Reach", note: "October to December",
          nav: [{ id: "flow", label: "Reach", icon: "route" }, { id: "pieces", label: "Pieces", icon: "layers", count: 34 }, { id: "people", label: "People", icon: "people" }, { id: "money", label: "Money", icon: "money" }, { id: "partners", label: "Partners", icon: "link", count: 3 }],
          groups: [{ label: "Next", items: [{ id: "n1", label: "The rope factory", dot: "#c07a1c", note: "Tue" }, { id: "n2", label: "How cranes see", dot: "#8a8780", note: "Fri" }] }],
          meter: { label: "Goal of the season", value: "$6,358", of: "$8,000", part: 0.795 }, person: { name: "Leo Marchetti", role: "Host" }, tools: <button type="button" className="bora-desk__btn"><DeskIcon name="plus" size={15} />Add an app</button> }} />
    </Desktop>
  );
}

export const desks: Examples = {
  "team-screen": [["Change a role, then go back", <Team />]],
  "tickets-screen": [["Drag a ticket, answer another", <Tickets />]],
  "agent-ops-screen": [["Open another number", <AgentOps />]],
  "reach-screen": [["Turn minutes into money", <Reach />]],
  "rollout-screen": [["Drag the gate", <Rollouts />]],
  "usage-profile-screen": [["The same year, three ways", <Usage />]],
  "launch-plan-screen": [["Drag an agent onto an open station", <LaunchPlan />]],
  "collect-screen": [["Pick an invoice, change the tone", <Collect />]],
  "free-time-screen": [["Take somebody out of the meeting", <FreeTime />]],
  "desk-frame": [["Move around", <Frame />]],
};
