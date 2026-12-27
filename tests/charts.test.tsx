import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, expect, test, vi } from "vitest";
import { BarChart } from "../registry/boraui/bar-chart";
import { DonutChart } from "../registry/boraui/donut-chart";
import { LimitNotch } from "../registry/boraui/limit-notch";
import { LineChart } from "../registry/boraui/line-chart";
import { MacDesktop } from "../registry/boraui/mac-desktop";
import { MacKeyboard } from "../registry/boraui/mac-keyboard";
import { charts } from "../site/examples/charts";

beforeAll(() => {
  globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as never;
  globalThis.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} } as never;
  window.matchMedia = ((media: string) => ({ media, matches: true, addEventListener() {}, removeEventListener() {} })) as never;
  Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, value: 1200 });
  Element.prototype.setPointerCapture = () => {};
  HTMLCanvasElement.prototype.getContext = (() => null) as never;
});
afterEach(cleanup);

test.each(Object.keys(charts))("%s can be read without seeing it", (slug) => {
  const { container } = render(<>{charts[slug][0][1]}</>);
  // A table, a list or a described picture with the numbers
  expect(container.querySelector("table, dl, ul, ol, [role=img][aria-label], [role=slider], [role=meter], [role=group][tabindex]")).not.toBeNull();
  expect(container.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
});

test("charts survive empty and zero data", () => {
  const { container } = render(<><LineChart label="Empty" series={["A"]} data={[]} /><BarChart label="Zero" data={[{ label: "A", value: 0 }]} /><DonutChart label="Nothing" parts={[{ name: "A", value: 0 }]} /></>);
  expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
});

test("windows close, wait in the dock and come back", async () => {
  render(<MacDesktop time="Sat 9:41" windows={[{ id: "a", app: "Acme", icon: "A", children: "Hello from Acme" }]} />);
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Close Acme" }));
  await vi.waitFor(() => expect(screen.queryByText("Hello from Acme")).toBeNull());
  await user.click(screen.getByRole("button", { name: /^Acme/ }));
  expect(screen.getByText("Hello from Acme")).toBeTruthy();
  await user.click(screen.getByRole("menuitem", { name: "Window" }));
  await user.click(screen.getByRole("menuitem", { name: "Minimize" }));
  await vi.waitFor(() => expect(document.querySelector<HTMLElement>("[data-window=a]")!.hasAttribute("inert")).toBe(true));
});

test("the limits say when you go too fast", () => {
  render(<LimitNotch defaultOpen="a" agents={[{ id: "a", name: "Claude", logo: "C", limits: [{ label: "5h limit", used: 40, passed: 25 }] }]} />);
  expect(screen.getByText(/over pace/)).toBeTruthy();
  fireEvent.keyDown(screen.getByRole("group", { name: "AI limits" }), { key: "Escape" });
  expect(screen.getByRole("button", { name: /40%/ }).getAttribute("aria-expanded")).toBe("false");
});

test("the keyboard gives capitals after shift", () => {
  const keys: string[] = [];
  const { container } = render(<MacKeyboard sound={false} onKey={(key) => keys.push(key)} />);
  for (const code of ["KeyH", "ShiftLeft", "KeyI", "KeyI", "Backspace"]) fireEvent.pointerDown(container.querySelector(`[data-code=${code}]`)!);
  expect(keys).toEqual(["h", "I", "i", "Backspace"]);
});
