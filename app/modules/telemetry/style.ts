import { css } from "@morph-css/kit";

export const timeStyle = css({
  whiteSpace: "nowrap",
  fontVariantNumeric: "tabular-nums",
});

export const monoStyle = css({
  fontFamily: "var(--operon-typography-mono)",
  overflowWrap: "anywhere",
});

export const detailStyle = css({
  maxWidth: "46ch",
  fontSize: "var(--operon-font-size-sm)",
  color: "var(--operon-color-text-muted)",
  overflowWrap: "anywhere",
});
