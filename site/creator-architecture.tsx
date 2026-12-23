"use client";

import { Shantell_Sans } from "next/font/google";
import { Fragment, useState, type ReactNode } from "react";
import { AiLogo, type AiBrand } from "../registry/boraui/ai-logo";
import { AppLogo, type AppName } from "../registry/boraui/app-logo";
import { Dialog } from "../registry/boraui/dialog";
import { TechLogo, techNames, type TechName } from "../registry/boraui/tech-logo";
import { vars } from "./creator-beat";
import { marks } from "./creator-marks";
import "./creator-architecture.css";

const hand = Shantell_Sans({ subsets: ["latin"], weight: ["400", "600"], preload: false });

type Point = [x: number, y: number];
type Tone = "plain" | "steel" | "forest" | "sand" | "clay";
type MarkName = keyof typeof marks | TechName | AppName | AiBrand;

/** The same numbers on the server and in the browser, so a line never moves between the two. */
function dice(seed: number) {
  let n = seed * 9301 + 49297;
  return (reach: number) => { n = (n * 16807) % 2147483647; return +(((n / 2147483647) * 2 - 1) * reach).toFixed(2); };
}

/** One stroke of a pen: straight enough to be exact, loose enough to be by hand. */
function stroke([ax, ay]: Point, [bx, by]: Point, roll: (reach: number) => number) {
  const bow = Math.min(1.5, Math.hypot(bx - ax, by - ay) / 130);
  return `Q${(ax + bx) / 2 + roll(bow)} ${(ay + by) / 2 + roll(bow)} ${bx} ${by}`;
}

function box(x: number, y: number, w: number, h: number, r: number, seed: number) {
  const roll = dice(seed);
  const [l, t, right, b] = [x + roll(0.8), y + roll(0.8), x + w + roll(0.8), y + h + roll(0.8)];
  return `M${l + r} ${t}${stroke([l + r, t], [right - r, t], roll)}Q${right} ${t} ${right} ${t + r}${stroke([right, t + r], [right, b - r], roll)}Q${right} ${b} ${right - r} ${b}${stroke([right - r, b], [l + r, b], roll)}Q${l} ${b} ${l} ${b - r}${stroke([l, b - r], [l, t + r], roll)}Q${l} ${t} ${l + r + 3} ${t}`;
}

function Mark({ name, x, y, size }: { name: MarkName; x: number; y: number; size: number }) {
  const known = name in marks ? marks[name as keyof typeof marks] : undefined;
  return (
    <g transform={`translate(${x} ${y})`}>
      {known ? <svg width={size} height={size} viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: known[1] }} />
        : (techNames as string[]).includes(name) ? <TechLogo tech={name as TechName} size={size} label={null} />
          : name === "openai" ? <AiLogo brand="openai" size={size} label={null} />
            : <AppLogo app={name as AppName} size={size} label={null} />}
    </g>
  );
}

type NodeProps = { at: [x: number, y: number, w: number, h: number]; title: string; lines?: string[]; logos?: MarkName[]; tone?: Tone; store?: boolean; people?: boolean; size?: number };

/** A step or a service: its logos, its name and what it does, always centered. */
function Node({ at: [x, y, w, h], title, lines = [], logos = [], tone = "plain", store, people, size = 30 }: NodeProps) {
  const seed = x * 3 + y * 7 + w;
  const mid = x + w / 2;
  const art = people ? 48 : logos.length ? size + 12 : 0;
  const top = y + (h - art - 18 - lines.length * 20) / 2 + (store ? 9 : 0);
  const row = logos.length * size + (logos.length - 1) * 12;
  const [a, b] = [y + 16, y + h - 16];
  const jar = `M${x} ${a}C${x} ${y - 5} ${x + w} ${y - 5} ${x + w} ${a}V${b}C${x + w} ${y + h + 5} ${x} ${y + h + 5} ${x} ${b}Z`;
  return (
    <g className="arch__node" data-tone={tone}>
      {store ? <><path className="arch__fill" d={jar} /><path className="arch__ink" d={jar} /><path className="arch__ink" d={`M${x} ${a}C${x} ${y + 37} ${x + w} ${y + 37} ${x + w} ${a}`} /></>
        : <><rect className="arch__fill" x={x} y={y} width={w} height={h} rx="14" /><path className="arch__ink" d={box(x, y, w, h, 14, seed)} /><path className="arch__ink arch__ink--again" d={box(x, y, w, h, 14, seed + 5)} /></>}
      {people && <g className="arch__people" transform={`translate(${mid} ${top})`}>{[-21, 21, 0].map((dx) => <g key={dx} transform={`translate(${dx} ${dx ? 5 : 0})`}><path d="M-14 38c0-11 5-17 14-17s14 6 14 17Z" /><circle cy="10" r="8.500" /></g>)}</g>}
      {logos.map((name, i) => <Mark key={name} name={name} x={mid - row / 2 + i * (size + 12)} y={top} size={size} />)}
      <text className="arch__title" x={mid} y={top + art + 15}>{title}</text>
      {lines.map((line, i) => <text key={line} x={mid} y={top + art + 38 + i * 20}>{line}</text>)}
    </g>
  );
}

