/** H5 / 微信小程序 平台能力统一封装 */

import type { ContactChannel } from '@/types'

function toast(title: string, icon: 'none' | 'success' = 'none'): void {
  uni.showToast({ title, icon, duration: 1800 })
}

/** 复制文本 */
export function copyText(text: string, tip = '已复制'): Promise<boolean> {
  return new Promise((resolve) => {
    if (!text) {
      toast('暂无可复制内容')
      resolve(false)
      return
    }
    uni.setClipboardData({
      data: text,
      success: () => {
        // 部分平台自带「内容已复制」提示，这里统一用自定义提示
        uni.hideToast()
        toast(tip, 'success')
        resolve(true)
      },
      fail: () => {
        toast('复制失败')
        resolve(false)
      }
    })
  })
}

/** 图片预览：无图时提示 */
export function previewImages(urls: string[], current = 0): void {
  const list = urls.filter(Boolean)
  if (!list.length) {
    toast('暂无可预览图片')
    return
  }
  uni.previewImage({ urls: list, current: list[current] || list[0] })
}

/** 页面跳转（自动区分 tab 页与普通页面） */
export function navigate(path: string): void {
  if (!path) return
  if (path.startsWith('http')) {
    openExternal(path)
    return
  }
  uni.navigateTo({
    url: path,
    fail: () => uni.redirectTo({ url: path })
  })
}

/** 底部主导航页面（与 dock 配置保持一致） */
const TAB_PATHS = [
  '/pages/index/index',
  '/pages/product/list',
  '/pages/player/list',
  '/pages/activity/list',
  '/pages/me/me'
]

/** 判断是否为主导航页面 */
export function isTabPath(path: string): boolean {
  return TAB_PATHS.indexOf(path) > -1
}

/**
 * 切换主导航：栈内已存在则回退复用，避免重复入栈与整页重建
 * 不存在时正常打开，保证 dock 与顶部栏视觉不重新加载
 */
export function navigateTab(path: string): void {
  if (!path) return
  const pages = getCurrentPages()
  const index = pages.findIndex((page) => `/${page.route}` === path)
  if (index > -1 && index < pages.length - 1) {
    uni.navigateBack({ delta: pages.length - 1 - index })
    return
  }
  if (index === pages.length - 1) return
  uni.navigateTo({
    url: path,
    fail: () => uni.reLaunch({ url: path })
  })
}

/** 打开外部链接：小程序内走 web-view，H5 新窗口 */
export function openExternal(url: string): void {
  if (!url) return
  // #ifdef H5
  window.open(url, '_blank')
  // #endif
  // #ifndef H5
  uni.setClipboardData({
    data: url,
    success: () => toast('链接已复制，请在浏览器打开')
  })
  // #endif
}

/** 客服联系：按渠道类型执行平台能力 */
export function contactService(channel: ContactChannel): void {
  switch (channel.type) {
    case 'link':
      openExternal(channel.value)
      break
    case 'qrcode':
      if (channel.qr?.src) {
        previewImages([channel.qr.src])
      } else {
        toast('二维码为占位图，请替换真实图片')
      }
      break
    default:
      copyText(channel.value, `${channel.name}已复制，请前往添加`)
  }
}

/** 状态栏高度（自定义导航栏用） */
export function getStatusBarHeight(): number {
  try {
    const info = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
    return info.statusBarHeight || 0
  } catch {
    return 0
  }
}

/** 分享 / 转发：小程序由页面 onShareAppMessage 处理，H5 复制链接 */
export function sharePage(title: string, path?: string): void {
  // #ifdef H5
  const url = typeof location !== 'undefined' ? location.href : ''
  if (navigator.share) {
    navigator.share({ title, url }).catch(() => copyText(url, '链接已复制'))
    return
  }
  copyText(url, '链接已复制，可发送给好友')
  // #endif
  // #ifndef H5
  copyText(path || title, '页面路径已复制')
  // #endif
}
