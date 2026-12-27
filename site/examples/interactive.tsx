"use client";

import { useState } from "react";
import { AgentIcon } from "../../registry/boraui/agent-icon";
import { AgentMark } from "../../registry/boraui/agent-mark";
import { AppLogo, type AppName } from "../../registry/boraui/app-logo";
import { Button } from "../../registry/boraui/button";
import { DeskLamp } from "../../registry/boraui/desk-lamp";
import { DustAway } from "../../registry/boraui/dust-away";
import { LogoGlobe } from "../../registry/boraui/logo-globe";
import { LooseLogos } from "../../registry/boraui/loose-logos";
import { MetalPass } from "../../registry/boraui/metal-pass";
import { PlaneSlide } from "../../registry/boraui/plane-slide";
import { SailCard } from "../../registry/boraui/sail-card";
import { toast } from "../../registry/boraui/toast";
import { TwoWayPicture } from "../../registry/boraui/two-way-picture";
import { playSound, UiSound, type SoundName } from "../../registry/boraui/ui-sound";
import { VaneField } from "../../registry/boraui/vane-field";
import { XrayLens } from "../../registry/boraui/xray-lens";
import type { Examples } from "./shared";
import "./interactive.css";

const apps: [AppName, string, string][] = [
  ["slack", "Slack", "Asks your team"], ["gmail", "Gmail", "Reads and drafts email"], ["notion", "Notion", "Looks in your notes"], ["github", "GitHub", "Opens issues and code"],
  ["stripe", "Stripe", "Checks payments"], ["figma", "Figma", "Reads your designs"], ["linear", "Linear", "Moves the work along"], ["shopify", "Shopify", "Follows your orders"],
  ["google-drive", "Google Drive", "Finds the right file"], ["salesforce", "Salesforce", "Updates your customers"], ["whatsapp", "WhatsApp", "Answers your customers"], ["dropbox", "Dropbox", "Keeps your files"],
  ["zoom", "Zoom", "Sums up your calls"], ["google-calendar", "Google Calendar", "Finds a free hour"], ["asana", "Asana", "Follows your projects"], ["discord", "Discord", "Listens to your community"],
  ["outlook", "Outlook", "Reads and drafts email"], ["teams", "Microsoft Teams", "Asks your team"], ["sap", "SAP", "Reads your stock"], ["trello", "Trello", "Moves your cards"],
];
const globe = apps.map(([app, name, note]) => ({ id: app, name, note, logo: <AppLogo app={app} size={26} label={null} /> }));
const loose = apps.slice(0, 15).map(([app, name]) => ({ id: app, name, logo: <AppLogo app={app} size={27} label={null} /> }));

