import { Lock, MousePointerClick } from "lucide-react"
import type { ReactNode } from "react"
import { KimGorur } from "@/components/panel/kim-gorur"
import { AIDAT_LABELS, SAKIN_DAIRE_NO } from "@/lib/apartman/data"
import { formatCurrency } from "@/lib/apartman/format"
import type { Daire, Role } from "@/lib/apartman/types"
import { cn } from "@/lib/utils"

function Row({ label, children, hidden }: { label: string; children?: ReactNode; hidden?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={cn("text-right text-sm font-medium text-foreground", hidden && "text-muted-foreground")}>
        {hidden ? (
          <span className="inline-flex items-center gap-1 text-xs font-normal">
            <Lock className="size-3" aria-hidden="true" />
            Rolünüz erişemez
          </span>
        ) : (
          children
        )}
      </dd>
    </div>
  )
}

const AIDAT_TEXT = {
  odendi: "text-primary",
  bekliyor: "text-warning-ink",
  gecikti: "text-destructive",
} as const

export function DaireOzetCard({ daire, role }: { daire: Daire | null; role: Role }) {
  if (!daire) {
    return (
      <section className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-card p-6 text-center">
        <MousePointerClick className="size-5 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm font-medium text-foreground">Bina matrisinden bir daire seçin</p>
        <p className="text-sm text-muted-foreground">Özet, rolünüze göre filtrelenerek burada açılır.</p>
      </section>
    )
  }

  const isOwn = daire.no === SAKIN_DAIRE_NO
  const restricted = role === "sakin" && !isOwn
  const canFinance = role === "yonetici" || (role === "sakin" && isOwn)
  const canMovement = role === "guvenlik" || (role === "sakin" && isOwn)

  return (
    <section aria-labelledby="daire-ozet-baslik" className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Daire özeti</span>
          <h2 id="daire-ozet-baslik" className="flex items-baseline gap-2 text-foreground">
            <span className="font-mono text-2xl font-semibold">D{String(daire.no).padStart(2, "0")}</span>
            <span className="text-sm text-muted-foreground">{daire.kat}. Kat</span>
          </h2>
        </div>
        <KimGorur category="daireOzeti" currentRole={role} />
      </div>

      {restricted ? (
        <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/60 p-3">
          <Lock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">Bu dairenin bilgileri size kapalı.</span> KVKK gereği yalnızca daire
            sakini ve yetkili roller görüntüleyebilir.
          </p>
        </div>
      ) : (
        <dl className="flex flex-col divide-y divide-border">
          <Row label="Doluluk">{daire.dolu ? "Dolu" : "Boş"}</Row>
          <Row label="Daire sorumlusu">{daire.sakinAdi ?? "—"}</Row>
          <Row label="Son giriş-çıkış" hidden={!canMovement}>
            {daire.sonHareket ?? "—"}
          </Row>
          <Row label="Aidat (Aralık)" hidden={!canFinance}>
            <span className={AIDAT_TEXT[daire.aidat]}>{AIDAT_LABELS[daire.aidat]}</span>
            {daire.aidatTutar > 0 && (
              <span className="ml-1.5 font-mono text-xs text-muted-foreground">{formatCurrency(daire.aidatTutar)}</span>
            )}
          </Row>
          <Row label="Açık arıza" hidden={!canFinance}>
            <span className="font-mono">{daire.acikAriza}</span>
          </Row>
        </dl>
      )}
    </section>
  )
}
