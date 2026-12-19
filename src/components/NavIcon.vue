<script setup lang="ts">
import { computed } from 'vue'

/**
 * 菜单图标：线性 SVG，用 mask-image 渲染
 * - 颜色跟随父级 color，激活态自动变色，无需两套图片
 * - 不依赖符号字体，跨平台渲染一致
 */
const props = withDefaults(defineProps<{ name: string; size?: number }>(), { size: 18 })

const OPEN = 'fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'

/** 描边图标（24×24 视图盒） */
const ICONS: Record<string, string> = {
  /* 首页：屋顶 + 门 */
  home: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>`,
  /* 服务：购物袋（商品类服务/项目） */
  product: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  /* 陪玩：手柄 */
  player: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><line x1="6" y1="11" x2="10" y2="11"/><line x1="8" y1="9" x2="8" y2="13"/><line x1="15" y1="12" x2="15.01" y2="12"/><line x1="18" y1="10" x2="18.01" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg>`,
  /* 活动：礼物盒 */
  activity: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>`,
  /* 我的：人像 */
  me: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  /* 订单草稿：带文字的文档 */
  draft: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>`,
  /* 权益规则：保障盾牌 + 勾 */
  shield: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>`,
  /* 联系客服：客服耳麦 */
  support: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5a9 9 0 0 1 18 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>`,
  /* 返回：左向箭头 */
  'chevron-left': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><path d="m15 18-6-6 6-6"/></svg>`,
  /* 勾选：对勾 */
  check: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><path d="M20 6 9 17l-5-5"/></svg>`,
  /* 右向箭头：列表进入指示 */
  'chevron-right': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><path d="m9 18 6-6-6-6"/></svg>`,
  /* 纯手打：手掌 */
  hand: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><path d="M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>`,
  /* 退款：回转箭头 */
  refund: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
  /* 隐私安全：挂锁 */
  lock: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  /* 小老鼠：实心剪影（耳朵 + 身体 + 尖鼻 + 尾巴），用于轮播指示 */
  mouse: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#000"><circle cx="7.6" cy="6.8" r="3.2"/><circle cx="14.6" cy="5.9" r="3.5"/><ellipse cx="11.2" cy="15.3" rx="7.1" ry="5.2"/><circle cx="19.2" cy="14.1" r="1.6"/><path d="M18 17.4c1.9.5 2.9 2.1 2.7 4.2" fill="none" stroke="#000" stroke-width="1.7" stroke-linecap="round"/></svg>`,
  /* 兜底：圆点 */
  dot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OPEN}><circle cx="12" cy="12" r="7"/></svg>`
}

/** 菜单 id → 图形：PC 顶部导航与移动端 dock 共用一套 */
const NAME_BY_ID: Record<string, string> = {
  'nav-home': 'home',
  'dock-home': 'home',
  'nav-product': 'product',
  'dock-menu': 'product',
  'nav-player': 'player',
  'dock-players': 'player',
  'nav-activity': 'activity',
  'dock-events': 'activity',
  'nav-me': 'me',
  'dock-me': 'me'
}

const iconStyle = computed(() => {
  const svg = ICONS[NAME_BY_ID[props.name] || props.name] || ICONS.dot
  const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
  return {
    width: `${props.size}px`,
    height: `${props.size}px`,
    maskImage: url,
    WebkitMaskImage: url
  }
})
</script>

<template>
  <view class="nav-icon" :style="iconStyle" />
</template>

<style lang="scss" scoped>
.nav-icon {
  display: inline-block;
  flex-shrink: 0;
  background-color: currentColor;
  mask-repeat: no-repeat;
  -webkit-mask-repeat: no-repeat;
  mask-position: center;
  -webkit-mask-position: center;
  mask-size: contain;
  -webkit-mask-size: contain;
}
</style>
