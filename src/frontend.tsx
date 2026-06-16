/**
 * This file is the entry point for the React app, it sets up the root
 * element and renders the App component to the DOM.
 *
 * It is included in `src/index.html`.
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import * as stylex from "@stylexjs/stylex";
import { App } from "./App.tsrx";
import { globalStyles } from "./styles/global.stylex";

const elem = document.getElementById("root")!;
const app = (
  <StrictMode>
    <div {...stylex.props(globalStyles.page)}>
      <App />
    </div>
  </StrictMode>
);

// https://bun.com/docs/bundler/hot-reloading#import-meta-hot-data
(import.meta.hot.data.root ??= createRoot(elem)).render(app);
