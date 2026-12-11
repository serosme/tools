import process from 'node:process'
import { app, dialog, globalShortcut } from 'electron'
import { registerIpcHandlers } from './ipc/index.ts'
import { startServer } from './server/index.ts'
import { createTray } from './tray/index.ts'
import { ensureCommandWindow, showCommandWindow } from './windows/command.ts'
import { toggleWindow } from './windows/index.ts'

async function toggleCommandWindow() {
  const win = await ensureCommandWindow()
  toggleWindow(win)
}

// 重启时新老进程短暂共存，所以带 --relaunch 的那份跳过单实例检查
if (!process.argv.includes('--relaunch') && !app.requestSingleInstanceLock()) {
  app.quit()
}
else {
  // 再次启动时把命令面板唤出来
  app.on('second-instance', () => void showCommandWindow())

  app.whenReady()
    .then(async () => {
      // 渲染服务必须先就绪，窗口才加载得出来
      await startServer()
      registerIpcHandlers()

      // 命令面板隐藏创建，靠 Alt+Space 或托盘唤出
      await ensureCommandWindow()
      createTray()

      // Alt+Space 唤出或收起命令面板
      globalShortcut.register('Alt+Space', () => void toggleCommandWindow())
    })
    .catch((error) => {
      dialog.showErrorBox('Startup failed', String(error))
      app.quit()
    })
}
