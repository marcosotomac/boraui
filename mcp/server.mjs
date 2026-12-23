#!/usr/bin/env node
// BoraUI for coding agents, over MCP (stdio). No dependencies and no network: everything it knows is in this repository.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const { version, repo, items } = JSON.parse(read("mcp/catalog.json"));
const bySlug = new Map(items.map((item) => [item.name, item]));
const kinds = [...new Set(items.map((item) => item.kind))];

/** Words people use for things the catalog calls differently. */
const SAME = {
  accept: "approve", authorize: "approve", authorise: "approve", confirm: "approve", permission: "approve autonomy", hitl: "approve", human: "approve person",
  avatar: "face mark", bot: "agent", assistant: "agent chat", mascot: "face mark creature", swarm: "agents team", multiagent: "agents team", orchestrator: "agents team",
  integration: "apps connect", integrations: "apps connect", connector: "apps connect", oauth: "connect sign", login: "sign",
  dashboard: "screen usage clock", analytics: "usage chart", kpi: "numbers usage", cost: "usage tokens", billing: "usage",
  sidebar: "shell navigation", layout: "shell", nav: "shell", navigation: "shell", modal: "dialog", popup: "dialog", dropdown: "menu", select: "menu", palette: "command",
  input: "field composer", textarea: "composer", prompt: "composer", email: "mail", inbox: "mail approval", landing: "launch page", hero: "launch page", 404: "missing page",
  logs: "trace", timeline: "trace clock replay", history: "replay checkpoint", rollback: "checkpoint", undo: "send catch", thinking: "reasoning think", stream: "streaming tokens text",
  notification: "toast", loader: "running shimmer", spinner: "running status", loading: "running shimmer", upload: "attachments dropzone", rag: "documents sources memory", knowledge: "documents memory", citations: "sources",
  browser: "browser live", computer: "browser live", voice: "voice speech", diff: "diff changes", code: "code diff", table: "table", llm: "model", provider: "model",
};
const STOP = new Set("a an and any are as at be by can do for from how i in into is it its my need of on or our so some something that the their them they this to ui use user users want we what when where which who with you your show shows let lets component components react build add make".split(" "));
const stem = (word) => (word.length > 4 ? word.replace(/(ings?|ations?|ed|es|s|al)$/, "") : word);
const words = (text) => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

const field = (value) => new Set(words(value).map(stem));
const index = items.map((item) => ({ item, name: field(`${item.name} ${item.title}`), when: field(item.useWhen), what: field(item.description) }));
/** A word that few components use says more than "agent", which most of them do. */
const rarity = (term) => Math.log(1 + index.length / (1 + index.filter(({ name, when, what }) => name.has(term) || when.has(term) || what.has(term)).length));