/** Things people really print: a cover, a flyer and the sign on a door. Type and a wind barb, as weather maps draw it. */
const sheet = (wide: number, high: number, paper: string, inside: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${high}" viewBox="0 0 ${wide} ${high}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif"><rect width="${wide}" height="${high}" fill="${paper}"/>${inside}</svg>`)}`;
export const windPrint = sheet(700, 900, "#e9e3d5", `<g fill="none" stroke="#b5452b" stroke-width="30"><path d="M150 610 560 200"/><path d="M462 298l-92-92M392 368l-92-92"/></g><path fill="#b5452b" d="M571 210 550 189 420 80 488 126Z"/><path fill="#b5452b" d="M560 200 468 108 498 262Z"/><text x="42" y="842" font-size="262" font-weight="700" letter-spacing="-17" textLength="612" lengthAdjust="spacingAndGlyphs" fill="#1b1b1a">Bora</text><g font-size="27" font-weight="500" fill="#1b1b1a"><text x="46" y="70">Trieste</text><text x="46" y="104">North-east, 65 knots</text></g>`);
/** For a kite: only what is in the middle of the cloth shows. */
export const kitePrint = sheet(700, 700, "#b5452b", `<circle cx="350" cy="318" r="148" fill="#f3ecdd"/><path fill="#1b1b1a" d="M0 392h700v308H0z"/><path fill="#f3ecdd" d="M328 392h44v308h-44z"/>`);
export const ridePrint = sheet(700, 900, "#b5452b", `<text x="34" y="430" font-size="400" font-weight="700" textLength="626" lengthAdjust="spacingAndGlyphs" fill="#f3ecdd">7:00</text><g font-weight="700" font-size="84" letter-spacing="-3" fill="#1b1b1a"><text x="42" y="620">Sunday.</text><text x="42" y="706">From the</text><text x="42" y="792">bridge.</text></g><text x="46" y="858" font-size="27" font-weight="500" fill="#f3ecdd">64 km, coffee at Pachacámac</text>`);
export const issuePrint = sheet(700, 900, "#1b1b1a", `<text x="46" y="70" font-size="27" font-weight="500" fill="#e9e3d5">Winter 2026</text><text x="350" y="760" text-anchor="middle" font-size="900" font-weight="700" fill="#e9e3d5">3</text><path fill="#1b1b1a" d="M0 432h700v26H0z"/><text x="46" y="858" font-size="27" font-weight="500" fill="#e9e3d5">On things that take time</text>`);
const sign = (word: string, notes: [string, string], paper: string, ink: string) => sheet(800, 1000, paper, `<text x="70" y="560" font-size="250" font-weight="700" textLength="660" lengthAdjust="spacingAndGlyphs" fill="${ink}">${word}</text><g font-size="58" font-weight="500" letter-spacing="-1.500" fill="${ink}"><text x="76" y="800">${notes[0]}</text><text x="76" y="872">${notes[1]}</text></g><circle cx="400" cy="92" r="17" fill="none" stroke="${ink}" stroke-width="6"/>`);
const open = sign("Open", ["Until eight.", "Come in."], "#e9e3d5", "#1b1b1a");
const closed = sign("Closed", ["Back tomorrow", "at nine."], "#1b1b1a", "#e9e3d5");

const sent = (title: string, description?: string) => void toast({ title, description });

function Globe() {
  return <LogoGlobe label="Integrations" defaultActive="slack" items={globe} />;
}

const query: [string, string][] = [["with money as (", "-- all that moved in November"], ["  select sum(total) as sales, 'store' as place", "-- 1,284 rows"], ["  from shopify.orders where paid = true", "-- read at 9:41"], ["  and month(created_at) = 11 and year = 2026", ""], ["  union all select sum(amount), 'plans' as place", "-- 312 rows"], ["  from stripe.invoices where status = 'paid'", "-- read at 9:41"], ["  union all select -sum(value), 'refunds'", "-- 19 rows"], ["  from google_sheets.refunds_2026 where month = 11", "-- 9:42"], [")", ""], ["select sum(sales) as total from money;", "-- $48,250"]];
function Behind() {
  return <div className="behind" data-layer="code">{query.map(([line, note]) => <p key={line}><b>{line}</b><i>{note}</i></p>)}</div>;
}
function Sales() {
  const rows: [AppName, string, string][] = [["shopify", "Online store", "$38,120"], ["stripe", "Subscriptions", "$11,480"], ["google-sheets", "Refunds", "−$1,350"]];
  return (
    <XrayLens under={<Behind />} rest={[0.6, 0.52]}>
      <div className="behind">
        <span>Sales in November</span>
        <strong>$48,250</strong>
        <div>{rows.map(([app, name, value]) => <p key={app}><b><AppLogo app={app} size={17} label={null} />{name}</b><i>{value}</i></p>)}</div>
        <em>18% more than October</em>
      </div>
    </XrayLens>
  );
}

const files = [{ id: "a", app: "google-drive" as const, name: "Old price list.pdf", note: "Not opened since March" }, { id: "b", app: "figma" as const, name: "Landing, version 2", note: "Version 5 is live" }, { id: "c", app: "notion" as const, name: "Notes from the first call", note: "Copied to the wiki" }];
function Dust() {
  const [gone, setGone] = useState<string[]>([]);
  const last = files.find((file) => file.id === gone.at(-1));
  return (
    <div className="dust-room">
      {files.map((file) => (
        <DustAway key={file.id} gone={gone.includes(file.id)}>
          <div className="dust-row">
            <AppLogo app={file.app} size={24} label={null} />
            <div><strong>{file.name}</strong><span>{file.note}</span></div>
            <Button size="sm" variant="ghost" aria-label={`Delete ${file.name}`} onClick={() => { playSound("sand", { volume: 0.4 }); setGone([...gone, file.id]); }}>Delete</Button>
          </div>
        </DustAway>
      ))}
      <p className="dust-undo" role="status">{last ? <><span>{last.name} is gone</span><Button size="sm" variant="secondary" onClick={() => { playSound("undo", { volume: 0.4 }); setGone(gone.slice(0, -1)); }}>Undo</Button></> : <span>Delete one and look at it go</span>}</p>
    </div>
  );
}

function Lamp() {
  return (
    <DeskLamp>
      <div className="lamp-wall">
        <strong>Someone is still here</strong>
        <p>Support answers until midnight, also on Sundays.</p>
        <div><AgentMark name="Support" size={34} label={null} /><AgentMark name="Researcher" size={34} label={null} /><AgentMark name="Publisher" size={34} label={null} /></div>
      </div>
    </DeskLamp>
  );
}

const pads: [SoundName, string, string][] = [["send", "Send", "handoff"], ["receive", "Receive", "stream"], ["approve", "Approve", "approve"], ["agent-tool", "Use a tool", "tool"], ["kite-up", "Rise", "agent"], ["coin", "Get paid", "tokens"]];
function Pads() {
  return (
    <div className="pads">
      {pads.map(([sound, label, icon]) => (
        <UiSound key={sound} press={sound} hover="tick" volume={0.55}>
          <button type="button"><AgentIcon name={icon as "tool"} size={24} />{label}</button>
        </UiSound>
      ))}
    </div>
  );
}

export const interactive: Examples = {
  "sail-card": [["Pass over it, or pull a corner", <SailCard src={windPrint} alt="Bora, the wind of Trieste, on a printed cloth" />]],
  "desk-lamp": [["Move around the room", <Lamp />], ["With the light off", <DeskLamp defaultOn={false}><div className="lamp-wall"><strong>Good morning</strong><p>Press the base to turn it on.</p></div></DeskLamp>]],
  "logo-globe": [["Throw it, or press one", <Globe />]],
  "loose-logos": [["Pick one up and throw it", <LooseLogos items={loose} onSelect={(id) => sent(`${apps.find(([app]) => app === id)![1]} it is`)} />]],
  "xray-lens": [["Look behind the figures", <Sales />]],
  "two-way-picture": [["Move from side to side", <TwoWayPicture label="The sign on the door" views={["Open", "Closed"]} front={<img src={open} alt="" />} back={<img src={closed} alt="" />} />]],
  "vane-field": [["Be the wind. Press for a gust", <VaneField><strong className="big">Start with one agent</strong><Button onClick={() => sent("Agent created")}>Create it</Button></VaneField>]],
  "metal-pass": [
    ["Press it to turn it over", <MetalPass title="Founders" name="Ana Torres" note="Member since 2026" number="No. 0142" logo={<svg width="30" height="30" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"><path d="M8 14h30a9 9 0 0 1 0 18H18M8 32h34a9 9 0 0 1 0 18H8" /></svg>} back={<p style={{ margin: "auto 0" }}>Opens every room, at any hour. Bring a friend on Fridays.</p>} />],
    ["Steel", <MetalPass metal="steel" title="Backstage" name="Leo Vidal" note="Lighting crew" number="Gate 4" />],
    ["Brass", <MetalPass metal="brass" title="Night train" name="Carla Ruiz" note="Lima to Cusco" number="Seat 12A" />],
  ],
  "plane-slide": [["Push the plane to the end", <PlaneSlide label="Slide to send $240" doneLabel="On its way" onSend={() => void playSound("kite-up", { volume: 0.4 })} resetAfter={2600} />], ["When it fails", <PlaneSlide label="Slide to publish" onSend={() => Promise.reject(new Error("offline"))} />]],
  "dust-away": [["Delete one, then undo", <Dust />]],
  "ui-sound": [["Press them", <Pads />]],
};
