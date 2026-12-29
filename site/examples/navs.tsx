"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AiLogo } from "../../registry/boraui/ai-logo";
import { AppLogo, appTitle, type AppName } from "../../registry/boraui/app-logo";
import { ChapterNav } from "../../registry/boraui/chapter-nav";
import { CurtainNav } from "../../registry/boraui/curtain-nav";
import { GlassNav } from "../../registry/boraui/glass-nav";
import { JourneyNav } from "../../registry/boraui/journey-nav";
import { LedgerNav } from "../../registry/boraui/ledger-nav";
import { NavSheet, type NavGroup, type NavItem } from "../../registry/boraui/nav-sheet";
import { PersonMark } from "../../registry/boraui/person-mark";
import { QuietNav } from "../../registry/boraui/quiet-nav";
import { TuckNav, type TuckTab } from "../../registry/boraui/tuck-nav";
import type { Examples } from "./shared";
import "./navs.css";

const WIDTH = 1080;
/** A page that scrolls on its own. As wide as a laptop where there is room, and its natural size on a phone. */
function Page({ children, look, name, height = 620 }: { children: ReactNode; look: string; name: string; height?: number }) {
  const box = useRef<HTMLDivElement>(null), [scale, setScale] = useState<number>();
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setScale(entry.contentRect.width < 620 && !box.current!.closest(".miniature, .tile") ? 1 : entry.contentRect.width / WIDTH));
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  const phone = scale === 1;
  return (
    <div ref={box} className="nv" data-ready={scale ? "" : undefined} style={{ height: scale && !phone ? height * scale : 580 }}>
      <div className={`nv__page nv--${look}`} tabIndex={0} role="region" aria-label={name} style={scale && !phone ? { width: WIDTH, height, transform: `scale(${scale})` } : undefined}>{scale && children}</div>
    </div>
  );
}
const g = (title: string, ...links: (string | [string, string?, ReactNode?])[]): NavGroup => ({ title, links: links.map((link) => (typeof link === "string" ? { label: link, href: "#" } : { label: link[0], text: link[1], icon: link[2], href: "#" })) });
const ends = (a: string, b: string) => <><a href="#">{a}</a><a href="#">{b}</a></>;
const app = (name: AppName) => <AppLogo app={name} size={20} label={null} />;

/* One sheet: Cordel ties apps together */
const cordel = <svg viewBox="0 0 26 26" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><circle cx="9" cy="13" r="6" /><circle cx="17" cy="13" r="6" /></svg>;
const cordelItems: NavItem[] = [
  { label: "Connect", groups: [g("Talk", ["Slack", "Channels and threads", app("slack")], ["Gmail", "Mail and labels", app("gmail")], ["WhatsApp", "Customers who write", app("whatsapp")]), g("Work", ["Notion", "Pages and tables", app("notion")], ["Linear", "Tasks and cycles", app("linear")], ["Figma", "Files and comments", app("figma")])] },
  { label: "Learn", groups: [g("Begin here", ["Your first knot", "Two apps in four minutes"], ["Recipes", "62 that people use every day"], ["What changed", "Every Thursday"])] },
  { label: "Company", groups: [g("Who we are", ["The workshop", "Nine people in Valparaíso"], ["Letters", "We write once a month"]), g("Talk to us", ["Support", "A person answers"], ["Press", "Logos and photographs"])] },
  { label: "Pricing", href: "#" },
];
const Cordel = () => <Page look="cordel" name="Cordel"><NavSheet brand={<>{cordel}Cordel</>} items={cordelItems} defaultOpen="Connect" actions={ends("Log in", "Tie two apps")} /><section><h3>Your apps,<br />on the same rope.</h3><div>{(["slack", "notion", "gmail", "linear", "figma"] as AppName[]).map((one) => <span key={one} title={appTitle(one)}><AppLogo app={one} size={34} label={null} /></span>)}</div></section><section><p>What happens in one app arrives in the next, with its files and the name of who sent it.</p></section></Page>;

