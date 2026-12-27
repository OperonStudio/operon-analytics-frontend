import type { Environment, Project, Tracker } from "#/common/api/types";
import { isAllowedPage } from "./allowed";

const MOST = 3;

const keyOf = (projectId: string) =>
  `operon.visual-editor.address.${projectId}`;

/** The page last opened for this project in this browser. */
export function lastAddress(projectId: string): string {
  try {
    return localStorage.getItem(keyOf(projectId)) ?? "";
  } catch {
    return "";
  }
}

export function rememberAddress(projectId: string, url: string) {
  try {
    localStorage.setItem(keyOf(projectId), url);
  } catch {
    // Storage can be full or switched off. The address is then typed again.
  }
}

/**
 * Addresses to start from with one click: the last one, the project's own
 * sites, then the sites something is already counted on.
 */
export function startAddresses(
  last: string,
  project: Project | undefined,
  environment: Environment | undefined,
  trackers: Pick<Tracker, "sourceUrl">[],
): string[] {
  const counted = trackers.flatMap(({ sourceUrl }) =>
    sourceUrl && URL.canParse(sourceUrl) ? [new URL(sourceUrl).origin] : [],
  );
  const found = new Map<string, string>();
  for (const url of [last, ...(project?.allowedOrigins ?? []), ...counted]) {
    if (!URL.canParse(url) || !isAllowedPage(url, project, environment)) {
      continue;
    }
    const { href } = new URL(url);
    if (!found.has(href)) found.set(href, url);
  }
  return [...found.values()].slice(0, MOST);
}
