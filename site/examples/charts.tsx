"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AiLogo } from "../../registry/boraui/ai-logo";
import { AppLogo, type AppName } from "../../registry/boraui/app-logo";
import { BarChart } from "../../registry/boraui/bar-chart";
import { BumpChart } from "../../registry/boraui/bump-chart";
import { Button } from "../../registry/boraui/button";
import { CandlestickChart, type Candle } from "../../registry/boraui/candlestick-chart";
import { CompositionChart } from "../../registry/boraui/composition-chart";
import { DonutChart } from "../../registry/boraui/donut-chart";
import { DotHistogram } from "../../registry/boraui/dot-histogram";
import { FunnelChart } from "../../registry/boraui/funnel-chart";
import { HeatCalendar } from "../../registry/boraui/heat-calendar";
import { LineChart } from "../../registry/boraui/line-chart";
import { LiquidityHeatmap } from "../../registry/boraui/liquidity-heatmap";
import { OrderBook } from "../../registry/boraui/order-book";
import { PriceTargetFan } from "../../registry/boraui/price-target-fan";
import { ReturnsCalendar } from "../../registry/boraui/returns-calendar";
import { RollingNumber } from "../../registry/boraui/rolling-number";
import { SankeyChart } from "../../registry/boraui/sankey-chart";
import { SegmentedControl } from "../../registry/boraui/segmented-control";
import { Sparkline } from "../../registry/boraui/sparkline";
import { StatusBar, type StatusPeriod } from "../../registry/boraui/status-bar";
import { TechLogo, type TechName } from "../../registry/boraui/tech-logo";
import { Treemap } from "../../registry/boraui/treemap";
import { VolumeProfile } from "../../registry/boraui/volume-profile";
import type { Examples } from "./shared";
import "./charts.css";

const app = (name: AppName, size = 18) => <AppLogo app={name} size={size} label={null} />;
const tech = (name: TechName, size = 18) => <TechLogo tech={name} size={size} label={null} />;
const Card = ({ children }: { children: ReactNode }) => <div className="chart-card">{children}</div>;
const days = (from: string, i: number) => new Date(Date.parse(`${from}T00:00:00Z`) + i * 864e5);
const short = (date: Date) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(date);
/** The same numbers on the server and in the browser. */
const dice = (seed: number) => { let at = seed; return () => { at = (at * 1664525 + 1013904223) % 4294967296; return at / 4294967296; }; };
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const Simulated = () => <span className="chart-tag">Simulated</span>;

const income = [
  { label: "2026", rows: [[36, 31, 38], [43, 33, 40], [44, 35, 42], [47, 39, 44], [53, 41, 46], [56, 40, 48], [55, 44, 50], [61, 46, 52], [66, 45, 54], [69, 51, 56], [74, 54, 58], [81, 56, 60]] },
  { label: "2025", rows: [[31, 24, 30], [33, 26, 32], [35, 25, 34], [39, 29, 36], [41, 33, 38], [40, 32, 40], [44, 30, 42], [46, 35, 43], [45, 37, 45], [51, 38, 47], [54, 41, 49], [56, 44, 50]] },
];
function Lines() {
  const [year, setYear] = useState("2026");
  const [shape, setShape] = useState("area");
  return (
    <Card>
      <div className="chart-tools"><SegmentedControl label="Shape" value={shape} onChange={setShape} options={[{ value: "line", label: "Line" }, { value: "area", label: "Area" }]} /><SegmentedControl label="Year" value={year} onChange={setYear} options={income.map((item) => ({ value: item.label, label: item.label }))} /></div>
      <LineChart label="Revenue per month" series={["This year", "Year before", "Goal"]} area={shape === "area"} format={(value) => `$${value}K`} data={income.find((item) => item.label === year)!.rows.map((values, i) => ({ label: months[i], values }))} />
    </Card>
  );
}

