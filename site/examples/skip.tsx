"use client";

import { useRef, useState, type CSSProperties } from "react";

import { AppLogo } from "../../registry/boraui/app-logo";
import { Button } from "../../registry/boraui/button";
import { GustField } from "../../registry/boraui/gust-field";
import { LooseRows } from "../../registry/boraui/loose-rows";
import { MegaNav, type MegaItem } from "../../registry/boraui/mega-nav";
import { ScrollRuler } from "../../registry/boraui/scroll-ruler";
import { SignInSheet } from "../../registry/boraui/sign-in-sheet";
import { SwapPanel, type SwapCoin } from "../../registry/boraui/swap-panel";
import { BoraIcon } from "../mac-icons";
import type { Examples } from "./shared";
import "./skip.css";

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Small things of colored glass: one solid shape behind, one that lets it through in front. */
const Glass = ({ back, front, color }: { back: string; front: string; color: string }) => (
  <svg viewBox="0 0 36 36" width="36" height="36"><path d={back} fill={color} /><g style={{ backdropFilter: "blur(3px)" }}><path d={front} fill={`color-mix(in srgb, ${color} 34%, var(--bora-surface, #fff))`} fillOpacity="0.82" /><path d={front} fill="none" stroke={color} strokeOpacity="0.55" strokeWidth="1.1" /></g></svg>
);
const questions = [
  { id: "money", title: "Is it really free?", icon: <Glass color="#c9862a" back="M22 4a10 10 0 1 1 0 20 10 10 0 0 1 0-20Z" front="M13 12a10 10 0 1 1 0 20 10 10 0 0 1 0-20Z" />, content: <p>All of it, with the MIT license. Use it at work, sell what you build, and change what you don’t like. Nobody will ask you for a card.</p> },
  { id: "own", title: "Do the pieces depend on you?", icon: <Glass color="#b5452b" back="M17 4h11a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Z" front="M8 12h12a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4Z" />, content: <p>No. Each one is copied into your project as a single file, and from then on it is yours. If this site disappears tomorrow, your app will not notice.</p> },
  { id: "agent", title: "Can my agent install them?", icon: <Glass color="#4f7f78" back="M19 3 32 11v15l-13 7L8 26V11Z" front="M7 14h14a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4h-8l-6 4v-4a4 4 0 0 1-3-4v-7a4 4 0 0 1 3-4Z" />, content: <p>Yes. There is a skill and a server for Claude Code, Codex and the rest. Ask for “a table people can sort” and it knows which piece to bring and when not to.</p> },
  { id: "quiet", title: "What about people who dislike motion?", icon: <Glass color="#75695a" back="M23 5a11 11 0 1 0 8 18A13 13 0 0 1 23 5Z" front="M8 17h16a5 5 0 0 1 0 14H9A7 7 0 0 1 8 17Z" />, content: <p>If their system asks for less of it, everything stays in place and changes at once. Nothing stops working.</p> },
];

const Coin = ({ sign, color, ink = "#fff" }: { sign: string; color: string; ink?: string }) => <svg viewBox="0 0 32 32" width="32" height="32"><circle cx="16" cy="16" r="16" fill={color} /><circle cx="16" cy="16" r="13" fill="none" stroke={ink} strokeOpacity="0.32" strokeWidth="1.2" /><text x="16" y="16" dy="0.36em" textAnchor="middle" fill={ink} fontSize={sign.length > 1 ? 11.5 : 16} fontWeight="650" letterSpacing="-0.5">{sign}</text></svg>;
const coins: SwapCoin[] = [
  { id: "usd", code: "USD", name: "US dollar", icon: <Coin sign="$" color="#3f6b57" />, worth: 1, have: 1840.5 },
  { id: "eur", code: "EUR", name: "Euro", icon: <Coin sign="€" color="#a8542f" />, worth: 1.17, have: 320 },
  { id: "pen", code: "PEN", name: "Peruvian sol", icon: <Coin sign="S/" color="#26231f" />, worth: 0.29, have: 5200 },
  { id: "jpy", code: "JPY", name: "Japanese yen", icon: <Coin sign="¥" color="#e2a043" ink="#2a1d08" />, worth: 0.0064, have: 90000, decimals: 0 },
];

