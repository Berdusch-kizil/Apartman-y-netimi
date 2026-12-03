import { Lock, ShieldCheck } from "lucide-react"
import { DeletionDateNote, ReasonIcon, StatusBadge } from "@/components/panel/guest-shared"
import { KimGorur } from "@/components/panel/kim-gorur"
import { REASON_LABELS, SAKIN_DAIRE_NO } from "@/lib/apartman/data"
import { formatWhen } from "@/lib/apartman/format"
import type { GuestRequest, Role } from "@/lib/apartman/types"

const MAX_ROWS = 6

export function MisafirKayitlari({ role, requests }: { role: Role; requests: GuestRequest[] }) {
  const visible =
    role === "guvenlik" ? requests : role === "sakin" ? requests.filter((r) => r.daireNo === SAKIN_DAIRE_NO) : []
  const rows = visible.slice(0, MAX_ROWS)

  return (
    <section aria-labelledby="misafir-kayit-baslik" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id="misafir-kayit-baslik" className="text-base font-semibold text-foreground">
            Misafir kayıtları
          </h2>
          <p className="text-sm text-muted-foreground">
            {role === "sakin" ? "Yalnızca dairenize ait kayıtlar." : role === "guvenlik" ? "Son 30 günün kayıtları." : "Bu kayıtlar size kapalı."}
          </p>
        </div>
        <KimGorur category="misafir" currentRole={role} />
      </div>

      {role === "yonetici" ? (
        <p className="flex items-center gap-2 rounded-lg border border-border bg-muted/60 p-4 text-sm text-muted-foreground">
          <Lock className="size-4 shrink-0" aria-hidden="true" />
          Yönetici rolü misafir kayıtlarını görüntüleyemez.
        </p>
      ) : rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">Kayıt yok.</p>
      ) : (
        <div className="flex flex-col gap-3">
        <p className="flex items-start gap-1.5 rounded-lg bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span>
            <span className="font-semibold text-foreground">Kim görür?</span> Sadece ilgili daire sakini ve nöbetçi güvenlik
            — kayıtlar 30 gün sonra otomatik silinir.
          </span>
        </p>
        <ul className="flex flex-col divide-y divide-border">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                <ReasonIcon reason={r.neden} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium text-foreground">{r.misafirAdi}</span>
                  <span className="text-xs text-muted-foreground">
                    <span className="font-mono">D{String(r.daireNo).padStart(2, "0")}</span> · {REASON_LABELS[r.neden]} ·{" "}
                    {formatWhen(r.createdAt)}
                  </span>
                </div>
                <StatusBadge status={r.durum} />
              </div>
              <DeletionDateNote createdAt={r.createdAt} className="pl-12" />
            </li>
          ))}
        </ul>
        </div>
      )}
    </section>
  )
}
