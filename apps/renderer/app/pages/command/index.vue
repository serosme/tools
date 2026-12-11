<script setup lang="ts">
useHead({ title: 'Command Palette' })

const { searchTerm, paletteKey, groups, resetPalette, resultLimit } = useCommand()
const { isOpen: settingsOpen } = useSettingsModal()

// ESC 逐级收起：先清空搜索，再退回上一级，最后隐藏窗口
function onEscape(event: KeyboardEvent) {
  // 设置弹窗自己处理 ESC，别把整个窗口收起来
  if (event.key !== 'Escape' || settingsOpen.value)
    return

  if (searchTerm.value) {
    searchTerm.value = ''
    return
  }

  // 组件内部的二级 history 不对外暴露，返回按钮只在二级时渲染
  const back = document.querySelector<HTMLElement>('[data-slot="back"]')
  if (back) {
    back.click()
    return
  }

  resetPalette()
  window.electronAPI.hideWindow()
}

onMounted(() => {
  window.addEventListener('keydown', onEscape)
  window.addEventListener('focus', focusCommandPalette)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onEscape)
  window.removeEventListener('focus', focusCommandPalette)
})
</script>

<template>
  <UCommandPalette
    :key="paletteKey"
    v-model:search-term="searchTerm"
    :groups="groups"
    preserve-group-order
    :fuse="{
      resultLimit,
      matchAllWhenSearchEmpty: false,
      fuseOptions: {
        keys: ['label', 'suffix', 'keywords'],
      },
    }"
    @update:model-value="resetPalette"
  />

  <div class="fixed inset-0 z-10" @mousedown.prevent="focusCommandPalette" />
</template>
