<script setup lang="ts">
import { computed, onMounted } from 'vue'
import StateView from '@/components/StateView.vue'
import PlayerCard from '@/components/PlayerCard.vue'
import type { PlayerQuery, TagItem } from '@/types'
import { usePlayerStore } from '@/stores/player'
import { useSiteStore } from '@/stores/site'

const playerStore = usePlayerStore()
const siteStore = useSiteStore()
/** 数据已预热，跳过入场动画 */
const preloaded = playerStore.list.length > 0

const filters = computed(() => playerStore.filters)
const sortOptions: { id: NonNullable<PlayerQuery['sortBy']>; name: string }[] = [
  { id: 'default', name: '推荐' },
  { id: 'price', name: '价格' },
  { id: 'rating', name: '评分' },
  { id: 'orders', name: '接单量' }
]

async function onActivate(): Promise<void> {
  await siteStore.ensureLoaded()
  playerStore.loadFilters()
  await playerStore.ensureList()
}

function loadMore(): void {
  playerStore.loadMore()
}

defineExpose({ onActivate, loadMore })

/** 兜底：宿主 onShow 早于组件挂载时不会触发 onActivate */
onMounted(() => {
  onActivate()
})

function handleGame(gameId: string): void {
  playerStore.setGame(gameId)
  playerStore.search()
}

function handleType(typeId: string): void {
  playerStore.setType(typeId)
  playerStore.search()
}

function handleTag(tag: TagItem): void {
  playerStore.toggleTag(tag)
  playerStore.search()
}

function handlePrice(min?: number, max?: number): void {
  playerStore.setPriceRange(min, max)
  playerStore.search()
}

function handleSort(sortBy: PlayerQuery['sortBy']): void {
  playerStore.setSort(sortBy)
  playerStore.search()
}

function resetAll(): void {
  playerStore.resetQuery()
  playerStore.search()
}
</script>

<template>
  <view class="tab-view">
    <view class="container page-main">
      <view class="intro-card">
        <text class="intro-card__title">认证陪玩 · 自由挑选</text>
        <text class="intro-card__desc">支持按游戏、类型、价格与标签筛选，在线状态实时展示。</text>
        <view class="intro-card__count">当前 {{ playerStore.total }} 位陪玩</view>
      </view>

      <view v-if="filters" class="filters">
        <view v-if="filters.games.length > 1" class="filter-group">
          <text class="filter-group__label">游戏</text>
          <scroll-view class="filter-scroll" scroll-x :show-scrollbar="false">
            <view class="filter-row">
              <view
                class="filter-chip"
                :class="{ 'is-active': !playerStore.query.gameId }"
                hover-class="press"
                :hover-stay-time="80"
                @tap="handleGame('')"
              >
                全部
              </view>
              <view
                v-for="game in filters.games"
                :key="game.id"
                class="filter-chip"
                :class="{ 'is-active': playerStore.query.gameId === game.id }"
                hover-class="press"
                :hover-stay-time="80"
                @tap="handleGame(game.id)"
              >
                {{ game.name }}
              </view>
            </view>
          </scroll-view>
        </view>

        <view class="filter-group">
          <text class="filter-group__label">类型</text>
          <scroll-view class="filter-scroll" scroll-x :show-scrollbar="false">
            <view class="filter-row">
              <view
                class="filter-chip"
                :class="{ 'is-active': !playerStore.query.typeId }"
                hover-class="press"
                :hover-stay-time="80"
                @tap="handleType('')"
              >
                全部
              </view>
              <view
                v-for="type in filters.types"
                :key="type.id"
                class="filter-chip"
                :class="{ 'is-active': playerStore.query.typeId === type.id }"
                hover-class="press"
                :hover-stay-time="80"
                @tap="handleType(type.id)"
              >
                {{ type.name }}
              </view>
            </view>
          </scroll-view>
        </view>

        <view class="filter-group">
          <text class="filter-group__label">价格</text>
          <scroll-view class="filter-scroll" scroll-x :show-scrollbar="false">
            <view class="filter-row">
              <view
                v-for="range in filters.priceRanges"
                :key="range.id"
                class="filter-chip"
                :class="{
                  'is-active':
                    playerStore.query.minPrice === range.min && playerStore.query.maxPrice === range.max
                }"
                hover-class="press"
                :hover-stay-time="80"
                @tap="handlePrice(range.min, range.max)"
              >
                {{ range.name }}
              </view>
            </view>
          </scroll-view>
        </view>

        <view class="filter-group">
          <text class="filter-group__label">标签</text>
          <scroll-view class="filter-scroll" scroll-x :show-scrollbar="false">
            <view class="filter-row">
              <view
                v-for="tag in filters.tags"
                :key="tag.id"
                class="filter-chip filter-chip--tag"
                :class="{ 'is-active': playerStore.query.tags.indexOf(tag.id) > -1 }"
                hover-class="press"
                :hover-stay-time="80"
                @tap="handleTag(tag)"
              >
                # {{ tag.name }}
              </view>
              <view class="filter-reset" hover-class="press" :hover-stay-time="80" @tap="resetAll">重置</view>
            </view>
          </scroll-view>
        </view>
      </view>

      <view class="sort">
        <view
          v-for="item in sortOptions"
          :key="item.id"
          class="sort__item"
          :class="{ 'is-active': playerStore.query.sortBy === item.id }"
          @tap="handleSort(item.id)"
        >
          {{ item.name }}
        </view>
      </view>

      <StateView
        :loading="playerStore.loading"
        :error="playerStore.error"
        :empty="playerStore.isEmpty"
        empty-text="没有匹配的陪玩"
        empty-desc="试试放宽类型或价格条件"
        @retry="playerStore.search()"
      />

      <view v-if="playerStore.list.length" class="grid grid-3">
        <view
          v-for="(item, index) in playerStore.list"
          :key="item.id"
          class="grid__item"
          :class="{ 'card-in': !preloaded }"
          :style="{ animationDelay: `${(index % 6) * 45}ms` }"
        >
          <PlayerCard :player="item" />
        </view>
      </view>

      <view v-if="playerStore.list.length" class="load-more">
        <view
          v-if="playerStore.hasMore"
          class="load-more__btn"
          hover-class="press"
          :hover-stay-time="80"
          @tap="playerStore.loadMore()"
        >
          {{ playerStore.loadingMore ? '加载中…' : '加载更多' }}
        </view>
        <text v-else class="load-more__end">已经到底啦</text>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.intro-card {
  position: relative;
  margin-bottom: 14px;
  padding: 16px;
  border-radius: 18px;
  border: 1px solid rgba(10, 108, 255, 0.24);
  background: linear-gradient(120deg, rgba(10, 108, 255, 0.12), rgba(236, 90, 150, 0.1));
}

