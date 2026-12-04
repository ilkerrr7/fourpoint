import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { Container, SectionHeading, Badge, Button, Card } from "@/components/ui";
import { PageTransition } from "@/components/layout/PageTransition";
import { AmbientField } from "@/components/home/AmbientField";
import { ProcessRoute, RouteStep } from "@/components/effects/ProcessRoute";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/schema";
import { SOZ, sayiYazi } from "@/lib/sozler";
import {
  ADIMLAR,
  SOZ_SERIDI,
  TESLIMATLAR,
  RAPOR_ICERIGI,
  SIZDEN,
  BIZDEN,
  ILK_90_GUN,
  GARANTI,
  AYRILIK,
} from "@/lib/surec";

export const metadata: Metadata = pageMetadata({
  title: "Nasıl Çalışıyoruz: Gün Gün Reklam Süreci",
  description: `Keşif görüşmesinden ilk rapora ${sayiYazi(ADIMLAR.length)} adım ve her adımın süresi: ${SOZ.yaziliDonus} içinde teklif, ${SOZ.olcumKurulumu} içinde ölçüm kurulumu, onayınız olmadan yayın yok.`,
  path: "/nasil-calisiyoruz",
  shareImage: "file",
});

const TEKRAR_EDEN = ADIMLAR.filter((adim) => adim.tekrarEder).length;
const BIR_KEZ = ADIMLAR.length - TEKRAR_EDEN;

