"use client"

import { BellRing, Building, RotateCcw, Truck, Wrench } from "lucide-react"
import { useMemo, useState } from "react"
import { AppHeader } from "@/components/panel/app-header"
import { ArizaModulu } from "@/components/panel/ariza/ariza-modulu"
import { openCountsByDaire } from "@/components/panel/ariza/ariza-shared"
import { BuildingMatrix } from "@/components/panel/building-matrix"
import { DaireOzetCard } from "@/components/panel/daire-ozet-card"
import { DepremModulu } from "@/components/panel/deprem/deprem-modulu"
import { YoklamaTeyitKarti } from "@/components/panel/deprem/yoklama-teyit-karti"
import { MisafirKayitlari } from "@/components/panel/misafir-kayitlari"
import { KvkkSeffaflik } from "@/components/panel/kvkk-seffaflik"
import { RoleContextBar } from "@/components/panel/role-context-bar"
import { TasinmaModulu } from "@/components/panel/tasinma/tasinma-modulu"
import { ZilPaneli } from "@/components/panel/zil-paneli"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getDaire, MODULES, SAKIN_DAIRE_NO } from "@/lib/apartman/data"
import { actions, useApartmanStore } from "@/lib/apartman/store"
import type { ModuleKey } from "@/lib/apartman/types"

const MODULE_ICONS: Record<ModuleKey, typeof BellRing> = {
  misafir: BellRing,
  ariza: Wrench,
  deprem: Building,
  tasinma: Truck,
}

export function Dashboard() {
  const { role, requests, arizalar, yoklama, sonYoklama, rezervasyonlar, hydrated } = useApartmanStore()
  const [selected, setSelected] = useState<number | null>(SAKIN_DAIRE_NO)
  const arizaCounts = useMemo(() => (hydrated ? openCountsByDaire(arizalar) : undefined), [arizalar, hydrated])
  const baseDaire = selected ? (getDaire(selected) ?? null) : null
  const daire = baseDaire && arizaCounts ? { ...baseDaire, acikAriza: arizaCounts[baseDaire.no] ?? 0 } : baseDaire
  const pendingForResident = requests.filter((r) => r.daireNo === SAKIN_DAIRE_NO && r.durum === "bekliyor").length
  const awaitingAssignment = arizalar.filter((a) => a.durum === "acildi").length
  const pendingRezervasyon = rezervasyonlar.filter((r) => r.durum === "bekliyor").length

  const ozet = <DaireOzetCard daire={daire} role={role} />
  const zil = <ZilPaneli role={role} daire={daire} requests={requests} />

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader role={role} onRoleChange={actions.setRole} pendingForResident={pendingForResident} />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <RoleContextBar role={role} />
          <Button variant="ghost" size="sm" onClick={actions.resetDemo} className="self-start text-muted-foreground sm:self-auto">
            <RotateCcw data-icon="inline-start" aria-hidden="true" />
            Demoyu sıfırla
          </Button>
        </div>

        {role === "sakin" && yoklama && <YoklamaTeyitKarti key={yoklama.id} yoklama={yoklama} />}

        <Tabs defaultValue="misafir" className="gap-5">
          <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <TabsList variant="line" className="h-auto w-full justify-start gap-1 border-b border-border p-0 sm:gap-2">
              {MODULES.map((m, i) => {
                const Icon = MODULE_ICONS[m.key]
                return (
                  <TabsTrigger
                    key={m.key}
                    value={m.key}
                    className="h-11 flex-none gap-2 px-3 text-sm data-active:text-primary after:bg-primary"
                  >
                    <span className="font-mono text-xs text-muted-foreground">{i + 1}</span>
                    <Icon aria-hidden="true" />
                    {m.label}
                    {m.key === "misafir" && role === "sakin" && pendingForResident > 0 && (
                      <span className="flex size-5 items-center justify-center rounded-full bg-warning text-[11px] font-bold text-warning-foreground">
                        {pendingForResident}
                      </span>
                    )}
                    {m.key === "deprem" && yoklama && (
                      <span className="flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive">
                        <span className="size-1.5 rounded-full bg-destructive" aria-hidden="true" />
                        Aktif
                      </span>
                    )}
                    {m.key === "tasinma" && role === "yonetici" && pendingRezervasyon > 0 && (
                      <span className="flex size-5 items-center justify-center rounded-full bg-warning text-[11px] font-bold text-warning-foreground">
                        {pendingRezervasyon}
                        <span className="sr-only"> onay bekleyen rezervasyon</span>
                      </span>
                    )}
                    {m.key === "ariza" && role === "yonetici" && awaitingAssignment > 0 && (
                      <span className="flex size-5 items-center justify-center rounded-full bg-warning text-[11px] font-bold text-warning-foreground">
                        {awaitingAssignment}
                        <span className="sr-only"> usta bekleyen kayıt</span>
                      </span>
                    )}
                  </TabsTrigger>
                )
              })}
            </TabsList>
          </div>

          <TabsContent value="misafir">
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
              <div className="flex min-w-0 flex-col gap-5">
                <BuildingMatrix
                  role={role}
                  requests={requests}
                  arizaCounts={arizaCounts}
                  selected={selected}
                  onSelect={setSelected}
                />
                <MisafirKayitlari role={role} requests={requests} />
              </div>
              <aside className="flex flex-col gap-5 lg:sticky lg:top-5 lg:self-start" aria-label="Seçili daire">
                {role === "sakin" ? (
                  <>
                    {zil}
                    {ozet}
                  </>
                ) : (
                  <>
                    {ozet}
                    {zil}
                  </>
                )}
              </aside>
            </div>
          </TabsContent>

          <TabsContent value="ariza">
            <ArizaModulu role={role} arizalar={arizalar} />
          </TabsContent>

          <TabsContent value="deprem">
            <DepremModulu
              role={role}
              requests={requests}
              yoklama={yoklama}
              sonYoklama={sonYoklama}
              selected={selected}
              onSelect={setSelected}
            />
          </TabsContent>

          <TabsContent value="tasinma">
            <TasinmaModulu role={role} rezervasyonlar={rezervasyonlar} />
          </TabsContent>
        </Tabs>

        <KvkkSeffaflik />
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:justify-between sm:px-6">
          <span>T.C. kimlik numarası, sağlık verisi veya hassas kişisel bilgi toplanmaz.</span>
          <span>Demo verisi bu tarayıcıda saklanır.</span>
        </div>
      </footer>
    </div>
  )
}
