import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { AgentConsensus } from "../registry/boraui/agent-consensus";
import { AgentCrew } from "../registry/boraui/agent-crew";
import { ApprovalsScreen } from "../registry/boraui/approvals-screen";
import { ChangeSummary } from "../registry/boraui/change-summary";
import { CheckpointTree } from "../registry/boraui/checkpoint-tree";
import { IllustrationCheckpoint } from "../registry/boraui/illustration-checkpoint";
import { IllustrationConsensus } from "../registry/boraui/illustration-consensus";
import { ModelPicker } from "../registry/boraui/model-picker";
import { RunsScreen } from "../registry/boraui/runs-screen";
import { StaggerList } from "../registry/boraui/stagger-list";
import { TokenFlow } from "../registry/boraui/token-flow";
import { TokenStream } from "../registry/boraui/token-stream";

afterEach(cleanup);

test("checkpoint tree confirms before rewinding and recovers from a failure", async () => {
  const rewind = vi.fn().mockRejectedValueOnce(new Error("branch locked")).mockResolvedValueOnce(undefined);
  render(
    <CheckpointTree
      currentId="cp-2"
      checkpoints={[
        { id: "cp-1", label: "Initial draft", summary: "Clean state" },
        { id: "cp-2", parentId: "cp-1", label: "Added cache", summary: "Broke 2 tests" },
      ]}
      onRewind={rewind}
    />,
  );
  await userEvent.click(screen.getByRole("option", { name: /Initial draft/ }));
  await userEvent.click(screen.getByRole("button", { name: "Rewind here" }));
  expect(rewind).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Confirm rewind" }));
  expect((await screen.findByRole("alert")).textContent).toContain("branch locked");
  await userEvent.click(screen.getByRole("button", { name: "Confirm rewind" }));
  expect(await screen.findByText(/Rewound to “Initial draft”/)).toBeTruthy();
  expect(rewind).toHaveBeenCalledTimes(2);
});

test("agent consensus lets a person switch proposals, handles errors and moves focus to confirmation", async () => {
  const choose = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(undefined);
  render(
    <AgentConsensus
      question="Pick an approach"
      agreement="split"
      proposals={[
        { id: "a", agent: "Alpha", summary: "Keep it static", confidence: 80 },
        { id: "b", agent: "Beta", summary: "Stream incrementally", confidence: 92 },
      ]}
      onChoose={choose}
    />,
  );
  await userEvent.click(screen.getByRole("radio", { name: /Beta/ }));
  await userEvent.click(screen.getByRole("button", { name: "Use selected" }));
  expect((await screen.findByRole("alert")).textContent).toContain("offline");
  await userEvent.click(screen.getByRole("button", { name: "Use selected" }));
  const result = await screen.findByText("Selected Beta’s proposal.");
  expect(choose).toHaveBeenLastCalledWith(expect.objectContaining({ id: "b" }));
  expect(result).toBeTruthy();
});

test("token flow computes totals and cache hit rate, and survives zeros", () => {
  const { rerender } = render(<TokenFlow input={10_000} cached={30_000} reasoning={2_000} output={8_000} ttftMs={320} tokensPerSec={95} cost={0.025} />);
  expect(screen.getByText("50K total")).toBeTruthy();
  expect(screen.getByText("75%")).toBeTruthy();
  expect(screen.getByText("320 ms")).toBeTruthy();
  rerender(<TokenFlow input={0} output={0} />);
  expect(screen.getByText("No tokens recorded yet.")).toBeTruthy();
});

test("model picker filters models with official brands and selects one", async () => {
  const onChange = vi.fn();
  render(
    <ModelPicker
      value="claude"
      onChange={onChange}
      models={[
        { id: "claude", name: "Claude Opus", brand: "claude", provider: "Anthropic", capabilities: ["Reasoning"] },
        { id: "codex", name: "Codex", brand: "codex", provider: "OpenAI", capabilities: ["Code"] },
      ]}
    />,
  );
  const trigger = screen.getByRole("button", { name: /Model: Claude Opus/ });
  expect(trigger.textContent).toContain("Claude Opus");
  await userEvent.click(trigger);
  await userEvent.type(screen.getByLabelText("Search Model"), "codex");
  expect(screen.queryByRole("option", { name: /Claude Opus/ })).toBeNull();
  await userEvent.click(screen.getByRole("option", { name: /Codex/ }));
  expect(onChange).toHaveBeenCalledWith("codex");
});