/** A dashed area with its name on the top left. */
function Area({ at: [x, y, w, h], title, note, logo, tone = "plain" }: { at: NodeProps["at"]; title: string; note?: string; logo?: MarkName; tone?: Tone }) {
  return (
    <g className="arch__area" data-tone={tone}>
      <rect className="arch__fill" x={x} y={y} width={w} height={h} rx="22" />
      <path className="arch__ink" d={box(x, y, w, h, 22, x + y)} />
      {logo && <Mark name={logo} x={x + 20} y={y + 16} size={28} />}
      <text className="arch__name" x={x + (logo ? 60 : 22)} y={y + 38}>{title}{note && <tspan className="arch__note" dx="14">{note}</tspan>}</text>
    </g>
  );
}

/** An arrow with square turns. It takes its place in the order the drawing is made. */
function Arrow({ via, order = 0, both, dashed, label, at }: { via: Point[]; order?: number; both?: boolean; dashed?: boolean; label?: string; at?: Point }) {
  const roll = dice(via[0][0] + via[0][1] * 3);
  let d = `M${via[0].join(" ")}`;
  via.slice(1).forEach((point, i) => {
    const [from, next] = [via[i], via[i + 2]];
    if (!next) { d += stroke(from, point, roll); return; }
    const near = ([tx, ty]: Point): Point => { const far = Math.hypot(tx - point[0], ty - point[1]); return [point[0] + ((tx - point[0]) / far) * 14, point[1] + ((ty - point[1]) / far) * 14]; };
    d += `L${near(from).join(" ")}Q${point.join(" ")} ${near(next).join(" ")}`;
  });
  const head = (tip: Point, from: Point) => <path className="arch__head" transform={`translate(${tip.join(" ")}) rotate(${(Math.atan2(tip[1] - from[1], tip[0] - from[0]) * 180) / Math.PI})`} d="M-11-6.500Q-5-2 0 0Q-5 2-11 6.500" />;
  return (
    <g className="arch__arrow" style={vars({ "--order": order })}>
      <path d={d} data-dashed={dashed} pathLength={dashed ? undefined : 1} />
      {head(via.at(-1)!, via.at(-2)!)}
      {both && head(via[0], via[1])}
      {label && at && <text x={at[0]} y={at[1]}>{label}</text>}
    </g>
  );
}

/** Things with the same weight, in one row. */
const Row = ({ x, y, w, items }: { x: number; y: number; w: number; items: [MarkName, string][] }) => items.map(([name, title], i) => {
  const mid = x + (w / items.length) * (i + 0.5);
  return <g key={name}><Mark name={name} x={mid - 15} y={y} size={30} /><text x={mid} y={y + 52}>{title}</text></g>;
});

const col = (i: number) => 448 + i * 200;

