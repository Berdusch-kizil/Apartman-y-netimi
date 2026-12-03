"use client"

import { useSyncExternalStore } from "react"
import { ORTAK_ZORUNLU } from "./data"
import { ARIZA_RETENTION_MS, RETENTION_MS } from "./format"
import { dateKeyOffset, findConflicts, retentionEnd } from "./tasinma"
import type {
  Aciliyet,
  ArizaAlan,
  ArizaDurum,
  ArizaKaydi,
  ArizaKategori,
  GuestReason,
  GuestRequest,
  GuestStatus,
  Rezervasyon,
  RezervasyonDurum,
  Role,
  TasinmaTuru,
  Yoklama,
  YoklamaDurum,
  YoklamaKonum,
  YoklamaOzeti,
} from "./types"

const REQUESTS_KEY = "apy-demo:misafir:v1"
const ARIZA_KEY = "apy-demo:ariza:v1"
const DEPREM_KEY = "apy-demo:deprem:v1"
const TASINMA_KEY = "apy-demo:tasinma:v1"
// Role lives in sessionStorage so two browser tabs can act as different roles during a demo.
const ROLE_KEY = "apy-demo:rol:v1"

interface State {
  role: Role
  requests: GuestRequest[]
  arizalar: ArizaKaydi[]
  yoklama: Yoklama | null
  sonYoklama: YoklamaOzeti | null
  rezervasyonlar: Rezervasyon[]
  hydrated: boolean
}

interface DepremState {
  yoklama: Yoklama | null
  sonYoklama: YoklamaOzeti | null
}

const SERVER_STATE: State = {
  role: "guvenlik",
  requests: [],
  arizalar: [],
  yoklama: null,
  sonYoklama: null,
  rezervasyonlar: [],
  hydrated: false,
}

let state: State | null = null
const listeners = new Set<() => void>()

const MIN = 60_000

function seedRequests(): GuestRequest[] {
  const now = Date.now()
  const make = (
    daireNo: number,
    misafirAdi: string,
    neden: GuestReason,
    durum: GuestStatus,
    agoMin: number,
    not = "",
  ): GuestRequest => ({
    id: `seed-${daireNo}-${agoMin}`,
    daireNo,
    misafirAdi,
    neden,
    not,
    durum,
    createdAt: now - agoMin * MIN,
    respondedAt: durum === "bekliyor" ? null : now - (agoMin - 2) * MIN,
  })
  return [
    make(12, "Mert Demir", "kurye", "bekliyor", 6, "Market siparişi"),
    make(14, "Burak Koç", "ziyaretci", "onaylandi", 42),
    make(3, "Selin Aydın", "ziyaretci", "reddedildi", 190),
    make(7, "Hakan Çelik", "kargo", "onaylandi", 26 * 60, "Koli, kapıya bırakılacak"),
    make(9, "Deniz Kaya", "kargo", "onaylandi", 30 * 60),
    make(7, "Zeynep Arslan", "ziyaretci", "onaylandi", 4 * 24 * 60),
  ]
}

function seedArizalar(): ArizaKaydi[] {
  const now = Date.now()
  const make = (
    id: string,
    daireNo: number,
    kategori: ArizaKategori,
    alan: ArizaAlan,
    aciliyet: Aciliyet,
    aciklama: string,
    durum: ArizaDurum,
    agoMin: number,
    ustaId: string | null = null,
  ): ArizaKaydi => ({
    id: `seed-ariza-${id}`,
    daireNo,
    kategori,
    alan,
    aciliyet,
    aciklama,
    durum,
    ustaId,
    createdAt: now - agoMin * MIN,
    assignedAt: durum === "acildi" ? null : now - (agoMin - 40) * MIN,
    resolvedAt: durum === "cozuldu" ? now - (agoMin - 300) * MIN : null,
  })
  return [
    make("1", 9, "asansor", "ortak", "acil", "Asansör 3. katta kapı açık kalıyor, hareket etmiyor.", "acildi", 18),
    make("2", 7, "su", "daire", "normal", "Mutfak lavabosunun altından su sızıyor.", "acildi", 95),
    make("3", 13, "ortakAlan", "ortak", "normal", "Otopark girişindeki aydınlatma yanmıyor.", "atandi", 6 * 60, "u-murat"),
    make("4", 6, "elektrik", "daire", "acil", "Salondaki priz kıvılcım çıkarıyor, sigorta atıyor.", "atandi", 3 * 60, "u-kemal"),
    make("5", 6, "su", "daire", "dusuk", "Banyo bataryası damlatıyor.", "acildi", 26 * 60),
    make("6", 2, "su", "daire", "normal", "Kombi basıncı sürekli düşüyor.", "atandi", 2 * 24 * 60, "u-ali"),
    make("7", 15, "elektrik", "daire", "dusuk", "Antre lambası titriyor.", "acildi", 3 * 24 * 60),
    make("8", 11, "elektrik", "daire", "normal", "Boş dairede sayaç kontrolü gerekiyor.", "atandi", 4 * 24 * 60, "u-murat"),
    make("9", 4, "ortakAlan", "ortak", "dusuk", "Bahçe kapısının menteşesi gıcırdıyor.", "cozuldu", 5 * 24 * 60, "u-sevda"),
    make("10", 7, "elektrik", "daire", "normal", "Balkon prizi çalışmıyor.", "cozuldu", 9 * 24 * 60, "u-kemal"),
  ]
}

