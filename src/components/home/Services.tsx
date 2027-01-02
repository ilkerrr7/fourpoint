import Link from "next/link";
import { Container, SectionHeading } from "@/components/ui";
import { HizmetAdasi } from "@/components/hizmetler/HizmetAdasi";
import { REKLAM_GRUPLARI, DESTEK_GRUBU, HIZMET_SAYISI } from "@/lib/hizmetler";

const GRUPLAR = [...REKLAM_GRUPLARI, DESTEK_GRUBU];

/**
 * Hizmetler: her hizmet bir mini ada. Ad ve satır lib/hizmetler.ts'den gelir.
 * Kartlara paylaşılmış eski çapalar (/#hizmetler-google, /#web-icerik) grubun
 * ilk kartına iner.
 */
export function Services() {
  return (
    <section id="hizmetler" className="py-section">
      <Container>
        <SectionHeading
          badge="Hizmetler"
          title="Adada neler yapıyoruz?"
          description={`${HIZMET_SAYISI} hizmet, ${HIZMET_SAYISI} küçük ada. Birini seçin, kapsamını ve süresini açıkça görün.`}
          align="left"
        />
        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-7 md:mt-14 md:grid-cols-3 md:gap-x-5 md:gap-y-10 lg:grid-cols-4">
          {GRUPLAR.flatMap((grup) =>
            grup.hizmetler.map((h, i) => (
              <li key={h.id} id={i === 0 && grup.id !== "hizmetler-meta" ? grup.id : undefined} className="hizmet-kart scroll-mt-28" data-kart="">
                <Link id={`hizmet-${h.id}`} href={`/hizmetler#${h.id}`} className="group block">
                  <HizmetAdasi
                    id={h.id}
                    sizes="(min-width: 1024px) 290px, (min-width: 768px) 30vw, 46vw"
                    className="rounded-[var(--radius-card)]"
                  />
                  <span className="mt-3 block text-12 font-medium text-accent sm:mt-4 sm:text-13">{grup.label}</span>
                  <h3 className="mt-1 text-16 font-semibold text-fg transition-colors duration-150 group-hover:text-accent sm:text-18">
                    {h.kisaAd ?? h.title}
                  </h3>
                  <span className="mt-1 block text-14 leading-relaxed text-fg-muted sm:text-15">{h.kanca}</span>
                </Link>
              </li>
            )),
          )}
        </ul>
      </Container>
    </section>
  );
}
