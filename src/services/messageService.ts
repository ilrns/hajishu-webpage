/**
 * 消息服务（预留）
 * 用于后续站内信 / 订单通知 / 活动提醒
 */

import { appConfig } from './config'
import { get, post } from './http'

export interface MessageItem {
  id: string
  title: string
  content: string
  type: 'order' | 'activity' | 'system'
  read: boolean
  createdAt: string
}

export const messageService = {
  async getMessages(): Promise<MessageItem[]> {
    if (appConfig.dataSource !== 'http') return []
    return get<MessageItem[]>('/messages')
  },

  async markRead(id: string): Promise<void> {
    if (appConfig.dataSource !== 'http') return
    await post<null>(`/messages/${id}/read`)
  }
}
