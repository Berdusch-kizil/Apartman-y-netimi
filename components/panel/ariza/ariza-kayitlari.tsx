"use client"

import { useState } from "react"
import { ArizaKarti } from "@/components/panel/ariza/ariza-karti"
import { sortArizalar } from "@/components/panel/ariza/ariza-shared"
import { KimGorur } from "@/components/panel/kim-gorur"
import { ARIZA_DURUM_LABELS, ARIZA_DURUM_SIRASI, SAKIN_DAIRE_NO } from "@/lib/apartman/data"
import type { ArizaDurum, ArizaKaydi, Role } from "@/lib/apartman/types"
import { cn } from "@/lib/utils"

type Filter = "acik" | ArizaDurum | "tumu"

export function ArizaKayitlari({
  role,
  arizalar,
}: {
  role: Extract<Role, "sakin" | "yonetici">
  arizalar: ArizaKaydi[]
}) {
  const [filter, setFilter] = useState<Filter>("acik")
  const scoped = role === "sakin" ? arizalar.filter((a) => a.daireNo === SAKIN_DAIRE_NO) : arizalar

  const counts = {
    acik: scoped.filter((a) => a.durum !== "cozuldu").length,
    acildi: scoped.filter((a) => a.durum === "acildi").length,
    atandi: scoped.filter((a) => a.durum === "atandi").length,
    cozuldu: scoped.filter((a) => a.durum === "cozuldu").length,
    tumu: scoped.length,
  } satisfies Record<Filter, number>

  const filters: { key: Filter; label: string }[] = [
    { key: "acik", label: "Açık işler" },
    ...ARIZA_DURUM_SIRASI.map((d) => ({ key: d, label: ARIZA_DURUM_LABELS[d] })),
    { key: "tumu", label: "Tümü" },
  ]

  const visible = sortArizalar(
    scoped.filter((a) => (filter === "tumu" ? true : filter === "acik" ? a.durum !== "cozuldu" : a.durum === filter)),
  )

  return (
    <section aria-labelledby="ariza-kayit-baslik" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id="ariza-kayit-baslik" className="text-base font-semibold text-foreground">
            {role === "sakin" ? "Arıza kayıtlarınız" : "Gelen arıza kayıtları"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {role === "sakin"
              ? "Yalnızca dairenizin açtığı kayıtlar."
              : "Tüm daireler ve ortak alanlar. Usta atayın, durumu güncelleyin."}
          </p>
        </div>
        <KimGorur category="ariza" currentRole={role} />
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
          {filter === "acik" ? "Açık arıza kaydı yok." : "Bu filtrede kayıt yok."}
        </p>
      ) : (
        <ul className="grid gap-3 xl:grid-cols-2" aria-live="polite">
          {visible.map((a) => (
            <li key={a.id} className="flex animate-in fade-in-0 slide-in-from-top-1 [&>article]:flex-1">
              <ArizaKarti ariza={a} role={role} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
