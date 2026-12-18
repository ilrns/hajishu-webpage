import type { MediaAsset, Money, PagedQuery, TagItem } from './common'

/** 陪玩类型：娱乐 / 技术 / 金牌 / 魔王 */
export interface PlayerType {
  id: string
  name: string
  /** 类型权重，用于排序与筛选 */
  level: number
}

/** 打手 / 陪玩的游戏能力 */
export interface PlayerGame {
  gameId: string
  gameName: string
  /** 该游戏下的擅长位置 / 角色 */
  positions?: string[]
}

/** 打手列表项 */
export interface PlayerSummary {
  id: string
  name: string
  avatar: MediaAsset
  /** 一句话简介 */
  intro: string
  gameIds: string[]
  typeId: string
  typeName: string
  tags: TagItem[]
  price: Money
  rating: number
  /** 完成单量（展示用） */
  orders: number
  status: 'online' | 'busy' | 'offline'
}

/** 打手详情 */
export interface PlayerDetail extends PlayerSummary {
  gallery: MediaAsset[]
  games: PlayerGame[]
  /** 擅长技能 */
  skills: string[]
  /** 可接单时间段 */
  schedules: { label: string; value: string }[]
  /** 服务承诺 */
  promises: string[]
  /** 用户评价（占位数据） */
  reviews: { id: string; user: string; score: number; content: string; date: string }[]
}

/** 打手查询参数 */
export interface PlayerQuery extends PagedQuery {
  gameId?: string
  typeId?: string
  tags?: string[]
  minPrice?: number
  maxPrice?: number
  sortBy?: 'default' | 'price' | 'rating' | 'orders'
  sortOrder?: 'asc' | 'desc'
}

/** 打手筛选字典 */
export interface PlayerFilterOptions {
  games: { id: string; name: string }[]
  types: PlayerType[]
  tags: TagItem[]
  priceRanges: { id: string; name: string; min?: number; max?: number }[]
}
