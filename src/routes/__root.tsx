import type { ReactNode } from "react";
import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import * as stylex from "@stylexjs/stylex";
import { globalStyles } from "../styles/global.stylex";
import "../index.css";

if (import.meta.env.DEV) {
  void import("virtual:stylex:runtime");
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Bun + React + TSRX + TanStack Start" },
    ],
    links: import.meta.env.DEV
      ? [{ rel: "stylesheet", href: "/virtual:stylex.css" }]
      : [],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <div {...stylex.props(globalStyles.page)}>
        <Outlet />
      </div>
    </RootDocument>
  );
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
