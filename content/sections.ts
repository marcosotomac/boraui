import type { ComponentDoc, Kind } from "./components.ts";

export const sections = {
  components: { title: "Components", description: "Give people a way to follow a run, steer an agent and review its work.", kinds: ["agents", "chat", "app"] },
  blocks: { title: "Blocks", description: "Drop a working conversation, review queue or run inspector into your app.", kinds: ["blocks"] },
  navigation: { title: "Navigation", description: "The bars and sidebars people already know by heart, made again with one good gesture each. Open them, fold them, use only the keyboard.", kinds: ["navbars", "sidebars"] },
  screens: { title: "Screens", description: "Whole pages for working with agents, from the first prompt to the permissions they need.", kinds: ["screens"] },
  charts: { title: "Charts", description: "Numbers that move like water. Change the data and watch it find its new shape.", kinds: ["charts"] },
  glances: { title: "Glances", description: "One number you can read from across the room, and a small living picture of why. Run a finger over any of them.", kinds: ["glances"] },
  pages: { title: "Pages", description: "Standalone pages to introduce an agent, start a conversation or find your way back.", kinds: ["pages"] },
  illustrations: { title: "Illustrations", description: "Animated scenes that show how agents find evidence, hand off work and wait for a decision.", kinds: ["illustrations"] },
  backgrounds: { title: "Backgrounds", description: "Living pixel scenes for the first screen of a page. Each one leaves its sky free for your headline.", kinds: ["backgrounds"] },
  motion: { title: "Motion", description: "Keep changes easy to follow as tokens arrive, numbers update and details unfold.", kinds: ["motion"] },
  interactive: { title: "Interactive", description: "Pieces that come alive under your cursor. Pull them, throw them, light them up.", kinds: ["interactive"] },
  sounds: { title: "Sounds", description: "Small sounds for what happens on screen, made in the browser. No files to load.", kinds: [] },
  icons: { title: "Icons", description: "Original SVGs for the steps of an agent run. Pick a symbol to copy its React markup.", kinds: [] },
} as const satisfies Record<string, { title: string; description: string; kinds: readonly Kind[] }>;

export type Section = keyof typeof sections;
export const sectionNames = Object.keys(sections) as Section[];
export const catalogSections = sectionNames.filter((s) => sections[s].kinds.length);
export function sectionOf(kind: Kind) {
  return catalogSections.find((s) => sections[s].kinds.some((k) => k === kind))!;
}
export function detailPath(doc: Pick<ComponentDoc, "kind" | "slug">) {
  return `/${sectionOf(doc.kind)}/${doc.slug}`;
}

export function isWide(kind: Kind) {
  return kind === "blocks" || kind === "charts" || kind === "screens" || kind === "pages" || kind === "navbars" || kind === "sidebars";
}
