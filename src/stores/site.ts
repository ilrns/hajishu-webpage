import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type {
  AnnouncementItem,
  EntryPopupConfig,
  FooterConfig,
  GameItem,
  HeroSlide,
  HomeSectionConfig,
  NavItem,
  RightItem,
  SiteConfig,
  SiteInfo
} from '@/types'
import { configService } from '@/services/configService'
import { getErrorMessage } from '@/services/http'

/** 首页模块默认顺序：JSON 未配置时按此展示 */
const DEFAULT_HOME_SECTIONS: HomeSectionConfig[] = [
  { id: 'notice', visible: true, order: 10 },
  { id: 'hero', visible: true, order: 20 },
  { id: 'today', visible: true, order: 30 },
  { id: 'vip', visible: true, order: 40 },
  { id: 'hot', visible: true, order: 50 },
  { id: 'rights', visible: true, order: 60 },
  { id: 'activities', visible: true, order: 70 },
  { id: 'players', visible: true, order: 80 },
  { id: 'foot', visible: true, order: 90 }
]

/** 站点配置 store：全局导航 / 客服 / 页脚 / 当前游戏 */
export const useSiteStore = defineStore('site', () => {
  const config = ref<SiteConfig | null>(null)
  const rights = ref<RightItem[]>([])
  const loading = ref(false)
  const error = ref('')

  const siteInfo = computed<SiteInfo | null>(() => config.value?.site || null)
  /** 顶部公告列表：优先读取多条配置，未配置时回退到单条 announcement */
  const announcements = computed<AnnouncementItem[]>(() => {
    const list = (siteInfo.value?.announcements || []).filter((item) => item.visible !== false && !!item.text)
    if (list.length) {
      return list.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    }
    const single = siteInfo.value?.announcement
    return single ? [{ id: 'notice-default', text: single, visible: true, order: 0 }] : []
  })
  const nav = computed<NavItem[]>(() => config.value?.nav || [])
  const dock = computed<NavItem[]>(() => config.value?.dock || [])
  const vip = computed(() => config.value?.vip || null)
  /** 主视觉轮播：按 visible / order 过滤排序，未配置时回退到站点默认文案 */
  const heroSlides = computed<HeroSlide[]>(() => {
    const list = (config.value?.hero?.slides || []).filter((slide) => slide.visible !== false && !!slide.title)
    if (list.length) {
      return list.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    }
    const tags = [
      ...games.value.map((game) => game.shortName || game.name).filter(Boolean),
      '代肝 · 陪玩'
    ]
    return [
      {
        id: 'hero-default',
        tags,
        title: '稳稳的，也很能打',
        desc: siteInfo.value?.description || '',
        actions: [
          { text: '开始点单', path: '/pages/product/list', type: 'primary' },
          { text: '联系客服', path: '/pages/service/service' }
        ],
        status: '营业中 · 02:00 下班'
      }
    ]
  })
  const heroAutoplay = computed(() => config.value?.hero?.autoplay !== false)
  const heroInterval = computed(() => config.value?.hero?.interval ?? 4500)
  /** 进入页面弹窗：enabled 为 false 或缺少标题时不弹 */
  const entryPopup = computed<EntryPopupConfig | null>(() => {
    const popup = config.value?.entryPopup
    if (!popup || popup.enabled === false || !popup.title) return null
    return popup
  })
  const games = computed<GameItem[]>(() => config.value?.games || [])
  const footer = computed<FooterConfig | null>(() => config.value?.footer || null)
  const customerService = computed(() => config.value?.customerService || null)
  /** 首页可见模块（按 JSON 中 visible / order 计算），返回模块 id 数组 */
  const homeSections = computed<string[]>(() => {
    const configured = config.value?.homeSections || []
    const configMap = new Map(configured.map((item) => [item.id, item]))
    return DEFAULT_HOME_SECTIONS.map((item, index) => {
      const custom = configMap.get(item.id)
      return {
        id: item.id,
        visible: custom ? custom.visible !== false : item.visible !== false,
        order: typeof custom?.order === 'number' ? custom.order : item.order,
        index
      }
    })
      .filter((item) => item.visible)
      .sort((a, b) => (a.order === b.order ? a.index - b.index : a.order - b.order))
      .map((item) => item.id)
  })

  async function load(force = false): Promise<SiteConfig | null> {
    if (config.value && !force) return config.value
    loading.value = true
    error.value = ''
    try {
      config.value = await configService.getSiteConfig(force)
    } catch (err) {
      error.value = getErrorMessage(err, '站点配置加载失败')
    } finally {
      loading.value = false
    }
    return config.value
  }

  /** 确保站点配置已加载（已有缓存则直接复用） */
  function ensureLoaded(): Promise<SiteConfig | null> {
    return load(false)
  }

  async function loadRights(force = false): Promise<void> {
    if (rights.value.length && !force) return
    try {
      rights.value = await configService.getRights(force)
    } catch (err) {
      error.value = getErrorMessage(err, '权益规则加载失败')
    }
  }

  return {
    config,
    rights,
    loading,
    error,
    siteInfo,
    announcements,
    nav,
    dock,
    vip,
    heroSlides,
    heroAutoplay,
    heroInterval,
    entryPopup,
    games,
    footer,
    customerService,
    homeSections,
    load,
    ensureLoaded,
    loadRights
  }
})
