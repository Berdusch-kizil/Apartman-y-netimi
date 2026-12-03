import { Bike, Clock, Package, ShieldCheck, UserRound } from "lucide-react"
import { REASON_LABELS, STATUS_LABELS } from "@/lib/apartman/data"
import { formatDeletionDate } from "@/lib/apartman/format"
import type { GuestReason, GuestStatus } from "@/lib/apartman/types"
import { cn } from "@/lib/utils"

export const REASON_ICONS: Record<GuestReason, typeof Package> = {
  kargo: Package,
  ziyaretci: UserRound,
  kurye: Bike,
}

export function ReasonIcon({ reason, className }: { reason: GuestReason; className?: string }) {
  const Icon = REASON_ICONS[reason]
  return (
    <span
      className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-foreground", className)}
      title={REASON_LABELS[reason]}
    >
      <Icon className="size-4" aria-hidden="true" />
    </span>
  )
}

const STATUS_CLASS: Record<GuestStatus, string> = {
  bekliyor: "border-warning/40 bg-warning/10 text-warning-ink",
  onaylandi: "border-success/35 bg-success/10 text-success-ink",
  reddedildi: "border-destructive/30 bg-destructive/10 text-destructive",
}

export function StatusBadge({ status }: { status: GuestStatus }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold",
        STATUS_CLASS[status],
      )}
    >
      {status === "bekliyor" && <Clock className="size-3" aria-hidden="true" />}
      {STATUS_LABELS[status]}
    </span>
  )
}

export function DeletionDateNote({ createdAt, className }: { createdAt: number; className?: string }) {
  return (
    <p className={cn("text-xs text-muted-foreground", className)}>Silinme tarihi: {formatDeletionDate(createdAt)}</p>
  )
}

export function RecordPrivacyNote({ createdAt, className }: { createdAt: number; className?: string }) {
  return (
    <p className={cn("flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground", className)}>
      <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
      <span>
        <span className="font-semibold text-foreground">Kim görür?</span> Sadece ilgili daire sakini ve nöbetçi güvenlik — 30
        gün sonra otomatik silinir
        <span className="whitespace-nowrap"> ({formatDeletionDate(createdAt)})</span>
      </span>
    </p>
  )
}