const regions = ["North America", "Europe", "Asia Pacific", "Latin America", "Middle East", "Africa"];
const sales = [[[66, 75, 31], [102, 61, 36], [72, 50, 36], [29, 23, 25], [51, 16, 13], [23, 18, 6]], [[88, 52, 44], [71, 80, 22], [94, 41, 52], [46, 30, 18], [28, 24, 20], [34, 12, 15]]];
function Bars() {
  const [shape, setShape] = useState("grouped");
  const [way, setWay] = useState("up");
  const [quarter, setQuarter] = useState(0);
  const [sorted, setSorted] = useState(false);
  return (
    <Card>
      <div className="chart-tools">
        <SegmentedControl label="Shape" value={shape} onChange={setShape} options={[{ value: "grouped", label: "Grouped" }, { value: "stacked", label: "Stacked" }]} />
        <SegmentedControl label="Direction" value={way} onChange={setWay} options={[{ value: "up", label: "Up" }, { value: "across", label: "Across" }]} />
        <Button size="sm" variant="ghost" aria-pressed={sorted} onClick={() => setSorted(!sorted)}>{sorted ? "By region" : "Longest first"}</Button>
        <Button size="sm" variant="ghost" onClick={() => setQuarter(1 - quarter)}>Next quarter</Button>
      </div>
      <BarChart label="Revenue by region" series={["Plans", "Services", "Marketplace"]} stacked={shape === "stacked"} horizontal={way === "across"} sorted={sorted} height={way === "across" ? 290 : 230} format={(value) => `$${value}K`} data={regions.map((label, i) => ({ label, values: sales[quarter][i] }))} />
    </Card>
  );
}
const week = [["Mon", 42], ["Tue", 61], ["Wed", 55], ["Thu", 78], ["Fri", 69], ["Sat", 18], ["Sun", 12]] as const;

function walk(seed: number, start: number, step: number, count: number, lean = 0) { const next = dice(seed); let at = start; return Array.from({ length: count }, () => (at = Math.max(start * 0.2, at + (next() - 0.5 + lean) * step))); }
const first = { income: walk(11, 38, 5, 30, 0.12), users: walk(23, 1500, 130, 30, 0.1), errors: walk(5, 2.1, 0.34, 30, -0.07) };
function Sparks() {
  const [now, setNow] = useState(first);
  const add = (list: number[], step: number, lean: number) => [...list.slice(1), Math.max(0.2, list[list.length - 1] + (Math.random() - 0.5 + lean) * step)];
  const change = (list: number[]) => { const part = (list[list.length - 1] / list[0] - 1) * 100; return `${part >= 0 ? "+" : "−"}${Math.abs(part).toFixed(1)}% in 30 days`; };
  return (
    <div style={{ width: "100%" }}>
      <div className="chart-tools"><Button size="sm" variant="ghost" onClick={() => setNow({ income: add(now.income, 9, 0.12), users: add(now.users, 240, 0.1), errors: add(now.errors, 0.6, -0.07) })}>Add a day</Button></div>
      <div className="chart-sparks">
        <div><span>Revenue</span><strong><RollingNumber value={now.income[29]} format={{ style: "currency", currency: "USD", maximumFractionDigits: 1 }} />K</strong><span>{change(now.income)}</span><Sparkline label="Revenue" values={now.income} tone="up" format={(value) => `$${value.toFixed(1)}K`} readable /></div>
        <div><span>People this week</span><strong><RollingNumber value={Math.round(now.users[29])} /></strong><span>{change(now.users)}</span><Sparkline label="People this week" values={now.users} format={(value) => Math.round(value).toLocaleString("en-US")} readable /></div>
        <div><span>Failed calls</span><strong><RollingNumber value={now.errors[29]} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />%</strong><span>{change(now.errors)}</span><Sparkline label="Failed calls" values={now.errors} tone="down" format={(value) => `${value.toFixed(2)}%`} readable /></div>
      </div>
    </div>
  );
}

