"use client";

import { useSyncExternalStore } from "react";
import { liveCalendar, readYear, saved, type Calendar } from "../content/creator";
import { AppLogo } from "../registry/boraui/app-logo";
import { TechLogo } from "../registry/boraui/tech-logo";
import { Marks, Year } from "./creator-work";

const known = { TypeScript: "typescript", Python: "python", JavaScript: "javascript", "Jupyter Notebook": "jupyter", Rust: "rust", Swift: "swift", "C#": "csharp", "C++": "cplusplus", HTML: "html" } as const;

const first = readYear(saved);
let latest = first;
let asked = false;
const listeners = new Set<() => void>();

/** One request for everything on the page that shows the year. */
function listen(listener: () => void) {
  listeners.add(listener);
  if (!asked) {
    asked = true;
    fetch(liveCalendar).then((response) => (response.ok ? response.json() : undefined)).then((fresh?: Calendar) => {
      // Never go back in time, and never trust half a file
      if (!fresh || fresh.from < saved.from || fresh.counts?.length < 300 || !fresh.commits?.length || !fresh.languages?.length) return;
      latest = readYear(fresh);
      listeners.forEach((tell) => tell());
    }).catch(() => {});
  }
  return () => { listeners.delete(listener); };
}
const useYear = () => useSyncExternalStore(listen, () => latest, () => first);

export const YearTotal = () => <>{useYear().total.toLocaleString("en-US")}</>;

/** The year on GitHub, always up to date. */
export function CreatorYear() {
  const year = useYear();
  return (
    <>
      <div className="maker-panel">
        <dl className="maker-numbers">
          <div><dt>Contributions</dt><dd>{year.total.toLocaleString("en-US")}</dd></div>
          <div><dt>Active days</dt><dd>{year.active}</dd></div>
          <div><dt>Longest streak</dt><dd>{year.streak} days</dd></div>
          <div><dt>Public repositories</dt><dd>{year.repos}</dd></div>
        </dl>
        <Year days={year.contributions} />
      </div>
      <div className="maker-git">
        <div>
          <h3>Latest commits</h3>
          <ol className="maker-log">
            {year.commits.map((commit) => <li key={commit.repo}>{commit.language in known ? <Marks names={[known[commit.language as keyof typeof known]]} /> : <span className="maker-marks"><AppLogo app="github" size={20} label={commit.language} /></span>}<a href={commit.url}><b>{commit.message}</b><span>{commit.repo}<time dateTime={commit.date}>{new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(commit.date))}</time></span></a></li>)}
          </ol>
        </div>
        <div>
          <h3>Main language of each repository</h3>
          <div className="maker-made" aria-hidden="true">{year.made.map((language) => <i key={language.name} style={{ flexGrow: language.share }} />)}</div>
          <ul className="maker-languages">{year.made.map((language) => <li key={language.name}><i aria-hidden="true" />{language.name in known ? <TechLogo tech={known[language.name as keyof typeof known]} size={20} label={null} /> : null}{language.name}<span>{language.share}%</span></li>)}</ul>
        </div>
      </div>
    </>
  );
}
