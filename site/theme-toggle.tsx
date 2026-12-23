"use client";

import { Button } from "../registry/boraui/button";

export function ThemeToggle() {
  return (
    <Button
      variant="ghost"
      aria-label="Switch between light and dark"
      icon={
        <svg className="theme-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          <path d="M3 13C3 6 8 3 14 3h6a1 1 0 0 1 1 1v7c0 7-5 10-11 10H4a1 1 0 0 1-1-1Z" />
          <path d="M3 15c6 2 12-2 12-12h5v9c0 6-4 9-11 9H3Z" fill="currentColor" stroke="none" />
          <circle cx="9" cy="9" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      }
      onClick={() => {
        const dark = document.documentElement.classList.toggle("dark");
        try {
          localStorage.setItem("theme", dark ? "dark" : "light");
        } catch {}
      }}
    />
  );
}
