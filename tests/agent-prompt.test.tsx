import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { agentPrompt, installCommand, referenceUrl } from "../content/agent-prompt";
import { components } from "../content/components";
import { CopyCommand } from "../site/copy-command";

afterEach(cleanup);

test("every handoff has its own reference, install command, example and behavior", () => {
  for (const doc of components) {
    const prompt = agentPrompt(doc);
    expect(prompt).toContain(referenceUrl(doc.slug));
    expect(prompt).toContain(installCommand(doc.slug));
    expect(prompt).toContain(doc.usage);
    for (const note of doc.behavior) expect(prompt).toContain(note);
  }
});

test("a blocked clipboard leaves a selectable prompt and copying can be retried", async () => {
  const user = userEvent.setup();
  const clipboard = vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(new DOMException("Denied", "NotAllowedError"));
  try {
    const prompt = agentPrompt(components[0]);
    render(<CopyCommand prompt command={prompt} />);
    const copy = screen.getByRole("button", { name: "Copy for your agent" });
    await user.click(copy);
    const field = await screen.findByRole("textbox", { name: "Copy the prompt manually" });
    expect((field as HTMLTextAreaElement).value).toBe(prompt);
    await user.click(copy);
    expect(await screen.findByText("Prompt copied")).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(clipboard).toHaveBeenLastCalledWith(prompt);
  } finally {
    clipboard.mockRestore();
  }
});
