"use client";

import type { ComponentProps } from "react";
import { components } from "../content/components";
import { AgentMark } from "../registry/boraui/agent-mark";
import { AgentWatch } from "../registry/boraui/agent-watch";
import { AppLogo } from "../registry/boraui/app-logo";
import "./cover.css";

const step = (title: string, app: ComponentProps<typeof AppLogo>["app"], ms: number) => ({ title, ms, logo: <AppLogo app={app} size={18} label={null} /> });

/** The picture of a link to the site. */
export function Cover() {
  return (
    <div className="cover">
      <h1>Interfaces<br />for AI<br />agents</h1>
      <p>{components.length} React pieces.<br />Free and open source.</p>
      <div className="cover__agent"><AgentMark name="Publisher" size={330} look={[-0.5, 1]} label={null} /></div>
      <div className="cover__piece">
        <AgentWatch agent="Publisher" brand="claude" job="Release 3.2 of the web app" status="waiting" total={5} cost="$0.05" steps={[step("Read 38 changes", "github", 2300), step("Collected 14 issues", "linear", 1700), step("Wrote the notes", "notion", 5200)]} ask={{ command: "gh release create v3.2", onAllow() {}, onDeny() {} }} />
        <svg className="cover__hand" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2.500 19.500 13l-6.700 1.100-3.600 6.200Z" /></svg>
      </div>
      <b><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 14h30a9 9 0 0 1 0 18H18M8 32h34a9 9 0 0 1 0 18H8" /></svg>BoraUI</b>
    </div>
  );
}
