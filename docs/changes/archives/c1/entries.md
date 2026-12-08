# C1 入口变更

> 本次变更对能力入口清单的**增量**。归档时由归档那一步合并进 `docs/specs/s1.entries.md`。
> 只写**这次新增或变化**的条目，没变的不要抄；某节没有内容就**整节删掉**。
> 位置只写到文件，不写行号。表格列与归档版清单完全一致，归档时按主键匹配、整行替换或追加：
> `接口` / `函数` 按「名称」，`触发点` 按「触发」，`依赖` 按「能力 + 入口」。

## 触发点

| 触发 | 位置 | 说明 |
| --- | --- | --- |
| 托盘菜单项 | electron/tray/index.ts | Show / DevTools / Close / Restart / Quit；点 Restart 会重新拉起并退出应用 |

## 调用关系

```text
托盘 Restart → app.relaunch() / app.quit() → before-quit 置 quitting → 窗口真正关闭 → 新进程重跑启动流程
```
