<script setup lang="ts">
import { onShow, onShareAppMessage } from '@dcloudio/uni-app'
import { ref } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import BottomDock from '@/components/BottomDock.vue'
import PlayerListView from '@/views/PlayerListView.vue'
import { useTabPage } from '@/composables/useTabPage'

/** 主 tab 宿主（多页模式） */
const viewRef = ref<InstanceType<typeof PlayerListView> | null>(null)

onShow(() => {
  viewRef.value?.onActivate?.()
})

onShareAppMessage(() => ({
  title: '陪玩 · 哈吉鼠代肝',
  path: '/pages/player/list'
}))

useTabPage(viewRef)
</script>

<template>
  <view class="app-page">
    <AppHeader title="陪玩" active="/pages/player/list" />
    <PlayerListView ref="viewRef" />
    <BottomDock active="/pages/player/list" />
  </view>
</template>