function Door() {
  const [open, setOpen] = useState(false), [who, setWho] = useState("");
  return (
    <div className="k-door">
      <p>{who ? <>Hello, <strong>{who}</strong></> : "Any email works, and the code is any six figures. 000000 shows what happens when it is wrong."}</p>
      <Button onClick={() => setOpen(true)}>{who ? "Sign in again" : "Sign in"}</Button>
      <SignInSheet open={open} onOpenChange={setOpen} title="Good to see you" logo={<span className="k-logo"><BoraIcon /></span>} onProvider={async (id) => { await wait(1100); setWho(id === "github" ? "GitHub friend" : "friend"); }} onPasskey={async () => { await wait(1900); setWho("you, by your face"); }}
        providers={[{ id: "google", name: "Google", logo: <svg viewBox="0 0 24 24" width="20" height="20"><path fill="#4285f4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.2 3.5-8.8Z" /><path fill="#34a853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3a7.2 7.2 0 0 1-10.8-3.8H1.3v3.1A12 12 0 0 0 12 24Z" /><path fill="#fbbc05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8Z" /><path fill="#ea4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8L20 3.2A12 12 0 0 0 1.3 6.6l4 3.1A7.2 7.2 0 0 1 12 4.8Z" /></svg> }, { id: "github", name: "GitHub", logo: <AppLogo app="github" size={21} label={null} /> }, { id: "x", name: "X", logo: <AppLogo app="x" size={18} label={null} /> }, { id: "slack", name: "Slack", logo: <AppLogo app="slack" size={20} label={null} /> }]}
        onEmail={() => wait(900)} onCode={async (code, email) => { await wait(1100); if (code === "000000") throw new Error("That is not the code. Look again."); setWho(email); }} terms="This is a demo: nothing you write leaves the page." />
    </div>
  );
}

const Machine = ({ kind }: { kind: "sail" | "kite" }) => (
  <svg viewBox="0 0 260 220" className="k-machine" aria-hidden="true">{kind === "sail" ? <><circle cx="176" cy="70" r="44" fill="#e2a043" /><path d="M128 32v128L52 142Z" fill="#b5452b" /><path d="M138 14v146l74-14Z" fill="#26231f" className="k-ink" /><path d="M40 172h188q-20 34-60 34H96q-40 0-56-34Z" fill="#8c857a" /></> : <><path d="M130 20 206 96 130 176 54 96Z" fill="#b5452b" /><path d="M130 20v156M54 96h152" stroke="#f4f0e6" strokeWidth="3" /><path d="M130 176q26 16 0 32t4 12" fill="none" stroke="#e2a043" strokeWidth="5" strokeLinecap="round" /></>}</svg>
);
const links = (...names: string[]) => names.map((label) => ({ label, href: "#mega" }));
const shop: MegaItem[] = [
  { label: "Boats", href: "#mega", aside: <Machine kind="sail" />, groups: [{ title: "Explore", links: links("Coast 12", "Coast 9", "The small one") }, { title: "Buy", links: links("Prices", "Trade in yours", "Pay in parts", "Try one") }, { title: "Learn", links: links("Which one is mine?", "How they are made", "Care") }] },
  { label: "Kites", href: "#mega", aside: <Machine kind="kite" />, groups: [{ title: "Explore", links: links("Alba", "Norte", "Two lines", "For kids") }, { title: "Parts", links: links("Tails", "Strings", "Repairs") }] },
  { label: "Weather", href: "#mega", groups: [{ title: "Explore", links: links("Today", "The week", "Tides") }, { title: "For agents", links: links("Forecast API", "Alerts", "Limits") }, { title: "Works with", links: links("Claude", "Codex", "Gemini") }] },
  { label: "Stories", href: "#mega" },
  { label: "Support", href: "#mega", groups: [{ title: "Explore", links: links("Boats", "Kites", "Orders") }, { title: "Get help", links: links("Talk to a person", "Community", "Find a workshop") }] },
];
const Look = () => <button type="button" className="k-look" aria-label="Search"><svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true"><circle cx="9" cy="9" r="5.5" /><path d="m13.2 13.2 3.8 3.8" /></svg></button>;
const Shop = ({ width }: { width?: number }) => (
  <div className="k-shop" style={{ maxWidth: width }}><MegaNav label={width ? "Shop on a phone" : "Shop"} brand={<svg viewBox="0 0 28 28" width="25" height="25" role="img" aria-label="Alisio"><path d="M12.5 3v17L3 17.5Z" /><path d="M15 6.5v13.5l9-1.5Z" opacity="0.55" /><path d="M3 22.5h22" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>} home="#mega" items={shop} actions={<Look />} />
    <div><h3>Coast 12</h3><p>It finds the wind on its own.</p></div></div>
);

