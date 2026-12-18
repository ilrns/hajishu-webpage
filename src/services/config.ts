/**
 * 应用运行配置
 * 通过 .env 文件覆盖，切换数据源 / 接口地址 / CDN 地址无需改动业务代码
 */

export type DataSourceType = 'local' | 'http'

function readNumber(value: string | undefined, fallback: number): number {
  const num = Number(value)
  return Number.isFinite(num) && num > 0 ? num : fallback
}

export const appConfig = {
  /** 当前数据源：local 读本地 JSON，http 走后台接口 */
  dataSource: (import.meta.env.VITE_DATA_SOURCE || 'local') as DataSourceType,
  /** 后台接口基础地址 */
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '',
  /** 接口统一前缀 */
  apiPrefix: '/api',
  /** 图片 / 附件 CDN 基础地址 */
  assetsBaseUrl: import.meta.env.VITE_ASSETS_BASE_URL || '',
  /** 请求超时（毫秒） */
  requestTimeout: readNumber(import.meta.env.VITE_REQUEST_TIMEOUT, 15000),
  /** 本地数据源模拟网络延迟（毫秒） */
  mockDelay: 120
}

/** 拼接图片 / 附件地址：完整 URL 原样返回，相对路径拼接 CDN 前缀 */
export function resolveAssetUrl(src?: string | null): string {
  if (!src) return ''
  if (/^(https?:)?\/\//.test(src) || src.startsWith('data:')) return src
  if (!appConfig.assetsBaseUrl) return src
  return `${appConfig.assetsBaseUrl.replace(/\/$/, '')}/${src.replace(/^\//, '')}`
}

/** 拼接接口地址 */
export function resolveApiUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path
  return `${appConfig.apiBaseUrl.replace(/\/$/, '')}${appConfig.apiPrefix}${path.startsWith('/') ? path : `/${path}`}`
}
