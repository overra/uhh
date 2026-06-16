import * as stylex from "@stylexjs/stylex";
import { colors } from "../../../styles/tokens.stylex";

export const todoListStyles = stylex.create({
  root: {
    maxWidth: 560,
    marginInline: "auto",
    padding: 32,
    textAlign: "left",
    display: "flex",
    flexDirection: "column",
    gap: 24,
    position: "relative",
    zIndex: 1,
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  title: {
    margin: 0,
    fontSize: "2rem",
    lineHeight: 1.2,
  },
  subtitle: {
    margin: 0,
    color: colors.bunCreamMuted,
    fontSize: "0.95rem",
  },
  backLink: {
    color: colors.bunCream,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
    fontSize: "0.9rem",
    alignSelf: "flex-start",
  },
  form: {
    display: "flex",
    gap: 8,
    alignItems: "stretch",
  },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: colors.bunCream,
    color: colors.bunCream,
    fontFamily: "inherit",
    fontSize: "1rem",
    outlineWidth: 0,
    outlineStyle: "none",
    "::placeholder": {
      color: colors.bunCreamMuted,
    },
  },
  list: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  item: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: colors.bunCream,
  },
  itemPending: {
    opacity: 0.65,
  },
  itemLabel: {
    flex: 1,
    color: colors.bunCream,
    fontSize: "1rem",
    lineHeight: 1.4,
  },
  itemLabelCompleted: {
    textDecoration: "line-through",
    color: colors.bunCreamMuted,
  },
  checkbox: {
    width: 18,
    height: 18,
    accentColor: colors.bunCream,
    cursor: "pointer",
    flexShrink: 0,
  },
  status: {
    color: colors.bunCreamMuted,
    fontSize: "0.85rem",
    fontFamily: "monospace",
  },
  error: {
    color: "#ff6b6b",
    fontSize: "0.9rem",
  },
});
