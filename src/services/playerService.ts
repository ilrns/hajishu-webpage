/**
 * 打手 / 陪玩服务：列表（游戏·类型·价格·标签筛选）/ 详情 / 筛选字典
 */

import type { PagedResult, PlayerDetail, PlayerFilterOptions, PlayerQuery, PlayerSummary } from '@/types'
import { getDataSource } from './dataSource'

export const DEFAULT_PLAYER_PAGE_SIZE = 6

export const playerService = {
  getPlayers(query: PlayerQuery = {}): Promise<PagedResult<PlayerSummary>> {
    return getDataSource().getPlayers({
      page: 1,
      pageSize: DEFAULT_PLAYER_PAGE_SIZE,
      sortBy: 'default',
      ...query
    })
  },

  getPlayerDetail(id: string): Promise<PlayerDetail> {
    return getDataSource().getPlayerDetail(id)
  },

  getPlayerFilters(): Promise<PlayerFilterOptions> {
    return getDataSource().getPlayerFilters()
  }
}
