<script setup lang="ts">
import { computed } from 'vue'
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app'
import AppHeader from '@/components/AppHeader.vue'
import AppImage from '@/components/AppImage.vue'
import SectionHead from '@/components/SectionHead.vue'
import StateView from '@/components/StateView.vue'
import type { ContactChannel } from '@/types'
import { useSiteStore } from '@/stores/site'
import { contactService, copyText, navigate } from '@/utils/platform'

const siteStore = useSiteStore()
const service = computed(() => siteStore.customerService)
/** 渠道是否展示由配置的 visible 控制，缺省展示 */
const allChannels = computed(() => (service.value?.channels || []).filter((channel) => channel.visible !== false))
/** 二维码渠道：顶部经典扫码卡片 */
const qrChannel = computed(
  () => allChannels.value.find((channel) => channel.type === 'qrcode' && !!channel.qr?.src) || null
)
/** 普通渠道列表（二维码单独展示） */
const channels = computed(() => allChannels.value.filter((channel) => channel.type !== 'qrcode'))

/** 渠道按钮文案：复制 / 打开链接 */
function actionText(type: ContactChannel['type']): string {
  return type === 'link' ? '打开' : '复制'
}

onLoad(() => {
  siteStore.ensureLoaded()
})

onShareAppMessage(() => ({
  title: '联系客服 · 哈吉鼠代肝',
  path: '/pages/service/service'
}))

function handleChannel(channel: ContactChannel): void {
  contactService(channel)
}

/** 复制客服微信号 */
function copyWechatId(): void {
  const wechatId = qrChannel.value?.value
  if (wechatId) copyText(wechatId, '微信号已复制，请前往微信添加')
}
</script>

<template>
  <view class="app-page">
    <AppHeader :show-back="true" :show-nav="false" title="联系客服" />

    <view class="container page-main">
      <StateView
        :loading="siteStore.loading"
        :empty="!siteStore.loading && !service"
        empty-text="客服信息未配置"
        compact
      />

      <view v-if="service" class="wrapper">
        <view class="hero">
          <text class="hero__title">{{ service.title }}</text>
          <text class="hero__desc">{{ service.desc }}</text>
          <view class="hero__time">
            <text class="hero__time-dot" />
            <text>{{ service.workTime }}</text>
          </view>
        </view>

        <view class="contact-layout">
          <!-- 经典扫码卡片 -->
          <view v-if="qrChannel" class="qr-card glass">
            <view class="qr-card__badge">
              <text class="qr-card__badge-dot" />
              <text>{{ qrChannel.name }}</text>
            </view>
            <text class="qr-card__title">扫码添加客服</text>
            <text class="qr-card__desc">{{ qrChannel.desc }}</text>
            <view class="qr-card__stage" @tap="handleChannel(qrChannel)">
              <view class="qr-card__frame">
                <AppImage
                  :src="qrChannel.qr?.src || ''"
                  :label="qrChannel.qr?.label || qrChannel.name"
                  :ratio="100"
                  :radius="14"
                />
              </view>
            </view>
            <view v-if="qrChannel.value" class="qr-card__id">
              <text class="qr-card__id-label">微信号</text>
              <text class="qr-card__id-value">{{ qrChannel.value }}</text>
              <view class="qr-card__copy" hover-class="is-pressed" :hover-stay-time="80" @tap.stop="copyWechatId">
                <text>复制</text>
              </view>
            </view>

            <view class="qr-card__tips">
              <text>长按识别二维码</text>
              <text class="qr-card__sep">·</text>
              <text>可保存图片</text>
            </view>
          </view>

          <view class="contact-main">
            <view class="channels">
              <view
                v-for="channel in channels"
                :key="channel.id"
                class="channel glass"
                @tap="handleChannel(channel)"
              >
                <view class="channel__main">
                  <text class="channel__name">{{ channel.name }}</text>
                  <text class="channel__desc">{{ channel.desc }}</text>
                  <text v-if="channel.workTime" class="channel__time">服务时间 {{ channel.workTime }}</text>
                </view>

                <view class="channel__action">
                  <text v-if="channel.type !== 'link'" class="channel__value">
                    {{ channel.value || '未配置' }}
                  </text>
                  <text class="channel__btn">{{ actionText(channel.type) }}</text>
                </view>
              </view>
            </view>

            <view class="notice">
              <text class="notice__icon">!</text>
              <text class="notice__text">{{ service.notice }}</text>
            </view>

            <SectionHead title="常见问题" desc="下单流程与售后说明" />
            <view class="faq glass">
              <view class="faq__item">
                <text class="faq__q">如何下单？</text>
                <text class="faq__a">在服务详情页选择规格与预约信息，生成订单草稿后复制发送给客服确认。</text>
              </view>
              <view class="faq__item">
                <text class="faq__q">可以指定陪玩吗？</text>
                <text class="faq__a">可以，在订单备注中填写陪玩昵称，客服会尽量安排。</text>
              </view>
              <view class="faq__item">
                <text class="faq__q">售后怎么处理？</text>
                <text class="faq__a">服务结束后 24 小时内联系客服，说明订单编号与问题即可。</text>
              </view>
            </view>

            <view class="links">
              <view class="links__item" @tap="navigate('/pages/rights/rights')">权益规则</view>
            </view>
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