const flow = {
  Q2: [["plans", "revenue", 58], ["services", "revenue", 21], ["market", "revenue", 9], ["revenue", "gross", 53], ["revenue", "cost", 35], ["gross", "product", 20], ["gross", "sales", 16], ["gross", "admin", 6], ["gross", "profit", 11]],
  Q3: [["plans", "revenue", 70], ["services", "revenue", 17], ["market", "revenue", 14], ["revenue", "gross", 65], ["revenue", "cost", 36], ["gross", "product", 22], ["gross", "sales", 17], ["gross", "admin", 7], ["gross", "profit", 19]],
} as const;
function Flow() {
  const [quarter, setQuarter] = useState<"Q2" | "Q3">("Q3");
  return (
    <Card>
      <div className="chart-tools"><SegmentedControl label="Quarter" value={quarter} onChange={setQuarter} options={[{ value: "Q2", label: "Q2" }, { value: "Q3", label: "Q3" }]} /></div>
      <SankeyChart label="From sales to profit" format={(value) => `$${value}M`}
        nodes={[{ id: "plans", name: "Plans", color: 1 }, { id: "services", name: "Services", color: 5 }, { id: "market", name: "Marketplace", color: 2 }, { id: "revenue", name: "Revenue" }, { id: "gross", name: "Gross profit", color: 3 }, { id: "cost", name: "Cost of revenue", color: 4 }, { id: "product", name: "Product", color: 2 }, { id: "sales", name: "Sales", color: 2 }, { id: "admin", name: "Office", color: 2 }, { id: "profit", name: "Profit", color: 3 }]}
        links={flow[quarter].map(([from, to, value]) => ({ from, to, value }))} />
    </Card>
  );
}

const tools = (n: 0 | 1) => [
  { name: "Cloud", items: [{ name: "AWS", value: [2100, 1650][n], mark: tech("aws", 21) }, { name: "Supabase", value: [620, 900][n], mark: tech("supabase", 20) }, { name: "Redis", value: [240, 260][n], mark: tech("redis", 20) }] },
  { name: "Assistants", items: [{ name: "Claude", value: [1400, 2300][n], mark: <AiLogo brand="claude" size={22} label={null} /> }, { name: "Codex", value: [760, 980][n], mark: <AiLogo brand="codex" size={22} label={null} /> }, { name: "Cursor", value: [420, 300][n], mark: <AiLogo brand="cursor" size={22} label={null} /> }] },
  { name: "Work", items: [{ name: "Slack", value: [540, 560][n], mark: app("slack", 20) }, { name: "Notion", value: [360, 380][n], mark: app("notion", 20) }, { name: "Linear", value: [310, 340][n], mark: app("linear", 20) }] },
  { name: "Design", items: [{ name: "Figma", value: [680, 720][n], mark: app("figma", 20) }, { name: "Zoom", value: [190, 120][n], mark: app("zoom", 20) }] },
];
function Budget() {
  const [month, setMonth] = useState("0");
  return (
    <Card>
      <div className="chart-tools"><SegmentedControl label="Month" value={month} onChange={setMonth} options={[{ value: "0", label: "June" }, { value: "1", label: "July" }]} /></div>
      <Treemap label="What our software costs" groups={tools(Number(month) as 0 | 1)} format={(value) => `$${value.toLocaleString("en-US")}`} />
    </Card>
  );
}

