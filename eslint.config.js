import antfu from '@antfu/eslint-config'

// vue 与 .gitignore 默认开启；preload 是唯一的 CJS，靠 @ts-check 单独校验
export default antfu({
  ignores: ['apps/desktop/preload.cjs'],
})
