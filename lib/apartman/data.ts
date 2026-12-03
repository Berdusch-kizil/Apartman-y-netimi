import type {
  Aciliyet,
  ArizaAlan,
  ArizaDurum,
  ArizaKategori,
  Daire,
  GuestReason,
  GuestStatus,
  ModuleKey,
  Role,
  Usta,
  YoklamaDurum,
  YoklamaKonum,
} from "./types"

export const BINA_ADI = "Zümrüt Apartmanı · A Blok"
export const SAKIN_DAIRE_NO = 7
export const KAT_SAYISI = 4
export const KAT_BASINA_DAIRE = 4

export const ROLE_LABELS: Record<Role, string> = {
  sakin: `Sakin (Daire ${SAKIN_DAIRE_NO})`,
  yonetici: "Yönetici",
  guvenlik: "Güvenlik",
}

export const ROLE_SHORT: Record<Role, string> = {
  sakin: "Sakin",
  yonetici: "Yönetici",
  guvenlik: "Güvenlik",
}

export const REASON_LABELS: Record<GuestReason, string> = {
  kargo: "Kargo",
  ziyaretci: "Ziyaretçi",
  kurye: "Kurye",
}

export const STATUS_LABELS: Record<GuestStatus, string> = {
  bekliyor: "Onay bekliyor",
  onaylandi: "Onaylandı",
  reddedildi: "Reddedildi",
}

export const MODULES: { key: ModuleKey; label: string; short: string }[] = [
  { key: "misafir", label: "Misafir Onayı", short: "Zil Paneli" },
  { key: "ariza", label: "Arıza & Usta Atama", short: "Arıza" },
  { key: "deprem", label: "Deprem Yoklaması", short: "Deprem" },
  { key: "tasinma", label: "Taşınma & Nakliye Asansörü", short: "Taşınma" },
]

export const KATEGORI_LABELS: Record<ArizaKategori, string> = {
  elektrik: "Elektrik",
  su: "Su / Tesisat",
  asansor: "Asansör",
  ortakAlan: "Ortak alan",
}

/** Elevator and common-area faults are always building-level; electric and water can be either. */
export const ORTAK_ZORUNLU: ArizaKategori[] = ["asansor", "ortakAlan"]

export const ALAN_LABELS: Record<ArizaAlan, string> = {
  daire: "Daire içi",
  ortak: "Ortak alan",
}

export const ACILIYET_LABELS: Record<Aciliyet, string> = {
  dusuk: "Düşük",
  normal: "Normal",
  acil: "Acil",
}

export const ACILIYET_HINTS: Record<Aciliyet, string> = {
  dusuk: "Bu hafta içinde",
  normal: "48 saat içinde",
  acil: "Güvenlik riski var",
}

export const ARIZA_DURUM_LABELS: Record<ArizaDurum, string> = {
  acildi: "Açıldı",
  atandi: "Usta Atandı",
  cozuldu: "Çözüldü",
}

export const ARIZA_DURUM_SIRASI: ArizaDurum[] = ["acildi", "atandi", "cozuldu"]

export const USTALAR: Usta[] = [
  { id: "u-kemal", ad: "Kemal Yıldırım", firma: "Yıldırım Elektrik", uzmanlik: ["elektrik"] },
  { id: "u-ali", ad: "Ali Kurt", firma: "Kurt Tesisat", uzmanlik: ["su"] },
  { id: "u-ozge", ad: "Özge Sarı", firma: "Sarı Asansör Servisi", uzmanlik: ["asansor"] },
  { id: "u-murat", ad: "Murat Er", firma: "Bina bakım ekibi", uzmanlik: ["ortakAlan", "elektrik"] },
  { id: "u-sevda", ad: "Sevda Tan", firma: "Tan Teknik", uzmanlik: ["su", "ortakAlan"] },
]

export function getUsta(id: string | null) {
  return id ? USTALAR.find((u) => u.id === id) : undefined
}

export const MODULE_ACCESS: Record<ModuleKey, Role[]> = {
  misafir: ["sakin", "yonetici", "guvenlik"],
  ariza: ["sakin", "yonetici", "guvenlik"],
  deprem: ["sakin", "yonetici", "guvenlik"],
  tasinma: ["sakin", "yonetici", "guvenlik"],
}