function seedRezervasyonlar(): Rezervasyon[] {
  const now = Date.now()
  const make = (
    id: string,
    daireNo: number,
    gun: number,
    basSaat: number,
    sure: number,
    tur: TasinmaTuru,
    durum: RezervasyonDurum,
  ): Rezervasyon => ({
    id: `seed-tasinma-${id}`,
    daireNo,
    tarih: dateKeyOffset(gun),
    baslangic: basSaat * 60,
    bitis: (basSaat + sure) * 60,
    tur,
    durum,
    createdAt: now - (3 - gun) * 24 * 60 * MIN,
    respondedAt: durum === "bekliyor" ? null : now - (2 - gun) * 24 * 60 * MIN,
  })
  return [
    make("1", 3, 0, 9, 2, "cikis", "onaylandi"),
    make("2", 12, 0, 14, 3, "giris", "onaylandi"),
    make("3", 9, 0, 16, 2, "giris", "bekliyor"),
    make("4", 14, 1, 10, 2, "cikis", "bekliyor"),
    make("5", 5, 2, 11, 3, "giris", "onaylandi"),
    make("6", 16, 2, 12, 2, "cikis", "bekliyor"),
  ]
}

function purgeRezervasyonlar(list: Rezervasyon[]) {
  const now = Date.now()
  return list.filter((r) => now < retentionEnd(r))
}

function purgeExpired(requests: GuestRequest[]) {
  const now = Date.now()
  return requests.filter((r) => now - r.createdAt < RETENTION_MS)
}

function purgeClosedArizalar(arizalar: ArizaKaydi[]) {
  const now = Date.now()
  return arizalar.filter((a) => !a.resolvedAt || now - a.resolvedAt < ARIZA_RETENTION_MS)
}

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw) return JSON.parse(raw) as T
  } catch {}
  return null
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

function readRequests(): GuestRequest[] {
  const stored = readJson<GuestRequest[]>(REQUESTS_KEY)
  if (stored) return purgeExpired(stored)
  const seeded = seedRequests()
  writeJson(REQUESTS_KEY, seeded)
  return seeded
}

function readArizalar(): ArizaKaydi[] {
  const stored = readJson<ArizaKaydi[]>(ARIZA_KEY)
  if (stored) return purgeClosedArizalar(stored)
  const seeded = seedArizalar()
  writeJson(ARIZA_KEY, seeded)
  return seeded
}

function readRezervasyonlar(): Rezervasyon[] {
  const stored = readJson<Rezervasyon[]>(TASINMA_KEY)
  if (stored) return purgeRezervasyonlar(stored)
  const seeded = seedRezervasyonlar()
  writeJson(TASINMA_KEY, seeded)
  return seeded
}

function setRezervasyonlar(rezervasyonlar: Rezervasyon[]) {
  writeJson(TASINMA_KEY, rezervasyonlar)
  state = { ...getSnapshot(), rezervasyonlar }
  emit()
}

function readDeprem(): DepremState {
  return readJson<DepremState>(DEPREM_KEY) ?? { yoklama: null, sonYoklama: null }
}

function setDeprem(next: DepremState) {
  writeJson(DEPREM_KEY, next)
  state = { ...getSnapshot(), ...next }
  emit()
}

