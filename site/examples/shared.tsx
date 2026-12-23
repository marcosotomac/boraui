"use client";

import { useEffect, useState, type ReactNode } from "react";

/** The first example of each item is also its preview in the gallery. */
export type Examples = Record<string, [label: string, node: ReactNode][]>;

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Walks through steps of the given lengths, forever. Returns the step and when it began. */
export function useLoop(lengths: number[]): [number, number | undefined] {
  const [state, setState] = useState<{ step: number; at?: number }>({ step: 0 });
  useEffect(() => {
    if (state.at === undefined) {
      setState({ step: 0, at: Date.now() });
      return;
    }
    const timer = setTimeout(() => setState({ step: (state.step + 1) % lengths.length, at: Date.now() }), lengths[state.step]);
    return () => clearTimeout(timer);
  }, [state]);
  return [state.step, state.at];
}
