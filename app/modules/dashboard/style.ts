import { css } from "@morph-css/kit";

export const columnsStyle = css({
  flex: 1,
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) 340px",
  minWidth: 0,
  "@media (max-width: 1180px)": {
    gridTemplateColumns: "minmax(0, 1fr)",
  },
});

export const singleStyle = css({ flex: 1, display: "flex" });

export const tilesStyle = css({
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  gap: "12px",
  "@media (max-width: 640px)": {
    gridTemplateColumns: "minmax(0, 1fr)",
  },
});

export const panelStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "20px",
  minWidth: 0,
  padding: "24px 22px",
  borderLeft: "1px solid var(--operon-color-border)",
  "@media (max-width: 1180px)": {
    borderLeft: "none",
    borderTop: "1px solid var(--operon-color-border)",
  },
});

export const nameRowStyle = css({
  display: "flex",
  alignItems: "center",
  gap: "8px",
  marginBottom: "8px",
});

export const nameStyle = css({
  flex: 1,
  minWidth: 0,
  margin: 0,
  fontFamily: "var(--operon-typography-mono)",
  fontSize: "var(--operon-font-size-md)",
  fontWeight: 500,
  overflowWrap: "anywhere",
});

/** An event name that opens its panel, as text rather than as a button. */
export const eventButtonStyle = css({
  "&&": {
    height: "auto",
    padding: "4px 6px",
    marginLeft: "-6px",
    fontFamily: "var(--operon-typography-mono)",
    fontWeight: 500,
  },
});

export const quietStyle = css({
  margin: 0,
  color: "var(--operon-color-text-muted)",
  lineHeight: 1.5,
});

export const factsStyle = css({
  display: "grid",
  gridTemplateColumns: "auto minmax(0, 1fr)",
  gap: "8px 16px",
  margin: 0,
  fontSize: "var(--operon-font-size-sm)",
  color: "var(--operon-color-text-muted)",
  "& dd": {
    margin: 0,
    color: "var(--operon-color-text)",
    overflowWrap: "anywhere",
  },
});
