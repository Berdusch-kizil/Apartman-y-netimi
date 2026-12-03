import { Lock, type LucideIcon } from "lucide-react"
import { KimGorur } from "@/components/panel/kim-gorur"
import type { DataCategory, Role } from "@/lib/apartman/types"

function Bar({ className }: { className: string }) {
  return <span className={`block rounded-md bg-muted ${className}`} aria-hidden="true" />
}

export function ModuleSkeleton({
  icon: Icon,
  title,
  description,
  category,
  role,
  locked,
  items,
}: {
  icon: LucideIcon
  title: string
  description: string
  category: DataCategory
  role: Role
  locked: boolean
  items: string[]
}) {
  return (
    <section aria-labelledby={`${category}-baslik`} className="flex flex-col gap-5 rounded-xl border border-border bg-card p-4 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id={`${category}-baslik`} className="text-base font-semibold text-foreground">
                {title}
              </h2>
              <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                Sıradaki adımda
              </span>
            </div>
            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">{description}</p>
          </div>
        </div>
        <KimGorur category={category} currentRole={role} />
      </div>

      {locked && (
        <p className="flex items-center gap-2 rounded-lg border border-border bg-muted/60 px-3 py-2.5 text-sm text-muted-foreground">
          <Lock className="size-4 shrink-0" aria-hidden="true" />
          Bu modül rolünüze kapalıdır.
        </p>
      )}

      <div className="grid gap-3 md:grid-cols-3">
        {items.map((item) => (
          <div key={item} className="flex flex-col gap-3 rounded-lg border border-dashed border-border p-4">
            <span className="text-sm font-medium text-foreground">{item}</span>
            <Bar className="h-2.5 w-3/4" />
            <Bar className="h-2.5 w-1/2" />
            <Bar className="mt-2 h-8 w-full" />
          </div>
        ))}
      </div>
    </section>
  )
}
