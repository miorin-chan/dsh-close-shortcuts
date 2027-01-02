# Agent Guidelines

Bundle-specific rules for `@miorin/dsh-close-shortcuts`, supplementing the enclosing workspace `AGENTS.md`,
`AGENTS.local.md`, `plugins/AGENTS.md`, and `.agents/skills/`.

## Scope

This bundle assigns the macOS DSH Desktop `page.close` command and window closing
to two separate shortcuts, by wrapping the `page.close` resolver.
[docs/README.md](docs/README.md) records the guard’s limits and unload behavior.

## Documentation and locales

- Read [DESIGN.md](DESIGN.md) before changing product behavior, and index implementation notes
  and verification records in [docs/README.md](docs/README.md).
- Write design and development documents in Chinese.
  Put new design records in `docs/` and list them in its index.

## Structure and boundaries

- Read the header of [src/client/index.ts](src/client/index.ts) before changing the client,
  and update it when a DSH-internal dependency or its fallback changes.
- Keep the [Host half](src/host/index.ts) inert; it only lets the bundle row load.
- The guard never re-decides whether a page can close and never reads right-sidebar state.
  It only turns `shortcuts.closeWindow()` into a no-op during a keyboard close’s `run()`,
  and leaves closeable pages, dialog priority, and stale targets to the original resolver.
- Fail safe on DSH internals: when `ctx.shortcuts.registry.commands` or the command object is missing,
  do not wrap; keep DSH’s behavior and do not guess the sidebar state.
- `test/client.test.mts` uses a fake `ctx` to pin the default `window.close` binding,
  the guard’s four outcomes (no page, closeable page, dialog, menu), and wrapping and restoring
  on re-registration and unload.

## Build, check, and format

- After a DSH upgrade, run `node scripts/sync-types.mjs` to repin the type packages
  and then `pnpm run check`; confirm ⌘W and ⌘⇧W in the running macOS Desktop UI.
  If `page.close` is renamed, the guard stops working without an error; update the limits section
  of the README when that happens.
