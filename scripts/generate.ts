// Writes registry.json, the props, the skill references, the MCP catalog and llms.txt. `--check` only compares.
// Sources: content/components.ts and the prop comments in registry/boraui/*.tsx.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { isWide } from "../content/sections.ts";
import { components, kinds, REPO, type Kind } from "../content/components.ts";

type Prop = { name: string; type: string; optional: boolean; note: string };

const source = (slug: string) => readFileSync(`registry/boraui/${slug}.tsx`, "utf8");
const pascal = (slug: string) => slug.split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join("");
/** The names a file exports as components, so usage examples get a correct import. */
const exportsOf = (slug: string) => [...source(slug).matchAll(/^export function ([A-Za-z]+)/gm)].map((m) => m[1]);

/** Reads `export type XProps = ... { ... };` where each prop sits on its own line. */
function readProps(slug: string): Prop[] {
  const name = slug === "toast" ? "ToastOptions" : slug === "sources" ? "SourcesProps" : `${pascal(slug)}Props`;
  const match = new RegExp(`^export type ${name}(?:<[^\\n]*?>)? = ([^\\n]*?)\\{(.*?)^\\};`, "ms").exec(source(slug));
  if (!match) return [];
  const props: Prop[] = [];
  let note = "";
  for (const line of match[2].split("\n")) {
    const comment = /^ {2}\/\*\* (.*) \*\/$/.exec(line);
    const prop = /^ {2}([a-zA-Z0-9]+)(\?)?: (.*);$/.exec(line);
    if (comment) note = comment[1];
    else if (prop) {
      props.push({ name: prop[1], optional: Boolean(prop[2]), type: prop[3], note });
      note = "";
    } else if (line.trim()) throw new Error(`${slug}: can't read the prop "${line.trim()}". Keep each prop on one line.`);
  }
  return props.filter((prop) => prop.name !== "className");
}

type Exported = { name: string; text: string; from: string };

/** Every `export type` of a file, whole. `keyof typeof x` is written out, because the names are what a reader needs. */
function readTypes(slug: string): Exported[] {
  const text = source(slug);
  return [...text.matchAll(/^export type (\w+)/gm)].map((match) => {
    let depth = 0;
    let end = match.index;
    for (; end < text.length; end++) {
      const char = text[end];
      if ("{[(<".includes(char)) depth++;
      else if ("}])".includes(char) || (char === ">" && text[end - 1] !== "=")) depth--;
      else if (char === ";" && depth === 0) break;
    }
    const written = text.slice(match.index, end + 1).replace(/keyof typeof (\w+)/, (whole, name) => {
      const body = new RegExp(`^const ${name} = \\{\\n(.*?)^\\}`, "ms").exec(text)?.[1];
      const keys = [...(body ?? "").matchAll(/^ {2}"?([\w-]+)"?:/gm)].map((key) => `"${key[1]}"`);
      return keys.length ? keys.join(" | ") : whole;
    });
    return { name: match[1], text: written, from: slug };
  });
}

