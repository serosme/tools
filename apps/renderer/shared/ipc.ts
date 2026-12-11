/** 渲染层 → 主进程的 IPC 契约；只能 type-only 引用，desktop 打包产物里没有 renderer */
export interface OpenWindowPayload {
  /** 窗口身份，同时是托盘菜单里显示的名字 */
  name: string
  /** 相对渲染服务的路径，也可以是完整地址 */
  path: string
}

/** preload 用 contextBridge 暴露给 window.electronAPI 的形状 */
export interface ElectronAPI {
  openWindow: (payload: OpenWindowPayload) => Promise<void>
  hideWindow: () => Promise<void>
}
