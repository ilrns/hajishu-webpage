<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import StateView from '@/components/StateView.vue'
import ProductCard from '@/components/ProductCard.vue'
import type { ProductPlatform, ProductQuery, TagItem } from '@/types'
import { useProductStore } from '@/stores/product'
import { useSiteStore } from '@/stores/site'

const productStore = useProductStore()
const siteStore = useSiteStore()
const keyword = ref(productStore.query.keyword || '')
/** 移动端筛选面板展开状态 */
const filterOpen = ref(false)
/** 已选筛选数量，用于按钮角标 */
const activeFilterCount = computed(
  () => (productStore.query.categoryId ? 1 : 0) + productStore.query.tags.length
)
/** 数据已在启动时预热，跳过入场动画，避免看起来像重新加载 */
const preloaded = productStore.list.length > 0

const sortOptions: { id: NonNullable<ProductQuery['sortBy']>; name: string }[] = [
  { id: 'default', name: '综合' },
  { id: 'price', name: '价格' },
  { id: 'sales', name: '销量' },
  { id: 'rating', name: '评分' }
]

const platformOptions: { id: ProductPlatform | ''; name: string }[] = [
  { id: '', name: '全部' },
  { id: 'pc', name: '端游' },
  { id: 'mobile', name: '手游' }
]

/** tab 激活：加载筛选配置与列表（默认全部游戏，游戏筛选在本页完成） */
async function onActivate(): Promise<void> {
  await siteStore.ensureLoaded()
  productStore.loadCategories()
  productStore.loadTags()
  await productStore.ensureList()
}

/** 触底加载更多（由宿主统一调用） */
function loadMore(): void {
  productStore.loadMore()
}

defineExpose({ onActivate, loadMore })

/** 兜底：宿主 onShow 早于组件挂载时不会触发 onActivate */
onMounted(() => {
  onActivate()
})

function handleSearch(): void {
  productStore.setKeyword(keyword.value.trim())
  productStore.search()
}

function selectCategory(id: string): void {
  productStore.setCategory(id)
  productStore.search()
}

/** 端别筛选：端游 / 手游 */
function selectPlatform(platform: ProductPlatform | ''): void {
  if (!platform) {
    productStore.query.platform = ''
  } else {
    productStore.setPlatform(platform)
  }
  productStore.search()
}

/** 游戏切换：只影响本页列表 */
function selectGame(id: string): void {
  productStore.setGameId(id)
  productStore.search()
}

function selectTag(tag: TagItem): void {
  productStore.toggleTag(tag)
  productStore.search()
}

function selectSort(sortBy: ProductQuery['sortBy']): void {
  productStore.setSort(sortBy)
  productStore.search()
}

function resetAll(): void {
  keyword.value = ''
  productStore.resetQuery()
  productStore.search()
}

function clearKeyword(): void {
  keyword.value = ''
  handleSearch()
}
</script>