function Itbcp() {
  const spans: [string, number, number, Tone][] = [["Look in the cache", 0, 22, "sand"], ["Load the schema", 22, 26, "sand"], ["Write the T-SQL", 48, 74, "steel"], ["Read the rows", 122, 40, "forest"], ["Write the answer", 162, 58, "steel"]];
  return (
    <>
      <Area at={[430, 30, 800, 552]} title="LangGraph" note="one graph, one state per conversation" logo="langgraph" tone="steel" />
      <Node at={[30, 186, 142, 242]} title="People" lines={["6 companies", "ask in their", "own words"]} people />
      <Node at={[232, 186, 142, 242]} title="Gateway" lines={["Who are you,", "and what can", "you see?"]} logos={["fastapi"]} />
      <g className="arch__node" data-tone="plain">
        <rect className="arch__fill" x={col(2)} y="84" width="364" height="58" rx="14" /><path className="arch__ink" d={box(col(2), 84, 364, 58, 14, 23)} />
        <Mark name="openai" x={col(2) + 24} y={99} size={28} />
        <text className="arch__title" data-start x={col(2) + 66} y="119">OpenAI<tspan className="arch__note" dx="12">with similar queries at hand</tspan></text>
      </g>
      <Node at={[col(0), 186, 164, 92]} title="Asked before?" lines={["Exact cache"]} tone="sand" />
      <Node at={[col(1), 186, 164, 92]} title="Load the schema" lines={["Only what is", "allowed"]} tone="steel" />
      <Node at={[col(2), 186, 164, 92]} title="Write the T-SQL" lines={["From a plan"]} tone="steel" />
      <Node at={[col(3), 186, 164, 92]} title="Same meaning?" lines={["Semantic cache"]} tone="sand" />
      <Node at={[col(0), 336, 164, 92]} title="Reply" lines={["And suggest", "what to ask next"]} tone="steel" />
      <Node at={[col(1), 336, 364, 92]} title="Write the answer" lines={["In plain words, from the rows it read"]} tone="steel" />
      <Node at={[col(3), 336, 164, 92]} title="Check and run" lines={["SQLGlot reads", "the tree first"]} tone="forest" />
      <Node at={[col(3), 474, 164, 84]} title="Fix the query" lines={["Up to 3 tries"]} tone="clay" />
      <g className="arch__node" data-tone="plain">
        <rect className="arch__fill" x={col(0)} y="474" width="564" height="84" rx="14" /><path className="arch__ink" d={box(col(0), 474, 564, 84, 14, 71)} />
        <Mark name="postgresql" x={col(0) + 26} y={499} size={34} />
        <text className="arch__title" data-start x={col(0) + 82} y="511">PostgreSQL</text><text data-start x={col(0) + 82} y="535">Remembers every conversation and holds both caches</text>
      </g>
      <Node at={[1300, 172, 270, 270]} title="Data warehouse" lines={["10.26 million records", "12 fact tables, 15 views", "10 aggregates", "Columnstore indexes"]} logos={["sqlserver"]} tone="forest" store size={44} />

      <Arrow order={0} via={[[172, 232], [230, 232]]} />
      <Arrow order={1} via={[[374, 232], [446, 232]]} />
      <Arrow order={2} via={[[612, 232], [646, 232]]} />
      <Arrow order={3} via={[[812, 232], [846, 232]]} />
      <Arrow order={3} via={[[930, 142], [930, 184]]} />
      <Arrow order={4} via={[[1012, 232], [1046, 232]]} />
      <Arrow order={5} via={[[1150, 278], [1150, 334]]} />
      <Arrow order={5} dashed via={[[1088, 278], [1088, 307], [560, 307], [560, 334]]} label="found: no need to ask again" at={[830, 312]} />
      <Arrow order={5} dashed via={[[500, 278], [500, 334]]} />
      <Arrow order={6} via={[[1212, 366], [1298, 366]]} />
      <Arrow order={7} via={[[1300, 398], [1214, 398]]} />
      <Arrow order={7} via={[[1104, 428], [1104, 472]]} label="error" at={[1078, 456]} />
      <Arrow order={8} via={[[1156, 474], [1156, 430]]} label="again" at={[1184, 456]} />
      <Arrow order={8} via={[[1048, 382], [1014, 382]]} />
      <Arrow order={9} via={[[648, 382], [614, 382]]} />
      <Arrow order={10} via={[[448, 382], [376, 382]]} />
      <Arrow order={11} via={[[232, 382], [174, 382]]} />

      <Area at={[30, 650, 800, 400]} title="Langfuse" note="every question leaves a trace, a cost and a score" logo="langfuse" tone="clay" />
      <Arrow order={9} via={[[560, 582], [560, 648]]} label="every step" at={[514, 620]} />
      <Arrow order={10} via={[[700, 650], [700, 584]]} label="prompts" at={[742, 620]} />
      <g className="arch__node" data-tone="plain">
        <rect className="arch__fill" x="50" y="718" width="436" height="222" rx="14" /><path className="arch__ink" d={box(50, 718, 436, 222, 14, 31)} />
        <text className="arch__title" data-start x="72" y="750">One question, one trace</text>
        {spans.map(([name, from, long, tone], i) => <g key={name} data-tone={tone}><text data-start x="72" y={785 + i * 32}>{name}</text><path className="arch__rule" d={`M232 ${780 + i * 32}h232`} /><rect className="arch__span" x={236 + from} y={771 + i * 32} width={long} height="18" rx="6" /></g>)}
      </g>
      <g className="arch__node" data-tone="plain">
        <rect className="arch__fill" x="504" y="718" width="306" height="222" rx="14" /><path className="arch__ink" d={box(504, 718, 306, 222, 14, 47)} />
        <text className="arch__title" data-start x="526" y="750">Scored on its own</text>
        {["The query ran", "It came from the cache", "How many fixes it took", "The data was good", "What it cost", "Thumbs up or down"].map((name, i) => <g key={name}><path className="arch__tick" d={`M527 ${778 + i * 27}l5 5 9-11`} /><text data-start x="554" y={784 + i * 27}>{name}</text></g>)}
      </g>
      {[["4 dashboards", "Made as code"], ["Prompts", "With versions"], ["Failures", "Become tests"]].map(([title, line], i) => <Node key={title} at={[50 + i * 154, 958, 142, 72]} title={title} lines={[line]} tone="clay" />)}
      <g className="arch__node" data-tone="plain">
        <rect className="arch__fill" x="512" y="958" width="298" height="72" rx="14" /><path className="arch__ink" d={box(512, 958, 298, 72, 14, 53)} />
        <text x="661" y="982">On its own server, with</text>
        {(["clickhouse", "postgresql", "redis", "minio"] as const).map((name, i) => <Mark key={name} name={name} x={569 + i * 54} y={993} size={24} />)}
      </g>

      <Area at={[870, 650, 700, 240]} title="ETL" note="from the pump to the warehouse" logo="airflow" tone="forest" />
      <Node at={[890, 718, 196, 150]} title="13 stations" lines={["Each with its own", "sales system"]} />
      <Node at={[1122, 718, 196, 150]} title="Staging" lines={["One per source,", "read in parallel"]} logos={["sqlserver"]} tone="forest" />
      <Node at={[1354, 718, 196, 150]} title="Airflow" lines={["Joins it all, and", "rebuilds the totals"]} logos={["airflow"]} tone="forest" />
      <Arrow order={1} via={[[1086, 793], [1120, 793]]} />
      <Arrow order={2} via={[[1318, 793], [1352, 793]]} />
      <Arrow order={3} via={[[1452, 718], [1452, 446]]} label="only what changed" at={[1376, 546]} />

      <Area at={[870, 918, 700, 132]} title="Ships and watches itself" />
      <Row x={880} y={972} w={680} items={[["gitlab", "GitLab CI/CD"], ["docker", "Docker"], ["helm", "Helm"], ["prometheus", "Prometheus"], ["opentelemetry", "OpenTelemetry"]]} />
    </>
  );
}

