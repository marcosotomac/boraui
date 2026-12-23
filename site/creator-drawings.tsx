import type { ReactNode } from "react";

/** One small drawing for each project. They move when you come close. */
export const drawings: Record<"memory" | "mixer" | "phones" | "cube" | "crew" | "voices", ReactNode> = {
  memory: <><path className="d-fill" d="M62 58c-2-16 8-26 24-26h30c16 0 25 10 23 26l-6 52c-2 13-9 19-21 19H89c-12 0-19-6-21-19Z" /><path d="M66 32c0-9 5-13 13-13h43c8 0 13 4 13 13" /><g className="d-rise"><circle cx="88" cy="104" r="7" /><circle cx="112" cy="96" r="9" /><circle cx="96" cy="78" r="6" /></g><path className="d-draw" pathLength="1" d="M88 104 112 96 96 78 88 104" /></>,
  mixer: <><path className="d-fill" d="M42 34c0-8 5-12 12-12h92c8 0 13 4 13 12v78c0 9-5 13-13 13H54c-8 0-12-4-12-13Z" /><path d="M62 50h78M62 74h78M62 98h78" /><g className="d-slide"><circle cx="84" cy="50" r="7" /><circle cx="120" cy="74" r="7" /><circle cx="98" cy="98" r="7" /></g></>,
  phones: <><g className="d-fan"><path className="d-fill" d="M80 26c0-6 4-9 9-9h24c6 0 9 3 9 9v92c0 6-3 9-9 9H89c-5 0-9-3-9-9Z" /><path className="d-fill" d="M80 26c0-6 4-9 9-9h24c6 0 9 3 9 9v92c0 6-3 9-9 9H89c-5 0-9-3-9-9Z" /><path className="d-fill" d="M80 26c0-6 4-9 9-9h24c6 0 9 3 9 9v92c0 6-3 9-9 9H89c-5 0-9-3-9-9Z" /></g><path d="M96 25h10M91 48h20M91 60h14" /></>,
  cube: <g className="d-turn"><path className="d-fill" d="M100 20 148 46v54l-48 28-48-28V46Z" /><path d="M52 46l48 27 48-27M100 73v55" /><circle cx="78" cy="88" r="4" /><circle cx="122" cy="88" r="4" /></g>,
  crew: <><path d="M100 122C96 96 62 92 56 58M100 122c0-30 2-50 0-82M100 122c4-26 38-30 44-64" /><g className="d-sway"><path className="d-fill" d="M56 22 72 42 56 66 40 42Z" /><path className="d-fill" d="M100 8l16 18-16 24-16-24Z" /><path className="d-fill" d="M144 22l16 20-16 24-16-24Z" /></g><circle cx="100" cy="126" r="5" /></>,
  voices: <><path className="d-fill" d="M34 50c0-16 11-26 28-26h16c17 0 28 9 28 25s-11 26-28 26H62l-18 14 3-18c-8-4-13-11-13-21Z" /><path className="d-fill" d="M166 94c0-14-10-23-25-23h-13c-15 0-25 9-25 23s10 23 25 23h13l17 12-3-16c7-4 11-10 11-19Z" /><path className="d-wave" d="M50 50q5-12 10 0t10 0 10 0 10 0" /><path className="d-wave" d="M118 94q5-11 9 0t9 0 9 0 9 0" /></>,
};
