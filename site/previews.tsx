"use client";

import { lazy, useRef, type ComponentType, type ReactNode } from "react";
import home from "./examples/index.json";
import type { Examples } from "./examples/shared";
import { ShareShot } from "./share-shot";
import "./examples/peeks.css";
import "./examples/desks.css";
import "./examples/screens.css";

/** Each group of examples arrives on its own, when a page shows one of its pieces. */
const groups = {
  agents: () => import("./examples/agents").then((m) => m.agentExamples),
  app: () => import("./examples/app").then((m) => m.app),
  blocks: () => import("./examples/blocks").then((m) => m.blocks),
  breeze: () => import("./examples/breeze").then((m) => m.breeze),
  charts: () => import("./examples/charts").then((m) => m.charts),
  chat: () => import("./examples/chat").then((m) => m.chat),
  crew: () => import("./examples/crew").then((m) => m.crew),
  fronts: () => import("./examples/fronts").then((m) => m.fronts),
  glances: () => import("./examples/glances").then((m) => m.glances),
  icons: () => import("./examples/icons").then((m) => m.icons),
  interactive: () => import("./examples/interactive").then((m) => m.interactive),
  kinetic: () => import("./examples/kinetic").then((m) => m.kinetic),
  mac: () => import("./examples/mac").then((m) => m.mac),
  skip: () => import("./examples/skip").then((m) => m.skip),
  table: () => import("./examples/table").then((m) => m.table),
  objects: () => import("./examples/objects").then((m) => m.objects),
  memory: () => import("./examples/memory").then((m) => m.memory),
  motion: () => import("./examples/motion").then((m) => m.motion),
  office: () => import("./examples/office").then((m) => m.office),
  pages: () => import("./examples/pages").then((m) => m.pages),
  navs: () => import("./examples/navs").then((m) => m.navs),
  sides: () => import("./examples/sides").then((m) => m.sides),
  papers: () => import("./examples/papers").then((m) => m.papers),
  pixels: () => import("./examples/pixels").then((m) => m.pixels),
  play: () => import("./examples/play").then((m) => m.play),
  scenes: () => import("./examples/scenes").then((m) => m.scenes),
  desks: () => import("./examples/desks").then((m) => m.desks),
  screens: () => import("./examples/screens").then((m) => m.screens),
  stories: () => import("./examples/stories").then((m) => m.stories),
  suite: () => import("./examples/suite").then((m) => m.suite),
  work: () => import("./examples/work").then((m) => m.work),
  workspace: () => import("./examples/workspace").then((m) => m.workspaceExamples),
} satisfies Record<string, () => Promise<Examples>>;

type Show = ComponentType<{ slug: string; name?: string; wide?: boolean }>;
const each = (make: (load: () => Promise<Examples>) => () => Promise<{ default: Show }>) =>
  Object.fromEntries(Object.entries(groups).map(([name, load]) => [name, lazy(make(load))]));
const groupOf = (slug: string) => home[slug as keyof typeof home];

const first = each((load) => async () => {
  const [examples, { peeks }] = await Promise.all([load(), import("./examples/peeks")]);
  return { default: ({ slug }) => peeks[slug] ?? examples[slug][0][1] };
});
function State({ slug, name, wide, label, node }: { slug: string; name?: string; wide?: boolean; label: string; node: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  return (
    <figure>
      <figcaption>{label}<ShareShot slug={slug} name={name ?? slug} of={() => stage.current} /></figcaption>
      <div ref={stage} className={wide ? "stage stage--wide" : "stage"}>{node}</div>
    </figure>
  );
}
const every = each((load) => async () => {
  const examples = await load();
  return {
    default: ({ slug, name, wide }) => (
      <div className="states">
        {examples[slug].map(([label, node]) => <State key={label} {...{ slug, name, wide, label, node }} />)}
      </div>
    ),
  };
});

export function Preview({ slug }: { slug: string }) {
  const Group = first[groupOf(slug)];
  return <Group slug={slug} />;
}
export function States(props: { slug: string; name: string; wide: boolean }) {
  const Group = every[groupOf(props.slug)];
  return <Group {...props} />;
}
