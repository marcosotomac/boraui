// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { active, contributions, path, projects, total } from "../content/creator";
import { CommitCalendar } from "../registry/boraui/commit-calendar";
import { PortraitKite } from "../registry/boraui/portrait-kite";
import { YearMeadow } from "../registry/boraui/year-meadow";
import { Architecture } from "../site/creator-architecture";
import { Demos } from "../site/creator-demos";

vi.mock("next/font/google", () => ({ Shantell_Sans: () => ({ className: "hand" }) }));
afterEach(cleanup);

test("a project opens the drawing of how it is built", async () => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.open = true; };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.open = false; };
  render(<Architecture of="itbcp" />);
  expect(screen.queryByRole("img", { name: /Langfuse/ })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "See the architecture" }));
  expect(screen.getByRole("img", { name: /LangGraph.*Airflow.*Langfuse/ })).toBeTruthy();
});

test("the meadow starts on the best day and walks with the keyboard", async () => {
  render(<YearMeadow label="Runs" unit={["run", "runs"]} days={[{ date: "2026-03-01", count: 0 }, { date: "2026-03-02", count: 9 }, { date: "2026-03-03", count: 1 }]} />);
  const meadow = screen.getByRole("slider", { name: "Runs" });
  expect(meadow.getAttribute("aria-valuetext")).toBe("March 2: 9 runs");
  meadow.focus();
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  expect(meadow.getAttribute("aria-valuetext")).toBe("March 3: 1 run");
  await userEvent.keyboard("{Home}");
  expect(meadow.getAttribute("aria-valuetext")).toBe("March 1: No runs");
});

test("the calendar reads any day with the arrows", async () => {
  render(<CommitCalendar label="Commits" days={[{ date: "2026-03-01", count: 0 }, { date: "2026-03-02", count: 3 }, { date: "2026-03-03", count: 1 }]} />);
  const calendar = screen.getByRole("slider", { name: "Commits" });
  calendar.focus();
  await userEvent.keyboard("{Home}{ArrowDown}");
  expect(calendar.getAttribute("aria-valuetext")).toBe("Monday, March 2: 3 contributions");
  await userEvent.keyboard("{ArrowRight}");
  expect(calendar.getAttribute("aria-valuetext")).toBe("Tuesday, March 3: 1 contribution");
  screen.getByText("4 contributions");
});

test("the kite says who is on it", () => {
  render(<PortraitKite src="/a.jpg" alt="Marco" />);
  screen.getByRole("button", { name: /Marco, on a kite/ });
});

test("the saved calendar is a whole year and adds up", () => {
  expect(contributions.length).toBeGreaterThan(360);
  expect(contributions.reduce((sum, day) => sum + day.count, 0)).toBe(total);
  expect(active).toBeLessThan(contributions.length);
  expect(new Set([...projects.map((p) => p.href), ...path.map((p) => p.what)]).size).toBe(projects.length + path.length);
});

test("the projects can be tried by hand", async () => {
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  render(<Demos />);
  expect(screen.getAllByRole("listitem").filter((item) => item.querySelector(".mini")).length).toBe(projects.length);

  await userEvent.click(screen.getByRole("button", { name: "Round the invoice total" }));
  screen.getByText("relates to");

  const volume = () => screen.getByRole("slider", { name: "Volume of Discord" }).getAttribute("aria-valuetext");
  expect(volume()).toBe("80%");
  await userEvent.click(screen.getByRole("button", { name: /Answer the call/ }));
  expect(volume()).toBe("16%");

  await userEvent.click(screen.getByRole("button", { name: "Stop Codex and its helper" }));
  expect(screen.getAllByText("Stopped").length).toBe(2);
  screen.getByText("1 at work");

  await userEvent.click(screen.getByRole("button", { name: "Português" }));
  screen.getByText("Você me ouve bem?");
  vi.unstubAllGlobals();
});
