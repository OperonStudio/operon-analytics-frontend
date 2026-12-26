import { expect, test } from "vitest";
import { isAllowedPage } from "./allowed";

const project = (allowedOrigins?: string[]) => ({
  id: "p",
  workspaceId: "w",
  name: "Shop",
  allowedOrigins,
});
const development = { id: "e1", name: "Development" };
const production = { id: "e2", name: "Production" };
const listed = project(["https://shop.test"]);

test.each([
  ["no list, any site", project(), "https://any.test/a", production, true],
  ["no list, localhost", project([]), "http://localhost:1", production, true],
  ["listed site", listed, "https://shop.test/pricing", production, true],
  ["other site", listed, "https://evil.test", development, false],
  ["other scheme", listed, "http://shop.test", production, false],
  ["localhost, Development", listed, "http://localhost:1", development, true],
  ["loopback, Development", listed, "http://[::1]:1", development, true],
  ["localhost, Production", listed, "http://localhost:1", production, false],
  ["not an address", listed, "https://", development, false],
])("%s", (_name, site, url, environment, expected) => {
  expect(isAllowedPage(url, site, environment)).toBe(expected);
});
