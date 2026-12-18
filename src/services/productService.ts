/**
 * 商品服务：分类 / 列表（搜索·筛选·排序·分页）/ 详情
 */

import type {
  PagedResult,
  ProductCategory,
  ProductDetail,
  ProductQuery,
  ProductSummary,
  TagItem
} from '@/types'
import { getDataSource } from './dataSource'

export const DEFAULT_PAGE_SIZE = 6

export const productService = {
  /** 商品分类 */
  getCategories(): Promise<ProductCategory[]> {
    return getDataSource().getCategories()
  },

  /** 商品标签字典（筛选用） */
  getTags(): Promise<TagItem[]> {
    return getDataSource().getProductTags()
  },

  /**
   * 商品列表
   * query 支持：keyword / categoryId / gameId / tags / minPrice / maxPrice / sortBy / page / pageSize
   */
  getProducts(query: ProductQuery = {}): Promise<PagedResult<ProductSummary>> {
    return getDataSource().getProducts({
      page: 1,
      pageSize: DEFAULT_PAGE_SIZE,
      sortBy: 'default',
      ...query
    })
  },

  /** 商品详情 */
  getProductDetail(id: string): Promise<ProductDetail> {
    return getDataSource().getProductDetail(id)
  }
}
