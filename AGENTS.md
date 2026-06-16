# Agent guide

Instructions for AI coding agents working in this repo.

## Stack

**Bun** (runtime + package manager) · **React 19** · **TSRX** (`.tsrx` components) · **TanStack Start** (SSR, file routes, API routes) · **TanStack Query** (server state) · **StyleX** (CSS-in-JS) · **Base UI** (unstyled primitives)

Dev/build uses **Vite**, not `Bun.serve()`. Production output is served via **Nitro** (Bun preset).

## Commands

```sh
bun install          # install deps
bun dev              # Vite dev server (port 3000)
bun run build        # production build → .output/
bun start            # run .output/server/index.mjs
bun run typecheck    # tsrx-tsc --noEmit (NOT plain tsc)
bun test             # bun test (preload: src/tsrx-preload.ts)
bun run lint         # eslint
bun run lint:fix     # eslint --fix
bun run format       # prettier --write
bun run format:check # prettier --check
bun run doctor       # react-doctor health scan (routes + project; see doctor.config.ts)
bun run doctor:tsrx  # TSRX components only (.tsrx → compile → remap diagnostics)
bun run doctor:all   # both: TSRX components first, then full project (preferred locally)
```

## Project layout

```
src/
  components/
    ui/                          # shared styled Base UI styles / wrappers
      base-ui.stylex.ts          # StyleX for Base UI parts (promote to .tsrx as reused)
    features/
      api-tester/                # one folder per feature
        APITester.tsrx
        api-tester.stylex.ts     # co-located feature styles
      todo-list/                 # TanStack Query demo
        TodoList.tsrx
        use-todo-list.ts         # hooks live in .ts when @{} gets heavy
        todo-list.stylex.ts
  lib/                           # query options, in-memory stores for API demos
    todos.ts
    todo-store.ts
  routes/                        # TanStack Start file-based routes (thin glue)
    __root.tsx                   # HTML shell, global CSS, StyleX dev wiring
    index.tsx                    # "/" → imports page component
    todos.tsx                    # "/todos" → loader prefetch + TodoList
    api/                         # server route handlers (.ts, no JSX)
  App.tsrx                       # home page composer
  app.stylex.ts                  # styles for App.tsrx (co-located)
  styles/
    tokens.stylex.ts             # design tokens (defineVars)
    global.stylex.ts              # page-level globals only
  router.ts                      # router factory + QueryClient context
  routeTree.gen.ts               # auto-generated — do not edit
  index.css                      # minimal global CSS (@stylex; body reset)
  vite-env.d.ts                  # SVG, .tsrx, virtual module types
vite.config.ts                   # plugin order matters (see below)
```

## Component organization

Feature-first — not atomic design. Base UI is the atom layer; TanStack routes are pages.

| Location                                | Purpose                                                                                           |
| --------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `components/ui/`                        | Reusable styled Base UI pieces. Start as `.stylex.ts`; add `.tsrx` wrappers when logic is needed. |
| `components/features/<name>/`           | Feature UI: co-locate `.tsrx` + `.stylex.ts`.                                                     |
| `App.tsrx` (or future `features/home/`) | Page-level composition of features.                                                               |
| `routes/*.tsx`                          | Thin route definitions only — `createFileRoute` + import a component.                             |
| `styles/`                               | Tokens and globals only — not feature styles.                                                     |

When a second feature needs the same styled control, promote it from a feature into `components/ui/`.

## TanStack Query

- Packages: `@tanstack/react-query`, `@tanstack/react-router-ssr-query`.
- `getRouter()` in `src/router.ts` creates a `QueryClient`, passes it as router `context`, and calls `setupRouterSsrQueryIntegration`.
- `__root.tsx` uses `createRootRouteWithContext<{ queryClient: QueryClient }>()`.
- Shared query keys/options in `src/lib/` (e.g. `todosQueryOptions()`).
- Route loaders prefetch with `context.queryClient.ensureQueryData(...)`.
- Put heavy `useMutation` / `useQuery` logic in plain `.ts` hooks when TSRX `@{}` blocks struggle with generics or large object literals — see `todo-list/use-todo-list.ts`.
- Keep raw `fetch` demos (e.g. `APITester`) separate from Query-based features.

## TSRX (`.tsrx`)

UI components live in `.tsrx` files. JSX and logic go inside `@{...}` statement containers:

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

### `.tsrx` vs `.tsx`

| Extension           | Use for                                                |
| ------------------- | ------------------------------------------------------ |
| `.tsrx`             | UI components with TSRX `@{...}` syntax                |
| `.tsx` in `routes/` | TanStack route modules (codegen requires `.ts`/`.tsx`) |
| `.ts`               | API routes, router factory, utilities                  |

