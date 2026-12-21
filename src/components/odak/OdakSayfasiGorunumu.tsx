import Link from "next/link";
import { Container, SectionHeading, Card, Badge, Button, Arrow } from "@/components/ui";
import { PageTransition } from "@/components/layout/PageTransition";
import { AmbientField } from "@/components/home/AmbientField";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, faqPageJsonLd, serviceJsonLd } from "@/lib/schema";
import { siteConfig, officeAddressLine, officeMapsUrl, formatPhone } from "@/lib/site-config";
import { SOZ } from "@/lib/sozler";
import type { OdakSayfasi } from "@/lib/odak-sayfalari";

/**
 * Odak sayfalarının ortak görünümü (lib/odak-sayfalari.ts). Sunucu bileşeni:
 * bütün metin ilk HTML'de gelir, yapısal veri sayfanın görünen metninden üretilir.
 */
/** Reklam sayfalarının ortak "başlamadan önce" maddeleri (sayfa kendi maddesini vermediyse). */
const REKLAM_SOZLERI: NonNullable<OdakSayfasi["sozler"]> = [
  { baslik: "Görüşme", metin: `${SOZ.kesifGorusmesi}, ücretsiz ve bağlayıcı değil.` },
  {
    baslik: "Yazılı dönüş",
    metin: `Görüşmeden sonra ${SOZ.yaziliDonus} içinde. Değiştirilecek bir şey görürsek listesini, görmezsek bunu da açıkça yazarız.`,
  },
  { baslik: "Hesap", metin: "Reklam hesabı sizin adınıza kalır; şifrenizi istemeyiz." },
  {
    baslik: "Ödeme",
    metin: "Reklam bütçesi doğrudan Meta'ya ya da Google'a gider; ajans ücreti ayrı bir kalemdir.",
  },
  { baslik: "Süre", metin: "Reklam ve sosyal medya yönetiminde aylık çalışırız; çıkış cezası yoktur." },
];

/** Reklam sayfalarının ortak kapanışı (sayfa kendi kapanışını vermediyse). */
const REKLAM_KAPANISI: NonNullable<OdakSayfasi["kapanis"]> = {
  baslik: "Mevcut hesabınıza birlikte bakalım.",
  metin: `Gördüğümüz eksikleri görüşmeden sonra ${SOZ.yaziliDonus} içinde yazılı göndeririz; bizimle çalışmasanız da liste sizde kalır.`,
};

