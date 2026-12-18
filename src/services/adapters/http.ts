/**
 * HTTP 数据源
 * 与本地数据源保持完全一致的返回结构，切换数据源时页面无需修改
 */

import type {
  ActivityDetail,
  ActivityQuery,
  ActivitySummary,
  PagedResult,
  PlayerDetail,
  PlayerFilterOptions,
  PlayerQuery,
  PlayerSummary,
  ProductCategory,
  ProductDetail,
  ProductQuery,
  ProductSummary,
  RightItem,
  SiteConfig,
  TagItem
} from '@/types'
import { get } from '../http'
import type { DataSource } from './types'

function toParams(query: object): Record<string, unknown> {
  const params: Record<string, unknown> = {}
  const source = query as Record<string, unknown>
  Object.keys(source).forEach((key) => {
    const value = source[key]
    if (value === undefined || value === null || value === '') return
    params[key] = Array.isArray(value) ? value.join(',') : value
  })
  return params
}

export const httpDataSource: DataSource = {
  getSiteConfig() {
    return get<SiteConfig>('/config/site')
  },

  getCategories() {
    return get<ProductCategory[]>('/products/categories')
  },

  getProductTags() {
    return get<TagItem[]>('/products/tags')
  },

  getProducts(query: ProductQuery) {
    return get<PagedResult<ProductSummary>>('/products', toParams(query))
  },

  getProductDetail(id: string) {
    return get<ProductDetail>(`/products/${id}`)
  },

  getPlayers(query: PlayerQuery) {
    return get<PagedResult<PlayerSummary>>('/players', toParams(query))
  },

  getPlayerDetail(id: string) {
    return get<PlayerDetail>(`/players/${id}`)
  },

  getPlayerFilters() {
    return get<PlayerFilterOptions>('/players/filters')
  },

  getActivities(query: ActivityQuery) {
    return get<PagedResult<ActivitySummary>>('/activities', toParams(query))
  },

  getActivityDetail(id: string) {
    return get<ActivityDetail>(`/activities/${id}`)
  },

  getRights() {
    return get<RightItem[]>('/rights')
  }
}
