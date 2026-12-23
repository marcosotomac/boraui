"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { AgentMark, agentCharacters, agentHues, type AgentCharacter, type AgentHue } from "./agent-mark";

type Agent = { character: AgentCharacter; hue: AgentHue };

export type LaunchPageProps = {
  brand: ReactNode;
  /** Words and agents in one sentence. The agents stand among the words. */
  headline: (string | Agent)[];
  description: ReactNode;
  /** Main link or button, repeated at the end. */
  action: ReactNode;
  links?: { label: string; href: string }[];
  /** Logos of the apps and models it works with, drawn as a constellation. Six to twelve work best. */
  logos?: { label: string; items: ReactNode[] };
  /** What happens during the night, in order, each with a live piece of the product. Time is a 24-hour clock: "02:15". */
  stories: { time: string; title: string; text: string; agent: Agent; demo: ReactNode }[];
  /** When the page falls asleep and when it wakes up. */
  night?: { from: string; until: string };
  /** Last words before the action, already in the morning. */
  closing: string;
  footer?: ReactNode;
  className?: string;
};

const minutes = (time: string) => { const [hour, minute] = time.split(":").map(Number); return hour * 60 + minute; };
// The way the messenger flies, as a share of the width for a share of the height
const drift = (at: number) => 50 + 41 * Math.sin(at * 11.5 + 0.9) * Math.min(1, 0.35 + at * 2);
const route = Array.from({ length: 121 }, (_, i) => `${i ? "L" : "M"}${drift(i / 120).toFixed(2)} ${(i / 1.2).toFixed(2)}`).join("");

