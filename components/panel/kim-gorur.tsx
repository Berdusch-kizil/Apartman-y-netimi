"use client"

import { Check, Clock, Eye, X } from "lucide-react"
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { ROLE_SHORT } from "@/lib/apartman/data"
import type { DataCategory, Role } from "@/lib/apartman/types"
import { VISIBILITY } from "@/lib/apartman/visibility"
import { cn } from "@/lib/utils"

export function KimGorur({
  category,
  currentRole,
  className,
}: {
  category: DataCategory
  currentRole?: Role
  className?: string
}) {
  const rule = VISIBILITY[category]

  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          "inline-flex h-6 shrink-0 items-center gap-1 rounded-full border border-border bg-card px-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-popup-open:border-primary/40 data-popup-open:text-primary",
          className,
        )}
        aria-label={`Kim görür? ${rule.title} erişim bilgisi`}
      >
        <Eye className="size-3" aria-hidden="true" />
        Kim görür?
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 gap-3 p-4">
        <div className="flex flex-col gap-1">
          <PopoverTitle className="text-sm font-semibold">{rule.title}</PopoverTitle>
          <PopoverDescription className="text-xs leading-relaxed">{rule.purpose}</PopoverDescription>
        </div>
        <ul className="flex flex-col gap-1.5" aria-label="Rol bazlı erişim">
          {rule.access.map((a) => (
            <li
              key={a.role}
              className={cn(
                "flex items-start gap-2 rounded-md border px-2.5 py-2",
                a.role === currentRole ? "border-primary/30 bg-primary/5" : "border-border",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full",
                  a.allowed ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {a.allowed ? <Check className="size-2.5" aria-hidden="true" /> : <X className="size-2.5" aria-hidden="true" />}
                <span className="sr-only">{a.allowed ? "Erişebilir" : "Erişemez"}</span>
              </span>
              <span className="flex flex-col">
                <span className="text-xs font-semibold text-foreground">
                  {ROLE_SHORT[a.role]}
                  {a.role === currentRole && <span className="font-normal text-primary"> · siz</span>}
                </span>
                <span className="text-xs text-muted-foreground">{a.scope}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="flex items-center gap-1.5 border-t border-border pt-3 text-xs font-medium text-foreground">
          <Clock className="size-3.5 text-primary" aria-hidden="true" />
          {rule.retention}
        </p>
      </PopoverContent>
    </Popover>
  )
}
