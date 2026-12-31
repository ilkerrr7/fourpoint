import Image from "next/image";
import { Container, Badge, Button, Arrow } from "@/components/ui";
import { officeAddressLine, officeMapsUrl } from "@/lib/site-config";

/**
 * Ofis bölümü: Plaza Cubes, bomontiada. Görsel bir çizimdir ve altında öyle
 * yazar; ofisin gerçek fotoğrafı gelince buraya o konur.
 */
export function Bomonti() {
  return (
    <section id="ofis" className="py-section border-t border-deep" aria-labelledby="bomonti-heading">
      <Container>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <figure className="lg:col-span-7">
            <Image
              src="/media/alan/bomontiada.webp"
              alt="Tuğla fabrika binaları, bacası ve avlusuyla eski bir bira fabrikasının çizimi"
              width={1440}
              height={960}
              sizes="(min-width: 1024px) 720px, 92vw"
              className="aspect-[3/2] w-full rounded-[var(--radius-card)] object-cover"
            />
            <figcaption className="mt-3 text-13 text-fg-subtle">Bomontiada, temsili çizim</figcaption>
          </figure>
          <div className="lg:col-span-5">
            <Badge>Ofisimiz</Badge>
            <h2 id="bomonti-heading" className="mt-5 text-fg">
              Plaza Cubes, Bomontiada&apos;dayız.
            </h2>
            <p className="mt-6 text-18 leading-relaxed text-fg-muted">
              Tarihi Bomonti Bira Fabrikası&apos;nın içinde, Şişli&apos;de çalışıyoruz. Randevunuzu alın, işletmenizi
              ofisimizde birlikte konuşalım. Gelemiyorsanız görüntülü görüşürüz.
            </p>
            <p className="mt-4 text-15 leading-relaxed text-fg-muted">{officeAddressLine}</p>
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
      </Container>
    </section>
  );
}
