<script setup lang="ts">
import { computed } from 'vue'
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app'
import AppHeader from '@/components/AppHeader.vue'
import AppImage from '@/components/AppImage.vue'
import SectionHead from '@/components/SectionHead.vue'
import StateView from '@/components/StateView.vue'
import { useActivityStore } from '@/stores/activity'
import { activityStatusText, formatDateTime } from '@/utils/format'
import { navigate } from '@/utils/platform'

const activityStore = useActivityStore()
const detail = computed(() => activityStore.detail)
const statusText = computed(() => (detail.value ? activityStatusText(detail.value.status) : ''))

onLoad((options) => {
  const id = (options && options.id) || ''
  if (!id) {
    activityStore.detailError = '缺少活动参数'
    return
  }
  activityStore.loadDetail(id)
})

onShareAppMessage(() => ({
  title: detail.value?.title || '活动详情',
  path: `/pages/activity/detail?id=${detail.value?.id || ''}`
}))
</script>

<template>
  <view class="app-page">
    <AppHeader :show-back="true" :show-nav="false" :title="detail?.title || '活动详情'" />

    <view class="container page-main">
      <StateView
        :loading="activityStore.detailLoading"
        :error="activityStore.detailError"
        empty-text="活动不存在或已下线"
        :empty="!activityStore.detailLoading && !detail && !activityStore.detailError"
        @retry="detail && activityStore.loadDetail(detail.id)"
      />

      <view v-if="detail" class="wrapper">
        <view class="banner">
          <AppImage :src="detail.banner.src" :label="detail.banner.label" :ratio="40" :radius="18" />
          <text class="banner__status" :class="`is-${detail.status}`">{{ statusText }}</text>
        </view>

        <view class="head glass">
          <text class="head__title">{{ detail.title }}</text>
          <text class="head__subtitle">{{ detail.subtitle }}</text>
          <view class="head__period">
            <text class="head__label">活动时间</text>
            <text class="head__value">
              {{ formatDateTime(detail.startAt) }} - {{ formatDateTime(detail.endAt) }}
            </text>
          </view>
          <view class="head__tags">
            <text v-for="tag in detail.tags" :key="tag.id" class="head__tag">{{ tag.name }}</text>
          </view>
        </view>

        <view class="panel glass">
          <SectionHead title="活动亮点" />
          <view v-for="(item, index) in detail.highlights" :key="index" class="highlight">
            <text class="highlight__index">{{ index + 1 }}</text>
            <text class="highlight__text">{{ item }}</text>
          </view>
        </view>

        <view class="panel glass">
          <SectionHead title="奖励档位" desc="以客服最终确认为准" />
          <view class="rewards">
            <view v-for="reward in detail.rewards" :key="reward.id" class="reward">
              <view class="reward__left">
                <text class="reward__level">{{ reward.level }}</text>
                <text class="reward__condition">{{ reward.condition }}</text>
              </view>
              <view class="reward__right">
                <text class="reward__value">{{ reward.reward }}</text>
                <text v-if="typeof reward.stock === 'number'" class="reward__stock">
                  剩余 {{ reward.stock }}
                </text>
              </view>
            </view>
          </view>
        </view>

        <view class="panel glass">
          <SectionHead title="活动说明" />
          <text v-for="(paragraph, index) in detail.content" :key="index" class="paragraph">
            {{ paragraph }}
          </text>
        </view>

        <view class="panel glass">
          <SectionHead title="参与步骤" />
          <view v-for="(step, index) in detail.joinGuide" :key="index" class="step">
            <text class="step__index">{{ index + 1 }}</text>
            <text class="step__text">{{ step }}</text>
          </view>
        </view>

        <view class="panel glass">
          <SectionHead title="活动规则" />
          <view v-for="rule in detail.rules" :key="rule.id" class="rule">
            <text class="rule__title">{{ rule.title }}</text>
            <text class="rule__desc">{{ rule.desc }}</text>
          </view>
        </view>

        <view v-if="detail.serviceTip" class="tip">
          <text class="tip__icon">!</text>
          <text class="tip__text">{{ detail.serviceTip }}</text>
        </view>

        <view v-if="detail.status !== 'ended'" class="actions">
          <view class="actions__btn actions__btn--primary" @tap="navigate('/pages/service/service')">
            联系客服参与
          </view>
          <view class="actions__btn" @tap="navigate('/pages/product/list')">去选服务</view>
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

.wrapper > .banner,
.wrapper > .head,
.wrapper > .panel,
.wrapper > .tip,
.wrapper > .actions {
  animation: rise-in 0.45s var(--ease-out) both;
}

.wrapper > .head {
  animation-delay: 0.05s;
}

.wrapper > .panel {
  animation-delay: 0.1s;
}

.banner {
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid rgba(18, 40, 75, 0.1);
}

.banner__status {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 3px 11px;
  border-radius: 999px;
  font-size: 10px;
  color: #2b5488;
  background: var(--glass-surface);
  border: 1px solid rgba(10, 108, 255, 0.42);
}

.banner__status.is-ongoing {
  color: #0a7d52;
  border-color: rgba(10, 160, 105, 0.45);
}

.banner__status.is-upcoming {
  color: #8a5a00;
  border-color: rgba(194, 118, 10, 0.45);
}

