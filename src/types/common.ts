/** 通用字段类型定义 */

/** 媒体资源。src 为空时，前端统一渲染占位图（含 label 文案） */
export interface MediaAsset {
  /** 图片地址：相对路径（static/…）、CDN 相对路径或完整 URL */
  src: string
  /** 占位图文案，同时作为加载失败的兜底提示 */
  label?: string
  /** 无障碍描述 / 图片替代文本 */
  alt?: string
}

/** 标签 */
export interface TagItem {
  id: string
  name: string
  /** 视觉色调 */
  tone?: 'default' | 'hot' | 'new' | 'cyan' | 'gold'
}

/** 价格：金额以元为单位，unit 为计价单位 */
export interface Money {
  amount: number
  unit: string
}

/** 规则条目 */
export interface RuleItem {
  id: string
  title: string
  desc?: string
}

/** 常见问题 */
export interface FaqItem {
  id: string
  question: string
  answer: string
}

/** 分页 / 搜索 / 排序 通用查询参数 */
export interface PagedQuery {
  page?: number
  pageSize?: number
  keyword?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

/** 分页返回结构 */
export interface PagedResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

/** 客服 / 联系方式渠道 */
export interface ContactChannel {
  id: string
  name: string
  /**
   * 渠道类型：
   * copy：点击复制名称或账号
   * link：点击直接打开链接
   * qrcode：点击预览二维码
   */
  type: 'copy' | 'link' | 'qrcode'
  /** 具体值：名称 / 账号 / 链接；二维码类型可为空 */
  value: string
  desc?: string
  workTime?: string
  qr?: MediaAsset
  /** 是否展示，false 时在页面上隐藏；缺省视为展示 */
  visible?: boolean
}

/** 通用跳转行为 */
export interface ActionLink {
  type: 'page' | 'url' | 'phone' | 'none'
  /** page 类型为页面路径，url 类型为完整链接，phone 类型为电话号码 */
  target?: string
}
