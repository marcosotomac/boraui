"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AgentMark } from "../registry/boraui/agent-mark";
import { AppLogo } from "../registry/boraui/app-logo";
import { RewriteText } from "../registry/boraui/rewrite-text";
import { TechLogo } from "../registry/boraui/tech-logo";
import { Choices, useBeat, vars } from "./creator-beat";
import "./creator-stories.css";

/* Each dot is a sale. The ones from Sunday pile up over the station that made them. */
const piles = [5, 7, 4, 6, 8, 6, 9];
const sunday = piles.flatMap((height, station) => Array.from({ length: height }, (_, row) => ({ x: 60 + station * 70, y: 184 - row * 14, station })));
const sales = Array.from({ length: 126 }, (_, i) => ({ x: 20 + (i % 21) * 25 + ((i * 7) % 9) - 4, y: 58 + Math.floor(i / 21) * 22 + ((i * 5) % 11) - 5, pile: sunday[(i * 47) % 126] }));
const sentences = ["Reading 10.26 million records", "SELECT TOP 1 station, SUM(liters) FROM sales WHERE day = '2026-12-20' GROUP BY station", "Station 7, with 12% more than the Sunday before."];
export function Query() {
  const [at, pick, ref] = useBeat(3, 3600, 2);
  return (
    <div className="mini tale tale-query" ref={ref} data-at={at}>
      <p className="tale-query__ask">Which station sold the most last Sunday?</p>
      <p className="tale-query__say">{at === 1 && <TechLogo tech="sqlserver" size={22} label="SQL Server" />}<RewriteText>{sentences[at]}</RewriteText></p>
      <svg viewBox="0 0 540 250" aria-hidden="true">
        {piles.map((_, i) => (
          <g key={i} className="q-station" data-best={i === 6 || undefined} transform={`translate(${60 + i * 70} 0)`}>
            <path className="q-roof" d="M-29 200c0-4 2-6 6-6h46c4 0 6 2 6 6v7h-58Z" /><path className="q-post" d="M-20 207v30M20 207v30" /><path className="q-pump" d="M-9 237v-20c0-3 1-4 4-4H5c3 0 4 1 4 4v20Z" /><path className="q-hose" d="M9 220c7 0 3 12 8 11" />
          </g>
        ))}
        <path className="q-ground" d="M8 237.500h524" />
        <path className="q-before" d="M463 80h34" />
        {sales.map(({ x, y, pile }, i) => <circle key={i} r="5" className={pile ? "q-sale" : "q-other"} data-best={pile?.station === 6 || undefined} style={{ transform: at === 2 && pile ? `translate(${pile.x}px, ${pile.y}px) scale(1.25)` : `translate(${x}px, ${y}px)`, transitionDelay: at === 2 && pile ? `${pile.station * 70 + (184 - pile.y) * 3}ms` : `${x * 1.500}ms` }} />)}
        {at === 1 && <path className="q-scan" d="M0 42v144" />}
      </svg>
      <Choices label="Steps of the copilot" names={["Ask", "Query", "Answer"]} at={at} onPick={pick} />
    </div>
  );
}

const doors = [
  { name: "Facebook", logo: <AppLogo app="facebook" size={28} label={null} />, small: <AppLogo app="facebook" size={18} label={null} />, who: "Lucía", ask: "Do you have it in white?", reply: "Yes, and I can hold one for you", body: "drop", hue: "blue" },
  { name: "Instagram", logo: <AppLogo app="instagram" size={28} label={null} />, small: <AppLogo app="instagram" size={18} label={null} />, who: "Diego", ask: "Can I see it in person?", reply: "Of course. Is Thursday at 4 good?", body: "puff", hue: "ink" },
  { name: "Website", logo: <TechLogo tech="chrome" size={28} label={null} />, small: <TechLogo tech="chrome" size={18} label={null} />, who: "Rosa", ask: "How long is the warranty?", reply: "Two years, and we come to you", body: "sprout", hue: "green" },
] as const;
const wires = ["M300 0C300 46 122 18 122 70", "M300 0V70", "M300 0C300 46 478 18 478 70"];
/** One orchestrator reads every message and hands it to the sales agent of that channel. */
export function Channels() {
  const [at, pick, ref] = useBeat(3, 5200, 2);
  const now = doors[at];
  return (
    <div className="mini tale tale-doors" ref={ref} style={vars({ "--at": at })}>
      <p key={`ask-${at}`} className="tale-doors__ask">{now.small}<b>{now.who}</b>{now.ask}</p>
      <div className="tale-doors__lead">
        <span><AgentMark name="Orchestrator" character="crest" hue="ink" size={66} label={null} /></span>
        <p>Orchestrator<small key={at}>Hands it to {now.name} sales</small></p>
      </div>
      <svg className="tale-doors__wires" viewBox="0 0 600 70" preserveAspectRatio="none" aria-hidden="true">
        {wires.map((d) => <path key={d} d={d} />)}
        <path key={at} className="tale-doors__run" pathLength="1" d={wires[at]} />
      </svg>
      <div className="tale-doors__wall" role="group" aria-label="Sales agents">
        {doors.map((door, i) => (
          <button key={door.name} type="button" aria-label={`${door.name} sales`} aria-pressed={i === at} onClick={() => pick(i)}>
            <span className="tale-doors__sign">{door.logo}</span>
            <svg className="tale-doors__awning" viewBox="0 0 120 34" preserveAspectRatio="none" aria-hidden="true"><path d="M10 0h100l10 22H0Z" /><path d="M30 0h20l-2 22H24ZM70 0h20l6 22H72Z" /><path d="M0 22h24a12 11 0 0 1-24 0ZM48 22h24a12 11 0 0 1-24 0ZM96 22h24a12 11 0 0 1-24 0Z" /><path d="M24 22h24a12 11 0 0 1-24 0ZM72 22h24a12 11 0 0 1-24 0Z" /></svg>
            <span className="tale-doors__way"><AgentMark name={door.name} character={door.body} hue={door.hue} size={60} label={null} /><i /></span>
          </button>
        ))}
      </div>
      <p key={`reply-${at}`} className="tale-doors__reply">{now.reply}<span>2 s</span></p>
      <div className="tale-doors__book"><span><AppLogo app="odoo" size={36} label="Odoo" /></span><ul aria-label="Saved contacts">{doors.map((door, i) => <li key={door.name} data-in={i <= at || undefined} data-new={i === at || undefined}>{door.small}{door.who}</li>)}</ul></div>
    </div>
  );
}

