"use client";

import { TechLogo } from "../registry/boraui/tech-logo";
import { useBeat, vars } from "./creator-beat";
import "./creator-copilot.css";

/* The warehouse has 12 fact tables, 15 views and 10 aggregates. The names and figures of the answers are made up. */
const shelves = [["Facts", 12], ["Views", 15], ["Aggregates", 10]] as const;
type Question = { ask: string; tables: [shelf: number, at: number, name: string][]; sql: string; tree: [string, string][]; piles: number[]; names: (i: number) => string; kind: "station" | "month" | "company"; best: number; before?: number; answer: string };
const questions: Question[] = [
  {
    ask: "Which station sold the most last Sunday?",
    tables: [[0, 2, "fact_sales"], [1, 6, "vw_stations"]],
    sql: "SELECT TOP 1 s.name,\n       SUM(f.gallons) AS gallons\nFROM fact_sales AS f\nJOIN vw_stations AS s ON s.id = f.station_id\nWHERE f.sold_on = '2026-12-20'\n  AND f.company_id IN (@allowed)\nGROUP BY s.name\nORDER BY gallons DESC;",
    tree: [["Columns", "name, gallons"], ["From", "fact_sales"], ["Join", "vw_stations"], ["Where", "sold_on, company_id"], ["Group", "name"]],
    piles: [6, 8, 5, 7, 9, 6, 12, 4, 8, 7, 5, 9, 6], names: (i) => `${i + 1}`, kind: "station", best: 6, before: 10.7,
    answer: "Station 7, with 12% more than the Sunday before.",
  },
  {
    ask: "How did diesel do this year?",
    tables: [[2, 3, "agg_sales_month"], [1, 11, "vw_products"]],
    sql: "SELECT m.month,\n       SUM(m.gallons) AS gallons\nFROM agg_sales_month AS m\nJOIN vw_products AS p ON p.id = m.product_id\nWHERE p.name = 'Diesel' AND m.year = 2026\n  AND m.company_id IN (@allowed)\nGROUP BY m.month\nORDER BY m.month;",
    tree: [["Columns", "month, gallons"], ["From", "agg_sales_month"], ["Join", "vw_products"], ["Where", "product, year"], ["Group", "month"]],
    piles: [5, 5, 6, 6, 7, 7, 8, 8, 9, 10, 12, 8], names: (i) => "JFMAMJJASOND"[i], kind: "month", best: 10,
    answer: "It grew until November, its best month. December isn’t over yet.",
  },
  {
    ask: "Which company grew the most?",
    tables: [[1, 2, "vw_company_growth"], [0, 8, "fact_income"]],
    sql: "SELECT TOP 1 g.company,\n       SUM(i.amount) / g.last_year - 1 AS growth\nFROM vw_company_growth AS g\nJOIN fact_income AS i ON i.company_id = g.id\nWHERE i.year = 2026\n  AND g.id IN (@allowed)\nGROUP BY g.company, g.last_year\nORDER BY growth DESC;",
    tree: [["Columns", "company, growth"], ["From", "vw_company_growth"], ["Join", "fact_income"], ["Where", "year, id"], ["Group", "company"]],
    piles: [7, 9, 6, 12, 8, 9], names: (i) => "ABCDEF"[i], kind: "company", best: 3, before: 10.2,
    answer: "Company D, with 18% more than last year.",
  },
];
const steps = [["Find the tables", "37 in the warehouse"], ["Write the query", "In T-SQL"], ["Check it", "Before it touches the data"], ["Read the rows", "10.26 million"], ["Answer", "In plain words"]] as const;
const DOTS = 396;
const colors = (line: string) => line.split(/('[^']*'|\b(?:SELECT|TOP|SUM|AS|FROM|JOIN|ON|WHERE|AND|IN|GROUP BY|ORDER BY|DESC)\b|@\w+|\b\d+\b)/g).map((part, i) => <span key={i} data-kind={i % 2 ? (/^'|^\d/.test(part) ? "value" : part[0] === "@" ? "rule" : "word") : undefined}>{part}</span>);

const Icon = ({ kind }: { kind: Question["kind"] }) => kind === "station"
  ? <><path className="k-roof" d="M-21 2c0-3 2-5 5-5h32c3 0 5 2 5 5v5h-42Z" /><path className="k-post" d="M-14 7v23M14 7v23" /><path className="k-pump" d="M-7 30V15c0-2 1-3 3-3h7c2 0 3 1 3 3v15Z" /></>
  : kind === "month" ? <><path className="k-roof" d="M-17 2c0-3 2-5 5-5h24c3 0 5 2 5 5v6h-34Z" /><path className="k-pump" d="M-17 10h34v17c0 2-1 3-3 3h-28c-2 0-3-1-3-3Z" /></>
    : <><path className="k-pump" d="M-20 30V0c0-2 1-3 3-3H5c2 0 3 1 3 3v30Z" /><path className="k-roof" d="M8 30V11h10c2 0 3 1 3 3v16Z" /><path className="k-lights" d="M-13 5h5M-3 5h5M-13 13h5M-3 13h5M-13 21h5M-3 21h5" /></>;

