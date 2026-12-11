import type { CommandPaletteItem } from '@nuxt/ui'

const pages: CommandPaletteItem[] = [
  {
    label: 'Music',
    icon: 'i-lucide-music-2',
    path: '/music',
  },
]

export function getPages(): CommandPaletteItem[] {
  return pages
}
