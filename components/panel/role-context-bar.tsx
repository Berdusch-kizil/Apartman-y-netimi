import { EyeOff, Info } from "lucide-react"
import type { Role } from "@/lib/apartman/types"

const CONTEXT: Record<Role, { title: string; hidden: string }> = {
  sakin: {
    title: "Daire 7 sakini olarak görüntülüyorsunuz.",
    hidden: "Diğer dairelerin tüm bilgileri gizli.",
  },
  yonetici: {
    title: "Yönetici olarak görüntülüyorsunuz.",
    hidden: "Misafir kayıtları ve giriş-çıkış hareketleri gizli. Taklit modu yoktur.",
  },
  guvenlik: {
    title: "Nöbetçi güvenlik olarak görüntülüyorsunuz.",
    hidden: "Aidat ve arıza detayları gizli.",
  },
}

export function RoleContextBar({ role }: { role: Role }) {
  const c = CONTEXT[role]
  return (
    <div className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:gap-3" aria-live="polite">
      <span className="flex items-center gap-1.5 font-medium text-foreground">
        <Info className="size-4 text-primary" aria-hidden="true" />
        {c.title}
      </span>
      <span className="flex items-center gap-1.5 text-muted-foreground">
        <EyeOff className="size-4" aria-hidden="true" />
        {c.hidden}
      </span>
    </div>
  )
}