function Meditech() {
  const rows: [AppName | null, string][] = [["facebook", "Facebook"], ["instagram", "Instagram"], [null, "Website"]];
  return (
    <>
      <Area at={[16, 30, 212, 550]} title="Channels" />
      <Area at={[590, 30, 330, 550]} title="Sales agents" note="one per channel" tone="forest" />
      <Node at={[300, 100, 210, 460]} title="Orchestrator" lines={["Reads the message,", "sees the channel and", "picks who answers"]} logos={["langchain", "python"]} tone="steel" size={40} />
      {rows.map(([app, name], i) => {
        const y = 100 + i * 160;
        return (
          <Fragment key={name}>
            <Node at={[38, y, 168, 140]} title={name} logos={app ? [app] : []} lines={app ? [] : ["The chat on", "their own page"]} size={40} />
            <Node at={[612, y, 286, 140]} title={`${name} agent`} lines={["Answers, asks and", "finds out what they need"]} tone="forest" />
            <Arrow order={i} via={[[206, y + 70], [298, y + 70]]} />
            <Arrow order={i + 2} via={[[510, y + 70], [610, y + 70]]} />
            <Arrow order={i + 4} via={[[898, y + 70], [998, y + 70]]} />
          </Fragment>
        );
      })}
      <Node at={[1000, 100, 210, 460]} title="A new lead" lines={["Every lead lands in", "the CRM they", "already used"]} logos={["odoo"]} tone="sand" size={48} />
      <Node at={[1310, 100, 210, 460]} title="Sales team" lines={["A person takes over", "", "25 to 40 leads a day", "stopped getting lost"]} people />
      <Arrow order={7} via={[[1210, 330], [1308, 330]]} />
      <Arrow order={7} via={[[755, 580], [755, 626], [122, 626], [122, 582]]} label="an answer in 2 to 3 seconds" at={[437, 631]} />
    </>
  );
}

