<script setup lang="ts">
import { computed } from 'vue'
import type { ActivitySummary } from '@/types'
import { activityStatusText, formatDate } from '@/utils/format'
import { navigate } from '@/utils/platform'
import AppImage from './AppImage.vue'

/** 活动卡片 */
const props = defineProps<{ activity: ActivitySummary }>()

const statusText = computed(() => activityStatusText(props.activity.status))
const period = computed(() => `${formatDate(props.activity.startAt)} - ${formatDate(props.activity.endAt)}`)

function openDetail(): void {
  if (props.activity.status === 'ended') {
    uni.showToast({ title: '活动已结束', icon: 'none' })
  }
  navigate(`/pages/activity/detail?id=${props.activity.id}`)
}
</script>

<template>
  <view
    class="activity-card"
    :class="`is-${activity.status}`"
    hover-class="is-pressed"
    :hover-stay-time="80"
    @tap="openDetail"
  >
    <view class="activity-card__cover">
      <AppImage :src="activity.cover.src" :label="activity.cover.label" :ratio="46" :radius="14" fit="aspectFit" />
      <text class="activity-card__status" :class="`is-${activity.status}`">{{ statusText }}</text>
    </view>

    <view class="activity-card__body">
      <text class="activity-card__title">{{ activity.title }}</text>
      <text class="activity-card__sub">{{ activity.subtitle }}</text>
      <view class="activity-card__highlights">
        <text v-for="(item, index) in activity.highlights.slice(0, 2)" :key="index" class="activity-card__highlight">
          · {{ item }}
        </text>
      </view>
      <text class="activity-card__period">{{ period }}</text>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.activity-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 10px;
  border-radius: 18px;
  background: var(--glass-surface);
  border: 1px solid var(--glass-border);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 12px 30px rgba(23, 43, 77, 0.1);
  box-sizing: border-box;
  transition: transform 0.24s var(--ease-out), box-shadow 0.24s var(--ease-out),
    border-color 0.24s var(--ease-out), opacity 0.24s var(--ease-out);
}

.activity-card.is-pressed {
  transform: scale(0.975);
}

@media (hover: hover) and (min-width: 900px) {
  .activity-card:hover {
    transform: translate3d(0, -4px, 0);
    border-color: rgba(236, 90, 150, 0.32);
    box-shadow: 0 20px 44px rgba(214, 0, 110, 0.12);
  }
}

.activity-card.is-ended {
  opacity: 0.72;
}

.activity-card__cover {
  position: relative;
}

.activity-card__status {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 10px;
  line-height: 16px;
  color: #2b5488;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(10, 108, 255, 0.42);
}

.activity-card__status.is-ongoing {
  color: #0a7d52;
  border-color: rgba(10, 160, 105, 0.45);
}

.activity-card__status.is-upcoming {
  color: #8a5a00;
  border-color: rgba(194, 118, 10, 0.45);
}

.activity-card__status.is-ended {
  color: var(--ink-3);
  border-color: rgba(18, 40, 75, 0.1);
}

.activity-card__body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 10px 2px 2px;
}

.activity-card__title {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  @include ellipsis(1);
}

.activity-card__sub {
  margin-top: 4px;
  font-size: 11px;
  color: var(--ink-2);
  @include ellipsis(1);
}

.activity-card__highlights {
  display: flex;
  flex-direction: column;
  margin-top: 8px;
}

.activity-card__highlight {
  font-size: 10px;
  line-height: 1.7;
  color: var(--ink-3);
  @include ellipsis(1);
}

.activity-card__period {
  margin-top: auto;
  padding-top: 10px;
  font-size: 10px;
  color: var(--ink-3);
  @include ellipsis(1);
}
</style>
