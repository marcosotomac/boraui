export type PersonMarkProps = {
  /** The same name always gets the same paper. */
  name: string;
  /** Side in pixels. */
  size?: number;
  /** Defaults to the name. Pass null when it is written beside it. */
  label?: string | null;
  className?: string;
};

const PAPER = [["#e6e1d6", "#3b3730"], ["#dcdedb", "#30342f"], ["#ead9c6", "#54361e"], ["#d9d7d2", "#2c2b29"], ["#e4d3cb", "#572f22"]];

/** The initials of a person without a photo, set like a rubber stamp. The paper never changes for the same name. */
export function PersonMark({ name, size = 32, label = name, className }: PersonMarkProps) {
  let seed = 7;
  for (const letter of name) seed = (seed * 31 + letter.charCodeAt(0)) >>> 0;
  const [paper, ink] = PAPER[seed % PAPER.length];
  const words = name.trim().split(/\s+/);
  const initials = `${[...words[0]][0] ?? ""}${words.length > 1 ? [...words[words.length - 1]][0] : ""}`.toUpperCase();
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" role={label ? "img" : undefined} aria-label={label ?? undefined} aria-hidden={label ? undefined : true} style={{ flex: "none", borderRadius: "34% 34% 34% 12%", background: paper }}>
      <text x="32" y="41" textAnchor="middle" fill={ink} stroke="none" fontFamily="inherit" fontSize="25" fontWeight="500" letterSpacing="-0.6">{initials}</text>
    </svg>
  );
}
