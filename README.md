# dsh-close-shortcuts

Splits DeepSeek Harness Desktop's closing shortcuts so Mod+W and Mod+Shift+W stop doing the same thing.

DSH 0.2.2 binds one command, `page.close`, to Mod+W.
When a right-sidebar page has focus it closes that page; when none does, the same press closes the whole window.
This plugin keeps Mod+W on the page and moves the window close to its own command.

| Input | Before | With this plugin |
| --- | --- | --- |
| Mod+W, sidebar page focused | closes the page | closes the page |
| Mod+W, nothing focused | closes the window | does nothing |
| Mod+Shift+W | nothing | closes the window |
| Mod+W, dialog open | closes the dialog | closes the dialog |
| File > Close Page or Window (mouse) | closes the page or window | unchanged |

`Mod` is Command on macOS and Control on Windows and Linux.

## Requirements

- DeepSeek Harness Desktop 0.2.2-rc.3 or newer (the version whose `page.close` command falls back
  to closing the window).
- No effect in the browser: a browser tab's own Cmd/Ctrl+W never reaches the app.

## Install

Run `npm ci` in the source checkout to install the development dependencies and build the plugin.
Install this directory as a local bundle: **Plugins** > **Add plugin**,
or let the agent run `install_bundle` on this directory.
The plugin appears in **Plugins** as **Split close shortcuts** / **拆分关闭快捷键**.

## Use

- **Settings** > **Shortcuts** lists a new **Close window** row with `⌘⇧W` (Windows and Linux: `Ctrl+Shift+W`).
  Rebind either row there at any time; the split keeps working because the guard
  in this plugin only decides whether a close may continue into closing the window.
- Press Mod+W outside the right sidebar: nothing closes.
- Press Mod+Shift+W: the window closes, unless a dialog owns input or another feature already claims that combination.

## Limitations

- DSH exposes no public seam for replacing another feature's shortcut resolver,
  so the plugin wraps the live `page.close` command (`ctx.shortcuts.registry.commands`)
  and answers `shortcuts.closeWindow()` with a no-op while a keyboard close runs.
  The wrapper is re-applied when the catalog changes and removed on unload.
  A future DSH release that removes `registry.commands`, renames the command, reshapes the resolver,
  or makes `page.close` asynchronous can disable the guard; the plugin then fails open (Mod+W falls back
  to DSH's native window-close behavior) and logs a console warning when the private registry is missing.
- The File menu item is owned by the Desktop shell, not by this plugin.
  An explicit menu click still closes the window when no page is focused.
- While a dialog is open, Mod+Shift+W is left unhandled on purpose, so the window is not closed underneath the dialog.
- When nothing in the right sidebar has focus, Mod+W is consumed and does nothing; only Mod+Shift+W closes the window.

## Unload

Disable the bundle in **Plugins**.
The plugin restores the original `page.close` resolver and removes its `window.close` command.
