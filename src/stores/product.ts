import { computed, reactive, ref } from 'vue'
import { defineStore } from 'pinia'
import type {
  ProductCategory,
  ProductDetail,
  ProductPlatform,
  ProductQuery,
  ProductSummary,
  TagItem
} from '@/types'
import { DEFAULT_PAGE_SIZE, productService } from '@/services/productService'
import { getErrorMessage } from '@/services/http'

interface ProductStateQuery extends ProductQuery {
  tags: string[]
}

/** 商品 store：分类、列表、搜索、筛选、排序、分页、详情 */
export const useProductStore = defineStore('product', () => {
  const categories = ref<ProductCategory[]>([])
  const tagOptions = ref<TagItem[]>([])
  const list = ref<ProductSummary[]>([])
  const detail = ref<ProductDetail | null>(null)

  const query = reactive<ProductStateQuery>({
    keyword: '',
    categoryId: '',
    gameId: '',
    tags: [],
    sortBy: 'default',
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE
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
  const activeTagCount = computed(() => query.tags.length)

  async function loadCategories(): Promise<void> {
    if (categories.value.length) return
    try {
      categories.value = await productService.getCategories()
    } catch (err) {
      error.value = getErrorMessage(err)
    }
  }

  async function loadTags(): Promise<void> {
    if (tagOptions.value.length) return
    try {
      tagOptions.value = await productService.getTags()
    } catch (err) {
      error.value = getErrorMessage(err)
    }
  }

  /** 重新检索（回到第一页） */
  async function search(): Promise<void> {
    if (loading.value) return
    loading.value = true
    error.value = ''
    try {
      const result = await productService.getProducts({ ...query, page: 1 })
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

  /** 加载更多 */
  async function loadMore(): Promise<void> {
    if (loading.value || loadingMore.value || !hasMore.value) return
    loadingMore.value = true
    try {
      const result = await productService.getProducts({ ...query, page: page.value + 1 })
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

  /** 首次进入时加载，已有数据则复用，避免切页闪烁 */
  async function ensureList(): Promise<void> {
    if (list.value.length || loading.value) return
    await search()
  }

  function setKeyword(keyword: string): void {
    query.keyword = keyword
  }

  function setCategory(categoryId: string): void {
    query.categoryId = query.categoryId === categoryId ? '' : categoryId
  }

  function setGame(gameId: string): void {
    query.gameId = query.gameId === gameId ? '' : gameId
  }

  /** 显式设置游戏筛选（与 setGame 区分：不会因重复点击而清空） */
  function setGameId(gameId: string): void {
    query.gameId = gameId
  }

  /** 确保列表对应当前游戏，切换游戏后自动重查 */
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

  /** 端别筛选（端游 / 手游），传空值清空 */
  function setPlatform(platform: ProductPlatform | ''): void {
    query.platform = query.platform === platform ? '' : platform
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

  function setSort(sortBy: ProductQuery['sortBy']): void {
    query.sortBy = sortBy
  }

  function resetQuery(): void {
    query.keyword = ''
    query.categoryId = ''
    query.gameId = ''
    query.platform = ''
    query.tags = []
    query.sortBy = 'default'
  }

  async function loadDetail(id: string): Promise<ProductDetail | null> {
    detailLoading.value = true
    detailError.value = ''
    detail.value = null
    try {
      detail.value = await productService.getProductDetail(id)
    } catch (err) {
      detailError.value = getErrorMessage(err, '服务详情加载失败')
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
    categories,
    tagOptions,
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
    activeTagCount,
    loadCategories,
    loadTags,
    search,
    ensureList,
    loadMore,
    setKeyword,
    setCategory,
    setGame,
    setGameId,
    ensureGame,
    setPlatform,
    toggleTag,
    setSort,
    resetQuery,
    loadDetail,
    resetDetail
  }
})
