# dsh-close-shortcuts

[English](README.md)

拆分 DeepSeek Harness Desktop 的关闭快捷键，使 `Mod+W` 仅关闭当前聚焦的右侧栏页面，
关闭窗口改由 `Mod+Shift+W`（`window.close`）触发（macOS 上 `Mod` 为 Command，其他平台为 Ctrl）。

| 输入 | 修改前 | 修改后 |
| --- | --- | --- |
| `Mod+W`，右侧栏页面聚焦 | 关闭页面 | 关闭页面 |
| `Mod+W`，无聚焦页面 | 关闭窗口 | 不执行关闭 |
| `Mod+Shift+W` | 无动作 | 关闭窗口 |
| `Mod+W`，弹窗打开 | 关闭弹窗 | 关闭弹窗 |
| File 菜单「关闭页面或窗口」 | 不变 | 不变 |

需要 DeepSeek Harness Desktop `0.2.2-rc.3` 或更新版本（浏览器标签页会优先截取 `Cmd/Ctrl+W`，故仅桌面端生效）。
可在 **设置 → 快捷键** 随时调整两项绑定。
在源码目录运行 `pnpm install` 后，从 **插件 → 添加插件** 选择本目录（或用 `install_bundle` 安装）；
在 **插件** 页停用即可还原。

[项目文档](docs/README.md)