.contact-layout {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.contact-main {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.contact-main > .channels,
.contact-main > .notice,
.contact-main > .faq,
.contact-main > .links {
  animation: rise-in 0.45s var(--ease-out) both;
}

.contact-main > .notice {
  animation-delay: 0.1s;
}

.hero {
  padding: 18px;
  border-radius: 20px;
  border: 1px solid rgba(10, 108, 255, 0.3);
  background: linear-gradient(120deg, rgba(10, 108, 255, 0.12), rgba(236, 90, 150, 0.1));
  background-size: 200% 200%;
  box-shadow: 0 18px 44px rgba(10, 108, 255, 0.12);
  animation: rise-in 0.45s var(--ease-out) both, gradient-flow 9s ease-in-out infinite;
}

.hero__title {
  display: block;
  font-size: 20px;
  font-weight: 800;
  color: var(--ink);
}

.hero__desc {
  display: block;
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.8;
  color: var(--ink-2);
}

.hero__time {
  display: flex;
  align-items: center;
  margin-top: 12px;
  font-size: 11px;
  color: #0b6e8a;
}

.hero__time-dot {
  width: 6px;
  height: 6px;
  margin-right: 7px;
  border-radius: 50%;
  background: var(--ok);
  box-shadow: 0 0 10px rgba(10, 160, 105, 0.55);
}

.channels {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.channel {
  display: flex;
  align-items: center;
  padding: 14px;
  border-radius: 16px;
  transition: transform 0.24s var(--ease-out), box-shadow 0.24s var(--ease-out),
    border-color 0.24s var(--ease-out);
}

.channel__btn {
  transition: transform 0.2s var(--ease-out), background 0.22s var(--ease-out);
}

.channel__main {
  flex: 1;
  min-width: 0;
}

.channel__name {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
}

.channel__desc {
  display: block;
  margin-top: 3px;
  font-size: 10px;
  color: var(--ink-3);
}

.channel__time {
  display: block;
  margin-top: 2px;
  font-size: 10px;
  color: var(--ink-3);
}

.channel__action {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0;
  max-width: 46%;
  margin-left: 10px;
}

.channel__value {
  font-size: 11px;
  color: var(--pri);
  @include ellipsis(1);
}

.channel__btn {
  margin-top: 5px;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 10px;
  color: #1f4e85;
  border: 1px solid rgba(10, 108, 255, 0.4);
  background: rgba(10, 108, 255, 0.1);
}

/* 顶部经典扫码卡片 */
.qr-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
  padding: 20px 22px 16px;
  border-radius: 22px;
  overflow: hidden;
  text-align: center;
  animation: rise-in 0.45s var(--ease-out) both;
}

.qr-card::before {
  content: '';
  position: absolute;
  top: -60px;
  left: 50%;
  width: 220px;
  height: 140px;
  transform: translateX(-50%);
  border-radius: 50%;
  background: radial-gradient(circle, rgba(10, 108, 255, 0.16), transparent 70%);
  pointer-events: none;
}

.qr-card__badge {
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(10, 108, 255, 0.22);
  font-size: 10px;
  color: #0a5fd0;
  background: rgba(10, 108, 255, 0.1);
}

.qr-card__badge-dot {
  width: 5px;
  height: 5px;
  margin-right: 6px;
  border-radius: 50%;
  background: var(--ok);
  box-shadow: 0 0 8px rgba(10, 160, 105, 0.6);
  animation: pulse-dot 2.4s ease-in-out infinite;
}

.qr-card__title {
  position: relative;
  margin-top: 10px;
  font-size: 17px;
  font-weight: 800;
  color: var(--ink);
}

.qr-card__desc {
  position: relative;
  margin-top: 5px;
  font-size: 11px;
  color: var(--ink-3);
}

.qr-card__stage {
  position: relative;
  margin-top: 14px;
  padding: 9px;
  border-radius: 20px;
  background: linear-gradient(135deg, rgba(10, 108, 255, 0.18), rgba(232, 0, 143, 0.14));
  transition: transform 0.3s var(--spring), box-shadow 0.3s var(--ease-out);
}

.qr-card__stage:active {
  transform: scale(0.97);
}

.qr-card__frame {
  width: 186px;
  padding: 8px;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 10px 26px rgba(23, 43, 77, 0.14);
}

.qr-card__id {
  display: flex;
  align-items: center;
  margin-top: 12px;
  padding: 4px 5px 4px 12px;
  border-radius: 999px;
  border: 1px solid rgba(10, 108, 255, 0.18);
  background: rgba(10, 108, 255, 0.06);
}

.qr-card__id-label {
  margin-right: 6px;
  font-size: 10px;
  color: var(--ink-3);
}

.qr-card__id-value {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--ink);
}

.qr-card__copy {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 24px;
  margin-left: 10px;
  padding: 0 12px;
  border-radius: 999px;
  font-size: 10px;
  color: #fff;
  background: linear-gradient(120deg, #0a6cff, #e8008f);
  box-shadow: 0 4px 10px rgba(10, 108, 255, 0.28);
}

.qr-card__tips {
  position: relative;
  display: flex;
  align-items: center;
  margin-top: 12px;
  font-size: 10px;
  color: var(--ink-3);
}

.qr-card__sep {
  margin: 0 6px;
  opacity: 0.5;
}

.notice {
  display: flex;
  align-items: flex-start;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid rgba(194, 118, 10, 0.3);
  background: rgba(194, 118, 10, 0.1);
}

.notice__icon {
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

.notice__text {
  flex: 1;
  font-size: 11px;
  line-height: 1.7;
  color: #8a5a00;
}

.faq {
  padding: 4px 16px 12px;
  border-radius: 18px;
}

.faq__item {
  padding: 10px 0;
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

.links {
  display: flex;
  gap: 10px;
}

.links__item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  border-radius: 999px;
  font-size: 12px;
  color: var(--ink-2);
  border: 1px solid rgba(18, 40, 75, 0.1);
  background: rgba(10, 108, 255, 0.08);
}

@media (hover: hover) and (min-width: 900px) {
  .channel:hover {
    transform: translate3d(0, -3px, 0);
    border-color: rgba(10, 108, 255, 0.32);
    box-shadow: 0 16px 36px rgba(10, 108, 255, 0.12);
  }

  .channel:hover .channel__btn {
    transform: translate3d(0, -1px, 0);
  }

  .qr-card__stage:hover {
    transform: translate3d(0, -2px, 0);
    box-shadow: 0 14px 30px rgba(10, 108, 255, 0.18);
  }
}

@media screen and (min-width: 900px) {
  .channels {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  }

  /* PC：扫码卡片改为横向，文字在左、二维码在右 */
  .qr-card {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'badge qr'
      'title qr'
      'desc qr'
      'id qr'
      'tips qr';
    align-items: center;
    justify-items: start;
    column-gap: 32px;
    row-gap: 6px;
    padding: 24px 28px;
    text-align: left;
  }

  .qr-card::before {
    top: -90px;
    left: 12%;
    width: 320px;
    height: 200px;
    transform: none;
  }

  .qr-card__badge {
    grid-area: badge;
  }

  .qr-card__title {
    grid-area: title;
    margin-top: 0;
  }

  .qr-card__desc {
    grid-area: desc;
    margin-top: 0;
  }

  .qr-card__id {
    grid-area: id;
    margin-top: 6px;
  }

  .qr-card__tips {
    grid-area: tips;
    margin-top: 2px;
  }

  .qr-card__stage {
    grid-area: qr;
    align-self: center;
    justify-self: end;
    margin-top: 0;
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .contact-main > .channels,
  .contact-main > .notice,
  .contact-main > .faq,
  .contact-main > .links,
  .hero {
    animation: none;
  }

  .channel,
  .channel__btn,
  .qr-card__stage {
    transition: none;
    animation: none;
  }
}
</style>