test("agent crew filters by attention and handles interrupt/resume", async () => {
  const onInterrupt = vi.fn();
  const onResume = vi.fn();
  render(
    <AgentCrew
      members={[
        { id: "1", name: "Lead", role: "Plan", task: "Coordinating", status: "running", model: "Claude Opus", brand: "claude", cost: 0.04 },
        { id: "2", name: "Scout", role: "Search", task: "Timed out", status: "error", cost: 0.01 },
      ]}
      onInterrupt={onInterrupt}
      onResume={onResume}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Stop Lead" }));
  expect(onInterrupt).toHaveBeenCalledWith(expect.objectContaining({ id: "1" }));
  await userEvent.click(screen.getByLabelText("Attention (1)"));
  expect(screen.queryByText("Coordinating")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Retry Scout" }));
  expect(onResume).toHaveBeenCalledWith(expect.objectContaining({ id: "2" }));
});

test("change summary totals lines, filters files and confirms accept", async () => {
  const accept = vi.fn();
  const revert = vi.fn();
  render(
    <ChangeSummary
      files={[
        { file: "src/a.ts", status: "modified", diff: "@@ -1,2 +1,2 @@\n-old\n+new" },
        { file: "src/b.ts", status: "added", diff: "@@ -0,0 +1,2 @@\n+one\n+two" },
        { file: "src/c.ts", status: "deleted", diff: "@@ -1,1 +0,0 @@\n-gone" },
      ]}
      onRevertFile={revert}
      onAcceptAll={accept}
    />,
  );
  expect(screen.getByText("+3")).toBeTruthy();
  expect(screen.getByText("−2")).toBeTruthy();
  await userEvent.type(screen.getByLabelText("Filter changed files"), "b.ts");
  expect(screen.queryByRole("button", { name: "Revert src/a.ts" })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Revert src/b.ts" }));
  expect(revert).toHaveBeenCalledWith("src/b.ts");
  await userEvent.click(screen.getByRole("button", { name: "Accept changes" }));
  expect(accept).toHaveBeenCalledOnce();
  expect(await screen.findByText("All changes accepted.")).toBeTruthy();
});

test("runs screen filters and switches between runs", async () => {
  render(
    <RunsScreen
      runs={[
        { id: "r1", title: "Pricing launch", agent: "Lead", status: "running", started: "1m ago", tasks: [], agents: [], spans: [] },
        { id: "r2", title: "Webhook audit", agent: "Scout", status: "error", started: "9m ago", tasks: [], agents: [], spans: [] },
      ]}
    />,
  );
  expect(screen.getByRole("region", { name: "Pricing launch" })).toBeTruthy();
  await userEvent.click(screen.getByLabelText("Failed"));
  await userEvent.click(screen.getByText("Webhook audit"));
  expect(screen.getByRole("region", { name: "Webhook audit" })).toBeTruthy();
});

test("approvals screen switches tabs between queue, history and rules", async () => {
  const toggle = vi.fn();
  render(
    <ApprovalsScreen
      requests={[{ id: "q1", agent: "Publisher", waiting: "2m", title: "Ship release?" }]}
      history={[{ id: "h1", agent: "Support", action: "Refund $20", decision: "approved", reviewer: "Ana", time: "5m ago" }]}
      rules={[{ id: "rule-1", label: "Approve deploys", enabled: true }]}
      onApprove={() => {}}
      onDeny={() => {}}
      onToggleRule={toggle}
    />,
  );
  await userEvent.click(screen.getByLabelText("History"));
  expect(screen.getByText("Refund $20")).toBeTruthy();
  await userEvent.click(screen.getByLabelText("Rules"));
  await userEvent.click(screen.getByLabelText("Approve deploys"));
  expect(toggle).toHaveBeenCalledWith("rule-1", false);
});

test("token stream appends chunks without losing settled text and renders on the server", () => {
  expect(renderToString(<TokenStream text="Hello" streaming />)).toContain("Hello");
  const { rerender, container } = render(<TokenStream text="Hello" streaming />);
  rerender(<TokenStream text="Hello world" streaming />);
  expect(container.textContent).toBe("Hello world");
  expect(container.querySelectorAll(".bora-stream__chunk")).toHaveLength(1);
});

test("stagger list and illustrations render cleanly on the server", () => {
  const html = renderToString(
    <>
      <StaggerList><span>One</span><span>Two</span></StaggerList>
      <IllustrationCheckpoint label="Rewind" />
      <IllustrationConsensus label="Merge" />
    </>,
  );
  expect(html).toContain("One");
  expect(html).toContain("Rewind");
  expect(html).toContain("Merge");
});
