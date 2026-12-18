import { computed, reactive, ref } from 'vue'
import { defineStore } from 'pinia'
import type { ActivityDetail, ActivityQuery, ActivityStatus, ActivitySummary } from '@/types'
import { DEFAULT_ACTIVITY_PAGE_SIZE, activityService } from '@/services/activityService'
import { getErrorMessage } from '@/services/http'

/** 活动 store：状态筛选、列表、详情 */
export const useActivityStore = defineStore('activity', () => {
  const list = ref<ActivitySummary[]>([])
  const detail = ref<ActivityDetail | null>(null)
  const query = reactive<ActivityQuery>({
    status: 'all',
    gameId: '',
    page: 1,
    pageSize: DEFAULT_ACTIVITY_PAGE_SIZE
  })

  const loading = ref(false)
  const loadingMore = ref(false)
  const detailLoading = ref(false)
  const error = ref('')
  const detailError = ref('')
  const page = ref(1)
  const total = ref(0)
  const hasMore = ref(false)

  const isEmpty = computed(() => !loading.value && !error.value && list.value.length === 0)

  /** 首次进入时加载，已有数据则复用 */
  async function ensureList(): Promise<void> {
    if (list.value.length || loading.value) return
    await search()
  }

  async function search(): Promise<void> {
    if (loading.value) return
    loading.value = true
    error.value = ''
    try {
      const result = await activityService.getActivities({ ...query, page: 1 })
      list.value = result.list
      total.value = result.total
      page.value = result.page
      hasMore.value = result.hasMore
    } catch (err) {
      error.value = getErrorMessage(err)
      list.value = []
    } finally {
      loading.value = false
    }
  }

  async function loadMore(): Promise<void> {
    if (loading.value || loadingMore.value || !hasMore.value) return
    loadingMore.value = true
    try {
      const result = await activityService.getActivities({ ...query, page: page.value + 1 })
      list.value = list.value.concat(result.list)
      total.value = result.total
      page.value = result.page
      hasMore.value = result.hasMore
    } catch (err) {
      error.value = getErrorMessage(err)
    } finally {
      loadingMore.value = false
    }
  }

  function setStatus(status: ActivityStatus | 'all'): void {
    query.status = status
  }

  /** 游戏筛选，传空值表示全部游戏 */
  function setGame(gameId: string): void {
    query.gameId = gameId
  }

  async function loadDetail(id: string): Promise<ActivityDetail | null> {
    detailLoading.value = true
    detailError.value = ''
    detail.value = null
    try {
      detail.value = await activityService.getActivityDetail(id)
    } catch (err) {
      detailError.value = getErrorMessage(err, '活动详情加载失败')
    } finally {
      detailLoading.value = false
    }
    return detail.value
  }

  function resetDetail(): void {
    detail.value = null
    detailError.value = ''
  }

  return {
    list,
    detail,
    query,
    loading,
    loadingMore,
    detailLoading,
    error,
    detailError,
    page,
    total,
    hasMore,
    isEmpty,
    search,
    ensureList,
    loadMore,
    setStatus,
    setGame,
    loadDetail,
    resetDetail
  }
})
