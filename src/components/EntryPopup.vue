<script setup lang="ts">
import { computed, ref } from 'vue'
import type { EntryPopupConfig } from '@/types'
import AppImage from './AppImage.vue'
import NavIcon from './NavIcon.vue'

/** 首屏引导弹窗：图片 / 文案 / 按钮 / 不再显示，全部由 site.json 的 entryPopup 控制 */
const props = defineProps<{
  config: EntryPopupConfig
  /** 「不再显示」是否勾选 */
  neverShow?: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'navigate', path: string): void
  (e: 'update:neverShow', value: boolean): void
}>()

const hideable = computed(() => props.config.hideable !== false)
const closable = computed(() => props.config.closable !== false)
const hasCover = computed(() => !!props.config.image?.src)
/** 正在播放收起动画：动画结束后再通知父级卸载，避免弹窗瞬间消失 */
const closing = ref(false)

function finish(after: () => void): void {
  if (closing.value) return
  closing.value = true
  // 比收起动画略长一点，保证动画完整播完再卸载
  window.setTimeout(after, 300)
}

function close(): void {
  finish(() => emit('close'))
}

/** 可关闭时才允许点击遮罩关闭，避免强制弹窗被误触关掉 */
function handleMask(): void {
  if (!closable.value) return
  close()
}

function toggleNever(): void {
  emit('update:neverShow', !props.neverShow)
}

function handlePrimary(): void {
  const path = props.config.primaryAction?.path
  finish(() => {
    emit('close')
    if (path) emit('navigate', path)
  })
}
</script>

<template>
  <view class="popup" :class="{ 'is-closing': closing }">
    <view class="popup__mask" @tap="handleMask" />

    <view class="popup__card" @tap.stop>
      <!-- 配图：可选，底部渐隐融进卡片 -->
      <view v-if="hasCover" class="popup__cover">
        <AppImage
          :src="config.image?.src || ''"
          :label="config.image?.label || config.title"
          :ratio="54"
          :radius="0"
          fit="aspectFill"
        />
      </view>

      <view class="popup__body" :class="{ 'is-cover': hasCover }">
        <text class="popup__title">{{ config.title }}</text>
        <text v-if="config.desc" class="popup__desc">{{ config.desc }}</text>

        <view v-if="config.highlights?.length" class="popup__list">
          <view v-for="item in config.highlights || []" :key="item" class="popup__list-item">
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

        <!-- 不再显示：默认不勾选，勾选后下次进入不再弹出 -->
        <view v-if="hideable" class="popup__never" hover-class="press" :hover-stay-time="80" @tap="toggleNever">
          <view class="popup__check" :class="{ 'is-on': neverShow }">
            <NavIcon v-if="neverShow" class="popup__check-icon" name="check" :size="10" />
          </view>
          <text class="popup__never-text">{{ config.hideText || '不再显示' }}</text>
        </view>
      </view>

      <view v-if="closable" class="popup__close" hover-class="press" :hover-stay-time="80" @tap="close">
        <text class="popup__close-icon">×</text>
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
  padding: 20px;
  box-sizing: border-box;
}

.popup__mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(16, 24, 40, 0.42);
  backdrop-filter: blur(8px) saturate(140%);
  -webkit-backdrop-filter: blur(8px) saturate(140%);
  animation: popup-mask-in 0.34s var(--ease-out) backwards;
}

.popup__card {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 342px;
  max-height: 88vh;
  overflow: hidden;
  box-sizing: border-box;
  border-radius: 28px;
  background: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 1), 0 30px 70px rgba(15, 23, 42, 0.3);
  animation: popup-in 0.52s var(--spring) backwards;
}

/* 配图底部渐隐，和正文融为一体 */
.popup__cover {
  position: relative;
  flex-shrink: 0;
}

.popup__cover::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 40%;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, #ffffff 92%);
  pointer-events: none;
}

.popup__body {
  position: relative;
  padding: 20px 22px 18px;
  overflow-y: auto;
}

