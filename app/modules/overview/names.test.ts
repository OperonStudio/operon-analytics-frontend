import { expect, it } from "vitest";
import { countryOf, nameOf, share, totalOf } from "./names";

it("says stored names in words, and leaves the site's own alone", () => {
  expect(nameOf("(direct)")).toBe("Direct or unknown");
  expect(nameOf("mobile")).toBe("Phone");
  expect(nameOf("/docs")).toBe("/docs");
  expect(countryOf("ES")).toBe("Spain");
  expect(countryOf("(other)")).toBe("All others");
});

it.each([
  [1, 3, "33%"],
  [1, 1000, "<1%"],
  [3, 3, "100%"],
  [224, 225, ">99%"],
  [1, 0, ""],
])("%i of %i is %s", (count, total, expected) => {
  expect(share(count, total)).toBe(expected);
});

it("adds a list up", () => {
  expect(totalOf([])).toBe(0);
  expect(
    totalOf([
      { name: "a", count: 2 },
      { name: "b", count: 3 },
    ]),
  ).toBe(5);
});
