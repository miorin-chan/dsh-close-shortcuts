# dsh-close-shortcuts

[简体中文](README.zh.md)

Splits DeepSeek Harness Desktop's closing shortcuts so `Mod+W` only closes a focused right-sidebar page
and `Mod+Shift+W` (`window.close`) closes the window (`Mod` is Command on macOS and Control elsewhere).

| Input | Before | With this plugin |
| --- | --- | --- |
| `Mod+W`, sidebar page focused | closes page | closes page |
| `Mod+W`, nothing focused | closes window | does nothing |
| `Mod+Shift+W` | nothing | closes window |
| `Mod+W`, dialog open | closes dialog | closes dialog |
| File › Close Page or Window | unchanged | unchanged |

Requires DeepSeek Harness Desktop `0.2.2-rc.3` or newer (no effect in browser tabs,
where the browser handles `Cmd/Ctrl+W` first).
Rebind either command in **Settings → Shortcuts**.
Run `pnpm install` in this directory and select it in **Plugins → Add plugin** (or via `install_bundle`);
disable in **Plugins** to unload cleanly.

[Project documentation](docs/README.md)
