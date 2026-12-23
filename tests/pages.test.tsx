import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ChangelogPage, type Release } from "../registry/boraui/changelog-page";
import { ComparePage } from "../registry/boraui/compare-page";
import { PricingPage } from "../registry/boraui/pricing-page";
import { SignInPage } from "../registry/boraui/sign-in-page";
import { StatusPage } from "../registry/boraui/status-page";

const still = { matches: true, addEventListener() {}, removeEventListener() {} };
beforeEach(() => vi.stubGlobal("matchMedia", () => still));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

test("pricing marks the smallest plan that covers the amount, and stays on the last one past every limit", () => {
  const plan = (id: string, limit: number, price: number) => ({ id, name: id, note: "", limit, price, features: [], action: null });
  render(<PricingPage title="Prices" description="" unit="jobs" amounts={[100, 1000, 9000]} defaultAmount={0} plans={[plan("Solo", 100, 0), plan("Team", 1000, 49)]} />);
  const slider = screen.getByRole("slider");
  expect(slider.getAttribute("aria-valuetext")).toBe("100 jobs a month. Solo fits.");
  fireEvent.change(slider, { target: { value: "1" } });
  expect(slider.getAttribute("aria-valuetext")).toBe("1,000 jobs a month. Team fits.");
  fireEvent.change(slider, { target: { value: "2" } });
  expect(slider.getAttribute("aria-valuetext")).toContain("Team fits");
});

const releases: Release[] = [
  { id: "c", date: "2026-03-01", title: "Third", text: "", agent: "Support", changes: [{ kind: "new", text: "A door" }, { kind: "fixed", text: "A window" }] },
  { id: "b", date: "2026-02-01", title: "Second", text: "", agent: "Planner", changes: [{ kind: "new", text: "A roof" }] },
  { id: "a", date: "2026-01-01", title: "First", text: "", agent: "Writer", changes: [{ kind: "fixed", text: "A floor" }] },
];

test("the changelog leaves a bookmark and filters by kind of change", async () => {
  render(<ChangelogPage title="New" releases={releases} lastSeenId="b" />);
  screen.getByText("One release since you were here");
  expect(screen.getByText("You were here").compareDocumentPosition(screen.getByText("Second")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  screen.getByText("March 1");
  await userEvent.click(screen.getByRole("radio", { name: "Fixed" }));
  expect(screen.queryByText("Second")).toBeNull();
  expect(screen.queryByText("A door")).toBeNull();
  screen.getByText("A window");
  screen.getByText("A floor");
});

test("the changelog says nothing about the last visit when nothing is new", () => {
  render(<ChangelogPage title="New" releases={releases} lastSeenId="c" />);
  expect(screen.queryByText(/you were here/i)).toBeNull();
});

test("the team closes its eyes for a password, looks away when it shows, and hears about the result", async () => {
  const onSubmit = vi.fn().mockResolvedValueOnce("Wrong password.").mockResolvedValueOnce(undefined);
  const { container } = render(<SignInPage brand="Acme" title="Hello" signIn={{ onSubmit }} />);
  const mood = (value: string) => waitFor(() => expect(container.querySelector("[data-mood]")!.getAttribute("data-mood")).toBe(value));
  await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "ana@example.com");
  await mood("reading");
  await userEvent.type(screen.getByLabelText("Password"), "secret");
  await mood("private");
  await userEvent.click(screen.getByRole("button", { name: "Show password" }));
  await mood("shown");
  await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
  await screen.findByText("Wrong password.");
  await mood("sorry");
  await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
  await mood("glad");
});

test("the comparison ends at once with reduced motion, and can be wound back", () => {
  render(<ComparePage title="Two ways" description="" job="Refund" rows={[]} lanes={[{ title: "By hand", steps: [{ title: "Wait", minutes: 100 }] }, { title: "Acme", steps: [{ title: "Read", minutes: 5 }] }]} />);
  screen.getByText("Done in 1 h 40 min");
  screen.getByText("10:40");
  const slider = screen.getByRole("slider", { name: "Time" });
  act(() => void fireEvent.change(slider, { target: { value: "50" } }));
  screen.getByText("Done in 5 min");
  expect(slider.getAttribute("aria-valuetext")).toMatch(/^09:19, 19 min in$/);
  screen.getByRole("button", { name: "Play" });
});

test("the status page names what is wrong and tells each past day in words", () => {
  const services = [{ name: "Slack", state: "slow" as const, days: [0, 12, 0] }, { name: "Gmail", state: "calm" as const, days: [0, 3, 0] }];
  render(<StatusPage services={services} today="2026-03-01" incidents={[]} />);
  screen.getByRole("heading", { level: 1, name: "Slack is slow right now" });
  const slider = screen.getByRole("slider", { name: "Look back" });
  expect(slider.getAttribute("aria-valuetext")).toBe("March 1. A calm day.");
  fireEvent.change(slider, { target: { value: "1" } });
  expect(slider.getAttribute("aria-valuetext")).toBe("February 28. Slack had trouble for 12 min, Gmail had trouble for 3 min.");
});

test("pages render on the server", () => {
  expect(renderToString(<StatusPage services={[{ name: "Mail", state: "calm", days: [0] }]} today="2026-03-01" incidents={[]} />)).toContain("Everything is calm");
});
