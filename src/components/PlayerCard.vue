<script setup lang="ts">
import { computed } from 'vue'
import type { PlayerSummary } from '@/types'
import { formatAmount, playerStatusText } from '@/utils/format'
import { navigate } from '@/utils/platform'
import AppImage from './AppImage.vue'

/** 打手卡片 */
const props = defineProps<{ player: PlayerSummary }>()

const statusText = computed(() => playerStatusText(props.player.status))

function openDetail(): void {
  navigate(`/pages/player/detail?id=${props.player.id}`)
}
</script>

<template>
  <view class="player-card" hover-class="is-pressed" :hover-stay-time="80" @tap="openDetail">
    <view class="player-card__head">
      <view class="player-card__avatar">
        <AppImage :src="player.avatar.src" :label="player.avatar.label" :ratio="100" :radius="999" />
      </view>
      <view class="player-card__info">
        <text class="player-card__name">{{ player.name }}</text>
        <text class="player-card__rank">{{ player.typeName }} · {{ player.orders }} 单</text>
        <text class="player-card__status" :class="`is-${player.status}`">{{ statusText }}</text>
      </view>
    </view>

    <view class="player-card__tags">
      <text v-for="tag in player.tags.slice(0, 2)" :key="tag.id" class="player-card__tag">
        {{ tag.name }}
      </text>
    </view>

    <text class="player-card__intro">{{ player.intro }}</text>

    <view class="player-card__bottom">
      <view class="player-card__price">
        <text class="player-card__amount">¥{{ formatAmount(player.price.amount) }}</text>
        <text class="player-card__unit">/{{ player.price.unit }}</text>
      </view>
      <text class="player-card__rating">★ {{ player.rating.toFixed(1) }}</text>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.player-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 14px;
  border-radius: 18px;
  background: var(--glass-surface);
  border: 1px solid var(--glass-border);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 12px 30px rgba(23, 43, 77, 0.1);
  backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  box-sizing: border-box;
  transition: transform 0.24s var(--ease-out), box-shadow 0.24s var(--ease-out),
    border-color 0.24s var(--ease-out);
}

.player-card.is-pressed {
  transform: scale(0.975);
}

@media (hover: hover) and (min-width: 900px) {
  .player-card:hover {
    transform: translate3d(0, -4px, 0);
    border-color: rgba(10, 108, 255, 0.36);
    box-shadow: 0 20px 44px rgba(10, 108, 255, 0.12);
  }
}

.player-card__head {
  display: flex;
  align-items: center;
}

.player-card__avatar {
  width: 46px;
  flex-shrink: 0;
  margin-right: 10px;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid rgba(10, 108, 255, 0.36);
  box-shadow: 0 0 16px rgba(10, 108, 255, 0.14);
}

.player-card__info {
  flex: 1;
  min-width: 0;
}

.player-card__name {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  @include ellipsis(1);
}

.player-card__status {
  display: inline-block;
  padding: 0 7px;
  border-radius: 999px;
  font-size: 9px;
  line-height: 15px;
  white-space: nowrap;
  border: 1px solid rgba(18, 40, 75, 0.1);
  color: var(--ink-3);
}

.player-card__status.is-online {
  color: #0a7d52;
  border-color: rgba(10, 160, 105, 0.4);
  background: rgba(10, 160, 105, 0.12);
}

.player-card__status.is-busy {
  color: #8a5a00;
  border-color: rgba(194, 118, 10, 0.4);
  background: rgba(194, 118, 10, 0.12);
}

.player-card__rank {
  display: block;
  margin: 2px 0 5px;
  font-size: 10px;
  color: var(--ink-3);
  @include ellipsis(1);
}

.player-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 9px;
}

.player-card__tag {
  padding: 0 6px;
  border-radius: 999px;
  font-size: 9px;
  line-height: 15px;
  color: #0b6e8a;
  border: 1px solid rgba(10, 108, 255, 0.3);
  background: rgba(10, 108, 255, 0.08);
}

.player-card__intro {
  margin-top: 10px;
  font-size: 11px;
  line-height: 1.6;
  color: var(--ink-2);
  @include ellipsis(2);
}

.player-card__bottom {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 12px;
}

.player-card__amount {
  font-size: 16px;
  font-weight: 700;
  color: var(--gold);
}

.player-card__unit {
  margin-left: 2px;
  font-size: 10px;
  color: var(--ink-3);
}

.player-card__rating {
  font-size: 11px;
  color: #b45309;
}
</style>
