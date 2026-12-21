# AGENTS.local

本文件补充 [通用规则](AGENTS.md)。
项目专属规则在其适用范围内优先。

## 范围与项目文档

将 DSH Desktop 的 `page.close` 与窗口关闭分配给两个独立快捷键。
本项目保持独立安装和启停。

[README.md](README.md) 为英文用户说明，[README.zh.md](README.zh.md) 为中文版本。
[DESIGN.md](DESIGN.md) 是产品设计入口，修改产品行为前先阅读它，了解用户问题、目标体验、边界与可观察的成功标准。
实现契约、方案与实际验证记录与产品设计分开，通过[项目文档索引](docs/README.md)查阅（行为说明、维护约束与验证入口）。
设计与开发说明优先用中文。修改文案时同步维护八种 locale（`en zh ja de es fr pt ru`）。
新增设计记录放在 `docs/` 并登记到索引，发布时通过 `CHANGELOG.md` 记录变化。
进度、排期与调试记录留在任务记录中，任务收尾前将已确认的产品决定写回 [DESIGN.md](DESIGN.md) 并留链接。
插件详情页要整体短、每项一眼能懂。
只展示用户当下需要知道或操作的内容，细节按需展开。

## 结构

`npm run build:tools` 从 `scripts/` 下的 `.mts` 生成同路径 `.mjs`，Git 跟踪 TypeScript 源码。
Node.js 22.18 或更新版本直接运行 `.test.mts`。

- [浏览器源码](src/client/index.ts) 构建为 `client.js`。
  修改前先读源码顶部的机制说明。
- [Host 源码](src/host/index.ts) 构建为 `index.js`，保持无副作用，只用于让 bundle 行被加载。
- Git 忽略 [构建脚本](scripts/build.mts) 生成的 JavaScript 文件，npm 打包时包含这些文件。
  DSH 类型依赖用 `import type` 引入。
- `test/client.test.mts` 用假的 `ctx` 固定三件事：`window.close` 的默认键位、`page.close` 守卫的四种出口（无页面、
  可关闭页面、弹窗、菜单），以及重新注册与卸载时的包装/还原。
- `locale/*.json` 存放 Plugin Manager 的本地化元数据。

## 复用 DSH 原生界面

- 优先复用 DSH 原生组件、行为、主题 token 和同类界面布局，以减少自写代码和维护成本。
- 当前版本有受支持的运行时入口且性能可接受时，优先通过公开插槽、
  组件工厂或宿主提供的可加载模块动态复用，让宿主提供组件实现。
  只有现有组件和扩展点无法满足需求时，才补足必要的插件实现。
- 静态引入或打包官方代码或资源时，在引用处标注上游包名、版本或提交、源码路径及符号名，便于升级时回看和同步，
  并保留适用的许可证与署名。

## 实现

- 常见操作按钮优先使用易识别的图标，仅在图标无法明确表达操作含义时使用可见文字。
- 编写插件时，除非有特殊说明，否则使用 TypeScript。
  复用与目标 DSH 版本匹配的官方类型，在接口、配置和事件中保留类型信息，并同步维护类型依赖。
- 新实现限于 DSH 支持的插件 API 和扩展点。
  禁止修改 DSH 源码或安装产物，也禁止用全局猴子补丁或覆写内部实现来绕过边界。
  扩展点不足时说明缺口，并将实现限制在插件能力内。
  下面的守卫约定描述现有实现的维护边界。
- 守卫不能重新判断「页面能不能关」，也不得读取右栏内部状态：
  它只在一段键盘关闭的 `run()` 里把 `shortcuts.closeWindow()` 变成空操作，页面能否关闭、
  弹窗优先级、过期目标全部交给原解析器。
- 所有对 DSH 内部结构的访问都要 fail-safe：取不到 `ctx.shortcuts.registry.commands` 或命令对象时，不做包装，
  保持 DSH 原行为，不要猜侧栏状态。
- DSH 升级后先更新类型依赖并运行 `npm run check`，再在真实界面确认 Mod+W / Mod+Shift+W 两个方向。
  若 `page.close` 名称变化，守卫会失效但不报错；发现失效时同步更新 README 的限制段。

将注册与清理放在 `apply` 的 `ctx.effect` 或 `ctx.on` 中，保持 factory 无副作用。
在客户端入口头部记录对 DSH 内部结构的依赖和退化行为。

## 版本与验证

主版本升级由用户决定，常规迭代沿用当前主版本。

- 新检出后在项目根运行 `pnpm install --frozen-lockfile`，安装锁定的开发依赖并生成运行文件。
  改动源码后用 `npm run build` 更新产物，用 `npm test` 重新构建并测试。
- 在 DSH shell 运行 `npm run check`，依次核对产物、运行测试、检查类型并核对当前 DSH 的类型包版本。
  升级 DSH 后先执行 `node scripts/sync-types.mjs` 查看新的固定版本。
- 用 `node --check client.js && node --check index.js` 验证语法，用 `npm pack --dry-run --json` 核对发布文件。
- 在默认工作区根运行 `node tools/new-dsh-plugin/cli.mts --check plugins/dsh-close-shortcuts`。
- 安装、卸载及实机验证使用一次性 profile。
  报告区分夹具测试和实机观察。
- 用 `docs/scripts/reflow md <path>` 重排修改过的英文 Markdown。
  命令需要 Python 3.11 或更新版本。
- 在项目根运行 `prek install`，之后提交时会自动重排暂存的 Markdown。
- 在 DSH 沙箱内提交时，用 `PREK_HOME="${TMPDIR:?}/prek-dsh" git commit -m "<commit message>"`，
  让 reflow 钩子照常运行，并把 `prek` 的缓存和日志写到可写的临时目录。
