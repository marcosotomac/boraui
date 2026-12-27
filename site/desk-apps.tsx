import { lazy, Suspense, type ReactNode } from "react";
import type { MacWindow } from "../registry/boraui/mac-desktop";
import { HeliumIcon, RexIcon, T3Icon, TailscaleIcon } from "./mac-icons";

const Rex = lazy(() => import("./mac-apps").then((all) => ({ default: all.RexApp })));
const T3 = lazy(() => import("./mac-apps").then((all) => ({ default: all.T3App })));
const Tailscale = lazy(() => import("./mac-apps").then((all) => ({ default: all.TailscaleApp })));
const Helium = lazy(() => import("./mac-apps").then((all) => ({ default: all.HeliumApp })));
const late = (app: ReactNode) => <Suspense>{app}</Suspense>;

/** The apps that live in the dock of every Mac here. Each one loads the first time it opens. */
export function deskApps({ closed = ["helium", "t3", "rex", "tailscale"] }: { closed?: string[] } = {}): MacWindow[] {
  const apps: MacWindow[] = [
    { id: "helium", app: "Helium", icon: <HeliumIcon />, width: 1080, height: 680, children: late(<Helium />) },
    { id: "rex", app: "Rex", icon: <RexIcon />, width: 980, height: 600, children: late(<Rex />) },
    { id: "t3", app: "T3 Code", icon: <T3Icon />, width: 1080, height: 680, children: late(<T3 />) },
    { id: "tailscale", app: "Tailscale", icon: <TailscaleIcon />, width: 360, height: 560, children: late(<Tailscale />) },
  ];
  return apps.map((app) => ({ ...app, tile: "none", bare: true, closed: closed.includes(app.id) }));
}
