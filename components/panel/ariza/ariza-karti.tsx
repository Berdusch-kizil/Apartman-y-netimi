"use client"

import { CheckCheck, HardHat, Repeat, UserCheck } from "lucide-react"
import { useId, useState } from "react"
import { toast } from "sonner"
import {
  AciliyetBadge,
  AlanChip,
  ArizaPrivacyNote,
  ArizaStepper,
  KategoriIcon,
} from "@/components/panel/ariza/ariza-shared"
import { Button } from "@/components/ui/button"
import { getUsta, KATEGORI_LABELS, USTALAR } from "@/lib/apartman/data"
import { formatWhen } from "@/lib/apartman/format"
import { actions } from "@/lib/apartman/store"
import type { ArizaKaydi, Role } from "@/lib/apartman/types"
import { cn } from "@/lib/utils"

function UstaAtama({ ariza, onDone }: { ariza: ArizaKaydi; onDone?: () => void }) {
  const uygun = USTALAR.filter((u) => u.uzmanlik.includes(ariza.kategori))
  const diger = USTALAR.filter((u) => !u.uzmanlik.includes(ariza.kategori))
  const [ustaId, setUstaId] = useState(ariza.ustaId ?? uygun[0]?.id ?? "")
  const selectId = useId()

  function assign() {
    const usta = getUsta(ustaId)
    if (!usta) return
    if (actions.assignUsta(ariza.id, usta.id)) {
      toast.success(`${usta.ad} atandı`, {
        description: `D${String(ariza.daireNo).padStart(2, "0")} · ${KATEGORI_LABELS[ariza.kategori]} · Sakin bilgilendirildi.`,
      })
      onDone?.()
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-xs font-medium text-muted-foreground">
        Kayıtlı usta seçin
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <select
          id={selectId}
          value={ustaId}
          onChange={(e) => setUstaId(e.target.value)}
          className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-card px-2.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {uygun.length > 0 && (
            <optgroup label={`${KATEGORI_LABELS[ariza.kategori]} uzmanı`}>
              {uygun.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.ad} · {u.firma}
                </option>
              ))}
            </optgroup>
          )}
          <optgroup label="Diğer ustalar">
            {diger.map((u) => (
              <option key={u.id} value={u.id}>
                {u.ad} · {u.firma}
              </option>
            ))}
          </optgroup>
        </select>
        <Button onClick={assign} disabled={!ustaId || ustaId === ariza.ustaId} className="h-9">
          <UserCheck data-icon="inline-start" aria-hidden="true" />
          {ariza.ustaId ? "Değiştir" : "Usta ata"}
        </Button>
      </div>
    </div>
  )
}

function YoneticiAksiyonlari({ ariza }: { ariza: ArizaKaydi }) {
  const [changing, setChanging] = useState(false)

  if (ariza.durum === "acildi") return <UstaAtama ariza={ariza} />
  if (ariza.durum === "cozuldu") return null

  function resolve() {
    if (actions.resolveAriza(ariza.id)) {
      toast.success("Arıza çözüldü olarak işaretlendi", {
        description: `D${String(ariza.daireNo).padStart(2, "0")} · ${KATEGORI_LABELS[ariza.kategori]} · Kayıt 1 yıl sonra silinecek.`,
      })
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {changing && <UstaAtama ariza={ariza} onDone={() => setChanging(false)} />}
      <div className="flex flex-wrap gap-2">
        <Button onClick={resolve} className="h-9">
          <CheckCheck data-icon="inline-start" aria-hidden="true" />
          Çözüldü olarak işaretle
        </Button>
        <Button variant="outline" onClick={() => setChanging((v) => !v)} aria-expanded={changing} className="h-9">
          <Repeat data-icon="inline-start" aria-hidden="true" />
          {changing ? "Vazgeç" : "Ustayı değiştir"}
        </Button>
      </div>
    </div>
  )
}

export function ArizaKarti({ ariza, role }: { ariza: ArizaKaydi; role: Extract<Role, "sakin" | "yonetici"> }) {
  const usta = getUsta(ariza.ustaId)
  const resolved = ariza.durum === "cozuldu"

  return (
    <article
      aria-label={`${KATEGORI_LABELS[ariza.kategori]} arızası, Daire ${ariza.daireNo}`}
      className={cn(
        "flex flex-col gap-4 rounded-xl border bg-card p-4",
        resolved ? "border-border bg-muted/30" : ariza.aciliyet === "acil" && ariza.durum === "acildi" ? "border-destructive/40" : "border-border",
      )}
    >
      <div className="flex items-start gap-3">
        <KategoriIcon kategori={ariza.kategori} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="text-sm font-semibold text-foreground">{KATEGORI_LABELS[ariza.kategori]}</h3>
            <AlanChip alan={ariza.alan} />
          </div>
          <span className="text-xs text-muted-foreground">
            {role === "yonetici" ? (
              <span className="font-mono">D{String(ariza.daireNo).padStart(2, "0")}</span>
            ) : (
              "Daireniz"
            )}{" "}
            · {formatWhen(ariza.createdAt)}
          </span>
        </div>
        <AciliyetBadge aciliyet={ariza.aciliyet} />
      </div>

      <p className={cn("text-sm leading-relaxed text-pretty", resolved ? "text-muted-foreground" : "text-foreground")}>
        {ariza.aciklama}
      </p>

      <div className="rounded-lg border border-border bg-background px-2 pt-3 pb-2.5">
        <ArizaStepper ariza={ariza} />
      </div>

      {usta && (
        <p className="flex items-center gap-2 text-sm">
          <HardHat className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="font-medium text-foreground">{usta.ad}</span>
          <span className="truncate text-muted-foreground">· {usta.firma}</span>
        </p>
      )}

      {role === "yonetici" && <YoneticiAksiyonlari ariza={ariza} />}

      {role === "sakin" && ariza.durum === "acildi" && (
        <p className="text-xs text-muted-foreground" aria-live="polite">
          Yönetici ustayı atadığında durum burada anında güncellenir.
        </p>
      )}

      <ArizaPrivacyNote ariza={ariza} className="border-t border-border pt-3" />
    </article>
  )
}
