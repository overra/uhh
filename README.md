# uhh

Bun + React 19 app using [TSRX](https://tsrx.dev), [TanStack Start](https://tanstack.com/start), [StyleX](https://stylexjs.com), and [Base UI](https://base-ui.com).

Vite handles dev and build; Nitro (Bun preset) serves production output from `.output/`.

## Getting started

```bash
bun install
bun dev          # http://localhost:3000
```

## Scripts

| Command | Description |
|---------|-------------|
| `bun dev` | Start Vite dev server |
| `bun run build` | Production build → `.output/` |
| `bun start` | Run production server |
| `bun run typecheck` | Typecheck with `tsrx-tsc` |

## Project structure

```
src/
  routes/          # TanStack Start pages and API routes
  *.tsrx           # TSRX components
  styles/          # StyleX styles (*.stylex.ts)
```

## For contributors (and agents)

This stack is non-standard. Read **[AGENTS.md](./AGENTS.md)** before making changes — it covers TSRX syntax, StyleX + TanStack dev wiring, Base UI styling, and common pitfalls.
