import type { CommandPaletteItem } from '@nuxt/ui'

export default function () {
  const { data } = useSelfFetch<CommandPaletteItem[]>('/api/command/action', {
    default: () => [],
  })
  const { open } = useSettingsModal()

  const items = computed<CommandPaletteItem[]>(() => [
    ...data.value.map(toCommandItem),
    {
      label: 'Settings',
      icon: 'i-lucide-settings',
      keywords: ['settings', 'preferences'],
      onSelect: open,
    },
  ])

  return {
    id: 'action',
    label: 'Action',
    order: 1,
    countItems: true,
    items,
  }
}

function toCommandItem(entry: CommandPaletteItem): CommandPaletteItem {
  if (entry.children?.length) {
    return {
      ...entry,
      children: entry.children.map(toCommandItem),
    }
  }

  return {
    ...entry,
    onSelect: () => selfFetch('/api/command/action/run', {
      query: { label: entry.label },
    }),
  }
}
