import { ArrowUpDown, Check, Droplets, Fence, ShieldCheck, Zap } from "lucide-react"
import { ACILIYET_LABELS, ARIZA_DURUM_LABELS, ARIZA_DURUM_SIRASI, KATEGORI_LABELS } from "@/lib/apartman/data"
import { formatArizaDeletionDate, formatWhen } from "@/lib/apartman/format"
import type { Aciliyet, ArizaAlan, ArizaDurum, ArizaKaydi, ArizaKategori } from "@/lib/apartman/types"
import { cn } from "@/lib/utils"

export const KATEGORI_ICONS: Record<ArizaKategori, typeof Zap> = {
  elektrik: Zap,
  su: Droplets,
  asansor: ArrowUpDown,
  ortakAlan: Fence,
}

export function KategoriIcon({ kategori, className }: { kategori: ArizaKategori; className?: string }) {
  const Icon = KATEGORI_ICONS[kategori]
  return (
    <span
      className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-foreground", className)}
      title={KATEGORI_LABELS[kategori]}
    >
      <Icon className="size-4" aria-hidden="true" />
    </span>
  )
}

const ACILIYET_CLASS: Record<Aciliyet, string> = {
  dusuk: "border-border bg-muted text-muted-foreground",
  normal: "border-warning/40 bg-warning/10 text-warning-ink",
  acil: "border-destructive/40 bg-destructive/10 text-destructive",
}

export function AciliyetBadge({ aciliyet }: { aciliyet: Aciliyet }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold",
        ACILIYET_CLASS[aciliyet],
      )}
    >
      {aciliyet === "acil" && <span className="size-1.5 rounded-full bg-destructive" aria-hidden="true" />}
      {ACILIYET_LABELS[aciliyet]}
      <span className="sr-only"> aciliyet</span>
    </span>
  )
}

export function AlanChip({ alan }: { alan: ArizaAlan }) {
  return (
    <span className="rounded border border-border px-1.5 py-px text-[11px] font-medium text-muted-foreground">
      {alan === "daire" ? "Daire içi" : "Ortak alan"}
    </span>
  )
}

function stepTime(ariza: ArizaKaydi, step: ArizaDurum) {
  const ts = step === "acildi" ? ariza.createdAt : step === "atandi" ? ariza.assignedAt : ariza.resolvedAt
  return ts ? formatWhen(ts) : null
}

/** Three-step progress: Açıldı → Usta Atandı → Çözüldü. */
export function ArizaStepper({ ariza, compact }: { ariza: ArizaKaydi; compact?: boolean }) {
  const current = ARIZA_DURUM_SIRASI.indexOf(ariza.durum)

  return (
    <ol className="flex items-start" aria-label={`İş durumu: ${ARIZA_DURUM_LABELS[ariza.durum]}`}>
      {ARIZA_DURUM_SIRASI.map((step, i) => {
        const done = i < current || ariza.durum === "cozuldu"
        const active = i === current && ariza.durum !== "cozuldu"
        const time = compact ? null : stepTime(ariza, step)
        return (
          <li
            key={step}
            className="relative flex flex-1 flex-col items-center gap-1.5 text-center"
            aria-current={i === current ? "step" : undefined}
          >
            {i > 0 && (
              <span
                className={cn(
                  "absolute top-2.5 right-1/2 h-0.5 w-full -translate-y-1/2",
                  i <= current ? "bg-primary" : "bg-border",
                )}
                aria-hidden="true"
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-5 items-center justify-center rounded-full border-2 bg-card",
                done && "border-primary bg-primary text-primary-foreground",
                active && "border-warning text-warning-ink",
                !done && !active && "border-border text-muted-foreground",
              )}
              aria-hidden="true"
            >
              {done ? <Check className="size-3" strokeWidth={3} /> : <span className={cn("size-1.5 rounded-full", active ? "bg-warning" : "bg-border")} />}
            </span>
            <span
              className={cn(
                "text-xs leading-tight",
                done || active ? "font-semibold text-foreground" : "text-muted-foreground",
                active && "text-warning-ink",
              )}
            >
              {ARIZA_DURUM_LABELS[step]}
            </span>
            {time && <span className="font-mono text-[10px] leading-none text-muted-foreground">{time}</span>}
          </li>
        )
      })}
    </ol>
  )
}

export function ArizaPrivacyNote({ ariza, className }: { ariza: ArizaKaydi; className?: string }) {
  const who =
    ariza.alan === "daire"
      ? "Sadece bildiren daire sakini ve yönetici · güvenlik göremez"
      : "Bildiren sakin ve yönetici · güvenlik yalnızca özetini görür"
  return (
    <p className={cn("flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground", className)}>
      <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
      <span>
        <span className="font-semibold text-foreground">Kim görür?</span> {who} —{" "}
        {ariza.resolvedAt ? (
          <>
            1 yıl sonra otomatik silinir
            <span className="whitespace-nowrap"> ({formatArizaDeletionDate(ariza.resolvedAt)})</span>
          </>
        ) : (
          "iş kapandıktan 1 yıl sonra otomatik silinir"
        )}
      </span>
    </p>
  )
}

const ACILIYET_RANK: Record<Aciliyet, number> = { acil: 0, normal: 1, dusuk: 2 }
const DURUM_RANK: Record<ArizaDurum, number> = { acildi: 0, atandi: 1, cozuldu: 2 }

export function sortArizalar(list: ArizaKaydi[]) {
  return [...list].sort(
    (a, b) =>
      DURUM_RANK[a.durum] - DURUM_RANK[b.durum] ||
      ACILIYET_RANK[a.aciliyet] - ACILIYET_RANK[b.aciliyet] ||
      b.createdAt - a.createdAt,
  )
}

export function openCountsByDaire(arizalar: ArizaKaydi[]) {
  const counts: Record<number, number> = {}
  for (const a of arizalar) {
    if (a.alan === "daire" && a.durum !== "cozuldu") counts[a.daireNo] = (counts[a.daireNo] ?? 0) + 1
  }
  return counts
}
