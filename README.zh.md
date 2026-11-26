# dsh-close-shortcuts

把 DeepSeek Harness Desktop 的关闭快捷键拆开，让 Mod+W 与 Mod+Shift+W 不再做同一件事。

DSH 0.2.2 把 `page.close` 一条命令绑在 Mod+W 上：右侧栏某页面有焦点时关闭该页面，
没有页面有焦点时同一次按键关闭整个窗口。
本插件保留 Mod+W 关闭页面的职责，把窗口关闭移到独立命令。

| 输入 | 修改前 | 修改后 |
| --- | --- | --- |
| Mod+W，右侧栏页面有焦点 | 关闭页面 | 关闭页面 |
| Mod+W，没有页面有焦点 | 关闭窗口 | 什么都不做 |
| Mod+Shift+W | 无动作 | 关闭窗口 |
| Mod+W，弹窗打开 | 关闭弹窗 | 关闭弹窗 |
| File 菜单「关闭页面或窗口」（鼠标） | 关闭页面或窗口 | 不变 |

`Mod` 在 macOS 上是 Command，在 Windows 和 Linux 上是 Control。

## 要求

- DeepSeek Harness Desktop 0.2.2-rc.3 或更新版本（`page.close` 会回退为关窗的版本）。
- 浏览器中无效：浏览器标签页自身的 Cmd/Ctrl+W 不会进入应用。

## 安装

在源码检出目录运行 `npm ci` 安装开发依赖并构建插件。
把这个目录作为本地 bundle 安装：**Plugins** > **Add plugin**，或由助手执行 `install_bundle`。
安装后 **Plugins** 中显示为 **Split close shortcuts** / **拆分关闭快捷键**。

## 使用

- **Settings** > **Shortcuts** 里会出现新的 **关闭窗口** 行，键位 `⌘⇧W`（Windows、Linux 为 `Ctrl+Shift+W`）。
  两行都可以在那里随时重新绑定；本插件的守卫只决定一次关闭能否继续走到关窗，因此拆分仍然成立。
- 在右侧栏之外按 Mod+W：不关闭任何东西。
- 按 Mod+Shift+W：关闭窗口；若有弹窗占用输入，或其他功能已占用该组合，则不会关窗。

## 限制

- DSH 没有公开的「替换其他功能快捷键解析器」的接口，
  所以插件包装运行中的 `page.close` 命令（`ctx.shortcuts.registry.commands`），
  并在键盘触发的关闭执行期间让 `shortcuts.closeWindow()` 返回空操作。
  命令目录变化时会重新包装，卸载时还原。
  将来 DSH 若移除 `registry.commands`、更改命令名、改变解析器形状或把 `page.close` 改为异步，守卫可能会失效；
  此时插件会按 fail-open 退回 DSH 原生关窗行为，并在私有注册表缺失时输出一次控制台告警。
- File 菜单项属于 Desktop 外壳，不由本插件控制：鼠标点击菜单项在没有页面聚焦时仍会关窗。
- 弹窗打开时 Mod+Shift+W 故意不处理，避免在弹窗之下关掉窗口。
- 右侧栏没有焦点时，Mod+W 被消费但什么都不关；只有 Mod+Shift+W 关窗。

## 卸载

在 **Plugins** 里停用该 bundle。插件会把 `page.close` 的解析器还原，并移除自己的 `window.close` 命令。
