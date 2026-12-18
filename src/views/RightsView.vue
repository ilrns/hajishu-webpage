<script setup lang="ts">
import SectionHead from '@/components/SectionHead.vue'
import StateView from '@/components/StateView.vue'
import { useSiteStore } from '@/stores/site'
import { navigate } from '@/utils/platform'

const siteStore = useSiteStore()

function onActivate(): void {
  siteStore.ensureLoaded()
  siteStore.loadRights()
}

defineExpose({ onActivate })
</script>

<template>
  <view class="tab-view">
    <view class="container page-main">
      <view class="intro">
        <text class="intro__title">服务有据可依</text>
        <text class="intro__desc">
          下单前请阅读以下规则，订单备注与客服确认内容优先于页面展示文案。
        </text>
      </view>

      <StateView
        :loading="siteStore.loading"
        :empty="!siteStore.loading && !siteStore.rights.length"
        empty-text="暂无权益规则"
        compact
      />

      <view class="list">
        <view v-for="item in siteStore.rights" :key="item.id" class="right glass">
          <view class="right__head">
            <text class="right__title">{{ item.title }}</text>
            <view class="right__tags">
              <text v-for="tag in item.tags" :key="tag.id" class="right__tag">{{ tag.name }}</text>
            </view>
          </view>
          <text class="right__desc">{{ item.desc }}</text>
          <view class="right__details">
            <view v-for="(detail, index) in item.details" :key="index" class="right__detail">
              <text class="right__dot" />
              <text class="right__detail-text">{{ detail }}</text>
            </view>
          </view>
        </view>
      </view>

      <SectionHead title="需要帮助？" desc="售后、投诉与规则咨询均可联系客服" />
      <view class="cta">
        <view class="cta__btn cta__btn--primary" @tap="navigate('/pages/service/service')">
          联系客服
        </view>
        <view class="cta__btn" @tap="navigate('/pages/product/list')">浏览服务</view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.intro {
  margin-bottom: 16px;
  padding: 16px;
  border-radius: 18px;
  border: 1px solid rgba(10, 108, 255, 0.24);
  background: linear-gradient(120deg, rgba(10, 108, 255, 0.1), rgba(10, 108, 255, 0.06));
}

.intro__title {
  display: block;
  font-size: 16px;
  font-weight: 700;
  color: var(--ink);
}

.intro__desc {
  display: block;
  margin-top: 6px;
  font-size: 11px;
  line-height: 1.8;
  color: var(--ink-2);
}

.list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.right {
  padding: 16px;
  border-radius: 18px;
  animation: rise-in 0.45s var(--ease-out) both;
  transition: transform 0.24s var(--ease-out), box-shadow 0.24s var(--ease-out),
    border-color 0.24s var(--ease-out);
}

.right:nth-child(2) {
  animation-delay: 0.06s;
}

.right:nth-child(3) {
  animation-delay: 0.12s;
}

.right:nth-child(n + 4) {
  animation-delay: 0.18s;
}

@media (hover: hover) and (min-width: 900px) {
  .right:hover {
    transform: translate3d(0, -3px, 0);
    border-color: rgba(10, 108, 255, 0.3);
    box-shadow: 0 16px 36px rgba(10, 108, 255, 0.1);
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .right {
    animation: none;
    transition: none;
  }
}

.right__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.right__title {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
  @include ellipsis(1);
}

.right__tags {
  display: flex;
  flex-shrink: 0;
  gap: 5px;
  margin-left: 8px;
}

.right__tag {
  padding: 0 8px;
  border-radius: 999px;
  font-size: 9px;
  line-height: 16px;
  color: #0b6e8a;
  border: 1px solid rgba(10, 108, 255, 0.3);
  background: rgba(10, 108, 255, 0.08);
}

.right__desc {
  display: block;
  margin-top: 8px;
  font-size: 11px;
  line-height: 1.8;
  color: var(--ink-2);
}

.right__details {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(10, 108, 255, 0.1);
}

.right__detail {
  display: flex;
  align-items: flex-start;
  margin-bottom: 6px;
}

.right__dot {
  width: 4px;
  height: 4px;
  margin: 7px 8px 0 0;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--pri);
  box-shadow: 0 0 8px rgba(10, 108, 255, 0.65);
}

.right__detail-text {
  flex: 1;
  font-size: 11px;
  line-height: 1.7;
  color: var(--ink-3);
}

.cta {
  display: flex;
  gap: 10px;
}

.cta__btn {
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

.cta__btn--primary {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(120deg, #0a6cff, #e8008f);
  box-shadow: 0 12px 28px rgba(10, 108, 255, 0.3);
}
</style>
