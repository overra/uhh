import * as stylex from "@stylexjs/stylex";
import { colors } from "./styles/tokens.stylex";

const spin = stylex.keyframes({
  from: { transform: "rotate(0deg)" },
  to: { transform: "rotate(360deg)" },
});

export const appStyles = stylex.create({
  shell: {
    maxWidth: 1280,
    marginInline: "auto",
    padding: 32,
    textAlign: "center",
    position: "relative",
    zIndex: 1,
  },
  logoContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 32,
    marginBottom: 32,
  },
  logo: {
    height: "6em",
    padding: "1.5em",
    willChange: "filter",
    transitionProperty: "filter",
    transitionDuration: "0.3s",
  },
  bunLogo: {
    transform: "scale(1.2)",
    filter: {
      default: null,
      ":hover": "drop-shadow(0 0 2em #fbf0dfaa)",
    },
  },
  reactLogo: {
    animationName: {
      default: spin,
      "@media (prefers-reduced-motion: reduce)": null,
    },
    animationDuration: "20s",
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
    filter: {
      default: null,
      ":hover": "drop-shadow(0 0 2em #61dafbaa)",
    },
  },
  title: {
    fontSize: "3.2em",
    lineHeight: 1.1,
  },
  inlineCode: {
    backgroundColor: colors.surface,
    paddingBlock: "0.2em",
    paddingInline: "0.4em",
    borderRadius: "0.3em",
    fontFamily: "monospace",
  },
  badge: {
    display: "inline-block",
    paddingBlock: "0.15rem",
    paddingInline: "0.5rem",
    borderRadius: 4,
    backgroundImage: "linear-gradient(135deg, #646cff, #42b883)",
    color: colors.textOnDark,
    fontSize: "0.85em",
    verticalAlign: "middle",
  },
  demoNav: {
    marginTop: 24,
    display: "flex",
    flexDirection: "column",
    gap: 8,
    alignItems: "center",
  },
  demoLink: {
    color: colors.bunCream,
    fontWeight: 600,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
  },
  demoHint: {
    margin: 0,
    color: colors.bunCreamMuted,
    fontSize: "0.9rem",
  },
});
