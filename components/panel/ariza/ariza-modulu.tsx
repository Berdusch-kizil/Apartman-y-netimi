import { ArizaKayitlari } from "@/components/panel/ariza/ariza-kayitlari"
import { DaireIciKapali, OrtakAlanOzeti } from "@/components/panel/ariza/ortak-alan-ozeti"
import { UstaHavuzu } from "@/components/panel/ariza/usta-havuzu"
import { YeniArizaFormu } from "@/components/panel/ariza/yeni-ariza-formu"
import type { ArizaKaydi, Role } from "@/lib/apartman/types"

export function ArizaModulu({ role, arizalar }: { role: Role; arizalar: ArizaKaydi[] }) {
  if (role === "guvenlik") {
    return (
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <OrtakAlanOzeti arizalar={arizalar} />
        <aside className="flex flex-col gap-5 lg:sticky lg:top-5 lg:self-start" aria-label="Erişim bilgisi">
          <DaireIciKapali arizalar={arizalar} />
        </aside>
      </div>
    )
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="order-2 min-w-0 lg:order-1">
        <ArizaKayitlari role={role} arizalar={arizalar} />
      </div>
      <aside
        className="order-1 flex flex-col gap-5 lg:sticky lg:top-5 lg:order-2 lg:self-start"
        aria-label={role === "sakin" ? "Yeni arıza" : "Usta havuzu"}
      >
        {role === "sakin" ? <YeniArizaFormu /> : <UstaHavuzu arizalar={arizalar} />}
      </aside>
    </div>
  )
}
