"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";

/** The last link pressed, and how far down the window it was. */
let pressed: { path: string; y: number } | undefined;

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
  }, [path]);

  return (
    <nav ref={nav} className="index" aria-label="Library" onClickCapture={(event) => {
      const link = (event.target as Element).closest("a");
      if (link) pressed = { path: link.pathname, y: link.getBoundingClientRect().top };
    }}>
      {children}
    </nav>
  );
}
