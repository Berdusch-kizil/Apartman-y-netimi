"use client"

import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, Check, Trash2, X } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { KimGorur } from "@/components/panel/kim-gorur"
import { Button } from "@/components/ui/button"
import { SAKIN_DAIRE_NO } from "@/lib/apartman/data"
import { formatWhen } from "@/lib/apartman/format"
import { actions } from "@/lib/apartman/store"
import {
  findConflicts,
  formatLongDay,
  formatRange,
  REZ_DURUM_LABELS,
  retentionEnd,
  sortBySlot,
  toDateKey,
  TUR_LABELS,
} from "@/lib/apartman/tasinma"
import type { Rezervasyon, RezervasyonDurum, Role } from "@/lib/apartman/types"
import { cn } from "@/lib/utils"

type Filter = "aktif" | RezervasyonDurum | "tumu"

const DURUM_CLASS: Record<RezervasyonDurum, string> = {
  bekliyor: "bg-warning/10 text-warning-ink",
  onaylandi: "bg-primary/10 text-primary",
  reddedildi: "bg-muted text-muted-foreground",
}

const fullDay = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" })

export function RezervasyonListesi({
  role,
  rezervasyonlar,
}: {
  role: Extract<Role, "sakin" | "yonetici">
  rezervasyonlar: Rezervasyon[]
}) {
  const [filter, setFilter] = useState<Filter>(role === "yonetici" ? "bekliyor" : "aktif")
  const today = toDateKey(new Date())
  const scoped = role === "sakin" ? rezervasyonlar.filter((r) => r.daireNo === SAKIN_DAIRE_NO) : rezervasyonlar
  const isActive = (r: Rezervasyon) => r.durum !== "reddedildi" && r.tarih >= today

  const counts = {
    aktif: scoped.filter(isActive).length,
    bekliyor: scoped.filter((r) => r.durum === "bekliyor").length,
    onaylandi: scoped.filter((r) => r.durum === "onaylandi").length,
    reddedildi: scoped.filter((r) => r.durum === "reddedildi").length,
    tumu: scoped.length,
  } satisfies Record<Filter, number>

  const filters: { key: Filter; label: string }[] =
    role === "yonetici"
      ? [
          { key: "bekliyor", label: "Onay bekleyen" },
          { key: "onaylandi", label: "Onaylı" },
          { key: "reddedildi", label: "Reddedilen" },
          { key: "tumu", label: "Tümü" },
        ]
      : [
          { key: "aktif", label: "Yaklaşan" },
          { key: "tumu", label: "Tümü" },
        ]

  const visible = sortBySlot(
    scoped.filter((r) => (filter === "tumu" ? true : filter === "aktif" ? isActive(r) : r.durum === filter)),
  )

  function respond(r: Rezervasyon, durum: "onaylandi" | "reddedildi") {
    const ok = actions.respondRezervasyon(r.id, durum)
    if (!ok) {
      toast.error("Onaylanamadı", { description: "Bu aralıkta zaten onaylı bir taşınma var." })
      return
    }
    toast.success(durum === "onaylandi" ? "Rezervasyon onaylandı" : "Rezervasyon reddedildi", {
      description:
        durum === "onaylandi"
          ? `Daire ${r.daireNo} · ${formatRange(r)} güvenliğin planlı taşınmalar listesine eklendi.`
          : `Daire ${r.daireNo} bilgilendirildi; saat aralığı boşaltıldı.`,
    })
  }

  return (
    <section aria-labelledby="rez-liste-baslik" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id="rez-liste-baslik" className="text-base font-semibold text-foreground">
            {role === "sakin" ? "Rezervasyonlarınız" : "Rezervasyon talepleri"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {role === "sakin"
              ? "Yalnızca dairenizin talepleri."
              : "Onaylanan saatler güvenliğin ekranına otomatik düşer."}
          </p>
        </div>
        <KimGorur category="tasinma" currentRole={role} />
      </div>

      <div className="-mx-1 overflow-x-auto px-1">
        <div role="group" aria-label="Duruma göre filtrele" className="flex w-max gap-1.5">
          {filters.map((f) => {
            const active = filter === f.key
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                aria-pressed={active}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  active
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {f.label}
                <span className={cn("font-mono", active ? "text-background/70" : "text-muted-foreground")}>{counts[f.key]}</span>
              </button>
            )
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          {role === "sakin" && filter === "aktif" ? "Yaklaşan rezervasyonunuz yok." : "Bu filtrede kayıt yok."}
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5" aria-live="polite">
          {visible.map((r) => {
            const pending = r.durum === "bekliyor"
            const approvedClash = pending ? findConflicts(rezervasyonlar, r, "onaylandi") : []
            const pendingClash = pending ? findConflicts(rezervasyonlar, r, "bekliyor") : []
            const TurIcon = r.tur === "giris" ? ArrowDownToLine : ArrowUpFromLine
            return (
              <li
                key={r.id}
                className="flex animate-in flex-col gap-3 rounded-lg border border-border p-3 fade-in-0 slide-in-from-top-1"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex w-14 shrink-0 flex-col items-center rounded-md bg-muted py-1.5">
                      <span className="font-mono text-[10px] text-muted-foreground">DAİRE</span>
                      <span className="font-mono text-lg leading-none font-semibold text-foreground">
                        {String(r.daireNo).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <p className="font-mono text-sm font-semibold text-foreground">{formatRange(r)}</p>
                      <p className="text-sm text-muted-foreground">{formatLongDay(r.tarih)}</p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <TurIcon className="size-3" aria-hidden="true" />
                        {TUR_LABELS[r.tur]} · Talep {formatWhen(r.createdAt)}
                      </p>
                    </div>
                  </div>
                  <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold", DURUM_CLASS[r.durum])}>
                    {REZ_DURUM_LABELS[r.durum]}
                  </span>
                </div>

                {role === "yonetici" && (approvedClash.length > 0 || pendingClash.length > 0) && (
                  <p
                    className={cn(
                      "flex items-start gap-1.5 rounded-md px-2.5 py-2 text-xs",
                      approvedClash.length > 0 ? "bg-destructive/5 text-destructive" : "bg-warning/10 text-warning-ink",
                    )}
                  >
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                    {approvedClash.length > 0
                      ? `Çakışma: Daire ${approvedClash.map((c) => `${c.daireNo} (${formatRange(c)})`).join(", ")} zaten onaylı. Onaylamak için önce bu talebi reddedin veya sakinle yeni saat belirleyin.`
                      : `Çakışma: Daire ${pendingClash.map((c) => `${c.daireNo} (${formatRange(c)})`).join(", ")} aynı saate talep etti. Yalnızca biri onaylanabilir.`}
                  </p>
                )}

                {role === "yonetici" && pending && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      disabled={approvedClash.length > 0}
                      onClick={() => respond(r, "onaylandi")}
                    >
                      <Check data-icon="inline-start" aria-hidden="true" />
                      Onayla
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => respond(r, "reddedildi")}>
                      <X data-icon="inline-start" aria-hidden="true" />
                      Reddet
                    </Button>
                  </div>
                )}

                {role === "sakin" && (
                  <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5 text-xs text-muted-foreground">
                    <span>{fullDay.format(retentionEnd(r))} tarihinde otomatik silinir</span>
                    {pending && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-muted-foreground"
                        onClick={() => {
                          actions.cancelRezervasyon(r.id, SAKIN_DAIRE_NO)
                          toast("Talep geri çekildi")
                        }}
                      >
                        <Trash2 data-icon="inline-start" aria-hidden="true" />
                        Geri çek
                      </Button>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
