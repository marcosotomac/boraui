import type { ReactNode } from "react";
import "../app/creator/creator.css";
import { creator } from "../content/creator";
import { AgentMark } from "../registry/boraui/agent-mark";
import { PortraitKite } from "../registry/boraui/portrait-kite";

/** The cliffs of the Costa Verde in Lima, where people really do fly. */
function Coast() {
  return (
    <svg className="coast" viewBox="0 0 1440 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle className="coast__sun" cx="1040" cy="352" r="62" />
      <path className="coast__isle" d="M640 446c44-24 96-38 152-32 44 5 72 20 112 23 34 3 58-1 88 10Z" />
      <path className="coast__sea" d="M0 444h1440v176H0Z" />
      <g className="coast__glints"><path d="M820 466c40-5 70 5 118 0M960 486c44-6 78 6 126 0M700 500c36-5 60 5 104 0M900 520c52-6 96 6 150 0M560 470c30-4 50 4 84 0M180 470c36-4 60 4 100 0" /></g>
      <g className="coast__town"><rect x="1168" y="274" width="30" height="42" rx="3" /><rect x="1192" y="253" width="22" height="60" rx="3" /><rect x="1216" y="260" width="26" height="50" rx="3" /><rect x="1244" y="228" width="20" height="78" rx="3" /><rect x="1266" y="247" width="28" height="56" rx="3" /><rect x="1296" y="213" width="22" height="86" rx="3" /><rect x="1320" y="232" width="30" height="64" rx="3" /><rect x="1352" y="216" width="20" height="76" rx="3" /><rect x="1374" y="235" width="28" height="54" rx="3" /><rect x="1404" y="215" width="24" height="70" rx="3" /></g>
      <g className="coast__windows"><path d="M1175 283v8M1191 283v8" /><path d="M1199 262v26M1207 262v26" /><path d="M1223 269v16M1235 269v16" /><path d="M1251 237v44M1257 237v44" /><path d="M1273 256v22M1287 256v22" /><path d="M1303 222v52M1311 222v52" /><path d="M1327 241v30M1343 241v30" /><path d="M1359 225v42M1365 225v42" /><path d="M1381 244v20M1395 244v20" /><path d="M1411 224v36M1421 224v36" /></g>
      <path className="coast__far" d="M1440 262c-70 6-150 20-214 26-62 6-88 28-122 50-30 20-38 52-66 76-14 12-36 22-54 32h456Z" />
      <path className="coast__cliff" d="M0 512c130-26 250-30 370-14 126 17 190 44 310 52 130 9 206-22 330-14 150 10 250 38 430 28v56H0Z" />
      <path className="coast__folds" d="M212 498c-8 26-26 40-20 70M350 500c8 26-12 42-4 70M470 516c-4 22-22 36-16 60M1040 540c-6 20-20 30-14 50M96 504c4 24-16 44-10 66" />
      <path className="coast__grass" d="M0 556c170-28 330-12 470 8 170 24 300 22 470 6 170-16 330-18 500 8v42H0Z" />
      <g className="coast__glider"><path d="M640 146c26-20 74-20 100 0-28-8-72-8-100 0Z" /><path d="M644 146l44 40 48-40M670 142l18 44 22-44" /><circle cx="688" cy="191" r="4" /></g>
      <g className="coast__glider coast__glider--far"><path d="M1180 176c14-11 40-11 54 0-15-4-39-4-54 0Z" /><path d="M1182 176l24 22 26-22" /><circle cx="1206" cy="201" r="2.500" /></g>
    </svg>
  );
}

export function CreatorScene({ children, dusk, kite = true, className = "" }: { children: ReactNode; dusk?: boolean; kite?: boolean; className?: string }) {
  return (
    <section className={`coast-scene ${className}`} data-dusk={dusk || undefined}>
      <Coast />
      <div className="coast-scene__copy">{children}</div>
      {kite ? (
        <div className="coast-scene__air">
          <PortraitKite src={creator.photo} alt={creator.name} home={[0.54, 0.36]} hand={[0.235, 0.9]} />
          <span className="coast-scene__holder"><AgentMark name="Bora" character="crest" hue="teal" size={66} follow label={null} /></span>
        </div>
      ) : (
        <div className="coast-scene__crowd" aria-hidden="true">
          <AgentMark name="Scout" character="crest" hue="teal" size={62} follow label={null} />
          <AgentMark name="Echo" character="puff" hue="violet" size={78} follow label={null} />
          <AgentMark name="Pip" character="sprout" hue="pink" size={56} follow label={null} />
        </div>
      )}
    </section>
  );
}