const DEMO_YANITLAR: { daireNo: number; durum: YoklamaDurum; konum: YoklamaKonum }[] = [
  { daireNo: 1, durum: "guvende", konum: "toplanma" },
  { daireNo: 2, durum: "guvende", konum: "binaDisi" },
  { daireNo: 5, durum: "guvende", konum: "toplanma" },
  { daireNo: 6, durum: "guvende", konum: "toplanma" },
  { daireNo: 8, durum: "guvende", konum: "binaIci" },
  { daireNo: 9, durum: "guvende", konum: "toplanma" },
  { daireNo: 10, durum: "yardim", konum: "binaIci" },
  { daireNo: 12, durum: "guvende", konum: "binaDisi" },
  { daireNo: 13, durum: "guvende", konum: "toplanma" },
  { daireNo: 16, durum: "guvende", konum: "toplanma" },
]

function readRole(): Role {
  try {
    const raw = window.sessionStorage.getItem(ROLE_KEY)
    if (raw === "sakin" || raw === "yonetici" || raw === "guvenlik") return raw
  } catch {}
  return "guvenlik"
}

function emit() {
  for (const l of listeners) l()
}

function getSnapshot(): State {
  if (!state)
    state = {
      role: readRole(),
      requests: readRequests(),
      arizalar: readArizalar(),
      ...readDeprem(),
      rezervasyonlar: readRezervasyonlar(),
      hydrated: true,
    }
  return state
}

function getServerSnapshot(): State {
  return SERVER_STATE
}

function onStorage(e: StorageEvent) {
  if (e.key === REQUESTS_KEY) state = { ...getSnapshot(), requests: readRequests() }
  else if (e.key === ARIZA_KEY) state = { ...getSnapshot(), arizalar: readArizalar() }
  else if (e.key === DEPREM_KEY) state = { ...getSnapshot(), ...readDeprem() }
  else if (e.key === TASINMA_KEY) state = { ...getSnapshot(), rezervasyonlar: readRezervasyonlar() }
  else return
  emit()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (listeners.size === 1) window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener("storage", onStorage)
  }
}

function setRequests(requests: GuestRequest[]) {
  writeJson(REQUESTS_KEY, requests)
  state = { ...getSnapshot(), requests }
  emit()
}

function setArizalar(arizalar: ArizaKaydi[]) {
  writeJson(ARIZA_KEY, arizalar)
  state = { ...getSnapshot(), arizalar }
  emit()
}

function updateAriza(id: string, update: (a: ArizaKaydi) => ArizaKaydi | null) {
  let changed = false
  const next = getSnapshot().arizalar.map((a) => {
    if (a.id !== id) return a
    const result = update(a)
    if (!result) return a
    changed = true
    return result
  })
  if (changed) setArizalar(next)
  return changed
}

