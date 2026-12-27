import Link from "next/link";
import type { CSSProperties } from "react";
import { creator } from "../content/creator";
import { AppLogo } from "../registry/boraui/app-logo";

const handle = (url: string) => new URL(url).pathname.replace(/^\/(in\/)?|\/$/g, "").replace(/-[0-9a-z]*\d[0-9a-z]*$/, "");
const places = [
  { app: "x", href: creator.x, name: "X", says: `@${handle(creator.x)}` },
  { app: "github", href: creator.github, name: "GitHub", says: handle(creator.github) },
  { app: "linkedin", href: creator.linkedin, name: "LinkedIn", says: handle(creator.linkedin) },
] as const;

/** Who made it. Come near and the places to find him roll out, and his name turns into the one he has there. */
export function HelloBy() {
  return (
    <div className="by">
      <Link href="/creator" className="by__who">
        <img src="/creator/marco-small.jpg" alt="" width={34} height={34} />
        <span className="by__lines">
          <span>Made by <b>Marco Soto Maceda</b></span>
          {places.map(({ app, says }) => <span key={app} data-app={app} aria-hidden="true"><b>{says}</b></span>)}
        </span>
      </Link>
      <ul className="by__places">
        {places.map(({ app, href, name }, i) => (
          <li key={app} style={{ "--i": i } as CSSProperties}><a href={href} target="_blank" rel="noreferrer me" data-app={app} aria-label={`Marco on ${name}`}><AppLogo app={app} size={18} label={null} /></a></li>
        ))}
      </ul>
    </div>
  );
}
