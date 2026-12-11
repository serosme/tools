import type { RequestListener } from 'node:http'
import { createServer } from 'node:http'
import { join } from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { app } from 'electron'

const APP_HOST = 'localhost'
// 必须与 apps/renderer dev 脚本的 --port 一致
const APP_PORT = 2080
export const APP_URL = `http://${APP_HOST}:${APP_PORT}`

// 端口当实参传，不碰环境变量
async function startNitroServer() {
  const entry = join(process.resourcesPath, '.output', 'server', 'index.mjs')
  const { listener } = await import(pathToFileURL(entry).href) as { listener: RequestListener }

  // 端口被占时立刻 reject，不必盲等超时
  await new Promise<void>((resolve, reject) => {
    createServer(listener).once('error', reject).listen(APP_PORT, APP_HOST, resolve)
  })
}

// dev 下渲染服务是独立进程，只能轮询；能解析出 JSON 才算就绪
async function waitForDevServer(): Promise<void> {
  const deadline = Date.now() + 30_000
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${APP_URL}/api/settings`)
      if (response.ok)
        return
    }
    catch {
      // 还没起来，继续轮询
    }
    await new Promise(r => setTimeout(r, 200))
  }

  throw new Error(`Renderer server not ready: ${APP_URL}`)
}

/** 启动渲染服务 */
export async function startServer(): Promise<void> {
  if (app.isPackaged) {
    await startNitroServer()
    return
  }

  await waitForDevServer()
}
