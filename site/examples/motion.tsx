"use client";

import { useState } from "react";
import { Button } from "../../registry/boraui/button";
import { Illustration } from "../../registry/boraui/illustration";
import { IllustrationApproval } from "../../registry/boraui/illustration-approval";
import { IllustrationHandoff } from "../../registry/boraui/illustration-handoff";
import { IllustrationSearch } from "../../registry/boraui/illustration-search";
import { RollingNumber } from "../../registry/boraui/rolling-number";
import { ShimmerText } from "../../registry/boraui/shimmer-text";
import { SmoothHeight } from "../../registry/boraui/smooth-height";
import { TextReveal } from "../../registry/boraui/text-reveal";
import { TextSwap } from "../../registry/boraui/text-swap";
import type { Examples } from "./shared";

function Numbers() {
  const amounts = [1284.5, 1391.2, 986.75, 2040];
  const [index, setIndex] = useState(0);
  return (
    <div className="center">
      <span className="big"><RollingNumber value={amounts[index]} format={{ style: "currency", currency: "USD" }} /></span>
      <Button variant="secondary" size="sm" onClick={() => setIndex((index + 1) % amounts.length)}>Change it</Button>
    </div>
  );
}

function Swap() {
  const labels = ["Save", "Saving…", "Saved to Drafts"];
  const [index, setIndex] = useState(0);
  return <Button size="lg" onClick={() => setIndex((index + 1) % labels.length)}><TextSwap>{labels[index]}</TextSwap></Button>;
}

function Height() {
  const [open, setOpen] = useState(false);
  return (
    <div className="panel">
      <SmoothHeight>
        <p>Order 10482 leaves tomorrow.</p>
        {open && <p className="soft-text">It ships from Lisbon at 9:00 and takes two days. Someone has to be home to sign for it.</p>}
        <div style={{ marginTop: 12 }}><Button size="sm" variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Less" : "More"}</Button></div>
      </SmoothHeight>
    </div>
  );
}

function Reveal() {
  const [run, setRun] = useState(0);
  return (
    <div className="center">
      <span className="big"><TextReveal key={run}>Good work feels calm</TextReveal></span>
      <Button variant="secondary" size="sm" onClick={() => setRun(run + 1)}>Play again</Button>
    </div>
  );
}

export const motion: Examples = {
  "shimmer-text": [["Working", <ShimmerText>Reading 12 files</ShimmerText>], ["Done", <ShimmerText active={false}>Read 12 files</ShimmerText>]],
  "rolling-number": [["Change the amount", <Numbers />]],
  "text-swap": [["Press it", <Swap />]],
  "smooth-height": [["Open and close", <Height />]],
  "text-reveal": [["A headline", <Reveal />]],
  "illustration-approval": [["Hover to play again", <IllustrationApproval />]],
  "illustration-handoff": [["Hover to play again", <IllustrationHandoff />]],
  "illustration-search": [["Hover to play again", <IllustrationSearch />]],
  illustration: [["Your own scene", <Illustration label="A card with a chart"><rect className="card" x="80" y="34" width="160" height="132" rx="20" /><rect className="bar" x="100" y="54" width="70" height="8" rx="4" /><rect className="tint" x="100" y="112" width="24" height="34" rx="7" /><rect className="tint" x="132" y="96" width="24" height="50" rx="7" /><rect className="accent" x="164" y="78" width="24" height="68" rx="7" /><rect className="tint" x="196" y="104" width="24" height="42" rx="7" /></Illustration>]],
};
