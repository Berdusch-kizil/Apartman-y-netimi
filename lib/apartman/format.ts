export const RETENTION_DAYS = 30
export const RETENTION_MS = RETENTION_DAYS * 24 * 60 * 60 * 1000

const timeFmt = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" })
const dayFmt = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" })
const fullDayFmt = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" })

export function formatTime(ts: number) {
  return timeFmt.format(ts)
}

export function formatWhen(ts: number, now = Date.now()) {
  const diff = now - ts
  const min = Math.round(diff / 60000)
  if (min < 1) return "Az önce"
  if (min < 60) return `${min} dk önce`
  const sameDay = new Date(ts).toDateString() === new Date(now).toDateString()
  if (sameDay) return `Bugün ${formatTime(ts)}`
  const yesterday = new Date(now - 86400000).toDateString() === new Date(ts).toDateString()
  if (yesterday) return `Dün ${formatTime(ts)}`
  return `${dayFmt.format(ts)} ${formatTime(ts)}`
}

export function formatDeletionDate(createdAt: number) {
  return fullDayFmt.format(createdAt + RETENTION_MS)
}

export const ARIZA_RETENTION_MS = 365 * 24 * 60 * 60 * 1000

export function formatArizaDeletionDate(resolvedAt: number) {
  return fullDayFmt.format(resolvedAt + ARIZA_RETENTION_MS)
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(amount)
}
