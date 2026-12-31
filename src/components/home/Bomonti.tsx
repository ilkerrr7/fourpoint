import Image from "next/image";
import { Container, Badge, Button, Arrow } from "@/components/ui";
import { officeAddressLine, officeMapsUrl } from "@/lib/site-config";

/**
 * Ofis bölümü: Plaza Cubes, Yapı Kredi Bomontiada.
 *
 * public/media/ofis/{avlu,sokak}.webp: gerçek binanın fotoğraflarına bakılarak
 * yapay zekâyla hazırlandı; resim altı bunu söyler. Ofisin içi bilerek yok:
 * gerçek iç fotoğraf gelmeden oda uydurulmaz.
 */
export function Bomonti() {
  return (
    <section id="ofis" className="py-section border-t border-deep" aria-labelledby="bomonti-heading">
      <Container>
        <Image
          src="/media/ofis/avlu.webp"
          alt="Akşam ışığında Bomontiada: hardal sarısı cepheli tarihi bira fabrikası, tuğla baca ve avlu"
          width={1536}
          height={1024}
          sizes="(min-width: 1280px) 1216px, 94vw"
          className="aspect-[3/2] w-full rounded-[var(--radius-card)] object-cover object-top md:aspect-[16/9]"
        />
        <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <Badge>Ofisimiz</Badge>
            <h2 id="bomonti-heading" className="mt-5 text-fg">
              Plaza Cubes, Bomontiada&apos;dayız.
            </h2>
            <p className="mt-6 max-w-xl text-18 leading-relaxed text-fg-muted">
              Tarihi Bomonti Bira Fabrikası&apos;nın içinde, Şişli&apos;de çalışıyoruz.
              Randevunuzu alın, işletmenizi ofisimizde birlikte konuşalım. Gelemiyorsanız görüntülü görüşürüz.
            </p>
            <p className="mt-4 max-w-xl text-15 leading-relaxed text-fg-muted">{officeAddressLine}</p>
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
          <figure className="lg:col-span-5">
            <Image
              src="/media/ofis/sokak.webp"
              alt="Bomontiada'nın sokaktan görünüşü"
              width={1536}
              height={1024}
              sizes="(min-width: 1024px) 500px, 94vw"
              className="aspect-[3/2] w-full rounded-[var(--radius-card)] object-cover"
            />
            <figcaption className="mt-3 text-13 text-fg-subtle">
              Görseller gerçek binaya bakılarak yapay zekâyla hazırlandı.
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  );
}
