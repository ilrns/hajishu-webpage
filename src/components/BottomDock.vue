<script setup lang="ts">
import { computed } from 'vue'
import { useSiteStore } from '@/stores/site'
import { navigateTab } from '@/utils/platform'

/**
 * 移动端底部导航
 * - 图标使用字符占位，避免引入图片资源
 * - 安全区适配，弱化网页感、贴近原生 App
 */
const props = defineProps<{ active: string }>()

const siteStore = useSiteStore()
const items = computed(() => siteStore.dock)

const icons: Record<string, string> = {
  'dock-home': '⌂',
  'dock-menu': '⛭',
  'dock-players': '♟',
  'dock-events': '✦',
  'dock-me': '◉'
}

function isActive(path: string): boolean {
  return props.active === path
}
</script>

<template>
  <view class="dock-wrap">
    <view class="dock">
      <view
        v-for="item in items"
        :key="item.id"
        class="dock__item"
        :class="{ 'is-active': isActive(item.path) }"
        hover-class="is-pressed"
        :hover-stay-time="80"
        @tap="navigateTab(item.path)"
      >
        <text class="dock__icon">{{ icons[item.id] || '•' }}</text>
        <text class="dock__text">{{ item.title }}</text>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.dock-wrap {
  position: fixed;
  left: 0;
  right: 0;
  bottom: calc(10px + env(safe-area-inset-bottom));
  z-index: 90;
  padding: 0 14px;
  pointer-events: none;
}

.dock {
  display: flex;
  width: 100%;
  padding: 8px 6px;
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 1), 0 14px 34px rgba(23, 43, 77, 0.16);
  backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  box-sizing: border-box;
  pointer-events: auto;
  animation: dock-up 0.5s var(--spring) both;
}

@keyframes dock-up {
  from {
    opacity: 0;
    transform: translate3d(0, 26px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

.dock__item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 5px 0 3px;
  border-radius: 16px;
  transition: background 0.24s var(--ease-out), color 0.24s var(--ease-out),
    transform 0.2s var(--ease-out);
}

.dock__icon {
  font-family: 'Noto Sans Symbols 2', 'Segoe UI Symbol', 'Apple Symbols', sans-serif;
  font-size: 18px;
  line-height: 1.2;
  color: #5d6878;
}

.dock__text {
  margin-top: 1px;
  font-size: 11px;
  color: #5d6878;
}

.dock__item.is-active {
  background: rgba(10, 108, 255, 0.1);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.dock__item.is-active .dock__icon,
.dock__item.is-active .dock__text {
  color: #0a5fd0;
  font-weight: 700;
}

.dock__item.is-active .dock__icon {
  animation: pop-in 0.4s var(--spring) both;
}

.is-pressed {
  transform: scale(0.94);
  opacity: 0.86;
}

@media screen and (min-width: 900px) {
  .dock-wrap {
    display: none;
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .dock {
    animation: none;
  }

  .dock__item.is-active .dock__icon {
    animation: none;
  }
}
</style>
