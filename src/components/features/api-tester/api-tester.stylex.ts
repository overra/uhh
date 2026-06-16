import * as stylex from "@stylexjs/stylex";
import { colors } from "../../../styles/tokens.stylex";

export const apiTesterStyles = stylex.create({
  root: {
    marginTop: 32,
    width: "100%",
    maxWidth: 600,
    textAlign: "left",
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  endpointRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 12,
    fontFamily: "monospace",
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: {
      default: colors.bunCream,
      ":focus-within": colors.bunCreamHover,
    },
    transitionProperty: "border-color",
    transitionDuration: "0.3s",
    width: "100%",
    boxSizing: "border-box",
    position: "relative",
  },
});
