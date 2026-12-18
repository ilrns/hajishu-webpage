<script setup lang="ts">
import { computed } from 'vue'
import { useSiteStore } from '@/stores/site'

/** 全局页脚：品牌说明 / 免责声明（居中、无底色，融入页面背景） */
const siteStore = useSiteStore()
const footer = computed(() => siteStore.footer)
const siteName = computed(() => siteStore.siteInfo?.name || '哈吉鼠代肝')
</script>

<template>
  <view v-if="footer" class="app-footer">
    <view class="app-footer__inner">
      <text class="app-footer__name">{{ siteName }}</text>
      <text class="app-footer__desc">{{ footer.disclaimer }}</text>
      <view class="app-footer__meta">
        <text>{{ footer.copyright }}</text>
        <text v-if="footer.icp" class="app-footer__icp">{{ footer.icp }}</text>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.app-footer {
  margin-top: 32px;
  padding: 0 24px 18px;
}

.app-footer__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 560px;
  margin: 0 auto;
  text-align: center;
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
  justify-content: center;
  gap: 4px 12px;
  margin-top: 14px;
  padding-top: 12px;
  font-size: 10px;
  line-height: 1.6;
  color: var(--ink-3);
  opacity: 0.8;
}

.app-footer__icp {
  color: inherit;
}

@media screen and (min-width: 900px) {
  .app-footer {
    margin-top: 40px;
    padding-bottom: 26px;
  }
}
</style>
