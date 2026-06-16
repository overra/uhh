# uhh

A full-stack React 19 app on **Bun**, built with an unconventional but cohesive stack:

| Layer | Choice |
| --- | --- |
| Runtime / package manager | [Bun](https://bun.sh) |
| UI syntax | [TSRX](https://tsrx.dev) (`.tsrx` components) |
| Framework | [TanStack Start](https://tanstack.com/start) (SSR, file routes, API routes) |
| Server state | [TanStack Query](https://tanstack.com/query) |
| Styling | [StyleX](https://stylexjs.com) |
| Primitives | [Base UI](https://base-ui.com) (unstyled, styled with StyleX) |
| Dev / build | Vite |
| Production server | Nitro (Bun preset) → `.output/` |
| React Compiler | enabled via Babel |

There is no standalone `index.html` or `Bun.serve()` app entry — routing and the HTML shell come from TanStack Start.

## Getting started

```bash
bun install
bun dev          # http://localhost:3000
bun run build    # production build → .output/
bun start        # run .output/server/index.mjs
```

Use **`bun run typecheck`** (`tsrx-tsc`), not plain `tsc`.

## Scripts

| Command | Description |
| --- | --- |
| `bun dev` | Vite dev server |
| `bun run build` | Production build |
| `bun start` | Run production server |
| `bun run typecheck` | Typecheck with TSRX plugin |
| `bun run lint` / `lint:fix` | ESLint |
| `bun run format` / `format:check` | Prettier |
| `bun run doctor:all` | React Doctor — TSRX components + full project |
| `bun run doctor:tsrx` | React Doctor — `.tsrx` components only |
| `bun run doctor` | React Doctor — routes/project (matches CI action) |

## Project structure

```
src/
  App.tsrx                         # home page composer
  app.stylex.ts                    # styles co-located with App
  components/
    ui/                            # shared Base UI + StyleX styles
      base-ui.stylex.ts
    features/
      api-tester/                  # one folder per feature
        APITester.tsrx
        api-tester.stylex.ts
      todo-list/                   # TanStack Query + optimistic UI demo
        TodoList.tsrx
        use-todo-list.ts
        todo-list.stylex.ts
  lib/                             # shared client/server helpers (query options, stores)
    todos.ts
    todo-store.ts
  routes/                          # TanStack glue (.tsx / .ts only)
    __root.tsx                       # HTML shell, StyleX dev wiring
    index.tsx                        # "/" → imports App
    todos.tsx                        # "/todos" → TodoList + loader prefetch
    api/                             # server route handlers
  styles/
    tokens.stylex.ts                 # design tokens
    global.stylex.ts                 # page-level globals
  router.ts
  routeTree.gen.ts                   # generated — do not edit
```

**Convention:** UI lives in `.tsrx` + co-located `*.stylex.ts`. Routes stay thin and import components. Tokens/globals only in `src/styles/`.

---

## How to work in this stack

### 1. TSRX component (`.tsrx`)

Logic and JSX go inside `@{...}` blocks — no `return` keyword:

```tsx
// src/components/features/my-feature/Widget.tsrx
import { useState } from "react";
import * as stylex from "@stylexjs/stylex";
import { widgetStyles } from "./widget.stylex";

export function Widget() @{
  const [open, setOpen] = useState(false);

  <button
    {...stylex.props(widgetStyles.trigger)}
    onClick={() => setOpen(!open)}
  >
    {open ? "Close" : "Open"}
  </button>
}
```

See `src/App.tsrx` and `src/components/features/api-tester/APITester.tsrx` for full examples.

### 2. StyleX styles (co-located `*.stylex.ts`)

Define styles next to the component. Import tokens with **relative paths** (the StyleX Babel plugin does not resolve `@/`):

```ts
// src/components/features/my-feature/widget.stylex.ts
import * as stylex from "@stylexjs/stylex";
import { colors } from "../../../styles/tokens.stylex";

export const widgetStyles = stylex.create({
  trigger: {
    backgroundColor: colors.bunCream,
    color: colors.surface,
    paddingBlock: "0.5rem",
    paddingInline: "1rem",
    borderRadius: 8,
    cursor: "pointer",
  },
});
```

Apply in TSRX/TSX with `{...stylex.props(widgetStyles.trigger)}`.

Shared control styles (buttons, inputs, selects) live in `src/components/ui/base-ui.stylex.ts`.

### 3. Wire a page (TanStack route)

Route files must be `.tsx` — TanStack Router does not discover `.tsrx`. Keep them thin:

```tsx
// src/routes/about.tsx
import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/features/about/AboutPage.tsrx";

export const Route = createFileRoute("/about")({
  component: AboutPage,
});
```

The home route is the same pattern:

```tsx
// src/routes/index.tsx
import { createFileRoute } from "@tanstack/react-router";
import App from "../App.tsrx";

export const Route = createFileRoute("/")({
  component: App,
});
```

`routeTree.gen.ts` updates automatically in dev/build.

### 4. API route

Server handlers live beside page routes under `src/routes/api/`:

```ts
// src/routes/api/hello.ts
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/hello")({
  server: {
    handlers: {
      GET: async () =>
        Response.json({ message: "Hello, world!", method: "GET" }),
    },
  },
});
```

The included **API tester** feature (`APITester.tsrx`) calls `/api/hello` from the browser with raw `fetch`.

### 5. TanStack Query + optimistic updates

`QueryClient` lives on the router context (`src/router.ts`) via `@tanstack/react-router-ssr-query`. Routes can prefetch in loaders; components use `useQuery` / `useMutation`.

**Router setup:**

```ts
// src/router.ts
import { QueryClient } from "@tanstack/react-query";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";

export function getRouter() {
  const queryClient = new QueryClient();
  const router = createRouter({ routeTree, context: { queryClient } });
  setupRouterSsrQueryIntegration({ router, queryClient });
  return router;
}
```

**Query options + route loader:**

```ts
// src/lib/todos.ts
export const todosQueryOptions = () =>
  queryOptions({ queryKey: ["todos"], queryFn: fetchTodos });

// src/routes/todos.tsx
export const Route = createFileRoute("/todos")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(todosQueryOptions()),
  component: TodoList,
});
```

**Optimistic mutations** live in a plain `.ts` hook (`use-todo-list.ts`) — complex hook logic is easier to typecheck outside `.tsrx`:

```ts
const addMutation = useMutation({
  mutationFn: createTodo,
  onMutate: async (title) => {
    await queryClient.cancelQueries({ queryKey: todosQueryKey });
    const previous = queryClient.getQueryData(todosQueryKey);
    queryClient.setQueryData(todosQueryKey, (old = []) => [...old, optimisticTodo]);
    return { previous };
  },
  onError: (_err, _title, context) => {
    queryClient.setQueryData(todosQueryKey, context?.previous);
  },
  onSettled: () => queryClient.invalidateQueries({ queryKey: todosQueryKey }),
});
```

Try it at `/todos` (linked from the home page). API routes `/api/todos` and `/api/todos/$id` use an in-memory store with ~300ms artificial delay so optimistic UI is visible.

### 6. Base UI + StyleX

Base UI ships unstyled primitives. Style each part with StyleX:

```tsx
import { Button } from "@base-ui/react/button";
import { Select } from "@base-ui/react/select";
import * as stylex from "@stylexjs/stylex";
import { baseUiStyles } from "@/components/ui/base-ui.stylex";

<Button type="submit" {...stylex.props(baseUiStyles.button)}>
  Send
</Button>

<Select.Root items={items} defaultValue="GET">
  <Select.Trigger
    {...stylex.props(baseUiStyles.selectTrigger)}
    aria-label="HTTP method"
  >
    <Select.Value />
  </Select.Trigger>
  {/* … */}
</Select.Root>
```

Use `aria-label` (or visible labels) on controls — React Doctor flags unlabeled inputs in CI.

State selectors like `[data-disabled]` and `[data-highlighted]` work in StyleX style objects (see `base-ui.stylex.ts`).

### 7. StyleX in dev (TanStack Start)

TanStack renders HTML from `__root.tsx`, not Vite's `index.html`. Two dev-only hooks are required:

```tsx
// src/routes/__root.tsx (excerpt)
if (import.meta.env.DEV) {
  void import("virtual:stylex:runtime");
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    links: import.meta.env.DEV
      ? [{ rel: "stylesheet", href: "/virtual:stylex.css" }]
      : [],
    // …
  }),
});
```

Production bundles StyleX into hashed CSS automatically.

---

## Adding a feature (checklist)

1. Create `src/components/features/<name>/` with `<Name>.tsrx` + `<name>.stylex.ts`
2. Add shared styles to `components/ui/` if multiple features need the same control
3. Compose the feature from a page component (`App.tsrx` or a dedicated page `.tsrx`)
4. Add `src/routes/<path>.tsx` that imports the page component
5. Run `bun run typecheck`, `bun run lint`, `bun run doctor:all`

## Quality checks

```bash
bun run typecheck
bun run lint
bun run doctor:all     # preferred locally — scans .tsrx + routes
```

CI runs `doctor:tsrx` (compiled `.tsrx` scan with source-map remap) plus the standard [React Doctor](https://react.doctor) action on PRs.

## For contributors and agents

This stack has sharp edges (TSRX vs route file types, StyleX dev wiring, relative imports in `.stylex.ts`). See **[AGENTS.md](./AGENTS.md)** for full conventions, plugin order, and pitfalls.

## References

- TSRX: https://tsrx.dev/llms.txt
- TanStack Start: https://tanstack.com/start
- StyleX: https://stylexjs.com/docs
- Base UI: https://base-ui.com/llms.txt
