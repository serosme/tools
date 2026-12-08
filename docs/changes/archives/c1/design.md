---
change: C1
title: 托盘重启
---

# 托盘重启：设计

## 现状

- `electron/tray/index.ts`：托盘模块。`createTray()` 建托盘并订阅 `browser-window-created` 触发 `refresh()`；`refresh()`（`electron/tray/index.ts`）用 `Menu.buildFromTemplate` 拼菜单——先列出 `getWindows()` 的各窗口子菜单，末尾是 `{ type: 'separator' }` 加一个 `Quit`（`click: () => app.quit()`）。`app` 已从 `electron` 导入。
- `electron/index.ts`：主进程入口，`app.whenReady()` 里依次启动服务、注册 IPC、建命令面板窗口、注册快捷键、`createTray()`。
- `electron/windows/index.ts`：窗口登记表与 `quitting` 标记，`before-quit` 置位后 `close` 不再拦截，窗口可真正关闭。

## 方案与取舍

在 `refresh()` 的模板里，把现有末尾的 `Quit` 之前插入一个 `Restart` 项，与 `Quit` 同处分隔线之后：

```ts
{ type: 'separator' },
{ label: 'Restart', click: () => { app.relaunch(); app.quit() } },
{ label: 'Quit', click: () => app.quit() },
```

重启用 `app.relaunch()` 安排新进程、再 `app.quit()` 走正常退出：`quit` 触发的 `before-quit` 会把 `quitting` 置位，窗口按既有「退出时真正关闭」逻辑真正关闭，托盘与全局快捷键随进程一起结束；新进程重新走一遍 `app.whenReady()` 启动流程（服务、IPC、命令面板、快捷键、托盘）。逻辑内联在已持有 `app` 的托盘模块，不新增文件、不新增依赖。

| 备选 | 优点 | 代价 | 结论 |
| --- | --- | --- | --- |
| `app.relaunch()` + `app.exit()` | 立即退出、不等待窗口关闭 | 跳过 `before-quit`/`close` 钩子，窗口与资源可能未干净收尾 | 放弃，因为与既有「退出时真正关闭」的收尾路径不一致 |
| 自建外部拉起（子进程 spawn 可执行文件） | 完全可控 | 需自行处理可执行路径、参数、工作目录，开发/打包差异大 | 放弃，因为 `app.relaunch()` 已由 Electron 覆盖这些细节 |
| `app.relaunch()` + `app.quit()` | 复用官方机制，与既有退出收尾一致 | 退出需等窗口关闭完成，略慢 | **采用** |

## 约束

- 平台：仅 Windows（与既有桌面外壳一致）。
- 依赖：不引入第三方依赖，只用 Electron 内置 `app.relaunch()` / `app.quit()`。
- 兼容边界：不改动现有窗口子菜单、`Quit` 行为与关窗/退出逻辑，仅在末尾段插入一项。

## 风险

- 开发模式（`pnpm dev`）：Electron 由 `electron-forge start` 单独拉起，`nuxt dev`（2080 服务）由 `run-p --race` 单独管理。点 `Restart` 时旧 Electron 退出会让 `run-p --race` 连带终止 dev，2080 服务随之消失；`app.relaunch()` 拉起的新 Electron 在 `app.isPackaged` 为 false 时跳过内置服务，`startServer` 内的 `waitForServer`（`electron/server/index.ts`）会空转满 30 秒才静默返回。这 30 秒里 `createCommandWindow`、`createTray`、快捷键都尚未执行（`electron/index.ts` 在 `await startServer()` 之后才建它们），表现为托盘与窗口长时间缺失；30 秒后命令面板加载 `http://localhost:2080/command` 也因无服务而失败。即开发模式下重启会使壳子空转 30 秒且窗口无内容，不只是「没有 2080 服务」。打包模式不受影响（进程内自带服务）。本次不特殊处理，作为已知限制。
- 回归面：`electron/tray/index.ts` 的 `refresh()` 菜单模板——新增项后需确认窗口子菜单与 `Quit` 仍在、顺序为「分隔线、Restart、Quit」。
