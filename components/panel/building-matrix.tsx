"use client"

import { DoorOpen, Lock, ShieldHalf, Wrench } from "lucide-react"
import { KimGorur } from "@/components/panel/kim-gorur"
import { BINA_ADI, DAIRELER, KAT_SAYISI, SAKIN_DAIRE_NO, YOKLAMA_KONUM_SHORT } from "@/lib/apartman/data"
import type { Daire, GuestRequest, GuestStatus, Role, Yoklama } from "@/lib/apartman/types"
import { cn } from "@/lib/utils"

const ACTIVE_WINDOW_MS = 24 * 60 * 60 * 1000

export type MatrixMode = "misafir" | "deprem"

type Tone = "neutral" | "pending" | "ok" | "danger" | "empty" | "locked" | "waiting"

interface CellView {
  tone: Tone
  label: string
  sublabel?: string
  nameStyle?: boolean
  dot: Tone | null
  badge?: string
  ariza?: number
}

const GUEST_TONE: Record<GuestStatus, Tone> = {
  bekliyor: "pending",
  onaylandi: "ok",
  reddedildi: "danger",
}

const GUEST_SHORT: Record<GuestStatus, string> = {
  bekliyor: "Misafir bekliyor",
  onaylandi: "Misafir onaylı",
  reddedildi: "Misafir reddedildi",
}

const GUEST_GUVENLIK: Record<GuestStatus, string> = {
  bekliyor: "Bekliyor",
  onaylandi: "Onaylandı",
  reddedildi: "Reddedildi",
}

export function latestActiveGuest(requests: GuestRequest[], daireNo: number) {
  const now = Date.now()
  const pending = requests.find((r) => r.daireNo === daireNo && r.durum === "bekliyor")
  if (pending) return pending
  return requests.find((r) => r.daireNo === daireNo && now - r.createdAt < ACTIVE_WINDOW_MS)
}

function getCellView(daire: Daire, role: Role, requests: GuestRequest[], arizaCounts?: Record<number, number>): CellView {
  const guest = latestActiveGuest(requests, daire.no)
  const acikAriza = arizaCounts ? (arizaCounts[daire.no] ?? 0) : daire.acikAriza

  if (role === "sakin") {
    if (daire.no !== SAKIN_DAIRE_NO) return { tone: "locked", label: "Gizli", dot: null }
    if (guest) return { tone: GUEST_TONE[guest.durum], label: GUEST_SHORT[guest.durum], dot: GUEST_TONE[guest.durum], badge: "Siz" }
    return { tone: "neutral", label: "Sizin daireniz", dot: null, badge: "Siz" }
  }

  if (role === "guvenlik") {
    if (!daire.dolu) return { tone: "empty", label: "Boş daire", dot: null }
    const ad = daire.sakinAdi ?? "Dolu"
    if (guest)
      return { tone: GUEST_TONE[guest.durum], label: ad, sublabel: GUEST_GUVENLIK[guest.durum], dot: GUEST_TONE[guest.durum] }
    return { tone: "neutral", label: ad, dot: null, nameStyle: true }
  }

  if (!daire.dolu) return { tone: "empty", label: "Boş daire", dot: null, ariza: acikAriza }
  const aidat: Record<Daire["aidat"], { label: string; tone: Tone }> = {
    odendi: { label: "Aidat ödendi", tone: "ok" },
    bekliyor: { label: "Aidat bekleniyor", tone: "pending" },
    gecikti: { label: "Aidat gecikmede", tone: "danger" },
  }
  const a = aidat[daire.aidat]
  return { tone: a.tone === "ok" ? "neutral" : a.tone, label: a.label, dot: a.tone, ariza: acikAriza }
}

