<script setup lang="ts">
import { onShow, onShareAppMessage } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import BottomDock from '@/components/BottomDock.vue'
import EntryPopup from '@/components/EntryPopup.vue'
import HomeView from '@/views/HomeView.vue'
import { useSiteStore } from '@/stores/site'
import { navigate } from '@/utils/platform'
import { storage } from '@/utils/storage'

/** 主 tab 宿主（多页模式）：只负责页面框架、生命周期与分享 */
const viewRef = ref<InstanceType<typeof HomeView> | null>(null)
const siteStore = useSiteStore()
const popupVisible = ref(false)
/** 本次会话已关闭过：避免关闭后切 tab 回来又弹 */
const popupDismissed = ref(false)
const popupConfig = computed(() => siteStore.entryPopup)

/** 按配置决定是否弹出引导弹窗（showOnce 时按 key 记住已弹过） */
async function maybeShowPopup(): Promise<void> {
  if (popupVisible.value || popupDismissed.value) return
  await siteStore.ensureLoaded()
  const popup = siteStore.entryPopup
  if (!popup) return
  if (popup.showOnce !== false && storage.get<boolean>(popupStorageKey(popup.key || popup.title), false)) {
    return
  }
  popupVisible.value = true
}

function popupStorageKey(id: string): string {
  return `hs:entry-popup:${id}`
}

function closePopup(): void {
  const popup = siteStore.entryPopup
  if (popup && popup.showOnce !== false) {
    storage.set(popupStorageKey(popup.key || popup.title), true)
  }
  popupDismissed.value = true
  popupVisible.value = false
}

function goPopupAction(path: string): void {
  navigate(path)
}

onShow(() => {
  viewRef.value?.onActivate?.()
  maybeShowPopup()
})

onShareAppMessage(() => ({
  title: siteStore.siteInfo?.name || '哈吉鼠代肝',
  path: '/pages/index/index'
}))
</script>

<template>
  <view class="app-page">
    <AppHeader active="/pages/index/index" />
    <HomeView ref="viewRef" />
    <AppFooter />
    <BottomDock active="/pages/index/index" />
    <EntryPopup
      v-if="popupVisible && popupConfig"
      :config="popupConfig"
      @close="closePopup"
      @navigate="goPopupAction"
    />
  </view>
</template>
