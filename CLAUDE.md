---
description: Bun + TSRX + TanStack Start + StyleX project conventions. Read AGENTS.md for full details.
alwaysApply: true
---

Read **[AGENTS.md](./AGENTS.md)** before making changes. This repo uses an unusual stack; generic React/Bun advice is often wrong here.

## Quick reference

- **Runtime**: Bun. **Bundler/dev**: Vite + TanStack Start + Nitro (Bun preset). Not `Bun.serve()`.
- **Components**: `.tsrx` files with `@{...}` blocks (`@tsrx/react`). Typecheck: `bun run typecheck` (`tsrx-tsc`).
- **Routes**: `src/routes/` (file-based). Root shell: `src/routes/__root.tsx`.
- **Styles**: StyleX — tokens/globals in `src/styles/`; feature styles co-located in `components/features/`. Base UI part styles in `components/ui/`. Minimal `index.css` only.
- **StyleX dev gotcha**: `/virtual:stylex.css` must be linked in `__root.tsx` head (dev only).
- **Lint/format**: `bun run lint`, `bun run format:check` — TSRX plugins required for `.tsrx`.

## Commands

```sh
bun dev              # vite dev
bun run build        # → .output/
bun start            # production server
bun run typecheck    # tsrx-tsc, not tsc
bun test             # bun:test
```

Use `bun install` / `bun run <script>` — not npm/yarn/pnpm.

## Don't

- Don't add Tailwind, `Bun.serve()` entry points, standalone `index.html`, or plain `tsc`.
- Don't commit `.stylex/` or `.output/`.
- Don't hand-edit `src/routeTree.gen.ts`.

Full layout, plugin order, TypeScript notes, and doc links: **AGENTS.md**.
