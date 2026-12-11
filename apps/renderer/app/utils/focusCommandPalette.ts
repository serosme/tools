/**
 * 把焦点交还给命令面板的搜索框。
 * 设置弹窗关闭后焦点会回到打开它的列表项，窗口重新显示时也可能停在旧元素上。
 * 页面上没有命令面板时（例如音乐窗口）静默跳过。
 */
export function focusCommandPalette() {
  document
    .querySelector<HTMLInputElement>('[data-slot="input"] input')
    ?.focus()
}