/** Each part of the answer points at the thing it came from. */
export function Documents() {
  const [at, pick, ref] = useBeat(3, 3400, 0);
  const spots = useRef<(HTMLElement | null)[]>([]);
  const [thread, setThread] = useState("");
  useLayoutEffect(() => {
    const draw = () => {
      const drawing = spots.current[at + 3]!;
      const [root, card, from, to, place] = [ref.current!, ref.current!.firstElementChild!, spots.current[at]!, drawing, drawing.closest("section")!].map((item) => item.getBoundingClientRect());
      const [x, y, u, v] = [from.x + from.width / 2 - root.x, card.bottom - root.y - 2, to.x + to.width / 2 - root.x, place.y - root.y - 5];
      setThread(`M${x} ${y}C${x} ${y + (v - y) * 0.7} ${u} ${y + (v - y) * 0.3} ${u} ${v}`);
    };
    draw();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(draw);
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, [at, ref]);
  const part = (i: number, text: string) => <button type="button" ref={(item) => { spots.current[i] = item; }} aria-pressed={i === at} onClick={() => pick(i)}>{text}</button>;
  const things: [drawing: ReactNode, name: string, detail: string][] = [
    [<><path className="t-paper" d="M24 8h62l22 22v106c0 5-3 8-8 8H32c-5 0-8-3-8-8Z" /><path className="t-fold" d="M86 8v22h22Z" /><path className="t-lines" d="M38 40h36M38 54h54M38 68h48M38 108h54M38 122h30" /><path className="t-mark" pathLength="1" d="M38 88h54" /><text x="42" y="93">June 30</text></>, "Storage contract", "Page 4"],
    [<><path className="t-rack" d="M12 144V12M118 144V12M12 52h106M12 98h106M12 144h106" />{Array.from({ length: 42 }, (_, i) => <rect key={i} className="t-box" width="12" height="10" rx="2" x={19 + (i % 7) * 13.500} y={(i < 14 ? 41 : i < 28 ? 87 : 133) - (Math.floor(i / 7) % 2) * 12} style={{ transitionDelay: `${i * 18}ms` }} />)}</>, "Stock", "Today"],
    [<><g transform="rotate(-5 65 76)"><path className="t-scan" d="M22 10h86v130H22Z" /><path className="t-lines" d="M36 32h40M36 50h58M36 64h50" /><path className="t-mark" pathLength="1" d="M36 84h58" /><path className="t-lines" d="M36 104h58" /><path className="t-sign" d="M58 126c6-14 9-8 7 0 6-10 9-6 9 0 4-4 8-4 16-3" /></g><path className="t-beam" d="M6 0h118" /></>, "Annex B", "Read with OCR"],
  ];
  return (
    <div className="mini tale tale-papers" ref={ref}>
      <p className="tale-papers__answer">The storage contract {part(0, "ends on June 30")} and still covers {part(1, "42 pallets")}. {part(2, "The scanned annex")} lets you extend it once.</p>
      <svg key={at} className="tale-papers__thread" aria-hidden="true"><path pathLength="1" d={thread} />{thread && <circle r="5" cx={thread.split(" ").at(-2)} cy={thread.split(" ").at(-1)} />}</svg>
      <div className="tale-papers__places">
        {([["google-drive", "Google Drive", [0, 2]], ["sap", "SAP", [1]]] as const).map(([app, title, inside]) => (
          <section key={app} aria-label={title} data-on={(inside as readonly number[]).includes(at) || undefined}>
            <h4><AppLogo app={app} size={app === "sap" ? 38 : 26} label={null} />{app !== "sap" && title}</h4>
            <ul>{inside.map((i) => <li key={i} data-on={i === at || undefined}><svg ref={(item) => { spots.current[i + 3] = item as unknown as HTMLElement; }} viewBox="0 0 130 150" aria-hidden="true">{things[i][0]}</svg><b>{things[i][1]}</b><small>{things[i][2]}</small></li>)}</ul>
          </section>
        ))}
      </div>
    </div>
  );
}
