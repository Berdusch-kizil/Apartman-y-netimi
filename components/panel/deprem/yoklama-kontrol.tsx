"use client"

import { HandHelping, Radio, Siren, Users } from "lucide-react"
import { useState } from "react"
import { KimGorur } from "@/components/panel/kim-gorur"
import { Button } from "@/components/ui/button"
import { DAIRELER, TOPLANMA_ALANI, YOKLAMA_KONUM_SHORT } from "@/lib/apartman/data"
import { formatTime, formatWhen } from "@/lib/apartman/format"
import { actions } from "@/lib/apartman/store"
import type { Role, Yoklama, YoklamaOzeti } from "@/lib/apartman/types"
import { cn } from "@/lib/utils"

const DOLU_DAIRELER = DAIRELER.filter((d) => d.dolu).map((d) => d.no)

function sayac(yoklama: Yoklama) {
  const yanitlar = Object.values(yoklama.yanitlar)
  const guvende = yanitlar.filter((y) => y.durum === "guvende").length
  const yardim = yanitlar.filter((y) => y.durum === "yardim").length
  return { guvende, yardim, bekleyen: DOLU_DAIRELER.length - guvende - yardim }
}

export function YoklamaKontrol({
  role,
  yoklama,
  sonYoklama,
}: {
  role: Exclude<Role, "sakin">
  yoklama: Yoklama | null
  sonYoklama: YoklamaOzeti | null
}) {
  const [onay, setOnay] = useState<"baslat" | "kapat" | null>(null)
  const yonetici = role === "yonetici"

  return (
    <section aria-labelledby="yoklama-kontrol-baslik" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span
            className={cn(
              "mt-0.5 flex size-8 items-center justify-center rounded-lg",
              yoklama ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary",
            )}
          >
            {yoklama ? <Radio className="size-4" aria-hidden="true" /> : <Siren className="size-4" aria-hidden="true" />}
          </span>
          <div className="flex flex-col gap-0.5">
            <h2 id="yoklama-kontrol-baslik" className="text-base font-semibold text-foreground">
              {yoklama ? "Yoklama aktif" : "Deprem yoklaması"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {yoklama
                ? `Başlangıç ${formatTime(yoklama.startedAt)} · ${formatWhen(yoklama.startedAt)}`
                : `${DOLU_DAIRELER.length} dolu daireye tek seferde bildirim`}
            </p>
          </div>
        </div>
        <KimGorur category="deprem" currentRole={role} />
      </div>

      {yoklama ? <AktifOzet yoklama={yoklama} /> : <PasifDurum role={role} sonYoklama={sonYoklama} />}

      {yonetici && !yoklama && (
        <div className="flex flex-col gap-2">
          {onay === "baslat" ? (
            <div className="flex flex-col gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-3">
              <p className="text-sm text-foreground">
                Tüm sakinlerin ekranında teyit kartı açılacak. Yoklama başlatılsın mı?
              </p>
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => {
                    actions.startYoklama()
                    setOnay(null)
                  }}
                >
                  Evet, başlat
                </Button>
                <Button variant="outline" onClick={() => setOnay(null)}>
                  Vazgeç
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="destructive" size="lg" className="h-12 w-full text-base" onClick={() => setOnay("baslat")}>
              <Siren data-icon="inline-start" aria-hidden="true" />
              Acil Durum / Deprem Yoklamasını Başlat
            </Button>
          )}
        </div>
      )}

      {yonetici && yoklama && (
        <div className="flex flex-col gap-2 border-t border-border pt-4">
          {onay === "kapat" ? (
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/60 p-3">
              <p className="text-sm text-foreground">
                Kapatınca daire bazlı yanıtlar silinir; yalnızca anonim toplamlar kalır.
              </p>
              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  onClick={() => {
                    actions.endYoklama(DOLU_DAIRELER)
                    setOnay(null)
                  }}
                >
                  Yoklamayı kapat
                </Button>
                <Button variant="outline" onClick={() => setOnay(null)}>
                  Vazgeç
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="outline" onClick={() => setOnay("kapat")}>
              Acil durumu sonlandır
            </Button>
          )}
          <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={actions.simulateYoklamaYanitlari}>
            <Users data-icon="inline-start" aria-hidden="true" />
            Demo: diğer dairelerden yanıt gelsin
          </Button>
        </div>
      )}
    </section>
  )
}