/** A product page that lasts one night. It starts under the moon, and scrolling takes you to the morning with the work done. */
export function LaunchPage({ brand, headline, description, action, links, logos, stories, night = { from: "22:00", until: "07:00" }, closing, footer, className }: LaunchPageProps) {
  const spoken = headline.filter((part) => typeof part === "string").join(" ").replace(/\s+/g, " ");
  const root = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const messenger = headline.find((part) => typeof part !== "string") ?? stories[0]?.agent;

  useEffect(() => {
    const page = root.current;
    if (!page || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    function look() {
      frame = 0;
      const way = page!.querySelector(".bora-launch__way")!.getBoundingClientRect();
      const eye = innerHeight * 0.52;
      const at = Math.min(1, Math.max(0, (eye - way.top) / way.height));
      page!.style.setProperty("--at", String(at));
      page!.style.setProperty("--x", String(drift(at)));
      page!.style.setProperty("--lean", String((drift(at + 0.01) - drift(at)) * 4));
      // The clock reads the hour of whatever is in the middle of the screen
      const stops = [...page!.querySelectorAll<HTMLElement>("[data-time]")].map((stop) => ({ y: stop.getBoundingClientRect().top - eye, time: minutes(stop.dataset.time!) }));
      for (let i = 1; i < stops.length; i++) while (stops[i].time < stops[i - 1].time) stops[i].time += 1440;
      const next = stops.findIndex((stop) => stop.y > 0);
      const [a, b] = next === 0 ? [stops[0], stops[0]] : next < 0 ? [stops.at(-1)!, stops.at(-1)!] : [stops[next - 1], stops[next]];
      const now = Math.round((a.time + (b.time - a.time) * (a === b ? 0 : -a.y / (b.y - a.y))) / 5) * 5 % 1440;
      if (clock.current) clock.current.textContent = `${String(Math.floor(now / 60)).padStart(2, "0")}:${String(now % 60).padStart(2, "0")}`;
    }
    const wake = () => { frame ||= requestAnimationFrame(look); };
    look();
    // Capturing also hears a page that scrolls inside another element
    document.addEventListener("scroll", wake, { capture: true, passive: true });
    addEventListener("resize", wake);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("scroll", wake, { capture: true }); removeEventListener("resize", wake); };
  }, []);

  const count = logos?.items.length ?? 0;
  const stars = Array.from({ length: count }, (_, i) => ({ x: ((i + 0.5) / count) * 100, y: 50 + (i % 2 ? -1 : 1) * (15 + 20 * Math.abs(Math.sin(i * 1.7 + 0.5))) }));

  return (
    <>
      <style href="bora-launch-page" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-launch ${className}` : "bora-launch"}>
        <header>
          <strong>{brand}</strong>
          {links && <nav aria-label="Product">{links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}</nav>}
        </header>
        <div className="bora-launch__clock" aria-hidden="true"><i /><span ref={clock}>{night.from}</span></div>
        <div className="bora-launch__hero" data-time={night.from}>
          <svg className="bora-launch__stars" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
            <path d="M88 120h0M212 344h0M301 82h0M420 226h0M566 58h0M702 402h0M771 116h0M905 330h0M1130 412h0M52 520h0M348 566h0M1010 604h0M610 640h0" />
            <path d="M150 214h0M262 460h0M488 130h0M640 300h0M838 214h0M1082 520h0M1168 260h0M30 330h0M452 420h0M820 560h0M190 640h0" />
          </svg>
          <svg className="bora-launch__moon" viewBox="0 0 120 120" aria-hidden="true">
            <path d="M60 6c31-1 54 22 54 54s-24 54-55 54S6 91 6 60 29 7 60 6Z" fill="#f6efd9" />
            <path d="M28 30c6-4 13-2 14 4s-7 11-13 9-7-9-1-13ZM86 82c7-3 14 0 13 7s-9 9-14 6-5-10 1-13ZM40 92c4-1 7 1 6 5s-6 4-8 2 0-6 2-7Z" fill="#e6dbbb" />
            <path d="M44 60c3 5 10 5 13 0M69 60c3 5 10 5 13 0" fill="none" stroke="#5b5478" strokeWidth="3.600" strokeLinecap="round" />
          </svg>
          <h1 aria-label={spoken}>
            <span aria-hidden="true">
              {headline.map((part, index) => typeof part === "string" ? <span key={index}>{part} </span> : (
                <span key={index} className="bora-launch__cast" style={{ animationDelay: `${200 + index * 110}ms` }}><AgentMark name={part.character} {...part} size={64} label={null} follow /></span>
              ))}
            </span>
          </h1>
          <p>{description}</p>
          <div>{action}</div>
        </div>
        {logos && (
          <div className="bora-launch__sky">
            <p>{logos.label}</p>
            <div>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={stars.map((star, i) => `${i ? "L" : "M"}${star.x} ${star.y}`).join("")} /></svg>
              {logos.items.map((logo, i) => <span key={i} style={{ left: `${stars[i].x}%`, top: `${stars[i].y}%`, "--i": i } as CSSProperties}><i>{logo}</i></span>)}
            </div>
          </div>
        )}
        <div className="bora-launch__way">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={route} /></svg>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="bora-launch__flown"><path d={route} /></svg>
          {messenger && <span className="bora-launch__messenger" aria-hidden="true"><AgentMark name="messenger" {...messenger} size={54} label={null} /></span>}
          {stories.map((story) => (
            <section key={story.title} aria-label={story.title} data-time={story.time}>
              <div className="bora-launch__told">
                <p className="bora-launch__hour"><AgentMark name={story.title} {...story.agent} size={40} label={null} follow /><time>{story.time}</time></p>
                <h2>{story.title}</h2>
                <p>{story.text}</p>
              </div>
              <div className="bora-launch__demo">{story.demo}</div>
            </section>
          ))}
        </div>
        <div className="bora-launch__end" data-time={night.until}>
          <h2>{closing}</h2>
          <div>{action}</div>
          <div className="bora-launch__land" aria-hidden="true">
            <svg className="bora-launch__sun" viewBox="0 0 120 120"><path d="M60 6c31-1 54 22 54 54s-24 54-55 54S6 91 6 60 29 7 60 6Z" fill="#fff6d8" /><path d="M46 45v9M74 45v9" stroke="#8a5a2c" strokeWidth="6.500" strokeLinecap="round" /></svg>
            <svg className="bora-launch__hills" viewBox="0 0 1200 260" preserveAspectRatio="none">
              <path d="M0 120C160 30 330 40 520 104s330 62 680-54v210H0Z" fill="#8fb59a" />
              <path d="M0 176c190-70 380-46 600-10s420 34 600-26v120H0Z" fill="#5f9480" />
            </svg>
            <div className="bora-launch__crowd">
              {agentCharacters.map((character, index) => <span key={character}><AgentMark name={character} character={character} hue={agentHues[(index * 5 + (index > 5 ? 1 : 0)) % agentHues.length]} size={92} label={null} follow /></span>)}
            </div>
          </div>
        </div>
        {footer && <footer>{footer}</footer>}
      </div>
    </>
  );
}

const css = `
.bora-launch {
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
:where(.dark, [data-theme="dark"]) .bora-launch {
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
.bora-launch { --at: 1; --x: 50; --lean: 0; --_paper: #f7f3ea; --_dusk: #c4c8e4; position: relative; box-sizing: border-box; width: 100%; min-width: 0; overflow: clip; background: linear-gradient(#0c1130 0, #151b48 24%, #35307a 45%, #7a539b 62%, #dc8f98 77%, #fbd0a8 88%); color: var(--_ink); font-size: 16px; line-height: 25px; text-align: start; container-type: inline-size; }
.bora-launch :is(h1, h2) { margin: 0; font-weight: 500; text-wrap: balance; }
.bora-launch > header { position: relative; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 20px; padding: 22px clamp(20px, 5cqw, 56px); color: var(--_paper); }
.bora-launch > header strong { font-weight: 600; letter-spacing: -0.02em; }
.bora-launch nav { display: flex; flex-wrap: wrap; gap: 4px; }
.bora-launch nav a { padding: 6px 12px; border-radius: 12px 5px 12px 5px; color: var(--_dusk); font-size: 14px; text-decoration: none; transition: color 200ms; }
.bora-launch nav a:focus-visible { outline: 2px solid #8fd8ea; }
.bora-launch__clock { position: sticky; z-index: 3; top: 18px; display: flex; align-items: center; gap: 9px; width: max-content; height: 36px; margin: -56px auto 0; padding: 0 15px 0 9px; border-radius: 18px 7px 18px 7px; background: rgb(12 17 48 / 0.78); color: var(--_paper); font-size: 14px; font-variant-numeric: tabular-nums; backdrop-filter: blur(10px); }
.bora-launch__clock i { position: relative; width: 20px; height: 20px; overflow: hidden; border-radius: 50%; background: color-mix(in oklab, #ffce6e calc(var(--at) * 100%), #f6efd9); }
.bora-launch__clock i::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: #1c2350; transform: translate(calc(34% + var(--at) * 90%), calc(-14% - var(--at) * 40%)); }
.bora-launch__hero { position: relative; display: grid; justify-items: start; gap: 26px; padding: clamp(150px, 20cqw, 236px) clamp(20px, 7cqw, 96px) clamp(40px, 6cqw, 80px); color: var(--_paper); --bora-primary: #f7f3ea; --bora-on-primary: #14193f; --bora-focus: #8fd8ea; }
.bora-launch__hero > :not(svg) { position: relative; }
.bora-launch h1 { max-width: 12em; font-size: clamp(42px, 9.4cqw, 112px); line-height: 1.02; letter-spacing: -0.06em; }
.bora-launch__cast { display: inline-block; width: 0.98em; height: 0.8em; margin-inline-end: 0.16em; vertical-align: -0.06em; transform-origin: 50% 100%; animation: bora-launch-rise 900ms var(--_ease) both; transition: transform 500ms var(--_ease); }
.bora-launch__cast > .bora-mark { width: 0.95em !important; height: 0.95em !important; margin-top: -0.15em; }
.bora-launch__hero > p { max-width: 27em; margin: 0; color: var(--_dusk); font-size: clamp(17px, 1.9cqw, 21px); line-height: 1.5; text-wrap: pretty; }
.bora-launch__stars { position: absolute; inset: -80px 0 auto; width: 100%; height: calc(100% + 240px); fill: none; stroke: #fff; stroke-linecap: round; stroke-width: 3; }
.bora-launch__stars path { animation: bora-launch-twinkle 5s ease-in-out infinite alternate; }
.bora-launch__stars path + path { stroke-width: 2; animation-delay: -2.6s; animation-duration: 7s; }
.bora-launch__moon { position: absolute; top: clamp(18px, 4cqw, 60px); right: clamp(20px, 9cqw, 130px); width: clamp(84px, 14cqw, 168px); filter: drop-shadow(0 0 46px rgb(246 239 217 / 0.35)); transform-origin: 50% -200%; animation: bora-launch-sway 9s ease-in-out infinite alternate; }
.bora-launch__sky { position: relative; padding: 0 clamp(20px, 7cqw, 96px); }
.bora-launch__sky > p { margin: 0; color: var(--_dusk); font-size: 14px; }
.bora-launch__sky > div { position: relative; height: clamp(190px, 21cqw, 250px); }
.bora-launch__sky > div > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.bora-launch__sky > div > svg path { fill: none; stroke: rgb(255 255 255 / 0.34); stroke-dasharray: 1 7; stroke-linecap: round; stroke-width: 2; vector-effect: non-scaling-stroke; }
.bora-launch__sky div > span { --size: clamp(34px, 5.200cqw, 58px); position: absolute; width: var(--size); height: var(--size); margin: calc(var(--size) / -2); animation: bora-launch-float 4.600s ease-in-out calc(var(--i) * -0.9s) infinite alternate; }
.bora-launch__sky div > span > i { display: grid; place-items: center; width: 100%; height: 100%; border-radius: 38% 14% 38% 14%; background: #fff; color: #18181b; box-shadow: 0 0 34px -4px rgb(170 190 255 / 0.5); font-style: normal; transition: transform 460ms var(--_ease), border-radius 460ms var(--_ease); }
.bora-launch__sky div > span > i > * { max-width: 52%; height: auto; }
.bora-launch__way { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: clamp(90px, 13cqw, 170px); padding: clamp(100px, 14cqw, 180px) clamp(14px, 4cqw, 56px) clamp(110px, 14cqw, 190px); }
.bora-launch__way > svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: rgb(255 255 255 / 0.3); stroke-dasharray: 1 11; stroke-linecap: round; stroke-width: 2.500; }
.bora-launch__way > svg path { vector-effect: non-scaling-stroke; }
.bora-launch__way > .bora-launch__flown { clip-path: inset(0 0 calc(100% - var(--at) * 100%) 0); stroke: var(--_paper); stroke-dasharray: none; }
.bora-launch__messenger { position: absolute; top: calc(var(--at) * 100%); left: calc(var(--x) * 1%); display: block; width: 54px; height: 54px; margin: -38px -27px 0; rotate: calc(var(--lean) * 1deg); }
.bora-launch__way > section { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: 24px; box-sizing: border-box; width: min(100%, 1040px); padding: clamp(18px, 3cqw, 36px); border-radius: 56px 18px 56px 18px; background: var(--_surface); box-shadow: 0 50px 90px -50px rgb(8 10 40 / 0.75); }
.bora-launch__way > section:nth-of-type(even) { justify-self: end; border-radius: 18px 56px 18px 56px; }
.bora-launch__told { padding: 8px clamp(4px, 1cqw, 12px); }
.bora-launch__told > p:last-child { max-width: 30em; margin: 0; color: var(--_muted); text-wrap: pretty; }
.bora-launch__told > h2 { margin: 18px 0 10px; font-size: clamp(27px, 3.600cqw, 40px); line-height: 1.08; letter-spacing: -0.045em; }
.bora-launch__hour { display: flex; align-items: center; gap: 12px; margin: 0; font-size: 21px; font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
.bora-launch__demo { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; min-width: 0; }
.bora-launch__end { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 28px; padding-top: 170px; background: linear-gradient(rgb(251 208 168 / 0), #fbd0a8 170px, #fee9c9 460px); color: #1b1f3d; text-align: center; --bora-primary: #1b1f3d; --bora-on-primary: #fff6e6; --bora-focus: #0e5f78; }
.bora-launch__end > h2 { max-width: 12em; padding-inline: 20px; font-size: clamp(36px, 7.400cqw, 84px); line-height: 1.02; letter-spacing: -0.055em; }
.bora-launch__land { position: relative; width: 100%; height: clamp(230px, 32cqw, 380px); }
.bora-launch__sun { position: absolute; bottom: 34%; left: 50%; width: clamp(130px, 19cqw, 230px); margin-left: calc(clamp(130px, 19cqw, 230px) / -2); filter: drop-shadow(0 0 60px #ffe39a); translate: 0 calc((1 - var(--at)) * 90%); }
.bora-launch__hills { position: absolute; inset: auto 0 0; width: 100%; height: 66%; }
.bora-launch__crowd { position: absolute; inset: auto 0 0; display: flex; justify-content: center; height: 112px; overflow: clip; }
.bora-launch__crowd > span { flex: none; width: 82px; transform: translateY(30px); transition: transform 600ms var(--_ease); }
.bora-launch__crowd > span:nth-child(3n + 1) { transform: translateY(42px); }
.bora-launch__crowd > span:nth-child(3n) { transform: translateY(22px); }
.bora-launch > footer { position: relative; padding: 22px clamp(20px, 5cqw, 56px); background: #22483f; color: #dcebe3; font-size: 13px; }
@container (min-width: 820px) {
  .bora-launch__way > section { grid-template-columns: minmax(0, 4fr) minmax(0, 6fr); gap: 40px; }
  .bora-launch__way > section:nth-of-type(even) { grid-template-columns: minmax(0, 6fr) minmax(0, 4fr); }
  .bora-launch__way > section:nth-of-type(even) > :first-child { order: 1; }
}
@container (max-width: 560px) { .bora-launch__clock { margin-top: 0; } .bora-launch__hero { padding-top: 130px; } .bora-launch__moon { top: 14px; } }
@keyframes bora-launch-rise { 0% { opacity: 0; transform: translateY(0.3em) scale(0.8, 0.4); } 55% { opacity: 1; transform: translateY(-0.12em) scale(0.95, 1.1); } 100% { transform: none; } }
@keyframes bora-launch-twinkle { from { opacity: 0.95; } to { opacity: 0.3; } }
@keyframes bora-launch-sway { from { rotate: -1.500deg; } to { rotate: 1.500deg; } }
@keyframes bora-launch-float { from { translate: 0 -5px; } to { translate: 0 6px; } }
@media (hover: hover) { .bora-launch nav a:hover { color: #fff; } .bora-launch__sky div > span > i:hover { transform: scale(1.14); border-radius: 50%; } .bora-launch__crowd > span:hover { transform: translateY(4px); } .bora-launch__cast:hover { transform: translateY(-0.12em) rotate(-6deg); } }
@media (prefers-reduced-motion: reduce) { .bora-launch *, .bora-launch__cast { animation: none !important; transition: none !important; } .bora-launch__clock, .bora-launch__messenger { display: none; } }
`;
