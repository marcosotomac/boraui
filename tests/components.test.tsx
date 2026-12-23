import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { ApprovalCard } from "../registry/boraui/approval-card";
import { Button } from "../registry/boraui/button";
import { ToolCall } from "../registry/boraui/tool-call";

afterEach(cleanup);

test("a loading button ignores clicks, blocks submit and keeps focus", async () => {
  const click = vi.fn();
  const submit = vi.fn((event) => event.preventDefault());
  const view = (loading: boolean) => (
    <form onSubmit={submit}>
      <Button type="submit" loading={loading} onClick={click}>Save</Button>
    </form>
  );
  const { rerender } = render(view(false));
  const button = screen.getByRole("button", { name: "Save" });
  button.focus();
  rerender(view(true));
  await userEvent.click(button);
  expect(click).not.toHaveBeenCalled();
  expect(submit).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(button);
});

test("a tool call opens its details and shows JSON", async () => {
  render(<ToolCall title="Search" status="success" durationMs={840} input={{ q: "x" }} />);
  const row = screen.getByRole("button", { name: /Search.*done.*840 ms/ });
  expect(row.getAttribute("aria-expanded")).toBe("false");
  await userEvent.click(row);
  expect(row.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByText(/"q": "x"/)).toBeTruthy();
});

test("a failed tool call shows why while closed, and retries", async () => {
  const retry = vi.fn();
  render(<ToolCall title="Send" status="error" error="No answer" onRetry={retry} />);
  expect(screen.getByText("No answer")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Retry Send" }));
  expect(retry).toHaveBeenCalledOnce();
});

test("a tool call survives circular data and formats minutes", () => {
  const loop: Record<string, unknown> = {};
  loop.self = loop;
  render(<ToolCall title="Odd" status="success" durationMs={59_990} output={loop} />);
  expect(screen.getByText("1m 00s")).toBeTruthy();
});

test("a running tool call renders on the server without a clock", () => {
  expect(renderToString(<ToolCall title="Read" status="running" startedAt={1} />)).not.toContain("bora-tool__time\"");
});

test("an approval sends one answer on a double click, then moves focus to the result", async () => {
  let finish = () => {};
  const approve = vi.fn((_: { remember: boolean }) => new Promise<void>((resolve) => (finish = resolve)));
  render(<ApprovalCard title="Deploy?" rememberLabel="Always" onApprove={approve} onDeny={() => {}} />);
  await userEvent.click(screen.getByLabelText("Always"));
  await userEvent.dblClick(screen.getByRole("button", { name: "Approve" }));
  expect(approve).toHaveBeenCalledOnce();
  expect(approve).toHaveBeenCalledWith({ remember: true });
  finish();
  const result = await screen.findByText("Approved");
  expect(document.activeElement).toBe(result);
});

test("an approval that can't be saved stays open and can be retried", async () => {
  const approve = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(undefined);
  render(<ApprovalCard title="Deploy?" onApprove={approve} onDeny={() => {}} />);
  const button = screen.getByRole("button", { name: "Approve" });
  await userEvent.click(button);
  expect(await screen.findByRole("alert")).toBeTruthy();
  await userEvent.click(button);
  expect(await screen.findByText("Approved")).toBeTruthy();
});

test("a controlled approval only follows its status", async () => {
  const deny = vi.fn();
  const props = { title: "Deploy?", onApprove: () => {}, onDeny: deny };
  const { rerender } = render(<ApprovalCard {...props} status="pending" />);
  await userEvent.click(screen.getByRole("button", { name: "Deny" }));
  expect(deny).toHaveBeenCalledOnce();
  expect(screen.queryByText("Denied")).toBeNull();
  rerender(<ApprovalCard {...props} status="expired" />);
  expect(screen.queryByRole("button")).toBeNull();
});
