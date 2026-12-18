import type { FaqItem, MediaAsset, Money, PagedQuery, RuleItem, TagItem } from './common'

/** 商品分类 */
export interface ProductCategory {
  id: string
  name: string
  /** 排序权重，越小越靠前 */
  order: number
}

/** 规格选项 */
export interface ProductSpecOption {
  id: string
  name: string
  /** 相对基础价的加价，可为负数 */
  priceDelta?: number
  desc?: string
}

/** 规格维度，例如「段位」「时长」 */
export interface ProductSpec {
  id: string
  name: string
  required?: boolean
  options: ProductSpecOption[]
}

/** 保底 / 保障项 */
export interface ProductGuarantee {
  id: string
  name: string
  desc: string
}

/** 商品规则 */
export type ProductRule = RuleItem

/** 服务端别：端游 / 手游 / 双端 */
export type ProductPlatform = 'pc' | 'mobile' | 'both'

/** 商品列表项 */
export interface ProductSummary {
  id: string
  title: string
  subtitle?: string
  /** 卡片一句话描述 */
  desc?: string
  categoryId: string
  gameId?: string
  /** 服务端别 */
  platform?: ProductPlatform
  /** 服务类型：推荐 / 常规 / 趣味 / 联名 / 基础 */
  serviceType?: string
  tags: TagItem[]
  cover: MediaAsset
  price: Money
  /** 是否展示「起」 */
  priceFrom?: boolean
  /** 保底说明，如 2088W */
  guaranteeAmount?: string
  originalPrice?: Money
  /** 销量（展示用） */
  sales?: number
  rating?: number
  /** 保底说明，列表页展示 */
  guarantee?: string
  status: 'on' | 'off'
}

/** 商品详情 */
export interface ProductDetail extends ProductSummary {
  gallery: MediaAsset[]
  intro: string
  highlights: string[]
  specs: ProductSpec[]
  guarantees: ProductGuarantee[]
  rules: ProductRule[]
  faq: FaqItem[]
  /** 起购数量 */
  minQty: number
  /** 单次最大购买数量 */
  maxQty: number
  /** 是否需要预约时间 */
  bookingRequired: boolean
  /** 默认展示的规格组合（optionId 列表） */
  defaultSpecIds?: string[]
}

/** 商品查询参数 */
export interface ProductQuery extends PagedQuery {
  categoryId?: string
  gameId?: string
  /** 端别筛选，空字符串表示全部 */
  platform?: ProductPlatform | ''
  /** 标签 id 列表，命中任意一个即返回 */
  tags?: string[]
  minPrice?: number
  maxPrice?: number
  /** default：推荐排序 */
  sortBy?: 'default' | 'price' | 'sales' | 'rating'
  sortOrder?: 'asc' | 'desc'
}
