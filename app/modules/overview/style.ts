import { css } from "@morph-css/kit";

export const tilesStyle = css({
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  gap: "12px",
  "@media (max-width: 640px)": {
    gridTemplateColumns: "minmax(0, 1fr)",
  },
});

export const listsStyle = css({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  alignItems: "start",
  gap: "16px",
  "@media (max-width: 900px)": {
    gridTemplateColumns: "minmax(0, 1fr)",
  },
});

export const unitStyle = css({
  color: "var(--operon-color-text-muted)",
  fontSize: "var(--operon-font-size-xs)",
});

export const shareStyle = css({
  display: "inline-block",
  minWidth: "36px",
  textAlign: "right",
  fontVariantNumeric: "tabular-nums",
});

export const quietStyle = css({
  margin: 0,
  color: "var(--operon-color-text-muted)",
  lineHeight: 1.5,
});
