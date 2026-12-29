import type { Metadata, Viewport } from "next";
import { Geist, Newsreader } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { components, REPO } from "../content/components.ts";
import { catalogSections, sectionOf } from "../content/sections";
import { agentIconNames } from "../registry/boraui/agent-icon";
import { AppLogo } from "../registry/boraui/app-logo";
import { Toaster } from "../registry/boraui/toast";
import { Feel } from "../site/feel";
import { ThemeToggle } from "../site/theme-toggle";
import { SITE } from "../site/seo";
import { LibraryNav } from "../site/library-nav";
import { SearchMenu } from "../site/search-menu";
import "./globals.css";
import "./catalog.css";

const geist = Geist({ subsets: ["latin"] });
// Only the pages set in a serif download it
const serif = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--bora-serif", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "BoraUI", template: "%s | BoraUI" },
  description: "Open-source React components for AI agents and the apps around them.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfb" },
    { media: "(prefers-color-scheme: dark)", color: "#111113" },
  ],
};

const counts = { ...Object.fromEntries(catalogSections.map((part) => [part, components.filter((item) => sectionOf(item.kind) === part).length])), icons: agentIconNames.length };

// Runs before paint, so the page never flashes the wrong theme
const themeScript = `try{var t=localStorage.getItem("theme");if(t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.classList.add("dark")}catch(e){}`;

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${geist.className} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="header wrap">
          <Link href="/" className="brand">
            <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 14h30a9 9 0 0 1 0 18H18M8 32h34a9 9 0 0 1 0 18H8" />
            </svg>
            BoraUI
          </Link>
          <LibraryNav counts={counts} />
          <div className="header-actions">
            <SearchMenu />
            <a href={`https://github.com/${REPO}`} aria-label="GitHub"><AppLogo app="github" size={19} label={null} /></a>
            <Feel />
            <ThemeToggle />
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="footer wrap">
          <span>MIT licensed, made by <Link href="/creator">Marco Soto Maceda</Link></span>
          <a href="/llms.txt">llms.txt</a>
        </footer>
        <Toaster />
      </body>
    </html>
  );
}
