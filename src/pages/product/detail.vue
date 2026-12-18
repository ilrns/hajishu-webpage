<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app'
import AppHeader from '@/components/AppHeader.vue'
import AppImage from '@/components/AppImage.vue'
import SectionHead from '@/components/SectionHead.vue'
import StateView from '@/components/StateView.vue'
import Stepper from '@/components/Stepper.vue'
import type { OrderDraftInput, ProductSpecOption } from '@/types'
import { useProductStore } from '@/stores/product'
import { useOrderStore } from '@/stores/order'
import { formatAmount, formatDateTime, defaultBookingTime } from '@/utils/format'
import { copyText, navigate, previewImages } from '@/utils/platform'

const productStore = useProductStore()
const orderStore = useOrderStore()

const detail = computed(() => productStore.detail)
const gallery = computed(() => {
  if (!detail.value) return []
  return detail.value.gallery.length ? detail.value.gallery : [detail.value.cover]
})
const platformLabel = computed(() => {
  const map: Record<string, string> = { pc: '端游', mobile: '手游', both: '双端' }
  const platform = detail.value?.platform
  return platform ? map[platform] : ''
})
const activeIndex = ref(0)

const selectedSpecs = reactive<Record<string, string>>({})
const form = reactive({
  quantity: 1,
  bookingTime: defaultBookingTime(1),
  server: '',
  account: '',
  nickname: '',
  contact: '',
  remark: ''
})

const selectedOptions = computed<ProductSpecOption[]>(() => {
  if (!detail.value) return []
  return detail.value.specs
    .map((spec) => spec.options.find((option) => option.id === selectedSpecs[spec.id]))
    .filter((option): option is ProductSpecOption => Boolean(option))
})

const unitPrice = computed(() => {
  const base = detail.value?.price.amount || 0
  return selectedOptions.value.reduce((sum, option) => sum + (option.priceDelta || 0), base)
})

const total = computed(() => unitPrice.value * form.quantity)
const specText = computed(() => selectedOptions.value.map((option) => option.name).join(' · '))
const maxQty = computed(() => detail.value?.maxQty || 99)
const minQty = computed(() => detail.value?.minQty || 1)

onLoad((options) => {
  const id = (options && options.id) || ''
  if (!id) {
    productStore.detailError = '缺少商品参数'
    return
  }
  loadDetail(id)
})

onShareAppMessage(() => ({
  title: detail.value?.title || '服务详情',
  path: `/pages/product/detail?id=${detail.value?.id || ''}`
}))

async function loadDetail(id: string): Promise<void> {
  const data = await productStore.loadDetail(id)
  if (!data) return
  form.quantity = data.minQty || 1
  Object.keys(selectedSpecs).forEach((key) => delete selectedSpecs[key])
  data.specs.forEach((spec) => {
    const preset = (data.defaultSpecIds || []).find((optionId) =>
      spec.options.some((option) => option.id === optionId)
    )
    if (preset) selectedSpecs[spec.id] = preset
  })
}

function selectOption(specId: string, optionId: string): void {
  selectedSpecs[specId] = optionId
}

function setQuickTime(dayOffset: number, hour: number): void {
  const date = new Date()
  date.setDate(date.getDate() + dayOffset)
  date.setHours(hour, 0, 0, 0)
  form.bookingTime = formatDateTime(date)
}

function handlePreview(index: number): void {
  const urls = gallery.value.map((item) => item.src).filter(Boolean)
  if (!urls.length) {
    uni.showToast({ title: '当前为占位图，暂无可预览图片', icon: 'none' })
    return
  }
  previewImages(urls, index)
}

function copySummary(): void {  if (!detail.value) return
  const lines = [
    `【${detail.value.title}】`,
    `规格：${specText.value || '默认'}`,
    `数量：${form.quantity}`,
    `单价：¥${formatAmount(unitPrice.value)}/${detail.value.price.unit}`,
    `合计：¥${formatAmount(total.value)}`,
    `预约时间：${form.bookingTime || '未填写'}`
  ]
  copyText(lines.join('\n'), '订单摘要已复制')
}

