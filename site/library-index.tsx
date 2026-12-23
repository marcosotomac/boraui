"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";

/** The last link pressed, how far down the window it was, and where the mark was. */
let pressed: { path: string; y: number; from?: number } | undefined;

/** Every page brings its own list. This keeps the link you press under the pointer. */
export function LibraryIndex({ children }: { children: ReactNode }) {
  const path = usePathname();
  const nav = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const list = nav.current!;
    const link = list.querySelector("[aria-current]");
    if (!link) return;
    const inList = link.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
    // The page opens at its top, where the list sits below the header
    const page = list.parentElement!;
    const listTop = page.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(page).paddingTop);
    const y = pressed?.path === path ? pressed.y : innerHeight / 2;
    list.scrollTop = inList + listTop - y;
    if (pressed?.path !== path || pressed.from === undefined || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The mark slides over from the piece you left
    link.animate({ transform: [`translateY(${pressed.from - pressed.y}px)`, "none"] }, { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::before" });
    pressed.from = undefined;
  }, [path]);

  return (
    <nav ref={nav} className="index" aria-label="Library" onClickCapture={(event) => {
      const link = (event.target as Element).closest("a");
      const here = nav.current!.querySelector("[aria-current]");
      if (link) pressed = { path: link.pathname, y: link.getBoundingClientRect().top, from: here?.getBoundingClientRect().top };
    }}>
      {children}
    </nav>
  );
}
