<script setup lang="ts">
import type { EntryPopupConfig } from '@/types'
import AppImage from './AppImage.vue'

/** 进入页面引导弹窗：内容与开关由 site.json 的 entryPopup 控制 */
const props = defineProps<{ config: EntryPopupConfig }>()
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'navigate', path: string): void
}>()

function close(): void {
  emit('close')
}

/** 可关闭时才允许点击遮罩关闭，避免强制弹窗被误触关掉 */
function handleMask(): void {
  if (props.config.closable === false) return
  close()
}

function handlePrimary(): void {
  const path = props.config.primaryAction?.path
  emit('close')
  if (path) emit('navigate', path)
}
</script>

<template>
  <view class="popup">
    <view class="popup__mask" @tap="handleMask" />
    <view class="popup__card" @tap.stop>
      <view v-if="config.image" class="popup__cover">
        <AppImage
          :src="config.image.src"
          :label="config.image.label || config.title"
          :ratio="54"
          :radius="0"
          fit="aspectFill"
        />
      </view>

      <view class="popup__body">
        <text class="popup__title">{{ config.title }}</text>
        <text v-if="config.desc" class="popup__desc">{{ config.desc }}</text>

        <view v-if="config.highlights?.length" class="popup__list">
          <view v-for="item in config.highlights" :key="item" class="popup__list-item">
            <text class="popup__dot" />
            <text class="popup__list-text">{{ item }}</text>
          </view>
        </view>

        <view class="popup__actions">
          <view
            v-if="config.primaryAction"
            class="popup__btn popup__btn--primary"
            hover-class="press"
            :hover-stay-time="80"
            @tap="handlePrimary"
          >
            {{ config.primaryAction.text }}
          </view>
          <view v-if="config.secondaryText" class="popup__btn" hover-class="press" :hover-stay-time="80" @tap="close">
            {{ config.secondaryText }}
          </view>
        </view>
      </view>

      <view v-if="config.closable !== false" class="popup__close" hover-class="press" :hover-stay-time="80" @tap="close">
        ×
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.popup {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
}

.popup__mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(23, 43, 77, 0.32);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  animation: popup-mask-in 0.24s var(--ease-out) both;
}

.popup__card {
  position: relative;
  width: 100%;
  max-width: 360px;
  max-height: 86vh;
  overflow: hidden;
  border-radius: 26px;
  background: linear-gradient(158deg, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0.78) 100%);
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 1), 0 24px 60px rgba(23, 43, 77, 0.26);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  animation: popup-in 0.34s var(--spring) both;
  box-sizing: border-box;
}

.popup__cover {
  position: relative;
}

.popup__body {
  padding: 18px 20px 20px;
}

.popup__title {
  display: block;
  font-size: 18px;
  font-weight: 800;
  line-height: 1.35;
  color: #16202e;
}

.popup__desc {
  display: block;
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.7;
  color: #4f5b6b;
}

.popup__list {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(10, 108, 255, 0.07);
}

.popup__list-item {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  font-size: 11.5px;
  line-height: 1.8;
  color: #3c4757;
}

.popup__dot {
  width: 5px;
  height: 5px;
  margin-top: 8px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #0a6cff;
}

.popup__list-text {
  flex: 1;
  min-width: 0;
}

.popup__actions {
  display: flex;
  gap: 10px;
  margin-top: 18px;
}

.popup__btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  border-radius: 999px;
  font-size: 13px;
  color: #0a5fd0;
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(23, 43, 77, 0.08);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 4px 12px rgba(23, 43, 77, 0.06);
}

.popup__btn--primary {
  color: #fff;
  font-weight: 700;
  border-color: transparent;
  background: linear-gradient(120deg, #0a6cff, #5a5bff 60%, #e8008f);
  box-shadow: 0 10px 24px rgba(10, 108, 255, 0.36);
}

.popup__close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 16px;
  line-height: 1;
  color: #4f5b6b;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

@keyframes popup-mask-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes popup-in {
  from {
    opacity: 0;
    transform: translate3d(0, 16px, 0) scale(0.92);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@media screen and (min-width: 900px) {
  .popup__card {
    max-width: 400px;
  }

  .popup__body {
    padding: 22px 24px 24px;
  }

  .popup__title {
    font-size: 20px;
  }
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .popup__mask {
    background: rgba(23, 43, 77, 0.5);
  }

  .popup__card {
    background: #f7f9fc;
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .popup__mask,
  .popup__card {
    animation: none;
  }
}
</style>
