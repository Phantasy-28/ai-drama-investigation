import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

/**
 * GitHub Pages 是 project site，构建产物需要挂在 /ai-drama-investigation/。
 * CloudBase Hosting 默认域名在根路径，使用 --mode cloudbase 构建到 /。
 * 使用 mode 判断而不是 command，保证 `vite preview` 也能读到正确的 base。
 */
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/ai-drama-investigation/' : '/',
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/echarts') || id.includes('node_modules/zrender')) {
            return 'echarts'
          }
          if (id.includes('node_modules/gsap')) {
            return 'gsap'
          }
          return undefined
        },
      },
    },
  },
}))
