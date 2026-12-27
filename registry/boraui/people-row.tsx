"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PersonMark } from "./person-mark";

export type RowPerson = {
  id: string;
  name: string;
  /** A photo. Without it or a logo, you get their initials. */
  src?: string;
  /** A logo instead of a face, for agents. */
  logo?: ReactNode;
  /** What they do now. It goes under the name. */
  note?: string;
  /** Puts a small light on them. */
  on?: boolean;
};

export type PeopleRowProps = {
  people: RowPerson[];
  /** How many you see before the rest fold into a number. */
  max?: number;
  /** Side of each one, in pixels. */
  size?: number;
  /** Turns each one into a button. */
  onPick?: (id: string) => void;
  defaultOpen?: boolean;
  label?: string;
  className?: string;
};

type Body = { x: number; y: number; s: number; o: number };

/** Faces that make room for your hand. The row parts under the cursor like tall grass, and one name follows you along it. */
export function PeopleRow({ people, max = 5, size = 48, onPick, defaultOpen = false, label = "People", className }: PeopleRowProps) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const [near, setNear] = useState(-1);
  const [last, setLast] = useState(0);
  const hand = useRef<number | undefined>(undefined);
  const wake = useRef<() => void>(() => {});
  const extra = Math.max(0, people.length - max);
  const shown = open || !extra ? people.length : max, full = (shown - (extra ? 0 : 1)) * size * 0.8 + size;
  // How far apart they stand. They close up when the place is narrow
  const gap = useRef(size * 0.8);

  useEffect(() => {
    const box = root.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const row = box.querySelector("ul")!, faces = [...row.children] as HTMLElement[], more = box.querySelector<HTMLElement>(".bora-people__more"), tag = box.querySelector<HTMLElement>(".bora-people__tag")!;
    const bodies: Body[] = faces.map((el) => (el as HTMLElement & { body?: Body }).body ??= { x: 0, y: 0, s: 0.6, o: 0 });
    const end = row as HTMLElement & { end?: number; tag?: number };
    let frame = 0, before = 0;
    const step_ = (now: number) => {
      const gone = Math.min(0.04, before ? (now - before) / 1000 : 0.016), soft = calm ? 1 : 1 - Math.exp(-gone * 11), quick = calm ? 1 : 1 - Math.exp(-gone * 17);
      before = now;
      const step = gap.current;
      let rest = 0;
      const at = calm ? undefined : hand.current;
      // Everyone steps aside from the hand, a little less the further they are
      const part = (i: number) => (at === undefined ? 0 : Math.tanh((i - at) * 1.5) * size * 0.34);
      const ease = (was: number, to: number, by: number) => { const next = was + (to - was) * by; rest = Math.max(rest, Math.abs(to - next)); return next; };
      bodies.forEach((body, i) => {
        const here = i < shown, d = at === undefined ? 9 : i - at, bump = here ? Math.exp(-d * d * 1.7) : 0;
        body.x = ease(body.x, Math.min(i, shown - (here ? 0 : 1)) * step + (here ? part(i) : 0), soft);
        body.y = ease(body.y, -bump * size * 0.13, quick);
        body.s = ease(body.s, here ? 1 + bump * 0.17 : 0.5, soft);
        body.o = ease(body.o, here ? 1 : 0, quick);
        faces[i].style.transform = `translate(${body.x.toFixed(2)}px, ${body.y.toFixed(2)}px) scale(${body.s.toFixed(3)})`;
        faces[i].style.opacity = body.o.toFixed(3);
        faces[i].style.zIndex = String(Math.round(bump * 100) || (here ? 1 : 0));
      });
      end.end = ease(end.end ?? (shown - 1) * step, shown * step + part(shown), soft);
      if (more) more.style.transform = `translateX(${end.end.toFixed(2)}px)`;
      const spot = at === undefined ? end.tag ?? 0 : Math.max(0, Math.min(shown - 1, Math.round(at)));
      if (at !== undefined) end.tag = end.tag === undefined ? bodies[spot].x : ease(end.tag, bodies[spot].x, soft);
      tag.style.transform = `translateX(${((end.tag ?? 0) + size / 2).toFixed(2)}px)`;
      frame = rest > 0.02 || at !== undefined ? requestAnimationFrame(step_) : 0;
    };
    wake.current = () => { if (!frame) { before = 0; frame = requestAnimationFrame(step_); } };
    const watch = new ResizeObserver(() => { gap.current = Math.min(size * 0.8, box.clientWidth >= full - 1 ? size * 0.8 : (box.clientWidth - size) / Math.max(1, shown - (extra ? 0 : 1))); wake.current(); });
    watch.observe(box);
    return () => { watch.disconnect(); cancelAnimationFrame(frame); frame = 0; };
  }, [people.length, shown, extra, size, full]);

  function reach(at: number | undefined) {
    hand.current = at;
    const next = at === undefined ? -1 : Math.round(at);
    const one = next >= 0 && next < shown ? next : -1;
    if (one !== near) { setNear(one); if (one >= 0) setLast(one); }
    wake.current();
  }
  const told = people[last];
  const face = (person: RowPerson) => (
    <>{person.src ? <img src={person.src} alt="" width={size} height={size} draggable={false} /> : person.logo ? <span>{person.logo}</span> : <PersonMark name={person.name} size={size} label={null} />}{person.on && <i />}</>
  );
  return (
    <>
      <style href="bora-people-row" precedence="default">
        {css}
      </style>
      <div ref={root} role="group" aria-label={label} className={className ? `bora-people ${className}` : "bora-people"} style={{ width: full, "--_size": `${size}px` } as CSSProperties}
        onPointerMove={(event) => { if (event.pointerType === "touch") return; const box = event.currentTarget.getBoundingClientRect(); reach((event.clientX - box.left - size / 2) / gap.current); }}
        onPointerLeave={() => reach(undefined)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) reach(undefined); }}>
        <ul>
          {people.map((person, i) => {
            const says = person.note ? `${person.name}, ${person.note}` : person.name;
            return (
              <li key={person.id} inert={i >= shown}>
                {onPick ? <button type="button" aria-label={says} onClick={() => onPick(person.id)} onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) reach(i); }}>{face(person)}</button> : <div role="img" aria-label={says}>{face(person)}</div>}
              </li>
            );
          })}
        </ul>
        {extra > 0 && (
          <button type="button" className="bora-people__more" aria-expanded={open} aria-label={open ? "Show fewer" : `Show ${extra} more`} onClick={() => setOpen(!open)} onFocus={() => reach(undefined)}>
            <span data-open={open || undefined} aria-hidden="true"><b>+{extra}</b><b><svg viewBox="0 0 16 16" width="16" height="16"><path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></b></span>
          </button>
        )}
        <p className="bora-people__tag" data-on={near >= 0 || undefined} aria-hidden="true"><span key={told?.id}><strong>{told?.name}</strong>{told?.note && <small>{told.note}</small>}</span></p>
      </div>
    </>
  );
}

