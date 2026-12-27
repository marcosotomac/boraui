"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as Press, type ReactNode } from "react";
import { feel } from "./touch-feel";
import { playSound } from "./ui-sound";

export type TableCard = {
  id: string;
  /** What it says out loud: "Claude, planner". */
  label: string;
  /** What is printed on it. It fills the card. */
  face: ReactNode;
};

export type CardTableProps = {
  cards: TableCard[];
  /** How many come to your hand at the start. */
  deal?: number;
  /** The most you can hold. */
  hold?: number;
  /** Called when a card lands on the pile. */
  onPlay?: (id: string) => void;
  /** What is printed on the back of all of them. */
  back?: ReactNode;
  /** The cloth of the table. */
  cloth?: string;
  height?: number;
  sound?: boolean;
  label?: string;
  className?: string;
};

type Zone = "deck" | "hand" | "pile";
type Place = { id: string; zone: Zone; wait: number; tilt: number };
const W = 104, H = 148;
const lean = (id: string, i: number) => { let seed = 11 + i; for (const letter of id) seed = (seed * 33 + letter.charCodeAt(0)) >>> 0; return (seed % 23) - 11; };

/** Cards on a cloth. They fly from the deck, turn over in the air and fan out in your hand; throw one on the pile to play it. */
export function CardTable({ cards, deal = 5, hold = 9, onPlay, back, cloth = "#2b332e", height = 440, sound = true, label = "Card table", className }: CardTableProps) {
  const root = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(720);
  const [places, setPlaces] = useState<Place[]>(() => cards.map((card, i) => ({ id: card.id, zone: "deck", wait: 0, tilt: lean(card.id, i) })));
  const [hot, setHot] = useState(-1);
  const [held, setHeld] = useState<{ id: string; x: number; y: number }>();
  const moved = useRef(false);
  const started = useRef(false);

  useLayoutEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWide(entry.contentRect.width));
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, []);

  const deck = places.filter((one) => one.zone === "deck"), hand = places.filter((one) => one.zone === "hand"), pile = places.filter((one) => one.zone === "pile");
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slide = (times: number, pitch = 1) => { if (sound) for (let i = 0; i < times; i++) setTimeout(() => void playSound("page", { volume: 0.13, pitch: pitch * (1.5 + (i % 3) * 0.07) }), i * 70); };

  /** Moves some cards, one after another, and throws them in an arc. */
  function send(ids: string[], zone: Zone, quiet = false) {
    if (!ids.length) return;
    setHot(-1);
    setPlaces((all) => {
      const stay = all.filter((one) => !ids.includes(one.id)), go = ids.map((id, i) => ({ ...all.find((one) => one.id === id)!, zone, wait: i * 70 }));
      return [...stay.map((one) => ({ ...one, wait: 0 })), ...go];
    });
    if (!quiet) { feel("tap"); slide(Math.min(6, ids.length)); }
    if (calm()) return;
    ids.forEach((id, i) => {
      const el = root.current!.querySelector(`[data-card="${CSS.escape(id)}"] > .bora-felt__arc`);
      el?.animate([{ transform: "none" }, { transform: `translateY(-${zone === "pile" ? 34 : 62}px) scale(1.07)`, offset: 0.42 }, { transform: "none" }], { duration: 680, delay: i * 70, easing: "cubic-bezier(0.4, 0, 0.3, 1)" });
    });
  }
  const draw = (count: number, quiet = false) => send(deck.slice(-Math.min(count, hold - hand.length)).reverse().map((one) => one.id), "hand", quiet);
  useEffect(() => {
    if (started.current) return;
    // The first hand waits until someone is looking
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started.current) return;
      started.current = true;
      watch.disconnect();
      setTimeout(() => draw(deal, true), 350);
    }, { threshold: 0.35 });
    watch.observe(root.current!);
    return () => watch.disconnect();
  });
  function play(id: string) { send([id], "pile"); onPlay?.(id); }
  function mix() {
    const order = [...hand];
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    send(order.map((one) => one.id), "hand");
  }

  // The fan: it closes as you hold more, and opens around the card you look at
  const count = hand.length, gap = Math.min(58, (wide - W - 48) / Math.max(1, count - 1)), turn = Math.min(5, 26 / Math.max(1, count)), floor = height - H - 26;
  const homeX = (i: number) => wide / 2 - W / 2 + (i - (count - 1) / 2) * gap;
  function spot(place: Place) {
    if (place.zone === "deck") { const i = deck.indexOf(place); return { x: 34 - i * 0.5, y: 34 - i * 0.6, r: 0, z: i, s: 1 }; }
    if (place.zone === "pile") { const i = pile.indexOf(place); return { x: wide - W - 44 + (place.tilt % 5), y: 40 + (place.tilt % 4), r: place.tilt, z: 100 + i, s: 1 }; }
    const i = hand.indexOf(place), from = i - (count - 1) / 2, d = hot < 0 ? 0 : i - hot;
    const away = hot < 0 || !d ? 0 : Math.sign(d) * Math.min(34, (W - gap) * 0.55) * Math.exp(-(Math.abs(d) - 1) * 0.55);
    if (held?.id === place.id) return { x: homeX(i) + held.x, y: floor + held.y, r: held.x * 0.03, z: 400, s: 1.07 };
    return d === 0 && hot >= 0 ? { x: homeX(i), y: floor - 30, r: 0, z: 300, s: 1.09 } : { x: homeX(i) + away, y: floor + from * from * Math.min(3, 18 / Math.max(1, count)) , r: from * turn, z: 200 + i, s: 1 };
  }
  function look(event: Press<HTMLElement>) {
    if (event.pointerType === "touch" || held) return;
    const box = root.current!.getBoundingClientRect(), y = event.clientY - box.top, x = event.clientX - box.left;
    const at = Math.round((x - W / 2 - homeX(0)) / gap);
    setHot(count && y > floor - 34 && y < height - 4 && x > homeX(0) - 8 && x < homeX(count - 1) + W + 8 ? Math.max(0, Math.min(count - 1, at)) : -1);
  }
  function grab(event: Press<HTMLButtonElement>, id: string) {
    if (event.button) return;
    const { clientX, clientY, pointerId } = event, el = event.currentTarget;
    moved.current = false;
    el.setPointerCapture(pointerId);
    const go = (next: PointerEvent) => {
      const x = next.clientX - clientX, y = next.clientY - clientY;
      if (!moved.current && Math.hypot(x, y) < 6) return;
      if (!moved.current) { moved.current = true; feel("tap"); setHot(-1); }
      setHeld({ id, x, y });
    };
    const end = (next: PointerEvent) => {
      el.removeEventListener("pointermove", go); el.removeEventListener("pointerup", end); el.removeEventListener("pointercancel", end);
      setHeld(undefined);
      if (moved.current && next.type === "pointerup" && next.clientY - clientY < -86) play(id);
      setTimeout(() => { moved.current = false; });
    };
    el.addEventListener("pointermove", go); el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  }

  return (
    <>
      <style href="bora-card-table" precedence="default">
        {css}
      </style>
      <section aria-label={label} className={className ? `bora-felt ${className}` : "bora-felt"} style={{ "--_cloth": cloth } as CSSProperties}>
        <div ref={root} className="bora-felt__table" style={{ height }} onPointerMove={look} onPointerLeave={() => setHot(-1)}>
          <i style={{ left: 34, top: 34 }} aria-hidden="true" /><i style={{ right: 44, top: 40 }} aria-hidden="true" />
          {cards.map((card) => {
            const place = places.find((one) => one.id === card.id);
            if (!place) return null;
            const { x, y, r, z, s } = spot(place), up = place.zone !== "deck", inHand = place.zone === "hand";
            const at = hand.indexOf(place);
            return (
              <button key={card.id} type="button" data-card={card.id} data-up={up || undefined} data-held={held?.id === card.id || undefined} aria-label={inHand ? `Play ${card.label}` : undefined} aria-hidden={!inHand || undefined} tabIndex={inHand ? 0 : -1} disabled={!inHand}
                style={{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${s})`, zIndex: z, "--wait": `${place.wait}ms` } as CSSProperties}
                onPointerDown={(event) => grab(event, card.id)} onClick={() => { if (!moved.current) play(card.id); }} onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setHot(at); }} onBlur={() => setHot(-1)}>
                <span className="bora-felt__arc"><span className="bora-felt__card"><span>{card.face}</span><span>{back ?? <svg viewBox="0 0 104 148" aria-hidden="true"><rect x="7" y="7" width="90" height="134" rx="8" fill="none" stroke="#e9e3d5" strokeOpacity="0.55" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M7 ${20 + i * 14}q22.5-13 45 0t45 0`} fill="none" stroke="#e9e3d5" strokeOpacity="0.38" />)}</svg>}</span></span></span>
              </button>
            );
          })}
          <p aria-live="polite">{count ? `${count} in your hand` : "Your hand is empty"}, {deck.length} in the deck</p>
        </div>
        <div className="bora-felt__bar">
          <button type="button" disabled={!deck.length || count >= hold} onClick={() => draw(1)}>Take one</button>
          <button type="button" disabled={!deck.length || count >= hold} onClick={() => draw(3)}>Take three</button>
          <button type="button" disabled={count < 2} onClick={mix}>Mix my hand</button>
          <button type="button" disabled={deck.length === cards.length} onClick={() => send([...pile, ...hand].reverse().map((one) => one.id), "deck")}>Gather all</button>
        </div>
      </section>
    </>
  );
}

