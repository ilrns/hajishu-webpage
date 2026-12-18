/**
 * 本地 JSON 数据源
 * 仅此文件直接 import JSON；页面 / 组件 / store 不得直接引用 JSON
 */

import siteJson from '@/mock/data/site.json'
import categoryJson from '@/mock/data/categories.json'
import tagJson from '@/mock/data/tags.json'
import productJson from '@/mock/data/products.json'
import playerJson from '@/mock/data/players.json'
import activityJson from '@/mock/data/activities.json'
import rightJson from '@/mock/data/rights.json'

import type {
  ActivityDetail,
  ActivityQuery,
  ActivityStatus,
  ActivitySummary,
  GameItem,
  PagedResult,
  PlayerDetail,
  PlayerFilterOptions,
  PlayerQuery,
  PlayerSummary,
  PlayerType,
  ProductCategory,
  ProductDetail,
  ProductQuery,
  ProductSummary,
  RightItem,
  SiteConfig,
  TagItem
} from '@/types'
import { ApiError } from '../http'
import type { DataSource } from './types'

const site = siteJson as unknown as SiteConfig
const categories = categoryJson as unknown as ProductCategory[]
const productTags = tagJson as unknown as TagItem[]
const products = productJson as unknown as ProductDetail[]
const playerPayload = playerJson as unknown as { types: PlayerType[]; list: PlayerDetail[] }
const activities = activityJson as unknown as ActivityDetail[]
const rights = rightJson as unknown as RightItem[]

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function sleep(): Promise<void> {
  // 模拟网络延迟，便于验证 loading 状态
  return new Promise((resolve) => setTimeout(resolve, 120))
}

/** 通用分页 */
function paginate<T>(list: T[], page = 1, pageSize = 12): PagedResult<T> {
  const safePage = Math.max(1, page)
  const safeSize = Math.max(1, pageSize)
  const start = (safePage - 1) * safeSize
  const slice = list.slice(start, start + safeSize)
  return {
    list: clone(slice),
    total: list.length,
    page: safePage,
    pageSize: safeSize,
    hasMore: start + slice.length < list.length
  }
}

function matchKeyword(keyword: string | undefined, fields: (string | undefined)[]): boolean {
  const key = (keyword || '').trim().toLowerCase()
  if (!key) return true
  return fields.some((field) => (field || '').toLowerCase().indexOf(key) > -1)
}

function matchTags(target: TagItem[], tagIds?: string[]): boolean {
  if (!tagIds || !tagIds.length) return true
  return target.some((tag) => tagIds.indexOf(tag.id) > -1)
}

function parseTime(value: string): number {
  const time = new Date(value.replace(/-/g, '/')).getTime()
  return Number.isNaN(time) ? 0 : time
}

/** 按时间推导活动状态，避免配置的状态与时间不一致 */
function deriveStatus(activity: Pick<ActivityDetail, 'startAt' | 'endAt' | 'status'>): ActivityStatus {
  const now = Date.now()
  const start = parseTime(activity.startAt)
  const end = parseTime(activity.endAt)
  if (start && now < start) return 'upcoming'
  if (end && now > end) return 'ended'
  return activity.status || 'ongoing'
}

function withStatus<T extends ActivityDetail | ActivitySummary>(activity: T): T {
  return { ...activity, status: deriveStatus(activity) }
}

function filterProducts(query: ProductQuery): ProductDetail[] {
  return products.filter((item) => {
    if (item.status !== 'on') return false
    if (query.categoryId && item.categoryId !== query.categoryId) return false
    if (query.gameId && item.gameId !== query.gameId) return false
    if (
      query.platform &&
      item.platform !== query.platform &&
      item.platform !== 'both'
    )
      return false
    if (!matchTags(item.tags, query.tags)) return false
    if (typeof query.minPrice === 'number' && item.price.amount < query.minPrice) return false
    if (typeof query.maxPrice === 'number' && item.price.amount > query.maxPrice) return false
    return matchKeyword(query.keyword, [item.title, item.subtitle, item.intro, item.guarantee])
  })
}

function sortProducts(list: ProductDetail[], query: ProductQuery): ProductDetail[] {
  const direction = query.sortOrder === 'desc' ? -1 : 1
  const result = [...list]
  switch (query.sortBy) {
    case 'price':
      result.sort((a, b) => (a.price.amount - b.price.amount) * direction)
      break
    case 'sales':
      result.sort((a, b) => ((a.sales || 0) - (b.sales || 0)) * direction)
      break
    case 'rating':
      result.sort((a, b) => ((a.rating || 0) - (b.rating || 0)) * direction)
      break
    default:
      result.sort((a, b) => (b.sales || 0) - (a.sales || 0))
  }
  return result
}

