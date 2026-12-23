"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const WIDTH = 1360;

/** Shows a whole app at desktop size, scaled to fit. On phones it keeps its natural size. */
export function Desktop({ children, height = 850 }: { children: ReactNode; height?: number }) {
  const frame = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number; scale: number }>();
  useEffect(() => {
    const el = frame.current!;
    const fit = () => {
      const w = el.clientWidth;
      if (document.fullscreenElement === el) setSize({ w, h: innerHeight, scale: 1 });
      else if (w < 620) setSize({ w, h: 0, scale: 1 });
      else setSize({ w: WIDTH, h: height, scale: w / WIDTH });
    };
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    document.addEventListener("fullscreenchange", fit);
    return () => { observer.disconnect(); document.removeEventListener("fullscreenchange", fit); };
  }, [height]);
  const natural = size?.h === 0;
  return (
    <div className="desktop">
      <div ref={frame} className="desktop__frame" style={size && !natural ? { height: size.h * size.scale } : { minHeight: 480 }}>
        <div style={size ? { width: size.w, height: natural ? "auto" : size.h, transform: size.scale === 1 ? undefined : `scale(${size.scale})` } : { opacity: 0 }}>{children}</div>
      </div>
      {size && !natural && <button type="button" onClick={() => frame.current?.requestFullscreen?.()}>See it full size</button>}
    </div>
  );
}
