"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { sectionNames, sections } from "../content/sections";

export function LibraryNav() {
  const current = usePathname().split("/")[1];
  const nav = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  function follow(target = nav.current?.querySelector<HTMLAnchorElement>("a[aria-current]")) {
    const el = pill.current;
    if (!el) return;
    el.style.opacity = target ? "1" : "0";
    if (target) {
      el.style.transform = `translate(${target.offsetLeft}px, ${target.offsetTop}px)`;
      el.style.width = `${target.offsetWidth}px`;
      el.style.height = `${target.offsetHeight}px`;
    }
  }

  useLayoutEffect(() => {
    follow();
    // On a phone the row scrolls, and it starts at the section you are in
    const [row, link] = [nav.current!, nav.current!.querySelector<HTMLAnchorElement>("a[aria-current]")];
    if (link) row.scrollLeft = link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2;
    const observer = new ResizeObserver(() => follow());
    for (const link of nav.current!.querySelectorAll("a")) observer.observe(link);
    observer.observe(nav.current!);
    return () => observer.disconnect();
  }, [current]);

  return (
    <nav ref={nav} aria-label="Library sections" onPointerLeave={() => follow()} onBlur={() => follow()}>
      <span aria-hidden="true" ref={pill} className="nav-pill" />
      {sectionNames.map((section) => (
        <Link key={section} href={`/${section}`} aria-current={section === current ? "location" : undefined}
          onFocus={(e) => follow(e.currentTarget)} onPointerEnter={(e) => follow(e.currentTarget)}>
          {sections[section].title}
        </Link>
      ))}
    </nav>
  );
}