const step = (i: number) => 50 + i * 184;

function Bsf() {
  return (
    <>
      <Area at={[30, 30, 926, 210]} title="Documents" tone="sand" />
      <Area at={[30, 380, 926, 210]} title="Numbers" tone="steel" />
      <Node at={[step(0), 94, 150, 124]} title="Google Drive" logos={["google-drive"]} size={36} />
      <Node at={[step(1), 94, 150, 124]} title="Read" lines={["OCR on every", "page"]} tone="sand" />
      <Node at={[step(2), 94, 150, 124]} title="Cut in pieces" lines={["LlamaIndex"]} logos={["llamaindex"]} tone="sand" />
      <Node at={[step(3), 94, 150, 124]} title="Embed" lines={["OpenAI"]} logos={["openai"]} tone="sand" />
      <Node at={[step(4), 90, 150, 132]} title="Meaning" lines={["pgvector"]} logos={["postgresql"]} tone="sand" store />
      <Node at={[step(0), 444, 150, 124]} title="Business One" logos={["sap"]} size={52} />
      <Node at={[step(1), 444, 150, 124]} title="Snapshot" lines={["As it came"]} tone="steel" />
      <Node at={[step(2), 444, 150, 124]} title="Mirror" lines={["How it is now"]} tone="steel" />
      <Node at={[step(3), 444, 150, 124]} title="Typed tables" lines={["Contracts, sites,", "properties"]} tone="steel" />
      <Node at={[step(4), 440, 150, 132]} title="Facts" lines={["PostgreSQL"]} logos={["postgresql"]} tone="steel" store />
      {[156, 506].map((y) => [0, 1, 2, 3].map((i) => <Arrow key={`${y}${i}`} order={i} via={[[step(i) + 150, y], [step(i + 1) - 2, y]]} />))}

      <Area at={[1010, 30, 256, 560]} title="LangGraph" logo="langgraph" tone="forest" />
      <Node at={[1030, 94, 216, 124]} title="Search the documents" lines={["By meaning and", "by words"]} tone="forest" />
      <Node at={[1030, 269, 216, 124]} title="Put it together" lines={["One answer, with", "both sources"]} logos={["openai"]} tone="forest" />
      <Node at={[1030, 444, 216, 124]} title="Ask the numbers" lines={["In SQL"]} tone="forest" />
      <Arrow order={4} via={[[936, 156], [1028, 156]]} />
      <Arrow order={4} via={[[936, 506], [1028, 506]]} />
      <Arrow order={5} via={[[1138, 218], [1138, 267]]} />
      <Arrow order={5} via={[[1138, 444], [1138, 395]]} />

      <Node at={[1330, 94, 150, 124]} title="Sign in" lines={["Microsoft"]} logos={["microsoft"]} />
      <Node at={[1330, 269, 150, 124]} title="FastAPI" lines={["One way in"]} logos={["fastapi"]} />
      <Node at={[1330, 444, 150, 124]} title="Redis" lines={["Sessions, cache"]} logos={["redis"]} />
      <Node at={[1550, 269, 130, 124]} title="People" lines={["One place", "to ask"]} people />
      <Arrow order={6} both via={[[1248, 331], [1328, 331]]} />
      <Arrow order={7} both via={[[1405, 220], [1405, 267]]} />
      <Arrow order={7} both via={[[1405, 395], [1405, 442]]} />
      <Arrow order={8} both via={[[1482, 331], [1548, 331]]} />

      <g className="arch__node" data-tone="plain"><rect className="arch__fill" x={step(1)} y="262" width="518" height="96" rx="14" /><path className="arch__ink" d={box(step(1), 262, 518, 96, 14, 19)} /><Row x={step(1)} y={280} w={518} items={[["docker", "Docker"], ["jenkins", "Jenkins"], ["pytest", "Pytest"], ["sonarqube", "SonarQube"]]} /></g>
    </>
  );
}

