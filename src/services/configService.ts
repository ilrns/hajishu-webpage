/**
 * 站点配置服务：站点信息 / 导航 / 客服 / 游戏字典 / 权益
 * 配置类数据做内存缓存，减少重复请求
 */

import type {
  CustomerServiceConfig,
  FooterConfig,
  GameItem,
  NavItem,
  RightItem,
  SiteConfig,
  SiteInfo
} from '@/types'
import { getDataSource } from './dataSource'

let siteCache: SiteConfig | null = null
let rightsCache: RightItem[] | null = null

export const configService = {
  /** 站点完整配置 */
  async getSiteConfig(force = false): Promise<SiteConfig> {
    if (!siteCache || force) {
      siteCache = await getDataSource().getSiteConfig()
    }
    return siteCache
  },

  async getSiteInfo(): Promise<SiteInfo> {
    return (await configService.getSiteConfig()).site
  },

  async getNav(): Promise<NavItem[]> {
    return (await configService.getSiteConfig()).nav
  },

  async getCustomerService(): Promise<CustomerServiceConfig> {
    return (await configService.getSiteConfig()).customerService
  },

  async getFooter(): Promise<FooterConfig> {
    return (await configService.getSiteConfig()).footer
  },

  async getGames(): Promise<GameItem[]> {
    return (await configService.getSiteConfig()).games
  },

  /** 权益规则 */
  async getRights(force = false): Promise<RightItem[]> {
    if (!rightsCache || force) {
      rightsCache = await getDataSource().getRights()
    }
    return rightsCache
  },

  /** 清空缓存（切换数据源或后台更新配置后调用） */
  clearCache(): void {
    siteCache = null
    rightsCache = null
  }
}
