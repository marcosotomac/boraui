import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { GET } from "../app/%5Fredirects/route";
import { components } from "../content/components";
import home from "../site/examples/index.json";
import { addresses, cards, pieceData, pieceMeta } from "../site/seo";

test("every page has its own title, description and address", () => {
  const pages = components.map(pieceMeta);
  for (const key of ["title", "description"] as const) expect(new Set(pages.map((page) => page[key])).size).toBe(pages.length);
  for (const { title } of pages) expect(`${title} | BoraUI`.length).toBeLessThanOrEqual(75);
  expect(new Set(addresses.map(({ path }) => path)).size).toBe(addresses.length);
});

test("every shared link has a picture of something that exists", () => {
  for (const { card } of addresses) if (card !== "creator" && card !== "boraui") expect(cards[card], card).toBeDefined();
  expect(readFileSync("public/cover.jpg").length).toBeGreaterThan(0);
  for (const { piece } of Object.values(cards)) if (piece) expect(readFileSync(`mcp/previews/${piece}.jpg`).length).toBeGreaterThan(0);
});

test("old addresses lead to the page a search engine should keep", async () => {
  const lines = (await GET().text()).trim().split("\n").map((line) => line.split(" "));
  const known = addresses.map(({ path }) => path);
  for (const [from, to, status] of lines) {
    expect(known).not.toContain(from);
    expect(known).toContain(to);
    expect(status).toBe("301");
  }
});

test("the trail of a piece ends on the piece", () => {
  const doc = components.find(({ slug }) => slug === "approval-inbox")!;
  const [, trail] = pieceData(doc) as [object, { itemListElement: { item: string }[] }];
  expect(trail.itemListElement.map(({ item }) => new URL(item).pathname)).toEqual(["/", "/blocks", "/blocks/approval-inbox"]);
});

test("every piece knows which group of examples to download", () => {
  expect(Object.keys(home).sort()).toEqual(components.map(({ slug }) => slug).sort());
});
