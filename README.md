# dsh-close-shortcuts

[简体中文](README.zh.md)

Splits closing shortcuts on DeepSeek Harness Desktop for macOS so `⌘W` only closes a focused right-sidebar page
and `⌘⇧W` (`window.close`) closes the window.

| Input | Before | With this plugin |
| --- | --- | --- |
| `⌘W`, sidebar page focused | closes page | closes page |
| `⌘W`, nothing focused | closes window | does nothing |
| `⌘⇧W` | nothing | closes window |
| `⌘W`, dialog open | closes dialog | closes dialog |
| File › Close Page or Window | unchanged | unchanged |

Only valid on **DeepSeek Harness Desktop for macOS** (inactive on Windows, Linux, and browser tabs).
Rebind either command in **Settings → Shortcuts**.
Run `pnpm install` in this directory and select it in **Plugins → Add plugin** (or via `install_bundle`);
disable in **Plugins** to unload cleanly.

[Project documentation](docs/README.md)
