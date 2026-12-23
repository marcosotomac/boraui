// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AgentFlock } from "../registry/boraui/agent-flock";
import { AgentRouter } from "../registry/boraui/agent-router";
import { AgentWatch } from "../registry/boraui/agent-watch";
import { CrewSidebar } from "../registry/boraui/crew-sidebar";
import { HatchScreen } from "../registry/boraui/hatch-screen";
import { JobLine } from "../registry/boraui/job-line";
import { LogoBreeze } from "../registry/boraui/logo-breeze";
import { SetupScreen } from "../registry/boraui/setup-screen";

beforeEach(() => { vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} })); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

test("a flock says who needs you before anything else", async () => {
  const members = [{ id: "a", name: "Gemini", task: "Draw", status: "running" as const }, { id: "b", name: "Cursor", task: "Build", status: "waiting" as const }];
  render(<AgentFlock title="Prices" lead={{ name: "Claude" }} members={members} />);
  const head = screen.getByRole("button", { name: /Prices.*Cursor needs you/ });
  expect(head.getAttribute("aria-expanded")).toBe("false");
  await userEvent.click(head);
  expect(head.getAttribute("aria-expanded")).toBe("true");
});

test("the watched agent takes Y and N only from its own card", async () => {
  const [onAllow, onDeny] = [vi.fn(), vi.fn()];
  render(<AgentWatch agent="Publisher" job="Release" status="waiting" steps={[{ title: "Read" }]} total={3} ask={{ command: "gh release", onAllow, onDeny }} />);
  screen.getByRole("img", { name: "1 of 3 steps done" });
  await userEvent.keyboard("y");
  expect(onAllow).not.toHaveBeenCalled();
  const card = screen.getByRole("article", { name: "Publisher: Release" });
  card.focus();
  await userEvent.keyboard("n");
  expect(onDeny).toHaveBeenCalledTimes(1);
  await userEvent.click(screen.getByRole("button", { name: /Allow/ }));
  expect(onAllow).toHaveBeenCalledTimes(1);
  expect(document.activeElement).toBe(card);
});

test("the line shows five jobs and counts the rest", () => {
  const waiting = Array.from({ length: 8 }, (_, i) => ({ id: `${i}`, title: `Job ${i}` }));
  render(<JobLine label="Emails" waiting={waiting} workers={[{ id: "w", name: "Claude", job: { id: "x", title: "Answer Hooli" } }, { id: "v", name: "Kimi" }]} done={4} />);
  expect(within(screen.getByRole("list", { name: "In line" })).getAllByRole("listitem")).toHaveLength(5);
  screen.getByText("and 3 more");
  screen.getByText("Answer Hooli");
  screen.getByText("Free");
});

test("a letter on the wrong desk can be moved", async () => {
  const onCorrect = vi.fn();
  Object.assign(HTMLElement.prototype, { showPopover() {}, hidePopover() {} });
  render(<AgentRouter router="Postman" letters={[{ id: "1", title: "Refund", from: "Maria", desk: "help", sure: 0.6 }]} desks={[{ id: "help", name: "Helper", note: "Things" }, { id: "money", name: "Billing", note: "Money" }]} onCorrect={onCorrect} />);
  expect(screen.getByRole("status").textContent).toBe("Refund: to Helper, 60% sure");
  await userEvent.click(screen.getByRole("button", { name: "Move Refund" }));
  await userEvent.click(screen.getByRole("menuitem", { name: "It’s for Billing", hidden: true }));
  expect(onCorrect).toHaveBeenCalledWith("1", "money");
});

test("every logo can be read when nothing moves", () => {
  render(<LogoBreeze label="Apps" items={[{ name: "Slack", logo: null }, { name: "Gmail", logo: null }]} />);
  screen.getByRole("group", { name: "Apps" });
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
});

test("the sidebar puts agents to sleep and reads hours with the arrows", async () => {
  const onToggle = vi.fn();
  render(<CrewSidebar workspace={{ name: "Acme" }} nav={[]} current="" onNavigate={() => {}} agents={[{ id: "s", name: "Support", note: "Busy", apps: ["gmail"], on: true }]} onToggle={onToggle} hours={[{ label: "Nine", runs: 4 }, { label: "Ten", runs: 9, failed: 1 }]} />);
  await userEvent.click(screen.getByRole("switch", { name: "Support is working" }));
  expect(onToggle).toHaveBeenCalledWith("s", false);
  screen.getByRole("group", { name: /13 runs, 1 failed/ }).focus();
  await userEvent.keyboard("{End}");
  expect(screen.getByRole("status").textContent).toBe("9 runs, 1 failed");
});

test("an assistant hatches only from a site that opened", async () => {
  const onLearn = vi.fn((site: string) => (site.startsWith("no") ? Promise.reject(new Error()) : Promise.resolve(12)));
  const onFinish = vi.fn();
  render(<HatchScreen brand="Acme" onLearn={onLearn} tones={[{ id: "warm", label: "Warm", sample: "Of course!" }, { id: "short", label: "Short", sample: "Yes." }]} onAsk={async () => "You have 30 days."} onFinish={onFinish} />);
  const next = () => screen.getByRole("button", { name: "Continue" }) as HTMLButtonElement;
  const site = screen.getByRole("textbox", { name: "Address of a site" });
  await userEvent.type(site, "hello{Enter}");
  screen.getByText("Write an address like acme.com");
  await userEvent.clear(site);
  await userEvent.type(site, "nope.com{Enter}");
  await screen.findByText(/nope\.com didn’t open/);
  expect(next().disabled).toBe(true);
  await userEvent.type(site, "https://www.Acme.com/{Enter}");
  await screen.findByText("12 pages");
  expect(onLearn).toHaveBeenLastCalledWith("acme.com");
  await userEvent.click(next());
  await userEvent.click(screen.getByRole("radio", { name: "Short" }));
  screen.getByText("Yes.");
  await userEvent.click(next());
  await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "Nube");
  await userEvent.click(next());
  await userEvent.type(screen.getByRole("textbox", { name: "Your question" }), "Returns?{Enter}");
  await waitFor(() => expect(screen.getByRole("status").textContent).toContain("You have 30 days."));
  await userEvent.click(screen.getAllByRole("button").at(-1)!);
  expect(onFinish).toHaveBeenCalledWith(expect.objectContaining({ name: "Nube", tone: "short", sites: ["acme.com"] }));
});

test("the climb takes the keyboard to each new step", async () => {
  function Climb() {
    const [at, setAt] = useState(0);
    return <SetupScreen title="Up" at={at} onMove={setAt} steps={[{ id: "a", label: "Name", title: "Your name?", description: "Short.", content: null }, { id: "b", label: "People", title: "Who else?", description: "Friends.", content: null, optional: true, ready: undefined }]} arrival={<p>Nice view</p>} />;
  }
  render(<Climb />);
  expect((screen.getByRole("button", { name: "People" }) as HTMLButtonElement).disabled).toBe(true);
  await userEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(document.activeElement).toBe(screen.getByRole("region", { name: "Who else?" }));
  await userEvent.click(screen.getByRole("button", { name: "Later" }));
  screen.getByText("Nice view");
  await userEvent.click(screen.getByRole("button", { name: "Name" }));
  screen.getByText("Your name?");
});
