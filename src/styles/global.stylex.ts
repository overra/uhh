import * as stylex from "@stylexjs/stylex";
import { colors } from "./tokens.stylex";

const slide = stylex.keyframes({
  from: { backgroundPosition: "0 0" },
  to: { backgroundPosition: "256px 224px" },
});

export const globalStyles = stylex.create({
  page: {
    fontFamily: "Inter, system-ui, Avenir, Helvetica, Arial, sans-serif",
    lineHeight: 1.5,
    colorScheme: "light dark",
    color: colors.pageText,
    backgroundColor: colors.pageBackground,
    minWidth: 320,
    minHeight: "100vh",
    width: "100%",
    display: "grid",
    placeItems: "center",
    position: "relative",
    isolation: "isolate",
    boxSizing: "border-box",
  },
  bgPattern: (logoUrl: string) => ({
    position: "fixed",
    inset: 0,
    zIndex: -1,
    opacity: 0.05,
    backgroundImage: `url(${logoUrl})`,
    backgroundSize: 256,
    animationName: {
      default: slide,
      "@media (prefers-reduced-motion: reduce)": null,
    },
    animationDuration: "30s",
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
    transform: "rotate(-12deg) scale(1.35)",
    pointerEvents: "none",
  }),
});
