import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { Container, SectionHeading, Card, Badge, Button, Arrow } from "@/components/ui";
import { PageTransition } from "@/components/layout/PageTransition";
import { AmbientField } from "@/components/home/AmbientField";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/schema";
import { siteConfig } from "@/lib/site-config";
import { SOZ } from "@/lib/sozler";
import {
  KIBRIS_YOLU,
  KIBRIS_BOLGELERI,
  KIBRIS_FARKLARI,
  KIBRIS_HIZMETLERI,
  KIBRIS_SSS,
} from "@/lib/kibris";

export const metadata: Metadata = pageMetadata({
  title: "Kıbrıs'ta Instagram ve Google Reklam Yönetimi",
  description:
    "KKTC'deki işletmeler için Instagram, Facebook ve Google reklam yönetimi: Lefkoşa, Girne, Gazimağusa. Hesap sizin adınıza, ölçüm şeffaf, aylık çalışma.",
  path: KIBRIS_YOLU,
  shareImage: "file",
});

const WHATSAPP_MESAJI = "Merhaba, Kuzey Kıbrıs'taki işletmem için reklam yönetimi hakkında bilgi almak istiyorum.";

export default function KibrisPage() {
  const whatsapp = siteConfig.contact.whatsapp
    ? `${siteConfig.contact.whatsapp}?text=${encodeURIComponent(WHATSAPP_MESAJI)}`
    : "";

  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd([{ name: "Kıbrıs (KKTC)", path: KIBRIS_YOLU }])} />
      <JsonLd data={faqPageJsonLd(KIBRIS_SSS)} />
      <AmbientField mode="page" />

      {/* Başlık */}
      <section className="py-16 md:py-24" aria-labelledby="kibris-heading">
        <Container>
          <SectionHeading
            as="h1"
            headingId="kibris-heading"
            badge="Kuzey Kıbrıs (KKTC)"
            title="Kıbrıs'ta reklamınız doğru kişiye ulaşsın."
            description={`${KIBRIS_BOLGELERI.slice(0, 3).join(", ")} ve Kuzey Kıbrıs'ın tamamındaki işletmelerin Instagram, Facebook ve Google reklamlarını yönetiyoruz. Ne harcandığını ve karşılığında ne geldiğini her hafta görürsünüz.`}
          />
          <p className="mt-8 text-center text-15 text-fg-subtle max-w-2xl mx-auto leading-relaxed">
            Ofisimiz İstanbul&apos;da. Adadaki işletmelerle yüz yüze görüşmeye randevuyla geliyoruz;
            reklam yönetimi uzaktan yürür.
          </p>
        </Container>
      </section>

      {/* Adada reklam neden farklı */}
      <section className="py-section-sm bg-surface border-t border-deep" aria-labelledby="kibris-fark-heading">
        <Container>
          <div className="max-w-4xl space-y-5">
            <Badge>Adada Reklam</Badge>
            <h2 id="kibris-fark-heading" className="text-fg">
              Kıbrıs&apos;ta reklam vermek neden farklı?
            </h2>
            <p className="text-fg-muted text-18 leading-relaxed max-w-2xl">
              Türkiye&apos;de işe yarayan kurulum adada aynı sonucu vermeyebilir. En sık gördüğümüz üç
              durum ve karşılığında yaptığımız iş.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 mt-10 md:mt-12">
            {KIBRIS_FARKLARI.map((fark) => (
              <Card key={fark.baslik} variant="elevated" className="h-full p-6 md:p-8 flex flex-col">
                <h3 className="text-fg">{fark.baslik}</h3>
                <p className="mt-3 text-fg-muted text-16 leading-relaxed">{fark.eksik}</p>
                <p className="mt-auto pt-6 text-13 font-medium tracking-[0.2em] uppercase text-fg-subtle">
                  Ne yapıyoruz
                </p>
                <p className="mt-2 text-fg text-15 leading-relaxed">{fark.yapiyoruz}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Hizmetler */}
      <section className="py-section-sm border-t border-deep" aria-labelledby="kibris-hizmet-heading">
        <Container>
          <div className="max-w-4xl space-y-5">
            <Badge>Hizmetler</Badge>
            <h2 id="kibris-hizmet-heading" className="text-fg">
              KKTC&apos;deki işletmeniz için ne yapıyoruz?
            </h2>
            <p className="text-fg-muted text-18 leading-relaxed max-w-2xl">
              Her hizmetin kapsamı, teslimatı ve süresi Hizmetler sayfasında açıkça yazılı.
            </p>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mt-10 md:mt-12">
            {KIBRIS_HIZMETLERI.map((hizmet) => (
              <li key={hizmet.ad}>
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
      <section className="py-section-sm bg-surface border-t border-deep" aria-labelledby="kibris-surec-heading">
        <Container>
          <div className="max-w-3xl">
            <Badge>Nasıl Çalışıyoruz</Badge>
            <h2 id="kibris-surec-heading" className="text-fg mt-4 mb-6">
              Adadaki işletmeyle nasıl çalışıyoruz?
            </h2>
            <ul className="space-y-4 text-fg-muted text-18 leading-relaxed">
              <li>
                <strong className="text-fg font-medium">Görüşme:</strong> Adada yüz yüze (randevuyla) ya da
                görüntülü, {SOZ.kesifGorusmesi}. Ücretsizdir ve bağlayıcı değildir.
              </li>
              <li>
                <strong className="text-fg font-medium">Yazılı dönüş:</strong> Görüşmeden sonra {SOZ.yaziliDonus}{" "}
                içinde. Değiştirilecek bir şey görürsek listesini, görmezsek bunu da açıkça yazarız.
              </li>
              <li>
                <strong className="text-fg font-medium">Hesap:</strong> Reklam hesabı sizin adınıza kalır;
                şifrenizi istemeyiz, iş ortağı erişimiyle çalışırız.
              </li>
              <li>
                <strong className="text-fg font-medium">Ödeme:</strong> Reklam bütçesi doğrudan Meta&apos;ya ya
                da Google&apos;a gider; ajans ücreti ayrı bir kalemdir.
              </li>
              <li>
                <strong className="text-fg font-medium">Süre:</strong> Aylık çalışırız; çıkış cezası yoktur.
              </li>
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
      <section className="py-section-sm border-t border-deep" aria-labelledby="kibris-sss-heading">
        <Container>
          <div className="max-w-3xl">
            <Badge>Sık Sorulanlar</Badge>
            <h2 id="kibris-sss-heading" className="text-fg mt-4 mb-8">
              Kıbrıs&apos;tan en çok gelen sorular
            </h2>
            <dl className="divide-y divide-deep border-y border-deep">
              {KIBRIS_SSS.map((soru) => (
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
          <h2 className="text-fg mb-4">Adadaysanız yüz yüze, değilseniz görüntülü görüşelim.</h2>
          <p className="text-fg-muted text-18 mb-8 max-w-2xl mx-auto">
            Mevcut reklam hesabınıza birlikte bakarız. Gördüğümüz eksikleri görüşmeden sonra{" "}
            {SOZ.yaziliDonus} içinde yazılı göndeririz; bizimle çalışmasanız da liste sizde kalır.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" size="lg" href="/iletisim">
              Ücretsiz Görüşme Al
            </Button>
            {whatsapp && (
              <Button variant="secondary" size="lg" href={whatsapp}>
                WhatsApp&apos;tan Yazın
              </Button>
            )}
          </div>
        </Container>
      </section>
    </PageTransition>
  );
}