/* Quiet: Vesper, where agents take tasks */
const vesper = <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 1.5a10.5 10.5 0 1 0 10.5 10.5H12Z" /><path d="M14.5 1.8a10.5 10.5 0 0 1 7.7 7.7h-7.7Z" opacity=".5" /></svg>;
const news = (what: string, where: string) => <><span><a href="#">New</a>&ensp;{what}</span><a href="#">{where}</a></>;
const vesperItems: NavItem[] = [
  { label: "Product", groups: [g("Plan", ["Intake", "Where requests arrive"], ["Briefs", "What has to be true"]), g("Build", ["Bench", "Every agent in one room"], ["Night shift", "Work while you sleep"]), g("Review", ["Proofs", "See it before you merge"], ["Ledger", "Who did what, and why"]), g("More", "Security", "Integrations", "Changelog")], foot: news("Night shift can now ask you one question", "Read about it") },
  { label: "Resources", groups: [g("Learn", ["Guides", "From the first brief"], ["Methods", "How good teams work"]), g("Build with it", ["API", "Read and write everything"], ["MCP", "Bring your own agent"])], foot: news("Methods, a small book", "Open the book") },
  { label: "Customers", href: "#" }, { label: "Pricing", href: "#" }, { label: "Now", href: "#" },
];
const runs: ["claude" | "codex" | "gemini" | "cursor", string, string, string, string][] = [["claude", "VES-418", "Keep the cursor when a brief reloads", "Proof ready", "2 min"], ["codex", "VES-421", "Merge the two export queues", "Building", "6 min"], ["gemini", "VES-409", "Find why the intake mail repeats", "Asked you", "11 min"], ["claude", "VES-402", "Dark tables lose their first line", "Merged", "1 h"], ["cursor", "VES-397", "Shorter names in the side bar", "Merged", "3 h"], ["codex", "VES-390", "One place for every date format", "Merged", "5 h"]];
const Vesper = () => <Page look="vesper" name="Vesper"><QuietNav brand={<>{vesper}Vesper</>} items={vesperItems} defaultOpen="Product" actions={ends("Log in", "Sign up")} /><section><h3>Hand it over at six.<br />Review it at nine.</h3><p>Vesper gives each task to an agent and leaves you the proof.</p></section><ul>{runs.map(([who, id, what, state, when]) => <li key={id} data-state={state}><AiLogo brand={who} size={18} label={null} /><small>{id}</small><b>{what}</b><span>{state}</span><small>{when}</small></li>)}</ul></Page>;

/* Ledger: Bursar moves money */
const Fair = () => <div className="nv-fair"><b>Open Till, Lisbon</b><p>Two days with the people who run the counters. 14 and 15 May.</p><a href="#">Save a seat</a></div>;
const bursarItems: NavItem[] = [
  { label: "Products", groups: [g("Get paid", ["Checkout", "A page ready to sell"], ["Counter", "Payments in person"], ["Links", "Charge without a site"], ["Invoices", "Sent and followed up"]), g("Keep it moving", ["Subscriptions", "Charges that repeat"], ["Taxes", "In 41 countries"], ["Recovery", "Cards that failed"]), g("Hold it", ["Accounts", "Balance in 12 currencies"], ["Payouts", "To people and shops"], ["Cards", "For your team"])], aside: <Fair />, foot: <><a href="#">See all products</a><span>All systems are working</span></> },
  { label: "Solutions", groups: [g("By size", ["First sale", "Open this afternoon"], ["Growing", "More countries, same team"]), g("By trade", ["Shops", "Counter and web together"], ["Platforms", "Pay your sellers"], ["Schools", "Fees by month"])], foot: <><a href="#">Read how others do it</a></> },
  { label: "Developers", groups: [g("Documentation", ["Start here", "First payment in test mode"], ["Reference", "Every call, with its answer"]), g("Tools", ["Command line", "Listen and replay events"], ["Libraries", "Eight languages"], ["Status", "Minute by minute"])], foot: <><a href="#">Get your test keys</a></> },
  { label: "Pricing", href: "#" },
];
const Bursar = () => <Page look="bursar" name="Bursar"><LedgerNav brand="Bursar" items={bursarItems} defaultOpen="Products" actions={ends("Sign in", "Open an account")} /><section><h3>Money that arrives, <span>counted, taxed and already in the right account.</span></h3><p><a href="#">Open an account</a><a href="#">Talk to sales</a></p></section><ul>{(["shopify", "notion", "slack", "figma", "linear", "zoom"] as AppName[]).map((one) => <li key={one}><AppLogo app={one} size={22} label={null} />{appTitle(one)}</li>)}</ul><section><h3>One balance for every sale.</h3><p>The counter, the web and the invoice end in the same place, the same day.</p></section></Page>;

