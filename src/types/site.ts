import type { ContactChannel, MediaAsset } from './common'

/** 站点标识 */
export interface LogoConfig {
  /** 文字标识（图片未提供时展示） */
  text: string
  image?: MediaAsset
}

/** 顶部公告条目 */
export interface AnnouncementItem {
  id: string
  /** 公告文案 */
  text: string
  /** 是否显示，默认 true */
  visible?: boolean
  /** 排序值，越小越靠前 */
  order?: number
}

/** 站点基础信息 */
export interface SiteInfo {
  name: string
  slogan: string
  description: string
  /** 单条顶部公告（兼容旧配置，announcements 未配置时生效） */
  announcement?: string
  /** 多条顶部公告，按 order 轮播展示 */
  announcements?: AnnouncementItem[]
  logo: LogoConfig
}

/** 导航项 */
export interface NavItem {
  id: string
  title: string
  path: string
  badge?: string
  /** true 表示外链，使用 web-view / 浏览器打开 */
  external?: boolean
}

/** 客服配置 */
export interface CustomerServiceConfig {
  title: string
  desc: string
  notice: string
  workTime: string
  channels: ContactChannel[]
}

/** 页脚 */
export interface FooterConfig {
  copyright: string
  icp?: string
  disclaimer: string
}

/** 游戏项（用于商品 / 打手筛选与展示） */
export interface GameItem {
  id: string
  name: string
  shortName: string
}

/** 预存福利档位 */
export interface VipTier {
  level: string
  /** 预存金额 */
  amount: number
  /** 赠送 / 福利说明 */
  bonus: string
}

/** 主视觉轮播按钮 */
export interface HeroAction {
  text: string
  /** 跳转路径，如 /pages/product/list */
  path: string
  /** primary：主按钮；plain：次按钮，默认 plain */
  type?: 'primary' | 'plain'
}

/** 主视觉轮播单页 */
export interface HeroSlide {
  id: string
  /** 标签文案，可配置多条 */
  tags?: string[]
  title: string
  desc?: string
  /** 背景图，可选；配置后作为卡片底图 */
  image?: MediaAsset
  /** 按钮，建议 1~2 个 */
  actions?: HeroAction[]
  /** 底部状态文案，如「营业中 · 02:00 下班」 */
  status?: string
  /** 右下角圆形图，默认取站点 Logo */
  avatar?: MediaAsset
  /** 是否显示，默认 true */
  visible?: boolean
  /** 排序值，越小越靠前 */
  order?: number
}

/** 主视觉轮播配置 */
export interface HeroConfig {
  /** 是否自动播放，默认 true */
  autoplay?: boolean
  /** 轮播间隔（毫秒），默认 4500 */
  interval?: number
  slides: HeroSlide[]
}

/** 进入页面时的引导弹窗 */
export interface EntryPopupConfig {
  /** 是否弹出：false 时完全不显示 */
  enabled: boolean
  /** 标题 */
  title: string
  /** 说明文案 */
  desc?: string
  /** 配图，可选 */
  image?: MediaAsset
  /** 要点列表，可选 */
  highlights?: string[]
  /** 主按钮，点击后跳转 */
  primaryAction?: HeroAction
  /** 次按钮文案，点击关闭弹窗 */
  secondaryText?: string
  /** 是否显示右上角关闭按钮，默认 true */
  closable?: boolean
  /** 是否显示「不再显示」复选框，默认 true */
  hideable?: boolean
  /** 「不再显示」文案，默认「不再显示」 */
  hideText?: string
  /** 弹窗版本标识：改这个值会让已勾选「不再显示」的用户重新看到弹窗 */
  key?: string
}

/** 预存福利配置 */
export interface VipConfig {
  title: string
  desc: string
  tiers: VipTier[]
}

/** 首页模块配置：控制模块是否显示与展示顺序 */
export interface HomeSectionConfig {
  /** 模块标识：notice / hero / today / vip / hot / rights / activities / players / foot */
  id: string
  /** 是否显示 */
  visible: boolean
  /** 排序值，越小越靠前 */
  order: number
}

/** 站点整体配置 */
export interface SiteConfig {
  site: SiteInfo
  nav: NavItem[]
  /** 手机端底部导航 */
  dock?: NavItem[]
  /** 预存福利 */
  vip?: VipConfig
  /** 主视觉轮播 */
  hero?: HeroConfig
  /** 进入页面时的引导弹窗 */
  entryPopup?: EntryPopupConfig
  /** 首页模块显示与排序 */
  homeSections?: HomeSectionConfig[]
  customerService: CustomerServiceConfig
  footer: FooterConfig
  games: GameItem[]
}
