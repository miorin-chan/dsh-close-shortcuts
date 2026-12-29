# dsh-close-shortcuts

[English](README.md)

拆分 DeepSeek Harness macOS 桌面版的关闭快捷键，使 `⌘W` 仅关闭当前聚焦的右侧栏页面，
关闭窗口改由 `⌘⇧W`（`window.close`）触发。

| 输入 | 修改前 | 修改后 |
| --- | --- | --- |
| `⌘W`，右侧栏页面聚焦 | 关闭页面 | 关闭页面 |
| `⌘W`，无聚焦页面 | 关闭窗口 | 不执行关闭 |
| `⌘⇧W` | 无动作 | 关闭窗口 |
| `⌘W`，弹窗打开 | 关闭弹窗 | 关闭弹窗 |
| File 菜单「关闭页面或窗口」 | 不变 | 不变 |

仅适用于 **DeepSeek Harness macOS 桌面版**（在 Windows、Linux 和浏览器标签页中不生效）。
可在 **设置 → 快捷键** 随时调整两项绑定。
在源码目录运行 `pnpm install` 后，从 **插件 → 添加插件** 选择本目录（或用 `install_bundle` 安装）；
在 **插件** 页停用即可还原。

[项目文档](docs/README.md)
