"use client";

import Link from "next/link";
import { installCommand } from "../content/agent-prompt";
import { useState } from "react";
import type { ComponentDoc } from "../content/components";
import { detailPath, isWide } from "../content/sections";
import { AgentIcon } from "../registry/boraui/agent-icon";
import { CopyCommand } from "./copy-command";
import { Miniature } from "./miniature";
import { Preview } from "./previews";

export type GalleryItem = Pick<ComponentDoc, "name" | "slug" | "kind" | "description">;

type Props = {
  item: GalleryItem;
  heading?: "h2" | "h3";
  compact?: boolean;
  saved?: boolean;
  onSave?: () => void;
};

export function Tile({ item, heading: Heading = "h2", compact, saved, onSave }: Props) {
  const [take, replay] = useState(0);
  const animated = item.kind === "motion" || item.kind === "interactive" || item.kind === "glances" || item.kind === "illustrations" || item.kind === "backgrounds";
  return (
    <article className="tile">
      {compact ? <Miniature item={item} /> : (
        <div className={isWide(item.kind) ? "stage stage--wide" : "stage"}><Preview key={take} slug={item.slug} /></div>
      )}
      <div className="tile-title">
        <Heading><Link href={detailPath(item)} prefetch={false}>{item.name}</Link></Heading>
        {!compact && animated && (
          <button className="tile-action" aria-label={`Replay ${item.name}`} title="Replay" onClick={() => replay(take + 1)}>
            <AgentIcon name="replay" size={19} />
          </button>
        )}
        {onSave && (
          <button className="tile-action" aria-pressed={saved} aria-label={`Save ${item.name}`} title={saved ? "Remove from saved" : "Save"} onClick={onSave}>
            <AgentIcon name="checkpoint" size={19} />
          </button>
        )}
        <CopyCommand compact label={`Copy install command for ${item.name}`} command={installCommand(item.slug)} />
      </div>
      <p title={item.description}>{item.description}</p>
    </article>
  );
}