export function OdakSayfasiGorunumu({ sayfa }: { sayfa: OdakSayfasi }) {
  const kimlik = sayfa.path.slice(1);
  const kapanis = sayfa.kapanis ?? REKLAM_KAPANISI;

  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd([{ name: sayfa.kisaAd, path: sayfa.path }])} />
      <JsonLd
        data={serviceJsonLd({
          name: sayfa.title,
          description: sayfa.description,
          serviceType: sayfa.hizmetTuru,
          path: sayfa.path,
        })}
      />
      <JsonLd data={faqPageJsonLd(sayfa.sss)} />
      <AmbientField mode="page" />

      {/* Başlık */}
      <section className="py-16 md:py-24" aria-labelledby={`${kimlik}-heading`}>
        <Container>
          <SectionHeading
            as="h1"
            headingId={`${kimlik}-heading`}
            badge={sayfa.rozet}
            title={sayfa.h1}
            description={sayfa.giris}
          />
        </Container>
      </section>

      {/* Kimin için */}
      <section className="py-section-sm bg-surface border-t border-deep" aria-labelledby={`${kimlik}-kim`}>
        <Container>
          <div className="max-w-3xl">
            <h2 id={`${kimlik}-kim`} className="text-fg mb-6">
              {sayfa.kimIcin.baslik}
            </h2>
            <ul className="space-y-4 text-fg-muted text-18 leading-relaxed">
              {sayfa.kimIcin.maddeler.map((madde) => (
                <li key={madde} className="flex gap-3">
                  <span aria-hidden="true" className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{madde}</span>
                </li>
              ))}
            </ul>

            {sayfa.adresGoster && (
              <address className="mt-10 not-italic border-t border-deep pt-8 text-fg-muted text-16 leading-relaxed">
                <p className="text-13 font-medium tracking-[0.2em] uppercase text-fg-subtle">Ofis</p>
                <p className="mt-3 text-fg text-18">{siteConfig.displayName}</p>
                <p className="mt-1">{officeAddressLine}</p>
                {siteConfig.contact.phone && (
                  <p className="mt-1">
                    <a
                      href={`tel:${siteConfig.contact.phone}`}
                      className="inline-flex min-h-11 items-center text-primary transition-colors duration-150 hover:text-fg"
                    >
                      {formatPhone(siteConfig.contact.phone)}
                    </a>
                  </p>
                )}
                <a
                  href={officeMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-11 items-center gap-2 text-15 font-medium text-primary transition-colors duration-150 hover:text-fg"
                >
                  Haritada açın <Arrow />
                </a>
              </address>
            )}
          </div>
        </Container>
      </section>

      {/* Hizmetler */}
      <section className="py-section-sm border-t border-deep" aria-labelledby={`${kimlik}-hizmet`}>
        <Container>
          <div className="max-w-4xl space-y-5">
            <Badge>Hizmetler</Badge>
            <h2 id={`${kimlik}-hizmet`} className="text-fg">
              {sayfa.hizmetBasligi}
            </h2>
            <p className="text-fg-muted text-18 leading-relaxed max-w-2xl">
              Her hizmetin kapsamı, elinize geçecek olan ve süresi ayrıntısıyla yazılı.
            </p>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mt-10 md:mt-12">
            {sayfa.hizmetler.map((hizmet) => (
              <li key={hizmet.href}>
                <Card hover spotlight className="h-full p-6 md:p-8 flex flex-col">
                  <h3 className="text-fg">{hizmet.ad}</h3>
                  <p className="mt-3 text-fg-muted text-16 leading-relaxed">{hizmet.ozet}</p>
                  <Link
                    href={hizmet.href}
                    className="group mt-auto pt-6 inline-flex min-h-11 items-center gap-2 text-15 font-medium text-primary transition-colors duration-150 hover:text-fg"
                  >
                    Ayrıntısını görün <Arrow />
                  </Link>
                </Card>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Nasıl çalışıyoruz */}
      <section className="py-section-sm bg-surface border-t border-deep" aria-labelledby={`${kimlik}-surec`}>
        <Container>
          <div className="max-w-3xl">
            <Badge>Nasıl Çalışıyoruz</Badge>
            <h2 id={`${kimlik}-surec`} className="text-fg mt-4 mb-6">
              Başlamadan önce bildikleriniz
            </h2>
            <ul className="space-y-4 text-fg-muted text-18 leading-relaxed">
              {(sayfa.sozler ?? REKLAM_SOZLERI).map((soz) => (
                <li key={soz.baslik}>
                  <strong className="text-fg font-medium">{soz.baslik}:</strong> {soz.metin}
                </li>
              ))}
            </ul>
            <Link
              href="/nasil-calisiyoruz"
              className="group mt-8 inline-flex min-h-11 items-center gap-2 text-15 font-medium text-primary transition-colors duration-150 hover:text-fg"
            >
              Süreci gün gün görün <Arrow />
            </Link>
          </div>
        </Container>
      </section>

      {/* SSS */}
      <section className="py-section-sm border-t border-deep" aria-labelledby={`${kimlik}-sss`}>
        <Container>
          <div className="max-w-3xl">
            <Badge>Sık Sorulanlar</Badge>
            <h2 id={`${kimlik}-sss`} className="text-fg mt-4 mb-8">
              En çok sorulanlar
            </h2>
            <dl className="divide-y divide-deep border-y border-deep">
              {sayfa.sss.map((soru) => (
                <div key={soru.question} className="py-6">
                  <dt className="text-fg text-18 font-medium">{soru.question}</dt>
                  <dd className="mt-2 text-fg-muted text-16 leading-relaxed">{soru.answer}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      {/* Kapanış */}
      <section className="py-16 md:py-24 bg-surface text-center border-t border-deep" aria-label="İletişim çağrısı">
        <Container>
          <h2 className="text-fg mb-4">{kapanis.baslik}</h2>
          <p className="text-fg-muted text-18 mb-8 max-w-2xl mx-auto">{kapanis.metin}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" size="lg" href="/iletisim">
              Ücretsiz Görüşme Al
            </Button>
            <Button variant="secondary" size="lg" href="/hizmetler#saglik-testi">
              1 dakikalık reklam testi
            </Button>
          </div>
        </Container>
      </section>
    </PageTransition>
  );
}
