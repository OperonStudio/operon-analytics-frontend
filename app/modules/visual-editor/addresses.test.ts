import { expect, test } from "vitest";
import { startAddresses } from "./addresses";

const project = (allowedOrigins?: string[]) => ({
  id: "p",
  workspaceId: "w",
  name: "Shop",
  allowedOrigins,
});
const production = { id: "e2", name: "Production" };
const from = (last: string, sites?: string[], counted: string[] = []) =>
  startAddresses(
    last,
    project(sites),
    production,
    counted.map((sourceUrl) => ({ sourceUrl })),
  );

test("the last page comes first, then the project's sites", () => {
  expect(from("https://shop.test/a?b=1", ["https://shop.test"])).toEqual([
    "https://shop.test/a?b=1",
    "https://shop.test",
  ]);
});

test("the same address is offered once", () => {
  expect(from("https://shop.test/", ["https://shop.test"])).toEqual([
    "https://shop.test/",
  ]);
});

test("a site the project no longer lists is not offered", () => {
  expect(
    from("https://old.test/", ["https://shop.test"], ["https://old.test/x"]),
  ).toEqual(["https://shop.test"]);
});

test("without a list, sites with counted events are offered", () => {
  expect(
    from("", undefined, ["https://shop.test/a", "https://shop.test/b", "bad"]),
  ).toEqual(["https://shop.test"]);
});

test("nothing known, nothing offered", () => {
  expect(from("")).toEqual([]);
});