/** Metin lib/surec.ts'de, süreler lib/sozler.ts'de; bu dosya yalnızca yerleşimi kurar. */
export default function NasilCalisiyoruzPage() {
  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd([{ name: "Nasıl Çalışıyoruz", path: "/nasil-calisiyoruz" }])} />
      {/* sayfanın arkasındaki ışık alanı; adımlar opak (ana sayfadaki Süreç gibi) */}
      <AmbientField mode="page" />

      {/* Header + rakam şeridi */}
      <section className="py-16 md:py-24" aria-labelledby="nasil-heading">
        <Container>
          <SectionHeading
            as="h1"
            headingId="nasil-heading"
            badge="Süreç"
            title="Her adım, her süre."
            description="İlk görüşmeden ilk rapora ne zaman ne olacağını baştan bilin. Sürpriz yok, gizli adım yok."
          />

          {/* Sözler, rakamla: değerler lib/sozler.ts'den */}
          <div className="mt-14 md:mt-16">
            <h2 id="soz-seridi-heading" className="sr-only">
              Rakamlarla sözlerimiz
            </h2>
            <ul className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-px overflow-hidden rounded-[var(--radius-card)] border border-deep bg-deep">
              {SOZ_SERIDI.map((soz) => (
                <li key={soz.aciklama} className="bg-ink p-5 md:p-6 flex flex-col">
                  <p className="flex items-baseline gap-2">
                    <span className="font-heading text-48 font-semibold leading-none text-fg">{soz.sayi}</span>
                    {" "}
                    <span className="text-15 font-medium text-accent">{soz.birim}</span>
                  </p>
                  <p className="mt-3 text-14 leading-relaxed text-fg-muted">{soz.aciklama}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Adımlar */}
      <section className="py-12 md:py-20 bg-surface border-t border-deep" aria-labelledby="adimlar-heading">
        <Container>
          <div className="max-w-3xl mx-auto mb-12 md:mb-16 space-y-5">
            <Badge>Adım Adım</Badge>
            <h2 id="adimlar-heading" className="text-fg">
              İlk görüşmeden ilk rapora
            </h2>
            <p className="text-fg-muted text-18 leading-relaxed">
              İlk {sayiYazi(BIR_KEZ)} adım bir kez yaşanır; son {sayiYazi(TEKRAR_EDEN)} adım her hafta ve
              her ay tekrar eder.
            </p>
          </div>

          {/* Süreç rotası, dikey: düğüm numara kutusunun solunda ve merkezine hizalı
              (--route-y 28px = kutunun yarısı), adım arası 3.5rem */}
          <ProcessRoute direction="vertical" className="max-w-3xl mx-auto [--route-y:28px] [--route-gap:3.5rem]">
            {ADIMLAR.map((adim, index) => (
              <RouteStep key={adim.baslik} index={index}>
                <div className="flex items-start gap-6">
                  <div className="shrink-0 w-14 h-14 rounded-[var(--radius-button)] bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <span className="font-heading text-22 font-semibold text-primary">{index + 1}</span>
                  </div>
                  <div className="flex-1 pt-1">
                    <p className="text-14 font-medium text-accent">{adim.zaman}</p>
                    <h3 className="mt-2 mb-3 text-fg">{adim.baslik}</h3>
                    <p className="text-fg-muted text-16 leading-relaxed">{adim.metin}</p>
                    {adim.kaynak && (
                      <p className="mt-3 text-13 text-fg-subtle">
                        Kaynak:{" "}
                        <a
                          href={adim.kaynak.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary underline-offset-4 hover:underline hover:text-fg transition-colors duration-150"
                        >
                          {adim.kaynak.metin}
                        </a>
                      </p>
                    )}
                  </div>
                </div>
              </RouteStep>
            ))}
          </ProcessRoute>
        </Container>
      </section>

      {/* Her ay elinize geçenler */}
      <section id="teslimatlar" className="py-section-sm border-t border-deep" aria-labelledby="teslimatlar-heading">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
            <div className="lg:col-span-5 space-y-5">
              <Badge>Teslimatlar</Badge>
              <h2 id="teslimatlar-heading" className="text-fg">
                Her ay elinize geçenler
              </h2>
              <p className="text-fg-muted text-18 leading-relaxed">Biri eksikse sormanız yeterli.</p>
            </div>

            <div className="lg:col-span-7">
              <table className="w-full text-left">
                <caption className="sr-only">Her ay elinize geçenler: ne, ne zaman, nasıl</caption>
                <thead>
                  <tr className="border-b border-line-strong">
                    <th scope="col" className="py-3 pr-4 text-13 font-medium tracking-[0.2em] uppercase text-fg-subtle">Ne</th>
                    <th scope="col" className="py-3 pr-4 text-13 font-medium tracking-[0.2em] uppercase text-fg-subtle">Ne zaman</th>
                    <th scope="col" className="hidden sm:table-cell py-3 text-13 font-medium tracking-[0.2em] uppercase text-fg-subtle">Nasıl</th>
                  </tr>
                </thead>
                <tbody>
                  {TESLIMATLAR.map((satir) => (
                    <tr key={satir.ne} className="border-b border-deep align-top">
                      <th scope="row" className="py-4 pr-4 text-15 font-medium text-fg">
                        {satir.ne}
                        <span className="sm:hidden block mt-1 text-14 font-normal text-fg-subtle">{satir.nasil}</span>
                      </th>
                      <td className="py-4 pr-4 text-15 text-accent">{satir.zaman}</td>
                      <td className="hidden sm:table-cell py-4 text-15 text-fg-muted">{satir.nasil}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Raporda neler var? */}
          <div id="rapor" className="mt-16 md:mt-20">
            <h3 className="text-fg">Raporda neler var?</h3>
            <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px overflow-hidden rounded-[var(--radius-card)] border border-deep bg-deep">
              {RAPOR_ICERIGI.map((madde) => (
                <div key={madde.etiket} className="bg-ink p-6">
                  <dt className="text-15 font-medium text-fg">{madde.etiket}</dt>
                  <dd className="mt-2 text-15 leading-relaxed text-fg-muted">{madde.metin}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-16 text-fg">
              Raporu okurken bir terime takılırsanız, raporu biz yanlış yazmışız demektir.
            </p>
          </div>
        </Container>
      </section>

      {/* Sizden ne istiyoruz? */}
      <section id="sorumluluklar" className="py-section-sm bg-surface border-t border-deep" aria-labelledby="sizden-heading">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
            <div className="lg:col-span-5 space-y-5">
              <Badge>İki Tarafın İşi</Badge>
              <h2 id="sizden-heading" className="text-fg">
                Sizden ne istiyoruz?
              </h2>
              <p className="text-fg-muted text-18 leading-relaxed">
                Reklam müşteriyi kapınıza getirir; içeri almak sizin elinizde. Birlikte çalışırken
                sizden {sayiYazi(SIZDEN.length)} şey istiyoruz.
              </p>
            </div>

            <div className="lg:col-span-7">
              <ol className="border-t border-deep">
                {SIZDEN.map((madde, index) => (
                  <li key={madde} className="flex gap-5 py-5 border-b border-deep">
                    <span className="font-heading text-14 text-fg-subtle pt-0.5" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-16 leading-relaxed text-fg">{madde}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-16 leading-relaxed text-fg-muted border-l border-primary pl-4">
                <span className="text-fg font-medium">Bizden de şunu bekleyin:</span> {BIZDEN}
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* İlk 90 gün */}
      <section id="ilk-90-gun" className="py-section-sm border-t border-deep" aria-labelledby="ilk-90-heading">
        <Container>
          <div className="max-w-3xl space-y-5">
            <Badge>İlk 90 Gün</Badge>
            <h2 id="ilk-90-heading" className="text-fg">
              İlk üç ay: önce yeni müşteri
            </h2>
            <p className="text-fg-muted text-18 leading-relaxed">
              İlk üç ay reklam yönetimine odaklanırız; öncelik size yeni müşteri getirmek.
            </p>
          </div>

          <div className="max-w-5xl mt-12 md:mt-16">
            <ProcessRoute>
              {ILK_90_GUN.map((nokta, index) => (
                <RouteStep key={nokta.gun} index={index}>
                  <p className="font-heading text-36 font-semibold text-fg">{nokta.gun}</p>
                  <p className="mt-3 text-fg-muted text-16 leading-relaxed">{nokta.metin}</p>
                </RouteStep>
              ))}
            </ProcessRoute>
          </div>
        </Container>
      </section>

      {/* Garanti ve ayrılık */}
      <section className="py-section-sm bg-surface border-t border-deep" aria-label="Garanti ve ayrılık">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <Card id="garanti" variant="elevated" className="p-6 md:p-10 h-full">
              <h2 className="text-fg text-28">Garanti veriyor musunuz?</h2>
              <p className="mt-4 text-fg-muted text-16 leading-relaxed">{GARANTI.giris}</p>
              <p className="mt-6 text-13 font-medium tracking-[0.2em] uppercase text-fg-subtle">
                Garanti ettiklerimiz
              </p>
              <ul className="mt-4 space-y-3">
                {GARANTI.verdiklerimiz.map((madde) => (
                  <li key={madde} className="flex items-start gap-3 text-fg text-16 leading-relaxed">
                    <svg
                      className="w-5 h-5 text-primary shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                    {madde}
                  </li>
                ))}
              </ul>
            </Card>

            <Card id="ayrilik" variant="elevated" className="p-6 md:p-10 h-full">
              <h2 className="text-fg text-28">Yollarımızı ayırırsak</h2>
              <p className="mt-4 text-fg-muted text-16 leading-relaxed">{AYRILIK.giris}</p>
              <ul className="mt-6 space-y-3">
                {AYRILIK.maddeler.map((madde) => (
                  <li key={madde} className="flex items-start gap-3 text-fg text-16 leading-relaxed">
                    <span className="text-primary shrink-0" aria-hidden="true">—</span>
                    {madde}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 text-center border-t border-deep" aria-label="İlk adım">
        <Container>
          <Badge>İlk Adım</Badge>
          <h2 className="text-fg mt-4 mb-4">İlk adımı birlikte atalım.</h2>
          <p className="text-fg-muted text-18 mb-8 max-w-xl mx-auto">
            Keşif görüşmesi ücretsizdir, {SOZ.kesifGorusmesi} sürer ve bağlayıcı değildir. Gördüğümüz
            eksikleri {SOZ.yaziliDonus} içinde yazılı göndeririz.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" size="lg" href="/iletisim">
              Ücretsiz Görüşme Al
            </Button>
            <Button variant="secondary" size="lg" href="/hizmetler#saglik-testi">
              Önce Testi Yapın
            </Button>
          </div>
        </Container>
      </section>
    </PageTransition>
  );
}
