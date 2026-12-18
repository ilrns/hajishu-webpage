/**
 * 订单服务
 * 本期仅生成本地订单草稿 + 订单文本，用于复制给客服；
 * submit / pay 已预留后台接口位置，切换 VITE_DATA_SOURCE=http 后生效
 */

import type { OrderDraft, OrderDraftInput, PaymentResult } from '@/types'
import { storage, STORAGE_KEYS } from '@/utils/storage'
import { createOrderNo, formatAmount, formatDateTime } from '@/utils/format'
import { appConfig } from './config'
import { ApiError, post } from './http'

const MAX_DRAFTS = 30

function readDrafts(): OrderDraft[] {
  return storage.get<OrderDraft[]>(STORAGE_KEYS.orderDrafts, [])
}

function writeDrafts(list: OrderDraft[]): void {
  storage.set(STORAGE_KEYS.orderDrafts, list.slice(0, MAX_DRAFTS))
}

/** 生成可复制的订单文本 */
export function buildOrderText(draft: OrderDraft): string {
  const { item, booking, contact, remark, playerName, createdAt } = draft
  const lines = [
    '【哈吉鼠代肝 · 订单草稿】',
    `草稿编号：${draft.id}`,
    `商品名称：${item.title}`,
    `规格选择：${item.specText || '默认'}`,
    `购买数量：${item.quantity}`,
    `单价：¥${formatAmount(item.unitPrice.amount)}/${item.unitPrice.unit}`,
    `合计金额：¥${formatAmount(item.amount)}`,
    `预约时间：${booking?.time || '未填写'}`,
    `服务器/大区：${booking?.server || '未填写'}`,
    `账号备注：${booking?.account || '未填写'}`,
    playerName ? `指定陪玩：${playerName}` : '',
    `联系人：${contact.nickname || '未填写'}`,
    `联系方式：${contact.contact || '未填写'}`,
    `备注说明：${remark || '无'}`,
    `生成时间：${formatDateTime(createdAt)}`,
    '说明：以上为本地草稿信息，尚未生成真实订单与支付。'
  ]
  return lines.filter(Boolean).join('\n')
}

export const orderService = {
  /** 创建本地订单草稿（同时持久化到 Storage） */
  async createDraft(input: OrderDraftInput): Promise<OrderDraft> {
    const id = createOrderNo()
    const createdAt = new Date().toISOString()
    const draft: OrderDraft = {
      ...input,
      id,
      status: 'draft',
      createdAt,
      text: ''
    }
    draft.text = buildOrderText(draft)
    const list = readDrafts()
    list.unshift(draft)
    writeDrafts(list)
    return draft
  },

  async getDrafts(): Promise<OrderDraft[]> {
    return readDrafts()
  },

  async getDraft(id: string): Promise<OrderDraft | null> {
    return readDrafts().find((item) => item.id === id) || null
  },

  /** 更新草稿状态（如标记为已发送客服） */
  async markSubmitted(id: string): Promise<void> {
    const list = readDrafts().map((item) =>
      item.id === id ? { ...item, status: 'submitted' as const } : item
    )
    writeDrafts(list)
  },

  async removeDraft(id: string): Promise<void> {
    writeDrafts(readDrafts().filter((item) => item.id !== id))
  },

  async clearDrafts(): Promise<void> {
    storage.remove(STORAGE_KEYS.orderDrafts)
  },

  /**
   * 预留：提交订单到后台
   * 本地数据源时仅标记为已发送客服
   */
  async submit(draft: OrderDraft): Promise<{ success: boolean; message: string }> {
    if (appConfig.dataSource === 'http') {
      return post<{ success: boolean; message: string }>('/orders', { ...draft })
    }
    await orderService.markSubmitted(draft.id)
    return { success: true, message: '已将草稿发送给客服' }
  },

  /**
   * 预留：支付
   * 本期不接入真实支付，统一返回未接入提示
   */
  async pay(orderId: string): Promise<PaymentResult> {
    if (appConfig.dataSource === 'http') {
      return post<PaymentResult>(`/orders/${orderId}/pay`)
    }
    return { success: false, message: '当前为展示版本，未接入真实支付' }
  },

  /** 预留：订单详情（后台接入后使用） */
  async getOrderDetail(orderId: string): Promise<unknown> {
    if (appConfig.dataSource !== 'http') {
      throw new ApiError('展示版本暂不提供订单详情', 'NOT_FOUND')
    }
    return post<unknown>(`/orders/${orderId}`)
  }
}
