/**
 * 活动服务：活动列表（状态筛选）/ 活动详情
 */

import type { ActivityDetail, ActivityQuery, ActivitySummary, PagedResult } from '@/types'
import { getDataSource } from './dataSource'

export const DEFAULT_ACTIVITY_PAGE_SIZE = 4

export const activityService = {
  getActivities(query: ActivityQuery = {}): Promise<PagedResult<ActivitySummary>> {
    return getDataSource().getActivities({
      page: 1,
      pageSize: DEFAULT_ACTIVITY_PAGE_SIZE,
      status: 'all',
      ...query
    })
  },

  getActivityDetail(id: string): Promise<ActivityDetail> {
    return getDataSource().getActivityDetail(id)
  }
}
