<script setup lang="ts">
import { ref } from 'vue'
import { copyText, openExternal } from '@/utils/platform'

/** 关于作者：从版权声明旁的徽章打开 */
const emit = defineEmits<{ (e: 'close'): void }>()

/** 正在播放收起动画：播完再通知父级卸载 */
const closing = ref(false)
/** 头像加载完成后淡入 */
const avatarReady = ref(false)

function close(): void {
  if (closing.value) return
  closing.value = true
  window.setTimeout(() => emit('close'), 300)
}

function copy(value: string, tip: string): void {
  copyText(value, tip)
}
</script>

<template>
  <view class="author" :class="{ 'is-closing': closing }">
    <view class="author__mask" @tap="close" />

    <view class="author__card" @tap.stop>
      <view class="author__spark author__spark--a" />
      <view class="author__spark author__spark--b" />
      <view class="author__spark author__spark--c" />

      <view class="author__hero">
        <view class="author__halo" />
        <view class="author__avatar">
          <image
            class="author__avatar-img"
            :class="{ 'is-ready': avatarReady }"
            src="/static/author-avatar.jpg"
            mode="aspectFill"
            alt="ilrns 头像"
            @load="avatarReady = true"
          />
        </view>
      </view>

      <text class="author__name">ilrns</text>
      <text class="author__tag">网站设计与开发</text>

      <view class="author__info">
        <view class="author__row" hover-class="press" :hover-stay-time="80" @tap="copy('ilrns@outlook.com', '邮箱已复制')">
          <text class="author__label">邮箱</text>
          <text class="author__value">ilrns@outlook.com</text>
          <text class="author__copy">复制</text>
        </view>
        <view
          class="author__row"
          hover-class="press"
          :hover-stay-time="80"
          @tap="openExternal('https://github.com/ilrns')"
        >
          <text class="author__label">GitHub</text>
          <text class="author__value">github.com/ilrns</text>
          <text class="author__copy">访问</text>
        </view>
      </view>

      <text class="author__foot">网站开发由 ilrns 开发和驱动</text>

      <view class="author__btn" hover-class="press" :hover-stay-time="80" @tap="close">知道啦</view>

      <view class="author__close" hover-class="press" :hover-stay-time="80" @tap="close">
        <text class="author__close-icon">×</text>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.author {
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

.author__mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(16, 24, 40, 0.42);
  backdrop-filter: blur(8px) saturate(140%);
  -webkit-backdrop-filter: blur(8px) saturate(140%);
  animation: author-mask-in 0.34s var(--ease-out) backwards;
}

.author__card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 336px;
  max-height: 88vh;
  overflow: hidden;
  box-sizing: border-box;
  padding: 30px 22px 22px;
  border-radius: 30px;
  background: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 1), 0 30px 70px rgba(15, 23, 42, 0.3);
  animation: author-in 0.52s var(--spring) backwards;
}

/* 顶部柔和彩光，衬托头像 */
.author__card::before {
  content: '';
  position: absolute;
  top: -70px;
  left: 50%;
  width: 240px;
  height: 200px;
  margin-left: -120px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(112, 168, 255, 0.5) 0%, rgba(255, 132, 196, 0.32) 45%, rgba(255, 255, 255, 0) 72%);
  pointer-events: none;
}

