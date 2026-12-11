import type { RequestEvent } from 'nuxt/server'
import { basename, extname, join } from 'node:path'
import { createError, getQuery } from 'nuxt/server'

export const musicExts = new Set(['.mp3', '.flac'])

// 每次按需读取设置：设置页改完立刻生效，不缓存
export function musicDir(): string {
  return readSettings().music.path
}

export function musicId(event: RequestEvent): string {
  return getQuery<{ id: string }>(event).id
}

export function musicPath(id: string): string {
  if (basename(id) !== id || !musicExts.has(extname(id).toLowerCase())) {
    throw createError({
      status: 400,
      statusText: 'Invalid music file',
    })
  }

  return join(musicDir(), id)
}
