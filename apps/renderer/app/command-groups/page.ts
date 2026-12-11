import type { CommandPaletteItem } from '@nuxt/ui'

export default function () {
  const { data } = useSelfFetch<CommandPaletteItem[]>('/api/command/page', {
    default: () => [],
  })
  const items = computed<CommandPaletteItem[]>(() => data.value.map(toCommandItem))

  return {
    id: 'page',
    label: 'Page',
    order: 2,
    countItems: true,
    items,
  }
}

function toCommandItem(entry: CommandPaletteItem): CommandPaletteItem {
  return {
    ...entry,
    // 主进程按渲染服务地址解析路径，页面只传相对路径
    onSelect: () => window.electronAPI.openWindow({
      name: entry.label!,
      path: entry.path!,
    }),
  }
}