const chapters: [string, string, string, string][] = [["morning", "Morning", "#e9e3d5", "The coast is flat and everything is quiet. We check the ropes, one at a time."], ["wind", "The wind arrives", "#e2a043", "Around eleven it comes from the south. You hear it before you feel it."], ["open", "Open sea", "#4f7f78", "No land on either side. The boat knows what to do, and so do you."], ["storm", "A short storm", "#3d3a36", "Twenty minutes that feel like a whole day. Then the light comes back."], ["home", "Home", "#b5452b", "The same harbour, and it looks new."]];
function Trip() {
  const page = useRef<HTMLDivElement>(null);
  return (
    <div className="k-trip">
      <div ref={page} tabIndex={0} role="region" aria-label="A day at sea"><div>{chapters.map(([id, title, color, text], i) => <section key={id} id={`trip-${id}`} style={{ "--k": color } as CSSProperties} data-dark={i > 1 || undefined}><span>{i + 1}</span><h3>{title}</h3><p>{text}</p></section>)}</div></div>
      <ScrollRuler within={page} label="Parts of the day" stops={chapters.map(([id, title, color], i) => ({ id: `trip-${id}`, title, peek: <svg viewBox="0 0 150 74" width="150" height="74"><rect width="150" height="74" fill={color} /><circle cx={24 + i * 26} cy={[48, 26, 18, 30, 50][i]} r="9" fill={i === 1 ? "#b5452b" : "#f4f0e6"} /><path d={`M0 ${54 + (i % 2) * 3}q19-${[2, 7, 9, 18, 4][i]} 38 0t38 0 38 0 38 0v40H0Z`} fill="#1c1a18" opacity="0.55" /></svg> }))} />
    </div>
  );
}

export const skip: Examples = {
  "gust-field": [["Write something and press Enter", <div className="k-gust"><GustField label="Your email" type="email" hints={["you@example.com", "ana@acme.com", "the.wind@sea.com"]} onSend={() => wait(700)} done="Check your inbox" /></div>],
    ["When it goes wrong, it comes back", <div className="k-gust"><GustField label="A name for the boat" hints={["Name the boat", "Alisio", "Second Chance"]} onSend={async (name) => { await wait(500); throw new Error(`There is already a boat called ${name}.`); }} /></div>]],
  "loose-rows": [["Open one", <LooseRows rows={questions} defaultOpen="own" />], ["Without icons", <LooseRows many rows={questions.map(({ icon: _, ...row }) => row).slice(0, 3)} />]],
  "swap-panel": [["Write an amount, or trade places", <SwapPanel coins={coins} defaultAmount="250" onSwap={() => wait(1100)} />]],
  "sign-in-sheet": [["Come in through any door", <Door />]],
  "mega-nav": [["Pass over the names", <Shop />], ["On a phone", <Shop width={390} />]],
  "scroll-ruler": [["Scroll, or take the ruler", <Trip />]],
};