function trade(count: number): Candle[] {
  const next = dice(77);
  let price = 2380;
  return Array.from({ length: count }, (_, i) => {
    const open = price, close = open + Math.sin(i / 5) * 9 + (next() - 0.5) * 16;
    price = close;
    return { id: i, time: clock(i), open, close, high: Math.max(open, close) + next() * 8, low: Math.min(open, close) - next() * 8, volume: 90 + next() * 210 };
  });
}
const clock = (i: number) => { const at = 11 * 60 + 40 + i * 5; return `${String(Math.floor(at / 60) % 24).padStart(2, "0")}:${String(at % 60).padStart(2, "0")}`; };
const COUNT = 44;
function Candles() {
  const [candles, setCandles] = useState(() => trade(COUNT));
  const [live, setLive] = useState(true);
  useEffect(() => {
    if (!live || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let beat = 0;
    const timer = setInterval(() => {
      beat++;
      setCandles((old) => {
        const last = old[old.length - 1];
        if (beat % 6 === 0) return [...old.slice(1), { id: Number(last.id) + 1, time: clock(Number(last.id) + 1), open: last.close, close: last.close, high: last.close, low: last.close, volume: 12 }];
        const close = last.close + (Math.random() - 0.5) * 9;
        return [...old.slice(0, -1), { ...last, close, high: Math.max(last.high, close), low: Math.min(last.low, close), volume: (last.volume ?? 0) + Math.random() * 45 }];
      });
    }, 900);
    return () => clearInterval(timer);
  }, [live]);
  return <Card><CandlestickChart label="ETH / USD, 5 min" candles={candles} actions={<span className="chart-row"><Simulated /><Button size="sm" variant="ghost" onClick={() => setLive(!live)}>{live ? "Pause" : "Go on"}</Button></span>} /></Card>;
}

const plans = [{ name: "Team", value: 42900 }, { name: "Business", value: 31250 }, { name: "Enterprise", value: 22600 }, { name: "Starter", value: 18400 }];
function Plans() {
  const [plan, setPlan] = useState<string | null>(null);
  return <Card><DonutChart label="Monthly revenue" parts={plans} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} value={plan} onChange={setPlan} /></Card>;
}

function bell(center: number, width: number, size: number, seed: number) { const next = dice(seed); return Array.from({ length: 24 }, (_, i) => ({ from: 64000 + i * 100, to: 64100 + i * 100, volume: Math.round(size * Math.exp(-(((i - center) / width) ** 2)) * (0.86 + next() * 0.28) + 14) })); }
const profiles = { today: bell(10, 5.2, 260, 4), before: bell(14, 4, 310, 9), week: bell(8, 7.5, 1450, 15) };
function Profile() {
  const [when, setWhen] = useState<keyof typeof profiles>("today");
  return <Card><VolumeProfile label="BTC / USD, volume by price" levels={profiles[when]} unit="BTC" actions={<Simulated />} /><div className="chart-tools" style={{ margin: "18px 0 0" }}><SegmentedControl label="When" value={when} onChange={setWhen} options={[{ value: "today", label: "Today" }, { value: "before", label: "Yesterday" }, { value: "week", label: "Week" }]} /></div></Card>;
}

const uptime = (bad: Record<number, [StatusPeriod["state"], string]>): StatusPeriod[] => Array.from({ length: 48 }, (_, i) => ({ label: short(days("2026-11-09", i)), state: bad[i]?.[0] ?? "up", note: bad[i]?.[1] ?? "All checks passed" }));
function Uptime() {
  const [fall, setFall] = useState(false);
  return (
    <Card>
      <div className="chart-stack">
        <StatusBar name="Storefront" mark={app("shopify", 20)} periods={uptime({ 9: ["slow", "Pages took 4 seconds"], 47: fall ? ["down", "It hasn’t answered since 9:12"] : ["up", "All checks passed"] })} />
        <StatusBar name="Payments" mark={app("stripe", 20)} periods={uptime({ 27: ["down", "Cards were rejected for 18 minutes"], 28: ["slow", "Working through the queue"] })} />
        <StatusBar name="Database" mark={tech("postgresql", 20)} periods={uptime({})} />
      </div>
      <div className="chart-tools" style={{ margin: "20px 0 0" }}><Button size="sm" variant="ghost" onClick={() => setFall(!fall)}>{fall ? "Bring the store back" : "Take the store down"}</Button></div>
    </Card>
  );
}

const sources = ["Search", "Direct", "Links", "Social", "Email", "Other"];
const visits = (() => { const next = dice(31); return Array.from({ length: 34 }, (_, i) => ({ label: short(days("2026-11-23", i)), values: [46 - i * 0.45, 21 + i * 0.08, 14 + i * 0.22, 9 + i * 0.12, 6 + Math.sin(i / 4), 4].map((value) => Math.max(1, value + (next() - 0.5) * 4)) })); })();
function Visits() {
  const [shape, setShape] = useState<"bars" | "areas">("bars");
  return <Card><div className="chart-tools"><SegmentedControl label="Shape" value={shape} onChange={setShape} options={[{ value: "bars", label: "Bars" }, { value: "areas", label: "Areas" }]} /></div><CompositionChart label="Where visits come from" series={sources} data={visits} shape={shape} /></Card>;
}

