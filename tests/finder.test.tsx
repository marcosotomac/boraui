// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { components } from "../content/components";
import { Finder, find } from "../site/finder";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("../site/miniature", () => ({ Miniature: ({ item }: { item: { slug: string } }) => <i data-testid="piece">{item.slug}</i> }));
beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => { cleanup(); push.mockClear(); vi.unstubAllGlobals(); });

const items = components.map(({ slug, name, kind, description, useWhen }) => ({ slug, name, kind, description, text: [name, slug, kind, description, useWhen].join(" ").toLowerCase() }));
const names = () => screen.getAllByRole("option").map((option) => option.querySelector("b")!.textContent);
const start = ["agent-room", "composer"];

test("a name comes before a mention, and common words find their piece", () => {
  expect(find(items, "dialog")[0].slug).toBe("dialog");
  expect(find(items, "modal").some((item) => item.slug === "dialog")).toBe(true);
  expect(find(items, "login").some((item) => item.slug === "sign-in")).toBe(true);
  for (const idea of ["approve", "chat", "chart", "files"]) expect(find(items, idea).length, idea).toBeGreaterThanOrEqual(6);
});

test("it starts with some pieces, answers as you type, and the keyboard opens one", async () => {
  render(<Finder items={items} start={start} />);
  await userEvent.keyboard("/");
  const input = screen.getByRole("combobox", { name: "Search the library" });
  expect(document.activeElement).toBe(input);
  expect(names()).toEqual(["Agent Room", "Composer"]);
  await userEvent.type(input, "chart");
  expect(names().slice(0, 2).sort()).toEqual(["Line Chart", "Tide Chart"]);
  const options = screen.getAllByRole("option");
  await userEvent.keyboard("{ArrowDown}");
  expect(screen.getByTestId("piece").textContent).toMatch(/^(line|tide)-chart$/);
  expect(input.getAttribute("aria-activedescendant")).toBe(options[1].id);
  await userEvent.keyboard("{Enter}");
  expect(push).toHaveBeenCalledWith(expect.stringMatching(/^\/(charts|components)\/(line|tide)-chart$/));
  await userEvent.keyboard("{Escape}{Escape}");
  expect(input).toHaveProperty("value", "");
});

test("it says so when nothing matches", async () => {
  render(<Finder items={items} start={start} />);
  await userEvent.type(screen.getByRole("combobox"), "zzzz");
  expect(screen.getByText(/Nothing called that yet/)).toBeTruthy();
});