.author__spark {
  position: absolute;
  z-index: 0;
  width: 10px;
  height: 10px;
  background: linear-gradient(135deg, #ffd166, #ffb0c8);
  clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
  animation: author-spark 2.8s ease-in-out infinite;
}

.author__spark--a {
  top: 16%;
  left: 16%;
}

.author__spark--b {
  top: 26%;
  right: 14%;
  width: 7px;
  height: 7px;
  animation-delay: 0.9s;
}

.author__spark--c {
  top: 46%;
  left: 9%;
  width: 6px;
  height: 6px;
  animation-delay: 1.6s;
}

.author__hero {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 头像外圈缓慢旋转的彩色光环 */
.author__halo {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 124px;
  height: 124px;
  margin: -62px 0 0 -62px;
  border-radius: 50%;
  background: conic-gradient(
    from 0deg,
    rgba(10, 108, 255, 0) 0%,
    rgba(90, 91, 255, 0.5) 26%,
    rgba(232, 0, 143, 0.48) 48%,
    rgba(10, 108, 255, 0) 72%
  );
  filter: blur(7px);
  will-change: transform;
  animation: author-halo 6s linear infinite;
}

.author__avatar {
  width: 86px;
  height: 86px;
  border-radius: 50%;
  overflow: hidden;
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.95), 0 0 0 8px rgba(255, 255, 255, 0.45),
    0 12px 26px rgba(23, 43, 77, 0.18);
  animation: author-avatar-pop 0.62s var(--spring) 0.1s backwards,
    author-avatar-float 6s cubic-bezier(0.37, 0, 0.63, 1) 1s infinite;
}

.author__avatar-img {
  display: block;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 0.32s var(--ease-out);
}

.author__avatar-img.is-ready {
  opacity: 1;
}

.author__name {
  position: relative;
  z-index: 1;
  margin-top: 16px;
  font-size: 21px;
  font-weight: 800;
  letter-spacing: 0.01em;
  color: #16202e;
  animation: author-rise 0.44s var(--spring) 0.16s backwards,
    author-float 5.2s cubic-bezier(0.37, 0, 0.63, 1) 1.2s infinite;
}

.author__tag {
  position: relative;
  z-index: 1;
  margin-top: 4px;
  font-size: 11px;
  letter-spacing: 0.06em;
  color: #7c8796;
  animation: author-rise 0.44s var(--spring) 0.24s backwards,
    author-float 5.2s cubic-bezier(0.37, 0, 0.63, 1) 1.5s infinite;
}

.author__info {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  margin-top: 18px;
  padding: 6px 12px;
  box-sizing: border-box;
  border-radius: 18px;
  background: #f5f8ff;
  border: 1px solid rgba(23, 43, 77, 0.06);
  animation: author-pop 0.52s var(--spring) 0.3s backwards,
    author-breathe 6.4s cubic-bezier(0.37, 0, 0.63, 1) 1.3s infinite;
}

.author__row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 2px;
}

.author__row + .author__row {
  border-top: 1px solid rgba(23, 43, 77, 0.06);
}

.author__label {
  width: 40px;
  flex-shrink: 0;
  font-size: 11px;
  color: #8b95a4;
}

.author__value {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  font-weight: 600;
  color: #1f2c3d;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.author__copy {
  flex-shrink: 0;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 10px;
  color: #0a5fd0;
  background: rgba(10, 108, 255, 0.1);
  border: 1px solid rgba(10, 108, 255, 0.22);
  animation: author-chip 4.8s cubic-bezier(0.37, 0, 0.63, 1) 1.6s infinite;
}

.author__row + .author__row .author__copy {
  animation-delay: 2.6s;
}

.author__foot {
  position: relative;
  z-index: 1;
  margin-top: 14px;
  font-size: 11px;
  line-height: 1.7;
  text-align: center;
  color: #7c8796;
  animation: author-rise 0.44s var(--spring) 0.38s backwards,
    author-breathe-text 5.6s cubic-bezier(0.37, 0, 0.63, 1) 1.8s infinite;
}

.author__btn {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 46px;
  margin-top: 18px;
  overflow: hidden;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
  background: linear-gradient(120deg, #0a6cff, #5a5bff 60%, #e8008f);
  box-shadow: 0 10px 24px rgba(10, 108, 255, 0.32);
  animation: author-btn-in 0.56s var(--spring) 0.44s backwards,
    author-btn-breathe 4.6s cubic-bezier(0.37, 0, 0.63, 1) 1.6s infinite;
}

/* 按钮上的周期性光泽 */
.author__btn::after {
  content: '';
  position: absolute;
  top: -60%;
  left: -50%;
  width: 38%;
  height: 220%;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0));
  transform: rotate(18deg);
  animation: author-shine 4.2s ease-in-out infinite;
}