function getDepremCellView(daire: Daire, role: Role, yoklama: Yoklama | null): CellView {
  const isOwn = daire.no === SAKIN_DAIRE_NO
  if (role === "sakin" && !isOwn) return { tone: "locked", label: "Gizli", dot: null }
  const badge = role === "sakin" ? "Siz" : undefined
  if (!daire.dolu) return { tone: "empty", label: "Boş daire", dot: null }
  if (!yoklama) return { tone: "neutral", label: "Aktif yoklama yok", dot: null, badge }
  const yanit = yoklama.yanitlar[daire.no]
  if (!yanit) return { tone: "waiting", label: "Yanıt bekleniyor", dot: "waiting", badge }
  const konum = YOKLAMA_KONUM_SHORT[yanit.konum]
  if (yanit.durum === "yardim") return { tone: "danger", label: `Yardım · ${konum}`, dot: "danger", badge }
  return { tone: "ok", label: `Güvende · ${konum}`, dot: "ok", badge }
}

const DOT_CLASS: Partial<Record<Tone, string>> = {
  pending: "bg-warning animate-pending-ring",
  ok: "bg-success",
  danger: "bg-destructive",
  waiting: "bg-muted-foreground/60",
}

const GLASS_CLASS: Record<Tone, string> = {
  neutral: "bg-glass",
  pending: "bg-[color-mix(in_oklab,var(--warning)_32%,var(--card))]",
  ok: "bg-[color-mix(in_oklab,var(--success)_22%,var(--card))]",
  danger: "bg-[color-mix(in_oklab,var(--destructive)_18%,var(--card))]",
  empty: "bg-[repeating-linear-gradient(90deg,var(--facade-line)_0_6px,var(--facade)_6px_12px)]",
  locked: "bg-[color-mix(in_oklab,var(--glass)_60%,var(--facade))]",
  waiting: "bg-[color-mix(in_oklab,var(--muted-foreground)_15%,var(--card))]",
}

const LABEL_CLASS: Record<Tone, string> = {
  neutral: "text-muted-foreground",
  pending: "font-semibold text-warning-ink",
  ok: "font-medium text-success-ink",
  danger: "font-semibold text-destructive",
  empty: "font-medium text-foreground/75",
  locked: "text-muted-foreground",
  waiting: "text-muted-foreground",
}

const DEPREM_LEGEND: { tone: Tone; label: string }[] = [
  { tone: "ok", label: "Güvende" },
  { tone: "danger", label: "Yardım lazım" },
  { tone: "waiting", label: "Yanıt bekleniyor" },
]

const LEGEND: Record<Role, { tone: Tone; label: string }[]> = {
  guvenlik: [
    { tone: "pending", label: "Onay bekliyor" },
    { tone: "ok", label: "Onaylandı" },
    { tone: "danger", label: "Reddedildi" },
  ],
  sakin: [
    { tone: "pending", label: "Onayınız bekleniyor" },
    { tone: "ok", label: "Onayladınız" },
    { tone: "danger", label: "Reddettiniz" },
  ],
  yonetici: [
    { tone: "ok", label: "Aidat ödendi" },
    { tone: "pending", label: "Aidat bekleniyor" },
    { tone: "danger", label: "Aidat gecikmede" },
  ],
}

