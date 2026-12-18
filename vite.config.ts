import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

declare const process: { env: Record<string, string | undefined> }

/** H5 构建时拆分框架依赖，产物可长期缓存，避免每次发版全量重下 */
const isH5 = process.env.UNI_PLATFORM === 'h5'

export default defineConfig({
  plugins: [uni()],
  build: isH5
    ? {
        rollupOptions: {
          output: {
            manualChunks: {
              vendor: ['vue', 'pinia']
            }
          }
        }
      }
    : {},
  server: {
    host: '0.0.0.0',
    port: 5173
  }
})
