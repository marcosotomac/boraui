"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type FocusEvent, type MouseEvent } from "react";
import { detailPath, isWide } from "../content/sections";
import { Preview } from "./previews";
import type { GalleryItem } from "./tile";

const CONTROLS = "button, input, textarea, select, label, summary, canvas, [role=slider], [role=tab], [role=option], [contenteditable]";

/**
 * Scale the actual demo as a unit. It wakes up under the mouse, so it can be played with right there.
 * With the keyboard or by touch only its link is interactive; `still` leaves the link to whoever holds it.
 */
export function Miniature({ item, still }: { item: GalleryItem; still?: boolean }) {
  const router = useRouter();
  const frame = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const [visible, show] = useState(false);
  const [awake, wake] = useState(false);
  const pressed = useRef({ x: 0, y: 0 });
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
  useEffect(() => {
    if (!awake) return;
    // The wheel belongs to the page, not to the small lists inside
    for (const el of paper.current?.querySelectorAll<HTMLElement>("*") ?? []) {
      if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) el.style.overflowY = "hidden";
    }
  }, [awake]);

  /** A press on a control plays with the piece. Anywhere else, it opens it. */
  function press(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const dragged = Math.hypot(event.clientX - pressed.current.x, event.clientY - pressed.current.y) > 6;
    if (target.closest("a[href]")) event.preventDefault();
    else if (dragged || target.closest(CONTROLS) || getComputedStyle(target).cursor.startsWith("grab")) return;
    event.stopPropagation();
    router.push(detailPath(item));
  }
  const sleep = () => { if (!paper.current?.contains(document.activeElement)) wake(false); };
  return (
    <div className="miniature" ref={frame} data-awake={awake || undefined}
      onPointerMove={still ? undefined : (event) => { if (event.pointerType === "mouse" && !event.buttons && !awake) wake(true); }}
      onPointerLeave={still ? undefined : sleep}
      // It can wake up in the middle of a press. Then the press belongs to neither the link nor the piece
      onClick={still ? undefined : (event) => { if (event.target === event.currentTarget) router.push(detailPath(item)); }}>
      {!still && <Link href={detailPath(item)} aria-label={`Open ${item.name} preview`} prefetch={false} />}
      {visible && <div ref={paper} className="miniature-sheet" data-wide={isWide(item.kind) || undefined} inert={!awake} aria-hidden={!awake || undefined}
        onPointerDownCapture={(event) => { pressed.current = { x: event.clientX, y: event.clientY }; }} onClickCapture={press}
        onBlur={(event: FocusEvent) => { if (!frame.current?.matches(":hover") && !paper.current?.contains(event.relatedTarget)) wake(false); }}>
        <Suspense><Preview slug={item.slug} /></Suspense>
      </div>}
      {!still && <svg className="miniature-open" viewBox="0 0 20 20" aria-hidden="true"><path d="M8 5h7v7M15 5 5 15" /></svg>}
    </div>
  );
}
