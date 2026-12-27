"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";

/** The last link pressed: where it was in the window, where the mark was, and how far the page was scrolled. */
let pressed: { path: string; y: number; from?: number; page: number } | undefined;

/** Every page brings its own list. This keeps it still, so only the piece beside it changes. */
export function LibraryIndex({ children }: { children: ReactNode }) {
  const path = usePathname();
  const nav = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const list = nav.current!;
    const link = list.querySelector("[aria-current]");
    if (!link) return;
    const inList = link.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
    const page = list.parentElement!;
    const listTop = page.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(page).paddingTop);
    const y = pressed?.path === path ? pressed.y : innerHeight / 2;
    // Links in the list leave the scroll alone. Go back up only until the piece begins, so the header never jumps in
    const top = pressed?.path === path ? Math.min(pressed.page, listTop) : 0;
    if (pressed?.path === path) { page.dataset.glide = ""; scrollTo({ top, behavior: "instant" }); }
    list.scrollTop = inList + listTop - top - y;
    if (pressed?.path !== path || pressed.from === undefined || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The mark slides over from the piece you left
    link.animate({ transform: [`translateY(${pressed.from - pressed.y}px)`, "none"] }, { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::before" });
    pressed.from = undefined;
  }, [path]);

  return (
    <nav ref={nav} className="index" aria-label="Library" onClickCapture={(event) => {
      const link = (event.target as Element).closest("a");
      const here = nav.current!.querySelector("[aria-current]");
      if (link) pressed = { path: link.pathname, y: link.getBoundingClientRect().top, from: here?.getBoundingClientRect().top, page: scrollY };
    }}>
      {children}
    </nav>
  );
}
