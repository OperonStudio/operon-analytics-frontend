import { css } from "@morph-css/kit";

export const stepsStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "32px",
  maxWidth: "720px",
  margin: 0,
  padding: 0,
  listStyle: "none",
  counterReset: "step",
});

export const stepStyle = css({
  position: "relative",
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  minWidth: 0,
  paddingLeft: "40px",
  counterIncrement: "step",
  "&::before": {
    content: "counter(step)",
    position: "absolute",
    left: 0,
    top: "-2px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "26px",
    height: "26px",
    borderRadius: "var(--operon-radius-md)",
    backgroundColor: "var(--operon-color-surface-sunken)",
    fontSize: "var(--operon-font-size-sm)",
    fontWeight: 600,
  },
});

export const titleStyle = css({
  margin: 0,
  fontSize: "var(--operon-font-size-md)",
  fontWeight: 600,
});

export const textStyle = css({
  margin: 0,
  color: "var(--operon-color-text-muted)",
  lineHeight: 1.5,
  overflowWrap: "anywhere",
});

export const rowStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "8px 12px",
});

export const codeStyle = css({
  display: "flex",
  alignItems: "flex-start",
  gap: "8px",
  padding: "12px 14px",
  borderRadius: "var(--operon-radius-lg)",
  backgroundColor: "var(--operon-color-surface-sunken)",
});

export const preStyle = css({
  flex: 1,
  minWidth: 0,
  margin: 0,
  overflowX: "auto",
  fontFamily: "var(--operon-typography-mono)",
  fontSize: "var(--operon-font-size-sm)",
  lineHeight: 1.6,
});