const css = `
.bora-people {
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
:where(.dark, [data-theme="dark"]) .bora-people {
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
.bora-people { position: relative; max-width: 100%; transition: width 520ms var(--_ease); color: var(--_ink); font-size: 0.875rem; line-height: 1.35; }
.bora-people > ul { position: relative; height: var(--_size); margin: 0; padding: 0; list-style: none; }
.bora-people li { position: absolute; top: 0; left: 0; width: var(--_size); height: var(--_size); opacity: 0; transform-origin: 50% 70%; will-change: transform; }
.bora-people li > * { position: relative; display: block; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; border-radius: 50%; background: var(--_surface); box-shadow: 0 0 0 2.5px var(--_surface), 0 6px 14px -6px rgb(0 0 0 / 0.24); color: inherit; }
.bora-people li > button { cursor: pointer; }
.bora-people li :is(img, svg, span) { display: grid; place-items: center; }
.bora-people li > * > :is(img, span) { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; background: #fff; color: #18181b; }
.bora-people li i { position: absolute; bottom: 3%; left: 3%; width: 22%; height: 22%; border-radius: 50%; background: #3f9d6b; box-shadow: 0 0 0 2px var(--_surface); }
.bora-people .bora-people__more { position: absolute; top: 0; left: 0; z-index: 2; width: var(--_size); height: var(--_size); margin: 0; padding: 0; overflow: hidden; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--_ink) 7%, var(--_surface)); box-shadow: 0 0 0 2.5px var(--_surface); color: inherit; font: inherit; font-weight: 550; font-variant-numeric: tabular-nums; cursor: pointer; transition: background-color 200ms; }
.bora-people__more:hover { background: color-mix(in srgb, var(--_ink) 12%, var(--_surface)); }
.bora-people__more > span { display: block; height: 200%; transition: transform 460ms var(--_ease); }
.bora-people__more > span[data-open] { transform: translateY(-50%); }
.bora-people__more b { display: grid; place-items: center; height: 50%; font-weight: inherit; }
.bora-people__tag { position: absolute; bottom: calc(100% + var(--_size) * 0.27); left: 0; z-index: 3; width: 0; margin: 0; opacity: 0; pointer-events: none; transition: opacity 180ms; }
.bora-people__tag[data-on] { opacity: 1; }
.bora-people__tag > span { position: absolute; bottom: 0; left: 0; display: grid; justify-items: center; padding: 7px 14px; border-radius: 14px; background: var(--_primary); color: var(--_on-primary); white-space: nowrap; translate: -50% 0; animation: bora-people-in 300ms var(--_ease); }
.bora-people__tag strong { font-weight: 550; }
.bora-people__tag small { font-size: 0.78rem; opacity: 0.74; }
.bora-people :is(button):focus-visible { outline: 2px solid var(--_focus); outline-offset: 3px; }
@keyframes bora-people-in { from { opacity: 0.2; filter: blur(5px); scale: 0.94; } }
@media (prefers-reduced-motion: reduce) { .bora-people *, .bora-people > ul { transition: none; animation: none; } }
`;
