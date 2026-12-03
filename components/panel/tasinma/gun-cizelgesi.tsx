import { ACILIS_SAAT, formatMinutes, KAPANIS_SAAT } from "@/lib/apartman/tasinma"
import { cn } from "@/lib/utils"

export type CizelgeTone = "onaylandi" | "bekliyor" | "kendi"

export interface CizelgeBlok {
  id: string
  baslangic: number
  bitis: number
  label: string
  tone: CizelgeTone
}

const START = ACILIS_SAAT * 60
const SPAN = (KAPANIS_SAAT - ACILIS_SAAT) * 60
const HOURS = Array.from({ length: KAPANIS_SAAT - ACILIS_SAAT + 1 }, (_, i) => ACILIS_SAAT + i)

function pos(baslangic: number, bitis: number) {
  return { left: `${((baslangic - START) / SPAN) * 100}%`, width: `${((bitis - baslangic) / SPAN) * 100}%` }
}

const TONE_CLASS: Record<CizelgeTone, string> = {
  onaylandi: "border-primary/40 bg-primary/15 text-primary",
  bekliyor: "border-warning/50 bg-warning/10 text-warning-ink [background-image:repeating-linear-gradient(135deg,transparent_0_6px,color-mix(in_oklab,var(--warning)_14%,transparent)_6px_12px)]",
  kendi: "border-foreground/30 bg-foreground/10 text-foreground",
}

/** Elevator day strip, 08:00–20:00. Positioning is absolute because blocks map to time, not flow. */
export function GunCizelgesi({
  bloklar,
  aday,
  caption,
  compact,
}: {
  bloklar: CizelgeBlok[]
  aday?: { baslangic: number; bitis: number; cakisma: boolean } | null
  caption: string
  compact?: boolean
}) {
  return (
    <figure className={cn("flex flex-col", compact ? "gap-1" : "gap-2")}>
      <div
        className={cn("relative overflow-hidden rounded-lg border border-border bg-muted", compact ? "h-8" : "h-14")}
      >
        {HOURS.slice(1, -1).map((h) => (
          <span
            key={h}
            aria-hidden="true"
            className="absolute inset-y-0 w-px bg-border"
            style={{ left: `${((h * 60 - START) / SPAN) * 100}%` }}
          />
        ))}
        {bloklar.map((b) => (
          <div
            key={b.id}
            className={cn(
              "absolute flex items-center overflow-hidden rounded-md border px-1.5 text-[11px] font-semibold",
              compact ? "inset-y-1" : "inset-y-1.5",
              TONE_CLASS[b.tone],
            )}
            style={pos(b.baslangic, b.bitis)}
            title={`${b.label} · ${formatMinutes(b.baslangic)}–${formatMinutes(b.bitis)}`}
          >
            <span className="truncate">{b.label}</span>
          </div>
        ))}
        {aday && (
          <div
            aria-hidden="true"
            className={cn(
              "absolute inset-y-0.5 rounded-md border-2 border-dashed",
              aday.cakisma ? "border-destructive bg-destructive/10" : "border-foreground bg-card/40",
            )}
            style={pos(aday.baslangic, aday.bitis)}
          />
        )}
      </div>
      <div
        className={cn("relative h-4 font-mono text-[10px] text-muted-foreground", compact && "hidden")}
        aria-hidden="true"
      >
        {HOURS.filter((h) => h % 2 === 0).map((h) => (
          <span
            key={h}
            className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
            style={{ left: `${((h * 60 - START) / SPAN) * 100}%` }}
          >
            {String(h).padStart(2, "0")}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  )
}

export function CizelgeLejant({ showKendi }: { showKendi?: boolean }) {
  const items: { tone: CizelgeTone; label: string }[] = [
    { tone: "onaylandi", label: "Onaylı" },
    { tone: "bekliyor", label: "Onay bekliyor" },
    ...(showKendi ? [{ tone: "kendi" as const, label: "Sizin" }] : []),
  ]
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Çizelge açıklaması">
      {items.map((i) => (
        <li key={i.tone} className="flex items-center gap-1.5">
          <span className={cn("size-3 rounded-sm border", TONE_CLASS[i.tone])} aria-hidden="true" />
          {i.label}
        </li>
      ))}
    </ul>
  )
}