<template>
  <view class="tab-view">
    <view class="container page-main">
      <view class="list-layout">
        <view class="filters" :class="{ 'is-open': filterOpen }">
          <view v-if="siteStore.games.length > 1" class="game-tabs">
            <view
              class="game-tabs__item"
              :class="{ 'is-active': !productStore.query.gameId }"
              hover-class="press"
              :hover-stay-time="80"
              @tap="selectGame('')"
            >
              全部游戏
            </view>
            <view
              v-for="game in siteStore.games"
              :key="game.id"
              class="game-tabs__item"
              :class="{ 'is-active': productStore.query.gameId === game.id }"
              hover-class="press"
              :hover-stay-time="80"
              @tap="selectGame(game.id)"
            >
              {{ game.shortName || game.name }}
            </view>
          </view>

          <view class="platform-tabs">
            <view
              v-for="item in platformOptions"
              :key="item.id"
              class="platform-tabs__item"
              :class="{ 'is-active': (productStore.query.platform || '') === item.id }"
              hover-class="press"
              :hover-stay-time="80"
              @tap="selectPlatform(item.id)"
            >
              {{ item.name }}
            </view>
          </view>

          <view class="filter-tools">
            <view
              class="filter-tools__btn"
              :class="{ 'is-active': filterOpen || activeFilterCount > 0 }"
              hover-class="press"
              :hover-stay-time="80"
              @tap="filterOpen = !filterOpen"
            >
              <text>{{ filterOpen ? '收起筛选' : '筛选' }}</text>
              <text v-if="activeFilterCount" class="filter-tools__badge">{{ activeFilterCount }}</text>
            </view>
            <text class="filter-tools__hint">{{ productStore.total }} 项服务</text>
          </view>

          <view class="search">
            <view class="search__box">
              <text class="search__icon">⌕</text>
              <input
                v-model="keyword"
                class="search__input"
                type="text"
                placeholder="搜索服务"
                placeholder-class="search__placeholder"
                confirm-type="search"
                @confirm="handleSearch"
              />
              <text v-if="keyword" class="search__clear" hover-class="press" @tap="clearKeyword">✕</text>
            </view>
            <view class="search__btn" hover-class="press" :hover-stay-time="80" @tap="handleSearch">搜索</view>
          </view>

          <view class="filter-group">
            <text class="filter-label">服务分类</text>
            <scroll-view class="filter-scroll" scroll-x :show-scrollbar="false">
              <view class="filter-row">
                <view
                  class="filter-chip"
                  :class="{ 'is-active': !productStore.query.categoryId }"
                  hover-class="press"
                  :hover-stay-time="80"
                  @tap="selectCategory('')"
                >
                  全部
                </view>
                <view
                  v-for="item in productStore.categories"
                  :key="item.id"
                  class="filter-chip"
                  :class="{ 'is-active': productStore.query.categoryId === item.id }"
                  hover-class="press"
                  :hover-stay-time="80"
                  @tap="selectCategory(item.id)"
                >
                  {{ item.name }}
                </view>
              </view>
            </scroll-view>
          </view>

          <view class="filter-group">
            <text class="filter-label">标签筛选</text>
            <scroll-view class="filter-scroll" scroll-x :show-scrollbar="false">
              <view class="filter-row filter-row--tags">
                <view
                  v-for="tag in productStore.tagOptions"
                  :key="tag.id"
                  class="filter-chip filter-chip--tag"
                  :class="{ 'is-active': productStore.query.tags.indexOf(tag.id) > -1 }"
                  hover-class="press"
                  :hover-stay-time="80"
                  @tap="selectTag(tag)"
                >
                  # {{ tag.name }}
                </view>
                <view
                  v-if="productStore.activeTagCount || keyword"
                  class="filter-reset"
                  hover-class="press"
                  :hover-stay-time="80"
                  @tap="resetAll"
                >
                  重置
                </view>
              </view>
            </scroll-view>
          </view>
        </view>

        <view class="results">
          <view class="sort">
            <view
              v-for="item in sortOptions"
              :key="item.id"
              class="sort__item"
              :class="{ 'is-active': productStore.query.sortBy === item.id }"
              hover-class="press"
              :hover-stay-time="80"
              @tap="selectSort(item.id)"
            >
              {{ item.name }}
            </view>
            <text class="sort__total">共 {{ productStore.total }} 项</text>
          </view>

          <StateView
            :loading="productStore.loading"
            :error="productStore.error"
            :empty="productStore.isEmpty"
            empty-text="没有找到匹配的服务"
            empty-desc="试试更换关键词或重置筛选条件"
            @retry="productStore.search()"
          />

          <view v-if="productStore.list.length" class="grid grid-3">
            <view
              v-for="(item, index) in productStore.list"
              :key="item.id"
              class="grid__item"
              :class="{ 'card-in': !preloaded }"
              :style="{ animationDelay: `${(index % 6) * 45}ms` }"
            >
              <ProductCard :product="item" />
            </view>
          </view>

          <view v-if="productStore.list.length" class="load-more">
            <view
              v-if="productStore.hasMore"
              class="load-more__btn"
              hover-class="press"
              :hover-stay-time="80"
              @tap="productStore.loadMore()"
            >
              {{ productStore.loadingMore ? '加载中…' : '加载更多' }}
            </view>
            <text v-else class="load-more__end">已经到底啦</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
