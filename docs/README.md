# 项目文档

- [产品设计](../DESIGN.md)：问题、目标体验、边界与成功标准。
- [英文说明](../README.md) · [中文说明](../README.zh.md)：快捷键行为表与安装方式。
- [实现约束与验证步骤](../AGENTS.md)

## 实现边界与卸载

- DSH 未提供替换其他功能快捷键解析器的公开接口，
  插件通过包装运行时的 `page.close` 命令（`ctx.shortcuts.registry.commands`），
  在键盘关闭流程中使 `shortcuts.closeWindow()` 空转，并在目录变化时重新挂载、停用时还原。
- 若未来 DSH 变更 `registry.commands`、命令名、解析器结构或异步化 `page.close`，
  守卫将 fail-open 退回原生关窗并在控制台警告；仅在 macOS 桌面版生效，打开弹窗时故意忽略 `⌘⇧W`，以免在弹窗下方关闭窗口。
- 停用插件即还原原始 `page.close` 解析器并移除 `window.close` 命令。
