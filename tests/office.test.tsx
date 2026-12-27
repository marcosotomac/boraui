import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AgentRoom } from "../registry/boraui/agent-room";
import { DateRange } from "../registry/boraui/date-range";
import { FileTree } from "../registry/boraui/file-tree";
import { InboxPanes, type InboxMail } from "../registry/boraui/inbox-panes";
import { ModelCompare } from "../registry/boraui/model-compare";
import { PersonMark } from "../registry/boraui/person-mark";
import { ServerPanel, type Server } from "../registry/boraui/server-panel";
import { TalkRooms } from "../registry/boraui/talk-rooms";
import { muteSounds, playSound, soundInfo, soundNames, soundsMuted } from "../registry/boraui/ui-sound";
import { WaitlistPage } from "../registry/boraui/waitlist-page";
import { WelcomeSteps } from "../registry/boraui/welcome-steps";

beforeEach(() => { vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} })); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const offline = () => Promise.reject(new Error("offline"));

test("dates are chosen with two presses in any order, and applied as text", async () => {
  const apply = vi.fn();
  render(<DateRange value={null} today="2026-12-26" onApply={apply} />);
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Apply" }).disabled).toBe(true);
  const day = (name: string) => screen.getByRole("button", { name });
  const press = async (name: string) => { day(name).focus(); await userEvent.keyboard("{Enter}"); };
  fireEvent.keyDown(day("Saturday, December 26, 2026"), { key: "ArrowUp" });
  fireEvent.keyDown(day("Saturday, December 19, 2026"), { key: "Enter" });
  expect(screen.getByText("Now choose the other end")).toBeTruthy();
  fireEvent.keyDown(day("Saturday, December 19, 2026"), { key: "ArrowLeft" });
  await press("Friday, December 18, 2026");
  await userEvent.click(screen.getByRole("button", { name: "Apply" }));
  expect(apply).toHaveBeenCalledWith({ from: "2026-12-18", to: "2026-12-19" });
});

test("the shortcuts of dates are right at the edges of a month", async () => {
  const apply = vi.fn();
  render(<DateRange value={null} today="2028-03-01" onApply={apply} />);
  await userEvent.click(screen.getByRole("button", { name: "Last month" }));
  await userEvent.click(screen.getByRole("button", { name: "Apply" }));
  expect(apply).toHaveBeenLastCalledWith({ from: "2028-02-01", to: "2028-02-29" });
});

test("a day outside the limits can't be written or pressed", () => {
  render(<DateRange value={{ from: "2026-12-10", to: "2026-12-12" }} today="2026-12-26" max="2026-12-26" onApply={() => {}} />);
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Sunday, December 27, 2026" }).disabled).toBe(true);
  fireEvent.change(screen.getByLabelText("To"), { target: { value: "2027-01-09" } });
  expect(screen.getByLabelText<HTMLInputElement>("To").value).toBe("2026-12-12");
});

const mails: InboxMail[] = ["One", "Two", "Three"].map((subject, i) => ({ id: String(i), from: `Person ${i}`, address: "a@b.example", subject, time: "9:00", body: ["Hello"], unread: true }));
test("the inbox moves with J and K, archives with E and never while writing", async () => {
  const archive = vi.fn(), reply = vi.fn(offline);
  render(<InboxPanes mails={mails} onArchive={archive} onStar={() => {}} onReply={reply} />);
  await userEvent.click(screen.getByRole("button", { name: /Person 0.*One/ }));
  await userEvent.keyboard("j");
  expect(screen.getByRole("heading", { level: 3, name: "Two" })).toBeTruthy();
  const field = screen.getByRole<HTMLTextAreaElement>("textbox", { name: /Reply/ });
  await userEvent.type(field, "see you there");
  expect(archive).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Send" }));
  await waitFor(() => expect(screen.getByRole<HTMLTextAreaElement>("textbox", { name: /Reply/ }).value).toBe("see you there"));
  await userEvent.click(screen.getByRole("button", { name: /Person 1.*Two/ }));
  await userEvent.keyboard("e");
  expect(archive).toHaveBeenCalledWith("1");
});

const server: Server = { id: "gh", name: "GitHub", logo: null, place: "local", on: true, tools: [{ name: "merge", does: "Merges", access: "off" }] };
test("a server changes what a tool may do, and keeps the form when it can't connect", async () => {
  const access = vi.fn();
  render(<ServerPanel servers={[server]} defaultOpen="gh" onToggle={() => {}} onAccess={access} onReconnect={() => {}} onAdd={offline} />);
  await userEvent.click(screen.getByRole("radio", { name: "Ask" }));
  expect(access).toHaveBeenCalledWith("gh", "merge", "ask");
  await userEvent.click(screen.getByRole("button", { name: /Add server/ }));
  const [name, address] = screen.getAllByRole<HTMLInputElement>("textbox");
  await userEvent.type(name, "Docs");
  await userEvent.type(address, "https://mcp.example.com");
  fireEvent.submit(name.form!);
  await waitFor(() => expect(name.form!.textContent).toMatch(/n’t|again|check/i));
  expect(name.value).toBe("Docs");
});

