<script setup lang="ts">
import { onLoad, onShow, onShareAppMessage } from '@dcloudio/uni-app'
import { ref } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import BottomDock from '@/components/BottomDock.vue'
import MenuView from '@/views/MenuView.vue'
import { useTabPage } from '@/composables/useTabPage'

/** 主 tab 宿主（多页模式） */
const viewRef = ref<InstanceType<typeof MenuView> | null>(null)

onLoad(() => {
  viewRef.value?.onActivate?.()
})

onShow(() => {
  viewRef.value?.onActivate?.()
})

onShareAppMessage(() => ({
  title: '服务 · 哈吉鼠代肝',
  path: '/pages/product/list'
}))

useTabPage(viewRef)
</script>

<template>
  <view class="app-page">
    <AppHeader title="服务" active="/pages/product/list" />
    <MenuView ref="viewRef" />
    <BottomDock active="/pages/product/list" />
  </view>
</template>
