<script setup lang="ts">
import { onMounted } from 'vue'
import StateView from '@/components/StateView.vue'
import ActivityCard from '@/components/ActivityCard.vue'
import type { ActivityStatus } from '@/types'
import { useActivityStore } from '@/stores/activity'
import { useSiteStore } from '@/stores/site'

const activityStore = useActivityStore()
const siteStore = useSiteStore()
/** 数据已预热，跳过入场动画 */
const preloaded = activityStore.list.length > 0

const statusTabs: { id: ActivityStatus | 'all'; name: string }[] = [
  { id: 'all', name: '全部' },
  { id: 'ongoing', name: '进行中' },
  { id: 'upcoming', name: '即将开始' },
  { id: 'ended', name: '已结束' }
]

function onActivate(): void {
  siteStore.ensureLoaded()
  activityStore.ensureList()
}

function loadMore(): void {
  activityStore.loadMore()
}

defineExpose({ onActivate, loadMore })

/** 兜底：宿主 onShow 早于组件挂载时不会触发 onActivate */
onMounted(() => {
  onActivate()
})

function selectStatus(status: ActivityStatus | 'all'): void {
  activityStore.setStatus(status)
  activityStore.search()
}

/** 游戏筛选：只影响本页活动列表 */
function selectGame(gameId: string): void {
  activityStore.setGame(gameId)
  activityStore.search()
}
</script>

<template>
  <view class="tab-view">
    <view class="container page-main">
      <view v-if="siteStore.games.length > 1" class="game-tabs">
        <view
          class="game-tabs__item"
          :class="{ 'is-active': !activityStore.query.gameId }"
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
          :class="{ 'is-active': activityStore.query.gameId === game.id }"
          hover-class="press"
          :hover-stay-time="80"
          @tap="selectGame(game.id)"
        >
          {{ game.name }}
        </view>
      </view>

      <view class="tabs">
        <view
          v-for="tab in statusTabs"
          :key="tab.id"
          class="tabs__item"
          :class="{ 'is-active': activityStore.query.status === tab.id }"
          hover-class="press"
          :hover-stay-time="80"
          @tap="selectStatus(tab.id)"
        >
          {{ tab.name }}
        </view>
      </view>

      <StateView
        :loading="activityStore.loading"
        :error="activityStore.error"
        :empty="activityStore.isEmpty"
        empty-text="暂无相关活动"
        empty-desc="换个状态看看，或稍后再来"
        @retry="activityStore.search()"
      />

      <view v-if="activityStore.list.length" class="grid grid-2">
        <view
          v-for="(item, index) in activityStore.list"
          :key="item.id"
          class="grid__item"
          :class="{ 'card-in': !preloaded }"
          :style="{ animationDelay: `${(index % 4) * 60}ms` }"
        >
          <ActivityCard :activity="item" />
        </view>
      </view>

      <view v-if="activityStore.list.length" class="load-more">
        <view
          v-if="activityStore.hasMore"
          class="load-more__btn"
          hover-class="press"
          :hover-stay-time="80"
          @tap="activityStore.loadMore()"
        >
          {{ activityStore.loadingMore ? '加载中…' : '加载更多' }}
        </view>
        <text v-else class="load-more__end">已经到底啦</text>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
/* 游戏切换：多游戏时显示在活动页顶部 */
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

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}

.tabs__item {
  display: flex;
  align-items: center;
  height: 30px;
  padding: 0 14px;
  border-radius: 999px;
  font-size: 12px;
  color: var(--ink-2);
  border: 1px solid rgba(18, 40, 75, 0.1);
  background: rgba(10, 108, 255, 0.08);
}

.tabs__item.is-active {
  color: #1f4e85;
  border-color: rgba(0, 150, 180, 0.5);
  background: rgba(10, 108, 255, 0.12);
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
</style>
