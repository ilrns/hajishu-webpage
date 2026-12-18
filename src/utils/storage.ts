/** 本地存储统一封装（H5 与微信小程序均可用） */

export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const value = uni.getStorageSync(key)
      if (value === '' || value === null || value === undefined) return fallback
      return value as T
    } catch {
      return fallback
    }
  },
  set(key: string, value: unknown): void {
    try {
      uni.setStorageSync(key, value)
    } catch {
      // 存储失败时静默处理，避免阻断主流程
    }
  },
  remove(key: string): void {
    try {
      uni.removeStorageSync(key)
    } catch {
      // ignore
    }
  }
}

export const STORAGE_KEYS = {
  orderDrafts: 'hs:order:drafts',
  userToken: 'hs:user:token',
  userProfile: 'hs:user:profile'
}
