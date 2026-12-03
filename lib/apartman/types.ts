export type Role = "sakin" | "yonetici" | "guvenlik"

export type GuestReason = "kargo" | "ziyaretci" | "kurye"

export type GuestStatus = "bekliyor" | "onaylandi" | "reddedildi"

export type AidatStatus = "odendi" | "bekliyor" | "gecikti"

export interface Daire {
  no: number
  kat: number
  dolu: boolean
  sakinAdi: string | null
  aidat: AidatStatus
  aidatTutar: number
  acikAriza: number
  sonHareket: string | null
}

export interface GuestRequest {
  id: string
  daireNo: number
  misafirAdi: string
  neden: GuestReason
  not: string
  durum: GuestStatus
  createdAt: number
  respondedAt: number | null
}

export type ArizaKategori = "elektrik" | "su" | "asansor" | "ortakAlan"

export type ArizaAlan = "daire" | "ortak"

export type Aciliyet = "dusuk" | "normal" | "acil"

export type ArizaDurum = "acildi" | "atandi" | "cozuldu"

export interface Usta {
  id: string
  ad: string
  firma: string
  uzmanlik: ArizaKategori[]
}

export interface ArizaKaydi {
  id: string
  /** Reporting flat. Hidden from security; common-area faults are shown to them without it. */
  daireNo: number
  kategori: ArizaKategori
  alan: ArizaAlan
  aciliyet: Aciliyet
  aciklama: string
  durum: ArizaDurum
  ustaId: string | null
  createdAt: number
  assignedAt: number | null
  resolvedAt: number | null
}

export type YoklamaDurum = "guvende" | "yardim"

export type YoklamaKonum = "binaIci" | "toplanma" | "binaDisi"

/** Intentionally limited to status + location; no health details are collected (KVKK). */
export interface YoklamaYanit {
  daireNo: number
  durum: YoklamaDurum
  konum: YoklamaKonum
  respondedAt: number
}

export interface Yoklama {
  id: string
  startedAt: number
  yanitlar: Record<number, YoklamaYanit>
}

/** Anonymous counts kept after a drill closes; per-flat answers are deleted. */
export interface YoklamaOzeti {
  startedAt: number
  endedAt: number
  guvende: number
  yardim: number
  yanitsiz: number
}

export type TasinmaTuru = "giris" | "cikis"

export type RezervasyonDurum = "bekliyor" | "onaylandi" | "reddedildi"

/** No mover company, plate or phone is stored; only the slot the elevator and door are needed. */
export interface Rezervasyon {
  id: string
  daireNo: number
  /** Local calendar day, YYYY-MM-DD. */
  tarih: string
  /** Minutes since midnight. */
  baslangic: number
  bitis: number
  tur: TasinmaTuru
  durum: RezervasyonDurum
  createdAt: number
  respondedAt: number | null
}

export type ModuleKey = "misafir" | "ariza" | "deprem" | "tasinma"

export type DataCategory =
  | "misafir"
  | "daireOzeti"
  | "aidat"
  | "ariza"
  | "usta"
  | "girisCikis"
  | "deprem"
  | "tasinma"
  | "binaMatrisi"
