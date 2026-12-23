import type { ReactNode } from "react";

export type SiteHeaderProps = {
  /** Name or logo, already linked if it leads home. */
  brand: ReactNode;
  links: { label: string; href: string }[];
  /** The href of the page people are on. */
  current?: string;
  /** One button. */
  action?: ReactNode;
  className?: string;
};

/** The top of a public page. Its links fold into a menu when they don't fit. */
export function SiteHeader({ brand, links, current, action, className }: SiteHeaderProps) {
  const list = links.map((link) => <a key={link.href} href={link.href} aria-current={link.href === current ? "page" : undefined}>{link.label}</a>);
  return (
    <>
      <style href="bora-site-header" precedence="default">
        {css}
      </style>
      <header className={className ? `bora-site ${className}` : "bora-site"}>
        <div>
          <strong>{brand}</strong>
          <nav aria-label="Main">{list}</nav>
          {action && <span className="bora-site__action">{action}</span>}
          <details>
            <summary>Menu</summary>
            <nav aria-label="Main">{list}</nav>
          </details>
        </div>
      </header>
    </>
  );
}

const css = `
.bora-site {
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
:where(.dark, [data-theme="dark"]) .bora-site {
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
.bora-site { position: relative; box-sizing: border-box; width: 100%; z-index: 5; color: var(--_ink); font-size: 14px; line-height: 20px; text-align: start; container-type: inline-size; }
.bora-site > div { display: flex; align-items: center; gap: 10px; padding: 18px clamp(20px, 5cqw, 56px); }
.bora-site strong { margin-inline-end: auto; font-size: 17px; font-weight: 600; letter-spacing: -0.02em; }
.bora-site a { color: inherit; text-decoration: none; }
.bora-site nav a { padding: 8px 14px; border-radius: 14px 6px 14px 6px; color: var(--_muted); transition: color 220ms, background-color 220ms, border-radius 420ms var(--_ease); }
.bora-site nav a[aria-current] { background: var(--_subtle); color: var(--_ink); }
.bora-site :is(a, summary):focus-visible { outline: 2px solid var(--_focus); outline-offset: 1px; }
.bora-site > div > nav { display: none; gap: 2px; }
.bora-site__action { flex: none; margin-inline-start: 6px; }
.bora-site summary { padding: 8px 14px; border-radius: 14px 6px 14px 6px; background: var(--_subtle); list-style: none; cursor: pointer; }
.bora-site summary::-webkit-details-marker { display: none; }
.bora-site details nav { position: absolute; inset-inline: 16px; top: calc(100% - 6px); display: grid; gap: 2px; padding: 8px; border-radius: 26px 10px 26px 10px; background: var(--_surface); box-shadow: var(--_shadow-float); animation: bora-site-open 360ms var(--_ease); }
.bora-site details nav a { padding: 12px 14px; font-size: 16px; }
@container (min-width: 720px) { .bora-site > div > nav { display: flex; } .bora-site details { display: none; } }
@keyframes bora-site-open { from { opacity: 0; transform: translateY(-8px) skewY(-1deg); } }
@media (hover: hover) { .bora-site nav a:hover { color: var(--_ink); border-radius: 18px; } }
@media (prefers-reduced-motion: reduce) { .bora-site * { animation: none !important; transition: none !important; } }
`;
