import { consoleUrls } from "@operonstudio/ui";

/** Analytics is this console, so its own links are relative. */
export const CONSOLE_URLS = consoleUrls(
  "analytics",
  import.meta.env.PROD,
  import.meta.env,
);

export const HOMEPAGE_URL = CONSOLE_URLS.studio;

/** The package a customer installs. */
export const SDK_PACKAGE = "@operonstudio/sdk";
