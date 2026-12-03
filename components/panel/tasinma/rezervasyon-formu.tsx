"use client"

import { AlertTriangle, CalendarPlus, Truck } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { KimGorur } from "@/components/panel/kim-gorur"
import { CizelgeLejant, GunCizelgesi, type CizelgeBlok } from "@/components/panel/tasinma/gun-cizelgesi"
import { Button } from "@/components/ui/button"
import { SAKIN_DAIRE_NO } from "@/lib/apartman/data"
import { actions } from "@/lib/apartman/store"
import {
  BASLANGIC_SAATLERI,
  dateKeyOffset,
  findConflicts,
  formatDay,
  formatLongDay,
  formatMinutes,
  formatRange,
  formatWeekday,
  KAPANIS_SAAT,
  SURELER,
  TUR_LABELS,
} from "@/lib/apartman/tasinma"
import type { Rezervasyon, TasinmaTuru } from "@/lib/apartman/types"
import { cn } from "@/lib/utils"

const GUN_SAYISI = 7
const TURLER: TasinmaTuru[] = ["giris", "cikis"]

const chip =
  "flex cursor-pointer items-center justify-center rounded-lg border text-sm font-medium transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring has-disabled:cursor-not-allowed has-disabled:opacity-40"
const chipOn = "border-primary bg-primary/5 text-primary"
const chipOff = "border-border bg-card text-muted-foreground hover:text-foreground"

