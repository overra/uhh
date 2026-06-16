# Agent guide

Instructions for AI coding agents working in this repo.

## Stack

**Bun** (runtime + package manager) · **React 19** · **TSRX** (`.tsrx` components) · **TanStack Start** (SSR, file routes, API routes) · **StyleX** (CSS-in-JS) · **Base UI** (unstyled primitives)

Dev/build uses **Vite**, not `Bun.serve()`. Production output is served via **Nitro** (Bun preset).

## Commands

```sh
bun install          # install deps
bun dev              # Vite dev server (port 3000)
bun run build        # production build → .output/
bun start            # run .output/server/index.mjs
bun run typecheck    # tsrx-tsc --noEmit (NOT plain tsc)
bun test             # bun test (preload: src/tsrx-preload.ts)
```

## Project layout

```
src/
  routes/              # TanStack Start file-based routes
    __root.tsx         # HTML shell, global CSS import, StyleX dev wiring
    index.tsx          # "/" page
    api/               # server route handlers
  App.tsrx             # main page component
  APITester.tsrx     # example feature component
  styles/              # StyleX style definitions (*.stylex.ts)
    tokens.stylex.ts   # shared defineVars (colors, etc.)
    base-ui.stylex.ts  # Base UI part styles
  router.tsx           # router factory
  routeTree.gen.ts     # auto-generated — do not edit
  index.css            # minimal global CSS (@stylex; body reset)
  vite-env.d.ts        # SVG + virtual module types for TypeScript
vite.config.ts         # plugin order matters (see below)
```

## TSRX (`.tsrx`)

Components live in `.tsrx` files. JSX and logic go inside `@{...}` statement containers:

```tsx
import { useState } from "react";

export function MyComponent() @{
  const [count, setCount] = useState(0);

  <button onClick={() => setCount(count + 1)}>{count}</button>
}
```

- Use `@tsrx/react` hooks and patterns.
- Typecheck with `bun run typecheck` (`tsrx-tsc`), not `tsc`.
- TSRX docs: https://tsrx.dev/llms.txt
- Vite plugin: `@tsrx/vite-plugin-react` (configured in `vite.config.ts`).

## TanStack Start

- Pages: `src/routes/**/*.tsx` using `createFileRoute`.
- API routes: `server.handlers` on the route export (see `src/routes/api/`).
- Root layout / `<html>` shell: `src/routes/__root.tsx`.
- Do not add a standalone `index.html` or `Bun.serve()` entry — routing is file-based.
- `routeTree.gen.ts` is generated; regenerate via dev/build, don't hand-edit.

## StyleX

- Define styles in `src/styles/*.stylex.ts` with `stylex.create()`.
- Apply in components: `{...stylex.props(styles.foo)}`.
- Shared tokens: `src/styles/tokens.stylex.ts` via `stylex.defineVars()`.
- Keep `src/index.css` minimal (`@stylex;` directive + bare global resets only).

### Dev-only StyleX wiring (TanStack Start)

TanStack Start renders HTML from `__root.tsx`, not Vite's `index.html`. The StyleX plugin's automatic CSS injection does not run. These are required in `src/routes/__root.tsx`:

1. Link `/virtual:stylex.css` in route `head()` when `import.meta.env.DEV`
2. Dynamic import `virtual:stylex:runtime` in dev for HMR

Production bundles StyleX into hashed CSS assets automatically.

### Generated output

`.stylex/` is gitignored. Do not commit generated StyleX CSS.

## Base UI

- Package: `@base-ui/react` — import per-component (`@base-ui/react/button`, etc.).
- Components are **unstyled**. Style each part with StyleX via `className` / spread `{...stylex.props(...)}`.
- Use `data-*` attribute selectors in StyleX for states like `[data-highlighted]`, `[data-disabled]`.
- Docs: https://base-ui.com/llms.txt
- Root layout uses `isolation: isolate` (StyleX/global) and `body { position: relative }` per Base UI portal guidance.

## Vite plugins (order)

```ts
plugins: [
  tsrxReact(),
  stylex.vite({ useCSSLayers: true }),
  tanstackStart(),
  nitro({ preset: "bun" }),
  viteReact(),
]
```

Do not reorder casually — TSRX and StyleX must run before TanStack/Vite React.

## TypeScript

- Config: `tsconfig.json` with `@tsrx/typescript-plugin`.
- Asset types: `src/vite-env.d.ts` declares `*.svg` and `virtual:stylex:runtime` (TSRX doesn't always inherit Vite ambient types for `.tsrx` files).
- Path alias: `@/*` → `./src/*`.

## Do / Don't

| Do | Don't |
|----|-------|
| `bun install`, `bun dev`, `bun run typecheck` | `npm`, `pnpm`, `yarn`, plain `tsc` |
| Style with StyleX in `*.stylex.ts` | Add Tailwind, CSS Modules, or large CSS files |
| Use Base UI + StyleX for UI primitives | Reach for styled libraries (MUI, Radix themes, etc.) |
| Put routes in `src/routes/` | Create `index.html`, `frontend.tsx`, or `Bun.serve()` app entry |
| Edit `.tsrx` components in `src/` | Convert everything to plain `.tsx` without reason |
| Commit source styles and components | Commit `.stylex/`, `.output/`, `node_modules/` |

## References

- TSRX: https://tsrx.dev/llms.txt
- Base UI: https://base-ui.com/llms.txt
- StyleX: https://stylexjs.com/docs
