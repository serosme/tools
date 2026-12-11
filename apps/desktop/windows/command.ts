import { getWindow, openWindow } from './index.ts'

const COMMAND_WINDOW = 'Command Palette'

/** 命令面板窗口：隐藏创建、不进任务栏、失焦自动收起 */
async function createCommandWindow() {
  const win = await openWindow(COMMAND_WINDOW, '/command', false, {
    width: 1280,
    height: 720,
    skipTaskbar: true,
  })

  win.on('blur', () => win.hide())

  return win
}

/** 命令面板可能被托盘关掉，每次按名字取，缺失时重建 */
export async function ensureCommandWindow() {
  return getWindow(COMMAND_WINDOW) ?? await createCommandWindow()
}

/** 显示并聚焦命令面板，缺失时重建 */
export async function showCommandWindow() {
  const win = await ensureCommandWindow()
  win.show()
  win.focus()
}
