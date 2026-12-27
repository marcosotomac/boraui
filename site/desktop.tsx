"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AppLogo } from "../registry/boraui/app-logo";
import { MacDesktop } from "../registry/boraui/mac-desktop";
import { REPO } from "../content/components";
import { BoraIcon, SafariIcon } from "./mac-icons";

const WIDTH = 1360;
const github = { id: "github", label: "GitHub", icon: <span style={{ color: "#fff", display: "grid" }}><AppLogo app="github" size={32} label={null} /></span>, tile: "linear-gradient(#3b3b39, #161615)", href: `https://github.com/${REPO}`, apart: true };

/** Shows a whole app in a window of a Mac, scaled to fit. On phones it keeps its natural size, and in the gallery it goes without the Mac. */
export function Desktop({ children, height = 850, title = "Acme", url }: { children: ReactNode; height?: number; title?: string; url?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<"mac" | "phone" | "gallery">();
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = frame.current!;
    const fit = () => {
      setPlace(el.closest(".miniature, .tile") ? "gallery" : el.clientWidth < 620 ? "phone" : "mac");
      setScale(el.clientWidth / WIDTH);
    };
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="desktop" data-place={place}>
      <div ref={frame} className="desktop__frame" style={place === "gallery" ? { height: height * scale } : place ? undefined : { minHeight: 480 }}>
        {place === "mac" ? (
          <MacDesktop label={`${title} on a Mac`} width={1560} height={1000} dock={[github]} windows={[
            { id: "safari", app: url ? "BoraUI" : "Safari", icon: <SafariIcon />, tile: "none", url: "boraui.pages.dev", src: "/", width: 1080, height: 700, closed: true },
            { id: "app", app: url ? "Safari" : title, title, icon: url ? <SafariIcon /> : <BoraIcon />, tile: "none", url, width: WIDTH, height: Math.min(height + 45, 868), children },
          ]} />
        ) : place && <div style={place === "gallery" ? { width: WIDTH, height, transform: `scale(${scale})` } : undefined}>{children}</div>}
      </div>
      {place === "mac" && <button type="button" onClick={() => frame.current?.requestFullscreen?.()}>See it full size</button>}
    </div>
  );
}
