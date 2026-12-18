/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 数据源：local（本地 JSON） | http（后台接口） */
  readonly VITE_DATA_SOURCE?: 'local' | 'http'
  /** 后台接口基础地址，如 https://api.example.com */
  readonly VITE_API_BASE_URL?: string
  /** 图片 / 附件 CDN 基础地址 */
  readonly VITE_ASSETS_BASE_URL?: string
  /** 请求超时时间（毫秒） */
  readonly VITE_REQUEST_TIMEOUT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}