.popup__body.is-cover {
  margin-top: -10px;
  padding-top: 0;
}

.popup__title {
  display: block;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.01em;
  line-height: 1.35;
  text-align: center;
  color: #16202e;
}

.popup__desc {
  display: block;
  margin-top: 8px;
  font-size: 12.5px;
  line-height: 1.7;
  text-align: center;
  color: #4f5b6b;
}

.popup__list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 16px;
  background: #f4f7fd;
}

.popup__list-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 12px;
  line-height: 1.7;
  color: #3c4757;
}

.popup__dot {
  width: 5px;
  height: 5px;
  margin-top: 7px;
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
  height: 44px;
  border-radius: 999px;
  font-size: 14px;
  color: #0a5fd0;
  background: #ffffff;
  border: 1px solid rgba(23, 43, 77, 0.1);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 4px 12px rgba(23, 43, 77, 0.06);
}

.popup__btn--primary {
  color: #ffffff;
  font-weight: 700;
  border-color: transparent;
  background: linear-gradient(120deg, #0a6cff, #5a5bff 60%, #e8008f);
  box-shadow: 0 10px 24px rgba(10, 108, 255, 0.32);
}

.popup__never {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 12px;
  padding: 6px 0 2px;
}

.popup__check {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  border-radius: 5px;
  border: 1.5px solid rgba(23, 43, 77, 0.22);
  background: #ffffff;
  color: #ffffff;
  transition: background 0.2s var(--ease-out), border-color 0.2s var(--ease-out);
}

.popup__check.is-on {
  border-color: #0a6cff;
  background: #0a6cff;
}

.popup__check-icon {
  color: #ffffff;
}

.popup__never-text {
  font-size: 12px;
  color: #7c8796;
}

.popup__close {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #4f5b6b;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.popup__close-icon {
  font-size: 16px;
  line-height: 1;
}

/* 内容错峰入场：卡片先弹出，文字与按钮依次浮现 */
.popup__cover {
  animation: popup-fade 0.5s var(--ease-out) backwards;
}

.popup__title {
  animation: popup-rise 0.44s var(--ease-out) 0.12s backwards;
}

.popup__desc {
  animation: popup-rise 0.44s var(--ease-out) 0.18s backwards;
}

.popup__list {
  animation: popup-rise 0.44s var(--ease-out) 0.22s backwards;
}

.popup__actions {
  animation: popup-rise 0.44s var(--ease-out) 0.26s backwards;
}

.popup__never {
  animation: popup-rise 0.44s var(--ease-out) 0.32s backwards;
}

/* 收起：整体下坠淡出，300ms 后父级卸载 */
.popup.is-closing {
  pointer-events: none;
}

.is-closing .popup__mask {
  animation: popup-mask-out 0.24s var(--ease-out) forwards;
}

.is-closing .popup__card {
  animation: popup-out 0.28s var(--ease-out) forwards;
}

.is-closing .popup__cover,
.is-closing .popup__title,
.is-closing .popup__desc,
.is-closing .popup__list,
.is-closing .popup__actions,
.is-closing .popup__never {
  animation: popup-fade-out 0.18s var(--ease-out) forwards;
}

@keyframes popup-mask-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes popup-mask-out {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}

@keyframes popup-in {
  from {
    opacity: 0;
    transform: translate3d(0, 36px, 0) scale(0.94);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes popup-out {
  from {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
  to {
    opacity: 0;
    transform: translate3d(0, 22px, 0) scale(0.95);
  }
}

@keyframes popup-fade-out {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}

@keyframes popup-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes popup-rise {
  from {
    opacity: 0;
    transform: translate3d(0, 10px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@media screen and (min-width: 900px) {
  .popup__card {
    max-width: 380px;
  }

  .popup__body {
    padding: 22px 26px 20px;
  }

  .popup__title {
    font-size: 21px;
  }
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .popup__mask {
    background: rgba(16, 24, 40, 0.58);
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .popup,
  .popup * {
    animation: none !important;
  }
}
</style>
