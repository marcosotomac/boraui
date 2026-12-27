"use client";

import { soundNames } from "../registry/boraui/ui-sound";

/** The names live in client code, so they are counted there. */
export function SoundCount() {
  return <>{soundNames.length}</>;
}
