/**
 * 数据源统一接口
 * 页面 / store 只依赖 service，service 只依赖 DataSource
 * 新增后台接口时，仅需补充 HttpDataSource 并在 index 中切换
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

export interface DataSource {
  /** 站点配置：站点信息、导航、轮播、客服、SEO、游戏字典 */
  getSiteConfig(): Promise<SiteConfig>

  /** 商品分类 */
  getCategories(): Promise<ProductCategory[]>

  /** 商品标签字典 */
  getProductTags(): Promise<TagItem[]>

  /** 商品列表（支持搜索 / 分类 / 标签 / 排序 / 分页） */
  getProducts(query: ProductQuery): Promise<PagedResult<ProductSummary>>

  /** 商品详情 */
  getProductDetail(id: string): Promise<ProductDetail>

  /** 打手列表 */
  getPlayers(query: PlayerQuery): Promise<PagedResult<PlayerSummary>>

  /** 打手详情 */
  getPlayerDetail(id: string): Promise<PlayerDetail>

  /** 打手筛选项字典 */
  getPlayerFilters(): Promise<PlayerFilterOptions>

  /** 活动列表 */
  getActivities(query: ActivityQuery): Promise<PagedResult<ActivitySummary>>

  /** 活动详情 */
  getActivityDetail(id: string): Promise<ActivityDetail>

  /** 权益规则 */
  getRights(): Promise<RightItem[]>
}
