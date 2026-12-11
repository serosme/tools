import type { Settings, SettingsInput } from '#shared/settings/schema'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { defaults, stripDefaults, withDefaults } from '#shared/settings/schema'

/** 设置文件的唯一位置：~/.config/<产品名>/config.json */
const confPath = join(homedir(), '.config', useRuntimeConfig().appName, 'config.json')

/** 文件不存在（首次运行）或 JSON 损坏就用全默认值 */
export function readSettings(): Settings {
  try {
    return withDefaults(JSON.parse(readFileSync(confPath, 'utf8')))
  }
  catch {
    return defaults()
  }
}

/** 只落盘非默认值；先写临时文件再 rename，避免中断留下半截 JSON */
export function writeSettings(values: SettingsInput): void {
  mkdirSync(dirname(confPath), { recursive: true })

  const tmpPath = `${confPath}.tmp`
  writeFileSync(tmpPath, `${JSON.stringify(stripDefaults(values), null, 2)}\n`, 'utf8')
  renameSync(tmpPath, confPath)
}
