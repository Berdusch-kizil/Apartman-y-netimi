"use client"

import { Info, Plus, Wrench } from "lucide-react"
import { useId, useState } from "react"
import { toast } from "sonner"
import { KATEGORI_ICONS } from "@/components/panel/ariza/ariza-shared"
import { KimGorur } from "@/components/panel/kim-gorur"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  ACILIYET_HINTS,
  ACILIYET_LABELS,
  ALAN_LABELS,
  KATEGORI_LABELS,
  ORTAK_ZORUNLU,
  SAKIN_DAIRE_NO,
} from "@/lib/apartman/data"
import { actions } from "@/lib/apartman/store"
import type { Aciliyet, ArizaAlan, ArizaKategori } from "@/lib/apartman/types"
import { cn } from "@/lib/utils"

const KATEGORILER: ArizaKategori[] = ["elektrik", "su", "asansor", "ortakAlan"]
const ALANLAR: ArizaAlan[] = ["daire", "ortak"]
const ACILIYETLER: Aciliyet[] = ["dusuk", "normal", "acil"]
const MAX_LEN = 160
const LONG_NUMBER = /\d{10,}/

const tileBase =
  "flex cursor-pointer items-center rounded-lg border text-sm font-medium transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring has-disabled:cursor-not-allowed has-disabled:opacity-50"
const tileOn = "border-primary bg-primary/5 text-primary"
const tileOff = "border-border bg-card text-muted-foreground hover:text-foreground"

export function YeniArizaFormu() {
  const [kategori, setKategori] = useState<ArizaKategori>("elektrik")
  const [alan, setAlan] = useState<ArizaAlan>("daire")
  const [aciliyet, setAciliyet] = useState<Aciliyet>("normal")
  const [aciklama, setAciklama] = useState("")
  const [error, setError] = useState<string | null>(null)
  const descId = useId()
  const errorId = useId()
  const hintId = useId()

  const ortakZorunlu = ORTAK_ZORUNLU.includes(kategori)
  const effectiveAlan: ArizaAlan = ortakZorunlu ? "ortak" : alan

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const text = aciklama.trim()
    if (text.length < 5) {
      setError("Arızayı en az 5 karakterle kısaca tarif edin.")
      return
    }
    if (LONG_NUMBER.test(text)) {
      setError("Telefon veya kimlik numarası yazmayın. Usta, yönetim üzerinden sizinle iletişime geçer.")
      return
    }
    actions.createAriza({ daireNo: SAKIN_DAIRE_NO, kategori, alan: effectiveAlan, aciliyet, aciklama: text })
    toast.success("Arıza kaydınız açıldı", {
      description: `${KATEGORI_LABELS[kategori]} · ${ACILIYET_LABELS[aciliyet]} · Yönetici bilgilendirildi.`,
    })
    setAciklama("")
    setAciliyet("normal")
    setError(null)
  }

  return (
    <section aria-labelledby="yeni-ariza-baslik" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Wrench className="size-4" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-0.5">
            <h2 id="yeni-ariza-baslik" className="text-base font-semibold text-foreground">
              Yeni arıza kaydı
            </h2>
            <p className="text-sm text-muted-foreground">Daire {SAKIN_DAIRE_NO} adına bildirilir.</p>
          </div>
        </div>
        <KimGorur category="ariza" currentRole="sakin" />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <fieldset className="flex flex-col">
          <legend className="mb-1.5 text-sm font-medium text-foreground">Kategori</legend>
          <div className="grid grid-cols-2 gap-2">
            {KATEGORILER.map((k) => {
              const Icon = KATEGORI_ICONS[k]
              const checked = kategori === k
              return (
                <label key={k} className={cn(tileBase, "gap-2 px-3 py-2.5", checked ? tileOn : tileOff)}>
                  <input
                    type="radio"
                    name="kategori"
                    value={k}
                    checked={checked}
                    onChange={() => setKategori(k)}
                    className="sr-only"
                  />
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  {KATEGORI_LABELS[k]}
                </label>
              )
            })}
          </div>
        </fieldset>

        <fieldset className="flex flex-col" aria-describedby={ortakZorunlu ? hintId : undefined}>
          <legend className="mb-1.5 text-sm font-medium text-foreground">Konum</legend>
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-muted p-1">
            {ALANLAR.map((a) => {
              const checked = effectiveAlan === a
              const disabled = ortakZorunlu && a === "daire"
              return (
                <label
                  key={a}
                  className={cn(
                    "flex cursor-pointer items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring has-disabled:cursor-not-allowed has-disabled:opacity-50",
                    checked ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <input
                    type="radio"
                    name="alan"
                    value={a}
                    checked={checked}
                    disabled={disabled}
                    onChange={() => setAlan(a)}
                    className="sr-only"
                  />
                  {ALAN_LABELS[a]}
                </label>
              )
            })}
          </div>
          <p id={hintId} className="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
            {ortakZorunlu
              ? `${KATEGORI_LABELS[kategori]} arızaları her zaman ortak alan kaydıdır; güvenlik özetini görür.`
              : effectiveAlan === "daire"
                ? "Daire içi kayıtlar güvenliğe kapalıdır."
                : "Ortak alan kayıtlarının özeti güvenlikle paylaşılır."}
          </p>
        </fieldset>

        <fieldset className="flex flex-col">
          <legend className="mb-1.5 text-sm font-medium text-foreground">Aciliyet</legend>
          <div className="grid grid-cols-3 gap-2">
            {ACILIYETLER.map((a) => {
              const checked = aciliyet === a
              return (
                <label
                  key={a}
                  className={cn(
                    tileBase,
                    "flex-col gap-0.5 px-2 py-2 text-center",
                    checked
                      ? a === "acil"
                        ? "border-destructive bg-destructive/5 text-destructive"
                        : tileOn
                      : tileOff,
                  )}
                >
                  <input
                    type="radio"
                    name="aciliyet"
                    value={a}
                    checked={checked}
                    onChange={() => setAciliyet(a)}
                    className="sr-only"
                  />
                  {ACILIYET_LABELS[a]}
                  <span className="text-[11px] font-normal leading-tight text-muted-foreground">{ACILIYET_HINTS[a]}</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between">
            <Label htmlFor={descId}>Kısa açıklama</Label>
            <span className="font-mono text-[11px] text-muted-foreground" aria-hidden="true">
              {aciklama.length}/{MAX_LEN}
            </span>
          </div>
          <Textarea
            id={descId}
            value={aciklama}
            onChange={(e) => setAciklama(e.target.value)}
            maxLength={MAX_LEN}
            rows={3}
            placeholder="Örn. Mutfak prizi çalışmıyor, sigorta atmıyor."
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className="min-h-20 bg-card"
          />
          <p className="text-xs text-muted-foreground">Telefon, kimlik veya sağlık bilgisi yazmayın.</p>
        </div>

        {error && (
          <p id={errorId} role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="h-10 w-full">
          <Plus data-icon="inline-start" aria-hidden="true" />
          Arıza kaydı aç
        </Button>
      </form>
    </section>
  )
}
