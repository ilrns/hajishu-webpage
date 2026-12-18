<script setup lang="ts">
import { onLaunch, onShow } from '@dcloudio/uni-app'
import { useSiteStore } from '@/stores/site'
import { useProductStore } from '@/stores/product'
import { usePlayerStore } from '@/stores/player'
import { useActivityStore } from '@/stores/activity'

onLaunch(() => {
  // 启动即预热各主导航数据，首次切换页面直接命中缓存，不出现加载态
  const siteStore = useSiteStore()
  siteStore.ensureLoaded()
  siteStore.loadRights()
  useProductStore().ensureList()
  usePlayerStore().ensureList()
  useActivityStore().ensureList()
})

onShow(() => {
  // 预留：回到前台时刷新配置
})
</script>

<style lang="scss">
@import '@/styles/theme.scss';
</style>
