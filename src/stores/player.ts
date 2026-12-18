import { computed, reactive, ref } from 'vue'
import { defineStore } from 'pinia'
import type { PlayerDetail, PlayerFilterOptions, PlayerQuery, PlayerSummary, TagItem } from '@/types'
import { DEFAULT_PLAYER_PAGE_SIZE, playerService } from '@/services/playerService'
import { getErrorMessage } from '@/services/http'

interface PlayerStateQuery extends PlayerQuery {
  tags: string[]
}

/** 打手 store：筛选字典、列表、详情 */
export const usePlayerStore = defineStore('player', () => {
  const filters = ref<PlayerFilterOptions | null>(null)
  const list = ref<PlayerSummary[]>([])
  const detail = ref<PlayerDetail | null>(null)

  const query = reactive<PlayerStateQuery>({
    keyword: '',
    gameId: '',
    typeId: '',
    tags: [],
    minPrice: undefined,
    maxPrice: undefined,
    sortBy: 'default',
    page: 1,
    pageSize: DEFAULT_PLAYER_PAGE_SIZE
  })

  const loading = ref(false)
  const loadingMore = ref(false)
  const detailLoading = ref(false)
  const error = ref('')
  const detailError = ref('')
  const total = ref(0)
  const page = ref(1)
  const hasMore = ref(false)

  const isEmpty = computed(() => !loading.value && !error.value && list.value.length === 0)

  async function loadFilters(): Promise<void> {
    if (filters.value) return
    try {
      filters.value = await playerService.getPlayerFilters()
    } catch (err) {
      error.value = getErrorMessage(err)
    }
  }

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
      const result = await playerService.getPlayers({ ...query, page: 1 })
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
      const result = await playerService.getPlayers({ ...query, page: page.value + 1 })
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

  function setGame(gameId: string): void {
    query.gameId = query.gameId === gameId ? '' : gameId
  }

  /** 确保列表对应当前游戏 */
  async function ensureGame(gameId: string): Promise<void> {
    if (!gameId) {
      await ensureList()
      return
    }
    if (query.gameId !== gameId) {
      // 立即清空旧游戏数据，避免切换瞬间串数据
      query.gameId = gameId
      list.value = []
      await search()
      return
    }
    if (!list.value.length) await search()
  }

  function setType(typeId: string): void {
    query.typeId = query.typeId === typeId ? '' : typeId
  }

  function toggleTag(tag: TagItem | string): void {
    const id = typeof tag === 'string' ? tag : tag.id
    const index = query.tags.indexOf(id)
    if (index > -1) {
      query.tags.splice(index, 1)
    } else {
      query.tags.push(id)
    }
  }

  function setPriceRange(min?: number, max?: number): void {
    if (query.minPrice === min && query.maxPrice === max) {
      query.minPrice = undefined
      query.maxPrice = undefined
      return
    }
    query.minPrice = min
    query.maxPrice = max
  }

  function setSort(sortBy: PlayerQuery['sortBy']): void {
    query.sortBy = sortBy
  }

  function resetQuery(): void {
    query.keyword = ''
    query.gameId = ''
    query.typeId = ''
    query.tags = []
    query.minPrice = undefined
    query.maxPrice = undefined
    query.sortBy = 'default'
  }

  async function loadDetail(id: string): Promise<PlayerDetail | null> {
    detailLoading.value = true
    detailError.value = ''
    detail.value = null
    try {
      detail.value = await playerService.getPlayerDetail(id)
    } catch (err) {
      detailError.value = getErrorMessage(err, '陪玩详情加载失败')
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
    filters,
    list,
    detail,
    query,
    loading,
    loadingMore,
    detailLoading,
    error,
    detailError,
    total,
    page,
    hasMore,
    isEmpty,
    loadFilters,
    search,
    ensureList,
    loadMore,
    setGame,
    ensureGame,
    setType,
    toggleTag,
    setPriceRange,
    setSort,
    resetQuery,
    loadDetail,
    resetDetail
  }
})