/** The types someone needs to call a component, followed through the files it imports. */
function typesFor(slug: string): Exported[] {
  const every = components.flatMap((c) => allTypes[c.slug]);
  const own = allTypes[slug];
  const found: Exported[] = [];
  const seen = new Set<string>();
  const follow = (text: string, near: string) => {
    for (const [word] of text.matchAll(/\b[A-Z]\w+\b/g)) {
      if (seen.has(word)) continue;
      const type = allTypes[near].find((t) => t.name === word) ?? (new RegExp(`\\b${word}\\b[^;]*from "\\./([^"]+)"`).test(source(near)) ? every.find((t) => t.name === word) : undefined);
      if (!type) continue;
      seen.add(word);
      found.push(type);
      follow(type.text.replace(/\/\*\*.*?\*\//g, ""), type.from);
    }
  };
  const main = own.find((type) => type.name === `${pascal(slug)}Props`);
  if (main) seen.add(main.name);
  follow((main ? [main] : own).map((type) => type.text.replace(/\/\*\*.*?\*\//g, "")).join("\n"), slug);
  return found;
}

const allTypes = Object.fromEntries(components.map((c) => [c.slug, readTypes(c.slug)]));
const files: Record<string, string> = {};
const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;
const props = Object.fromEntries(components.map((c) => [c.slug, readProps(c.slug)]));

const importOf = (slug: string, usage: string) => {
  const names = exportsOf(slug).filter((name) => new RegExp(`(<|\\b)${name}\\b`).test(usage));
  return `import { ${names.join(", ")} } from "@/components/boraui/${slug}";`;
};
const imports = Object.fromEntries(components.map((c) => [c.slug, importOf(c.slug, c.usage)]));
files["content/generated.json"] = json({ props, imports });

// Which file holds each example, so a page only downloads its own
files["site/examples/index.json"] = json(Object.fromEntries(readdirSync("site/examples").flatMap((file) => {
  const text = readFileSync(`site/examples/${file}`, "utf8");
  const start = text.search(/^export const \w+: Examples = \{/m);
  if (start < 0) return [];
  return [...text.slice(start, text.indexOf("\n};", start)).matchAll(/^  (?:"([\w-]+)"|(\w+)): \[/gm)].map((key) => [key[1] ?? key[2], file.replace(".tsx", "")]);
})));

files["registry.json"] = json({
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "boraui",
  homepage: `https://github.com/${REPO}`,
  items: components.map((c) => {
    const uses = [...source(c.slug).matchAll(/from "\.\/([^"]+)"/g)].map((m) => m[1]);
    return {
      name: c.slug,
      type: isWide(c.kind) ? "registry:block" : "registry:component",
      title: c.name,
      description: c.description,
      categories: [c.kind],
      ...(uses.length && { registryDependencies: uses.map((slug) => `${REPO}/${slug}`) }),
      files: [{ path: `registry/boraui/${c.slug}.tsx`, type: "registry:component", target: `components/boraui/${c.slug}.tsx` }],
    };
  }),
});

for (const c of components) {
  const types = typesFor(c.slug);
  files[`skills/boraui/references/${c.slug}.md`] = `# ${c.name}

${c.description}

- **Use it when:** ${c.useWhen}
- **Not when:** ${c.avoidWhen}

\`\`\`bash
npx shadcn@latest add ${REPO}/${c.slug}
\`\`\`

\`\`\`tsx
${imports[c.slug]}

${c.usage}
\`\`\`
${props[c.slug].length ? `
## Props

${props[c.slug].map((p) => `- \`${p.name}${p.optional ? "?" : ""}: ${p.type}\`${p.note ? ` ${p.note}` : ""}`).join("\n")}
` : ""}${types.length ? `
## Types

\`\`\`ts
${types.map((t) => (t.from === c.slug ? t.text : `// from "@/components/boraui/${t.from}"\n${t.text}`)).join("\n\n")}
\`\`\`
` : ""}${c.behavior.length ? `
## Good to know

${c.behavior.map((b) => `- ${b}`).join("\n")}
` : ""}`;
}

const byKind = (render: (c: (typeof components)[number]) => string) =>
  (Object.keys(kinds) as Kind[]).map((kind) => `## ${kinds[kind]}\n\n${components.filter((c) => c.kind === kind).map(render).join("\n")}`).join("\n\n");

files["skills/boraui/catalog.md"] = `# Catalog

Read the reference of an item before using it.

${byKind((c) => `- [${c.slug}](references/${c.slug}.md): ${c.description} **When:** ${c.useWhen}`)}
`;

files["public/llms.txt"] = `# BoraUI

> Open-source React components for AI agents and the apps around them. One .tsx file each, styles included, no runtime dependencies besides React 19.

Install: \`npx shadcn@latest add ${REPO}/<name>\`. Files land in components/boraui.
Agent skill: \`npx skills add ${REPO}\`
MCP server: \`npx -y github:${REPO}\`

${byKind((c) => `- [${c.name}](https://github.com/${REPO}/blob/main/skills/boraui/references/${c.slug}.md): ${c.description}`)}
`;

const filesOf = (slug: string, seen = new Set<string>()): string[] => {
  seen.add(slug);
  for (const [, next] of source(slug).matchAll(/from "\.\/([^"]+)"/g)) if (!seen.has(next)) filesOf(next, seen);
  return [...seen];
};
files["mcp/catalog.json"] = json({
  version: JSON.parse(readFileSync(".claude-plugin/plugin.json", "utf8")).version,
  repo: REPO,
  items: components.map((c) => ({ name: c.slug, title: c.name, kind: c.kind, description: c.description, useWhen: c.useWhen, avoidWhen: c.avoidWhen, files: filesOf(c.slug) })),
});

const check = process.argv.includes("--check");
const stale: string[] = [];
for (const [path, text] of Object.entries(files)) {
  let current = "";
  try {
    current = readFileSync(path, "utf8");
  } catch {}
  if (current === text) continue;
  stale.push(path);
  if (!check) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
}
console.log(stale.length ? `${check ? "Out of date" : "Wrote"}: ${stale.length > 5 ? `${stale.length} files` : stale.join(", ")}` : "Up to date");
if (check && stale.length) process.exit(1);
