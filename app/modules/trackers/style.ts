import { css } from "@morph-css/kit";

export const monoStyle = css({
  fontFamily: "var(--operon-typography-mono)",
  overflowWrap: "anywhere",
});

export const sourceStyle = css({
  marginTop: "2px",
  fontSize: "var(--operon-font-size-sm)",
  color: "var(--operon-color-text-muted)",
  overflowWrap: "anywhere",
});

export const promoteStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "16px",
});

export const quietStyle = css({
  margin: 0,
  color: "var(--operon-color-text-muted)",
});

export const actionsStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: "8px",
});
