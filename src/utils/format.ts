/** 通用格式化工具 */

/** 金额展示：68 => "68"，68.5 => "68.50" */
export function formatAmount(amount: number): string {
  if (!Number.isFinite(amount)) return '0'
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2)
}

/** 价格 + 单位 */
export function formatPrice(amount: number, unit?: string): string {
  return `${formatAmount(amount)}${unit ? `/${unit}` : ''}`
}

/** 销量 / 单量缩写：1286 => 1.2k */
export function formatCount(count: number): string {
  if (count >= 10000) return `${(count / 10000).toFixed(1)}w`
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`
  return String(count)
}

/** 补齐两位数 */
function pad(num: number): string {
  return num < 10 ? `0${num}` : String(num)
}

/** 格式化时间，支持 YYYY-MM-DD HH:mm 字符串或 Date */
export function formatDateTime(input: string | number | Date): string {
  const date = input instanceof Date ? input : new Date(String(input).replace(/-/g, '/'))
  if (Number.isNaN(date.getTime())) return String(input)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`
}

/** 仅日期 */
export function formatDate(input: string | number | Date): string {
  const date = input instanceof Date ? input : new Date(String(input).replace(/-/g, '/'))
  if (Number.isNaN(date.getTime())) return String(input)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** 生成默认预约时间：当前时间 + 1 小时，格式 YYYY-MM-DD HH:mm */
export function defaultBookingTime(offsetHours = 1): string {
  const date = new Date(Date.now() + offsetHours * 3600 * 1000)
  date.setMinutes(Math.ceil(date.getMinutes() / 15) * 15, 0, 0)
  return formatDateTime(date)
}

/** 活动状态展示文案 */
export function activityStatusText(status: 'upcoming' | 'ongoing' | 'ended'): string {
  return { upcoming: '即将开始', ongoing: '进行中', ended: '已结束' }[status]
}

/** 打手在线状态文案 */
export function playerStatusText(status: 'online' | 'busy' | 'offline'): string {
  return { online: '在线可约', busy: '忙碌中', offline: '休息中' }[status]
}

/** 简易订单编号 */
export function createOrderNo(): string {
  const date = new Date()
  const stamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}${pad(
    date.getHours()
  )}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  const random = Math.floor(Math.random() * 9000 + 1000)
  return `HS${stamp}${random}`
}
