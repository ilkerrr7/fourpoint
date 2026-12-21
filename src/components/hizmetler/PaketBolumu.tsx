import Link from "next/link";
import { Container, Badge, Arrow } from "@/components/ui";
import {
  type KatalogGrubu,
  type KatalogUrunu,
  fiyatTutari,
  fiyatKosulu,
  urunCapasi,
} from "@/lib/katalog";

/**
 * /hizmetler sayfasında bir paket başlığı (lib/katalog.ts) ve altındaki
 * ürünler. Sunucu bileşeni: ad, özet, fiyat ve kapsam ilk HTML'de gelir;
 * kapsam yerel <details> içinde, JavaScript olmadan açılır.
 *
 * Her ürün bir çapadır (#paket-01); menü ve odak sayfaları doğrudan ürüne
 * iner, inilen ürün (:target) hafif mavi zeminle belli olur. `eskiCapalar`
 * 2026-12-21'den önce paylaşılmış bağlantıların indiği görünmez çapalardır.
 */
function PaketSatiri({ urun }: { urun: KatalogUrunu }) {
  const id = urunCapasi(urun);
  const baslikId = `${id}-baslik`;

  return (
    <article
      id={id}
      aria-labelledby={baslikId}
      className="grid grid-cols-1 md:grid-cols-12 gap-x-10 gap-y-4 py-9 border-b border-deep scroll-mt-28 target:bg-primary/5"
    >
      <div className="md:col-span-8">
        <h3 id={baslikId} className="text-fg">
          {urun.ad}
        </h3>
        <p className="mt-3 text-fg-muted text-16 leading-relaxed max-w-2xl">{urun.ozet}</p>

        {urun.kapsam && (
          <details className="group mt-4">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-[var(--radius-button)] text-15 font-medium text-fg transition-colors duration-150 hover:text-accent [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">Kapsamı gör</span>
              <span className="hidden group-open:inline">Kapsamı gizle</span>
              <span className="sr-only">: {urun.ad}</span>
              <svg
                className="w-4 h-4 text-primary transition-transform duration-200 ease-out group-open:rotate-180"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <ul className="mt-4 space-y-3 max-w-2xl">
              {urun.kapsam.map((madde) => (
                <li key={madde} className="flex items-baseline gap-3 text-fg-muted text-15 leading-relaxed">
                  <span className="text-primary shrink-0" aria-hidden="true">
                    —
                  </span>
                  {madde}
                </li>
              ))}
            </ul>
          </details>
        )}

        {urun.not && <p className="mt-4 text-14 leading-relaxed text-fg-subtle max-w-2xl">{urun.not}</p>}
      </div>

      <div className="md:col-span-4 md:text-right">
        <p className="font-heading text-22 font-semibold text-fg whitespace-nowrap">{fiyatTutari(urun)}</p>
        <p className="mt-1 text-13 text-fg-subtle">{fiyatKosulu(urun)}</p>
      </div>
    </article>
  );
}

export function PaketBolumu({
  grup,
  yuzey = false,
  ozetSayfalari = [],
}: {
  grup: KatalogGrubu;
  yuzey?: boolean;
  /** Başlığın kısa özet sayfaları (odak sayfaları): kısa cevap ve sık sorulanlar */
  ozetSayfalari?: { kisaAd: string; path: string }[];
}) {
  return (
    <section
      id={grup.id}
      className={`py-section-sm border-t border-deep scroll-mt-20 ${yuzey ? "bg-surface" : ""}`}
      aria-labelledby={`${grup.id}-heading`}
    >
      {grup.eskiCapalar?.map((capa) => (
        <span key={capa} id={capa} className="block scroll-mt-20" aria-hidden="true" />
      ))}
      <Container>
        <div className="max-w-4xl space-y-5">
          <Badge>Paketler</Badge>
          <h2 id={`${grup.id}-heading`} className="text-fg">
            {grup.baslik}
          </h2>
          <p className="text-fg-muted text-18 leading-relaxed max-w-2xl">{grup.giris}</p>
          {ozetSayfalari.length > 0 && (
            <div className="flex flex-col items-start">
              {ozetSayfalari.map((ozet) => (
                <Link
                  key={ozet.path}
                  href={ozet.path}
                  className="group inline-flex min-h-11 items-center gap-2 text-15 font-medium text-primary transition-colors duration-150 hover:text-fg"
                >
                  {ozet.kisaAd}: kısa özet ve sık sorulanlar <Arrow />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-deep mt-10 md:mt-12 max-w-5xl">
          {grup.urunler.map((urun) => (
            <PaketSatiri key={urun.kod} urun={urun} />
          ))}
        </div>
      </Container>
    </section>
  );
}