.author__close {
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
  animation: author-close-in 0.4s var(--spring) 0.5s backwards,
    author-close-wiggle 5.6s cubic-bezier(0.37, 0, 0.63, 1) 2s infinite;
}

.author__close-icon {
  font-size: 16px;
  line-height: 1;
}

/* 收起：整体下坠淡出 */
.author.is-closing {
  pointer-events: none;
}

.is-closing .author__mask {
  animation: author-mask-out 0.24s var(--ease-out) forwards;
}

.is-closing .author__card {
  animation: author-out 0.28s var(--ease-out) forwards;
}

@keyframes author-mask-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes author-mask-out {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}

@keyframes author-in {
  from {
    opacity: 0;
    transform: translate3d(0, 36px, 0) scale(0.94);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes author-out {
  from {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
  to {
    opacity: 0;
    transform: translate3d(0, 22px, 0) scale(0.95);
  }
}

@keyframes author-avatar-pop {
  0% {
    opacity: 0;
    transform: scale(0.62) rotate(-16deg);
  }
  60% {
    opacity: 1;
    transform: scale(1.06) rotate(4deg);
  }
  100% {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
}

@keyframes author-rise {
  from {
    opacity: 0;
    transform: translate3d(0, 16px, 0) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes author-pop {
  from {
    opacity: 0;
    transform: translate3d(0, 14px, 0) scale(0.94);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes author-btn-in {
  from {
    opacity: 0;
    transform: translate3d(0, 18px, 0) scale(0.92);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes author-shine {
  0%,
  68% {
    left: -50%;
  }
  100% {
    left: 130%;
  }
}

@keyframes author-halo {
  to {
    transform: rotate(360deg);
  }
}

@keyframes author-spark {
  0%,
  100% {
    transform: translate3d(0, 0, 0) rotate(-8deg) scale(0.9);
    opacity: 0.35;
  }
  50% {
    transform: translate3d(0, -12px, 0) rotate(18deg) scale(1.25);
    opacity: 1;
  }
}

/* 所有漂浮动画的起止帧都归零，从静止态无缝衔接，避免启动瞬间跳变 */
@keyframes author-avatar-float {
  0%,
  100% {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  50% {
    transform: translate3d(0, 2.5px, 0) rotate(1deg);
  }
}

@keyframes author-float {
  0%,
  100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, -2.5px, 0);
  }
}

@keyframes author-breathe {
  0%,
  100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, 2px, 0);
  }
}

@keyframes author-breathe-text {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.86;
  }
}

@keyframes author-btn-breathe {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(0, -1.5px, 0) scale(1.012);
  }
}

@keyframes author-chip {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.045);
  }
}

@keyframes author-close-in {
  from {
    opacity: 0;
    transform: scale(0.6);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes author-close-wiggle {
  0%,
  86%,
  100% {
    transform: rotate(0deg);
  }
  91% {
    transform: rotate(6deg);
  }
  96% {
    transform: rotate(-6deg);
  }
}

/* 合成层提示：持续动效只走合成，避免重排重绘造成掉帧 */
.author__avatar,
.author__name,
.author__tag,
.author__info,
.author__btn,
.author__copy,
.author__close {
  backface-visibility: hidden;
  will-change: transform;
}

.author__foot {
  will-change: opacity;
}

@media screen and (min-width: 900px) {
  .author__card {
    max-width: 372px;
    padding: 34px 26px 24px;
  }

  .author__name {
    font-size: 23px;
  }
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .author__mask {
    background: rgba(16, 24, 40, 0.58);
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .author,
  .author *,
  .author__btn::after {
    animation: none !important;
    will-change: auto;
  }
}
</style>
