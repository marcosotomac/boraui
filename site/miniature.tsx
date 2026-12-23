"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { detailPath, isWide } from "../content/sections";
import { Preview } from "./previews";
import type { GalleryItem } from "./tile";

/** Scale the actual demo as a unit. Only the link, never its tiny controls, is interactive; `still` leaves the link to whoever holds it. */
export function Miniature({ item, still }: { item: GalleryItem; still?: boolean }) {
  const frame = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const [visible, show] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => show(entry.isIntersecting), { rootMargin: "320px" });
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const box = frame.current;
    const content = paper.current;
    if (!box || !content) return;
    const fit = () => {
      if (!content.offsetHeight) return; // still on its way
      const scale = Math.min(1, box.clientWidth * .9 / (content.querySelector(":scope > :not(style)")?.clientWidth || content.offsetWidth), box.clientHeight * .88 / content.offsetHeight);
      content.style.transform = `scale(${scale})`;
      content.style.opacity = "1";
    };
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    observer.observe(content);
    return () => observer.disconnect();
  }, [visible]);
  return (
    <div className="miniature" ref={frame}>
      {visible && <div ref={paper} className="miniature-sheet" data-wide={isWide(item.kind) || undefined} inert aria-hidden="true">
        <Suspense><Preview slug={item.slug} /></Suspense>
      </div>}
      {!still && <Link href={detailPath(item)} aria-label={`Open ${item.name} preview`} prefetch={false} />}
    </div>
  );
}