export function Copilot() {
  const [beat, setBeat, ref] = useBeat(questions.length * steps.length, 3300, 4);
  const [q, at] = [Math.floor(beat / steps.length), beat % steps.length];
  const question = questions[q];
  const lit = question.piles.flatMap((height, pile) => Array.from({ length: height }, (_, row) => ({ pile, row })));
  const gap = question.kind === "company" ? 112 : question.kind === "month" ? 59 : 54;
  const left = 380 - ((question.piles.length - 1) * gap) / 2;
  const lines = question.sql.split("\n");
  return (
    <div className="copilot" ref={ref} data-at={at}>
      <div className="copilot__chat">
        <div className="copilot__asks" role="group" aria-label="Questions to try">{questions.map((item, i) => <button key={item.ask} type="button" aria-pressed={i === q} onClick={() => setBeat(i * steps.length)}>{item.ask}</button>)}</div>
        <ol className="copilot__steps">{steps.map(([name, note], i) => <li key={name} data-state={i < at ? "done" : i === at ? "now" : undefined}><button type="button" aria-current={i === at ? "step" : undefined} onClick={() => setBeat(q * steps.length + i)}><i><svg viewBox="0 0 16 16" aria-hidden="true"><path pathLength="1" d="M3.500 8.500 7 12l6-8" /></svg></i><span>{name}<small>{note}</small></span></button></li>)}</ol>
        <p className="copilot__answer" data-on={at === 4 || undefined}>{question.answer}</p>
      </div>

      <div className="copilot__stage" aria-hidden="true">
        <div className="copilot__scene copilot__tables" data-on={at === 0 || undefined}>
          {shelves.map(([name, count], shelf) => <section key={name}><h4>{name}<span>{count}</span></h4><div>{Array.from({ length: count }, (_, i) => { const found = question.tables.find(([s, n]) => s === shelf && n === i); return <span key={i} data-found={found ? true : undefined} style={vars({ "--i": i + shelf * 5 })}><svg viewBox="0 0 34 26"><path d="M2 6c0-3 1-4 4-4h22c3 0 4 1 4 4v14c0 3-1 4-4 4H6c-3 0-4-1-4-4Z" /><path d="M2 9h30M12 9v15M2 16.500h30" /></svg>{found && <b>{found[2]}</b>}</span>; })}</div></section>)}
        </div>

        <div className="copilot__scene copilot__code" data-on={at === 1 || undefined}>
          <header><TechLogo tech="sqlserver" size={26} label={null} />T-SQL</header>
          <pre key={at === 1 ? `${q}-on` : "off"}>{lines.map((line, i) => <code key={i} style={vars({ "--late": `${lines.slice(0, i).join("").length * 8}ms`, "--long": line.length })}>{colors(line)}</code>)}</pre>
        </div>

        <div className="copilot__scene copilot__check" data-on={at === 2 || undefined}>
          <svg viewBox="0 0 760 420">
            {question.tree.map(([name, value], i) => { const x = 90 + i * 145; return (
              <g key={name} style={vars({ "--i": i })}>
                <path className="k-branch" pathLength="1" d={`M380 88C380 150 ${x} 110 ${x} 172`} />
                <path className="k-branch" pathLength="1" d={`M${x} 214v44`} />
                <g className="k-node"><rect x={x - 54} y="172" width="108" height="42" rx="15" /><text x={x} y="198">{name}</text></g>
                <g className="k-leaf"><text x={x} y="280">{value.split(", ").map((part, n) => <tspan key={part} x={x} dy={n ? 20 : 0}>{part}</tspan>)}</text></g>
                <g className="k-ok" transform={`translate(${x + 46} 170)`}><circle r="11" /><path pathLength="1" d="M-4.500 0-1 4l6-8" /></g>
              </g>); })}
            <g className="k-node k-node--root"><rect x="310" y="40" width="140" height="48" rx="17" /><text x="380" y="70">SELECT</text></g>
          </svg>
          <ul>{["It only reads", "Every table exists", "Only the companies you can see"].map((rule, i) => <li key={rule} style={vars({ "--i": i })}>{rule}</li>)}</ul>
        </div>

        <svg className="copilot__scene copilot__rows" data-on={at > 2 || undefined} viewBox="0 0 760 460">
          <g className="k-floor">{question.piles.map((_, i) => <g key={i} data-best={i === question.best || undefined} transform={`translate(${left + i * gap} 384)`}><Icon kind={question.kind} /><text y="54">{question.names(i)}</text></g>)}</g>
          {Array.from({ length: DOTS }, (_, i) => {
            const [x, y] = [18 + (i % 33) * 22.600 + ((i * 7) % 9) - 4, 40 + Math.floor(i / 33) * 30 + ((i * 5) % 13) - 6];
            const row = lit[(i * 145) % DOTS];
            const flies = at === 4 && row;
            return <circle key={i} r="6" data-lit={row ? true : undefined} data-best={row?.pile === question.best || undefined} style={{ transform: flies ? `translate(${left + row.pile * gap}px, ${368 - row.row * 23}px) scale(1.55)` : `translate(${x}px, ${y}px)`, transitionDelay: flies ? `${row.pile * 45 + row.row * 32}ms` : `${x * 1.600}ms` }} />;
          })}
          {question.before && <g className="k-before"><path d={`M${left + question.best * gap - 24} ${379 - question.before * 23}h48`} /></g>}
          {at === 3 && <path key={q} className="k-scan" d="M0 18v372" />}
        </svg>
      </div>
    </div>
  );
}
