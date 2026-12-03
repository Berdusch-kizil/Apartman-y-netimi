"use client"

import { BellRing, Check, Lock, Send, X } from "lucide-react"
import { useId, useState } from "react"
import { toast } from "sonner"
import { latestActiveGuest } from "@/components/panel/building-matrix"
import { REASON_ICONS, RecordPrivacyNote, StatusBadge } from "@/components/panel/guest-shared"
import { KimGorur } from "@/components/panel/kim-gorur"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { REASON_LABELS, SAKIN_DAIRE_NO } from "@/lib/apartman/data"
import { formatWhen } from "@/lib/apartman/format"
import { actions } from "@/lib/apartman/store"
import type { Daire, GuestReason, GuestRequest, Role } from "@/lib/apartman/types"
import { cn } from "@/lib/utils"

const REASONS: GuestReason[] = ["kargo", "ziyaretci", "kurye"]
const LONG_NUMBER = /\d{10,}/

function PanelShell({
  role,
  title,
  subtitle,
  children,
  highlight,
}: {
  role: Role
  title: string
  subtitle: string
  children: React.ReactNode
  highlight?: boolean
}) {
  return (
    <section
      aria-labelledby="zil-paneli-baslik"
      className={cn(
        "flex flex-col gap-4 rounded-xl border bg-card p-4 sm:p-5",
        highlight ? "border-warning/50" : "border-border",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <BellRing className="size-4" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-0.5">
            <h2 id="zil-paneli-baslik" className="text-base font-semibold text-foreground">
              {title}
            </h2>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        <KimGorur category="misafir" currentRole={role} />
      </div>
      {children}
    </section>
  )
}

function GuardBellForm({ daire, requests }: { daire: Daire | null; requests: GuestRequest[] }) {
  const [misafirAdi, setMisafirAdi] = useState("")
  const [neden, setNeden] = useState<GuestReason>("kargo")
  const [not, setNot] = useState("")
  const [error, setError] = useState<string | null>(null)
  const nameId = useId()
  const noteId = useId()
  const errorId = useId()

  if (!daire) {
    return (
      <PanelShell role="guvenlik" title="Zil Paneli" subtitle="Onay isteği göndermek için matristen daire seçin.">
        <p className="rounded-lg border border-dashed border-border bg-muted/50 p-4 text-center text-sm text-muted-foreground">
          Henüz daire seçilmedi.
        </p>
      </PanelShell>
    )
  }

  const last = latestActiveGuest(requests, daire.no)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!daire) return
    const name = misafirAdi.trim()
    if (name.length < 2) {
      setError("Misafir adını en az 2 karakter olarak girin.")
      return
    }
    if (LONG_NUMBER.test(name) || LONG_NUMBER.test(not)) {
      setError("Kimlik veya telefon numarası girilemez. Bu panel yalnızca ad ve geliş nedeni tutar.")
      return
    }
    actions.createRequest({ daireNo: daire.no, misafirAdi: name, neden, not })
    toast.success(`Daire ${daire.no} sakinine onay isteği gönderildi`, {
      description: `${name} · ${REASON_LABELS[neden]}`,
    })
    setMisafirAdi("")
    setNot("")
    setError(null)
  }

  return (
    <PanelShell
      role="guvenlik"
      title={`Zil Paneli · Daire ${daire.no}`}
      subtitle="Misafiri kaydedin, sakinin onayını bekleyin."
    >
      {!daire.dolu ? (
        <p className="rounded-lg border border-dashed border-border bg-muted/50 p-4 text-sm text-muted-foreground">
          Bu daire boş. Onay isteği gönderilemez.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={nameId}>Misafir adı</Label>
            <Input
              id={nameId}
              value={misafirAdi}
              onChange={(e) => setMisafirAdi(e.target.value)}
              placeholder="Örn. Ayşe Yıldız"
              maxLength={60}
              autoComplete="off"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              className="h-10 bg-card"
            />
          </div>

          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-sm font-medium text-foreground">Geliş nedeni</legend>
            <div className="grid grid-cols-3 gap-2">
              {REASONS.map((r) => {
                const Icon = REASON_ICONS[r]
                const checked = neden === r
                return (
                  <label
                    key={r}
                    className={cn(
                      "flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border px-2 py-3 text-sm font-medium transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                      checked
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <input
                      type="radio"
                      name="neden"
                      value={r}
                      checked={checked}
                      onChange={() => setNeden(r)}
                      className="sr-only"
                    />
                    <Icon className="size-5" aria-hidden="true" />
                    {REASON_LABELS[r]}
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor={noteId}>
              Kısa not <span className="font-normal text-muted-foreground">(isteğe bağlı)</span>
            </Label>
            <Input
              id={noteId}
              value={not}
              onChange={(e) => setNot(e.target.value)}
              placeholder="Örn. Koli kapıya bırakılacak"
              maxLength={80}
              autoComplete="off"
              className="h-10 bg-card"
            />
            <p className="text-xs text-muted-foreground">Kimlik, telefon veya sağlık bilgisi yazmayın.</p>
          </div>

          {error && (
            <p id={errorId} role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" className="h-10 w-full">
            <Send data-icon="inline-start" aria-hidden="true" />
            Onay isteği gönder
          </Button>
        </form>
      )}

      {last && (
        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Son istek</span>
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium text-foreground">{last.misafirAdi}</span>
              <span className="text-xs text-muted-foreground">
                {REASON_LABELS[last.neden]} · {formatWhen(last.createdAt)}
              </span>
            </div>
            <StatusBadge status={last.durum} />
          </div>
          {last.durum === "bekliyor" && (
            <p className="text-xs text-muted-foreground" aria-live="polite">
              Sakinin yanıtı bekleniyor. Yanıt geldiğinde durum anında güncellenir.
            </p>
          )}
        </div>
      )}
    </PanelShell>
  )
}

function PendingGuestCard({ request }: { request: GuestRequest }) {
  const Icon = REASON_ICONS[request.neden]

  function respond(durum: "onaylandi" | "reddedildi") {
    actions.respond(request.id, durum)
    if (durum === "onaylandi") {
      toast.success(`${request.misafirAdi} için giriş onaylandı`, { description: "Güvenlik bilgilendirildi." })
    } else {
      toast.error(`${request.misafirAdi} için giriş reddedildi`, { description: "Güvenlik bilgilendirildi." })
    }
  }

  return (
    <article
      aria-label={`Bekleyen misafir: ${request.misafirAdi}`}
      className="animate-pending-ring flex flex-col gap-4 rounded-xl border border-warning/50 bg-warning/5 p-4 animate-in fade-in-0 slide-in-from-top-2"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-warning-ink">
          <span className="size-2 rounded-full bg-warning" aria-hidden="true" />
          Kapıda misafiriniz var
        </span>
        <span className="font-mono text-xs text-muted-foreground">{formatWhen(request.createdAt)}</span>
      </div>

      <div className="flex items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-card text-foreground ring-1 ring-border">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-lg font-semibold leading-tight text-foreground">{request.misafirAdi}</span>
          <span className="text-sm text-muted-foreground">
            {REASON_LABELS[request.neden]} · Nöbetçi güvenlik bildirdi
          </span>
        </div>
      </div>

      {request.not && (
        <p className="rounded-md bg-card px-3 py-2 text-sm text-foreground ring-1 ring-border">{request.not}</p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Button size="lg" className="h-11" onClick={() => respond("onaylandi")}>
          <Check data-icon="inline-start" aria-hidden="true" />
          Onayla
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="h-11 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => respond("reddedildi")}
        >
          <X data-icon="inline-start" aria-hidden="true" />
          Reddet
        </Button>
      </div>

      <RecordPrivacyNote createdAt={request.createdAt} />
    </article>
  )
}

function ResidentBellInbox({ requests }: { requests: GuestRequest[] }) {
  const pending = requests.filter((r) => r.daireNo === SAKIN_DAIRE_NO && r.durum === "bekliyor")

  return (
    <PanelShell
      role="sakin"
      title="Zil Paneli · Daireniz"
      subtitle={pending.length > 0 ? `${pending.length} misafir onayınızı bekliyor.` : "Bekleyen misafir bildirimi yok."}
      highlight={pending.length > 0}
    >
      <div className="flex flex-col gap-3" aria-live="polite">
        {pending.length > 0 ? (
          pending.map((r) => <PendingGuestCard key={r.id} request={r} />)
        ) : (
          <p className="rounded-lg border border-dashed border-border bg-muted/50 p-4 text-center text-sm leading-relaxed text-muted-foreground">
            Güvenlik bir misafir bildirdiğinde burada canlı olarak görünür.
          </p>
        )}
      </div>
    </PanelShell>
  )
}

function ManagerBellLocked({ requests }: { requests: GuestRequest[] }) {
  const today = new Date().toDateString()
  const todayCount = requests.filter((r) => new Date(r.createdAt).toDateString() === today).length

  return (
    <PanelShell role="yonetici" title="Zil Paneli" subtitle="Misafir kayıtları yöneticiye kapalıdır.">
      <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/60 p-4">
        <Lock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-foreground">Misafir adları ve daire eşleşmeleri görüntülenemez.</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Bu veri yalnızca ilgili daire sakini ve nöbetçi güvenlik içindir. Yönetici rolünde taklit (başka kullanıcı yerine
            geçme) özelliği bulunmaz.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
        <span className="text-sm text-muted-foreground">Bugünkü misafir kaydı (anonim sayı)</span>
        <span className="font-mono text-lg font-semibold text-foreground">{todayCount}</span>
      </div>
    </PanelShell>
  )
}

export function ZilPaneli({ role, daire, requests }: { role: Role; daire: Daire | null; requests: GuestRequest[] }) {
  if (role === "guvenlik") return <GuardBellForm key={daire?.no ?? "none"} daire={daire} requests={requests} />
  if (role === "sakin") return <ResidentBellInbox requests={requests} />
  return <ManagerBellLocked requests={requests} />
}
