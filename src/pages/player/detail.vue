<script setup lang="ts">
import { computed } from 'vue'
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app'
import AppHeader from '@/components/AppHeader.vue'
import AppImage from '@/components/AppImage.vue'
import SectionHead from '@/components/SectionHead.vue'
import StateView from '@/components/StateView.vue'
import { usePlayerStore } from '@/stores/player'
import { formatAmount, playerStatusText } from '@/utils/format'
import { navigate } from '@/utils/platform'

const playerStore = usePlayerStore()
const detail = computed(() => playerStore.detail)
const statusText = computed(() => (detail.value ? playerStatusText(detail.value.status) : ''))
const gallery = computed(() => {
  if (!detail.value) return []
  return detail.value.gallery.length ? detail.value.gallery : [detail.value.avatar]
})

onLoad((options) => {
  const id = (options && options.id) || ''
  if (!id) {
    playerStore.detailError = '缺少陪玩参数'
    return
  }
  playerStore.loadDetail(id)
})

onShareAppMessage(() => ({
  title: `${detail.value?.name || '陪玩'} · 哈吉鼠代肝`,
  path: `/pages/player/detail?id=${detail.value?.id || ''}`
}))

</script>

<template>
  <view class="app-page">
    <AppHeader :show-back="true" :show-nav="false" :title="detail?.name || '陪玩详情'" />

    <view class="container page-main">
      <StateView
        :loading="playerStore.detailLoading"
        :error="playerStore.detailError"
        empty-text="陪玩不存在或已停止接单"
        :empty="!playerStore.detailLoading && !detail && !playerStore.detailError"
        @retry="detail && playerStore.loadDetail(detail.id)"
      />

      <view v-if="detail" class="wrapper">
        <view class="profile glass">
          <view class="profile__head">
            <view class="profile__avatar">
              <AppImage :src="detail.avatar.src" :label="detail.avatar.label" :ratio="100" :radius="999" />
            </view>
            <view class="profile__info">
              <view class="profile__name-row">
                <text class="profile__name">{{ detail.name }}</text>
                <text class="profile__status" :class="`is-${detail.status}`">{{ statusText }}</text>
              </view>
              <text class="profile__rank">{{ detail.typeName }} · 完成 {{ detail.orders }} 单</text>
              <view class="profile__tags">
                <text v-for="tag in detail.tags" :key="tag.id" class="profile__tag">{{ tag.name }}</text>
              </view>
            </view>
          </view>

          <text class="profile__intro">{{ detail.intro }}</text>

          <view class="profile__stats">
            <view class="profile__stat">
              <text class="profile__stat-value">{{ detail.rating.toFixed(1) }}</text>
              <text class="profile__stat-label">评分</text>
            </view>
            <view class="profile__stat">
              <text class="profile__stat-value">{{ detail.orders }}</text>
              <text class="profile__stat-label">完成单量</text>
            </view>
            <view class="profile__stat">
              <text class="profile__stat-value">¥{{ formatAmount(detail.price.amount) }}</text>
              <text class="profile__stat-label">每小时</text>
            </view>
          </view>

          <view class="profile__actions">
            <view class="profile__btn" @tap="navigate('/pages/service/service')">平台客服</view>
          </view>
        </view>

        <view class="panel glass">
          <SectionHead title="擅长游戏" desc="类型与擅长位置" />
          <view v-for="game in detail.games" :key="game.gameId" class="game">
            <text class="game__name">{{ game.gameName }}</text>
            <text class="game__rank">{{ detail.typeName }}</text>
            <view class="game__positions">
              <text v-for="pos in game.positions || []" :key="pos" class="game__position">{{ pos }}</text>
            </view>
          </view>
        </view>

        <view class="panel glass">
          <SectionHead title="擅长技能" />
          <view class="skills">
            <text v-for="skill in detail.skills" :key="skill" class="skills__item">{{ skill }}</text>
          </view>
        </view>

        <view class="panel glass">
          <SectionHead title="接单时间" />
          <view v-for="item in detail.schedules" :key="item.label" class="schedule">
            <text class="schedule__label">{{ item.label }}</text>
            <text class="schedule__value">{{ item.value }}</text>
          </view>
          <view class="promises">
            <text v-for="item in detail.promises" :key="item" class="promises__item">· {{ item }}</text>
          </view>
        </view>

        <view v-if="gallery.length" class="panel glass">
          <SectionHead title="展示图" desc="占位图，可替换为真实截图" />
          <view class="gallery">
            <view v-for="(item, index) in gallery" :key="index" class="gallery__item">
              <AppImage :src="item.src" :label="item.label" :ratio="70" :radius="12" />
            </view>
          </view>
        </view>

        <view v-if="detail.reviews.length" class="panel glass">
          <SectionHead title="用户评价" desc="占位评价数据" />
          <view v-for="review in detail.reviews" :key="review.id" class="review">
            <view class="review__head">
              <text class="review__user">{{ review.user }}</text>
              <text class="review__score">★ {{ review.score.toFixed(1) }}</text>
              <text class="review__date">{{ review.date }}</text>
            </view>
            <text class="review__content">{{ review.content }}</text>
          </view>
        </view>
      </view>
    </view>

  </view>
</template>