function Pencere({
  daire,
  view,
  isSelected,
  onSelect,
}: {
  daire: Daire
  view: CellView
  isSelected: boolean
  onSelect: (no: number) => void
}) {
  return (
    <li className="flex flex-col">
      <button
        type="button"
        onClick={() => onSelect(daire.no)}
        aria-pressed={isSelected}
        aria-label={`Daire ${daire.no}, ${view.label}${view.sublabel ? `, misafir ${view.sublabel.toLocaleLowerCase("tr-TR")}` : ""}`}
        className={cn(
          "group flex h-full flex-col rounded-t-lg border-[3px] border-primary bg-primary text-left transition-transform hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-facade",
          isSelected && "ring-2 ring-gold ring-offset-2 ring-offset-facade",
        )}
      >
        <span className={cn("flex flex-1 flex-col rounded-t-md", GLASS_CLASS[view.tone])}>
          <span className="flex items-start justify-between gap-1 border-b border-primary/20 px-2 pb-1.5 pt-2">
            <span className="font-mono text-base font-semibold leading-none text-foreground">
              {String(daire.no).padStart(2, "0")}
            </span>
            <span className="flex items-center gap-1.5">
              {view.badge && (
                <span className="rounded bg-primary px-1.5 py-px text-[10px] font-semibold text-primary-foreground">
                  {view.badge}
                </span>
              )}
              {view.tone === "locked" && <Lock className="size-3 text-muted-foreground" aria-hidden="true" />}
              {view.dot && DOT_CLASS[view.dot] && (
                <span className={cn("size-2.5 rounded-full ring-2 ring-card", DOT_CLASS[view.dot])} aria-hidden="true" />
              )}
            </span>
          </span>
          <span className="flex min-h-9 items-end justify-between gap-1 px-2 pb-1.5 pt-1">
            <span className="flex min-w-0 flex-col gap-0.5">
              <span
                className={cn(
                  "break-words text-xs leading-tight",
                  LABEL_CLASS[view.tone],
                  view.nameStyle && "font-medium text-foreground",
                  view.sublabel && "font-medium text-foreground",
                  view.tone === "empty" && "rounded bg-facade/90 px-1",
                )}
              >
                {view.label}
              </span>
              {view.sublabel && (
                <span className={cn("text-[11px] leading-tight", LABEL_CLASS[view.tone])}>{view.sublabel}</span>
              )}
            </span>
            {typeof view.ariza === "number" && view.ariza > 0 && (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-card/80 px-1 font-mono text-[11px] text-foreground">
                <Wrench className="size-3" aria-hidden="true" />
                {view.ariza}
                <span className="sr-only"> açık arıza</span>
              </span>
            )}
          </span>
        </span>
      </button>
      <span className="-mx-1 h-1.5 rounded-sm bg-facade-line" aria-hidden="true" />
    </li>
  )
}

