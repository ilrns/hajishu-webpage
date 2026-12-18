import type { Money } from './common'

/** 下单前的商品快照 */
export interface OrderItemSnapshot {
  productId: string
  title: string
  cover?: string
  /** 已选规格文案，如「星耀 → 王者 · 3 小时」 */
  specText: string
  quantity: number
  unitPrice: Money
  amount: number
}

/** 预约信息 */
export interface OrderBooking {
  /** 期望开始时间，格式 YYYY-MM-DD HH:mm */
  time: string
  /** 服务器 / 大区 */
  server?: string
  /** 游戏账号备注 */
  account?: string
}

/** 下单联系人 */
export interface OrderContact {
  nickname: string
  /** 微信号 / QQ / 手机号 */
  contact: string
}

/** 创建订单草稿的入参 */
export interface OrderDraftInput {
  item: OrderItemSnapshot
  booking?: OrderBooking
  contact: OrderContact
  remark?: string
  playerId?: string
  playerName?: string
}

/** 本地订单草稿 */
export interface OrderDraft extends OrderDraftInput {
  id: string
  /** 草稿状态：draft 本地草稿；submitted 已转交客服 */
  status: 'draft' | 'submitted'
  createdAt: string
  /** 生成的可复制订单文本 */
  text: string
}

/** 支付结果（预留，本期仅返回未接入） */
export interface PaymentResult {
  success: boolean
  message: string
  /** 预留：第三方支付回调参数 */
  payload?: Record<string, unknown>
}

/** 用户信息（预留真实登录后使用） */
export interface UserProfile {
  id: string
  nickname: string
  avatar?: string
  contact?: string
  token?: string
}
