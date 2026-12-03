import { HardHat } from "lucide-react"
import { KimGorur } from "@/components/panel/kim-gorur"
import { KATEGORI_LABELS, USTALAR } from "@/lib/apartman/data"
import type { ArizaKaydi } from "@/lib/apartman/types"

export function UstaHavuzu({ arizalar }: { arizalar: ArizaKaydi[] }) {
  const atamaBekleyen = arizalar.filter((a) => a.durum === "acildi")
  const acil = atamaBekleyen.filter((a) => a.aciliyet === "acil").length

  return (
    <section aria-labelledby="usta-havuzu-baslik" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <HardHat className="size-4" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-0.5">
            <h2 id="usta-havuzu-baslik" className="text-base font-semibold text-foreground">
              Usta havuzu
            </h2>
            <p className="text-sm text-muted-foreground">Anlaşmalı {USTALAR.length} usta · aktif iş yükü</p>
          </div>
        </div>
        <KimGorur category="usta" currentRole="yonetici" />
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
        <span className="flex flex-col">
          <span className="text-sm font-medium text-foreground">Usta ataması bekleyen</span>
          {acil > 0 && <span className="text-xs font-medium text-destructive">{acil} acil kayıt</span>}
        </span>
        <span className="font-mono text-2xl font-semibold text-foreground">{atamaBekleyen.length}</span>
      </div>

      <ul className="flex flex-col divide-y divide-border">
        {USTALAR.map((u) => {
          const aktif = arizalar.filter((a) => a.ustaId === u.id && a.durum === "atandi").length
          return (
            <li key={u.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-xs font-semibold text-foreground">
                {u.ad
                  .split(" ")
                  .map((p) => p[0])
                  .join("")}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-foreground">{u.ad}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {u.firma} · {u.uzmanlik.map((k) => KATEGORI_LABELS[k]).join(", ")}
                </span>
              </span>
              <span className="flex flex-col items-end">
                <span className="font-mono text-sm font-semibold text-foreground">{aktif}</span>
                <span className="text-[11px] text-muted-foreground">aktif iş</span>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
