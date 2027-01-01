import Image from "next/image";
import { Container, Badge, Button, Arrow } from "@/components/ui";
import { officeAddressLine, officeMapsUrl } from "@/lib/site-config";

/**
 * Ofisin içi: yalnızca gerçek fotoğraf girer, üretilmiş görsel girmez.
 *
 * Plaza Cubes'ın Bomontiada şube sayfasındaki fotoğraflar, yazılı kullanım izni
 * gelince public/media/ofis/ altına konur ve buraya yazılır. Liste boşken bölüm
 * sayfada görünmez.
 */
const IC_FOTOLAR: { src: string; alt: string }[] = [];

/** Ofis bölümü: Plaza Cubes, Yapı Kredi Bomontiada. */
export function Bomonti() {
  return (
    <section id="ofis" className="border-t border-deep" aria-labelledby="bomonti-heading">
      <Container className="py-section">
        <div id="ofis-bilgi" className="grid scroll-mt-28 grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <Badge>Ofisimiz</Badge>
            <h2 id="bomonti-heading" className="mt-5 text-fg">
              Plaza Cubes, Bomontiada&apos;dayız.
            </h2>
            <p className="mt-6 max-w-xl text-18 leading-relaxed text-fg-muted">
              Tarihi Bomonti Bira Fabrikası&apos;nın içinde, Şişli&apos;de çalışıyoruz.
              Randevunuzu alın, işletmenizi ofisimizde birlikte konuşalım. Gelemiyorsanız görüntülü görüşürüz.
            </p>
            <p className="mt-4 text-13 text-fg-subtle">Girişteki ada çizimi temsilidir, Bomontiada&apos;nın binalarından esinlendi.</p>
          </div>
          <div className="lg:col-span-5">
            <p className="text-15 leading-relaxed text-fg-muted">{officeAddressLine}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button variant="primary" size="md" href="/iletisim">
                Ofiste görüşelim
              </Button>
              <a
                href={officeMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-11 items-center gap-2 text-15 font-medium text-primary transition-colors duration-150 hover:text-fg"
              >
                Haritada açın <Arrow />
              </a>
            </div>
          </div>
        </div>
        {IC_FOTOLAR.length > 0 && (
          <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {IC_FOTOLAR.map((f, i) => (
              <Image
                key={f.src}
                src={f.src}
                alt={f.alt}
                width={1600}
                height={900}
                sizes={i === 0 ? "(min-width: 768px) 600px, 94vw" : "(min-width: 768px) 300px, 47vw"}
                className={`h-full w-full rounded-[var(--radius-card)] object-cover ${i === 0 ? "col-span-2 row-span-2" : "aspect-[4/3]"}`}
              />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