function validate(): string {  if (!detail.value) return '商品信息未加载'
  const missing = detail.value.specs.find(
    (spec) => spec.required !== false && !selectedSpecs[spec.id]
  )
  if (missing) return `请选择${missing.name}`
  if (detail.value.bookingRequired && !form.bookingTime.trim()) return '请填写预约时间'
  if (!form.nickname.trim()) return '请填写称呼'
  if (!form.contact.trim()) return '请填写联系方式'
  if (form.quantity < minQty.value || form.quantity > maxQty.value) {
    return `购买数量需在 ${minQty.value} - ${maxQty.value} 之间`
  }
  return ''
}

async function createOrder(): Promise<void> {
  const message = validate()
  if (message) {
    uni.showToast({ title: message, icon: 'none' })
    return
  }
  if (!detail.value) return
  const input: OrderDraftInput = {
    item: {
      productId: detail.value.id,
      title: detail.value.title,
      cover: detail.value.cover.src,
      specText: specText.value,
      quantity: form.quantity,
      unitPrice: { amount: unitPrice.value, unit: detail.value.price.unit },
      amount: total.value
    },
    booking: {
      time: form.bookingTime,
      server: form.server,
      account: form.account
    },
    contact: {
      nickname: form.nickname,
      contact: form.contact
    },
    remark: form.remark
  }
  const draft = await orderStore.createDraft(input)
  if (!draft) {
    uni.showToast({ title: orderStore.error || '生成失败', icon: 'none' })
    return
  }
  navigate(`/pages/order/draft?id=${draft.id}`)
}
</script>

