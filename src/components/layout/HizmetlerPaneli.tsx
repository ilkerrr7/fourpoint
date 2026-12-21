import Link from "next/link";
import { Arrow, Container } from "@/components/ui";
import { MENU_SUTUNLARI } from "@/lib/hizmet-menusu";
import { SOZ } from "@/lib/sozler";
import { TestKarti } from "./TestKarti";

/**
 * Panelin altındaki söz şeridi: surec.ts GARANTI'deki "Bize bağlı süreler"
 * ile aynı söz, koşuluyla (ölçüm erişimler geldikten sonra başlar).
 */
const SOZLER = [
  `teklif ${SOZ.yaziliDonus}`,
  `ölçüm, erişimden sonra ${SOZ.olcumKurulumu}`,
  `kreatif onayı ${SOZ.kreatifOnay}`,
  `yayın ${SOZ.yayin}`,
];

/**
 * Üst menüdeki Hizmetler paneli (1024px ve üstü). Sunucu bileşeni.
 *
 * 2026-12-21: iki reklam başlığının yanına katalogdaki paket başlıkları
 * eklendi (lib/hizmet-menusu.ts). Dört sütun; her ana başlığın altında o
 * başlığın hizmetleri ya da paketleri tek satırlık bağlantılar olarak durur.
 * Kırk bağlantı sığsın diye adların altındaki açıklama satırı kaldırıldı;
 * açıklama ve fiyat sayfadadır. Reklam Sağlık Testi kartı sütunların altında
 * yatay durur. Panel yüksekse kendi içinde kayar (HeaderIstemci: max-h).
 */
export function HizmetlerPaneli({ soruSayisi }: { soruSayisi: number }) {
  return (
    <Container>
      <div className="grid grid-cols-4 gap-x-8 pt-8 pb-6">
        {MENU_SUTUNLARI.map((sutun, sira) => (
          <div key={sira} className="space-y-6">
            {sutun.map((baslik) => (
              <div key={baslik.id}>
                <Link
                  href={baslik.href}
                  id={`menu-${baslik.id}`}
                  className="mb-2 block text-12 font-medium uppercase tracking-[0.16em] text-accent transition-colors duration-150 hover:text-fg"
                >
                  {baslik.baslik}
                </Link>
                <ul aria-labelledby={`menu-${baslik.id}`}>
                  {baslik.ogeler.map((oge) => (
                    <li key={oge.href} className="border-t border-deep">
                      <Link
                        href={oge.href}
                        className="block py-2 text-14 leading-snug text-fg-muted transition-colors duration-150 hover:text-fg"
                      >
                        {oge.ad}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
        <TestKarti varyant="panel" soruSayisi={soruSayisi} className="col-span-4 mt-7" />
      </div>

      <div className="flex items-center justify-between gap-6 border-t border-deep py-3.5">
        <p className="text-13 text-fg-muted">
          Bize bağlı süreler:{" "}
          {SOZLER.map((soz, index) => (
            <span key={soz}>
              {index > 0 && " · "}
              <span className="text-fg">{soz}</span>
            </span>
          ))}
        </p>
        <Link
          href="/hizmetler"
          className="group inline-flex shrink-0 items-center gap-2 text-13 font-medium text-primary transition-colors duration-150 hover:text-fg"
        >
          Tüm hizmetleri gör <Arrow />
        </Link>
      </div>
    </Container>
  );
}