const raw: Omit<Daire, "kat">[] = [
  { no: 1, dolu: true, sakinAdi: "Mehmet Kaya", aidat: "odendi", aidatTutar: 1850, acikAriza: 0, sonHareket: "Bugün 08:12 · Çıkış" },
  { no: 2, dolu: true, sakinAdi: "Selin Özkan", aidat: "gecikti", aidatTutar: 1850, acikAriza: 1, sonHareket: "Bugün 07:55 · Çıkış" },
  { no: 3, dolu: true, sakinAdi: "Hakan Tekin", aidat: "odendi", aidatTutar: 1850, acikAriza: 0, sonHareket: "Dün 21:40 · Giriş" },
  { no: 4, dolu: false, sakinAdi: null, aidat: "odendi", aidatTutar: 0, acikAriza: 0, sonHareket: null },
  { no: 5, dolu: true, sakinAdi: "Ayşe Demir", aidat: "bekliyor", aidatTutar: 1850, acikAriza: 0, sonHareket: "Bugün 09:30 · Giriş" },
  { no: 6, dolu: true, sakinAdi: "Nurcan Yılmaz", aidat: "odendi", aidatTutar: 1850, acikAriza: 2, sonHareket: "Bugün 06:48 · Çıkış" },
  { no: 7, dolu: true, sakinAdi: "Emre Aydın", aidat: "bekliyor", aidatTutar: 1850, acikAriza: 1, sonHareket: "Bugün 08:40 · Çıkış" },
  { no: 8, dolu: true, sakinAdi: "Cem Bulut", aidat: "odendi", aidatTutar: 1850, acikAriza: 0, sonHareket: "Dün 19:05 · Giriş" },
  { no: 9, dolu: true, sakinAdi: "Fatma Şahin", aidat: "odendi", aidatTutar: 2100, acikAriza: 0, sonHareket: "Bugün 10:02 · Giriş" },
  { no: 10, dolu: true, sakinAdi: "Gül Erdem", aidat: "gecikti", aidatTutar: 2100, acikAriza: 0, sonHareket: "Dün 23:15 · Giriş" },
  { no: 11, dolu: false, sakinAdi: null, aidat: "odendi", aidatTutar: 0, acikAriza: 1, sonHareket: null },
  { no: 12, dolu: true, sakinAdi: "İbrahim Çelik", aidat: "odendi", aidatTutar: 2100, acikAriza: 0, sonHareket: "Bugün 07:20 · Çıkış" },
  { no: 13, dolu: true, sakinAdi: "Oya Polat", aidat: "odendi", aidatTutar: 2400, acikAriza: 0, sonHareket: "Bugün 09:12 · Çıkış" },
  { no: 14, dolu: true, sakinAdi: "Rıza Uçar", aidat: "bekliyor", aidatTutar: 2400, acikAriza: 0, sonHareket: "Bugün 10:25 · Giriş" },
  { no: 15, dolu: true, sakinAdi: "Tuba Vural", aidat: "odendi", aidatTutar: 2400, acikAriza: 1, sonHareket: "Dün 18:30 · Giriş" },
  { no: 16, dolu: true, sakinAdi: "Zeynep Laçin", aidat: "odendi", aidatTutar: 2400, acikAriza: 0, sonHareket: "Bugün 08:05 · Çıkış" },
]

export const DAIRELER: Daire[] = raw.map((d) => ({
  ...d,
  kat: Math.ceil(d.no / KAT_BASINA_DAIRE),
}))

export function getDaire(no: number) {
  return DAIRELER.find((d) => d.no === no)
}

export const YOKLAMA_DURUM_LABELS: Record<YoklamaDurum, string> = {
  guvende: "Güvendeyim",
  yardim: "Yardım Lazım",
}

export const YOKLAMA_KONUM_LABELS: Record<YoklamaKonum, string> = {
  binaIci: "Bina içindeyim",
  toplanma: "Toplanma alanındayım",
  binaDisi: "Bina dışındayım",
}

export const YOKLAMA_KONUM_SHORT: Record<YoklamaKonum, string> = {
  binaIci: "Bina içinde",
  toplanma: "Toplanma alanında",
  binaDisi: "Bina dışında",
}

export const TOPLANMA_ALANI = "Arka bahçe · otopark girişi yanı"

export const AIDAT_LABELS = {
  odendi: "Ödendi",
  bekliyor: "Ödeme bekleniyor",
  gecikti: "Gecikmede",
} as const
