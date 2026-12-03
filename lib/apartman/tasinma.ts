import type { Rezervasyon, RezervasyonDurum, TasinmaTuru } from "./types"

export const ACILIS_SAAT = 8
export const KAPANIS_SAAT = 20
export const BASLANGIC_SAATLERI = Array.from({ length: KAPANIS_SAAT - ACILIS_SAAT }, (_, i) => ACILIS_SAAT + i)
export const SURELER = [1, 2, 3, 4]
export const TASINMA_RETENTION_MS = 30 * 24 * 60 * 60 * 1000

export const TUR_LABELS: Record<TasinmaTuru, string> = {
  giris: "Taşınarak geliş",
  cikis: "Taşınarak çıkış",
}

export const REZ_DURUM_LABELS: Record<RezervasyonDurum, string> = {
  bekliyor: "Onay bekliyor",
  onaylandi: "Onaylandı",
  reddedildi: "Reddedildi",
}

export function toDateKey(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function dateKeyOffset(days: number, from = new Date()) {
  const d = new Date(from)
  d.setDate(d.getDate() + days)
  return toDateKey(d)
}

export function parseDateKey(key: string) {
  const [y, m, d] = key.split("-").map(Number)
  return new Date(y, m - 1, d)
}

const dayFmt = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" })
const weekdayFmt = new Intl.DateTimeFormat("tr-TR", { weekday: "short" })
const longFmt = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", weekday: "long" })

export function formatDay(key: string) {
  return dayFmt.format(parseDateKey(key))
}

export function formatWeekday(key: string) {
  return weekdayFmt.format(parseDateKey(key))
}

export function formatLongDay(key: string) {
  const today = toDateKey(new Date())
  if (key === today) return `Bugün · ${longFmt.format(parseDateKey(key))}`
  if (key === dateKeyOffset(1)) return `Yarın · ${longFmt.format(parseDateKey(key))}`
  return longFmt.format(parseDateKey(key))
}

export function formatMinutes(min: number) {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`
}

export function formatRange(r: Pick<Rezervasyon, "baslangic" | "bitis">) {
  return `${formatMinutes(r.baslangic)}–${formatMinutes(r.bitis)}`
}

type Slot = Pick<Rezervasyon, "tarih" | "baslangic" | "bitis">

export function overlaps(a: Slot, b: Slot) {
  return a.tarih === b.tarih && a.baslangic < b.bitis && b.baslangic < a.bitis
}

/** Rejected requests free their slot; pending and approved ones both block it. */
export function findConflicts(list: Rezervasyon[], slot: Slot & { id?: string }, only?: RezervasyonDurum) {
  return list.filter(
    (r) => r.id !== slot.id && r.durum !== "reddedildi" && (!only || r.durum === only) && overlaps(r, slot),
  )
}

export function sortBySlot(list: Rezervasyon[]) {
  return [...list].sort((a, b) => a.tarih.localeCompare(b.tarih) || a.baslangic - b.baslangic)
}

export function retentionEnd(r: Rezervasyon) {
  return parseDateKey(r.tarih).getTime() + TASINMA_RETENTION_MS
}
