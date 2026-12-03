"use client"

import { Info } from "lucide-react"
import { BuildingMatrix } from "@/components/panel/building-matrix"
import { YoklamaKontrol } from "@/components/panel/deprem/yoklama-kontrol"
import { TOPLANMA_ALANI, SAKIN_DAIRE_NO } from "@/lib/apartman/data"
import type { GuestRequest, Role, Yoklama, YoklamaOzeti } from "@/lib/apartman/types"

export function DepremModulu({
  role,
  requests,
  yoklama,
  sonYoklama,
  selected,
  onSelect,
}: {
  role: Role
  requests: GuestRequest[]
  yoklama: Yoklama | null
  sonYoklama: YoklamaOzeti | null
  selected: number | null
  onSelect: (no: number) => void
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0">
        <BuildingMatrix
          mode="deprem"
          role={role}
          requests={requests}
          yoklama={yoklama}
          selected={selected}
          onSelect={onSelect}
        />
      </div>
      <aside className="flex flex-col gap-5 lg:sticky lg:top-5 lg:self-start" aria-label="Yoklama durumu">
        {role === "sakin" ? (
          <section className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 sm:p-5">
            <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <Info className="size-4 text-primary" aria-hidden="true" />
              {yoklama ? "Yoklama aktif" : "Aktif yoklama yok"}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {yoklama
                ? `Teyit kartı ekranın üstünde. Matriste yalnızca Daire ${SAKIN_DAIRE_NO} yanıtınızı görürsünüz; diğer dairelerin durumu size gösterilmez.`
                : "Yönetim yoklama başlattığında ekranın üstünde bir teyit kartı açılır. Yalnızca durum ve konum sorulur."}
            </p>
            <p className="text-xs text-muted-foreground">Toplanma alanı: {TOPLANMA_ALANI}</p>
          </section>
        ) : (
          <YoklamaKontrol role={role} yoklama={yoklama} sonYoklama={sonYoklama} />
        )}
      </aside>
    </div>
  )
}
