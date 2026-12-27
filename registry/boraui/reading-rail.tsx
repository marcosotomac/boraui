"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type ReadingRailProps = {
  /** The id of each heading in the page, in order. */
  sections: { id: string; label: string }[];
  /** The element that scrolls, when it isn't the window. */
  within?: RefObject<HTMLElement | null>;
  label?: string;
  className?: string;
};

/** The contents of a long text as a margin of lines. Each one is as long as its part, and fills as you read. */
export function ReadingRail({ sections, within, label = "On this page", className }: ReadingRailProps) {
  const root = useRef<HTMLElement>(null);
  /** The part someone asked for stays marked until they scroll by themselves. */
  const asked = useRef<number | null>(null);
  const [now, setNow] = useState(0);
  const [lengths, setLengths] = useState<number[]>([]);
  const ids = sections.map((section) => section.id).join("|");

  useEffect(() => {
    const box = root.current;
    if (!box) return;
    const scroller = within?.current ?? null;
    const from: HTMLElement | Window = scroller ?? window;
    const heads = ids.split("|").map((id) => document.getElementById(id));
    const lines = [...box.querySelectorAll<HTMLElement>("a")];
    let starts: number[] = [], end = 1, request = 0;
    const scrolled = () => scroller?.scrollTop ?? window.scrollY;
    const height = () => scroller?.clientHeight ?? window.innerHeight;

    function measure() {
      const top = scroller ? scroller.getBoundingClientRect().top : 0;
      const zoom = scroller ? scroller.getBoundingClientRect().height / scroller.offsetHeight || 1 : 1;
      starts = heads.map((head) => (head ? (head.getBoundingClientRect().top - top) / zoom + scrolled() : 0));
      end = scroller?.scrollHeight ?? document.documentElement.scrollHeight;
      const parts = starts.map((start, i) => (starts[i + 1] ?? end) - start), most = Math.max(1, ...parts);
      setLengths(parts.map((part) => Math.max(0.24, part / most)));
      read();
    }
    function read() {
      request = 0;
      const span = Math.max(1, end - height()), way = Math.min(1, Math.max(0, scrolled() / span));
      // The eye goes down the page as it ends, so the last parts can also be reached
      const eye = scrolled() + height() * (0.18 + 0.82 * way ** 3);
      let current = 0;
      starts.forEach((start, i) => {
        const part = Math.min(1, Math.max(0, (eye - start) / Math.max(1, (starts[i + 1] ?? end) - start)));
        lines[i]?.style.setProperty("--read", part.toFixed(3));
        if (eye >= start) current = i;
      });
      setNow(asked.current ?? current);
    }
    const free = () => { asked.current = null; };
    const scroll = () => { request ||= requestAnimationFrame(read); };
    const size = new ResizeObserver(measure);
    size.observe(scroller?.firstElementChild ?? document.body);
    from.addEventListener("scroll", scroll, { passive: true });
    for (const type of ["wheel", "touchmove", "keydown"]) from.addEventListener(type, free, { passive: true });
    return () => { cancelAnimationFrame(request); size.disconnect(); from.removeEventListener("scroll", scroll); for (const type of ["wheel", "touchmove", "keydown"]) from.removeEventListener(type, free); };
  }, [ids, within]);

  function go(id: string, index: number) {
    const head = document.getElementById(id), scroller = within?.current;
    if (!head) return;
    asked.current = index;
    setNow(index);
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (scroller) {
      const area = scroller.getBoundingClientRect(), zoom = area.height / scroller.offsetHeight || 1;
      scroller.scrollTo({ top: scroller.scrollTop + (head.getBoundingClientRect().top - area.top) / zoom - 28, behavior });
    } else {
      window.scrollTo({ top: head.getBoundingClientRect().top + window.scrollY - 28, behavior });
      history.replaceState(history.state, "", `#${id}`);
    }
    head.tabIndex = -1;
    head.focus({ preventScroll: true });
  }
  function bend(event: { clientY: number }) {
    for (const line of root.current!.querySelectorAll("a")) {
      const area = line.getBoundingClientRect();
      line.style.setProperty("--near", Math.exp(-(((event.clientY - area.top - area.height / 2) / 34) ** 2)).toFixed(3));
    }
  }

  return (
    <>
      <style href="bora-reading-rail" precedence="default">
        {css}
      </style>
      <nav ref={root} className={className ? `bora-contents ${className}` : "bora-contents"} aria-label={label} onPointerMove={bend} onPointerLeave={() => root.current?.querySelectorAll("a").forEach((line) => line.style.setProperty("--near", "0"))}>
        <ol>
          {sections.map((section, i) => (
            <li key={section.id}>
              <a href={`#${section.id}`} aria-current={i === now ? "location" : undefined} style={{ "--long": lengths[i] ?? 0.5 } as CSSProperties} onClick={(event) => { if (event.metaKey || event.ctrlKey) return; event.preventDefault(); go(section.id, i); }}>
                <i aria-hidden="true" /><span>{section.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

const css = `
.bora-contents {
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
:where(.dark, [data-theme="dark"]) .bora-contents {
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
.bora-contents { width: max-content; max-width: 100%; font-size: 14px; line-height: 1.3; }
.bora-contents ol { margin: 0; padding: 0; list-style: none; }
.bora-contents a { --near: 0; --read: 0; display: flex; align-items: center; min-height: 26px; color: var(--_muted); text-decoration: none; transition: color 320ms; }
.bora-contents i { position: relative; flex: none; width: calc(46px * var(--long) + 16px * var(--near)); height: 3px; overflow: hidden; border-radius: 3px; background: color-mix(in srgb, var(--_ink) 22%, transparent); transition: width 420ms var(--_ease); }
.bora-contents i::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: #c4822a; transform: translateX(calc(-100% + 100% * var(--read))); }
.dark .bora-contents i::after { background: #e2a043; }
.bora-contents span { margin-inline-start: 13px; opacity: 0; transform: translateX(-9px); transition: opacity 320ms, transform 560ms var(--_ease); }
.bora-contents a[aria-current] span { opacity: 1; transform: none; color: var(--_ink); font-weight: 500; }
.bora-contents:is(:hover, :focus-within) span { opacity: 1; transform: none; }
.bora-contents li:nth-child(2n) span { transition-delay: 30ms; }
.bora-contents li:nth-child(3n) span { transition-delay: 55ms; }
.bora-contents a:hover { color: var(--_ink); }
.bora-contents a:focus-visible { outline: 2px solid var(--_focus); outline-offset: 3px; border-radius: 6px; }
@media (hover: none) { .bora-contents a { min-height: 38px; } .bora-contents span { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .bora-contents * { transition: none !important; } }
`;
