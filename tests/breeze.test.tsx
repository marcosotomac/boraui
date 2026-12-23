import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { DriftList } from "../registry/boraui/drift-list";
import { FoldAway } from "../registry/boraui/fold-away";
import { KiteProgress } from "../registry/boraui/kite-progress";
import { MarkerText } from "../registry/boraui/marker-text";
import { PagePeel } from "../registry/boraui/page-peel";
import { RewriteText } from "../registry/boraui/rewrite-text";
import { SourceTether } from "../registry/boraui/source-tether";
import { WindTabs } from "../registry/boraui/wind-tabs";

beforeEach(() => vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} })));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

test("rewriting keeps the words both versions share", () => {
  const { container, rerender } = render(<RewriteText>We have refunded the order today</RewriteText>);
  const word = (text: string) => [...container.querySelectorAll("[data-word]")].find((el) => el.textContent === text)!;
  const kept = word("refunded");
  rerender(<RewriteText>{"Hello! We refunded your order\ntoday"}</RewriteText>);
  expect(container.querySelector(".bora-rewrite")!.textContent).toBe("Hello! We refunded your order\ntoday");
  expect(word("refunded")).toBe(kept);
  expect(kept.hasAttribute("data-fresh")).toBe(false);
  expect(word("your").hasAttribute("data-fresh")).toBe(true);
  rerender(<RewriteText>{""}</RewriteText>);
  expect(container.querySelector(".bora-rewrite")!.textContent).toBe("");
  rerender(<RewriteText>the the the</RewriteText>);
  expect(container.querySelector(".bora-rewrite")!.textContent).toBe("the the the");
});

test("a drifting list keeps each item, its state and the reading order", async () => {
  const list = (ids: string[]) => <DriftList label="Queue">{ids.map((id) => <input key={id} aria-label={id} />)}</DriftList>;
  const { rerender } = render(list(["a", "b", "c"]));
  await userEvent.type(screen.getByLabelText("c"), "kept");
  rerender(list(["c", "a"]));
  expect(within(screen.getByRole("list", { name: "Queue" })).getAllByRole("textbox").map((el) => el.getAttribute("aria-label"))).toEqual(["c", "a"]);
  expect((screen.getByLabelText("c") as HTMLInputElement).value).toBe("kept");
});

test("the marker finds the exact words, skips what is missing or overlaps, and says why", () => {
  const { container } = render(<MarkerText marks={[{ text: "two (2) days" }, { text: "Cancel", note: "in writing" }, { text: "days" }, { text: "nowhere" }]}>Cancel within two (2) days.</MarkerText>);
  expect([...container.querySelectorAll("mark")].map((el) => el.textContent)).toEqual(["Cancel (in writing)", "two (2) days"]);
});

test("a claim holds on to its source until it is let go", async () => {
  const { container } = render(<SourceTether answer={["It costs ", { text: "$20", source: "sheet" }, " and starts ", { text: "Monday", source: "mail" }, "."]} sources={[{ id: "mail", title: "An email" }, { id: "sheet", title: "A sheet", detail: "Row 4" }]} />);
  const claim = screen.getByRole("button", { name: "$20", description: /A sheet/ });
  const on = () => container.querySelector("li[data-on]")?.textContent;
  claim.focus();
  await userEvent.keyboard("{Enter}");
  expect(claim.getAttribute("aria-pressed")).toBe("true");
  expect(on()).toContain("A sheet");
  await userEvent.keyboard("{Escape}");
  expect(claim.getAttribute("aria-pressed")).toBe("false");
  expect(on()).toBeUndefined();
});

test("the peel says how much of the new version is in view", () => {
  render(<PagePeel front="Old" back="New" frontLabel="Before" backLabel="After" defaultPeeled={40} />);
  const slider = screen.getByRole("slider", { name: "Compare Before with After" });
  expect(slider.getAttribute("aria-valuetext")).toBe("40% of After in view");
  fireEvent.change(slider, { target: { value: "0" } });
  expect(slider.getAttribute("aria-valuetext")).toBe("100% of After in view");
});

test("the kite reports real progress and announces a failure", () => {
  const { rerender } = render(<KiteProgress label="Importing" value={140} />);
  const bar = screen.getByRole("progressbar", { name: "Importing" });
  expect(bar.getAttribute("aria-valuenow")).toBe("100");
  rerender(<KiteProgress label="Importing" value={38.4} status="error" detail="It stopped at row 12." />);
  expect(bar.getAttribute("aria-valuetext")).toBe("38%, failed");
  expect(screen.getByRole("alert").textContent).toBe("It stopped at row 12.");
});

test("tabs move with the keyboard and show one panel", async () => {
  function Tabs() {
    const [value, setValue] = useState("a");
    return <WindTabs label="Run" value={value} onChange={setValue} tabs={["a", "b", "c"].map((id) => ({ id, label: `Tab ${id}`, panel: `Panel ${id}` }))} />;
  }
  render(<Tabs />);
  screen.getByRole("tab", { name: "Tab a" }).focus();
  await userEvent.keyboard("{ArrowLeft}");
  expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Tab c", selected: true }));
  expect(screen.getByRole("tabpanel", { name: "Tab c" }).textContent).toBe("Panel c");
  await userEvent.keyboard("{ArrowRight}");
  screen.getByRole("tab", { name: "Tab a", selected: true });
});

test("a folded card can't be reached, and comes back with what people wrote", async () => {
  const onGone = vi.fn();
  const card = (show: boolean) => <FoldAway show={show} onGone={onGone}><input aria-label="Note" /></FoldAway>;
  const { container, rerender } = render(card(true));
  await userEvent.type(screen.getByLabelText("Note"), "hello");
  rerender(card(false));
  expect(onGone).toHaveBeenCalledTimes(1);
  expect((container.querySelector(".bora-fold") as HTMLElement).inert).toBe(true);
  rerender(card(true));
  expect((screen.getByLabelText("Note") as HTMLInputElement).value).toBe("hello");
  expect((container.querySelector(".bora-fold") as HTMLElement).inert).toBe(false);
});
