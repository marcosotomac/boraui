"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SilkGradient, silkLooks, type SilkLook, type SilkShape } from "./silk-gradient";

export type ShelfGradient = { name: string; colors: string[]; shape: SilkShape; seed?: number };

export type GradientShelfProps = {
  /** Between three and eight. The looks of Silk Gradient if you leave it out. */
  gradients?: ShelfGradient[];
  /** The one that starts wide. */
  defaultOpen?: string;
  /** Called with the color that was copied. */
  onCopy?: (color: string) => void;
  label?: string;
  className?: string;
};

const looks: ShelfGradient[] = (["Obsidian", "Copper", "Moss", "Ember", "Fjord", "Dune"] as SilkLook[]).map((name) => ({ name, ...silkLooks[name] }));
/** Dark letters on light colors, and the other way around. */
const ink = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? "#0e0e0f" : "#ffffff"; };

/** Tall strips of light on a shelf. One opens wide, the rest make room, and every color comes off with a press. */
export function GradientShelf({ gradients = looks, defaultOpen, onCopy, label = "Gradients", className }: GradientShelfProps) {
  const [open, setOpen] = useState(defaultOpen ?? gradients[0]?.name);
  const [copied, setCopied] = useState("");
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(wait.current), []);

  async function copy(color: string, key: string) {
    try { await navigator.clipboard.writeText(color); } catch { return; }
    onCopy?.(color);
    setCopied(key);
    clearTimeout(wait.current);
    wait.current = setTimeout(() => setCopied(""), 1400);
  }

  return (
    <>
      <style href="bora-gradient-shelf" precedence="default">
        {css}
      </style>
      <ul className={className ? `bora-shelf ${className}` : "bora-shelf"} aria-label={label}>
        {gradients.map((one, i) => (
          <li key={one.name} data-open={one.name === open || undefined} onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(one.name)}>
            <SilkGradient className="bora-shelf__light" shape={one.shape} colors={one.colors} seed={one.seed ?? i + 1} speed={one.name === open ? 1.6 : 0.5}>
              <button type="button" aria-expanded={one.name === open} onClick={() => setOpen(one.name)} onFocus={() => setOpen(one.name)} style={{ color: ink(one.shape === "sweep" ? one.colors[0] : one.shape === "arc" ? one.colors[1] : one.colors[1]) }}>{one.name}</button>
            </SilkGradient>
            <div className="bora-shelf__colors" style={{ background: `linear-gradient(${one.colors.toReversed().map((color, k, all) => `${color} ${(k / all.length) * 100 + 5}% ${((k + 1) / all.length) * 100 - 5}%`).join(", ")})` }}>
              {one.colors.toReversed().map((color, k) => {
                const key = `${one.name}${k}`;
                return <button key={key} type="button" aria-label={`Copy ${color}`} data-done={copied === key || undefined} onClick={() => void copy(color, key)} style={{ "--color": color, color: ink(color) } as CSSProperties}><span>{copied === key ? "Copied" : color}</span></button>;
              })}
            </div>
          </li>
        ))}
      </ul>
      <span className="bora-shelf__said" role="status">{copied && "Copied"}</span>
    </>
  );
}

const css = `
.bora-shelf { container-type: inline-size; display: flex; gap: 6px; box-sizing: border-box; width: 100%; height: 520px; margin: 0; padding: 0; list-style: none; }
.bora-shelf > li { position: relative; display: flex; flex: 1 1 0; flex-direction: column; min-width: 0; overflow: clip; border-radius: 14px; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08), 0 24px 40px -28px rgb(0 0 0 / 0.5); transition: flex-grow 760ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-shelf > li[data-open] { flex-grow: 2.7; }
.bora-shelf__light { flex: 1; min-height: 0; }
.bora-shelf__light > button { position: absolute; inset: 0; display: flex; align-items: flex-start; width: 100%; padding: 16px 14px; border: 0; background: none; font: inherit; font-size: clamp(16px, 2.2cqw, 24px); font-weight: 500; letter-spacing: -0.04em; line-height: 1.05; text-align: left; cursor: pointer; }
.bora-shelf__light > button:focus-visible, .bora-shelf__colors > button:focus-visible { outline: 2px solid currentColor; outline-offset: -5px; border-radius: 12px; }
.bora-shelf__colors { display: grid; flex: none; height: 178px; }
.bora-shelf__colors > button { position: relative; display: flex; align-items: center; min-width: 0; padding: 0 14px; border: 0; background: none; font: 500 11.5px/1 ui-monospace, "SF Mono", Menlo, monospace; text-transform: uppercase; cursor: copy; }
.bora-shelf__colors > button::before { content: ""; position: absolute; inset: 2px 5px; border-radius: 9px; background: var(--color); box-shadow: 0 5px 14px -4px rgb(0 0 0 / 0.5); opacity: 0; transform: scale(0.94); transition: opacity 220ms, transform 420ms cubic-bezier(0.34, 1.5, 0.5, 1); }
.bora-shelf__colors > button:is(:hover, :focus-visible, [data-done])::before { opacity: 1; transform: none; }
.bora-shelf__colors span { position: relative; overflow: hidden; text-overflow: clip; white-space: nowrap; }
.bora-shelf__said { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@container (max-width: 760px) {
  .bora-shelf > li:not([data-open]) .bora-shelf__light > button { padding-inline: 8px; writing-mode: vertical-rl; }
  .bora-shelf > li:not([data-open]) .bora-shelf__colors span { opacity: 0; }
  .bora-shelf > li[data-open] { flex-grow: 4.5; }
}
@media (prefers-reduced-motion: reduce) { .bora-shelf > li, .bora-shelf__colors > button::before { transition: none; } }
`;
