import Image from "next/image";
import { Container, SectionHeading } from "@/components/ui";
import { ALANLAR } from "@/lib/alanlar";

/** Çalıştığımız alanlar: sekiz görselli kart. Sunucu bileşeni, metin ilk HTML'de. */
export function Alanlar() {
  return (
    <section id="alanlar" className="py-section border-t border-deep">
      <Container>
        <SectionHeading
          badge="Kimlerle Çalışıyoruz"
          title="Her alanda çalışıyoruz."
          description="Hekimden e-ticaret mağazasına, stüdyodan restorana: işin dili değişir, ekip aynı kalır. Alanınız burada yoksa da yazın."
          align="left"
        />
        <ul className="mt-10 md:mt-12 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {ALANLAR.map((alan) => (
            <li key={alan.gorsel}>
              <Image
                src={`/media/alan/${alan.gorsel}.webp`}
                alt=""
                width={960}
                height={640}
                sizes="(min-width: 1024px) 300px, 46vw"
                className="aspect-[3/2] w-full rounded-[var(--radius-card)] object-cover"
              />
              <h3 className="mt-3 text-16 sm:mt-4 sm:text-18 font-semibold text-fg">{alan.ad}</h3>
              <p className="mt-1.5 text-14 leading-relaxed text-fg-muted sm:text-15">{alan.metin}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
