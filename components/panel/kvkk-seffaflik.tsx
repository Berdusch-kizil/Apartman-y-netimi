import { Ban, DatabaseBackup, ShieldCheck, Timer } from "lucide-react"

const SILME_SURELERI: { label: string; sure: string }[] = [
  { label: "Deprem yoklaması yanıtları", sure: "Yoklama kapanınca" },
  { label: "Giriş-çıkış hareketleri", sure: "15 gün" },
  { label: "Misafir onay kayıtları", sure: "30 gün" },
  { label: "Taşınma rezervasyonları", sure: "Taşınmadan 30 gün sonra" },
  { label: "Kapanan arıza kayıtları", sure: "1 yıl" },
]

const TUTULMAYANLAR = ["T.C. kimlik numarası", "Sağlık verisi", "Telefon / plaka", "Fotoğraf veya kamera görüntüsü"]

export function KvkkSeffaflik() {
  return (
    <section
      aria-labelledby="kvkk-ozet-baslik"
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="kvkk-ozet-baslik" className="flex items-center gap-2 text-base font-semibold text-foreground">
          <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
          Planlanan veri güvenliği kuralları
        </h2>
        <span className="text-xs text-muted-foreground">6698 sayılı KVKK · veri minimizasyonu</span>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-2 rounded-lg bg-muted p-3">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <DatabaseBackup className="size-4 text-primary" aria-hidden="true" />
            Günlük otomatik yedekleme
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Planlanıyor: Her gece 03:00&apos;te şifreli (AES-256) yedek alınması, yedeklerin yurt içi sunucuda 7 gün
            tutulması ve ardından silinmesi.
          </p>
        </div>

        <div className="flex flex-col gap-2 rounded-lg bg-muted p-3">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Timer className="size-4 text-primary" aria-hidden="true" />
            Otomatik silinme süreleri
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Planlanıyor: Kayıtların aşağıdaki süreler dolunca otomatik silinmesi.
          </p>
          <dl className="flex flex-col gap-1">
            {SILME_SURELERI.map((s) => (
              <div key={s.label} className="flex justify-between gap-3 text-xs">
                <dt className="text-muted-foreground">{s.label}</dt>
                <dd className="shrink-0 text-right font-medium text-foreground">{s.sure}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex flex-col gap-2 rounded-lg bg-muted p-3">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Ban className="size-4 text-primary" aria-hidden="true" />
            Bu sistemde tutulmaz
          </h3>
          <ul className="flex flex-wrap gap-1.5">
            {TUTULMAYANLAR.map((t) => (
              <li key={t} className="rounded-full border border-border bg-card px-2 py-0.5 text-xs text-foreground">
                {t}
              </li>
            ))}
          </ul>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Güvenlik, daire numarasını ve oturanın adını soyadını görür. Her ekranda &quot;Kim görür?&quot; notu, o verinin
            hangi rol tarafından ne kadar süre görüldüğünü gösterir.
          </p>
        </div>
      </div>
    </section>
  )
}
