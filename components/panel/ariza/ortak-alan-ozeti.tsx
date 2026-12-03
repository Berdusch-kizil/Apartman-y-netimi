import { Lock, ShieldCheck } from "lucide-react"
import { AciliyetBadge, ArizaStepper, KategoriIcon, sortArizalar } from "@/components/panel/ariza/ariza-shared"
import { KimGorur } from "@/components/panel/kim-gorur"
import { KATEGORI_LABELS } from "@/lib/apartman/data"
import { formatWhen } from "@/lib/apartman/format"
import type { ArizaKaydi } from "@/lib/apartman/types"

/**
 * Security sees common-area faults only, stripped of the reporting flat, the free-text
 * description and the technician — just enough to know what is broken and whether it is handled.
 */
export function OrtakAlanOzeti({ arizalar }: { arizalar: ArizaKaydi[] }) {
  const ortak = sortArizalar(arizalar.filter((a) => a.alan === "ortak"))

  return (
    <section aria-labelledby="ortak-alan-baslik" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id="ortak-alan-baslik" className="text-base font-semibold text-foreground">
            Ortak alan arızaları
          </h2>
          <p className="text-sm text-muted-foreground">Özet görünüm · bildiren daire ve açıklama gizli.</p>
        </div>
        <KimGorur category="ariza" currentRole="guvenlik" />
      </div>

      {ortak.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          Ortak alanda kayıtlı arıza yok.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border" aria-live="polite">
          {ortak.map((a) => (
            <li key={a.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 md:flex-row md:items-center md:gap-6">
              <div className="flex min-w-0 items-center gap-3 md:w-64 md:shrink-0">
                <KategoriIcon kategori={a.kategori} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-semibold text-foreground">{KATEGORI_LABELS[a.kategori]}</span>
                  <span className="text-xs text-muted-foreground">{formatWhen(a.createdAt)}</span>
                </div>
                <AciliyetBadge aciliyet={a.aciliyet} />
              </div>
              <div className="min-w-0 flex-1">
                <ArizaStepper ariza={a} compact />
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="flex items-start gap-1.5 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span>
          <span className="font-semibold text-foreground">Kim görür?</span> Bu özet güvenlikle yalnızca bina güvenliği için
          paylaşılır — kayıtlar iş kapandıktan 1 yıl sonra otomatik silinir.
        </span>
      </p>
    </section>
  )
}

export function DaireIciKapali({ arizalar }: { arizalar: ArizaKaydi[] }) {
  const acikDaireIci = arizalar.filter((a) => a.alan === "daire" && a.durum !== "cozuldu").length

  return (
    <section aria-labelledby="daire-ici-baslik" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id="daire-ici-baslik" className="text-base font-semibold text-foreground">
            Daire içi arızalar
          </h2>
          <p className="text-sm text-muted-foreground">Güvenlik rolüne kapalıdır.</p>
        </div>
        <KimGorur category="ariza" currentRole="guvenlik" />
      </div>
      <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/60 p-4">
        <Lock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">Daire numarası, arıza açıklaması ve usta bilgisi görüntülenemez.</span>{" "}
          Bu kayıtlar yalnızca bildiren sakin ve yönetici içindir.
        </p>
      </div>
      <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
        <span className="text-sm text-muted-foreground">Açık daire içi kayıt (anonim sayı)</span>
        <span className="font-mono text-lg font-semibold text-foreground">{acikDaireIci}</span>
      </div>
    </section>
  )
}
