"use client"

import { CheckCircle2, HandHelping, MapPin, Phone, ShieldCheck } from "lucide-react"
import { useState } from "react"
import { KimGorur } from "@/components/panel/kim-gorur"
import { Button } from "@/components/ui/button"
import {
  SAKIN_DAIRE_NO,
  TOPLANMA_ALANI,
  YOKLAMA_DURUM_LABELS,
  YOKLAMA_KONUM_LABELS,
} from "@/lib/apartman/data"
import { formatTime } from "@/lib/apartman/format"
import { actions } from "@/lib/apartman/store"
import type { Yoklama, YoklamaDurum, YoklamaKonum } from "@/lib/apartman/types"
import { cn } from "@/lib/utils"

const DURUMLAR: { key: YoklamaDurum; icon: typeof ShieldCheck; hint: string }[] = [
  { key: "guvende", icon: ShieldCheck, hint: "Yaralanmadım, durumum iyi" },
  { key: "yardim", icon: HandHelping, hint: "Güvenlik dairenize yönlendirilir" },
]

const KONUMLAR: YoklamaKonum[] = ["binaIci", "toplanma", "binaDisi"]

export function YoklamaTeyitKarti({ yoklama }: { yoklama: Yoklama }) {
  const mevcut = yoklama.yanitlar[SAKIN_DAIRE_NO]
  const [duzenle, setDuzenle] = useState(false)
  const [durum, setDurum] = useState<YoklamaDurum | null>(mevcut?.durum ?? null)
  const [konum, setKonum] = useState<YoklamaKonum | null>(mevcut?.konum ?? null)

  const formAcik = !mevcut || duzenle

  function gonder() {
    if (!durum || !konum) return
    actions.respondYoklama(SAKIN_DAIRE_NO, durum, konum)
    setDuzenle(false)
  }

  if (!formAcik && mevcut) {
    const yardim = mevcut.durum === "yardim"
    return (
      <section
        aria-labelledby="yoklama-teyit-baslik"
        aria-live="polite"
        className={cn(
          "flex flex-col gap-3 rounded-xl border-2 bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5",
          yardim ? "border-destructive/50" : "border-primary/50",
        )}
      >
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-full",
              yardim ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary",
            )}
          >
            {yardim ? <HandHelping className="size-5" aria-hidden="true" /> : <CheckCircle2 className="size-5" aria-hidden="true" />}
          </span>
          <div className="flex flex-col gap-0.5">
            <h2 id="yoklama-teyit-baslik" className="text-base font-semibold text-foreground">
              Yanıtınız iletildi · {YOKLAMA_DURUM_LABELS[mevcut.durum]}
            </h2>
            <p className="text-sm text-muted-foreground">
              {YOKLAMA_KONUM_LABELS[mevcut.konum]} · {formatTime(mevcut.respondedAt)}
              {yardim ? " · Güvenlik ekibi bilgilendirildi, mümkünse olduğunuz yerde kalın." : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <KimGorur category="deprem" currentRole="sakin" />
          <Button variant="outline" size="sm" onClick={() => setDuzenle(true)}>
            Durumu güncelle
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section
      aria-labelledby="yoklama-teyit-baslik"
      className="flex flex-col gap-5 rounded-xl border-2 border-warning/60 bg-card p-4 shadow-sm sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-warning/15 text-warning-ink">
            <MapPin className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <p className="font-mono text-xs font-medium uppercase tracking-wide text-warning-ink">
              Deprem yoklaması · {formatTime(yoklama.startedAt)}
            </p>
            <h2 id="yoklama-teyit-baslik" className="text-lg font-semibold text-balance text-foreground">
              Durumunuzu bildirin, Daire {SAKIN_DAIRE_NO}
            </h2>
            <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
              Yönetim bina genelinde yoklama başlattı. İki kısa seçim yeterli. Toplanma alanı: {TOPLANMA_ALANI}.
            </p>
          </div>
        </div>
        <KimGorur category="deprem" currentRole="sakin" />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium text-foreground">1. Durumunuz</legend>
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Durumunuz">
          {DURUMLAR.map(({ key, icon: Icon, hint }) => {
            const secili = durum === key
            const yardim = key === "yardim"
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={secili}
                onClick={() => setDurum(key)}
                className={cn(
                  "flex min-h-16 items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  secili
                    ? yardim
                      ? "border-destructive bg-destructive/10"
                      : "border-primary bg-primary/10"
                    : "border-border bg-card hover:bg-muted",
                )}
              >
                <Icon
                  className={cn("size-6 shrink-0", yardim ? "text-destructive" : "text-primary")}
                  aria-hidden="true"
                />
                <span className="flex flex-col">
                  <span className="text-base font-semibold text-foreground">{YOKLAMA_DURUM_LABELS[key]}</span>
                  <span className="text-xs text-muted-foreground">{hint}</span>
                </span>
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium text-foreground">2. Konumunuz</legend>
        <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Konumunuz">
          {KONUMLAR.map((k) => {
            const secili = konum === k
            return (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={secili}
                onClick={() => setKonum(k)}
                className={cn(
                  "flex min-h-11 items-center justify-center rounded-lg border-2 px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  secili ? "border-foreground bg-foreground text-background" : "border-border bg-card text-foreground hover:bg-muted",
                )}
              >
                {YOKLAMA_KONUM_LABELS[k]}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Phone className="size-3.5 shrink-0" aria-hidden="true" />
          Hayati tehlike varsa doğrudan 112&apos;yi arayın. Sağlık bilgisi istenmez.
        </p>
        <div className="flex gap-2">
          {mevcut && (
            <Button variant="ghost" onClick={() => setDuzenle(false)}>
              Vazgeç
            </Button>
          )}
          <Button
            onClick={gonder}
            disabled={!durum || !konum}
            variant={durum === "yardim" ? "destructive" : "default"}
            className="min-w-40"
          >
            {durum === "yardim" ? "Yardım talebini gönder" : "Yanıtı gönder"}
          </Button>
        </div>
      </div>
    </section>
  )
}
