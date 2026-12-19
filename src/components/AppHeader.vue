<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import NavIcon from '@/components/NavIcon.vue'
import { useSiteStore } from '@/stores/site'
import { resolveAssetUrl } from '@/services/config'
import { getStatusBarHeight, isTabPath, navigate, navigateTab } from '@/utils/platform'

/**
 * 自定义顶部导航（H5 / PC / 小程序统一）
 * - 自定义导航栏需处理状态栏高度
 * - 移动端隐藏横向导航，改用底部 Dock；PC 端展开为横向导航
 */
const props = withDefaults(
  defineProps<{
    title?: string
    showBack?: boolean
    showNav?: boolean
    /** 当前激活的页面路径，用于高亮 */
    active?: string
  }>(),
  { title: '', showBack: false, showNav: true, active: '' }
)

const siteStore = useSiteStore()
const statusBarHeight = getStatusBarHeight()

const siteName = computed(() => siteStore.siteInfo?.name || '哈吉鼠代肝')
const slogan = computed(() => siteStore.siteInfo?.slogan || '三角洲行动 · 专业代肝')
const nav = computed(() => siteStore.nav)
const logoUrl = computed(() => resolveAssetUrl(siteStore.siteInfo?.logo.image?.src || ''))
/** logo 加载完成后淡入 */
const logoReady = ref(false)

function isActive(path: string): boolean {
  if (!props.active) return false
  return props.active === path
}

function goBack(): void {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
    return
  }
  uni.reLaunch({ url: '/pages/index/index' })
}

function goHome(): void {
  uni.reLaunch({ url: '/pages/index/index' })
}

function goService(): void {
  navigate('/pages/service/service')
}

function goNav(path: string): void {
  if (isTabPath(path)) {
    navigateTab(path)
    return
  }
  navigate(path)
}

// 同步页面标题（H5 会同步 document.title）：页面名 + 网站名称
const pageTitle = computed(() => {
  const siteName = siteStore.siteInfo?.name || '哈吉鼠代肝'
  return props.title ? `${props.title} - ${siteName}` : siteName
})

watch(
  pageTitle,
  (title) => {
    uni.setNavigationBarTitle({ title })
  },
  { immediate: true }
)
</script>

<template>
  <view class="app-header">
    <view class="app-header__status" :style="{ height: statusBarHeight + 'px' }" />
    <view class="app-header__bar">
      <view v-if="showBack" class="app-header__back" hover-class="is-pressed" :hover-stay-time="80" @tap="goBack">
        <NavIcon class="app-header__back-icon" name="chevron-left" :size="14" />
        <text class="app-header__back-text">返回</text>
      </view>

      <view v-else class="app-header__brand" hover-class="is-pressed" :hover-stay-time="80" @tap="goHome">
        <image
          v-if="logoUrl"
          class="app-header__logo"
          :class="{ 'is-ready': logoReady }"
          :src="logoUrl"
          mode="aspectFill"
          @load="logoReady = true"
        />
        <view v-else class="app-header__mark" />
        <view class="app-header__brand-text">
          <text class="app-header__name">{{ siteName }}</text>
          <text class="app-header__slogan">{{ slogan }}</text>
        </view>
      </view>

      <text v-if="showBack" class="app-header__title">{{ title }}</text>

      <view class="app-header__actions">
        <view v-if="showNav" class="app-header__nav">
          <view class="app-header__nav-inner">
            <view
              v-for="item in nav"
              :key="item.id"
              class="app-header__nav-item"
              :class="{ 'is-active': isActive(item.path) }"
              hover-class="is-pressed"
              :hover-stay-time="80"
              @tap="goNav(item.path)"
            >
              <NavIcon class="app-header__nav-icon" :name="item.id" :size="14" />
              <text>{{ item.title }}</text>
              <text v-if="item.badge" class="app-header__nav-badge">{{ item.badge }}</text>
            </view>
          </view>
        </view>
        <view class="app-header__cta" hover-class="is-pressed" :hover-stay-time="80" @tap="goService">
          <text class="app-header__cta-dot" />
          <text>联系客服</text>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 60;
  width: 100%;
  background: rgba(255, 255, 255, 0.72);
  border-bottom: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 1px 0 rgba(18, 40, 75, 0.06), 0 6px 18px rgba(23, 43, 77, 0.05);
  backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  animation: header-drop 0.4s var(--ease-out);
}

