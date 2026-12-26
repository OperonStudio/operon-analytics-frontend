import { consoleUrls } from "@operonstudio/ui";

/** Analytics is this console, so its own links are relative. */
export const CONSOLE_URLS = consoleUrls(
  "analytics",
  import.meta.env.PROD,
  import.meta.env,
);

export const HOMEPAGE_URL = CONSOLE_URLS.studio;

/** Where this console is, as a customer's page sees the visual editor. */
export const EDITOR_ORIGIN = consoleUrls(
  "studio",
  import.meta.env.PROD,
  import.meta.env,
).analytics;

/** The response header a site needs before the visual editor can show it. */
export const FRAME_HEADER = `Content-Security-Policy: frame-ancestors 'self' ${EDITOR_ORIGIN}`;

/**
 * Where a customer's site sends events. Empty means the SDK's own default, so
 * the install code does not mention an address.
 */
export const EVENTS_URL: string =
  import.meta.env.VITE_OPERON_EVENTS_URL ??
  (import.meta.env.DEV
    ? import.meta.env.VITE_OPERON_ANALYTICS_BACKEND_URL
    : undefined) ??
  "";

/** The package a customer installs. */
export const SDK_PACKAGE = "@operon-studio/sdk";