const cohorts = [[24000, 15600, 10800, 7200, 4320], [31000, 17400, 14900, 8100, 6900]];
const steps = ["Visited", "Signed up", "Tried it", "Started a plan", "Stayed"];
function Funnel() {
  const [direction, setDirection] = useState<"down" | "across">("down");
  const [month, setMonth] = useState(0);
  return <Card><div className="chart-tools"><SegmentedControl label="Direction" value={direction} onChange={setDirection} options={[{ value: "down", label: "Down" }, { value: "across", label: "Across" }]} /><Button size="sm" variant="ghost" onClick={() => setMonth(1 - month)}>Next month</Button></div><FunnelChart label="From the first visit to the third month" direction={direction} stages={steps.map((name, i) => ({ name, value: cohorts[month][i] }))} /></Card>;
}

function market(seed: number) {
  const next = dice(seed), wide = 24, tall = 18, prices = Array.from({ length: tall }, (_, i) => 250 - i * 0.5);
  const trace = Array.from({ length: wide }, (_, i) => 245.8 + Math.sin(i / 3.4 + seed) * 1.3 + Math.sin(i / 1.7) * 0.3);
  const walls = [{ at: 4 + (seed % 2), size: 900 }, { at: 12 + (seed % 3), size: 1150 }];
  return { prices, trace, times: trace.map((_, i) => `14:${String(i * 2).padStart(2, "0")}`), depth: prices.map((_, r) => trace.map((_, c) => { const wall = walls.reduce((sum, item) => sum + item.size * Math.exp(-(((r - item.at) / 0.9) ** 2)) * (0.45 + 0.55 * Math.sin(c / 5 + item.at) ** 2), 0); return 60 + next() * 150 + wall; })) };
}
function Liquidity() {
  const [seed, setSeed] = useState(4);
  const now = market(seed);
  return <Card><LiquidityHeatmap label="SOL / USD, orders that wait" {...now} unit="SOL" actions={<span className="chart-row"><Simulated /><Button size="sm" variant="ghost" onClick={() => setSeed(seed + 1)}>Another day</Button></span>} /></Card>;
}

const ranks = [[[4, 3, 2, 3, 2, 1], [1, 1, 3, 2, 1, 2], [3, 2, 1, 1, 3, 3], [2, 4, 5, 4, 5, 4], [5, 5, 4, 5, 4, 5]], [[2, 1, 1, 2, 1, 3], [1, 2, 4, 3, 2, 1], [5, 4, 2, 1, 3, 2], [3, 3, 3, 5, 4, 5], [4, 5, 5, 4, 5, 4]]];
const loved: [string, ReactNode][] = [["Slack", app("slack")], ["Notion", app("notion")], ["Figma", app("figma")], ["Gmail", app("gmail")], ["Zoom", app("zoom")]];
function Ranks() {
  const [team, setTeam] = useState(0);
  return <Card><div className="chart-tools"><SegmentedControl label="Team" value={String(team)} onChange={(value) => setTeam(Number(value))} options={[{ value: "0", label: "Design" }, { value: "1", label: "Support" }]} /></div><BumpChart label="What the team opens first" moments={months.slice(3, 9)} series={loved.map(([name, mark], i) => ({ name, mark, ranks: ranks[team][i] }))} /></Card>;
}