function filterPlayers(query: PlayerQuery): PlayerDetail[] {
  return playerPayload.list.filter((item) => {
    if (query.gameId && item.gameIds.indexOf(query.gameId) === -1) return false
    if (query.typeId && item.typeId !== query.typeId) return false
    if (!matchTags(item.tags, query.tags)) return false
    if (typeof query.minPrice === 'number' && item.price.amount < query.minPrice) return false
    if (typeof query.maxPrice === 'number' && item.price.amount > query.maxPrice) return false
    return matchKeyword(query.keyword, [item.name, item.intro, item.typeName])
  })
}

function sortPlayers(list: PlayerDetail[], query: PlayerQuery): PlayerDetail[] {
  const result = [...list]
  switch (query.sortBy) {
    case 'price':
      result.sort((a, b) => a.price.amount - b.price.amount)
      break
    case 'rating':
      result.sort((a, b) => b.rating - a.rating)
      break
    case 'orders':
      result.sort((a, b) => b.orders - a.orders)
      break
    default:
      result.sort((a, b) => {
        const weight = { online: 0, busy: 1, offline: 2 }
        return weight[a.status] - weight[b.status] || b.orders - a.orders
      })
  }
  return query.sortOrder === 'desc' && query.sortBy !== 'default' ? result.reverse() : result
}

function buildPlayerFilters(): PlayerFilterOptions {
  const tagMap: Record<string, TagItem> = {}
  playerPayload.list.forEach((player) => {
    player.tags.forEach((tag) => {
      tagMap[tag.id] = tag
    })
  })
  const games: GameItem[] = site.games
  return {
    games: games.map((game) => ({ id: game.id, name: game.name })),
    types: clone(playerPayload.types),
    tags: Object.keys(tagMap).map((key) => tagMap[key]),
    priceRanges: [
      { id: 'all', name: '不限价格' },
      { id: 'p-lt50', name: '50 元以下', max: 50 },
      { id: 'p-50-80', name: '50 - 80 元', min: 50, max: 80 },
      { id: 'p-gt80', name: '80 元以上', min: 80 }
    ]
  }
}

export const localDataSource: DataSource = {
  async getSiteConfig() {
    await sleep()
    return clone(site)
  },

  async getCategories() {
    await sleep()
    return clone(categories).sort((a, b) => a.order - b.order)
  },

  async getProductTags() {
    await sleep()
    return clone(productTags)
  },

  async getProducts(query: ProductQuery) {
    await sleep()
    const filtered = sortProducts(filterProducts(query), query)
    const result = paginate(filtered, query.page, query.pageSize)
    return {
      ...result,
      list: result.list.map(({ gallery, specs, guarantees, rules, faq, ...summary }) => summary)
    }
  },

  async getProductDetail(id: string) {
    await sleep()
    const target = products.find((item) => item.id === id)
    if (!target) throw new ApiError('该服务不存在或已下架', 'NOT_FOUND')
    return clone(target)
  },

  async getPlayers(query: PlayerQuery) {
    await sleep()
    const filtered = sortPlayers(filterPlayers(query), query)
    const result = paginate(filtered, query.page, query.pageSize)
    return {
      ...result,
      list: result.list.map(({ gallery, games, skills, schedules, promises, reviews, ...summary }) => summary)
    }
  },

  async getPlayerDetail(id: string) {
    await sleep()
    const target = playerPayload.list.find((item) => item.id === id)
    if (!target) throw new ApiError('该陪玩不存在或已停止接单', 'NOT_FOUND')
    return clone(target)
  },

  async getPlayerFilters() {
    await sleep()
    return clone(buildPlayerFilters())
  },

  async getActivities(query: ActivityQuery) {
    await sleep()
    const list = activities
      .map((item) => withStatus(item))
      .filter((item) => {
        if (query.status && query.status !== 'all' && item.status !== query.status) return false
        // 活动按游戏区分：未配置 gameId 的活动只在「全部游戏」下展示
        if (query.gameId && item.gameId !== query.gameId) return false
        return matchKeyword(query.keyword, [item.title, item.subtitle])
      })
      .sort((a, b) => {
        const weight: Record<ActivityStatus, number> = { ongoing: 0, upcoming: 1, ended: 2 }
        return weight[a.status] - weight[b.status] || parseTime(b.startAt) - parseTime(a.startAt)
      })
    const result = paginate(list, query.page, query.pageSize)
    return {
      ...result,
      list: result.list.map(({ banner, content, rewards, rules, joinGuide, serviceTip, ...summary }) => summary)
    }
  },

  async getActivityDetail(id: string) {
    await sleep()
    const target = activities.find((item) => item.id === id)
    if (!target) throw new ApiError('该活动不存在或已下线', 'NOT_FOUND')
    return clone(withStatus(target))
  },

  async getRights() {
    await sleep()
    return clone(rights)
  }
}
