<script setup lang="ts">
import { computed } from 'vue'
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app'
import AppHeader from '@/components/AppHeader.vue'
import StateView from '@/components/StateView.vue'
import SectionHead from '@/components/SectionHead.vue'
import type { OrderDraft } from '@/types'
import { useOrderStore } from '@/stores/order'
import { formatAmount, formatDateTime } from '@/utils/format'
import { navigate } from '@/utils/platform'

const orderStore = useOrderStore()
const current = computed(() => orderStore.current)
const drafts = computed(() => orderStore.drafts)

onLoad(async (options) => {
  const id = (options && options.id) || ''
  await orderStore.loadDrafts()
  selectDraft(id)
})

onShareAppMessage(() => ({
  title: '订单草稿 · 哈吉鼠代肝',
  path: '/pages/order/draft'
}))

function selectDraft(id: string): void {
  const found = orderStore.drafts.find((item) => item.id === id)
  orderStore.current = found || orderStore.drafts[0] || null
}

async function handleCopy(): Promise<void> {
  if (!current.value) return
  await orderStore.copyDraft(current.value)
}

async function handleSubmit(): Promise<void> {
  if (!current.value) return
  const success = await orderStore.submitDraft(current.value)
  uni.showToast({
    title: success ? '已标记为已发送客服' : orderStore.error || '提交失败',
    icon: 'none'
  })
}

function handleContact(): void {
  navigate('/pages/service/service')
}

function handleRemove(draft: OrderDraft): void {  uni.showModal({
    title: '删除草稿',
    content: '删除后不可恢复，确认删除？',
    success: async (res) => {
      if (!res.confirm) return
      await orderStore.removeDraft(draft.id)
      uni.showToast({ title: '已删除', icon: 'none' })
    }
  })
}
</script>

<template>
  <view class="app-page">
    <AppHeader :show-back="true" :show-nav="false" title="订单草稿" />

    <view class="container page-main">
      <StateView
        :loading="orderStore.loading"
        :empty="!orderStore.loading && !drafts.length"
        empty-text="还没有订单草稿"
        empty-desc="去服务详情页选择规格并生成草稿"
        @retry="orderStore.loadDrafts()"
      >
        <template #empty-action>
          <view class="empty-btn" @tap="navigate('/pages/product/list')">去选服务</view>
        </template>
      </StateView>

      <view v-if="current" class="draft glass-strong">
        <view class="draft__head">
          <text class="draft__title">{{ current.item.title }}</text>
          <text class="draft__status" :class="{ 'is-submitted': current.status === 'submitted' }">
            {{ current.status === 'submitted' ? '已发送客服' : '本地草稿' }}
          </text>
        </view>
        <text class="draft__no">草稿编号 {{ current.id }}</text>

        <view class="draft__rows">
          <view class="draft__row">
            <text class="draft__label">规格</text>
            <text class="draft__value">{{ current.item.specText || '默认' }}</text>
          </view>
          <view class="draft__row">
            <text class="draft__label">数量</text>
            <text class="draft__value">{{ current.item.quantity }}</text>
          </view>
          <view class="draft__row">
            <text class="draft__label">单价</text>
            <text class="draft__value">
              ¥{{ formatAmount(current.item.unitPrice.amount) }}/{{ current.item.unitPrice.unit }}
            </text>
          </view>
          <view class="draft__row">
            <text class="draft__label">合计</text>
            <text class="draft__total">¥{{ formatAmount(current.item.amount) }}</text>
          </view>
          <view class="draft__row">
            <text class="draft__label">预约</text>
            <text class="draft__value">{{ current.booking?.time || '未填写' }}</text>
          </view>
          <view class="draft__row">
            <text class="draft__label">联系方式</text>
            <text class="draft__value">{{ current.contact.nickname }} · {{ current.contact.contact }}</text>
          </view>
        </view>

        <view class="preview">
          <text class="preview__title">订单文本预览</text>
          <text class="preview__text">{{ current.text }}</text>
        </view>

        <view class="actions">
          <view class="actions__btn actions__btn--primary" @tap="handleCopy">复制订单信息</view>
          <view class="actions__btn" @tap="handleContact">发送给客服</view>
        </view>
        <view class="actions actions--secondary">
          <view class="actions__btn actions__btn--ghost" @tap="handleSubmit">
            {{ current.status === 'submitted' ? '再次标记已发送' : '标记为已发送' }}
          </view>
          <view class="actions__btn actions__btn--danger" @tap="handleRemove(current)">删除草稿</view>
        </view>

        <text class="draft__tip">
          说明：草稿仅保存在本机，不会上传服务器；本期不接入真实支付与订单入库。
        </text>
      </view>

      <SectionHead
        v-if="drafts.length > 1"
        title="历史草稿"
        desc="点击切换查看，最多保留 30 条"
      />
      <view v-if="drafts.length > 1" class="history">
        <view
          v-for="draft in drafts"
          :key="draft.id"
          class="history__item"
          :class="{ 'is-active': current && current.id === draft.id }"
          @tap="selectDraft(draft.id)"
        >
          <view class="history__main">
            <text class="history__title">{{ draft.item.title }}</text>
            <text class="history__meta">
              {{ formatDateTime(draft.createdAt) }} · ¥{{ formatAmount(draft.item.amount) }}
            </text>
          </view>
          <text class="history__status">{{ draft.status === 'submitted' ? '已发送' : '草稿' }}</text>
        </view>
      </view>

      <view v-if="current" class="new-btn" @tap="navigate('/pages/product/list')">继续选购</view>
    </view>

  </view>
