"use client";

import { useEffect, useRef, useState } from "react";

export type TokenStreamProps = {
  /** Text emitted so far. New characters fade in without disturbing earlier text. */
  text: string;
  /** Shows a calm trailing wind bar while more tokens are arriving. */
  streaming?: boolean;
  className?: string;
};

/** Softly settles newly streamed text chunks without flickering already-visible words. */
export function TokenStream({ text, streaming = false, className }: TokenStreamProps) {
  const prevRef = useRef(text);
  const [chunks, setChunks] = useState<{ settled: string; incoming: { id: number; text: string }[] }>(() => ({
    settled: text,
    incoming: [],
  }));
  const counter = useRef(0);

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = text;
    if (text === prev) return;
    if (text.startsWith(prev) && text.length > prev.length) {
      const delta = text.slice(prev.length);
      const id = ++counter.current;
      setChunks((current) => {
        const nextIncoming = [...current.incoming, { id, text: delta }];
        // Fold older incoming chunks into settled text so the DOM stays small on long streams
        if (nextIncoming.length > 18) {
          const fold = nextIncoming.slice(0, nextIncoming.length - 12);
          return {
            settled: current.settled + fold.map((c) => c.text).join(""),
            incoming: nextIncoming.slice(nextIncoming.length - 12),
          };
        }
        return { ...current, incoming: nextIncoming };
      });
    } else {
      setChunks({ settled: text, incoming: [] });
    }
  }, [text]);

  return (
    <>
      <style href="bora-token-stream" precedence="default">
        {css}
      </style>
      <span className={className ? `bora-stream ${className}` : "bora-stream"} data-streaming={streaming || undefined}>
        {chunks.settled}
        {chunks.incoming.map((chunk) => (
          <span key={chunk.id} className="bora-stream__chunk">
            {chunk.text}
          </span>
        ))}
        {streaming && <span className="bora-stream__cursor" aria-hidden="true" />}
      </span>
    </>
  );
}

const css = `
.bora-stream {
  /* bora tokens: set the --bora-* variables once to theme every component */
  --_ink: var(--bora-ink, #18181b);
  --_muted: var(--bora-muted, #68686f);
  --_surface: var(--bora-surface, #ffffff);
  --_subtle: var(--bora-subtle, rgb(24 24 27 / 0.05));
  --_edge: var(--bora-edge, rgb(0 0 0 / 0.07));
  --_line: var(--bora-line, #8c8c94);
  --_primary: var(--bora-primary, #18181b);
  --_on-primary: var(--bora-on-primary, #fafafa);
  --_focus: var(--bora-focus, #0e7490);
  --_danger: var(--bora-danger, #b42318);
  --_success: var(--bora-success, #18794e);
  --_warning: var(--bora-warning, #8a5a00);
  --_info: var(--bora-info, #1d5fae);
  --_chart: var(--bora-chart, #257de0);
  --_radius: var(--bora-radius, 10px);
  --_radius-card: var(--bora-radius-card, 18px);
  --_ease: cubic-bezier(0.22, 1, 0.36, 1);
  --_shadow: 0 0 0 1px var(--_edge), 0 1px 2px rgb(0 0 0 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.1);
  --_shadow-float: 0 0 0 1px var(--_edge), 0 4px 12px -2px rgb(0 0 0 / 0.06), 0 24px 48px -12px rgb(0 0 0 / 0.18);
}
:where(.dark, [data-theme="dark"]) .bora-stream {
  --_ink: var(--bora-ink, #f1f1f3);
  --_muted: var(--bora-muted, #a0a0a8);
  --_surface: var(--bora-surface, #1b1b1e);
  --_subtle: var(--bora-subtle, rgb(255 255 255 / 0.07));
  --_edge: var(--bora-edge, rgb(255 255 255 / 0.08));
  --_line: var(--bora-line, #74747d);
  --_primary: var(--bora-primary, #f1f1f3);
  --_on-primary: var(--bora-on-primary, #18181b);
  --_focus: var(--bora-focus, #22b8d6);
  --_danger: var(--bora-danger, #ff9385);
  --_success: var(--bora-success, #5fcf9a);
  --_warning: var(--bora-warning, #e8b44a);
  --_info: var(--bora-info, #7db8f7);
  --_chart: var(--bora-chart, #338ced);
  --_shadow: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.5);
  --_shadow-float: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.04), 0 24px 48px -12px rgb(0 0 0 / 0.7);
}
.bora-stream { color: var(--_ink); white-space: pre-wrap; overflow-wrap: anywhere; }
.bora-stream__chunk { display: inline; animation: bora-stream-in 300ms var(--_ease) both; }
.bora-stream__cursor { display: inline-block; width: 2px; height: 1em; margin-inline-start: 2px; vertical-align: -0.14em; border-radius: 99px; background: var(--_chart); animation: bora-stream-breathe 1.2s var(--_ease) infinite; }
@keyframes bora-stream-in { from { opacity: 0; filter: blur(2.5px); } to { opacity: 1; filter: none; } }
@keyframes bora-stream-breathe { 0%, 100% { opacity: 0.9; transform: scaleY(1); } 50% { opacity: 0.2; transform: scaleY(0.84); } }
@media (prefers-reduced-motion: reduce) {
  .bora-stream__chunk { animation: none; }
  .bora-stream__cursor { animation: none; opacity: 0.65; }
}
`;