test("the comparison can hide what everyone agrees on", async () => {
  const point = (topic: string, title: string) => ({ topic, title, text: title });
  render(<ModelCompare question="Why?" onContinue={() => {}} answers={[{ id: "a", name: "A", logo: null, points: [point("x", "Same A"), point("y", "Only A")] }, { id: "b", name: "B", logo: null, points: [point("x", "Same B")] }]} />);
  const count = () => document.querySelectorAll("[data-new]").length;
  const before = count();
  await userEvent.click(screen.getByText("Only what differs"));
  expect(count()).not.toBe(before);
});

test("a welcome keeps every answer when people go back", async () => {
  const done = vi.fn();
  render(<WelcomeSteps onDone={done} steps={[{ id: "role", row: "You are", title: "Who?", options: [{ id: "a", label: "Builder" }, { id: "b", label: "Seller" }] }, { id: "apps", row: "You use", title: "Which?", many: true, options: [{ id: "x", label: "Slack" }, { id: "y", label: "Gmail" }] }]} />);
  await userEvent.click(screen.getByRole("radio", { name: "Seller" }));
  await userEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Which?" }));
  await userEvent.click(screen.getByRole("checkbox", { name: "Slack" }));
  await userEvent.click(screen.getByRole("checkbox", { name: "Gmail" }));
  await userEvent.click(screen.getByRole("button", { name: "Back" }));
  expect(screen.getByRole<HTMLInputElement>("radio", { name: "Seller" }).checked).toBe(true);
  await userEvent.click(screen.getByRole("button", { name: "Continue" }));
  await userEvent.click(screen.getByRole("button", { name: "Finish" }));
  expect(done).toHaveBeenCalledWith({ role: ["b"], apps: ["x", "y"] });
  await screen.findByRole("heading", { name: "All set" });
});

test("a talk clears its count when opened and gives the text back if it fails", async () => {
  const send = vi.fn(offline);
  function Rooms() {
    const [unread, setUnread] = useState(3);
    return <TalkRooms onSend={send} onOpen={() => setUnread(0)} defaultRoom="a" rooms={[{ id: "a", name: "Ana Ruiz", time: "9:00", messages: [] }, { id: "b", name: "Leo Vidal", time: "9:00", unread, messages: [{ id: "1", from: "Leo Vidal", text: "Hi", time: "9:00" }] }]} />;
  }
  Element.prototype.scrollTo ??= () => {};
  render(<Rooms />);
  await userEvent.click(within(screen.getByRole("list")).getByRole("button", { name: /Leo Vidal/ }));
  expect(screen.queryByLabelText("3 unread")).toBeNull();
  await userEvent.type(screen.getByRole("textbox", { name: "Write to Leo Vidal" }), "Hello{Enter}");
  await screen.findByRole("alert");
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Write to Leo Vidal" }).value).toBe("Hello");
});

test("joining the list says which number you are, and can be tried again", async () => {
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  const join = vi.fn<(email: string) => Promise<number>>().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(1300);
  render(<WaitlistPage brand="Faro" title="Night desk" text="Soon" count={1247} onJoin={join} />);
  await userEvent.type(screen.getByRole("textbox", { name: "Your email" }), "ana@example.com{Enter}");
  await screen.findByRole("alert");
  await act(async () => { await userEvent.click(screen.getByRole("button", { name: "Join the list" })); });
  expect((await screen.findByRole("status")).textContent).toMatch("1,300");
});

test("the same name always has the same mark", () => {
  const face = (name: string) => { const { container, unmount } = render(<PersonMark name={name} />); const html = container.querySelector("svg")!.innerHTML.replace(/id="[^"]*"|url\([^)]*\)/g, ""); unmount(); return html; };
  expect(face("Marta Quispe")).toBe(face("Marta Quispe"));
  expect(face("Marta Quispe")).not.toBe(face("Leo Vidal"));
});

test("sounds stay quiet when muted, and every one says what it is for", async () => {
  muteSounds(true);
  expect(soundsMuted()).toBe(true);
  expect(await playSound("send")).toBeFalsy();
  muteSounds(false);
  for (const name of soundNames) expect(soundInfo(name).use, name).toBeTruthy();
});

test("the file tree opens with the arrows and finds a file by its name", async () => {
  const open = vi.fn();
  render(<FileTree onOpen={open} value="b.ts" items={[{ id: "app", name: "app", items: [{ id: "app/page.tsx", name: "page.tsx", removed: 3 }] }, { id: "b.ts", name: "b.ts" }]} />);
  act(() => screen.getByRole("treeitem", { name: "app" }).focus());
  await userEvent.keyboard("{ArrowRight}{ArrowDown}{Enter}");
  expect(open).toHaveBeenLastCalledWith("app/page.tsx");
  expect(screen.getByRole("treeitem", { name: "page.tsx, 3 removed" }).getAttribute("aria-level")).toBe("2");
  await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
  expect(screen.queryByRole("treeitem", { name: /page/ })).toBeNull();
  await userEvent.keyboard("b{Enter}");
  expect(open).toHaveBeenLastCalledWith("b.ts");
});

test("the room says who needs you, and tells who was picked", async () => {
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  const pick = vi.fn();
  render(<AgentRoom onSelect={pick} agents={[{ id: "a", name: "Lead", status: "running" }, { id: "b", name: "Publisher", status: "waiting", activity: "Can I publish?" }]} />);
  expect(screen.getByRole("status").textContent).toBe("Publisher needs you: Can I publish?");
  await userEvent.click(screen.getByRole("button", { name: /Lead/ }));
  expect(pick.mock.lastCall![0].id).toBe("a");
});
