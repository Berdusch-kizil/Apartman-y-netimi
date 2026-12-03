"use client"

import { HaftalikTakvim } from "@/components/panel/tasinma/haftalik-takvim"
import { PlanliTasinmalar } from "@/components/panel/tasinma/planli-tasinmalar"
import { RezervasyonFormu } from "@/components/panel/tasinma/rezervasyon-formu"
import { RezervasyonListesi } from "@/components/panel/tasinma/rezervasyon-listesi"
import type { Rezervasyon, Role } from "@/lib/apartman/types"

export function TasinmaModulu({ role, rezervasyonlar }: { role: Role; rezervasyonlar: Rezervasyon[] }) {
  if (role === "sakin") {
    return (
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <RezervasyonFormu rezervasyonlar={rezervasyonlar} />
        <aside className="flex flex-col gap-5 lg:sticky lg:top-5 lg:self-start" aria-label="Rezervasyonlarınız">
          <RezervasyonListesi role="sakin" rezervasyonlar={rezervasyonlar} />
        </aside>
      </div>
    )
  }

  if (role === "yonetici") {
    return (
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <RezervasyonListesi role="yonetici" rezervasyonlar={rezervasyonlar} />
        <aside className="flex flex-col gap-5 lg:sticky lg:top-5 lg:self-start" aria-label="Asansör takvimi">
          <HaftalikTakvim rezervasyonlar={rezervasyonlar} />
        </aside>
      </div>
    )
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
      <PlanliTasinmalar rezervasyonlar={rezervasyonlar} />
      <aside className="flex flex-col gap-5 lg:sticky lg:top-5 lg:self-start" aria-label="Asansör takvimi">
        <HaftalikTakvim rezervasyonlar={rezervasyonlar} onlyApproved />
      </aside>
    </div>
  )
}
