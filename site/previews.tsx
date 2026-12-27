"use client";

import { lazy, type ComponentType } from "react";
import home from "./examples/index.json";
import type { Examples } from "./examples/shared";
import "./examples/peeks.css";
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
  icons: () => import("./examples/icons").then((m) => m.icons),
  interactive: () => import("./examples/interactive").then((m) => m.interactive),
  kinetic: () => import("./examples/kinetic").then((m) => m.kinetic),
  mac: () => import("./examples/mac").then((m) => m.mac),
  memory: () => import("./examples/memory").then((m) => m.memory),
  motion: () => import("./examples/motion").then((m) => m.motion),
  office: () => import("./examples/office").then((m) => m.office),
  pages: () => import("./examples/pages").then((m) => m.pages),
  play: () => import("./examples/play").then((m) => m.play),
  scenes: () => import("./examples/scenes").then((m) => m.scenes),
  screens: () => import("./examples/screens").then((m) => m.screens),
  stories: () => import("./examples/stories").then((m) => m.stories),
  suite: () => import("./examples/suite").then((m) => m.suite),
  work: () => import("./examples/work").then((m) => m.work),
  workspace: () => import("./examples/workspace").then((m) => m.workspaceExamples),
} satisfies Record<string, () => Promise<Examples>>;

type Show = ComponentType<{ slug: string; wide?: boolean }>;
const each = (make: (load: () => Promise<Examples>) => () => Promise<{ default: Show }>) =>
  Object.fromEntries(Object.entries(groups).map(([name, load]) => [name, lazy(make(load))]));
const groupOf = (slug: string) => home[slug as keyof typeof home];

const first = each((load) => async () => {
  const [examples, { peeks }] = await Promise.all([load(), import("./examples/peeks")]);
  return { default: ({ slug }) => peeks[slug] ?? examples[slug][0][1] };
});
const every = each((load) => async () => {
  const examples = await load();
  return {
    default: ({ slug, wide }) => (
      <div className="states">
        {examples[slug].map(([label, node]) => (
          <figure key={label}>
            <figcaption>{label}</figcaption>
            <div className={wide ? "stage stage--wide" : "stage"}>{node}</div>
          </figure>
        ))}
      </div>
    ),
  };
});

export function Preview({ slug }: { slug: string }) {
  const Group = first[groupOf(slug)];
  return <Group slug={slug} />;
}
export function States(props: { slug: string; wide: boolean }) {
  const Group = every[groupOf(props.slug)];
  return <Group {...props} />;
}