export const actions = {
  setRole(role: Role) {
    try {
      window.sessionStorage.setItem(ROLE_KEY, role)
    } catch {}
    state = { ...getSnapshot(), role }
    emit()
  },
  createRequest(input: { daireNo: number; misafirAdi: string; neden: GuestReason; not: string }) {
    const request: GuestRequest = {
      id: crypto.randomUUID(),
      daireNo: input.daireNo,
      misafirAdi: input.misafirAdi.trim().slice(0, 60),
      neden: input.neden,
      not: input.not.trim().slice(0, 80),
      durum: "bekliyor",
      createdAt: Date.now(),
      respondedAt: null,
    }
    setRequests([request, ...getSnapshot().requests])
    return request
  },
  respond(id: string, durum: Exclude<GuestStatus, "bekliyor">) {
    setRequests(
      getSnapshot().requests.map((r) =>
        r.id === id && r.durum === "bekliyor" ? { ...r, durum, respondedAt: Date.now() } : r,
      ),
    )
  },
  createAriza(input: { daireNo: number; kategori: ArizaKategori; alan: ArizaAlan; aciliyet: Aciliyet; aciklama: string }) {
    const ariza: ArizaKaydi = {
      id: crypto.randomUUID(),
      daireNo: input.daireNo,
      kategori: input.kategori,
      alan: ORTAK_ZORUNLU.includes(input.kategori) ? "ortak" : input.alan,
      aciliyet: input.aciliyet,
      aciklama: input.aciklama.trim().slice(0, 160),
      durum: "acildi",
      ustaId: null,
      createdAt: Date.now(),
      assignedAt: null,
      resolvedAt: null,
    }
    setArizalar([ariza, ...getSnapshot().arizalar])
    return ariza
  },
  assignUsta(id: string, ustaId: string) {
    return updateAriza(id, (a) =>
      a.durum === "cozuldu" ? null : { ...a, ustaId, durum: "atandi", assignedAt: Date.now() },
    )
  },
  resolveAriza(id: string) {
    return updateAriza(id, (a) => (a.durum === "atandi" && a.ustaId ? { ...a, durum: "cozuldu", resolvedAt: Date.now() } : null))
  },
  startYoklama() {
    const { yoklama, sonYoklama } = getSnapshot()
    if (yoklama) return
    setDeprem({ yoklama: { id: crypto.randomUUID(), startedAt: Date.now(), yanitlar: {} }, sonYoklama })
  },
  respondYoklama(daireNo: number, durum: YoklamaDurum, konum: YoklamaKonum) {
    const { yoklama, sonYoklama } = getSnapshot()
    if (!yoklama) return
    setDeprem({
      yoklama: { ...yoklama, yanitlar: { ...yoklama.yanitlar, [daireNo]: { daireNo, durum, konum, respondedAt: Date.now() } } },
      sonYoklama,
    })
  },
  simulateYoklamaYanitlari() {
    const { yoklama, sonYoklama } = getSnapshot()
    if (!yoklama) return
    const now = Date.now()
    const yanitlar = { ...yoklama.yanitlar }
    DEMO_YANITLAR.forEach((y, i) => {
      if (!yanitlar[y.daireNo]) yanitlar[y.daireNo] = { ...y, respondedAt: now - (DEMO_YANITLAR.length - i) * 4000 }
    })
    setDeprem({ yoklama: { ...yoklama, yanitlar }, sonYoklama })
  },
  endYoklama(doluDaireler: number[]) {
    const { yoklama } = getSnapshot()
    if (!yoklama) return
    const yanitlar = Object.values(yoklama.yanitlar)
    const guvende = yanitlar.filter((y) => y.durum === "guvende").length
    const yardim = yanitlar.filter((y) => y.durum === "yardim").length
    setDeprem({
      yoklama: null,
      sonYoklama: {
        startedAt: yoklama.startedAt,
        endedAt: Date.now(),
        guvende,
        yardim,
        yanitsiz: Math.max(0, doluDaireler.length - guvende - yardim),
      },
    })
  },
  createRezervasyon(input: { daireNo: number; tarih: string; baslangic: number; bitis: number; tur: TasinmaTuru }) {
    const { rezervasyonlar } = getSnapshot()
    const conflicts = findConflicts(rezervasyonlar, input)
    if (conflicts.length > 0) return { ok: false as const, conflicts }
    const rezervasyon: Rezervasyon = {
      id: crypto.randomUUID(),
      ...input,
      durum: "bekliyor",
      createdAt: Date.now(),
      respondedAt: null,
    }
    setRezervasyonlar([rezervasyon, ...rezervasyonlar])
    return { ok: true as const, rezervasyon }
  },
  respondRezervasyon(id: string, durum: Exclude<RezervasyonDurum, "bekliyor">) {
    const { rezervasyonlar } = getSnapshot()
    const target = rezervasyonlar.find((r) => r.id === id)
    if (!target || target.durum !== "bekliyor") return false
    if (durum === "onaylandi" && findConflicts(rezervasyonlar, target, "onaylandi").length > 0) return false
    setRezervasyonlar(rezervasyonlar.map((r) => (r.id === id ? { ...r, durum, respondedAt: Date.now() } : r)))
    return true
  },
  cancelRezervasyon(id: string, daireNo: number) {
    const { rezervasyonlar } = getSnapshot()
    setRezervasyonlar(rezervasyonlar.filter((r) => !(r.id === id && r.daireNo === daireNo && r.durum === "bekliyor")))
  },
  resetDemo() {
    setRezervasyonlar(seedRezervasyonlar())
    setRequests(seedRequests())
    setArizalar(seedArizalar())
    setDeprem({ yoklama: null, sonYoklama: null })
  },
}

export function useApartmanStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
