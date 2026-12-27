"use client";

import { useEffect, useRef, useState } from "react";
import { AppLogo } from "../registry/boraui/app-logo";
import { Button } from "../registry/boraui/button";
import { Dialog } from "../registry/boraui/dialog";
import { SilkGradient, silkLooks, type SilkLook } from "../registry/boraui/silk-gradient";
import { toast } from "../registry/boraui/toast";
import { feel } from "../registry/boraui/touch-feel";
import "./share-shot.css";

const looks: SilkLook[] = ["Ember", "Obsidian", "Dune", "Fjord", "Moss", "Copper", "Bone"];
const pale = (look: SilkLook) => look === "Bone" || look === "Copper";
const WIDE = 2400;

/** Puts the picture on its silk, with the name of the piece and where it lives. */
function compose(shot: HTMLCanvasElement, silk: HTMLCanvasElement, name: string, light: boolean) {
  const edge = 150, foot = 130, width = Math.min(WIDE - edge * 2, (shot.width / shot.height) * 2100), height = (width * shot.height) / shot.width;
  const card = document.createElement("canvas");
  card.width = WIDE;
  card.height = Math.round(height + edge + foot + 40);
  const pen = card.getContext("2d")!;
  pen.imageSmoothingQuality = "high";
  // The silk covers it all, cropped and never stretched
  const cover = Math.max(card.width / silk.width, card.height / silk.height), w = silk.width * cover, h = silk.height * cover;
  pen.drawImage(silk, (card.width - w) / 2, (card.height - h) / 2, w, h);
  const x = (WIDE - width) / 2;
  pen.save();
  pen.shadowColor = "rgb(0 0 0 / 0.45)";
  pen.shadowBlur = 110;
  pen.shadowOffsetY = 50;
  pen.beginPath();
  pen.roundRect(x, edge, width, height, 52);
  pen.fill();
  pen.restore();
  pen.save();
  pen.beginPath();
  pen.roundRect(x, edge, width, height, 52);
  pen.clip();
  pen.drawImage(shot, x, edge, width, height);
  pen.restore();
  pen.font = `500 44px ${getComputedStyle(document.documentElement).fontFamily}`;
  pen.textBaseline = "middle";
  pen.fillStyle = light ? "#1a1613" : "#fff";
  const y = edge + height + 84;
  pen.fillText(name, x, y);
  pen.textAlign = "right";
  pen.globalAlpha = 0.72;
  pen.fillText("boraui.pages.dev", x + width, y);
  return new Promise<Blob>((done, fail) => card.toBlob((blob) => (blob ? done(blob) : fail(new Error("The picture is empty"))), "image/png"));
}

/** Takes a sharp picture of the piece as it is right now, to copy, save or post. */
export function ShareShot({ slug, name, of }: { slug: string; name: string; of: () => HTMLElement | null }) {
  const [open, setOpen] = useState(false);
  const [shot, setShot] = useState<{ canvas: HTMLCanvasElement; url: string }>();
  const [look, setLook] = useState<SilkLook>("Ember");
  const [busy, setBusy] = useState(false);
  const silk = useRef<HTMLDivElement>(null);
  const url = useRef("");
  useEffect(() => () => URL.revokeObjectURL(url.current), []);

  async function take() {
    const stage = of();
    if (!stage || busy) return;
    setBusy(true);
    try {
      const { domToCanvas } = await import("modern-screenshot");
      const box = stage.getBoundingClientRect();
      const canvas = await domToCanvas(stage, { scale: Math.min(4, Math.max(2, 2100 / box.width)), timeout: 6000, style: { borderRadius: "0", boxShadow: "none" }, filter: (node) => !(node instanceof Element && node.matches("nextjs-portal, .desktop > button")) });
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
      if (!blob) throw new Error("empty");
      URL.revokeObjectURL(url.current);
      url.current = URL.createObjectURL(blob);
      setShot({ canvas, url: url.current });
      setOpen(true);
    } catch {
      toast({ title: "This one didn’t let itself be photographed", description: "Try again when it stops moving.", tone: "danger" });
    }
    setBusy(false);
  }
  const make = () => compose(shot!.canvas, silk.current!.querySelector("canvas")!, name, pale(look));
  function done(title: string) { feel("done"); toast({ title, tone: "success" }); }

  async function copy() {
    // Safari only accepts the picture as a promise, made inside the press
    try { await navigator.clipboard.write([new ClipboardItem({ "image/png": make() })]); done("Picture copied"); setOpen(false); } catch { toast({ title: "Your browser can’t copy pictures", description: "Save it instead.", tone: "danger" }); }
  }
  async function save() {
    const link = document.createElement("a"), href = URL.createObjectURL(await make());
    link.href = href;
    link.download = `boraui-${slug}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(href), 4000);
    done("Picture saved");
  }
  async function post() {
    const file = new File([await make()], `boraui-${slug}.png`, { type: "image/png" });
    try { await navigator.share({ files: [file], title: name, text: `${name}, from BoraUI`, url: location.href }); } catch { /* They closed it */ }
  }
  const text = encodeURIComponent(`${name}, from BoraUI`);

  return (
    <>
      <button type="button" className="shot-button" aria-busy={busy || undefined} aria-label={`Share a picture of ${name}`} onClick={() => void take()}>
        <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><path d="M3 7.5V5.5A2.5 2.5 0 0 1 5.5 3h2M12.5 3h2A2.5 2.5 0 0 1 17 5.5v2M17 12.5v2a2.5 2.5 0 0 1-2.5 2.5h-2M7.5 17h-2A2.5 2.5 0 0 1 3 14.5v-2" /><circle cx="10" cy="10" r="2.7" /></svg>
        <span>{busy ? "Taking it" : "Share"}</span>
      </button>
      {shot && <Dialog open={open} onClose={() => setOpen(false)} title="Share this" className="shot-dialog"
        footer={<>
          <a className="shot-post" target="_blank" rel="noreferrer" href={`https://x.com/intent/post?text=${text}&url=${encodeURIComponent(`https://boraui.pages.dev${location.pathname}`)}`}><AppLogo app="x" size={17} label={null} />Post the link</a>
          {!!navigator.canShare && matchMedia("(pointer: coarse)").matches && <Button variant="secondary" onClick={post}>Send</Button>}
          <Button variant="secondary" onClick={save}>Save PNG</Button>
          <Button onClick={copy}>Copy picture</Button>
        </>}>
          <div className="shot">
            <div ref={silk} className="shot__card" data-pale={pale(look) || undefined}>
              <SilkGradient look={look} speed={0} seed={2}>
                <img src={shot.url} alt={`Picture of ${name}`} />
                <p><b>{name}</b><span>boraui.pages.dev</span></p>
              </SilkGradient>
            </div>
            <div className="shot__looks" role="radiogroup" aria-label="Background">
              {looks.map((one) => <label key={one} title={one} style={{ background: `linear-gradient(140deg, ${silkLooks[one].colors.slice(1, 4).join(", ")})` }}><input type="radio" name="shot-look" aria-label={one} checked={one === look} onChange={() => setLook(one)} /></label>)}
            </div>
          </div>
      </Dialog>}
    </>
  );
}
