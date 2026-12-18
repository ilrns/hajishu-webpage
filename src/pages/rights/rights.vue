<script setup lang="ts">
import { onShow, onShareAppMessage } from '@dcloudio/uni-app'
import { ref } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import RightsView from '@/views/RightsView.vue'

/** 主 tab 宿主（多页模式） */
const viewRef = ref<InstanceType<typeof RightsView> | null>(null)

onShow(() => {
  viewRef.value?.onActivate?.()
})

onShareAppMessage(() => ({
  title: '权益规则 · 哈吉鼠代肝',
  path: '/pages/rights/rights'
}))
</script>

<template>
  <view class="app-page">
    <AppHeader :show-back="true" :show-nav="false" title="权益规则" />
    <RightsView ref="viewRef" />
  </view>
</template>