const css = `
.bora-felt {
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
:where(.dark, [data-theme="dark"]) .bora-felt {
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
.bora-felt { width: 100%; font-size: 0.9rem; line-height: 1.4; }
.bora-felt button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; }
.bora-felt__table { position: relative; overflow: hidden; border-radius: 30px; background: radial-gradient(120% 90% at 50% 0%, rgb(255 255 255 / 0.13), transparent 60%), radial-gradient(90% 70% at 50% 110%, rgb(0 0 0 / 0.36), transparent), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .16 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23f)'/%3E%3C/svg%3E"), var(--_cloth); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.08), inset 0 2px 18px rgb(0 0 0 / 0.3); perspective: 1400px; user-select: none; touch-action: pan-y; }
.bora-felt__table > i { position: absolute; width: ${W}px; height: ${H}px; border-radius: 12px; box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / 0.13); }
.bora-felt__table > p { position: absolute; top: 24px; left: 50%; margin: 0; color: rgb(255 255 255 / 0.82); font-size: 0.85rem; text-align: center; translate: -50% 0; }
.bora-felt [data-card] { position: absolute; top: 0; left: 0; width: ${W}px; height: ${H}px; border-radius: 12px; touch-action: none; transition: transform 640ms cubic-bezier(0.25, 1.06, 0.4, 1) var(--wait), z-index 0s calc(var(--wait) + 140ms); }
.bora-felt [data-card]:not(:disabled) { cursor: grab; }
.bora-felt [data-card][data-held] { cursor: grabbing; transition: transform 90ms ease-out; }
.bora-felt__arc, .bora-felt__card { display: block; width: 100%; height: 100%; }
.bora-felt__card { position: relative; border-radius: inherit; transform-style: preserve-3d; transform: rotateY(180deg); transition: transform 560ms cubic-bezier(0.4, 0.1, 0.3, 1) calc(var(--wait) + 60ms); }
.bora-felt__arc { border-radius: inherit; }
[data-up] .bora-felt__card { transform: none; }
.bora-felt__card > span { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; background: #f6f2e8; box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.24), 0 1px 2px rgb(0 0 0 / 0.2), 0 9px 18px -8px rgb(0 0 0 / 0.5); color: #26231f; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.bora-felt__card > span + span { background: #8f3a22; transform: rotateY(180deg); }
.bora-felt__card svg { display: block; }
.bora-felt [data-card]:focus-visible { outline: none; }
.bora-felt [data-card]:focus-visible .bora-felt__card > span { box-shadow: 0 0 0 3px #f4f0e6, 0 0 0 5px #26231f; }
.bora-felt__bar { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 16px; }
.bora-felt__bar > button { height: 42px; padding: 0 18px; border-radius: 21px; background: var(--_surface); box-shadow: 0 0 0 1px var(--_edge), 0 1px 2px rgb(0 0 0 / 0.05); color: var(--_ink); font-weight: 500; transition: scale 300ms var(--_ease), opacity 200ms, background-color 200ms; }
.bora-felt__bar > button:hover:not(:disabled) { background: color-mix(in srgb, var(--_ink) 5%, var(--_surface)); }
.bora-felt__bar > button:active:not(:disabled) { scale: 0.96; }
.bora-felt__bar > button:disabled { opacity: 0.45; }
.bora-felt__bar > button:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .bora-felt * { transition: none !important; } }
`;
