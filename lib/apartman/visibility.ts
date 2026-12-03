import type { DataCategory, Role } from "./types"

export interface RoleAccess {
  role: Role
  allowed: boolean
  scope: string
}

export interface VisibilityRule {
  title: string
  purpose: string
  retention: string
  access: RoleAccess[]
}

export const VISIBILITY: Record<DataCategory, VisibilityRule> = {
  misafir: {
    title: "Misafir onay kaydı",
    purpose: "Bina girişinde kimin, hangi daireye, hangi amaçla geldiğinin onaylanması.",
    retention: "30 gün sonra otomatik silinir",
    access: [
      { role: "sakin", allowed: true, scope: "Yalnızca ilgili daire sakini" },
      { role: "guvenlik", allowed: true, scope: "Nöbetçi güvenlik görevlisi" },
      { role: "yonetici", allowed: false, scope: "Erişemez · yalnızca anonim sayı" },
    ],
  },
  daireOzeti: {
    title: "Daire özeti",
    purpose: "Daireye ait operasyonel durumun rol bazlı özetlenmesi.",
    retention: "Sakinlik süresince tutulur, taşınmada 30 gün içinde silinir",
    access: [
      { role: "sakin", allowed: true, scope: "Yalnızca kendi dairesi" },
      { role: "yonetici", allowed: true, scope: "Tüm daireler · aidat ve arıza" },
      { role: "guvenlik", allowed: true, scope: "Yalnızca doluluk ve giriş-çıkış" },
    ],
  },
  aidat: {
    title: "Aidat durumu",
    purpose: "Ortak gider tahsilatının takibi.",
    retention: "Yasal saklama süresi boyunca (10 yıl) tutulur",
    access: [
      { role: "sakin", allowed: true, scope: "Yalnızca kendi dairesi" },
      { role: "yonetici", allowed: true, scope: "Tüm daireler" },
      { role: "guvenlik", allowed: false, scope: "Erişemez" },
    ],
  },
  ariza: {
    title: "Arıza kaydı",
    purpose: "Arızanın bildirilmesi, ustaya atanması ve çözümün takibi.",
    retention: "İş kapandıktan 1 yıl sonra otomatik silinir",
    access: [
      { role: "sakin", allowed: true, scope: "Yalnızca kendi kayıtları" },
      { role: "yonetici", allowed: true, scope: "Tüm kayıtlar · usta atama" },
      { role: "guvenlik", allowed: true, scope: "Yalnızca ortak alan özeti · daire içi kapalı" },
    ],
  },
  usta: {
    title: "Usta havuzu",
    purpose: "Yönetimin anlaşmalı olduğu ustaların uzmanlık ve iş yükü bilgisi.",
    retention: "Sözleşme süresince tutulur",
    access: [
      { role: "yonetici", allowed: true, scope: "Tüm ustalar ve iş yükü" },
      { role: "sakin", allowed: true, scope: "Yalnızca kendi işine atanan usta" },
      { role: "guvenlik", allowed: false, scope: "Erişemez" },
    ],
  },
  girisCikis: {
    title: "Giriş-çıkış hareketi",
    purpose: "Bina güvenliğinin sağlanması.",
    retention: "15 gün sonra otomatik silinir",
    access: [
      { role: "guvenlik", allowed: true, scope: "Nöbetçi güvenlik görevlisi" },
      { role: "sakin", allowed: true, scope: "Yalnızca kendi dairesi" },
      { role: "yonetici", allowed: false, scope: "Erişemez" },
    ],
  },
  deprem: {
    title: "Deprem yoklaması",
    purpose:
      "Afet anında yalnızca durum (Güvendeyim / Yardım Lazım) ve konum teyidi toplanır. Sağlık bilgisi istenmez ve kaydedilmez.",
    retention: "Yalnızca acil durum süresince görülür · yoklama kapanınca daire yanıtları silinir",
    access: [
      { role: "sakin", allowed: true, scope: "Yalnızca kendi yanıtı" },
      { role: "yonetici", allowed: true, scope: "Tüm daireler · yalnızca acil durum süresince" },
      { role: "guvenlik", allowed: true, scope: "Tüm daireler · yalnızca acil durum süresince" },
    ],
  },
  tasinma: {
    title: "Taşınma rezervasyonu",
    purpose:
      "Nakliye asansörünün ve giriş kapısının planlanması. Yalnızca daire no, gün, saat aralığı ve taşınma yönü tutulur; nakliye firması, plaka veya telefon istenmez.",
    retention: "Taşınma tarihinden 30 gün sonra otomatik silinir",
    access: [
      { role: "sakin", allowed: true, scope: "Kendi rezervasyonu · diğerleri yalnızca “dolu saat”" },
      { role: "yonetici", allowed: true, scope: "Tüm rezervasyonlar · onay / red" },
      { role: "guvenlik", allowed: true, scope: "Yalnızca onaylı taşınmaların günü, saati ve daire no" },
    ],
  },
  binaMatrisi: {
    title: "Bina matrisi",
    purpose: "Dairelerin durumunun tek bakışta, rol bazlı gösterimi.",
    retention: "Anlık görünüm · ayrıca saklanmaz",
    access: [
      { role: "sakin", allowed: true, scope: "Yalnızca kendi dairesinin durumu" },
      { role: "yonetici", allowed: true, scope: "Aidat ve arıza göstergeleri" },
      { role: "guvenlik", allowed: true, scope: "Doluluk ve misafir göstergeleri" },
    ],
  },
}