const side = (start: number, step: number, seed: number) => { const next = dice(seed); return Array.from({ length: 8 }, (_, i) => ({ price: start + step * i, size: 180 + next() * 700 + (i === 5 ? 1300 : 0) })); };
function Book() {
  const [asks, setAsks] = useState(() => side(246, 0.15, 6));
  const [bids, setBids] = useState(() => side(245.7, -0.15, 8));
  const [live, setLive] = useState(true);
  useEffect(() => {
    if (!live || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stir = (rows: typeof asks) => rows.map((row) => (Math.random() < 0.5 ? row : { ...row, size: Math.max(60, row.size * (0.72 + Math.random() * 0.6)) }));
    const timer = setInterval(() => { setAsks(stir); setBids(stir); }, 1100);
    return () => clearInterval(timer);
  }, [live]);
  return <Card><OrderBook label="SOL / USD" asks={asks} bids={bids} unit="SOL" actions={<span className="chart-row"><Simulated /><Button size="sm" variant="ghost" onClick={() => setLive(!live)}>{live ? "Pause" : "Go on"}</Button></span>} /></Card>;
}

const runs = (() => { const next = dice(52); return Array.from({ length: 112 }, (_, i) => { const day = days("2026-09-06", i), rest = [0, 6].includes(day.getUTCDay()); return { date: day.toISOString().slice(0, 10), value: next() < (rest ? 0.62 : 0.12) ? 0 : Math.round(next() ** 1.5 * (rest ? 9 : 26) + 1) }; }); })();
const yields = (() => { const next = dice(19); return [2022, 2023, 2024, 2025, 2026].map((year) => ({ year, months: months.map((_, m) => (year === 2026 && m > 10 ? null : Math.round((next() - 0.44) * 15 * 10) / 10)) })); })();
const history = (() => { const next = dice(8); let price = 146; return Array.from({ length: 16 }, (_, i) => ({ label: `${months[(i + 8) % 12]} ${i < 4 ? 2025 : 2026}`, price: Math.round((price += (next() - 0.36) * 11) * 100) / 100 })); })();
const moves = (() => { const next = dice(3); return Array.from({ length: 5200 }, (_, i) => { const a = Math.sqrt(-2 * Math.log(next() || 0.5)) * Math.cos(Math.PI * 2 * next()); const wild = [2008, 2020].includes(2004 + Math.floor(i / 236)) ? 1.75 : 0.95; return { value: Math.max(-4.9, Math.min(4.9, a * wild + 0.03)), group: String(2004 + Math.floor(i / 236)) }; }); })();
const percent = (value: number) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(Math.round(value * 100) / 100)}%`;

export const charts: Examples = {
  "line-chart": [["Three lines in one breath", <Lines />]],
  "bar-chart": [["Change everything", <Bars />], ["One week", <Card><BarChart label="Runs per day" data={week.map(([label, value]) => ({ label, value }))} /></Card>], ["No data", <Card><BarChart label="Runs without data" data={[]} /></Card>]],
  sparkline: [["Three figures and where they go", <Sparks />]],
  "donut-chart": [["Choose a plan", <Plans />]],
  "composition-chart": [["Leave one out", <Visits />]],
  "funnel-chart": [["Where people leave", <Funnel />]],
  treemap: [["A month of software", <Budget />]],
  "sankey-chart": [["A quarter from start to end", <Flow />]],
  "bump-chart": [["Who overtakes whom", <Ranks />]],
  "heat-calendar": [["Drag over a few weeks", <Card><HeatCalendar label="Agent runs per day" days={runs} unit={["run", "runs"]} /></Card>]],
  "dot-histogram": [["One dot for each day", <Card><DotHistogram label="Every day of an index" points={moves} step={0.2} groupName="year" format={percent} /></Card>]],
  "status-bar": [["Forty-eight days", <Uptime />]],
  "candlestick-chart": [["As it trades", <Candles />]],
  "order-book": [["Both sides of the price", <Book />]],
  "volume-profile": [["Where people agreed", <Profile />]],
  "liquidity-heatmap": [["The big orders glow", <Liquidity />]],
  "price-target-fan": [["Walk into the future", <Card><PriceTargetFan label="Andina Coffee" history={history} targets={{ low: 158, mean: 214, high: 246 }} horizon="Dec 2027" /></Card>]],
  "returns-calendar": [["Five years", <Card><ReturnsCalendar label="Andina Coffee, monthly returns" years={yields} /></Card>]],
};