/* 游戏切换：多游戏时显示在项目页顶部 */
.game-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  white-space: nowrap;
}

.game-tabs__item {
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 13px;
  border-radius: 999px;
  font-size: 12px;
  color: var(--ink-2);
  border: 1px solid rgba(18, 40, 75, 0.1);
  background: rgba(255, 255, 255, 0.6);
}

.game-tabs__item.is-active {
  color: #0a6c8f;
  border-color: rgba(0, 150, 180, 0.45);
  background: rgba(0, 150, 180, 0.14);
  font-weight: 600;
}

.platform-tabs {
  display: flex;
  gap: 6px;
  padding: 3px;
  margin-bottom: 12px;
  border-radius: 999px;
  background: rgba(18, 40, 75, 0.06);
  border: 1px solid rgba(18, 40, 75, 0.06);
  box-sizing: border-box;
}

.platform-tabs__item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  border-radius: 999px;
  font-size: 12px;
  color: #7c8796;
  transition: background 0.2s var(--ease-out), color 0.2s var(--ease-out);
}

.platform-tabs__item.is-active {
  color: #16202e;
  font-weight: 700;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(23, 43, 77, 0.12), 0 4px 12px rgba(23, 43, 77, 0.08);
}

.filter-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.filter-tools__btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 12px;
  border-radius: 999px;
  font-size: 12px;
  color: var(--ink-2);
  border: 1px solid rgba(18, 40, 75, 0.1);
  background: rgba(255, 255, 255, 0.6);
}

.filter-tools__btn.is-active {
  color: #0a6c8f;
  border-color: rgba(0, 150, 180, 0.45);
  background: rgba(0, 150, 180, 0.12);
}

.filter-tools__badge {
  min-width: 15px;
  height: 15px;
  padding: 0 4px;
  border-radius: 999px;
  background: #e8008f;
  color: #ffffff;
  font-size: 10px;
  line-height: 15px;
  text-align: center;
}

.filter-tools__hint {
  font-size: 11px;
  color: var(--ink-3);
}

/* 移动端：分类与标签默认收起，减少首屏占用 */
@media screen and (max-width: 1023px) {
  .filters .filter-group {
    display: none;
  }

  .filters.is-open .filter-group {
    display: block;
    padding-top: 8px;
    border-top: 1px solid rgba(255, 255, 255, 0.66);
  }
}

.search {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

.search__box {
  display: flex;
  align-items: center;
  flex: 1;
  height: 40px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--glass-border);
  background: var(--glass-surface);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  transition: border-color 0.2s var(--ease-out), box-shadow 0.2s var(--ease-out);
}

.search__box:focus-within {
  border-color: rgba(10, 108, 255, 0.42);
  box-shadow: 0 0 0 3px rgba(10, 108, 255, 0.1);
}

.search__icon {
  margin-right: 6px;
  font-size: 16px;
  color: var(--ink-3);
}

.search__input {
  flex: 1;
  height: 40px;
  font-size: 13px;
  color: var(--ink);
  background: transparent;
  border: none;
  box-shadow: none;
  outline: none;
}

/* H5 / 小程序输入框内部节点需透明，否则会盖住玻璃底色 */
.search__input :deep(input),
.search__input :deep(.uni-input-wrapper),
.search__input :deep(.uni-input-input) {
  background: transparent;
  border: none;
  box-shadow: none;
}

.search__placeholder {
  color: var(--ink-3);
  font-size: 12px;
}

.search__clear {
  padding: 0 6px;
  font-size: 12px;
  color: var(--ink-3);
}

.search__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 18px;
  border-radius: 999px;
  font-size: 13px;
  color: #fff;
  background: linear-gradient(120deg, #0a6cff, #5a5bff 60%, #e8008f);
  box-shadow: 0 10px 24px rgba(10, 108, 255, 0.3);
  transition: transform 0.18s var(--ease-out), opacity 0.18s var(--ease-out);
}

