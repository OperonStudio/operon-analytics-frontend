import { css } from "@morph-css/kit";

/** Three columns on a wide screen. Below that they stack, the page first. */
export const bodyStyle = css({
  flex: 1,
  display: "grid",
  gridTemplateColumns: "230px minmax(0, 1fr) 320px",
  minHeight: 0,
  minWidth: 0,
  "@media (max-width: 1180px)": {
    gridTemplateColumns: "minmax(0, 1fr)",
  },
});

export const panelStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "14px",
  minWidth: 0,
  minHeight: 0,
  overflowY: "auto",
  padding: "20px",
});

export const panelHeaderStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "8px",
  fontSize: "var(--operon-font-size-sm)",
  color: "var(--operon-color-text-muted)",
});

export const panelTitleStyle = css({
  margin: 0,
  fontSize: "var(--operon-font-size-md)",
  fontWeight: 600,
  color: "var(--operon-color-text)",
});

export const elementStyle = css({
  minWidth: 0,
  margin: 0,
  fontFamily: "var(--operon-typography-mono)",
  fontSize: "var(--operon-font-size-md)",
  fontWeight: 500,
  color: "var(--operon-color-text)",
  overflowWrap: "anywhere",
});

export const quietStyle = css({
  margin: 0,
  color: "var(--operon-color-text-muted)",
  lineHeight: 1.5,
});

// ── The page ────────────────────────────────────────────────────────────────

export const stageStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  minWidth: 0,
  padding: "20px",
  backgroundColor: "var(--operon-color-surface-sunken)",
  borderLeft: "1px solid var(--operon-color-border)",
  borderRight: "1px solid var(--operon-color-border)",
  "@media (max-width: 1180px)": {
    order: -1,
    borderLeft: "none",
    borderRight: "none",
  },
});

export const toolbarStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "8px",
});

export const urlBarStyle = css({
  flex: 1,
  display: "flex",
  alignItems: "center",
  gap: "8px",
  minWidth: "220px",
  maxWidth: "520px",
});

export const kbdStyle = css({
  marginLeft: "6px",
  fontFamily: "inherit",
  fontSize: "var(--operon-font-size-sm)",
  opacity: 0.7,
});

export const canvasStyle = css({
  position: "relative",
  flex: 1,
  minHeight: "420px",
  overflow: "hidden",
  borderRadius: "var(--operon-radius-xl)",
  backgroundColor: "var(--operon-color-surface)",
  boxShadow: "var(--operon-shadow-sm)",
});

/** What the notice says, under its title. */
export const noticeStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "10px",
});

export const reasonsStyle = css({
  margin: 0,
  paddingLeft: "18px",
});

export const detailsStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  minWidth: 0,
});

export const detailStyle = css({ margin: 0 });

export const linkStyle = css({ color: "inherit" });

export const startsStyle = css({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "center",
  gap: "8px",
  maxWidth: "100%",
});

export const startStyle = css({
  maxWidth: "260px",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const frameStyle = css({
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  border: "none",
  backgroundColor: "var(--operon-color-surface)",
});

export const overlayStyle = css({
  position: "absolute",
  inset: 0,
  display: "flex",
  backgroundColor: "var(--operon-color-surface)",
});

// ── Elements ────────────────────────────────────────────────────────────────

export const treeStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "2px",
});

/** Layered on Button's ghost variant: a row of a list. */
export const treeItemStyle = css({
  "&&": {
    justifyContent: "flex-start",
    gap: "8px",
    height: "auto",
    minHeight: "34px",
    padding: "6px 8px",
    fontWeight: 400,
    textAlign: "left",
  },
});

export const treeSelectedStyle = css({
  "&&": { backgroundColor: "var(--operon-color-surface-sunken)" },
});

export const treeDotStyle = css({
  flexShrink: 0,
  width: "7px",
  height: "7px",
  borderRadius: "var(--operon-radius-full)",
  backgroundColor: "var(--operon-color-border-strong)",
});

export const treeCountedStyle = css({
  "&&": { backgroundColor: "var(--operon-color-success)" },
});

export const treeIdStyle = css({
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  fontFamily: "var(--operon-typography-mono)",
  fontSize: "var(--operon-font-size-sm)",
});

export const treeCountStyle = css({
  fontSize: "var(--operon-font-size-sm)",
  color: "var(--operon-color-text-muted)",
});

// ── The event ───────────────────────────────────────────────────────────────

export const formStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "16px",
});

export const settingsStyle = css({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "12px",
});

export const actionsStyle = css({
  display: "flex",
  flexWrap: "wrap",
  gap: "8px",
});

export const previewStyle = css({
  margin: "6px 0 0",
  padding: "10px 12px",
  borderRadius: "var(--operon-radius-md)",
  backgroundColor: "var(--operon-color-surface-sunken)",
  fontFamily: "var(--operon-typography-mono)",
  fontSize: "var(--operon-font-size-sm)",
  lineHeight: 1.6,
  whiteSpace: "pre-wrap",
  overflowWrap: "anywhere",
});

// ── Completing a context variable ───────────────────────────────────────────

export const propertiesWrapStyle = css({ position: "relative" });

export const propertiesStyle = css({
  "&&": {
    resize: "vertical",
    fontFamily: "var(--operon-typography-mono)",
    fontSize: "var(--operon-font-size-sm)",
  },
});

export const completionStyle = css({
  position: "absolute",
  left: 0,
  right: 0,
  top: "100%",
  zIndex: 20,
  marginTop: "4px",
  maxHeight: "180px",
  overflowY: "auto",
  padding: "4px",
  borderRadius: "var(--operon-radius-md)",
  backgroundColor: "var(--operon-color-surface)",
  boxShadow: "var(--operon-shadow-lg)",
});

export const completionItemStyle = css({
  "&&": {
    justifyContent: "space-between",
    gap: "10px",
    height: "auto",
    padding: "6px 8px",
    fontWeight: 400,
  },
});

export const completionNameStyle = css({
  fontFamily: "var(--operon-typography-mono)",
  fontSize: "var(--operon-font-size-sm)",
});

export const completionTypeStyle = css({
  fontSize: "var(--operon-font-size-sm)",
  color: "var(--operon-color-text-muted)",
});

export const completionEmptyStyle = css({
  position: "absolute",
  left: 0,
  right: 0,
  top: "100%",
  zIndex: 20,
  marginTop: "4px",
  padding: "8px 10px",
  borderRadius: "var(--operon-radius-md)",
  backgroundColor: "var(--operon-color-surface)",
  boxShadow: "var(--operon-shadow-lg)",
  fontSize: "var(--operon-font-size-sm)",
  color: "var(--operon-color-text-muted)",
});
