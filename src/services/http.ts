/**
 * 统一请求封装
 * - 统一 baseURL / 超时 / token / loading / 错误处理
 * - 业务错误与网络错误均抛出 ApiError，页面只需 catch 后展示 message
 */

import { appConfig, resolveApiUrl } from './config'
import { storage, STORAGE_KEYS } from '@/utils/storage'

export type ApiErrorCode = 'NETWORK' | 'TIMEOUT' | 'HTTP' | 'BUSINESS' | 'NOT_FOUND' | 'UNKNOWN'

export class ApiError extends Error {
  code: ApiErrorCode
  statusCode?: number
  data?: unknown

  constructor(message: string, code: ApiErrorCode = 'UNKNOWN', extra?: { statusCode?: number; data?: unknown }) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.statusCode = extra?.statusCode
    this.data = extra?.data
  }
}

export interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: Record<string, unknown>
  params?: Record<string, unknown>
  header?: Record<string, string>
  timeout?: number
  /** 是否显示全局 loading */
  showLoading?: boolean
  loadingText?: string
}

let loadingCount = 0

function showGlobalLoading(text: string): void {
  if (loadingCount === 0) {
    uni.showLoading({ title: text, mask: true })
  }
  loadingCount += 1
}

function hideGlobalLoading(): void {
  loadingCount = Math.max(0, loadingCount - 1)
  if (loadingCount === 0) {
    uni.hideLoading()
  }
}

function toQueryString(params?: Record<string, unknown>): string {
  if (!params) return ''
  const pairs: string[] = []
  Object.keys(params).forEach((key) => {
    const value = params[key]
    if (value === undefined || value === null || value === '') return
    if (Array.isArray(value)) {
      value.forEach((item) => pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(item))}`))
      return
    }
    pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
  })
  return pairs.join('&')
}

function authHeader(): Record<string, string> {
  const token = storage.get<string>(STORAGE_KEYS.userToken, '')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

/** 统一请求入口 */
export function request<T>(options: RequestOptions): Promise<T> {
  const {
    url,
    method = 'GET',
    data,
    params,
    header,
    timeout = appConfig.requestTimeout,
    showLoading = false,
    loadingText = '加载中'
  } = options

  const query = toQueryString(params)
  const finalUrl = query ? `${url}${url.includes('?') ? '&' : '?'}${query}` : url

  if (showLoading) showGlobalLoading(loadingText)

  return new Promise<T>((resolve, reject) => {
    uni.request({
      url: resolveApiUrl(finalUrl),
      method,
      data: method === 'GET' ? undefined : data,
      header: {
        'Content-Type': 'application/json',
        ...authHeader(),
        ...header
      },
      timeout,
      success: (res) => {
        const statusCode = res.statusCode
        const body = res.data as Record<string, unknown> | undefined
        if (statusCode >= 200 && statusCode < 300) {
          // 兼容 { code, data, message } 统一包装
          if (body && typeof body === 'object' && 'code' in body) {
            const code = Number(body.code)
            if (code === 0 || code === 200) {
              resolve(body.data as T)
              return
            }
            reject(new ApiError(String(body.message || '请求失败'), 'BUSINESS', { statusCode, data: body }))
            return
          }
          resolve(body as T)
          return
        }
        if (statusCode === 401 || statusCode === 403) {
          reject(new ApiError('登录状态已失效，请重新登录', 'HTTP', { statusCode, data: body }))
          return
        }
        if (statusCode === 404) {
          reject(new ApiError('请求的数据不存在', 'NOT_FOUND', { statusCode, data: body }))
          return
        }
        reject(new ApiError(`请求失败（${statusCode}）`, 'HTTP', { statusCode, data: body }))
      },
      fail: (err) => {
        const message = (err && (err as { errMsg?: string }).errMsg) || ''
        if (message.indexOf('timeout') > -1) {
          reject(new ApiError('请求超时，请稍后重试', 'TIMEOUT'))
          return
        }
        reject(new ApiError('网络异常，请检查网络后重试', 'NETWORK'))
      },
      complete: () => {
        if (showLoading) hideGlobalLoading()
      }
    })
  })
}

export function get<T>(url: string, params?: Record<string, unknown>, options?: Partial<RequestOptions>): Promise<T> {
  return request<T>({ url, method: 'GET', params, ...options })
}

export function post<T>(url: string, data?: Record<string, unknown>, options?: Partial<RequestOptions>): Promise<T> {
  return request<T>({ url, method: 'POST', data, ...options })
}

export function put<T>(url: string, data?: Record<string, unknown>, options?: Partial<RequestOptions>): Promise<T> {
  return request<T>({ url, method: 'PUT', data, ...options })
}

export function del<T>(url: string, data?: Record<string, unknown>, options?: Partial<RequestOptions>): Promise<T> {
  return request<T>({ url, method: 'DELETE', data, ...options })
}

/** 统一错误文案 */
export function getErrorMessage(error: unknown, fallback = '加载失败，请稍后重试'): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return fallback
}
