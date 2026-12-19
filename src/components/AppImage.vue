<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { resolveAssetUrl } from '@/services/config'
import NavIcon from './NavIcon.vue'

/**
 * 统一图片组件
 * - 加载中显示全局加载动画（扫光 + 小老鼠跳动），加载完成后图片淡入
 * - src 为空或加载失败时，渲染占位图层（不依赖任何真实图片资源）
 * - 占位图层显示 label 文案，便于替换真实图片
 */
const props = withDefaults(
  defineProps<{
    src?: string
    label?: string
    alt?: string
    /** 宽高比，用于撑开占位高度：62 表示 62% */
    ratio?: number
    radius?: number
    /** 图片填充方式，占位图为方图时用 aspectFit 避免变形 */
    fit?: 'aspectFill' | 'aspectFit' | 'widthFix'
    /** 是否懒加载（首屏外图片延迟加载） */
    lazy?: boolean
  }>(),
  { src: '', label: '', alt: '', ratio: 62, radius: 14, fit: 'aspectFill', lazy: true }
)

const failed = ref(false)
/** 图片是否仍在加载：驱动骨架动画与淡入 */
const loading = ref(true)
const url = computed(() => resolveAssetUrl(props.src))
const isPlaceholder = computed(() => !url.value || failed.value)

/** src 变化时重新进入加载态（列表复用组件时也能正确播放动画） */
watch(url, () => {
  failed.value = false
  loading.value = true
})

function handleLoad(): void {
  loading.value = false
}

function handleError(): void {
  failed.value = true
  loading.value = false
}
</script>

<template>
  <view class="app-image" :style="{ borderRadius: radius + 'px' }">
    <view class="app-image__spacer" :style="{ paddingTop: ratio + '%' }" />
    <image
      v-if="!isPlaceholder"
      class="app-image__img"
      :class="[fit === 'aspectFit' ? 'is-contain' : 'is-cover', { 'is-ready': !loading }]"
      :src="url"
      :mode="fit"
      :alt="alt || label"
      :lazy-load="lazy"
      @load="handleLoad"
      @error="handleError"
    />
    <view v-if="isPlaceholder" class="app-image__ph">
      <view class="app-image__grid" />
      <text class="app-image__label">{{ label || alt || '占位图' }}</text>
    </view>
    <!-- 加载动画：延迟 0.1s 出现，避免已缓存图片闪一下骨架 -->
    <view v-else-if="loading" class="app-image__loading">
      <view class="app-image__shimmer" />
      <view class="app-image__loader">
        <NavIcon class="app-image__loader-icon" name="mouse" :size="15" />
      </view>
    </view>
    <slot />
  </view>
</template>

<style lang="scss" scoped>
.app-image {
  position: relative;
  width: 100%;
  overflow: hidden;
  background: #e9eef7;
}

.app-image__spacer {
  width: 100%;
}

/* H5 下 image 组件外层为 uni-image，需对内部 img 指定填充方式，避免方图被拉伸 */
/* #ifdef H5 */
.app-image__img :deep(img) {
  width: 100%;
  height: 100%;
}

.app-image__img.is-contain :deep(img) {
  object-fit: contain;
}

.app-image__img.is-cover :deep(img) {
  object-fit: cover;
}
/* #endif */

.app-image__img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transform: scale(1.02);
  transition: opacity 0.36s var(--ease-out), transform 0.52s var(--ease-out);
}

.app-image__img.is-ready {
  opacity: 1;
  transform: scale(1);
}

.app-image__ph {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(140deg, rgba(10, 108, 255, 0.12) 0%, rgba(255, 255, 255, 0.4) 52%, rgba(214, 0, 110, 0.12) 100%);
}

.app-image__grid {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: radial-gradient(rgba(93, 119, 170, 0.2) 1px, transparent 1px);
  background-size: 16px 16px;
  opacity: 0.7;
}

.app-image__label {
  position: relative;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.66);
  border: 1px solid rgba(18, 40, 75, 0.1);
  color: #4f5b6b;
  font-size: 11px;
  letter-spacing: 0.04em;
}

/* 加载中：延迟淡入，避免已缓存图片闪骨架 */
.app-image__loading {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  pointer-events: none;
  background: linear-gradient(140deg, #eef2fa 0%, #f8fafe 52%, #eef2fa 100%);
  opacity: 0;
  animation: img-loading-in 0.3s ease 0.1s forwards;
}

/* 扫光 */
.app-image__shimmer {
  position: absolute;
  top: 0;
  left: 0;
  width: 55%;
  height: 100%;
  background: linear-gradient(100deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.85) 50%, rgba(255, 255, 255, 0) 100%);
  transform: skewX(-12deg) translateX(-130%);
  animation: img-shimmer 1.5s ease-in-out infinite;
  will-change: transform;
}

/* 居中跳动的小老鼠 */
.app-image__loader {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  color: #0a6cff;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 1), 0 4px 12px rgba(23, 43, 77, 0.12);
  animation: img-loader-hop 1.15s ease-in-out infinite;
}

@keyframes img-loading-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes img-shimmer {
  from {
    transform: skewX(-12deg) translateX(-130%);
  }
  to {
    transform: skewX(-12deg) translateX(290%);
  }
}

@keyframes img-loader-hop {
  0%,
  100% {
    transform: translate3d(-2px, 0, 0) rotate(-6deg);
  }
  50% {
    transform: translate3d(2px, -3px, 0) rotate(6deg);
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .app-image__loading,
  .app-image__shimmer,
  .app-image__loader {
    animation: none;
  }

  .app-image__loading {
    opacity: 1;
  }

  .app-image__img {
    transition: opacity 0.2s linear;
    transform: none;
  }
}
</style>