<template>
  <view class="app-page">
    <AppHeader :show-back="true" :show-nav="false" :title="detail?.title || '服务详情'" />

    <view class="container page-main">
      <StateView
        :loading="productStore.detailLoading"
        :error="productStore.detailError"
        empty-text="服务不存在或已下架"
        :empty="!productStore.detailLoading && !detail && !productStore.detailError"
        @retry="detail && loadDetail(detail.id)"
      />

      <view v-if="detail" class="detail">
        <view class="detail__main">
          <view class="gallery">
            <view class="gallery__main" @tap="handlePreview(activeIndex)">
              <AppImage
                :src="gallery[activeIndex]?.src || ''"
                :label="gallery[activeIndex]?.label || '商品主图'"
                :ratio="52"
                :radius="18"
              />
            </view>
            <scroll-view v-if="gallery.length > 1" class="gallery__thumbs" scroll-x :show-scrollbar="false">
              <view class="gallery__thumbs-inner">
                <view
                  v-for="(item, index) in gallery"
                  :key="index"
                  class="gallery__thumb"
                  :class="{ 'is-active': index === activeIndex }"
                  @tap="activeIndex = index"
                >
                  <AppImage :src="item.src" :label="`图 ${index + 1}`" :ratio="100" :radius="8" />
                </view>
              </view>
            </scroll-view>
          </view>

          <view class="info glass">
            <view class="info__tags">
              <text v-for="tag in detail.tags" :key="tag.id" class="info__tag" :class="`tone-${tag.tone || 'default'}`">
                {{ tag.name }}
              </text>
            </view>
            <view class="info__badges">
              <text v-if="platformLabel" class="info__badge">{{ platformLabel }}</text>
              <text v-if="detail.serviceType" class="info__badge">{{ detail.serviceType }}</text>
              <text v-if="detail.guaranteeAmount" class="info__badge info__badge--gold">
                保底 {{ detail.guaranteeAmount }}
              </text>
            </view>
            <text class="info__title">{{ detail.title }}</text>
            <text v-if="detail.subtitle" class="info__subtitle">{{ detail.subtitle }}</text>
            <view class="info__price">
              <text class="info__amount">¥{{ formatAmount(unitPrice) }}</text>
              <text class="info__unit">/{{ detail.price.unit }}</text>
              <text v-if="detail.originalPrice" class="info__origin">¥{{ formatAmount(detail.originalPrice.amount) }}</text>
              <text class="info__meta">{{ detail.sales || 0 }} 单已售 · 评分 {{ detail.rating || 5 }}</text>
            </view>
            <text class="info__intro">{{ detail.intro }}</text>
            <view class="info__highlights">
              <view v-for="(item, index) in detail.highlights" :key="index" class="info__highlight">
                <text class="info__check">✓</text>
                <text class="info__highlight-text">{{ item }}</text>
              </view>
            </view>
          </view>

          <view class="spec glass">
            <view v-for="spec in detail.specs" :key="spec.id" class="spec__group">
              <view class="spec__head">
                <text class="spec__name">{{ spec.name }}</text>
                <text v-if="spec.required !== false" class="spec__required">必选</text>
              </view>
              <view class="spec__options">
                <view
                  v-for="option in spec.options"
                  :key="option.id"
                  class="spec__option"
                  :class="{ 'is-active': selectedSpecs[spec.id] === option.id }"
                  @tap="selectOption(spec.id, option.id)"
                >
                  <text class="spec__option-name">{{ option.name }}</text>
                  <text v-if="option.priceDelta" class="spec__option-delta">
                    {{ option.priceDelta > 0 ? '+' : '' }}{{ formatAmount(option.priceDelta) }}
                  </text>
                </view>
              </view>
            </view>

            <view class="spec__group">
              <view class="spec__head">
                <text class="spec__name">购买数量</text>
                <text class="spec__hint">可选 {{ minQty }} - {{ maxQty }}</text>
              </view>
              <Stepper v-model="form.quantity" :min="minQty" :max="maxQty" />
            </view>
          </view>

          <view class="booking glass">
            <text class="booking__title">预约信息</text>

            <view class="field">
              <text class="field__label">预约时间</text>
              <input
                v-model="form.bookingTime"
                class="field__input"
                type="text"
                placeholder="如 2026-12-18 20:00"
                placeholder-class="field__placeholder"
              />
            </view>
            <view class="booking__quick">
              <view class="booking__quick-btn" @tap="setQuickTime(0, 20)">今晚 20:00</view>
              <view class="booking__quick-btn" @tap="setQuickTime(1, 20)">明晚 20:00</view>
              <view class="booking__quick-btn" @tap="setQuickTime(1, 14)">明天 14:00</view>
            </view>

            <view class="field field--half">
              <text class="field__label">服务器 / 大区</text>
              <input
                v-model="form.server"
                class="field__input"
                type="text"
                placeholder="如 星域一区"
                placeholder-class="field__placeholder"
              />
            </view>
            <view class="field field--half">
              <text class="field__label">账号备注</text>
              <input
                v-model="form.account"
                class="field__input"
                type="text"
                placeholder="如 游戏昵称（勿填密码）"
                placeholder-class="field__placeholder"
              />
            </view>

            <view class="field field--half">
              <text class="field__label">怎么称呼你</text>
              <input
                v-model="form.nickname"
                class="field__input"
                type="text"
                placeholder="必填"
                placeholder-class="field__placeholder"
              />
            </view>
            <view class="field field--half">
              <text class="field__label">联系方式</text>
              <input
                v-model="form.contact"
                class="field__input"
                type="text"
                placeholder="微信号 / QQ / 手机号"
                placeholder-class="field__placeholder"
              />
            </view>

            <view class="field">
              <text class="field__label">备注说明</text>
              <textarea
                v-model="form.remark"
                class="field__textarea"
                placeholder="指定陪玩、特殊要求等（选填）"
                placeholder-class="field__placeholder"
                :maxlength="200"
              />
            </view>
            <text class="booking__tip">温馨提示：请勿填写账号密码、支付密码或验证码。</text>
          </view>

          <view class="block glass">
            <SectionHead title="服务保障" desc="未达标按规则补单或退差价" />
            <view class="guarantee">
              <view v-for="item in detail.guarantees" :key="item.id" class="guarantee__item">
                <text class="guarantee__name">{{ item.name }}</text>
                <text class="guarantee__desc">{{ item.desc }}</text>
              </view>
            </view>
          </view>

          <view class="block glass">
            <SectionHead title="购买与售后规则" />
            <view v-for="item in detail.rules" :key="item.id" class="rule">
              <text class="rule__title">{{ item.title }}</text>
              <text class="rule__desc">{{ item.desc }}</text>
            </view>
          </view>

          <view v-if="detail.faq.length" class="block glass">
            <SectionHead title="常见问题" />
            <view v-for="item in detail.faq" :key="item.id" class="faq">
              <text class="faq__q">Q：{{ item.question }}</text>
              <text class="faq__a">A：{{ item.answer }}</text>
            </view>
          </view>
        </view>

        <view class="detail__side">
          <view class="summary glass-strong">
            <text class="summary__title">订单摘要</text>
            <view class="summary__row">
              <text class="summary__label">已选规格</text>
              <text class="summary__value">{{ specText || '未选择' }}</text>
            </view>
            <view class="summary__row">
              <text class="summary__label">单价</text>
              <text class="summary__value">¥{{ formatAmount(unitPrice) }}/{{ detail.price.unit }}</text>
            </view>
            <view class="summary__row">
              <text class="summary__label">数量</text>
              <text class="summary__value">{{ form.quantity }}</text>
            </view>
            <view class="summary__row">
              <text class="summary__label">预约时间</text>
              <text class="summary__value">{{ form.bookingTime || '未填写' }}</text>
            </view>
            <view class="divider summary__divider" />
            <view class="summary__row summary__row--total">
              <text class="summary__label">合计</text>
              <text class="summary__total">¥{{ formatAmount(total) }}</text>
            </view>
            <view
              class="summary__btn"
              :class="{ 'is-disabled': orderStore.submitting }"
              hover-class="press"
              :hover-stay-time="80"
              @tap="createOrder"
            >
              {{ orderStore.submitting ? '生成中…' : '生成订单草稿' }}
            </view>
            <view
              class="summary__btn summary__btn--ghost"
              hover-class="press"
              :hover-stay-time="80"
              @tap="navigate('/pages/service/service')"
            >
              先咨询客服
            </view>
            <view class="summary__copy" hover-class="press" :hover-stay-time="80" @tap="copySummary">
              复制订单摘要
            </view>
            <text class="summary__tip">本期不接入真实支付，草稿可复制后发送给客服确认。</text>
          </view>
        </view>
      </view>
    </view>

    <view v-if="detail" class="mobile-bar">
      <view class="mobile-bar__price">
        <text class="mobile-bar__amount">¥{{ formatAmount(total) }}</text>
        <text class="mobile-bar__label">{{ form.quantity }} 份 · {{ detail.price.unit }}</text>
      </view>
      <view class="mobile-bar__btn" hover-class="press" :hover-stay-time="80" @tap="createOrder">
        生成订单草稿
      </view>
    </view>

  </view>
