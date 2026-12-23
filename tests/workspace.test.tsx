import { useState } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { DraftReview } from "../registry/boraui/draft-review";
import { FocusFan } from "../registry/boraui/focus-fan";
import { IllustrationCourier } from "../registry/boraui/illustration-courier";
import { IllustrationGarden } from "../registry/boraui/illustration-garden";
import { SourceImport } from "../registry/boraui/source-import";

afterEach(cleanup);

test("approval keeps edits on failure and prevents a second approval while saving", async () => {
  const pending = Promise.withResolvers<void>();
  const approve = vi.fn().mockRejectedValueOnce(new Error("offline")).mockReturnValueOnce(pending.promise);
  function Review() {
    const [value, setValue] = useState("Hola");
    return <DraftReview destination="gmail" recipient="Inês" value={value} onChange={setValue} onApprove={approve} />;
  }
  render(<Review />);
  const field = screen.getByRole("textbox", { name: "Draft message" });
  await userEvent.type(field, " Inês");
  await userEvent.click(screen.getByRole("button", { name: "Approve draft" }));
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(screen.getByDisplayValue("Hola Inês")).toBe(field);
  await userEvent.type(field, "!");
  await userEvent.dblClick(screen.getByRole("button", { name: "Try again" }));
  expect(approve).toHaveBeenCalledTimes(2);
  expect(approve).toHaveBeenLastCalledWith("Hola Inês!");
  await act(async () => pending.resolve());
  expect(screen.getByRole("status").textContent).toContain("Draft approved");
});

test("file drops keep the first eight supported files and let the user remove one before import", async () => {
  const add = vi.fn();
  render(<SourceImport agent="Scout" onImport={add} />);
  const docs = Array.from({ length: 9 }, (_, i) => new File(["notes"], `nota-ñ-${i}.PDF`));
  const files = [new File(["ignored"], "bad.pdf.exe"), ...docs];
  fireEvent.drop(screen.getByRole("button", { name: /Drop sources/ }), { dataTransfer: { files } });
  expect(screen.getByRole("alert").textContent).toMatch(/Unsupported.*full/);
  expect(screen.getByText("8 of 8 files")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Remove nota-ñ-0.PDF" }));
  await userEvent.click(screen.getByRole("button", { name: "Add sources" }));
  expect(add).toHaveBeenCalledWith(docs.slice(1, 8));
  expect(await screen.findByText("Sources added")).toBeTruthy();
});

test("each fan has independent arrow-key selection", async () => {
  const items = ["Scout", "Echo", "Pip"].map((id) => ({ id, label: id, face: id }));
  function Fan() {
    const [value, setValue] = useState("Echo");
    return <FocusFan label="Agent" items={items} value={value} onChange={setValue} />;
  }
  render(<><Fan /><Fan /></>);
  await userEvent.tab();
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getAllByRole("radio", { checked: true }).map((r) => r.getAttribute("aria-label"))).toEqual(["Pip", "Echo"]);
});

test("the courier and garden respond to keyboard input and expose their selected states", async () => {
  const select = vi.fn();
  render(<><IllustrationCourier /><IllustrationGarden onSelect={select} /></>);
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  expect(screen.getByRole("button", { name: "Night sky", pressed: false })).toBeTruthy();
  await userEvent.tab();
  await userEvent.keyboard(" ");
  expect(screen.getByRole("button", { name: "Gmail", pressed: true })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Slack", pressed: false })).toBeTruthy();
  expect(select).toHaveBeenCalledWith("gmail");
});
