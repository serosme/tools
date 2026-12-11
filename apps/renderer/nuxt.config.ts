import desktop from '../desktop/package.json'

export default defineNuxtConfig({
  compatibilityDate: '2026-10-05',

  /** 产品名只在 desktop/package.json 定义，也决定设置文件目录 */
  runtimeConfig: {
    appName: desktop.productName,
  },

  ssr: false,

  // node-listener 只导出 listener，端口由主进程传；serveStatic 必须自开，否则 _nuxt 静态资源 404
  nitro: {
    preset: 'node-listener',
    serveStatic: true,
  },

  experimental: {
    // 从生成的服务端路由类型化 $fetch / useFetch（Nuxt 5 默认开启）
    routeTypedFetch: true,
    // 拼错的路径 / 路由不支持的 method 直接报类型错误
    strictRouteTypes: true,
  },

  ui: {
    fonts: false,
  },

  icon: {
    provider: 'none',
    clientBundle: {
      scan: {
        globInclude: ['**/*.{vue,jsx,tsx,ts,md,mdc,mdx,yml,yaml}'],
      },
    },
  },

  css: ['~/assets/css/main.css'],

  modules: ['@nuxt/ui'],

  devtools: {
    enabled: false,
  },
})
