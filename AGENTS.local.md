# AGENTS.local

Project rules for this DSH plugin bundle.
This file supplements [AGENTS.md](AGENTS.md) and takes precedence where the two conflict.
Inside `default-workspace`, shared plugin development, UI, Atlas, and release rules live
in the workspace root's `AGENTS.local.md` and `.agents/skills/`; keep only rules specific to this bundle here.

## Scope

This bundle assigns the DSH Desktop `page.close` command and window closing to two separate shortcuts,
by wrapping the `page.close` resolver.
[docs/README.md](docs/README.md) records the guard’s limits and unload behavior.

## Documentation and locales

- Keep `README.md` (English) and `README.zh.md` (Chinese) for users; read [DESIGN.md](DESIGN.md)
  before changing product behavior, and index implementation notes and verification records
  in [docs/README.md](docs/README.md).
- Maintain all eight locales (`en`, `zh`, `ja`, `de`, `es`, `fr`, `pt`, `ru`) together
  across `locale/*.json` and runtime labels.
- Keep the plugin page to a short `meta.description` plus one image and a guide link in `docs/DETAIL.md` (English)
  and `docs/DETAIL.zh.md` (Chinese); other locales fall back to English.
- Write design and development documents in Chinese.
  Put new design records in `docs/` and list them in its index.

## Structure and boundaries

- Keep this bundle independently installable and toggleable,
  using supported DSH plugin APIs only (do not modify DSH or patch its internals).
  Keep the factory side-effect-free and release resources in `apply` via `ctx.effect` or `ctx.on`.
- Source lives under `src/` (`host/`, `client/`); `index.js`, `client.js`,
  and compiled `scripts/*.mjs` are build outputs ignored by Git.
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

- Run `pnpm install --frozen-lockfile` on checkout.
  Run `npm test`, `npm run check`, and `npm pack --dry-run --json` to verify.
- After a DSH upgrade, run `node scripts/sync-types.mjs` to repin the type packages
  and then `npm run check`; confirm Mod+W and Mod+Shift+W in the running UI.
  If `page.close` is renamed, the guard stops working without an error; update the limits section
  of the README when that happens.
- Format edited Markdown with `docs/scripts/reflow md <path>`, and run `prek install` once
  after cloning, because Git does not copy hooks (in the DSH sandbox,
  commit with `PREK_HOME="${TMPDIR:?}/prek-dsh" git commit -m "..."`).
