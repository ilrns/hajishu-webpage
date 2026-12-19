<script setup lang="ts">
import { computed } from 'vue'
import NavIcon from '@/components/NavIcon.vue'
import { useSiteStore } from '@/stores/site'
import { navigateTab } from '@/utils/platform'

/**
 * 移动端底部导航
 * - 图标由 NavIcon 统一渲染（线性 SVG，跟随 currentColor）
 * - 安全区适配，弱化网页感、贴近原生 App
 */
const props = defineProps<{ active: string }>()

const siteStore = useSiteStore()
const items = computed(() => siteStore.dock)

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
        <NavIcon class="dock__icon" :name="item.id" :size="20" />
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
  position: relative;
  z-index: 1;
  display: flex;
  width: 100%;
  padding: 7px 8px;
  border-radius: 34px;
  box-sizing: border-box;
  pointer-events: auto;
  overflow: hidden;
  background-color: transparent;
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: none;
  backdrop-filter: blur(4px) saturate(200%) brightness(1.02);
  -webkit-backdrop-filter: blur(4px) saturate(200%) brightness(1.02);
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
  position: relative;
  z-index: 1;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 6px 0 4px;
  border-radius: 22px;
  transition: background 0.24s var(--ease-out), box-shadow 0.24s var(--ease-out),
    color 0.24s var(--ease-out), transform 0.2s var(--ease-out);
}

.dock__icon {
  color: #4c5563;
}

.dock__text {
  margin-top: 3px;
  font-size: 10.5px;
  color: #4c5563;
}

/* 选中项：玻璃胶囊外框 + 内高光 */
.dock__item.is-active {
  background-color: rgba(10, 108, 255, 0.1);
  background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.52) 58%, rgba(255, 255, 255, 0.8) 100%);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.94), inset 0 1px 0 rgba(255, 255, 255, 1),
    inset 0 -1px 0 rgba(255, 255, 255, 0.6), 0 4px 12px rgba(10, 108, 255, 0.16);
}

.dock__item.is-active .dock__icon,
.dock__item.is-active .dock__text {
  color: #0a5fd0;
  font-weight: 700;
}

.dock__item.is-active .dock__icon {
  animation: dock-pop 0.42s var(--spring) both;
}

@keyframes dock-pop {
  0% {
    transform: scale(0.86);
  }

  60% {
    transform: scale(1.08);
  }

  100% {
    transform: scale(1.04);
  }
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
