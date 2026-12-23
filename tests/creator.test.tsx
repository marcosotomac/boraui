// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test } from "vitest";
import { active, contributions, path, projects, total } from "../content/creator";
import { CommitCalendar } from "../registry/boraui/commit-calendar";
import { PortraitKite } from "../registry/boraui/portrait-kite";
import { YearMeadow } from "../registry/boraui/year-meadow";

afterEach(cleanup);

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