/* Glass: Flint, a launcher */
const flint = <svg viewBox="0 0 26 26" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="square" aria-hidden="true"><path d="m6 5 8 8-8 8M15 21h6" /></svg>;
const flintItems: NavItem[] = [
  { label: "Commands", groups: [g("Without the mouse", ["Find anything", "Files, people, tabs"], ["Clipboard", "The last 500 things"], ["Windows", "Put each one in place"]), g("With agents", ["Ask", "An answer over any app"], ["Hand off", "It works, you keep going"], ["Repeat", "Yesterday’s steps again"])] },
  { label: "Extensions", groups: [g("Most installed", ["GitHub", "Reviews and branches", app("github")], ["Linear", "File a task in a second", app("linear")], ["Slack", "Status and quick replies", app("slack")])] },
  { label: "Teams", href: "#" }, { label: "Journal", href: "#" }, { label: "Pricing", href: "#" },
];
const keysList: [AppName, string, string][] = [["github", "Review requests", "Command"], ["linear", "Create an issue", "Command"], ["slack", "Set your status", "Command"], ["google-calendar", "Today’s meetings", "Command"], ["figma", "Search files", "Command"], ["notion", "Search pages", "Command"], ["gmail", "Unread mail", "Command"], ["zoom", "Join the next meeting", "Command"]];
const Flint = () => <Page look="flint" name="Flint"><GlassNav brand={<>{flint}Flint</>} items={flintItems} defaultOpen="Commands" actions={ends("Log in", "Download")} /><section><h3>One key, and it is done.</h3><p>Press it over any app, write three letters and go back to what you were doing.</p></section><div className="nv-keys"><p>Search for apps and commands</p><ul>{keysList.map(([one, what, kind], i) => <li key={what} data-on={i === 0 || undefined}><AppLogo app={one} size={22} label={null} /><b>{what}</b><span>{appTitle(one)}</span><small>{kind}</small></li>)}</ul></div></Page>;

/* Curtain: Plinth holds what you publish */
const plinth = <svg viewBox="0 0 26 26" width="22" height="22" fill="currentColor" aria-label="Plinth" role="img"><path d="M3 3h20v7H3ZM8 12h10v11H8Z" /></svg>;
const plinthItems: NavItem[] = [
  { label: "Products", groups: [g("Agents", ["Runtime", "Hours, not seconds"], ["Gateway", "Any model, one key"], ["Sandbox", "Safe to run"], ["Memory", "It remembers"]), g("Platform", ["Publish", "On every push"], ["Preview", "A link per branch"], ["Edge", "Near everyone"], ["Queues", "Nothing is lost"]), g("Watch", ["Traces", "Step by step"], ["Alerts", "Only real ones"], ["Firewall", "Closed by default"])] },
  { label: "Resources", groups: [g("Read", ["Docs", "Start here"], ["Journal", "How we build"]), g("Take", ["Templates", "34 to begin"], ["Examples", "Small and complete"]), g("Meet", ["Community", "11,000 people"], ["Events", "Next: Oslo"])] },
  { label: "Enterprise", href: "#" }, { label: "Pricing", href: "#" },
];
const Plinth = () => <Page look="plinth" name="Plinth"><CurtainNav brand={plinth} items={plinthItems} defaultOpen="Products" actions={<><a href="#">Get a demo</a><a href="#">Log in</a><a href="#">Sign up</a></>} /><section><h3>Put it on<br />something solid</h3><ul><li><a href="#">For the agents you run</a></li><li><a href="#">For the sites you publish</a></li><li><a href="#">For the team that is on call</a></li></ul></section><section><p>You push, it stays up. Every branch has its own address, and going back takes one press.</p></section></Page>;

