import { appConfig } from './config'
import type { DataSource } from './adapters/types'
import { localDataSource } from './adapters/local'
import { httpDataSource } from './adapters/http'

/** 数据源单例：默认本地 JSON，配置 VITE_DATA_SOURCE=http 后切换为后台接口 */
export function getDataSource(): DataSource {
  return appConfig.dataSource === 'http' ? httpDataSource : localDataSource
}

export { appConfig }
