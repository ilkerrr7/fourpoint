import { Container } from "@/components/ui";
import { PageTransition } from "@/components/layout/PageTransition";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/schema";

/** Yasal sayfaların ortak görünüşü: [başlık, paragraflar]. */
export function YasalMetin({ baslik, yol, bolumler }: { baslik: string; yol: string; bolumler: [string, string[]][] }) {
  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd([{ name: baslik, path: yol }])} />
      <section className="py-16 md:py-24 bg-ink" aria-labelledby="yasal-heading">
        <Container>
          <div className="max-w-3xl mx-auto">
            <h1 id="yasal-heading" className="font-heading text-28 md:text-36 font-semibold text-fg mb-8">
              {baslik}
            </h1>
            <div className="space-y-6 text-fg-muted leading-relaxed">
              {bolumler.map(([ad, metin]) => (
                <div key={ad} className="space-y-4">
                  <h2 className="font-heading text-22 font-semibold text-fg mt-8">{ad}</h2>
                  {metin.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </PageTransition>
  );
}