/* Chapters: a family of computers, in the plain light of a shop */
const screen = (x: number, y: number, w: number, h: number) => <><rect x={x} y={y} width={w} height={h} rx="1.8" fill="#1c1c1e" /><rect x={x + 1.3} y={y + 1.3} width={w - 2.6} height={h - 2.6} rx=".8" fill="#3d4045" /></>;
const base = (x: number, w: number) => <><rect x={x} y="43.6" width={w} height="2" rx="1" fill="#b9bbbf" /><rect x={x + w / 2 - 5} y="43.6" width="10" height=".9" rx=".4" fill="#8e9095" /></>;
const metal = "#d3d5d8", shadeOf = "#a6a8ad";
const family: [string, string | undefined, ReactNode][] = [
  ["Air", "New", <>{screen(13, 17, 42, 27)}{base(8, 52)}</>],
  ["Pro", undefined, <>{screen(16, 13, 48, 31)}{base(11, 58)}{screen(5, 19, 38, 25)}{base(1, 46)}</>],
  ["One", undefined, <><rect x="10" y="3" width="50" height="35" rx="2" fill={metal} />{screen(10, 3, 50, 29)}<path d="M30 38h10l1.5 7h-13Z" fill={shadeOf} /><rect x="26" y="44.4" width="18" height="1.2" rx=".6" fill={metal} /></>],
  ["Mini", undefined, <><rect x="21" y="34" width="28" height="11" rx="2.6" fill={metal} /><circle cx="26" cy="41" r=".8" fill="#55585e" /><circle cx="29.5" cy="41" r=".8" fill="#55585e" /><circle cx="44.5" cy="41" r=".5" fill="#fff" /></>],
  ["Studio", undefined, <><rect x="17" y="24" width="36" height="21" rx="3" fill={metal} /><rect x="17" y="43" width="36" height="2" rx="1" fill={shadeOf} /><rect x="22" y="37.5" width="1.6" height="3.4" rx=".8" fill="#55585e" /><rect x="25.5" y="37.5" width="1.6" height="3.4" rx=".8" fill="#55585e" /><rect x="30" y="38.6" width="7" height="1.2" rx=".6" fill="#55585e" /></>],
  ["Display", undefined, <>{screen(7, 4, 56, 33)}<path d="M31 37h8v8h-8Z" fill={shadeOf} /><rect x="25" y="44.2" width="20" height="1.4" rx=".7" fill={metal} /></>],
  ["Tablet", undefined, <><rect x="21" y="7" width="28" height="38" rx="3.4" fill="#1c1c1e" /><rect x="23" y="9" width="24" height="34" rx="1.8" fill="#3d4045" /></>],
  ["Phone", "New", <><rect x="26" y="9" width="18" height="36" rx="4.6" fill={metal} /><rect x="27" y="10" width="16" height="34" rx="3.8" fill="#1c1c1e" /><rect x="32" y="11.8" width="6" height="1.7" rx=".85" fill="#000" /></>],
  ["Compare", undefined, <><path d="M28 14v31M42 14v31" stroke="#1d1d1f" strokeOpacity="0" /><rect x="17" y="16" width="16" height="29" rx="2.4" fill="none" stroke="currentColor" strokeWidth="1.5" /><rect x="37" y="16" width="16" height="29" rx="2.4" fill="none" stroke="currentColor" strokeWidth="1.5" /></>],
];
const specs: [string, string][] = [["18 hours", "of battery, measured with the screen on"], ["1.24 kg", "with the lid closed"], ["11.3 mm", "at its thickest point"]];
const Air = () => <Page look="air" name="Air"><ChapterNav title="Air" chapters={family.map(([name, note, art]) => ({ name, note, href: "#", art: <svg viewBox="0 0 70 46" width="70" height="46" aria-hidden="true">{art}</svg> }))} links={[{ label: "Overview", href: "#air-overview" }, { label: "Battery", href: "#air-battery" }, { label: "Tech specs", href: "#air-specs" }]} price="From $999" action={{ label: "Buy", href: "#" }} />
  <section id="air-overview"><h3>Air</h3><p>Light enough to forget. Fast enough to finish.</p><p><a href="#">Buy</a><a href="#">Watch the film</a></p></section><section id="air-battery"><h3>Get the highlights.</h3><ul>{specs.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul></section><section id="air-specs"><h3>Tech specs.</h3><dl><dt>Display</dt><dd>13.6 inches, 2560 by 1664</dd><dt>Memory</dt><dd>16, 24 or 32 GB</dd><dt>Storage</dt><dd>From 256 GB to 2 TB</dd><dt>Ports</dt><dd>Two USB-C, headphones</dd></dl></section></Page>;

/* Tuck: the lines of a hosting app */
const tile = (color: string, d: string) => <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><rect width="20" height="20" rx="6" fill={color} /><path d={d} fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const teams = [{ id: "north", name: "Northbound", note: "Pro", mark: tile("#b5452b", "M6 13V7l8 6V7") }, { id: "own", name: "Ana’s own things", note: "Free", mark: tile("#33665a", "m6 13 4-7 4 7M7.5 11h5") }, { id: "fair", name: "Oslo fair", note: "Pro", mark: tile("#96691d", "M6 10a4 4 0 0 0 8 0 4 4 0 0 0-8 0") }];
const projects = [{ id: "shop", name: "storefront", mark: app("shopify") }, { id: "docs", name: "docs", mark: app("notion") }, { id: "bot", name: "support-agent", mark: <AiLogo brand="claude" size={18} label={null} /> }, { id: "sheet", name: "price-sheet", mark: app("google-sheets") }];
const tabs: TuckTab[] = [{ id: "over", label: "Overview" }, { id: "pub", label: "Publications", count: 3 }, { id: "trace", label: "Traces" }, { id: "agents", label: "Agents" }, { id: "store", label: "Storage" }, { id: "wall", label: "Firewall" }, { id: "set", label: "Settings" }];
const pushes: [string, string, string, string][] = [["Shorter checkout on phones", "main", "Live", "4 min"], ["Prices in soles and pesos", "prices", "Preview", "22 min"], ["Load the font once", "main", "Kept", "1 h"], ["New empty cart", "cart", "Preview", "2 h"], ["Undo the banner", "main", "Kept", "5 h"], ["Winter photos", "main", "Kept", "1 day"], ["Search by size", "search", "Stopped", "1 day"], ["Tidy the footer", "main", "Kept", "2 days"], ["Ask for the postcode later", "cart", "Kept", "3 days"], ["Say what is out of stock", "main", "Kept", "4 days"]];
function Plinths() {
  const [way, setWay] = useState(["north", "shop"]), [tab, setTab] = useState("pub");
  return <Page look="app" name="Publications"><TuckNav brand={plinth} trail={[{ label: "Team", places: teams, value: way[0] }, { label: "Project", places: projects, value: way[1] }]} onMove={(step, place) => setWay(way.map((one, i) => (i === step ? place.id : one)))} tabs={tabs} value={tab} onChange={setTab} actions={<PersonMark name="Ana Ferro" size={30} />} /><section><h3>{tabs.find((one) => one.id === tab)!.label}</h3><ul>{pushes.map(([what, branch, state, when]) => <li key={what} data-state={state}><b>{what}</b><small>{branch}</small><span>{state}</span><small>{when}</small></li>)}</ul></section></Page>;
}

/* Journey: Rada rents places by the water */
const rada = <svg viewBox="0 0 26 26" width="26" height="26" fill="none" stroke="#cf2340" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true"><path d="M3 9c3.3-3.5 6.7 3.5 10 0s6.7-3.5 10 0M3 17c3.3-3.5 6.7 3.5 10 0s6.7-3.5 10 0" /></svg>;
const kinds = [{ id: "cabins", label: "Cabins" }, { id: "boats", label: "Boats" }, { id: "tents", label: "Tents" }];
const places: [string, string][] = [["Bahía Mansa", "Cabin rentals"], ["Lago Quillén", "Cabin rentals"], ["Puerto Fuy", "Tents and sites"], ["Los Arcos", "Monthly rentals"], ["Isla Tres", "Boats for four"], ["Cerro Bayo", "Cabin rentals"], ["Caleta Sur", "Boats for two"], ["Villa Pehuenia", "Cabin rentals"], ["Punta Ñata", "Tents and sites"], ["Río Turbio", "Monthly rentals"], ["Las Grutas", "House rentals"], ["Quequén", "Boats for six"], ["El Chaltén", "Tents and sites"], ["Puelo", "Cabin rentals"], ["Bariloche", "Monthly rentals"], ["Futaleufú", "Rafts and kayaks"], ["Tigre", "Boats for four"], ["Colonia", "House rentals"]];
const parts = ["Popular", "Lakes", "Coast", "Rivers", "Mountains"];
function Rada() {
  const [asked, setAsked] = useState(""), [part, setPart] = useState(0);
  return <Page look="rada" name="Rada" height={640}><JourneyNav brand={<>{rada}<span>Rada</span></>} kinds={kinds} short={["Anywhere", "Any time", "Add guests"]} actions={<><a href="#">Rent yours</a><PersonMark name="Leo Vidal" size={32} /></>} onSearch={(what) => setAsked(Object.values(what).filter(Boolean).join(" · "))} fields={[
    { id: "where", label: "Where", hint: "Search destinations", options: [["Bahía Mansa", "Cabins on the pier"], ["Lago Quillén", "Between two peaks"], ["Puerto Fuy", "Tents under the pines"], ["Tigre", "Boats, an hour from the city"]].map(([label, text]) => ({ label, text })) },
    { id: "when", label: "When", hint: "Add dates", options: [{ label: "This weekend", text: "2 to 4 January" }, { label: "Next weekend", text: "9 to 11 January" }, { label: "A whole week", text: "Any in January" }, { label: "A month", text: "February, at half price" }] },
    { id: "who", label: "Who", hint: "Add guests", counters: [{ label: "Adults", text: "13 or older", one: "adult", many: "adults" }, { label: "Children", text: "Up to 12", one: "child", many: "children" }, { label: "Dogs", text: "They pay nothing", one: "dog", many: "dogs", max: 3 }] },
  ]} /><section><h3 role="status">{asked || "Ideas for the next days off"}</h3><nav aria-label="Ideas">{parts.map((one, i) => <button key={one} type="button" aria-pressed={i === part} onClick={() => setPart(i)}>{one}</button>)}</nav><ul>{places.map((_, i) => places[(i * (part ? 5 : 1) + part * 4) % places.length]).map(([name, text]) => <li key={name}><b>{name}</b><small>{text}</small></li>)}</ul></section></Page>;
}

export const navs: Examples = {
  "nav-sheet": [["Go from one name to the next", <Cordel />]],
  "quiet-nav": [["Open Product, then Resources", <Vesper />]],
  "ledger-nav": [["Open Products", <Bursar />]],
  "glass-nav": [["Move along the edge, then scroll", <Flint />]],
  "curtain-nav": [["Open Products and pass over the words", <Plinth />]],
  "chapter-nav": [["Scroll and the shelf stays behind", <Air />]],
  "tuck-nav": [["Scroll, or change the project", <Plinths />]],
  "journey-nav": [["Scroll it, or press Where", <Rada />]],
};
