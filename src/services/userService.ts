/**
 * 用户服务（预留）
 * 本期不做真实登录，仅保留接口位置与本地资料读写
 */

import type { UserProfile } from '@/types'
import { storage, STORAGE_KEYS } from '@/utils/storage'
import { appConfig } from './config'
import { ApiError, post } from './http'

export const userService = {
  /** 预留：登录，后台接入后替换实现 */
  async login(account: string, password: string): Promise<UserProfile> {
    if (appConfig.dataSource !== 'http') {
      throw new ApiError('展示版本未接入登录功能', 'UNKNOWN')
    }
    const profile = await post<UserProfile>('/user/login', { account, password })
    if (profile.token) storage.set(STORAGE_KEYS.userToken, profile.token)
    storage.set(STORAGE_KEYS.userProfile, profile)
    return profile
  },

  /** 预留：微信快捷登录 */
  async loginByWechat(): Promise<UserProfile> {
    if (appConfig.dataSource !== 'http') {
      throw new ApiError('展示版本未接入微信登录', 'UNKNOWN')
    }
    const profile = await post<UserProfile>('/user/login/wechat')
    if (profile.token) storage.set(STORAGE_KEYS.userToken, profile.token)
    storage.set(STORAGE_KEYS.userProfile, profile)
    return profile
  },

  getProfile(): UserProfile | null {
    return storage.get<UserProfile | null>(STORAGE_KEYS.userProfile, null)
  },

  isLoggedIn(): boolean {
    return Boolean(storage.get<string>(STORAGE_KEYS.userToken, ''))
  },

  logout(): void {
    storage.remove(STORAGE_KEYS.userToken)
    storage.remove(STORAGE_KEYS.userProfile)
  }
}
