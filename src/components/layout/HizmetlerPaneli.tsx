import Link from "next/link";
import { Arrow, Container } from "@/components/ui";
import { MENU_GRUPLARI } from "@/lib/hizmetler";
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
 * Üst menüdeki Hizmetler paneli (1024px ve üstü). Sunucu bileşeni: on üç
 * hizmet, her birinin altında bir satırlık kanca (hizmetler.ts `kanca`),
 * Reklam Sağlık Testi kartı ve yazılı süreler. Açılıp kapanmasını
 * HeaderIstemci yönetir; bağlantıya tıklanınca panel kapanır.
 *
 * 1280px ve üstünde dört sütun (üç grup + test kartı); 1024–1279px arasında
 * üç grup yan yana, test kartı altta yatay.
 */
export function HizmetlerPaneli({ soruSayisi }: { soruSayisi: number }) {
  return (
    <Container>
      <div className="grid grid-cols-3 gap-x-10 gap-y-6 pt-8 pb-7 xl:grid-cols-[1fr_1fr_1fr_1.2fr]">
        {MENU_GRUPLARI.map((grup) => (
          <div key={grup.id}>
            <p
              id={`menu-${grup.id}`}
              className="mb-3 text-13 font-medium uppercase tracking-[0.2em] text-fg-subtle"
            >
              {grup.menuBaslik}
            </p>
            <ul aria-labelledby={`menu-${grup.id}`}>
              {grup.hizmetler.map((hizmet) => (
                <li key={hizmet.id} className="border-t border-deep">
                  <Link href={`/hizmetler#${hizmet.id}`} className="group block py-2.5">
                    <span className="block text-15 font-medium text-fg transition-colors duration-150 group-hover:text-accent">
                      {hizmet.kisaAd ?? hizmet.title}
                    </span>
                    <span className="mt-0.5 block text-13 text-fg-subtle transition-colors duration-150 group-hover:text-fg-muted">
                      {hizmet.kanca}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <TestKarti varyant="panel" soruSayisi={soruSayisi} className="col-span-3 xl:col-span-1 xl:self-start" />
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
