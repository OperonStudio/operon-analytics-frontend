import type { ConsoleUrls } from "@operonstudio/ui";

const isProduction = import.meta.env.PROD;

export const HOMEPAGE_URL = isProduction
  ? "https://operonstudio.tech"
  : (import.meta.env.VITE_HOMEPAGE_URL ?? "http://localhost:4001");

/** Analytics is this console, so its own links are relative. */
export const CONSOLE_URLS: ConsoleUrls = {
  studio: HOMEPAGE_URL,
  compose: isProduction
    ? "https://compose.operonstudio.tech"
    : (import.meta.env.VITE_COMPOSE_URL ?? "http://localhost:4000"),
  analytics: "",
};

/** The package a customer installs. */
export const SDK_PACKAGE = "@operonstudio/sdk";
