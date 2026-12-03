import { CizelgeLejant, GunCizelgesi } from "@/components/panel/tasinma/gun-cizelgesi"
import { dateKeyOffset, formatLongDay } from "@/lib/apartman/tasinma"
import type { Rezervasyon } from "@/lib/apartman/types"

export function HaftalikTakvim({
  rezervasyonlar,
  onlyApproved,
}: {
  rezervasyonlar: Rezervasyon[]
  onlyApproved?: boolean
}) {
  const gunler = Array.from({ length: 7 }, (_, i) => dateKeyOffset(i))
  const aktif = rezervasyonlar.filter((r) => (onlyApproved ? r.durum === "onaylandi" : r.durum !== "reddedildi"))

  return (
    <section aria-labelledby="haftalik-baslik" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-col gap-1">
        <h2 id="haftalik-baslik" className="text-base font-semibold text-foreground">
          Nakliye asansörü · 7 gün
        </h2>
        {onlyApproved ? (
          <p className="text-sm text-muted-foreground">Yalnızca onaylı saatler.</p>
        ) : (
          <CizelgeLejant />
        )}
      </div>
      <ul className="flex flex-col gap-3">
        {gunler.map((g) => {
          const bloklar = aktif
            .filter((r) => r.tarih === g)
            .map((r) => ({
              id: r.id,
              baslangic: r.baslangic,
              bitis: r.bitis,
              label: `D${r.daireNo}`,
              tone: r.durum === "onaylandi" ? ("onaylandi" as const) : ("bekliyor" as const),
            }))
          return (
            <li key={g} className="flex flex-col gap-1">
              <span className="text-xs font-medium text-foreground">{formatLongDay(g)}</span>
              <GunCizelgesi bloklar={bloklar} caption={`${formatLongDay(g)}: ${bloklar.length} rezervasyon.`} compact />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
