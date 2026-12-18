<script setup lang="ts">
import { computed, ref } from 'vue'
import { resolveAssetUrl } from '@/services/config'

/**
 * 统一图片组件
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
const url = computed(() => resolveAssetUrl(props.src))
const isPlaceholder = computed(() => !url.value || failed.value)
</script>

<template>
  <view class="app-image" :style="{ borderRadius: radius + 'px' }">
    <view class="app-image__spacer" :style="{ paddingTop: ratio + '%' }" />
    <image
      v-if="!isPlaceholder"
      class="app-image__img"
      :class="fit === 'aspectFit' ? 'is-contain' : 'is-cover'"
      :src="url"
      :mode="fit"
      :alt="alt || label"
      :lazy-load="lazy"
      @error="failed = true"
    />
    <view v-else class="app-image__ph">
      <view class="app-image__grid" />
      <text class="app-image__label">{{ label || alt || '占位图' }}</text>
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
</style>
