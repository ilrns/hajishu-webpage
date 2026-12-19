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
/** 「不再显示」勾选态：默认不勾选，每次进入都提示 */
const popupNeverShow = ref(false)
const popupConfig = computed(() => siteStore.entryPopup)

/** 首屏稳定、启动动画淡出后再弹出，避免两段动画打架 */
const POPUP_DELAY = 720

/** 只有用户主动勾选过「不再显示」才跳过，默认每次进入都提示 */
async function maybeShowPopup(): Promise<void> {
  if (popupVisible.value || popupDismissed.value) return
  await siteStore.ensureLoaded()
  const popup = siteStore.entryPopup
  if (!popup) return
  if (popup.hideable !== false && storage.get<boolean>(popupStorageKey(popup.key || popup.title), false)) {
    return
  }
  window.setTimeout(() => {
    if (popupDismissed.value || popupVisible.value) return
    popupNeverShow.value = false
    popupVisible.value = true
  }, POPUP_DELAY)
}

function popupStorageKey(id: string): string {
  return `hs:entry-popup:${id}`
}

/** 关闭弹窗：勾选了「不再显示」才写入本地，下次进入不再弹出 */
function closePopup(): void {
  const popup = siteStore.entryPopup
  if (popup && popup.hideable !== false && popupNeverShow.value) {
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
      :never-show="popupNeverShow"
      @update:never-show="popupNeverShow = $event"
      @close="closePopup"
      @navigate="goPopupAction"
    />
  </view>
</template>