.intro-card__title {
  display: block;
  font-size: 15px;
  font-weight: 700;
  color: var(--ink);
}

.intro-card__desc {
  display: block;
  margin-top: 6px;
  font-size: 11px;
  line-height: 1.7;
  color: var(--ink-2);
}

.intro-card__count {
  margin-top: 8px;
  font-size: 10px;
  color: var(--pri);
}

.filters {
  padding: 4px 0 2px;
}

.filter-group {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
}

.filter-group__label {
  width: 34px;
  flex-shrink: 0;
  font-size: 11px;
  color: var(--ink-3);
}

.filter-scroll {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
}

.filter-row {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 4px;
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 12px;
  border-radius: 999px;
  font-size: 11px;
  white-space: nowrap;
  flex-shrink: 0;
  color: var(--ink-2);
  border: 1px solid rgba(18, 40, 75, 0.1);
  background: rgba(10, 108, 255, 0.08);
}

.filter-chip.is-active {
  color: #1f4e85;
  border-color: rgba(0, 150, 180, 0.5);
  background: rgba(10, 108, 255, 0.12);
}

.filter-chip--tag {
  height: 26px;
  font-size: 10px;
}

.filter-reset {
  display: inline-flex;
  align-items: center;
  height: 26px;
  padding: 0 11px;
  border-radius: 999px;
  font-size: 10px;
  color: var(--pri);
  border: 1px solid rgba(0, 150, 180, 0.32);
  background: rgba(10, 108, 255, 0.07);
}

.sort {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 12px 0 4px;
}

.sort__item {
  font-size: 12px;
  color: var(--ink-3);
}

.sort__item.is-active {
  color: var(--pri);
  font-weight: 600;
}

.load-more {
  display: flex;
  justify-content: center;
  padding: 22px 0 4px;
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

@media screen and (prefers-reduced-motion: reduce) {
  .card-in {
    animation: none;
  }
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
</style>
