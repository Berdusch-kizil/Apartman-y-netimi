"use client"

import { ArrowDownToLine, ArrowUpFromLine, ShieldCheck } from "lucide-react"
import { KimGorur } from "@/components/panel/kim-gorur"
import { formatLongDay, formatRange, sortBySlot, toDateKey, TUR_LABELS } from "@/lib/apartman/tasinma"
import type { Rezervasyon } from "@/lib/apartman/types"
import { cn } from "@/lib/utils"

export function PlanliTasinmalar({ rezervasyonlar }: { rezervasyonlar: Rezervasyon[] }) {
  const today = toDateKey(new Date())
  const now = new Date()
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const bugun = sortBySlot(rezervasyonlar.filter((r) => r.durum === "onaylandi" && r.tarih === today))
  const yaklasan = sortBySlot(rezervasyonlar.filter((r) => r.durum === "onaylandi" && r.tarih > today)).slice(0, 4)

  return (
    <section aria-labelledby="planli-baslik" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id="planli-baslik" className="text-base font-semibold text-foreground">
            Bugünkü Planlı Taşınmalar
          </h2>
          <p className="text-sm text-muted-foreground">{formatLongDay(today)} · yalnızca yönetici onaylı saatler</p>
        </div>
        <KimGorur category="tasinma" currentRole="guvenlik" />
      </div>

      {bugun.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          Bugün planlı taşınma yok.
        </p>
      ) : (
        <ol className="flex flex-col" aria-live="polite">
          {bugun.map((r) => {
            const durum = nowMin >= r.bitis ? "bitti" : nowMin >= r.baslangic ? "suruyor" : "planli"
            const TurIcon = r.tur === "giris" ? ArrowDownToLine : ArrowUpFromLine
            return (
              <li
                key={r.id}
                className={cn(
                  "flex items-center gap-3 border-l-2 py-2.5 pl-3",
                  durum === "suruyor" ? "border-primary" : "border-border",
                  durum === "bitti" && "opacity-60",
                )}
              >
                <span className="w-24 shrink-0 font-mono text-sm font-semibold text-foreground">{formatRange(r)}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-medium text-foreground">Daire {r.daireNo}</span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <TurIcon className="size-3" aria-hidden="true" />
                    {TUR_LABELS[r.tur]} · nakliye asansörü + arka kapı
                  </span>
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold",
                    durum === "suruyor"
                      ? "bg-primary text-primary-foreground"
                      : durum === "bitti"
                        ? "bg-muted text-muted-foreground"
                        : "bg-primary/10 text-primary",
                  )}
                >
                  {durum === "suruyor" ? "Şu an" : durum === "bitti" ? "Tamamlandı" : "Planlı"}
                </span>
              </li>
            )
          })}
        </ol>
      )}

      {yaklasan.length > 0 && (
        <div className="flex flex-col gap-1.5 border-t border-border pt-3">
          <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Sonraki onaylı günler</h3>
          <ul className="flex flex-col gap-1">
            {yaklasan.map((r) => (
              <li key={r.id} className="flex justify-between gap-2 text-sm">
                <span className="text-muted-foreground">{formatLongDay(r.tarih)}</span>
                <span className="font-mono text-foreground">
                  {formatRange(r)} · D{r.daireNo}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
        Onay bekleyen veya reddedilen talepler, sakin isimleri ve nakliye firması bilgisi güvenliğe gösterilmez.
      </p>
    </section>
  )
}
