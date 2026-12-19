<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSiteStore } from '@/stores/site'
import AuthorPopup from './AuthorPopup.vue'

/** 全局页脚：品牌说明 / 免责声明（居中、无底色，融入页面背景） */
const siteStore = useSiteStore()
const footer = computed(() => siteStore.footer)
const siteName = computed(() => siteStore.siteInfo?.name || '哈吉鼠代肝')
/** 关于作者弹窗 */
const authorVisible = ref(false)
</script>

<template>
  <view v-if="footer" class="app-footer">
    <view class="app-footer__inner">
      <view class="app-footer__main">
        <text class="app-footer__name">{{ siteName }}</text>
        <text class="app-footer__desc">{{ footer.disclaimer }}</text>
        <view class="app-footer__meta">
          <text>{{ footer.copyright }}</text>
          <text v-if="footer.icp" class="app-footer__icp">{{ footer.icp }}</text>
        </view>
      </view>

      <!-- 右侧作者入口：渐变徽章 + 文案 -->
      <view
        class="app-footer__author"
        hover-class="press"
        :hover-stay-time="80"
        @tap="authorVisible = true"
      >
        <view class="app-footer__badge">
          <image
            class="app-footer__badge-img"
            src="/static/author-avatar.jpg"
            mode="aspectFill"
            alt="ilrns 头像"
          />
        </view>
        <text class="app-footer__author-text">由ilrns驱动</text>
      </view>
    </view>

    <AuthorPopup v-if="authorVisible" @close="authorVisible = false" />
  </view>
</template>

<style lang="scss" scoped>
.app-footer {
  margin-top: 32px;
  padding: 0 24px 18px;
}

/* 左右两栏：左侧信息，右侧作者入口 */
.app-footer__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
  max-width: 1060px;
  margin: 0 auto;
  text-align: left;
}

.app-footer__main {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
}

.app-footer__name {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--ink-2);
}

.app-footer__desc {
  margin-top: 8px;
  font-size: 10.5px;
  line-height: 1.8;
  color: var(--ink-3);
}

.app-footer__meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 4px 12px;
  margin-top: 8px;
  font-size: 10px;
  line-height: 1.6;
  color: var(--ink-3);
  opacity: 0.8;
}

.app-footer__icp {
  color: inherit;
}

/* 作者入口：渐变小徽章 + 文案，嵌在版权行里 */
.app-footer__author {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
  flex-shrink: 0;
  padding: 3px 10px 3px 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.62);
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 3px 10px rgba(23, 43, 77, 0.07);
  transition: transform 0.2s var(--ease-out);
}

.app-footer__badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  overflow: hidden;
  background: #ffffff;
  box-shadow: 0 0 0 1px rgba(10, 108, 255, 0.28), 0 2px 6px rgba(90, 91, 255, 0.28);
  animation: footer-badge 3.8s ease-in-out infinite;
}

.app-footer__badge-img {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.app-footer__author-text {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--ink-2);
}

/* 窄屏换行时作者入口回到左侧 */
@media screen and (max-width: 560px) {
  .app-footer__author {
    margin-left: 0;
  }
}

@keyframes footer-badge {
  0%,
  100% {
    transform: rotate(-6deg) scale(1);
  }
  50% {
    transform: rotate(6deg) scale(1.08);
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .app-footer__badge {
    animation: none;
  }
}

@media screen and (min-width: 900px) {
  .app-footer {
    margin-top: 40px;
    padding-bottom: 26px;
  }
}
</style>