Route files cannot be `.tsrx` — TanStack Router only discovers `.ts`, `.tsx`, `.js`, `.jsx`, `.vue`. Keep routes thin and import from `.tsrx` components.

Plain `.tsx`/`.ts` files importing `.tsrx` modules need declarations in `src/vite-env.d.ts`.

## TanStack Start

- Pages: `src/routes/**/*.tsx` using `createFileRoute`.
- API routes: `server.handlers` on the route export (see `src/routes/api/`).
- Root layout / `<html>` shell: `src/routes/__root.tsx`.
- Do not add a standalone `index.html` or `Bun.serve()` entry — routing is file-based.
- `routeTree.gen.ts` is generated; regenerate via dev/build, don't hand-edit.

## StyleX

- **Tokens / globals**: `src/styles/tokens.stylex.ts`, `src/styles/global.stylex.ts`.
- **Feature styles**: co-located `*.stylex.ts` next to the feature component.
- **Shared UI styles**: `src/components/ui/*.stylex.ts`.
- Apply in components: `{...stylex.props(styles.foo)}`.
- Use **relative imports** inside `*.stylex.ts` (the StyleX Babel plugin does not resolve `@/` aliases).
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
- Shared part styles live in `components/ui/base-ui.stylex.ts` until promoted to dedicated wrappers.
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
  babel({ presets: [reactCompilerPreset()] }),
];
```

Do not reorder casually — TSRX and StyleX must run before TanStack/Vite React. React Compiler runs via `@rolldown/plugin-babel` after `@vitejs/plugin-react` ([docs](https://react.dev/learn/react-compiler/installation)).

## TypeScript

- Config: `tsconfig.json` with `@tsrx/typescript-plugin`.
- Asset types: `src/vite-env.d.ts` declares `*.svg`, `*.tsrx`, and `virtual:stylex:runtime`.
- Path alias: `@/*` → `./src/*` (works in `.tsrx`/`.tsx`; use **relative imports** in `*.stylex.ts` — StyleX Babel plugin does not resolve aliases).

## Linting and formatting

- **ESLint** flat config in `eslint.config.js` — `typescript-eslint` for `.ts`/`.tsx`, `@tsrx/eslint-plugin` + `@tsrx/eslint-parser` for `.tsrx`.
- **Prettier** in `prettier.config.js` — `@tsrx/prettier-plugin` required for `.tsrx` files.
- Core ESLint rules are scoped to `.ts`/`.tsx` only (TSRX AST breaks generic rules like `no-dupe-args`).
- Generated/ignored: `src/routeTree.gen.ts`, `.output/`, `.stylex/`.

## React Doctor

- Run `bun run doctor:all` for local/agent scans (TSRX components + full project). Use `bun run doctor` alone to match CI.
- Run `bun run doctor:tsrx` to scan only `.tsrx` component files.
- Use `bun run doctor -- --verbose --scope changed` before commits for route-level regressions.
- Config: `doctor.config.ts` — excludes build output (`.output/`) and tunes dead-code rules for StyleX + TSRX false positives.
- CI: `.github/workflows/react-doctor.yml` — TSRX component scan (`doctor:tsrx`) then advisory react-doctor action on PRs/`main`.
- Agent skill: `skills/react-doctor/` (installed via `bunx react-doctor install`).

## Do / Don't

| Do                                            | Don't                                                           |
| --------------------------------------------- | --------------------------------------------------------------- |
| `bun install`, `bun dev`, `bun run typecheck` | `npm`, `pnpm`, `yarn`, plain `tsc`                              |
| Co-locate feature styles with features        | Put feature styles in `styles/`                                 |
| Style with StyleX in `*.stylex.ts`            | Add Tailwind, CSS Modules, or large CSS files                   |
| Use Base UI + StyleX for UI primitives        | Reach for styled libraries (MUI, Radix themes, etc.)            |
| Keep `routes/` thin                           | Put feature logic in route files                                |
| Put routes in `src/routes/`                   | Create `index.html`, `frontend.tsx`, or `Bun.serve()` app entry |
| Use `.tsrx` for UI components                 | Convert TanStack route files to `.tsrx`                         |
| Commit source styles and components           | Commit `.stylex/`, `.output/`, `node_modules/`                  |

## References

- TSRX: https://tsrx.dev/llms.txt
- Base UI: https://base-ui.com/llms.txt
- StyleX: https://stylexjs.com/docs
