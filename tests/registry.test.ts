import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { components } from "../content/components.ts";

const source = (name: string) => readFileSync(`registry/boraui/${name}.tsx`, "utf8");

test("every component file is documented, and the other way around", () => {
  const files = readdirSync("registry/boraui").map((file) => file.replace(".tsx", "")).sort();
  expect(components.map((c) => c.slug).sort()).toEqual(files);
});

test("components only import React and each other", () => {
  const known = new Set(components.map((c) => `./${c.slug}`));
  for (const { slug } of components) {
    const imports = [...source(slug).matchAll(/from "([^"]+)"/g)].map((m) => m[1]);
    expect(imports.filter((i) => i !== "react" && !known.has(i)), slug).toEqual([]);
  }
});

test("every themed component carries the same tokens, and only uses those that exist", () => {
  const blocks = components.map((c) => source(c.slug)).filter((text) => text.includes("/* bora tokens"));
  const tokens = blocks.map((text) => /bora tokens.*?--_ease[^\n]*.*?^}$.*?^}$/ms.exec(text)![0].replace(/:where[^{]*/, ""));
  expect(new Set(tokens).size).toBe(1);
  for (const { slug } of components) {
    const text = source(slug);
    // What renders inside a Desk Frame reads the frame's variables
    const around = text.includes('from "./desk-frame"') ? source("desk-frame") : "";
    const defined = new Set([...(text + around).matchAll(/(--_[\w-]+)"?:/g)].map((m) => m[1]));
    const used = [...text.matchAll(/var\((--_[\w-]+)\)/g)].map((m) => m[1]);
    if (!slug.startsWith("illustration-")) expect(used.filter((name) => !defined.has(name)), slug).toEqual([]);
  }
});

// Styles stay on the page after client navigation, so a shared class name breaks the next piece you open
test("no two pieces own the same class or keyframes", () => {
  const slugs = components.map((c) => c.slug);
  const text = Object.fromEntries(slugs.map((slug) => [slug, source(slug)]));
  const uses = (slug: string): string[] => [...text[slug].matchAll(/from "\.\/([\w-]+)"/g)].flatMap(([, dep]) => [dep, ...uses(dep)]);
  const owners: Record<string, string[]> = {};
  for (const slug of slugs) {
    const names = [...text[slug].matchAll(/^\s*\.(bora-[\w-]+) \{/gm)].map((m) => `.${m[1]}`);
    const frames = [...text[slug].matchAll(/@keyframes ([\w-]+)/g)].map((m) => `@${m[1]}`);
    for (const name of new Set([...names, ...frames])) (owners[name] ??= []).push(slug);
  }
  const clashes = Object.entries(owners)
    .map(([name, all]) => [name, all.filter((slug) => !uses(slug).some((dep) => all.includes(dep)))] as const)
    .filter(([, all]) => all.length > 1);
  expect(clashes).toEqual([]);
});

test("motion can always be turned off", () => {
  for (const { slug } of components) {
    const text = source(slug);
    if (/animation: |animation-name|transform \d+ms/.test(text) && !slug.startsWith("illustration-")) expect(text, slug).toContain("prefers-reduced-motion");
  }
});

test("the skill and llms.txt are up to date", () => {
  execFileSync("node", ["scripts/generate.ts", "--check"]);
});
