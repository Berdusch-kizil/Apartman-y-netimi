"use client"

import { Building2, Home, ShieldHalf, UserCog } from "lucide-react"
import { BINA_ADI, ROLE_LABELS } from "@/lib/apartman/data"
import type { Role } from "@/lib/apartman/types"
import { cn } from "@/lib/utils"

const ROLE_ICONS: Record<Role, typeof Home> = {
  sakin: Home,
  yonetici: UserCog,
  guvenlik: ShieldHalf,
}

const ROLE_ORDER: Role[] = ["sakin", "yonetici", "guvenlik"]

export function AppHeader({
  role,
  onRoleChange,
  pendingForResident,
}: {
  role: Role
  onRoleChange: (role: Role) => void
  pendingForResident: number
}) {
  return (
    <header className="border-b-2 border-gold/60 bg-header text-header-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg border border-gold/70 bg-header-foreground/10 text-header-foreground">
            <Building2 className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col">
            <span className="text-[15px] font-semibold leading-tight tracking-tight text-header-foreground">
              Apartman Yönetim Paneli
            </span>
            <span className="text-xs text-header-foreground/75">{BINA_ADI}</span>
          </div>
        </div>

        <div className="flex flex-col gap-1 sm:items-end">
          <span id="rol-secici-etiket" className="text-[11px] font-medium uppercase tracking-wider text-header-foreground/70">
            Demo oturumu
          </span>
          <div
            role="radiogroup"
            aria-labelledby="rol-secici-etiket"
            className="inline-flex w-full rounded-lg border border-header-foreground/15 bg-header-foreground/10 p-1 sm:w-auto"
          >
            {ROLE_ORDER.map((r) => {
              const Icon = ROLE_ICONS[r]
              const active = r === role
              return (
                <button
                  key={r}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onRoleChange(r)}
                  className={cn(
                    "relative flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:flex-none",
                    active
                      ? "bg-card text-foreground shadow-sm"
                      : "text-header-foreground/80 hover:text-header-foreground",
                  )}
                >
                  <Icon className={cn("size-4", active && "text-primary")} aria-hidden="true" />
                  <span className="whitespace-nowrap">{ROLE_LABELS[r]}</span>
                  {r === "sakin" && pendingForResident > 0 && (
                    <span className="flex size-4 items-center justify-center rounded-full bg-warning text-[10px] font-bold text-warning-foreground">
                      {pendingForResident}
                      <span className="sr-only"> bekleyen misafir</span>
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </header>
  )
}
