import { onReachBottom } from '@dcloudio/uni-app'
import type { Ref } from 'vue'

/** 视图组件对外暴露的分页方法 */
export interface TabViewInstance {
  loadMore?: () => void
  onActivate?: () => void
}

/**
 * 主 tab 页面宿主适配层（当前为多页模式实现）
 * - 视图组件只负责渲染与交互，不依赖页面生命周期
 * - 以后切换为单页壳时，只需新增一份壳实现，视图组件与页面业务无需改动
 */
export function useTabPage(view: Ref<TabViewInstance | null>) {
  onReachBottom(() => {
    view.value?.loadMore?.()
  })
}
