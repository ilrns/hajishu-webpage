import type { MediaAsset, PagedQuery, RuleItem, TagItem } from './common'

/** 活动状态 */
export type ActivityStatus = 'upcoming' | 'ongoing' | 'ended'

/** 活动奖励档位 */
export interface ActivityReward {
  id: string
  /** 档位名称，例如「累计 3 单」 */
  level: string
  /** 达成条件 */
  condition: string
  /** 奖励内容 */
  reward: string
  /** 剩余名额（可选，展示用） */
  stock?: number
}

/** 活动列表项 */
export interface ActivitySummary {
  id: string
  title: string
  subtitle: string
  cover: MediaAsset
  /** 所属游戏 id，留空表示全站活动 */
  gameId?: string
  status: ActivityStatus
  /** 开始时间，格式 YYYY-MM-DD HH:mm */
  startAt: string
  /** 结束时间，格式 YYYY-MM-DD HH:mm */
  endAt: string
  tags: TagItem[]
  highlights: string[]
  /** 关联玩法 id */
  playIds?: string[]
}

/** 活动详情 */
export interface ActivityDetail extends ActivitySummary {
  banner: MediaAsset
  /** 活动说明段落 */
  content: string[]
  rewards: ActivityReward[]
  rules: RuleItem[]
  /** 参与步骤 */
  joinGuide: string[]
  /** 活动客服提示 */
  serviceTip?: string
}

/** 活动查询参数 */
export interface ActivityQuery extends PagedQuery {
  status?: ActivityStatus | 'all'
  /** 游戏筛选，空值表示全部游戏 */
  gameId?: string
}

/** 权益规则条目 */
export interface RightItem {
  id: string
  title: string
  desc: string
  tags: TagItem[]
  details: string[]
}
