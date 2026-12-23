/** Drawn by hand on a 24-unit grid with three pieces: a soft sail, a gust, and a solid seed that stands for the work. */
type Glyph = { sail?: string; gust?: string; seeds?: [x: number, y: number, r?: number][] };

const SQUARE = "M11 3h9a1 1 0 0 1 1 1v9a8 8 0 0 1-8 8H4a1 1 0 0 1-1-1v-9a8 8 0 0 1 8-8Z";
const PAGE = "M11 2.5h8a1 1 0 0 1 1 1V14a7.5 7.5 0 0 1-7.5 7.5H5a1 1 0 0 1-1-1V10a7.5 7.5 0 0 1 7-7.5Z";

const glyphs = {
  agent: { sail: SQUARE, gust: "M7.5 14.2c2.6 3 6.4 3 9 0", seeds: [[9.2, 9.6], [14.8, 9.6]] },
  delegate: { sail: "M16 11.5h5a1 1 0 0 1 1 1V17a5 5 0 0 1-5 5h-4.5a1 1 0 0 1-1-1v-5a4.5 4.5 0 0 1 4.5-4.5Z", gust: "M4.5 9c-.8 6.5 2 9.5 6 7.2 2.6-1.5 4.2-.8 6.500.8M10 4.5c3-1.8 5.5 1.5 9 0", seeds: [[4.8, 5, 2.3]] },
  handoff: { sail: "M6.5 12H9a1 1 0 0 1 1 1v3.5A4.5 4.5 0 0 1 5.5 21H3a1 1 0 0 1-1-1v-3.5A4.5 4.5 0 0 1 6.5 12ZM18.5 12H21a1 1 0 0 1 1 1v3.5a4.5 4.5 0 0 1-4.5 4.5H15a1 1 0 0 1-1-1v-3.5a4.5 4.5 0 0 1 4.5-4.5Z", gust: "M5 8.5C6.5 3.2 13.5 2 17 5.6M4.3 16.8c1.2-.9 2.2.7 3.4 0M16.3 16.8c1.2-.9 2.2.7 3.4 0", seeds: [[18.6, 7.5, 2]] },
  parallel: { sail: "M15.5 3H20a1 1 0 0 1 1 1v11a6 6 0 0 1-6 6h-3a1 1 0 0 1-1-1V8a5 5 0 0 1 4.5-5Z", gust: "M7.5 10.5C9 6 13 8.5 18 6.5M8 12c3-1.5 6 1.5 10 0M7.5 13.5C9 18 13 15.5 18 17.5", seeds: [[4, 12, 2.2]] },
  merge: { sail: "M8 3h4a1 1 0 0 1 1 1v12a5 5 0 0 1-5 5H4a1 1 0 0 1-1-1V8a5 5 0 0 1 5-5Z", gust: "M6 6.5c5 2 9-.5 10.5 4M6 12c4 1.5 7-1.5 10 0M6 17.5c5-2 9 .5 10.5-4", seeds: [[20, 12, 2.2]] },
  plan: { sail: PAGE, gust: "M11.5 8c1.8-1.3 3 1.2 4.8 0M11.5 12.5c1.8-1.3 3 1.2 4.8 0M11.5 17c1 -.8 1.7 .4 2.6 0", seeds: [[8, 8, 1.3], [8, 12.5, 1.3], [8, 17, 1.3]] },
  tool: { sail: "M10 7.5h8a1 1 0 0 1 1 1V12a5.5 5.5 0 0 1-5.5 5.5H6a1 1 0 0 1-1-1v-4a5 5 0 0 1 5-5Z", gust: "M9 7.5V3.2M15 7.5V3.2M12 17.5c0 4 4.5-.5 7 3.5", seeds: [[9.7, 12.5, 1.3], [14.3, 12.5, 1.3]] },
  trace: { sail: "M7 3.5h13a1 1 0 0 1 1 1V9a4 4 0 0 1-4 4H4a1 1 0 0 1-1-1V7.5a4 4 0 0 1 4-4Z", gust: "M6 8.2c2.8-2 5.2 2 8 0M9 17.5c2.8-2 5.2 2 8 0M4.5 13v2.5c0 1.400.8 2.2 2 2.2", seeds: [[17.5, 8.2, 1.4], [20.3, 17.5, 1.4]] },
  checkpoint: { sail: "M6 4c4-2.5 8.5 2.5 14 0v8c-4 4-9.5-.5-14 2Z", gust: "M6 20.5V4M6 14c4.5-2.5 10 2 14-2M3.5 20.5c1.7-1 3.3 1 5 0", seeds: [[13, 8.7, 1.9]] },
  approve: { sail: SQUARE, gust: "M8.2 12.6c1.700.6 2.4 1.9 2.9 3.9 1-4.3 3-7.2 6.2-9", seeds: [[7.2, 12.2, 1.3]] },
  guard: { sail: "M2.5 13.5C2.5 7.5 7 3 12.5 3s9 4.5 9 10.5c-3-1.8-6.3 1.8-9.5 0s-6.5 1.8-9.5 0Z", gust: "M2.5 13.5C2.5 7.5 7 3 12.5 3s9 4.5 9 10.5", seeds: [[12, 18.5, 2.3]] },
  sandbox: { sail: "M3 10c3 1.8 6-1.8 9 0s6-1.8 9 0v4.5a6.5 6.5 0 0 1-6.5 6.5H4a1 1 0 0 1-1-1Z", gust: "M3 6.5V20a1 1 0 0 0 1 1h10.5a6.5 6.5 0 0 0 6.5-6.5v-8M9 5.5c1.8-3 4.200.5 6-2.5", seeds: [[12, 15.2, 2.2]] },
  memory: { sail: "M12 3a9 9 0 1 0 9 9c-2.5 0-4 0-4.5-1.5S14 8.5 13 7.5 12 5 12 3Z", gust: "M12 3a9 9 0 1 0 9 9M12 7.5a4.5 4.5 0 1 0 4.5 4.5", seeds: [[17.8, 6.2, 2]] },
  source: { sail: PAGE, gust: "M8 10.5c2.6-1.9 5.4 1.9 8 0M8 14.5c1.7-1.2 3 .8 4.5 0", seeds: [[15.5, 16.2, 1.7]] },
  ingest: { sail: "M3 13c3 1.8 6-1.8 9 0s6-1.8 9 0c0 5-4 8.5-9 8.5S3 18 3 13Z", gust: "M14.5 2.5c-5 1.5-5.5 4-2.5 5M3 13c0 5 4 8.5 9 8.5s9-3.5 9-8.5", seeds: [[12.5, 11, 2.2]] },
  retrieve: { sail: "M3 13c3 1.8 6-1.8 9 0s6-1.8 9 0c0 5-4 8.5-9 8.5S3 18 3 13Z", gust: "M3 13c0 5 4 8.5 9 8.5s9-3.5 9-8.5M10 16.5c4.5-1.5 5.2-4.5 2-7", seeds: [[11.5, 5, 2.2]] },
  embed: { sail: SQUARE, gust: "M7 7.5c1 3.5 2.5 5 5 5s3.5 1.5 5 4M12 12.5c1.5-1 3.5-2.5 4.5-5.5", seeds: [[7, 7, 1.5], [12, 12.5, 2.1], [16.7, 6.7, 1.3], [17.2, 17, 1.7], [7.5, 16.8, 1.2]] },
  context: { sail: "M3 12.5c3-2.2 6 2.2 9 0s6-2.2 9 0V13a8 8 0 0 1-8 8H4a1 1 0 0 1-1-1Z", gust: SQUARE, seeds: [[15.5, 7.8, 1.7]] },
  prompt: { sail: "M10 4h10.5a1 1 0 0 1 1 1v8a7 7 0 0 1-7 7H9l-5.5 1.5a.8.8 0 0 1-1-1V11.5A7.5 7.5 0 0 1 10 4Z", gust: "M11.5 14.5c1.8-1.3 3.7 1.3 5.5 0", seeds: [[7.8, 12, 1.9]] },
  reason: { sail: "M21 11.5a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z", gust: "M12 12c.3-2 3.5-1.5 3.2 1.2-.4 3.6-6.7 3.6-7-1.2C8 6.5 17.5 5.5 18.8 12c.8 4-1.8 7-4.8 8.2", seeds: [[11.2, 20.6, 1.7]] },
  stream: { sail: "M2.5 6.5c3.2-3.5 6.3 3.5 9.5 0s6.3-3.5 9.5 0v5c-3.2 3.5-6.3-3.5-9.5 0s-6.3 3.5-9.5 0Z", gust: "M2.5 6.5c3.2-3.5 6.3 3.5 9.5 0s6.3-3.5 9.5 0M2.5 11.5c3.2-3.5 6.3 3.5 9.5 0s6.3-3.5 9.5 0M2.5 17c2.2-2.4 4.5 1.5 7 0", seeds: [[13.5, 17, 1.7], [18.3, 17, 1.1]] },
  tokens: { sail: "M6.5 13H10a1 1 0 0 1 1 1v3a4 4 0 0 1-4 4H3.5a1 1 0 0 1-1-1v-3a4 4 0 0 1 4-4ZM17.5 13H21a1 1 0 0 1 1 1v3a4 4 0 0 1-4 4h-3.5a1 1 0 0 1-1-1v-3a4 4 0 0 1 4-4Z", gust: "M12 2.5h3.5a1 1 0 0 1 1 1v3a4 4 0 0 1-4 4H9a1 1 0 0 1-1-1v-3a4 4 0 0 1 4-4ZM5 17.5c1-.8 2 .6 3.2 0M16 17.5c1-.8 2 .6 3.2 0", seeds: [[12.2, 6.5, 1.5]] },
  replay: { sail: "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z", gust: "M17.5 5.5C13 2 6 3.8 4 9.5S6.5 20 12 20.5s9.3-4 8.5-8.5M18.2 2.5c.4 1.500.2 2.7-.6 3.7-1.300.2-2.5 0-3.7-.7", seeds: [[12, 12.2, 2.4]] },
  interrupt: { sail: "M12.5 4H15a1 1 0 0 1 1 1v11a4 4 0 0 1-4 4h-2a1 1 0 0 1-1-1V8a4 4 0 0 1 3.5-4ZM20 4h1.5a1 1 0 0 1 1 1v11a4 4 0 0 1-3.5 4H18a1 1 0 0 1-1-1V8a4 4 0 0 1 3-4Z", gust: "M12.5 8v8M19.8 8v8M2 9c1.4-1 2.6 1 4 0M2 15c1.4-1 2.6 1 4 0", seeds: [[4, 12, 1.3]] },
} satisfies Record<string, Glyph>;

export type AgentIconName = keyof typeof glyphs;
export const agentIconNames = Object.keys(glyphs) as AgentIconName[];

export type AgentIconProps = {
  /** The operation represented by the icon. */
  name: AgentIconName;
  /** Width and height in pixels. Defaults to 20. */
  size?: number;
  /** Leave out for decorative icons or next to visible text. */
  label?: string;
  className?: string;
};

export function AgentIcon({ name, size = 20, label, className }: AgentIconProps) {
  const { sail, gust, seeds }: Glyph = glyphs[name];
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {sail && <path d={sail} fill="currentColor" opacity="0.17" />}
      {gust && <path d={gust} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />}
      {seeds?.map(([x, y, r = 1.6]) => <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill="currentColor" />)}
    </svg>
  );
}
