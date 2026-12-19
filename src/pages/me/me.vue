<script setup lang="ts">
import { computed } from 'vue'
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import BottomDock from '@/components/BottomDock.vue'
import AppImage from '@/components/AppImage.vue'
import NavIcon from '@/components/NavIcon.vue'
import { useSiteStore } from '@/stores/site'
import { navigate } from '@/utils/platform'

/** 我的：订单草稿 / 权益规则 / 联系客服 入口 */
const siteStore = useSiteStore()

const siteName = computed(() => siteStore.siteInfo?.name || '哈吉鼠代肝')
const slogan = computed(() => siteStore.siteInfo?.slogan || '三角洲行动 · 专业代肝')

interface MeEntry {
  title: string
  desc: string
  path: string
  /** NavIcon 图形名 */
  icon: string
}

const entries: MeEntry[] = [
  { title: '我的订单草稿', desc: '已生成的草稿可复制发送客服', path: '/pages/order/draft', icon: 'draft' },
  { title: '权益规则', desc: '保底、赔付与下单条款', path: '/pages/rights/rights', icon: 'shield' },
  { title: '联系客服', desc: '微信、抖音与工作时间', path: '/pages/service/service', icon: 'support' }
]

onLoad(() => {
  siteStore.ensureLoaded()
})

onShareAppMessage(() => ({
  title: '我的 · 哈吉鼠代肝',
  path: '/pages/me/me'
}))

function go(path: string): void {
  navigate(path)
}
</script>

<template>
  <view class="app-page">
    <AppHeader title="我的" active="/pages/me/me" />

    <view class="container page-main">
      <view class="profile glass">
        <view class="profile__avatar">
          <AppImage :src="siteStore.siteInfo?.logo.image?.src || ''" :label="siteName" :ratio="100" :radius="14" />
        </view>
        <view class="profile__info">
          <text class="profile__name">{{ siteName }}</text>
          <text class="profile__desc">{{ slogan }}</text>
        </view>
      </view>

      <view class="menu glass">
        <view
          v-for="item in entries"
          :key="item.path"
          class="menu__item"
          hover-class="press"
          :hover-stay-time="80"
          @tap="go(item.path)"
        >
          <view class="menu__icon">
            <NavIcon :name="item.icon" :size="15" />
          </view>
          <view class="menu__body">
            <text class="menu__title">{{ item.title }}</text>
            <text class="menu__desc">{{ item.desc }}</text>
          </view>
          <text class="menu__arrow">›</text>
        </view>
      </view>

      <text class="foot">哈吉鼠代肝 · 价格与档期以客服确认为准</text>
    </view>

    <AppFooter />
    <BottomDock active="/pages/me/me" />
  </view>
</template>

<style lang="scss" scoped>
.profile {
  display: flex;
  align-items: center;
  padding: 16px;
  border-radius: 20px;
}

.profile__avatar {
  width: 52px;
  flex-shrink: 0;
  margin-right: 12px;
  border-radius: 14px;
  overflow: hidden;
}

.profile__info {
  flex: 1;
  min-width: 0;
}

.profile__name {
  display: block;
  font-size: 16px;
  font-weight: 700;
  color: var(--ink);
  @include ellipsis(1);
}

.profile__desc {
  display: block;
  margin-top: 2px;
  font-size: 11px;
  color: var(--ink-3);
  @include ellipsis(1);
}

.menu {
  margin-top: 14px;
  padding: 2px 14px;
  border-radius: 20px;
}

.menu__item {
  display: flex;
  align-items: center;
  padding: 13px 0;
  border-bottom: 1px solid rgba(18, 40, 75, 0.08);
  animation: rise-in 0.4s var(--ease-out) both;
}

.menu__item:nth-child(2) {
  animation-delay: 0.06s;
}

.menu__item:nth-child(3) {
  animation-delay: 0.12s;
}

.menu__item:last-child {
  border-bottom: none;
}

.menu__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  margin-right: 11px;
  border-radius: 10px;
  color: #0a5fd0;
  background: rgba(10, 108, 255, 0.12);
  transition: transform 0.22s var(--ease-out), background 0.22s var(--ease-out);
}

.menu__body {
  flex: 1;
  min-width: 0;
}

.menu__title {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  @include ellipsis(1);
}

.menu__desc {
  display: block;
  margin-top: 2px;
  font-size: 10.5px;
  color: var(--ink-3);
  @include ellipsis(1);
}

.menu__arrow {
  flex-shrink: 0;
  margin-left: 8px;
  font-size: 16px;
  color: #8b95a4;
  transition: transform 0.22s var(--ease-out), color 0.22s var(--ease-out);
}

.profile__avatar {
  transition: transform 0.3s var(--ease-out);
}

@media (hover: hover) and (min-width: 900px) {
  .profile:hover .profile__avatar {
    transform: scale(1.06);
  }

  .menu__item:hover .menu__icon {
    transform: scale(1.1) rotate(-4deg);
    background: rgba(10, 108, 255, 0.18);
  }

  .menu__item:hover .menu__arrow {
    transform: translate3d(3px, 0, 0);
    color: var(--pri);
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .menu__item {
    animation: none;
  }
}

.foot {
  display: block;
  margin-top: 20px;
  font-size: 10px;
  color: #8b95a4;
  text-align: center;
}
</style>
