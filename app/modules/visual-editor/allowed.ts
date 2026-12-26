import type { Environment, Project } from "#/common/api/types";

const isLocalHost = (host: string) =>
  host === "localhost" ||
  host.endsWith(".localhost") ||
  host === "127.0.0.1" ||
  host === "[::1]";

/** The same answer the server gives an event from this page. */
export function isAllowedPage(
  url: string,
  project?: Project,
  environment?: Environment,
): boolean {
  const allowed = project?.allowedOrigins ?? [];
  if (allowed.length === 0) return true;
  if (!URL.canParse(url)) return false;
  const { origin, hostname } = new URL(url);
  return (
    allowed.includes(origin) ||
    (isLocalHost(hostname) &&
      environment?.name.trim().toLowerCase() === "development")
  );
}
