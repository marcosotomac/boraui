"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import "./page.css";

const WIDTH = 1080;
/** A page that scrolls on its own. As wide as a laptop where there is room, and its natural size on a phone. */
export function Page({ children, look, name, height = 620 }: { children: ReactNode; look: string; name: string; height?: number }) {
  const box = useRef<HTMLDivElement>(null), [scale, setScale] = useState<number>();
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setScale(entry.contentRect.width < 620 && !box.current!.closest(".miniature, .tile") ? 1 : entry.contentRect.width / WIDTH));
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  const phone = scale === 1;
  return (
    <div ref={box} className="nv" data-ready={scale ? "" : undefined} style={{ height: scale && !phone ? height * scale : 580 }}>
      <div className={`nv__page nv--${look}`} tabIndex={0} role="region" aria-label={name} style={scale && !phone ? { width: WIDTH, height, transform: `scale(${scale})` } : undefined}>{scale && children}</div>
    </div>
  );
}