</template>

<style lang="scss" scoped>
.empty-btn {
  display: inline-flex;
  align-items: center;
  height: 36px;
  margin-top: 14px;
  padding: 0 20px;
  border-radius: 999px;
  font-size: 12px;
  color: #fff;
  background: linear-gradient(120deg, #0a6cff, #e8008f);
}

.draft {
  padding: 18px;
  border-radius: 20px;
  animation: rise-in 0.45s var(--ease-out) both;
}

.draft__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.draft__title {
  flex: 1;
  margin-right: 10px;
  font-size: 16px;
  font-weight: 700;
  color: var(--ink);
}

.draft__status {
  flex-shrink: 0;
  padding: 0 9px;
  border-radius: 999px;
  font-size: 9px;
  line-height: 18px;
  color: #2b5488;
  border: 1px solid rgba(10, 108, 255, 0.42);
  background: rgba(10, 108, 255, 0.1);
}

.draft__status.is-submitted {
  color: #0a7d52;
  border-color: rgba(10, 160, 105, 0.42);
  background: rgba(10, 160, 105, 0.12);
}

.draft__no {
  display: block;
  margin-top: 6px;
  font-size: 10px;
  color: var(--ink-3);
}

.draft__rows {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(18, 40, 75, 0.08);
}

.draft__row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 8px;
}

.draft__label {
  flex-shrink: 0;
  margin-right: 12px;
  font-size: 11px;
  color: var(--ink-3);
}

.draft__value {
  flex: 1;
  text-align: right;
  font-size: 11px;
  color: var(--ink-2);
  word-break: break-all;
}

.draft__total {
  font-size: 16px;
  font-weight: 800;
  color: var(--gold);
}

.preview {
  margin: 14px 0;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.62);
  background: var(--glass-surface);
}

.preview__title {
  display: block;
  margin-bottom: 8px;
  font-size: 11px;
  color: var(--ink-3);
}

.preview__text {
  display: block;
  font-size: 11px;
  line-height: 1.9;
  color: var(--ink-2);
  white-space: pre-wrap;
  word-break: break-all;
}

.actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.actions--secondary {
  margin-top: 8px;
}

.actions__btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  border-radius: 999px;
  font-size: 12px;
  color: var(--pri);
  border: 1px solid rgba(10, 108, 255, 0.3);
  background: rgba(10, 108, 255, 0.07);
}

.actions__btn--primary {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(120deg, #0a6cff, #5a5bff 60%, #e8008f);
  box-shadow: 0 10px 24px rgba(10, 108, 255, 0.24);
}

.actions__btn--ghost {
  color: #2b5488;
  border-color: rgba(10, 108, 255, 0.4);
  background: rgba(10, 108, 255, 0.08);
}

.actions__btn--danger {
  color: #c0173c;
  border-color: rgba(225, 29, 72, 0.4);
  background: rgba(225, 29, 72, 0.1);
}

.draft__tip {
  display: block;
  margin-top: 12px;
  font-size: 10px;
  line-height: 1.7;
  color: var(--ink-3);
}

.history {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.history__item {
  display: flex;
  align-items: center;
  padding: 12px 14px;
  border-radius: 14px;
  border: 1px solid rgba(18, 40, 75, 0.09);
  background: var(--glass-surface);
  transition: transform 0.22s var(--ease-out), border-color 0.22s var(--ease-out),
    box-shadow 0.22s var(--ease-out);
}

@media (hover: hover) and (min-width: 900px) {
  .history__item:hover {
    transform: translate3d(0, -2px, 0);
    border-color: rgba(10, 108, 255, 0.3);
    box-shadow: 0 10px 24px rgba(10, 108, 255, 0.1);
  }
}

.history__item.is-active {
  border-color: rgba(0, 150, 180, 0.45);
  background: rgba(10, 108, 255, 0.08);
}

.history__main {
  flex: 1;
  min-width: 0;
}

.history__title {
  display: block;
  font-size: 12px;
  color: var(--ink);
  @include ellipsis(1);
}

.history__meta {
  display: block;
  margin-top: 3px;
  font-size: 10px;
  color: var(--ink-3);
}

.history__status {
  margin-left: 10px;
  font-size: 10px;
  color: var(--ink-3);
}

.new-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 42px;
  margin-top: 18px;
  border-radius: 999px;
  font-size: 13px;
  color: var(--ink-2);
  border: 1px solid rgba(18, 40, 75, 0.1);
  background: rgba(10, 108, 255, 0.08);
}
</style>