export function BuildingMatrix({
  role,
  requests,
  arizaCounts,
  selected,
  onSelect,
  mode = "misafir",
  yoklama = null,
}: {
  role: Role
  requests: GuestRequest[]
  arizaCounts?: Record<number, number>
  selected: number | null
  onSelect: (no: number) => void
  mode?: MatrixMode
  yoklama?: Yoklama | null
}) {
  const floors = Array.from({ length: KAT_SAYISI }, (_, i) => KAT_SAYISI - i)
  const isDeprem = mode === "deprem"
  const legend = isDeprem ? DEPREM_LEGEND : LEGEND[role]
  const headingId = isDeprem ? "bina-matrisi-deprem-baslik" : "bina-matrisi-baslik"

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id={headingId} className="text-base font-semibold text-foreground">
            {isDeprem ? "Bina Matrisi · Yoklama Durumu" : "Etkileşimli Bina Matrisi"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isDeprem
              ? `${BINA_ADI} · Daire yanıtları anlık olarak güncellenir.`
              : `${BINA_ADI} · 4 kat, 16 daire. Ayrıntı için bir pencereye tıklayın.`}
          </p>
        </div>
        <KimGorur category={isDeprem ? "deprem" : "binaMatrisi"} currentRole={role} />
      </div>

      <figure className="flex flex-col items-stretch" aria-label={`${BINA_ADI} cephe görünümü`}>
        <div aria-hidden="true" className="flex flex-col items-center">
          <span className="h-5 w-10 rounded-t-sm bg-primary/85" />
          <div className="flex h-14 w-full items-end justify-center bg-primary [clip-path:polygon(6%_100%,18%_0,82%_0,94%_100%)] sm:h-16">
            <span className="mb-2 rounded-sm border border-gold/70 px-3 py-0.5 font-mono text-[11px] uppercase tracking-[0.2em] text-header-foreground">
              Zümrüt Apt.
            </span>
          </div>
          <span className="h-1 w-[94%] bg-gold/80" />
        </div>

        <div className="mx-[3%] flex flex-col border-x-4 border-facade-line bg-facade">
          {floors.map((kat) => (
            <div key={kat} className="flex flex-col">
              <div className="flex items-stretch gap-2 px-2 pb-2 pt-3 sm:gap-3 sm:px-4">
                <div className="flex w-8 shrink-0 flex-col items-center justify-center rounded-sm border border-facade-line bg-card/70 font-mono sm:w-10">
                  <span className="text-sm font-semibold text-foreground">{kat}</span>
                  <span className="text-[10px] uppercase text-muted-foreground">Kat</span>
                </div>
                <ul className="grid flex-1 grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-4 sm:gap-x-4">
                  {DAIRELER.filter((d) => d.kat === kat).map((daire) => (
                    <Pencere
                      key={daire.no}
                      daire={daire}
                      view={isDeprem ? getDepremCellView(daire, role, yoklama) : getCellView(daire, role, requests, arizaCounts)}
                      isSelected={selected === daire.no}
                      onSelect={onSelect}
                    />
                  ))}
                </ul>
              </div>
              <span className="h-px bg-facade-line" aria-hidden="true" />
            </div>
          ))}

          <div className="flex items-end justify-between gap-2 px-2 pt-4 sm:px-4">
            <div className="flex w-8 flex-col items-center pb-3 font-mono sm:w-10" aria-hidden="true">
              <span className="text-sm font-semibold text-foreground">Z</span>
              <span className="text-[10px] uppercase text-muted-foreground">Zemin</span>
            </div>

            <div className="flex flex-col items-center">
              <div className="flex h-20 w-24 flex-col items-center justify-end gap-1 rounded-t-full border-[3px] border-gold/70 bg-primary pb-2 text-header-foreground sm:w-28">
                <DoorOpen className="size-5" aria-hidden="true" />
                <span className="text-[11px] font-semibold">Ana giriş</span>
              </div>
              <span className="h-1.5 w-32 bg-facade-line sm:w-36" aria-hidden="true" />
              <span className="h-1.5 w-36 bg-facade-line/70 sm:w-40" aria-hidden="true" />
            </div>

            <div className="flex flex-col items-center">
              <span className="h-2 w-20 rounded-t-sm bg-primary sm:w-24" aria-hidden="true" />
              <div className="flex h-16 w-16 flex-col items-center justify-center gap-1 border-x-2 border-primary bg-card sm:w-20">
                <span className="flex h-6 w-10 items-center justify-center rounded-sm border-2 border-primary bg-glass">
                  <ShieldHalf className="size-3.5 text-primary" aria-hidden="true" />
                </span>
                <span className="text-center text-[10px] font-semibold leading-tight text-foreground">Güvenlik kulübesi</span>
              </div>
            </div>
          </div>
        </div>
        <span className="h-2 rounded-b-sm bg-muted-foreground/30" aria-hidden="true" />
      </figure>

      <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground" aria-label="Gösterge açıklaması">
        {legend.map((l) => (
          <li key={l.label} className="flex items-center gap-1.5">
            <span className={cn("size-2.5 rounded-full", DOT_CLASS[l.tone]?.replace(" animate-pending-ring", ""))} aria-hidden="true" />
            {l.label}
          </li>
        ))}
        {role === "yonetici" && !isDeprem && (
          <li className="flex items-center gap-1.5">
            <Wrench className="size-3" aria-hidden="true" />
            Açık arıza sayısı
          </li>
        )}
        {role === "sakin" ? (
          <li className="flex items-center gap-1.5">
            <Lock className="size-3" aria-hidden="true" />
            Diğer daireler gizli
          </li>
        ) : (
          <li className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-[repeating-linear-gradient(90deg,var(--facade-line)_0_2px,var(--facade)_2px_4px)]" aria-hidden="true" />
            Boş daire (perde kapalı)
          </li>
        )}
      </ul>
    </section>
  )
}