export function RezervasyonFormu({ rezervasyonlar }: { rezervasyonlar: Rezervasyon[] }) {
  const gunler = useMemo(() => Array.from({ length: GUN_SAYISI }, (_, i) => dateKeyOffset(i)), [])
  const [tarih, setTarih] = useState(gunler[0])
  const [saat, setSaat] = useState(10)
  const [sure, setSure] = useState(2)
  const [tur, setTur] = useState<TasinmaTuru>("giris")

  const nowHour = new Date().getHours()
  const isToday = tarih === gunler[0]
  const effectiveSure = Math.min(sure, KAPANIS_SAAT - saat)
  const aday = { tarih, baslangic: saat * 60, bitis: (saat + effectiveSure) * 60 }
  const conflicts = findConflicts(rezervasyonlar, aday)
  const gecmis = isToday && saat <= nowHour
  const blocked = conflicts.length > 0 || gecmis

  const bloklar: CizelgeBlok[] = rezervasyonlar
    .filter((r) => r.tarih === tarih && r.durum !== "reddedildi")
    .map((r) => ({
      id: r.id,
      baslangic: r.baslangic,
      bitis: r.bitis,
      label: r.daireNo === SAKIN_DAIRE_NO ? "Sizin" : "Dolu",
      tone: r.daireNo === SAKIN_DAIRE_NO ? "kendi" : r.durum === "onaylandi" ? "onaylandi" : "bekliyor",
    }))

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (blocked) return
    const result = actions.createRezervasyon({ daireNo: SAKIN_DAIRE_NO, ...aday, tur })
    if (!result.ok) {
      toast.error("Bu saat aralığı az önce doldu", { description: "Lütfen başka bir saat seçin." })
      return
    }
    toast.success("Rezervasyon talebiniz gönderildi", {
      description: `${formatLongDay(tarih)} · ${formatRange(aday)} · Yönetici onayı bekleniyor.`,
    })
  }

  return (
    <section aria-labelledby="rez-form-baslik" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Truck className="size-4" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-0.5">
            <h2 id="rez-form-baslik" className="text-base font-semibold text-foreground">
              Nakliye asansörü rezervasyonu
            </h2>
            <p className="text-sm text-muted-foreground">
              Daire {SAKIN_DAIRE_NO} adına · asansör 08:00–20:00 arası kullanılabilir.
            </p>
          </div>
        </div>
        <KimGorur category="tasinma" currentRole="sakin" />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <fieldset className="flex flex-col">
          <legend className="mb-1.5 text-sm font-medium text-foreground">Gün</legend>
          <div className="-mx-1 overflow-x-auto px-1 pb-1">
            <div className="grid w-max grid-cols-7 gap-2 sm:w-full">
              {gunler.map((g, i) => {
                const checked = tarih === g
                const dolu = rezervasyonlar.some((r) => r.tarih === g && r.durum !== "reddedildi")
                return (
                  <label key={g} className={cn(chip, "min-w-16 flex-col gap-0.5 px-2 py-2", checked ? chipOn : chipOff)}>
                    <input type="radio" name="gun" value={g} checked={checked} onChange={() => setTarih(g)} className="sr-only" />
                    <span className="text-[11px] font-normal uppercase tracking-wide">
                      {i === 0 ? "Bugün" : i === 1 ? "Yarın" : formatWeekday(g)}
                    </span>
                    <span className="font-semibold">{formatDay(g)}</span>
                    <span
                      className={cn("size-1 rounded-full", dolu ? "bg-warning" : "bg-transparent")}
                      aria-label={dolu ? "Bu günde rezervasyon var" : undefined}
                    />
                  </label>
                )
              })}
            </div>
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-sm font-medium text-foreground">{formatLongDay(tarih)}</p>
            <CizelgeLejant showKendi />
          </div>
          <GunCizelgesi
            bloklar={bloklar}
            aday={{ ...aday, cakisma: blocked }}
            caption={`${formatLongDay(tarih)} için ${bloklar.length} dolu saat aralığı.`}
          />
        </div>

        <fieldset className="flex flex-col">
          <legend className="mb-1.5 text-sm font-medium text-foreground">Başlangıç saati</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {BASLANGIC_SAATLERI.map((h) => {
              const checked = saat === h
              const disabled = isToday && h <= nowHour
              return (
                <label key={h} className={cn(chip, "h-9 font-mono", checked ? chipOn : chipOff)}>
                  <input
                    type="radio"
                    name="saat"
                    value={h}
                    checked={checked}
                    disabled={disabled}
                    onChange={() => setSaat(h)}
                    className="sr-only"
                  />
                  {formatMinutes(h * 60)}
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <fieldset className="flex flex-col">
            <legend className="mb-1.5 text-sm font-medium text-foreground">Süre</legend>
            <div className="grid grid-cols-4 gap-1 rounded-lg border border-border bg-muted p-1">
              {SURELER.map((s) => {
                const checked = effectiveSure === s
                const disabled = saat + s > KAPANIS_SAAT
                return (
                  <label
                    key={s}
                    className={cn(
                      "flex cursor-pointer items-center justify-center rounded-md py-1.5 text-sm font-medium transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring has-disabled:cursor-not-allowed has-disabled:opacity-40",
                      checked ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <input
                      type="radio"
                      name="sure"
                      value={s}
                      checked={checked}
                      disabled={disabled}
                      onChange={() => setSure(s)}
                      className="sr-only"
                    />
                    {s} sa
                  </label>
                )
              })}
            </div>
          </fieldset>
          <fieldset className="flex flex-col">
            <legend className="mb-1.5 text-sm font-medium text-foreground">Taşınma yönü</legend>
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-muted p-1">
              {TURLER.map((t) => {
                const checked = tur === t
                return (
                  <label
                    key={t}
                    className={cn(
                      "flex cursor-pointer items-center justify-center rounded-md px-2 py-1.5 text-sm font-medium transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                      checked ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <input type="radio" name="tur" value={t} checked={checked} onChange={() => setTur(t)} className="sr-only" />
                    {t === "giris" ? "Geliş" : "Çıkış"}
                  </label>
                )
              })}
            </div>
          </fieldset>
        </div>

        <div aria-live="polite">
          {conflicts.length > 0 ? (
            <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
              <div className="flex flex-col gap-0.5 text-sm">
                <p className="font-semibold text-destructive">Saat çakışması: {formatRange(aday)} dolu</p>
                <p className="text-muted-foreground">
                  Bu aralıkta {conflicts.length === 1 ? "başka bir" : `${conflicts.length}`} rezervasyon var (
                  {conflicts.map((c) => formatRange(c)).join(", ")}). Asansör aynı anda tek taşınmaya ayrılır; lütfen
                  başka bir saat seçin.
                </p>
              </div>
            </div>
          ) : gecmis ? (
            <p role="alert" className="rounded-lg bg-destructive/5 px-3 py-2 text-sm text-destructive">
              Geçmiş bir saat seçilemez.
            </p>
          ) : (
            <p className="rounded-lg bg-primary/5 px-3 py-2 text-sm text-primary">
              {formatRange(aday)} uygun · {TUR_LABELS[tur]}
            </p>
          )}
        </div>

        <Button type="submit" size="lg" className="h-10 w-full" disabled={blocked}>
          <CalendarPlus data-icon="inline-start" aria-hidden="true" />
          Rezervasyon talebi gönder
        </Button>
        <p className="-mt-2 text-xs text-muted-foreground">
          Nakliye firması, plaka veya telefon istenmez. Talep yönetici onayından sonra güvenliğe iletilir.
        </p>
      </form>
    </section>
  )
}