function AktifOzet({ yoklama }: { yoklama: Yoklama }) {
  const { guvende, yardim, bekleyen } = sayac(yoklama)
  const yardimListesi = Object.values(yoklama.yanitlar)
    .filter((y) => y.durum === "yardim")
    .sort((a, b) => a.respondedAt - b.respondedAt)
  const oran = Math.round(((guvende + yardim) / DOLU_DAIRELER.length) * 100)

  return (
    <div className="flex flex-col gap-4" aria-live="polite">
      <div>
        <div className="mb-1.5 flex items-baseline justify-between text-xs text-muted-foreground">
          <span>Yanıt oranı</span>
          <span className="font-mono font-semibold text-foreground">
            {guvende + yardim}/{DOLU_DAIRELER.length} · %{oran}
          </span>
        </div>
        <div className="flex h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <span className="bg-primary transition-all" style={{ width: `${(guvende / DOLU_DAIRELER.length) * 100}%` }} />
          <span className="bg-destructive transition-all" style={{ width: `${(yardim / DOLU_DAIRELER.length) * 100}%` }} />
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-2">
        {[
          { label: "Güvende", value: guvende, cls: "text-primary" },
          { label: "Yardım lazım", value: yardim, cls: "text-destructive" },
          { label: "Bekleniyor", value: bekleyen, cls: "text-muted-foreground" },
        ].map((s) => (
          <div key={s.label} className="flex flex-col gap-0.5 rounded-lg border border-border px-3 py-2.5">
            <dt className="text-[11px] text-muted-foreground">{s.label}</dt>
            <dd className={cn("font-mono text-2xl font-semibold", s.cls)}>{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium text-foreground">Öncelikli · Yardım bekleyenler</h3>
        {yardimListesi.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-3 py-3 text-sm text-muted-foreground">
            Şu an yardım talebi yok.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {yardimListesi.map((y) => (
              <li
                key={y.daireNo}
                className="flex items-center gap-3 rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2.5"
              >
                <HandHelping className="size-4 shrink-0 text-destructive" aria-hidden="true" />
                <span className="flex flex-1 flex-col">
                  <span className="text-sm font-semibold text-foreground">Daire {y.daireNo}</span>
                  <span className="text-xs text-muted-foreground">
                    {YOKLAMA_KONUM_SHORT[y.konum]} · Kat {Math.ceil(y.daireNo / 4)}
                  </span>
                </span>
                <span className="font-mono text-xs text-muted-foreground">{formatTime(y.respondedAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="text-xs text-muted-foreground">Toplanma alanı: {TOPLANMA_ALANI}</p>
    </div>
  )
}

function PasifDurum({ role, sonYoklama }: { role: Role; sonYoklama: YoklamaOzeti | null }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm leading-relaxed text-muted-foreground">
        {role === "yonetici"
          ? "Başlattığınızda sakinlere yalnızca durum ve konum teyidi sorulur. Yanıtlar matriste anlık renklenir."
          : "Yönetici yoklamayı başlattığında daire durumları burada ve matriste anlık görünür."}
      </p>
      {sonYoklama && (
        <div className="rounded-lg border border-border bg-muted/50 px-3 py-2.5 text-sm">
          <p className="font-medium text-foreground">
            Son yoklama · {formatWhen(sonYoklama.endedAt)}
          </p>
          <p className="text-xs text-muted-foreground">
            {sonYoklama.guvende} güvende · {sonYoklama.yardim} yardım · {sonYoklama.yanitsiz} yanıtsız · daire
            bazlı veriler silindi
          </p>
        </div>
      )}
    </div>
  )
}
