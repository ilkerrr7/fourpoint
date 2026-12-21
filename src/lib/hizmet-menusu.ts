import { REKLAM_GRUPLARI } from "@/lib/hizmetler";
import { KATALOG_GRUPLARI, urunCapasi } from "@/lib/katalog";

/**
 * Üst menüdeki Hizmetler panelinin ana başlıkları (2026-12-21).
 *
 * İki reklam başlığı (Meta, Google) yerinde durur; katalogdaki paketler
 * kendi ana başlıklarıyla eklenir. Her başlığın altında o başlığın
 * hizmetleri ya da paketleri listelenir; hepsi /hizmetler sayfasında kendi
 * çapasına iner. Panel dört sütundur; başlıklar sütunlara boyları dengeli
 * olacak biçimde elle dağıtıldı.
 */
export interface MenuBasligi {
  id: string;
  baslik: string;
  href: string;
  ogeler: { ad: string; href: string }[];
}

const reklam: MenuBasligi[] = REKLAM_GRUPLARI.map((grup) => ({
  id: grup.id,
  baslik: grup.menuBaslik,
  href: `/hizmetler#${grup.id}`,
  ogeler: grup.hizmetler.map((hizmet) => ({ ad: hizmet.kisaAd ?? hizmet.title, href: `/hizmetler#${hizmet.id}` })),
}));

const paket = (id: string): MenuBasligi => {
  const grup = KATALOG_GRUPLARI.find((g) => g.id === id);
  if (!grup) throw new Error(`Katalogda ${id} başlığı yok`);
  return {
    id: grup.id,
    baslik: grup.baslik,
    href: `/hizmetler#${grup.id}`,
    ogeler: grup.urunler.map((urun) => ({ ad: urun.ad, href: `/hizmetler#${urunCapasi(urun)}` })),
  };
};

export const MENU_SUTUNLARI: MenuBasligi[][] = [
  reklam,
  [paket("paketler-sosyal"), paket("paketler-randevu"), paket("paketler-klinik")],
  [paket("paketler-eticaret"), paket("paketler-muzik"), paket("paketler-sektor")],
  [paket("paketler-ek"), paket("paketler-proje")],
];

/** Panelde listelenmeyen başlık kalmasın: yeni bir katalog grubu eklenince derleme burada durur. */
const menudeki = new Set(MENU_SUTUNLARI.flat().map((b) => b.id));
for (const grup of KATALOG_GRUPLARI) {
  if (!menudeki.has(grup.id)) throw new Error(`"${grup.baslik}" başlığı Hizmetler menüsüne eklenmemiş`);
}
