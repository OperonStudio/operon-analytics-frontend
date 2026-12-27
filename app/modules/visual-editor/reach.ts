const REACH_TIMEOUT_MS = 3000;

/**
 * Whether anything answers at this address.
 *
 * This is as much as a browser tells. A page that refuses to be framed and one
 * that loaded without the SDK look exactly the same from out here: the frame
 * fires `load` for both and its content is out of reach for both. Only an
 * address that does not answer at all shows, as a failed request.
 *
 * It can also fail for a page that did load, when that site forbids requests
 * from others, so the notice says how to tell. A slow site is not a dead one:
 * running out of time counts as an answer.
 */
export async function answers(url: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REACH_TIMEOUT_MS);
  try {
    await fetch(url, {
      mode: "no-cors",
      credentials: "omit",
      cache: "no-store",
      signal: controller.signal,
    });
    return true;
  } catch {
    return controller.signal.aborted;
  } finally {
    clearTimeout(timer);
  }
}