.banner__status.is-ended {
  color: var(--ink-3);
  border-color: rgba(255, 255, 255, 0.9);
}

.head {
  padding: 16px;
  border-radius: 20px;
}

.head__title {
  display: block;
  font-size: 19px;
  font-weight: 700;
  color: var(--ink);
}

.head__subtitle {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: var(--ink-2);
}

.head__period {
  display: flex;
  flex-wrap: wrap;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(18, 40, 75, 0.08);
}

.head__label {
  margin-right: 10px;
  font-size: 11px;
  color: var(--ink-3);
}

.head__value {
  font-size: 11px;
  color: var(--ink-2);
}

.head__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.head__tag {
  padding: 1px 9px;
  border-radius: 999px;
  font-size: 10px;
  color: #8a5a00;
  border: 1px solid rgba(194, 118, 10, 0.32);
  background: rgba(194, 118, 10, 0.12);
}

.panel {
  padding: 4px 16px 16px;
  border-radius: 20px;
}

.highlight {
  display: flex;
  align-items: flex-start;
  padding: 7px 0;
}

.highlight__index {
  width: 18px;
  height: 18px;
  margin-right: 9px;
  flex-shrink: 0;
  border-radius: 50%;
  font-size: 10px;
  line-height: 18px;
  text-align: center;
  color: var(--pri);
  border: 1px solid rgba(10, 108, 255, 0.36);
  background: rgba(10, 108, 255, 0.08);
}

.highlight__text {
  flex: 1;
  font-size: 11px;
  line-height: 1.7;
  color: var(--ink-2);
}

.rewards {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.reward {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid rgba(194, 118, 10, 0.2);
  background: linear-gradient(120deg, rgba(194, 118, 10, 0.1), rgba(10, 108, 255, 0.06));
  transition: transform 0.22s var(--ease-out), box-shadow 0.22s var(--ease-out);
}

@media (hover: hover) and (min-width: 900px) {
  .reward:hover {
    transform: translate3d(3px, 0, 0);
    box-shadow: 0 10px 24px rgba(194, 118, 10, 0.14);
  }
}

.banner :deep(.app-image__img),
.banner :deep(.app-image__ph) {
  transition: transform 0.5s var(--ease-out);
}

@media (hover: hover) and (min-width: 900px) {
  .banner:hover :deep(.app-image__img),
  .banner:hover :deep(.app-image__ph) {
    transform: scale(1.04);
  }
}

.reward__level {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
}

.reward__left {
  flex: 1;
  min-width: 0;
}

.reward__condition {
  display: block;
  margin-top: 3px;
  font-size: 10px;
  color: var(--ink-3);
}

.reward__right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0;
  margin-left: 10px;
}

.reward__value {
  font-size: 13px;
  font-weight: 700;
  color: var(--gold);
  white-space: nowrap;
}

.reward__stock {
  margin-top: 2px;
  font-size: 9px;
  color: var(--ink-3);
}

.paragraph {
  display: block;
  margin-top: 8px;
  font-size: 11px;
  line-height: 1.8;
  color: var(--ink-2);
}

.step {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-top: 1px solid rgba(10, 108, 255, 0.1);
}

.step__index {
  width: 20px;
  height: 20px;
  margin-right: 10px;
  border-radius: 50%;
  font-size: 10px;
  line-height: 20px;
  text-align: center;
  color: #ffffff;
  background: linear-gradient(135deg, #12b0d4, #0a6cff);
}

.step__text {
  font-size: 11px;
  color: var(--ink-2);
}

.rule {
  padding: 10px 0;
  border-top: 1px solid rgba(10, 108, 255, 0.1);
}

.rule__title {
  display: block;
  font-size: 12px;
  color: var(--ink);
}

.rule__desc {
  display: block;
  margin-top: 3px;
  font-size: 11px;
  line-height: 1.7;
  color: var(--ink-3);
}

.tip {
  display: flex;
  align-items: flex-start;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid rgba(194, 118, 10, 0.3);
  background: rgba(194, 118, 10, 0.1);
}

.tip__icon {
  width: 16px;
  height: 16px;
  margin-right: 8px;
  flex-shrink: 0;
  border-radius: 50%;
  font-size: 11px;
  line-height: 16px;
  text-align: center;
  color: #ffffff;
  background: var(--warning);
}

.tip__text {
  flex: 1;
  font-size: 11px;
  line-height: 1.7;
  color: #8a5a00;
}

.actions {
  display: flex;
  gap: 10px;
}

.actions__btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 42px;
  border-radius: 999px;
  font-size: 13px;
  color: var(--pri);
  border: 1px solid rgba(0, 150, 180, 0.32);
  background: rgba(10, 108, 255, 0.07);
}

.actions__btn--primary {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(120deg, #0a6cff, #e8008f);
  box-shadow: 0 12px 28px rgba(10, 108, 255, 0.3);
}

@media screen and (min-width: 900px) {
  .wrapper {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
  }

  .banner,
  .head,
  .tip,
  .actions {
    grid-column: 1 / -1;
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .wrapper > .banner,
  .wrapper > .head,
  .wrapper > .panel,
  .wrapper > .tip,
  .wrapper > .actions {
    animation: none;
  }

  .reward {
    transition: none;
  }

  .banner :deep(.app-image__img),
  .banner :deep(.app-image__ph) {
    transition: none;
  }
}
</style>
