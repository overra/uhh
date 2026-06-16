/// <reference types="vite/client" />

declare module "*.svg" {
  const src: string;
  export default src;
}

declare module "virtual:stylex:runtime";

declare module "*.tsrx" {
  import type { FC } from "react";

  const Component: FC;
  export default Component;

  // Named exports used from plain .ts/.tsx files (extend as needed).
  export const App: FC;
  export const APITester: FC;
}
