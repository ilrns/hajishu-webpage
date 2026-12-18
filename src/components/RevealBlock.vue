<script setup lang="ts">
import { getCurrentInstance, onMounted, onUnmounted, ref } from 'vue'

/**
 * 滚动触发的入场动画容器
 * - H5 / 微信 / 支付宝 / 抖音 / 快手统一使用 uni.createIntersectionObserver
 * - 只改变 opacity 与 transform，避免触发布局与重绘
 * - 观察器不可用时直接显示，保证内容始终可见
 */
const props = withDefaults(
  defineProps<{
    /** 延迟毫秒，用于同屏元素错峰入场 */
    delay?: number
    /** 入场位移距离（px） */
    y?: number
  }>(),
  { delay: 0, y: 18 }
)

const visible = ref(false)
const instance = getCurrentInstance()
let observer: UniApp.IntersectionObserver | null = null
let timer: ReturnType<typeof setTimeout> | null = null
let fallback: ReturnType<typeof setTimeout> | null = null

function show(): void {
  visible.value = true
  if (fallback) {
    clearTimeout(fallback)
    fallback = null
  }
}

onMounted(() => {
  // 兜底：观察器异常或未触发时，超时后强制显示，避免内容永久隐藏
  fallback = setTimeout(show, 1200)
  // 延迟到布局完成后再观察，避免首屏元素未初始化
  timer = setTimeout(() => {
    const factory = (uni as unknown as {
      createIntersectionObserver?: (
        component?: unknown,
        options?: Record<string, unknown>
      ) => UniApp.IntersectionObserver
    }).createIntersectionObserver

    if (!factory) {
      show()
      return
    }

    observer = factory(instance, { thresholds: [0, 0.1] })
    observer
      .relativeToViewport({ top: -20, bottom: -20 })
      .observe('.reveal-inner', (res) => {
        if (res && res.intersectionRatio > 0) {
          show()
          observer?.disconnect()
          observer = null
        }
      })
  }, 60)
})

onUnmounted(() => {
  if (timer) clearTimeout(timer)
  if (fallback) clearTimeout(fallback)
  observer?.disconnect()
  observer = null
})
</script>

<template>
  <view
    class="reveal-inner"
    :class="{ 'is-visible': visible }"
    :style="{
      transitionDelay: `${props.delay}ms`,
      transform: visible ? 'translate3d(0,0,0)' : `translate3d(0,${props.y}px,0)`
    }"
  >
    <slot />
  </view>
</template>

<style lang="scss" scoped>
.reveal-inner {
  width: 100%;
  opacity: 0;
  transform: translate3d(0, 18px, 0);
  transition: opacity 0.5s cubic-bezier(0.22, 0.61, 0.36, 1),
    transform 0.5s cubic-bezier(0.22, 0.61, 0.36, 1);
  will-change: opacity, transform;
}

.reveal-inner.is-visible {
  opacity: 1;
  will-change: auto;
}

@media screen and (prefers-reduced-motion: reduce) {
  .reveal-inner {
    opacity: 1;
    transform: none !important;
    transition: none;
  }
}
</style>