.filter-group {
  margin-bottom: 12px;
}

.filter-label {
  display: block;
  margin-bottom: 8px;
  font-size: 11px;
  color: var(--ink-3);
  letter-spacing: 0.06em;
}

.filter-scroll {
  width: 100%;
  white-space: nowrap;
}

.filter-row {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 2px;
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 14px;
  border-radius: 999px;
  font-size: 12px;
  white-space: nowrap;
  flex-shrink: 0;
  color: var(--ink-2);
  border: 1px solid rgba(18, 40, 75, 0.1);
  background: var(--glass-surface);
  transition: transform 0.18s var(--ease-out), border-color 0.2s var(--ease-out),
    background 0.2s var(--ease-out), color 0.2s var(--ease-out);
}

.filter-chip.is-active {
  color: #ffffff;
  border-color: transparent;
  background: linear-gradient(120deg, #0a6cff, #5a5bff);
  box-shadow: 0 6px 14px rgba(10, 108, 255, 0.28);
}

.filter-chip--tag {
  height: 26px;
  padding: 0 11px;
  font-size: 11px;
}

.filter-reset {
  display: inline-flex;
  align-items: center;
  height: 26px;
  padding: 0 11px;
  border-radius: 999px;
  font-size: 11px;
  color: var(--pri);
  border: 1px solid rgba(0, 150, 180, 0.32);
  background: rgba(10, 108, 255, 0.07);
}

.sort {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 2px 0 10px;
}

.sort__item {
  position: relative;
  font-size: 12px;
  color: var(--ink-3);
  transition: color 0.2s var(--ease-out);
}

.sort__item.is-active {
  color: var(--pri);
  font-weight: 600;
}

.sort__item.is-active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -5px;
  width: 14px;
  height: 2px;
  margin-left: -7px;
  border-radius: 2px;
  background: linear-gradient(90deg, #12b0d4, #0a6cff);
  box-shadow: 0 0 10px rgba(0, 150, 180, 0.5);
}

.sort__total {
  margin-left: auto;
  font-size: 11px;
  color: var(--ink-3);
}

.card-in {
  animation: card-in 0.42s var(--ease-out) both;
}

@keyframes card-in {
  from {
    opacity: 0;
    transform: translate3d(0, 12px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

.load-more {
  display: flex;
  justify-content: center;
  padding: 22px 0 4px;
}

.load-more__btn {
  padding: 9px 26px;
  border-radius: 999px;
  font-size: 12px;
  color: #1f4e85;
  border: 1px solid rgba(10, 108, 255, 0.42);
  background: rgba(10, 108, 255, 0.1);
}

.load-more__end {
  font-size: 11px;
  color: var(--ink-3);
}

/* PC：左侧筛选面板 + 右侧结果区 */
@media screen and (min-width: 1024px) {
  .filter-tools {
    display: none;
  }

  .list-layout {
    display: flex;
    align-items: flex-start;
    gap: 22px;
  }

  .filters {
    position: sticky;
    top: calc(var(--header-h, 62px) + 12px);
    width: 252px;
    flex-shrink: 0;
    padding: 16px;
    border-radius: 20px;
    border: 1px solid var(--glass-border);
    background: var(--glass-surface);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 8px 22px rgba(23, 43, 77, 0.1);
    backdrop-filter: blur(var(--glass-blur)) saturate(180%);
    -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(180%);
    box-sizing: border-box;
  }

  .filters .platform-tabs {
    display: none;
  }

  .filters .filter-scroll {
    white-space: normal;
  }

  .filters .filter-row {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
  }

  .filters .filter-chip {
    height: 27px;
    padding: 0 11px;
    font-size: 11px;
  }

  .results {
    flex: 1;
    min-width: 0;
  }
}

@media screen and (min-width: 1440px) {
  .filters {
    width: 272px;
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .card-in {
    animation: none;
  }
}
</style>
