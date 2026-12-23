// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AnalystScreen } from "../registry/boraui/analyst-screen";
import { FilesScreen, type WorkFile } from "../registry/boraui/files-screen";
import { FlowCanvas, type FlowStep } from "../registry/boraui/flow-canvas";
import { TideChart } from "../registry/boraui/tide-chart";
import { WorkbenchScreen } from "../registry/boraui/workbench-screen";

beforeEach(() => { vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} })); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const shell = { workspace: { name: "Acme" }, nav: [], current: "", onNavigate() {}, title: "Work" };
const steps: FlowStep[] = [{ id: "a", title: "Read", x: 0, y: 0 }, { id: "b", title: "Write", x: 300, y: 0 }, { id: "c", title: "Send", x: 600, y: 0 }];

test("a flow moves and connects with the keyboard, and says what comes next", async () => {
  const [onMove, onLink] = [vi.fn(), vi.fn()];
  render(<FlowCanvas label="Flow" steps={steps} links={[{ from: "a", to: "b", label: "Always" }]} onMove={onMove} onLink={onLink} onSelect={() => {}} />);
  const read = screen.getByRole("button", { name: /^Read.*Then Always, Write/ });
  read.focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(onMove).toHaveBeenLastCalledWith("a", { x: 12, y: 0 });
  await userEvent.click(screen.getByRole("button", { name: "Connect Write" }));
  await userEvent.click(screen.getByRole("button", { name: /^Send/ }));
  expect(onLink).toHaveBeenCalledWith("b", "c");
  await userEvent.click(screen.getByRole("button", { name: "Connect Read" }));
  await userEvent.click(screen.getByRole("button", { name: /^Write/ }));
  expect(onLink).toHaveBeenCalledTimes(1);
});

test("a stuck step offers its choices", async () => {
  const onClick = vi.fn();
  render(<FlowCanvas label="Flow" links={[]} steps={[{ ...steps[0], status: "waiting", ask: { text: "Where is it?", choices: [{ label: "In Drive", onClick }] } }]} />);
  await userEvent.click(screen.getByRole("button", { name: "In Drive" }));
  expect(onClick).toHaveBeenCalledOnce();
});

test("the tide reads points, chooses a stretch with Shift and asks about it", async () => {
  const onAsk = vi.fn();
  render(<TideChart label="Sales" data={[1, 5, 3, 4].map((value, i) => ({ label: `W${i}`, value, before: 2 }))} onAsk={onAsk} names={{ now: "Now", before: "Then" }} />);
  screen.getByRole("group", { name: /Sales/ }).focus();
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  expect(screen.getByRole("status").textContent).toBe("W1: 5, Then 2");
  await userEvent.keyboard("{Shift>}{ArrowRight}{ArrowRight}{/Shift}");
  await userEvent.click(screen.getByRole("button", { name: "Ask about W1 to W3" }));
  expect(onAsk).toHaveBeenCalledWith({ from: 1, to: 3 });
  expect(within(screen.getByRole("table", { hidden: true })).getAllByRole("row", { hidden: true })).toHaveLength(5);
});

test("the analyst keeps an answer in the report and takes it out", async () => {
  function Host() { const [kept, onKeep] = useState<string[]>([]); return <AnalystScreen shell={shell} kept={kept} onKeep={onKeep} chat={{ onSend() {}, messages: [{ id: "m", from: "assistant", parts: [{ type: "view", id: "v", title: "Sales", node: <p>The chart</p> }] }] }} />; }
  render(<Host />);
  const report = screen.getByRole("region", { name: "Report" });
  await userEvent.click(screen.getByRole("button", { name: "Keep Sales in the report" }));
  within(report).getByText("The chart");
  await userEvent.click(screen.getByRole("button", { name: "Take Sales out" }));
  expect(within(report).queryByText("The chart")).toBeNull();
});

test("files are found by who touched them, and uploads arrive", async () => {
  const files: WorkFile[] = [
    { id: "1", name: "Plan", kind: "document", by: { name: "Writer", agent: true }, did: "Wrote it", day: "Today" },
    { id: "2", name: "Photo", kind: "image", by: { name: "Marta" }, did: "Took it", day: "Monday" },
  ];
  const onUpload = vi.fn();
  const { container } = render(<FilesScreen shell={shell} folders={[]} files={files} onOpenFile={() => {}} onOpenFolder={() => {}} onNewFolder={() => {}} onUpload={onUpload} />);
  await userEvent.click(screen.getByRole("radio", { name: "Agents" }));
  expect(screen.queryByText("Photo")).toBeNull();
  await userEvent.click(screen.getByRole("radio", { name: "Everyone" }));
  await userEvent.type(screen.getByRole("searchbox"), "marta");
  screen.getByText("Photo");
  expect(screen.queryByText("Plan")).toBeNull();
  fireEvent.change(container.querySelector("input[type=file]")!, { target: { files: [new File(["x"], "a.txt")] } });
  expect(onUpload.mock.calls[0][0][0].name).toBe("a.txt");
});

test("the edge of the workbench moves within its limits",  () => {
  const { container } = render(<WorkbenchScreen shell={shell} chat={{ messages: [], onSend() {} }} stage={<p>Stage</p>} stageLabel="Page" />);
  const edge = container.querySelector<HTMLElement>("[role=separator]")!;
  for (let i = 0; i < 8; i++) fireEvent.keyDown(edge, { key: "ArrowLeft" });
  expect(edge.getAttribute("aria-valuenow")).toBe("300");
});
