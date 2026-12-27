import calendar from "./contributions.json" with { type: "json" };

/** Everything here is public on Marco's LinkedIn, GitHub or portfolio. */
export const creator = {
  name: "Marco Soto Maceda",
  photo: "/creator/marco.jpg",
  email: "marco.soto.m@utec.edu.pe",
  github: "https://github.com/marcosotomac",
  linkedin: "https://www.linkedin.com/in/marco-soto-maceda-249a802aa/",
  x: "https://x.com/Marco874094",
  portfolio: "https://marcosotomac-dev.vercel.app",
  cv: "https://marcosotomac-dev.vercel.app/marco-soto-cv.pdf",
};

export type Calendar = { from: string; counts: number[]; repos: number; languages: [name: string, count: number][]; commits: { repo: string; language: string; sha: string; message: string; date: string; url: string }[] };
/** GitHub leaves a fresh copy here every six hours. The one in the build is what people see until it arrives. */
export const liveCalendar = "https://raw.githubusercontent.com/marcosotomac/boraui/data/contributions.json";

export function readYear({ from, counts, repos, languages, commits }: Calendar) {
  const start = Date.parse(`${from}T00:00:00Z`);
  const counted = languages.reduce((sum, [, count]) => sum + count, 0);
  const rest = languages.slice(4).reduce((sum, [, count]) => sum + count, 0);
  return {
    contributions: counts.map((count, i) => ({ date: new Date(start + i * 86_400_000).toISOString().slice(0, 10), count })),
    total: counts.reduce((sum, count) => sum + count, 0),
    active: counts.filter(Boolean).length,
    streak: counts.reduce(([best, now], count) => { const next = count ? now + 1 : 0; return [Math.max(best, next), next]; }, [0, 0])[0],
    repos,
    commits,
    /** Main language of each public repository, as a share of 100. */
    made: [...languages.slice(0, 4), ["Others", rest] as const].map(([name, count]) => ({ name, share: Math.round((count / counted) * 100) })),
  };
}
export const saved = calendar as unknown as Calendar;
export const { contributions, total, active } = readYear(saved);

const repo = (name: string) => `${creator.github}/${name}`;
export const projects = [
  { id: "memory", name: "agent-mem", text: "A memory for coding agents that stays on your machine.", made: ["rust", "sqlite"], href: repo("agent-mem") },
  { id: "mixer", name: "Mezcla", text: "A volume for every app and every browser tab, in the Mac menu bar.", made: ["swift", "apple"], href: repo("sound-dock") },
  { id: "phones", name: "Vista Móvil", text: "Your site on 36 devices at once, and a studio to record it.", made: ["javascript", "chrome"], href: repo("vista-movil") },
  { id: "cube", name: "Unity AI", text: "An agent looks at your Unity project, changes it and checks the result.", made: ["csharp", "unity"], href: repo("unity-ai") },
  { id: "crew", name: "Pi Orchestrator", text: "Codex, Claude Code and Antigravity at work, with somebody watching.", made: ["typescript"], href: repo("pi-orchestrator") },
  { id: "voices", name: "VoiceBridge", text: "Video calls where each person speaks their own language.", made: ["react", "webrtc"], href: repo("voice-bridge") },
] as const;

export const path = [
  { when: "2026 to today", what: "AI Software Engineer", where: "Titanius Consulting", mark: "titanius" },
  { when: "2026", what: "Software Developer", where: "Meditech Solutions", mark: "meditech" },
  { when: "2026", what: "Teaching Assistant, Human-Computer Interaction", where: "UTEC", mark: "utec" },
  { when: "2025 to 2026", what: "Data Analyst", where: "IISE UTEC", mark: "iise" },
] as const;
export const studies = [
  { when: "2024 to 2028", what: "Information Systems", where: "UTEC, Lima", mark: "utec" },
  { when: "2026", what: "Data Science and Machine Learning, GCI Program", where: "The University of Tokyo, Matsuo-Iwasawa Lab", mark: "tokyo" },
  { when: "2026", what: "Forward Program", where: "McKinsey & Company", mark: "mckinsey" },
  { when: "2025", what: "Second place, cloud computing hackathon", where: "AlertaUTEC, live emergency alerts", mark: "aws" },
] as const;
