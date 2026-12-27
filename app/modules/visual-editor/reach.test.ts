import { afterEach, expect, test, vi } from "vitest";
import { answers } from "./reach";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test("an opaque answer is an answer", async () => {
  vi.stubGlobal("fetch", async () => new Response());
  expect(await answers("https://shop.test")).toBe(true);
});

test("a failed request is no answer", async () => {
  vi.stubGlobal("fetch", () => Promise.reject(new TypeError()));
  expect(await answers("https://shop.test")).toBe(false);
});

test("a slow site is not called dead", async () => {
  vi.useFakeTimers();
  vi.stubGlobal(
    "fetch",
    (_url: string, { signal }: RequestInit) =>
      new Promise((_, reject) => {
        signal?.addEventListener("abort", () => reject(signal.reason));
      }),
  );
  const answer = answers("https://shop.test");
  await vi.advanceTimersByTimeAsync(3000);
  expect(await answer).toBe(true);
});
