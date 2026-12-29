import type { Metadata } from "next";
import { creator, path as jobs, studies } from "../content/creator";
import { components, REPO, type ComponentDoc, type Kind } from "../content/components";
import { detailPath, sectionOf, sections, type Section } from "../content/sections";

export const SITE = "https://boraui.pages.dev";
const url = (path: string) => (path === "/" ? SITE : SITE + path);

/** What people type when they look for each kind of piece. */
const nouns: Record<Kind, string> = {
  chat: "React component for AI chat",
  agents: "React component for AI agents",
  app: "React component",
  blocks: "React block for AI agents",
  screens: "React screen for AI apps",
  pages: "React page template",
  charts: "animated React chart",
  glances: "live React widget",
  motion: "React animation",
  interactive: "interactive React component",
  illustrations: "animated React illustration",
  backgrounds: "pixel art background for React",
  navbars: "React navbar",
  sidebars: "React sidebar",
};
const headings: Record<Section, string> = {
  components: "React components for AI agents",
  blocks: "React blocks for AI agent interfaces",
  screens: "React screens for AI apps",
  charts: "Animated React charts",
  glances: "Live React widgets that read at a glance",
  pages: "React page templates for AI products",
  illustrations: "Animated React illustrations for AI agents",
  backgrounds: "Animated pixel art backgrounds for landing pages",
  navigation: "React navbars and sidebars with keyboard support",
  motion: "React animations for AI interfaces",
  interactive: "Interactive React components that follow the cursor",
  sounds: "Free UI sounds for React, without audio files",
  icons: "Free SVG icons for AI agents",
};

/** The home has a cover of its own, taken by scripts/cover.ts. */
export const picture = (card: string) => (card === "boraui" ? "/cover.jpg" : `/og/${card}.png`);

type Page = { title: string; description: string; path: string; card: string };

/** Everything a search engine and a shared link need to know about a page. */
export function meta({ title, description, path, card }: Page): Metadata {
  const image = { url: picture(card), width: 1200, height: 630, alt: title };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: "BoraUI", locale: "en_US", url: path, title, description, images: [image] },
    twitter: { card: "summary_large_image", creator: "@Marco874094", title, description, images: [image] },
  };
}

export const sectionMeta = (section: Section) =>
  meta({ title: headings[section], description: `${sections[section].description} Free and open source.`, path: `/${section}`, card: `section-${section}` });

export const pieceMeta = (doc: ComponentDoc) =>
  meta({ title: `${doc.name}, ${nouns[doc.kind]}`, description: `${doc.description} Free and open source, installs with shadcn.`, path: detailPath(doc), card: doc.slug });

/** The pictures of shared links, by file name. */
export const cards: Record<string, { title: string; text: string; piece?: string }> = {
  agents: { title: "Coding agents", text: "Your coding agent already knows how to use it", piece: "composer" },
  ...Object.fromEntries((Object.keys(sections) as Section[]).map((section) => [`section-${section}`, {
    title: sections[section].title,
    text: sections[section].description,
    piece: { components: "decision-deck", blocks: "agent-crew", screens: "mission-screen", pages: "sign-in-page", charts: "sankey-chart", glances: "water-fill", illustrations: "illustration-garden", backgrounds: "pixel-peaks", navigation: "quiet-nav", motion: "token-flow", interactive: "sail-card", sounds: "ui-sound", icons: "agent-icon" }[section],
  }])),
  ...Object.fromEntries(components.map((doc) => [doc.slug, { title: doc.name, text: doc.description, piece: doc.slug }])),
};

const person = {
  "@type": "Person",
  "@id": `${SITE}/creator#person`,
  name: creator.name,
  url: `${SITE}/creator`,
  image: SITE + creator.photo,
  jobTitle: jobs[0].what,
  worksFor: { "@type": "Organization", name: jobs[0].where },
  affiliation: { "@type": "CollegeOrUniversity", name: "UTEC, Universidad de Ingeniería y Tecnología" },
  address: { "@type": "PostalAddress", addressLocality: "Lima", addressCountry: "PE" },
  knowsAbout: ["AI agents", "LangGraph", "React", "Human-computer interaction", studies[0].what],
  sameAs: [creator.github, creator.linkedin, creator.x, creator.portfolio],
};
const site = { "@type": "WebSite", "@id": `${SITE}/#site`, name: "BoraUI", alternateName: "Bora UI", url: SITE, inLanguage: "en", publisher: { "@id": person["@id"] } };
const code = { programmingLanguage: "TypeScript", runtimePlatform: "React 19", license: "https://opensource.org/license/mit", isAccessibleForFree: true, author: person };
const crumbs = (...trail: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["BoraUI", "/"] as const, ...trail].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: url(path) })),
});

export const homeData = [
  site,
  { "@type": "SoftwareSourceCode", "@id": `${SITE}/#library`, name: "BoraUI", description: "Open-source React components for AI agents and the apps around them.", url: SITE, image: SITE + picture("boraui"), codeRepository: `https://github.com/${REPO}`, ...code },
];
export const creatorData = [{ "@type": "ProfilePage", url: `${SITE}/creator`, name: creator.name, isPartOf: { "@id": site["@id"] }, mainEntity: person }, crumbs([creator.name, "/creator"])];
export const sectionData = (section: Section) => {
  const { title, description, kinds } = sections[section];
  const items = components.filter(({ kind }) => (kinds as readonly Kind[]).includes(kind));
  return [
    {
      "@type": "CollectionPage", name: headings[section], description, url: url(`/${section}`), isPartOf: { "@id": site["@id"] },
      ...(items.length && { mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((doc, i) => ({ "@type": "ListItem", position: i + 1, name: doc.name, url: url(detailPath(doc)) })) } }),
    },
    crumbs([title, `/${section}`]),
  ];
};
export const pieceData = (doc: ComponentDoc) => [
  { "@type": "SoftwareSourceCode", name: doc.name, description: doc.description, url: url(detailPath(doc)), image: `${SITE}/og/${doc.slug}.png`, codeRepository: `https://github.com/${REPO}/blob/main/registry/boraui/${doc.slug}.tsx`, isPartOf: { "@id": `${SITE}/#library` }, ...code },
  crumbs([sections[sectionOf(doc.kind)].title, `/${sectionOf(doc.kind)}`], [doc.name, detailPath(doc)]),
];

export function StructuredData({ graph }: { graph: object[] }) {
  const text = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: text }} />;
}

/** Every address worth finding. */
export const addresses = [
  { path: "/", card: "boraui" },
  { path: "/creator", card: "creator" },
  { path: "/agents", card: "agents" },
  ...(Object.keys(sections) as Section[]).map((section) => ({ path: `/${section}`, card: `section-${section}` })),
  ...components.map((doc) => ({ path: detailPath(doc), card: doc.slug })),
];
