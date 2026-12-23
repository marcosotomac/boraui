// Talks to the MCP server the way a coding agent does: a process, one JSON message per line.
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { components } from "../content/components";

const server = spawn(process.execPath, ["mcp/server.mjs"], { cwd: join(import.meta.dirname, "..") });
const waiting = new Map<number, (message: any) => void>();
let last = 0;
beforeAll(() => createInterface({ input: server.stdout }).on("line", (line) => { const message = JSON.parse(line); waiting.get(message.id)?.(message); }));
afterAll(() => void server.kill());
const send = (method: string, params?: unknown) => new Promise<any>((done) => { waiting.set(++last, done); server.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: last, method, params })}\n`); });
const call = async (name: string, args: unknown) => (await send("tools/call", { name, arguments: args })).result;
const say = async (name: string, args: unknown) => (await call(name, args)).content[0].text as string;

describe("MCP server", () => {
  it("introduces itself and offers read-only tools", async () => {
    expect((await send("initialize", { protocolVersion: "2025-06-18" })).result).toMatchObject({ protocolVersion: "2025-06-18", serverInfo: { name: "boraui" } });
    expect((await send("initialize", { protocolVersion: "1999-01-01" })).result.protocolVersion).toBe("2025-11-25");
    const { tools } = (await send("tools/list")).result;
    expect(tools).toHaveLength(5);
    for (const tool of tools) expect(tool.annotations.readOnlyHint, tool.name).toBe(true);
  });

  it.each([
    ["approve a refund before the agent sends it", "approval-card"],
    ["landing page", "launch-page"],
    ["connect integrations like gmail", "apps-screen"],
    ["pick which model to use", "model-picker"],
    ["sidebar layout for my app", "app-shell"],
    ["agent thinking", "reasoning"],
    ["undo an email before it leaves", "soft-send"],
    ["who is working right now", "agent-presence"],
    ["watch an agent use a browser", "live-screen"],
    ["citations in an answer", "sources"],
    ["dropdown", "menu"],
    ["modal", "dialog"],
  ])("finds a piece for %j", async (need, expected) => {
    const names = [...(await say("find_components", { need })).matchAll(/^- \*\*([\w-]+)/gm)].map((match) => match[1]);
    expect(names.slice(0, 3)).toContain(expected);
  });

  it("returns a reference with the types its data needs", async () => {
    const text = await say("get_component", { name: "MailScreen" });
    expect(text).toContain("npx shadcn@latest add marcosotomac/boraui/mail-screen");
    expect(text).toContain("export type Mail = {");
    expect(text).toContain("Installing it also adds:");
  });

  it("can read and show every component", async () => {
    for (const { slug } of components) {
      expect((await call("get_component", { name: slug })).isError, slug).toBeUndefined();
      expect((await call("see_component", { name: slug })).content[0].type, `picture of ${slug}`).toBe("image");
    }
  });

  it("explains mistakes instead of failing", async () => {
    expect(await call("get_component", { name: "approval" })).toMatchObject({ isError: true });
    expect(await say("get_component", { name: "approval" })).toContain("approval-card");
    expect(await say("find_components", { need: "zzzz" })).toContain("Nothing in BoraUI matches");
    expect((await send("tools/call", { name: "constructor" })).error.code).toBe(-32602);
    expect((await send("nope")).error.code).toBe(-32601);
  });

  it("reads a project before installing", async () => {
    const path = mkdtempSync(join(tmpdir(), "bora-"));
    expect(await say("check_project", { path })).toContain("No package.json");
    writeFileSync(join(path, "package.json"), JSON.stringify({ dependencies: { react: "^18.2.0" } }));
    const text = await say("check_project", { path, want: ["tool-call", "message"] });
    expect(text).toContain("needs 19");
    expect(text).toContain("shadcn@latest init");
    expect(text).toContain("add marcosotomac/boraui/tool-call marcosotomac/boraui/message");
  });
});