@keyframes header-drop {
  from {
    opacity: 0;
    transform: translate3d(0, -10px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

.app-header__bar {
  position: relative;
  display: flex;
  align-items: center;
  height: 54px;
  padding: 0 16px;
  box-sizing: border-box;
}

/* logo 加载完成后淡入，避免白块突现 */
.app-header__logo {
  opacity: 0;
  transition: opacity 0.3s var(--ease-out);
}

.app-header__logo.is-ready {
  opacity: 1;
}

.app-header__brand {
  display: flex;
  align-items: center;
  flex: 0 1 auto;
  min-width: 0;
}

.app-header__logo {
  width: 30px;
  height: 30px;
  margin-right: 9px;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(23, 43, 77, 0.14);
  transition: transform 0.28s var(--spring);
}

.app-header__mark {
  width: 30px;
  height: 30px;
  margin-right: 9px;
  border-radius: 10px;
  background: linear-gradient(135deg, #0a6cff, #5a5bff 55%, #e8008f);
}

.app-header__brand-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.app-header__name {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: var(--ink);
  @include ellipsis(1);
}

.app-header__slogan {
  font-size: 10px;
  color: var(--ink-3);
  letter-spacing: 0.06em;
  @include ellipsis(1);
}

.app-header__back {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-right: 10px;
  padding: 5px 12px 5px 7px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.55);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 2px 8px rgba(23, 43, 77, 0.08);
  transition: background 0.2s var(--ease-out), transform 0.2s var(--ease-out);
}

.app-header__back-icon {
  color: #0a5bd0;
}

.app-header__back-text {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: #0a5bd0;
}

/* 详情页标题：脱离 flex 绝对居中，左右按钮等宽不影响居中 */
.app-header__title {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  max-width: 45%;
  font-size: 16px;
  font-weight: 700;
  text-align: center;
  color: var(--ink);
  pointer-events: none;
  @include ellipsis(1);
}

.app-header__actions {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-left: auto;
  flex-shrink: 0;
}

.app-header__cta {
  display: flex;
  align-items: center;
  gap: 5px;
  height: 32px;
  padding: 0 13px;
  border-radius: 999px;
  font-size: 12px;
  color: #fff;
  background: linear-gradient(120deg, #0a6cff, #5a5bff 70%, #e8008f);
  box-shadow: 0 6px 16px rgba(10, 108, 255, 0.36);
}

.app-header__cta-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #ffffff;
  opacity: 0.9;
  animation: pulse-dot 2.4s ease-in-out infinite;
}

.app-header__nav {
  display: none;
  width: auto;
  max-width: 60vw;
  white-space: nowrap;
}

.app-header__nav-inner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0;
}

.app-header__nav-item {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--ink-2);
  font-size: 13px;
  transition: color 0.2s var(--ease-out), background 0.2s var(--ease-out);
}

.app-header__nav-item.is-active {
  color: #0a5fd0;
  font-weight: 700;
  background-color: rgba(10, 108, 255, 0.1);
  background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.52) 58%, rgba(255, 255, 255, 0.8) 100%);
  border-color: transparent;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.94), inset 0 1px 0 rgba(255, 255, 255, 1),
    inset 0 -1px 0 rgba(255, 255, 255, 0.6), 0 4px 12px rgba(10, 108, 255, 0.16);
}

.app-header__nav-icon {
  margin-right: 6px;
  opacity: 0.72;
}

.app-header__nav-item.is-active .app-header__nav-icon {
  opacity: 1;
}

.app-header__nav-badge {
  margin-left: 4px;
  padding: 0 5px;
  border-radius: 999px;
  background: rgba(214, 0, 110, 0.14);
  color: #c2006b;
  font-size: 9px;
  line-height: 14px;
}

.is-pressed {
  transform: scale(0.96);
  opacity: 0.86;
}

/* PC：导航居中、品牌与导航同行 */
@media (hover: hover) and (min-width: 900px) {
  .app-header__brand:hover .app-header__logo {
    transform: scale(1.08) rotate(-4deg);
  }

  .app-header__nav-item:hover {
    color: var(--ink);
    background: rgba(18, 40, 75, 0.09);
    border-color: rgba(18, 40, 75, 0.1);
  }

  .app-header__cta:hover {
    transform: translateY(-1px);
    box-shadow: 0 10px 22px rgba(10, 108, 255, 0.42);
  }

  .app-header__cta {
    transition: transform 0.24s var(--ease-out), box-shadow 0.24s var(--ease-out);
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .app-header {
    animation: none;
  }

  .app-header__cta-dot {
    animation: none;
  }
}

@media screen and (min-width: 900px) {
  .app-header__nav {
    display: block;
  }

  .app-header__bar {
    max-width: 1060px;
    margin: 0 auto;
    height: 62px;
  }

  .app-header__nav-inner {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    padding: 0;
  }
}
</style>