function find(need, kind, limit) {
  const asked = [...new Set(words(need).filter((word) => !STOP.has(word)))];
  const terms = new Map(asked.map((word) => [stem(word), 1]));
  for (const word of asked) for (const other of words(SAME[word] ?? "")) if (!terms.has(stem(other))) terms.set(stem(other), 0.8);
  for (const [term, weight] of terms) terms.set(term, weight * rarity(term));
  return index
    .filter(({ item }) => !kind || item.kind === kind)
    .map(({ item, name, when, what }) => {
      let score = 0;
      for (const [term, weight] of terms) score += weight * ((name.has(term) ? 4 : 0) + (when.has(term) ? 2.5 : 0) + (what.has(term) ? 2 : 0));
      return { item, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .slice(0, limit)
    .map(({ item }) => item);
}

const install = (names) => `npx shadcn@latest add ${names.map((name) => `${repo}/${name}`).join(" ")}`;
const text = (value) => ({ content: [{ type: "text", text: value }] });
const wrong = (value) => ({ ...text(value), isError: true });
const line = (item) => `- **${item.name}** (${item.kind}): ${item.description}\n  Use it when: ${item.useWhen}\n  Not when: ${item.avoidWhen}`;

function known(name) {
  const slug = String(name ?? "").trim().replace(/^.*\//, "").replace(/([a-z])([A-Z])/g, "$1-$2").replace(/[\s_]+/g, "-").toLowerCase();
  if (bySlug.has(slug)) return { item: bySlug.get(slug) };
  const near = find(slug.replaceAll("-", " "), undefined, 4).map((item) => item.name);
  return { error: wrong(`There is no "${name}" in BoraUI. ${near.length ? `Close names: ${near.join(", ")}.` : "Search with find_components."}`) };
}

const NAME = { type: "string", description: "The name from find_components, such as \"approval-card\"." };
const GUIDES = { rules: "SKILL.md", theming: "theming.md", checklist: "checklist.md", catalog: "catalog.md" };

const tools = {
  find_components: {
    title: "Find BoraUI components",
    description: "Start here. Describe what the person should see or do, and get the BoraUI pieces that fit, with when to use each one and when not to. Covers chat, tool calls, approvals, agent runs, app shells, whole screens, pages and illustrations.",
    inputSchema: { type: "object", properties: { need: { type: "string", description: "In plain words: \"approve a refund before the agent sends it\"." }, kind: { type: "string", enum: kinds, description: "Leave it out to search everything." }, limit: { type: "integer", minimum: 1, maximum: 20, default: 6 } }, required: ["need"] },
    run({ need, kind, limit = 6 }) {
      if (typeof need !== "string" || !need.trim()) return wrong("Say what you need, for example: { \"need\": \"a chat with an agent\" }.");
      const found = find(need, kinds.includes(kind) ? kind : undefined, Math.min(20, Math.max(1, Number(limit) || 6)));
      if (!found.length) return text(`Nothing in BoraUI matches "${need}". Try other words, or build it with the project's own components following get_guide("rules").\n\nKinds: ${kinds.join(", ")}.`);
      return text(`${found.map(line).join("\n")}\n\nNext: see_component to look at one, get_component before writing any code with it.`);
    },
  },
  get_component: {
    title: "Read a BoraUI component",
    description: "Everything needed to use one component without guessing: install command, example, every prop, every type its data needs, and behavior. Always call it before writing code with a component.",
    inputSchema: { type: "object", properties: { name: NAME, source: { type: "boolean", description: "Also return the source file. Only needed to change the component itself.", default: false } }, required: ["name"] },
    run({ name, source }) {
      const { item, error } = known(name);
      if (error) return error;
      const reference = read(`skills/boraui/references/${item.name}.md`);
      const files = item.files.length > 1 ? `\nInstalling it also adds: ${item.files.slice(1).join(", ")}.\n` : "";
      return text(`${reference}${files}${source ? `\n## Source\n\n\`\`\`tsx\n${read(`registry/boraui/${item.name}.tsx`)}\n\`\`\`\n` : ""}`);
    },
  },
  see_component: {
    title: "Look at a BoraUI component",
    description: "A picture of the component with realistic data. Use it to choose between candidates, or to compare with what you built.",
    inputSchema: { type: "object", properties: { name: NAME }, required: ["name"] },
    run({ name }) {
      const { item, error } = known(name);
      if (error) return error;
      const path = join(root, "mcp/previews", `${item.name}.jpg`);
      if (!existsSync(path)) return text(`There is no picture of ${item.name} yet. ${item.description}`);
      return { content: [{ type: "image", data: readFileSync(path).toString("base64"), mimeType: "image/jpeg" }, { type: "text", text: `${item.title}: ${item.description}` }] };
    },
  },
  get_guide: {
    title: "Read a BoraUI guide",
    description: "\"rules\": workflow and design rules for agent interfaces. \"theming\": match the project's brand. \"checklist\": what to verify before calling it done. \"catalog\": every component in one list.",
    inputSchema: { type: "object", properties: { topic: { type: "string", enum: Object.keys(GUIDES) } }, required: ["topic"] },
    run: ({ topic }) => (Object.hasOwn(GUIDES, topic) ? text(read(`skills/boraui/${GUIDES[topic]}`).replace(/^---\n.*?\n---\n+/s, "")) : wrong(`Topics: ${Object.keys(GUIDES).join(", ")}.`)),
  },
  check_project: {
    title: "Check a project for BoraUI",
    description: "Reads a project folder and says whether it is ready for BoraUI, which pieces it already has, and the exact command for the ones you want. Changes nothing.",
    inputSchema: { type: "object", properties: { path: { type: "string", description: "Absolute path of the folder with package.json." }, want: { type: "array", items: { type: "string" }, description: "Names you plan to install." } }, required: ["path"] },
    run({ path, want = [] }) {
      const folder = resolve(String(path ?? ""));
      const json = (file) => { try { return JSON.parse(readFileSync(join(folder, file), "utf8")); } catch { return undefined; } };
      const pack = json("package.json");
      if (!pack) return wrong(`No package.json in ${folder}. Pass the folder of the app itself.`);
      const react = { ...pack.peerDependencies, ...pack.devDependencies, ...pack.dependencies }.react;
      const major = Number(/\d+/.exec(react ?? "")?.[0]);
      const at = ["components/boraui", "src/components/boraui", "app/components/boraui"].find((dir) => existsSync(join(folder, dir)));
      const have = at ? readdirSync(join(folder, at)).map((file) => file.replace(/\.tsx$/, "")).filter((name) => bySlug.has(name)) : [];
      const checked = (Array.isArray(want) ? want : []).map((name) => known(name));
      const missing = checked.flatMap(({ item }) => (item && !have.includes(item.name) ? [item.name] : []));
      return text([
        !react ? "- React isn't a dependency. BoraUI needs React 19." : major >= 19 ? `- React ${react}: fine.` : major ? `- React ${react}: BoraUI needs 19. Its styles rely on <style precedence>.` : `- React is "${react}": make sure it resolves to 19.`,
        json("components.json") ? "- components.json: found." : "- components.json is missing. Create it first with `npx shadcn@latest init`.",
        have.length ? `- Already in ${at}: ${have.join(", ")}.` : "- No BoraUI pieces yet.",
        ...checked.flatMap(({ error }) => (error ? [`- ${error.content[0].text}`] : [])),
        ...(missing.length ? [`\nInstall:\n\n${install(missing)}`] : checked.length ? ["\nNothing to install."] : []),
      ].join("\n"));
    },
  },
};

const prompts = {
  build: {
    title: "Build an agent interface",
    description: "From a need to a working screen, wired to real data and checked in the browser.",
    arguments: [{ name: "need", description: "What people should be able to see or do.", required: true }],
    text: ({ need }) => `Build this with BoraUI: ${need}\n\n1. Read the project first: its components, tokens and data. Call check_project.\n2. Call find_components with the need, and see_component on the best two or three. Prefer one screen or block that covers it all.\n3. Call get_component on what you chose. Don't guess a prop.\n4. Install it and connect it to the app's real state, including loading, empty, failed and denied.\n5. Call get_guide("checklist") and go through it in the browser, in light, dark and at 390 pixels.\n\nTell me which pieces you used, what data drives each one and what you couldn't check.`,
  },
  review: {
    title: "Review an agent interface",
    description: "Find what is unclear, missing or untrue in an interface people use to work with agents.",
    arguments: [{ name: "target", description: "A file, a folder or a page address.", required: true }],
    text: ({ target }) => `Review ${target} as an interface for working with AI agents. Read get_guide("rules") and get_guide("checklist") first.\n\nLook for: actions an agent takes without a clear yes, states that are missing (failed, denied, expired, empty), progress that isn't real, wording that hides what happens, and anything a keyboard or a phone can't reach.\n\nList what you find by how much it hurts people, with the file and line, and the BoraUI piece that would solve it if there is one. Don't change code yet.`,
  },
};

const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const fail = (code, message) => Object.assign(new Error(message), { code });

/** Answers one request. Throws an error with a JSON-RPC code. */
function handle(method, params = {}) {
  switch (method) {
    case "initialize":
      return {
        protocolVersion: VERSIONS.includes(params.protocolVersion) ? params.protocolVersion : VERSIONS[0],
        capabilities: { tools: {}, prompts: {} },
        serverInfo: { name: "boraui", title: "BoraUI", version },
        instructions: "BoraUI is a React 19 library for interfaces where people work with AI agents. Use it when building or reviewing chats, tool calls, approvals, agent runs, integrations or the app around them. Go find_components, see_component, get_component, then write code. Never guess a prop.",
      };
    case "ping":
      return {};
    case "tools/list":
      return { tools: Object.entries(tools).map(([name, { run, ...tool }]) => ({ name, ...tool, annotations: { readOnlyHint: true, openWorldHint: false } })) };
    case "tools/call":
      if (!Object.hasOwn(tools, params.name)) throw fail(-32602, `Unknown tool: ${params.name}`);
      return tools[params.name].run(params.arguments ?? {});
    case "prompts/list":
      return { prompts: Object.entries(prompts).map(([name, { text: _, ...prompt }]) => ({ name, ...prompt })) };
    case "prompts/get": {
      if (!Object.hasOwn(prompts, params.name)) throw fail(-32602, `Unknown prompt: ${params.name}`);
      const prompt = prompts[params.name];
      const absent = prompt.arguments.find(({ name }) => !params.arguments?.[name]);
      if (absent) throw fail(-32602, `Missing argument: ${absent.name}`);
      return { description: prompt.description, messages: [{ role: "user", content: { type: "text", text: prompt.text(params.arguments) } }] };
    }
    default:
      throw fail(-32601, `Unknown method: ${method}`);
  }
}

function answer(raw) {
  let request;
  try { request = JSON.parse(raw); } catch { return { jsonrpc: "2.0", id: null, error: { code: -32700, message: "That isn't JSON" } }; }
  if (typeof request?.method !== "string") return { jsonrpc: "2.0", id: request?.id ?? null, error: { code: -32600, message: "That isn't a request" } };
  if (request.id === undefined) return; // a notification
  try {
    return { jsonrpc: "2.0", id: request.id, result: handle(request.method, request.params) };
  } catch (error) {
    return { jsonrpc: "2.0", id: request.id, error: { code: error.code ?? -32603, message: error.message } };
  }
}

createInterface({ input: process.stdin }).on("line", (raw) => {
  if (!raw.trim()) return;
  const reply = answer(raw);
  if (reply) process.stdout.write(`${JSON.stringify(reply)}\n`);
});