</template>

<style lang="scss" scoped>
.detail {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* 主内容区各卡片之间保持统一间距（移动端为纵向堆叠） */
.detail__main {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

/* 详情加载后卡片错峰入场 */
.detail__main > .gallery,
.detail__main > .info,
.detail__main > .spec,
.detail__main > .booking,
.detail__main > .block {
  animation: rise-in 0.45s var(--ease-out) both;
}

.detail__main > .info,
.detail__main > .spec {
  animation-delay: 0.08s;
}

.detail__main > .booking,
.detail__main > .block {
  animation-delay: 0.14s;
}

.detail__side {
  animation: rise-in 0.5s var(--ease-out) 0.12s both;
}

.gallery {
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid rgba(18, 40, 75, 0.1);
}

.gallery__main {
  width: 100%;
  overflow: hidden;
}

.gallery__main :deep(.app-image__img),
.gallery__main :deep(.app-image__ph) {
  transition: transform 0.5s var(--ease-out);
}

@media (hover: hover) and (min-width: 900px) {
  .gallery__main:hover :deep(.app-image__img),
  .gallery__main:hover :deep(.app-image__ph) {
    transform: scale(1.04);
  }
}

.gallery__thumbs {
  width: 100%;
  padding: 10px;
  background: var(--glass-surface);
  box-sizing: border-box;
  white-space: nowrap;
}

.gallery__thumbs-inner {
  display: inline-flex;
  gap: 8px;
}

.gallery__thumb {
  width: 54px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(18, 40, 75, 0.1);
  opacity: 0.66;
  transition: opacity 0.22s var(--ease-out), transform 0.22s var(--ease-out),
    border-color 0.22s var(--ease-out), box-shadow 0.22s var(--ease-out);
}

.gallery__thumb.is-active {
  transform: scale(1.04);
}

.gallery__thumb.is-active {
  opacity: 1;
  border-color: rgba(0, 150, 180, 0.5);
  box-shadow: 0 0 14px rgba(10, 108, 255, 0.24);
}

.info {
  padding: 16px;
  border-radius: 20px;
}

.info__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.info__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.info__badge {
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 10px;
  line-height: 16px;
  color: #0a5fd0;
  background: rgba(10, 108, 255, 0.12);
}

.info__badge--gold {
  color: #b45309;
  background: rgba(194, 118, 10, 0.14);
}

.info__tag {
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 10px;
  color: var(--ink-2);
  border: 1px solid rgba(18, 40, 75, 0.1);
  background: rgba(255, 255, 255, 0.6);
}

.info__tag.tone-hot {
  color: #b03a1a;
  border-color: rgba(176, 58, 26, 0.4);
  background: rgba(176, 58, 26, 0.12);
}

.info__tag.tone-cyan {
  color: #0b6e8a;
  border-color: rgba(10, 108, 255, 0.32);
  background: rgba(10, 108, 255, 0.1);
}

.info__tag.tone-gold {
  color: #8a5a00;
  border-color: rgba(194, 118, 10, 0.32);
  background: rgba(194, 118, 10, 0.12);
}

.info__tag.tone-new {
  color: #6b2fbf;
  border-color: rgba(107, 47, 191, 0.4);
  background: rgba(107, 47, 191, 0.12);
}

.info__title {
  display: block;
  font-size: 19px;
  font-weight: 700;
  color: var(--ink);
}

.info__subtitle {
  display: block;
  margin-top: 5px;
  font-size: 12px;
  color: var(--ink-2);
}

.info__price {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  margin-top: 12px;
}

.info__amount {
  font-size: 26px;
  font-weight: 800;
  color: var(--gold);
}

.info__unit {
  margin-left: 2px;
  font-size: 11px;
  color: var(--ink-3);
}

.info__origin {
  margin-left: 8px;
  font-size: 11px;
  color: var(--ink-3);
  text-decoration: line-through;
}

.info__meta {
  margin-left: auto;
  font-size: 11px;
  color: var(--ink-3);
}

.info__intro {
  display: block;
  margin-top: 12px;
  font-size: 12px;
  line-height: 1.8;
  color: var(--ink-2);
}

.info__highlights {
  margin-top: 12px;
}

.info__highlight {
  display: flex;
  align-items: flex-start;
  margin-bottom: 6px;
}

.info__check {
  flex-shrink: 0;
  margin-right: 8px;
  font-size: 11px;
  color: var(--ok);
}

.info__highlight-text {
  flex: 1;
  font-size: 11px;
  line-height: 1.7;
  color: var(--ink-2);
}

.spec {
  padding: 16px;
  border-radius: 20px;
}

.spec__group {
  margin-bottom: 16px;
}

.spec__group:last-child {
  margin-bottom: 0;
}

.spec__head {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.spec__name {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
}

.spec__required {
  margin-left: 6px;
  padding: 0 6px;
  border-radius: 4px;
  font-size: 9px;
  line-height: 15px;
  color: #c0173c;
  border: 1px solid rgba(225, 29, 72, 0.4);
}

.spec__hint {
  margin-left: 8px;
  font-size: 10px;
  color: var(--ink-3);
}

.spec__options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.spec__option {
  display: inline-flex;
  align-items: center;
  min-height: 30px;
  padding: 4px 12px;
  border-radius: 10px;
  font-size: 12px;
  color: var(--ink-2);
  border: 1px solid rgba(18, 40, 75, 0.1);
  background: rgba(10, 108, 255, 0.08);
  transition: transform 0.18s var(--ease-out), border-color 0.2s var(--ease-out),
    background 0.2s var(--ease-out), color 0.2s var(--ease-out);
}

.spec__option.is-active {
  color: #1f4e85;
  border-color: rgba(10, 108, 255, 0.6);
  background: rgba(10, 108, 255, 0.12);
  box-shadow: 0 0 16px rgba(10, 108, 255, 0.18);
  animation: pop-in 0.3s var(--spring);
}

.spec__option-delta {
  margin-left: 5px;
  font-size: 10px;
  color: var(--gold);
}

.booking {
  padding: 16px;
  border-radius: 20px;
}

.booking__title {
  display: block;
  margin-bottom: 12px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
}

.field {
  margin-bottom: 12px;
}

.field__label {
  display: block;
  margin-bottom: 6px;
  font-size: 11px;
  color: var(--ink-3);
}

.field__input {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border-radius: 10px;
  font-size: 13px;
  color: var(--ink);
  border: 1px solid rgba(18, 40, 75, 0.1);
  background: rgba(255, 255, 255, 0.6);
  box-sizing: border-box;
}

.field__textarea {
  width: 100%;
  height: 80px;
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 12px;
  color: var(--ink);
  border: 1px solid rgba(18, 40, 75, 0.1);
  background: rgba(255, 255, 255, 0.6);
  box-sizing: border-box;
}

.field__placeholder {
  color: var(--ink-3);
  font-size: 12px;
}

/* 输入框内部节点透明，避免白色实底盖住浅色玻璃底 */
.field__input :deep(input),
.field__input :deep(.uni-input-wrapper),
.field__input :deep(.uni-input-input),
.field__textarea :deep(textarea),
.field__textarea :deep(.uni-textarea-wrapper),
.field__textarea :deep(.uni-textarea-textarea) {
  background: transparent;
  border: none;
  box-shadow: none;
}

.field--half {
  width: 100%;
}

.booking__quick {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: -4px 0 12px;
}

.booking__quick-btn {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 10px;
  color: var(--pri);
  border: 1px solid rgba(10, 108, 255, 0.3);
  background: rgba(10, 108, 255, 0.07);
}

.booking__tip {
  display: block;
  font-size: 10px;
  color: var(--ink-3);
}

.block {
  padding: 4px 16px 16px;
  border-radius: 20px;
}

.guarantee {
  display: flex;
  flex-wrap: wrap;
  margin: -5px;
}

.guarantee__item {
  width: calc(33.3333% - 10px);
  margin: 5px;
  padding: 10px;
  border-radius: 12px;
  border: 1px solid rgba(18, 40, 75, 0.09);
  background: rgba(255, 255, 255, 0.4);
  box-sizing: border-box;
}

.guarantee__name {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: #2b5488;
}

.guarantee__desc {
  display: block;
  margin-top: 4px;
  font-size: 10px;
  line-height: 1.6;
  color: var(--ink-3);
}

.rule {
  padding: 12px 0;
  border-top: 1px solid rgba(10, 108, 255, 0.1);
}

.rule__title {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
}

.rule__desc {
  display: block;
  margin-top: 4px;
  font-size: 11px;
  line-height: 1.7;
  color: var(--ink-3);
}

.faq {
  padding: 12px 0;
  border-top: 1px solid rgba(10, 108, 255, 0.1);
}

.faq__q {
  display: block;
  font-size: 12px;
  color: var(--ink);
}

.faq__a {
  display: block;
  margin-top: 4px;
  font-size: 11px;
  line-height: 1.7;
  color: var(--ink-3);
}

.summary {
  padding: 18px;
  border-radius: 20px;
}

.summary__title {
  display: block;
  margin-bottom: 14px;
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
}

.summary__row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 10px;
}

.summary__label {
  flex-shrink: 0;
  margin-right: 12px;
  font-size: 11px;
  color: var(--ink-3);
}

.summary__value {
  flex: 1;
  text-align: right;
  font-size: 11px;
  color: var(--ink-2);
  word-break: break-all;
}

.summary__divider {
  margin: 6px 0 12px;
}

.summary__row--total {
  align-items: baseline;
}

.summary__total {
  font-size: 22px;
  font-weight: 800;
  color: var(--gold);
}

.summary__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 42px;
  margin-top: 12px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(120deg, #0a6cff, #5a5bff 60%, #e8008f);
  box-shadow: 0 12px 28px rgba(10, 108, 255, 0.3);
}

.summary__btn.is-disabled {
  opacity: 0.6;
}

.summary__btn--ghost {
  margin-top: 8px;
  color: var(--pri);
  background: rgba(10, 108, 255, 0.07);
  border: 1px solid rgba(10, 108, 255, 0.3);
  box-shadow: none;
}

.summary__copy {
  display: block;
  margin-top: 10px;
  text-align: center;
  font-size: 11px;
  color: var(--pri);
}

.summary__tip {
  display: block;
  margin-top: 10px;
  font-size: 10px;
  line-height: 1.6;
  color: var(--ink-3);
}

.mobile-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  padding: 10px 16px calc(10px + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.82);
  border-top: 1px solid rgba(18, 40, 75, 0.1);
  backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
  animation: bar-rise 0.4s var(--ease-out) both;
}

@keyframes bar-rise {
  from {
    opacity: 0;
    transform: translate3d(0, 100%, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

.mobile-bar__price {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.mobile-bar__amount {
  font-size: 18px;
  font-weight: 800;
  color: var(--gold);
}

.mobile-bar__label {
  font-size: 10px;
  color: var(--ink-3);
}

.mobile-bar__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 26px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(120deg, #0a6cff, #e8008f);
  box-shadow: 0 10px 24px rgba(0, 150, 180, 0.32);
}

@media screen and (min-width: 900px) {
  .detail {
    flex-direction: row;
    align-items: flex-start;
  }

  .detail__main {
    flex: 1;
    min-width: 0;
  }

  .detail__side {
    width: 328px;
    flex-shrink: 0;
    position: sticky;
    top: 130px;
  }

  .gallery__swiper {
    height: 320px;
  }

  .gallery__swiper {
    height: 320px;
  }

  .field--half {
    display: inline-block;
    width: calc(50% - 6px);
    margin-right: 12px;
  }

  .field--half:nth-child(2n) {
    margin-right: 0;
  }

  .mobile-bar {
    display: none;
  }
}

@media screen and (max-width: 899px) {
  .detail__side {
    order: 2;
  }

  .app-page {
    padding-bottom: 84px;
  }
}

@media screen and (max-width: 520px) {
  .guarantee__item {
    width: calc(100% - 10px);
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .detail__main > .gallery,
  .detail__main > .info,
  .detail__main > .spec,
  .detail__main > .booking,
  .detail__main > .block,
  .detail__side,
  .mobile-bar {
    animation: none;
  }

  .spec__option.is-active {
    animation: none;
  }

  .gallery__main :deep(.app-image__img),
  .gallery__main :deep(.app-image__ph) {
    transition: none;
  }
}
</style>