const plans: Record<"itbcp" | "meditech" | "bsf", { title: string; size: Point; art: () => ReactNode; label: string }> = {
  itbcp: {
    title: "ITBCP copilot", size: [1600, 1080], art: Itbcp,
    label: "Architecture of the ITBCP copilot. People from 6 companies ask through a FastAPI gateway. A LangGraph graph looks in an exact cache, loads the allowed schema, writes the T-SQL with OpenAI, looks in a semantic cache, checks the query with SQLGlot and runs it, fixes it up to 3 times if it fails, and writes the answer. PostgreSQL keeps the conversations and the caches. The SQL Server warehouse holds 10.26 million records and is fed by an ETL: 13 stations with their own sales systems, one staging area per source, and Airflow. Langfuse, on its own server, keeps a trace, a cost and scores for every question, plus prompts, dashboards and regression tests. It ships with GitLab CI/CD, Docker and Helm, and is watched with Prometheus and OpenTelemetry.",
  },
  meditech: {
    title: "Meditech sales agents", size: [1550, 660], art: Meditech,
    label: "Architecture of the Meditech sales agents. Messages from Facebook, Instagram and the website reach an orchestrator made with Python and LangChain. It hands each one to the sales agent of that channel, which answers in 2 to 3 seconds. Every lead lands in Odoo, and a person from the sales team takes over. 25 to 40 leads a day stopped getting lost.",
  },
  bsf: {
    title: "BSF Copilot", size: [1710, 620], art: Bsf,
    label: "Architecture of BSF Copilot. Documents from Google Drive are read with OCR, cut in pieces with LlamaIndex, embedded with OpenAI and kept in PostgreSQL with pgvector. Data from SAP Business One goes through a snapshot, a mirror and typed tables in another PostgreSQL. LangGraph searches the documents, asks the numbers in SQL and puts both together. People ask through FastAPI, with Microsoft sign in and Redis for sessions and cache. It ships with Docker, Jenkins, Pytest and SonarQube.",
  },
};

/** The drawing alone. */
export function Drawing({ of }: { of: keyof typeof plans }) {
  const { size: [w, h], art: Art, label } = plans[of];
  return <svg className={hand.className} viewBox={`0 0 ${w} ${h}`} style={vars({ "--ratio": w / h })} role="img" aria-label={label}><Art /></svg>;
}

/** A small label that opens how the project is built, drawn by hand. */
export function Architecture({ of }: { of: keyof typeof plans }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="arch-open" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <svg viewBox="0 0 28 20" aria-hidden="true"><path d="M2 3.500h8v6H2zM18 10.500h8v6h-8zM10 6.500h5q3 0 3 3v1" /></svg>
        See the architecture
      </button>
      <Dialog className="arch-dialog" open={open} onClose={() => setOpen(false)} title={plans[of].title}>
        <div className="arch" tabIndex={0} role="group" aria-label="Drawing. It scrolls on small screens.">
          {open && <Drawing of={of} />}
        </div>
      </Dialog>
    </>
  );
}
