"use client";

import { agentExamples } from "./examples/agents";
import { IconPicker } from "./icon-picker";
import { app } from "./examples/app";
import { blocks } from "./examples/blocks";
import { breeze } from "./examples/breeze";
import { chat } from "./examples/chat";
import { crew } from "./examples/crew";
import { work } from "./examples/work";
import { workspaceExamples } from "./examples/workspace";
import { kinetic } from "./examples/kinetic";
import { memory } from "./examples/memory";
import { motion } from "./examples/motion";
import { pages } from "./examples/pages";
import { peeks } from "./examples/peeks";
import { stories } from "./examples/stories";
import { suite } from "./examples/suite";
import { scenes } from "./examples/scenes";
import { screens } from "./examples/screens";
import type { Examples } from "./examples/shared";

const all: Examples = { "agent-icon": [["Select a glyph", <IconPicker compact />]], ...workspaceExamples, ...kinetic, ...memory, ...chat, ...agentExamples, ...app, ...blocks, ...motion, ...breeze, ...work, ...crew, ...suite, ...stories, ...pages, ...screens, ...scenes };

export const Preview = ({ slug }: { slug: string }) => (peeks[slug] ?? all[slug][0][1]);

export const States = ({ slug, wide }: { slug: string; wide: boolean }) => (
  <div className="states">
    {all[slug].map(([label, node]) => (
      <figure key={label}>
        <figcaption>{label}</figcaption>
        <div className={wide ? "stage stage--wide" : "stage"}>{node}</div>
      </figure>
    ))}
  </div>
);
