<script setup lang="ts">
import { onShow, onShareAppMessage } from '@dcloudio/uni-app'
import { ref } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import BottomDock from '@/components/BottomDock.vue'
import ActivityListView from '@/views/ActivityListView.vue'
import { useTabPage } from '@/composables/useTabPage'

/** 主 tab 宿主（多页模式） */
const viewRef = ref<InstanceType<typeof ActivityListView> | null>(null)

onShow(() => {
  viewRef.value?.onActivate?.()
})

onShareAppMessage(() => ({
  title: '活动 · 哈吉鼠代肝',
  path: '/pages/activity/list'
}))

useTabPage(viewRef)
</script>

<template>
  <view class="app-page">
    <AppHeader title="活动" active="/pages/activity/list" />
    <ActivityListView ref="viewRef" />
    <BottomDock active="/pages/activity/list" />
  </view>
</template>