<style lang="scss" scoped>
.wrapper {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* 详情加载完成后，各卡片错峰入场 */
.wrapper > .profile,
.wrapper > .panel {
  animation: rise-in 0.45s var(--ease-out) both;
}

.wrapper > .panel {
  animation-delay: 0.08s;
}

.wrapper > .panel ~ .panel {
  animation-delay: 0.14s;
}

.wrapper > .panel ~ .panel ~ .panel {
  animation-delay: 0.2s;
}

.profile {
  padding: 18px;
  border-radius: 20px;
}

.profile__head {
  display: flex;
  align-items: center;
}

.profile__avatar {
  width: 72px;
  flex-shrink: 0;
  margin-right: 14px;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid rgba(10, 108, 255, 0.4);
  box-shadow: 0 0 22px rgba(10, 108, 255, 0.18);
  animation: avatar-glow 4.5s ease-in-out infinite;
}

@keyframes avatar-glow {
  0%,
  100% {
    box-shadow: 0 0 18px rgba(10, 108, 255, 0.16);
  }
  50% {
    box-shadow: 0 0 30px rgba(10, 108, 255, 0.34);
  }
}

.profile__info {
  flex: 1;
  min-width: 0;
}

.profile__name-row {
  display: flex;
  align-items: center;
}

.profile__name {
  margin-right: 8px;
  font-size: 18px;
  font-weight: 700;
  color: var(--ink);
  @include ellipsis(1);
}

.profile__status {
  flex-shrink: 0;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 9px;
  line-height: 16px;
  white-space: nowrap;
  color: var(--ink-3);
  border: 1px solid rgba(18, 40, 75, 0.1);
}

.profile__status.is-online {
  color: #0a7d52;
  border-color: rgba(10, 160, 105, 0.42);
  background: rgba(10, 160, 105, 0.12);
}

.profile__status.is-busy {
  color: #8a5a00;
  border-color: rgba(194, 118, 10, 0.42);
  background: rgba(194, 118, 10, 0.12);
}

.profile__rank {
  display: block;
  margin-top: 4px;
  font-size: 11px;
  color: var(--ink-3);
}

.profile__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 6px;
}

.profile__tag {
  padding: 0 7px;
  border-radius: 999px;
  font-size: 9px;
  line-height: 16px;
  color: #0b6e8a;
  border: 1px solid rgba(10, 108, 255, 0.3);
  background: rgba(10, 108, 255, 0.08);
}

.profile__intro {
  display: block;
  margin-top: 14px;
  font-size: 12px;
  line-height: 1.8;
  color: var(--ink-2);
}

.profile__stats {
  display: flex;
  margin-top: 14px;
  padding: 12px 0;
  border-top: 1px solid rgba(18, 40, 75, 0.08);
  border-bottom: 1px solid rgba(18, 40, 75, 0.08);
}

.profile__stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.profile__stat-value {
  font-size: 15px;
  font-weight: 700;
  color: var(--gold);
}

.profile__stat-label {
  margin-top: 2px;
  font-size: 10px;
  color: var(--ink-3);
}

.profile__actions {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}

.profile__btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  border-radius: 999px;
  font-size: 13px;
  color: var(--pri);
  border: 1px solid rgba(0, 150, 180, 0.32);
  background: rgba(10, 108, 255, 0.07);
}

.panel {
  padding: 4px 16px 16px;
  border-radius: 20px;
}

.game {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 10px 0;
  border-top: 1px solid rgba(10, 108, 255, 0.1);
}

.game__name {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
}

.game__rank {
  margin-left: 10px;
  font-size: 11px;
  color: var(--gold);
}

.game__positions {
  display: flex;
  gap: 5px;
  margin-left: auto;
}

.game__position {
  padding: 0 7px;
  border-radius: 999px;
  font-size: 9px;
  line-height: 16px;
  color: var(--ink-2);
  border: 1px solid rgba(18, 40, 75, 0.1);
  background: rgba(10, 108, 255, 0.08);
}

.skills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 4px;
}

.skills__item {
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 11px;
  color: #1f4e85;
  border: 1px solid rgba(10, 108, 255, 0.32);
  background: rgba(10, 108, 255, 0.08);
}

.schedule {
  display: flex;
  justify-content: space-between;
  padding: 9px 0;
  border-top: 1px solid rgba(10, 108, 255, 0.1);
}

.schedule__label {
  font-size: 11px;
  color: var(--ink-3);
}

.schedule__value {
  font-size: 11px;
  color: var(--ink-2);
}

.promises {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.promises__item {
  font-size: 10px;
  color: #0a7d52;
}

.gallery {
  display: flex;
  flex-wrap: wrap;
  margin: -5px;
}

.gallery__item {
  width: calc(33.3333% - 10px);
  margin: 5px;
  border-radius: 12px;
  overflow: hidden;
}

.gallery__item :deep(.app-image__img),
.gallery__item :deep(.app-image__ph) {
  transition: transform 0.45s var(--ease-out);
}

@media (hover: hover) and (min-width: 900px) {
  .gallery__item:hover :deep(.app-image__img),
  .gallery__item:hover :deep(.app-image__ph) {
    transform: scale(1.06);
  }
}

.review {
  padding: 12px 0;
  border-top: 1px solid rgba(10, 108, 255, 0.1);
}

.review__head {
  display: flex;
  align-items: center;
}

.review__user {
  font-size: 11px;
  color: var(--ink-2);
}

.review__score {
  margin-left: 8px;
  font-size: 10px;
  color: #b45309;
}

.review__date {
  margin-left: auto;
  font-size: 10px;
  color: var(--ink-3);
}

.review__content {
  display: block;
  margin-top: 5px;
  font-size: 11px;
  line-height: 1.7;
  color: var(--ink-2);
}

@media screen and (min-width: 900px) {
  .wrapper {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
  }

  .profile {
    grid-column: 1 / -1;
  }
}

@media screen and (max-width: 520px) {
  .gallery__item {
    width: calc(50% - 10px);
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .wrapper > .profile,
  .wrapper > .panel,
  .profile__avatar {
    animation: none;
  }

  .gallery__item :deep(.app-image__img),
  .gallery__item :deep(.app-image__ph) {
    transition: none;
  }
}
</style>
