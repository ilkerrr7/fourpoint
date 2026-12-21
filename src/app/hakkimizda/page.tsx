import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { Container, SectionHeading, Card, Badge, Button, Arrow } from "@/components/ui";
import { PageTransition } from "@/components/layout/PageTransition";
import { AmbientField } from "@/components/home/AmbientField";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, kurumSayfasiJsonLd } from "@/lib/schema";
import { siteConfig, officeAddressLine, officeMapsUrl, formatPhone } from "@/lib/site-config";
import { SOZ, cumleBasi } from "@/lib/sozler";
import {
  INSTAGRAM_SAYFASI,
  GOOGLE_SAYFASI,
  SOSYAL_MEDYA_SAYFASI,
  TEKNOLOJI_SAYFASI,
  ISTANBUL_SAYFASI,
} from "@/lib/odak-sayfalari";
import { KIBRIS_YOLU } from "@/lib/kibris";

const HAKKIMIZDA_BASLIGI = "Hakkımızda: Kimiz, Neredeyiz";
const HAKKIMIZDA_ACIKLAMASI =
  "Four Point Medya, İstanbul Bomonti'de çalışan bir dijital ajans ve teknoloji şirketidir. Reklam, içerik, web sitesi ve yazılımı tek ekipte yapar.";

export const metadata: Metadata = pageMetadata({
  title: HAKKIMIZDA_BASLIGI,
  description: HAKKIMIZDA_ACIKLAMASI,
  path: "/hakkimizda",
  shareImage: "file",
});

/**
 * 2026-12-21 denetimi: sayfa 126 kelimeydi; kim olduğumuzu, nerede
 * olduğumuzu ve ne yaptığımızı söylemiyordu. Eklenen her cümle sitenin başka
 * bir sayfasında zaten yazılı olanın özetidir (İstanbul, Kıbrıs, Hizmetler,
 * Nasıl Çalışıyoruz); yeni söz yoktur. Kurucu ve ekip adları, kişilerin
 * onayı alınana kadar yazılmaz.
 */
const BAGLANTI =
  "group inline-flex min-h-11 items-center gap-2 text-15 font-medium text-primary transition-colors duration-150 hover:text-fg";

const HIZMET_BAGLANTILARI: { ad: string; href: string }[] = [
  { ad: INSTAGRAM_SAYFASI.kisaAd, href: INSTAGRAM_SAYFASI.path },
  { ad: GOOGLE_SAYFASI.kisaAd, href: GOOGLE_SAYFASI.path },
  { ad: SOSYAL_MEDYA_SAYFASI.kisaAd, href: SOSYAL_MEDYA_SAYFASI.path },
  { ad: TEKNOLOJI_SAYFASI.kisaAd, href: TEKNOLOJI_SAYFASI.path },
  { ad: "Tüm hizmetler", href: "/hizmetler" },
];

export default function HakkimizdaPage() {
  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd([{ name: "Hakkımızda", path: "/hakkimizda" }])} />
      <JsonLd
        data={kurumSayfasiJsonLd({
          type: "AboutPage",
          name: HAKKIMIZDA_BASLIGI,
          description: HAKKIMIZDA_ACIKLAMASI,
          path: "/hakkimizda",
        })}
      />
      {/* sayfanın arkasındaki ışık alanı; başlık ve değer kartları saydam, okuma
          bloğu ve çağrı opak (bg-surface) */}
      <AmbientField mode="page" />
      {/* Header */}
      <section className="py-16 md:py-24" aria-labelledby="hakkimizda-heading">
        <Container>
          <SectionHeading
            as="h1"
            headingId="hakkimizda-heading"
            badge="Hakkımızda"
            title="İşletmelerin yanında, dürüst ve şeffaf."
            description="Four Point Medya, İstanbul Şişli'de çalışan bir dijital ajans ve aynı zamanda bir teknoloji şirketidir. İşletmelerin dijitaldeki işlerini tek ekipte yapar: reklam, içerik, web sitesi ve yazılım."
          />
        </Container>
      </section>

      {/* Kimiz, neredeyiz */}
      <section className="py-12 md:py-20 bg-surface" aria-labelledby="hakkimizda-konum">
        <Container>
          <div className="max-w-3xl mx-auto">
            <Badge>Ofis ve Hizmet Bölgesi</Badge>
            <h2 id="hakkimizda-konum" className="text-fg mt-4 mb-6">
              Kimiz, neredeyiz?
            </h2>
            <div className="space-y-4 text-fg-muted text-18 leading-relaxed">
              <p>
                Ofisimiz İstanbul Şişli&apos;de, Tarihi Bomonti Bira Fabrikası&apos;ndaki Plaza Cubes&apos;ta.
                Görüşmeler randevuyladır: ofisimizde, işletmenizde ya da görüntülü.
              </p>
              <p>
                İstanbul&apos;daki işletmelerle yüz yüze, Türkiye&apos;nin diğer şehirlerindeki işletmelerle
                uzaktan çalışıyoruz. Kuzey Kıbrıs&apos;ta ofisimiz yok; adadaki işletmelerle yüz yüze görüşmeye
                randevuyla geliyoruz.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-8">
              <Link href={ISTANBUL_SAYFASI.path} className={BAGLANTI}>
                İstanbul&apos;da nasıl çalışıyoruz <Arrow />
              </Link>
              <Link href={KIBRIS_YOLU} className={BAGLANTI}>
                Kıbrıs&apos;ta nasıl çalışıyoruz <Arrow />
              </Link>
            </div>

            <address className="mt-8 not-italic border-t border-deep pt-8 text-fg-muted text-16 leading-relaxed">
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
              <a href={officeMapsUrl} target="_blank" rel="noopener noreferrer" className={BAGLANTI}>
                Haritada açın <Arrow />
              </a>
            </address>
          </div>
        </Container>
      </section>

      {/* Ne yapıyoruz */}
      <section className="py-12 md:py-20" aria-labelledby="hakkimizda-is">
        <Container>
          <div className="max-w-3xl mx-auto">
            <Badge>İşimiz</Badge>
            <h2 id="hakkimizda-is" className="text-fg mt-4 mb-6">
              Ne yapıyoruz?
            </h2>
            <div className="space-y-4 text-fg-muted text-18 leading-relaxed">
              <p>
                İki kolda çalışıyoruz. Ajans tarafında Instagram, Facebook ve Google reklamlarını yönetiyor, içerik
                ve Reels üretiyor, sosyal medya hesaplarını yürütüyoruz.
              </p>
              <p>
                Teknoloji tarafında web sitesi ve satış sitesi kuruyor, mesajları randevuya bağlayan randevu ve CRM
                sistemini devreye alıyor, reklamları yöneten altyapıyı kendi yazılım ekibimizle geliştiriyoruz.
              </p>
            </div>
            <ul className="mt-6 border-t border-deep">
              {HIZMET_BAGLANTILARI.map((hizmet) => (
                <li key={hizmet.href} className="border-b border-deep">
                  <Link href={hizmet.href} className={`${BAGLANTI} w-full justify-between py-2`}>
                    {hizmet.ad} <Arrow />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Mission / Approach */}
      <section className="py-12 md:py-20 bg-surface" aria-label="Yaklaşımımız">
        <Container>
          <div className="max-w-3xl mx-auto">
            <Badge>Yaklaşımımız</Badge>
            <h2 className="text-fg mt-4 mb-6">
              Neden bu işi yapıyoruz?
            </h2>
            <div className="space-y-4 text-fg-muted text-18 leading-relaxed">
              <p>
                Birçok işletme sahibi dijital reklamlara para harcıyor ama
                sonuç alamıyor. Hedefleme yanlış yapılıyor, raporlar anlaşılmıyor,
                bütçe nereye gidiyor belli olmuyor.
              </p>
              <p>
                Four Point olarak bu sorunu çözmek için yola çıktık. Amacımız
                işletmelerin reklam süreçlerini şeffaf, anlaşılır ve sonuç
                odaklı yönetmek.
              </p>
              <p>
                Reklam hesabınız her zaman size ait olur. Her adımı görürsünüz.
                Raporlarımız teknik jargon yerine somut sonuçları anlatır.
                Bütçenizin nereye gittiğini her zaman bilirsiniz.
              </p>
            </div>

            <h3 className="font-heading font-semibold text-fg mt-10 mb-4">Bunu yazılı söze döktük</h3>
            <ul className="space-y-3 text-fg-muted text-16 leading-relaxed">
              <li>Reklam hesabı sizin adınıza kalır; şifrenizi istemeyiz.</li>
              <li>Reklam ve sosyal medya yönetiminde aylık çalışırız; uzun süreli taahhüt ve çıkış cezası yoktur.</li>
              <li>Görüşmeden sonra {SOZ.yaziliDonus} içinde yazılı dönüş yaparız.</li>
              <li>{cumleBasi(SOZ.haftalikOzet)} kısa özet, her ay rapor göndeririz.</li>
            </ul>
            <Link href="/nasil-calisiyoruz" className={`${BAGLANTI} mt-4`}>
              Süreci gün gün görün <Arrow />
            </Link>
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="py-12 md:py-20" aria-label="Değerlerimiz">
        <Container>
          <SectionHeading
            badge="Değerlerimiz"
            title="Neye inanıyoruz?"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto mt-10">
            <Card variant="surface" hover spotlight className="p-6">
              <div className="w-10 h-10 rounded-[var(--radius-button)] bg-primary/10 text-primary flex items-center justify-center mb-4">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                </svg>
              </div>
              <h3 className="font-heading font-semibold text-fg mb-2">Şeffaflık</h3>
              <p className="text-fg-muted text-14 leading-relaxed">
                Gizli kalem, sürpriz fatura, anlaşılmayan rapor olmaz.
                Her şeyi açıkça konuşuruz.
              </p>
            </Card>

            <Card variant="surface" hover spotlight className="p-6">
              <div className="w-10 h-10 rounded-[var(--radius-button)] bg-primary/10 text-primary flex items-center justify-center mb-4">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
                </svg>
              </div>
              <h3 className="font-heading font-semibold text-fg mb-2">Dürüstlük</h3>
              <p className="text-fg-muted text-14 leading-relaxed">
                Yapamayacağımız şeyi vaat etmeyiz. Durum ne olursa olsun,
                gerçeği söyleriz.
              </p>
            </Card>

            <Card variant="surface" hover spotlight className="p-6">
              <div className="w-10 h-10 rounded-[var(--radius-button)] bg-primary/10 text-primary flex items-center justify-center mb-4">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5m.75-9 3-3 2.148 2.148A12.061 12.061 0 0 1 16.5 7.605" />
                </svg>
              </div>
              <h3 className="font-heading font-semibold text-fg mb-2">Veri Odaklılık</h3>
              <p className="text-fg-muted text-14 leading-relaxed">
                Kararlarımızı hislere değil, verilere dayandırırız.
                Her optimizasyon ölçülebilir sonuçlara dayanır.
              </p>
            </Card>
          </div>
        </Container>
      </section>

      {/* Team placeholder */}
      {/* TODO: Ekip tanıtımı ilerleyen dönemde eklenebilir */}

      {/* CTA */}
      <section className="py-16 md:py-24 bg-surface text-center" aria-label="İletişim çağrısı">
        <Container>
          <h2 className="text-fg mb-4">
            Tanışalım mı?
          </h2>
          <p className="text-fg-muted text-18 mb-8 max-w-xl mx-auto">
            İşletmenizi anlamak, ihtiyaçlarınızı dinlemek ve birlikte çalışıp
            çalışamayacağımızı değerlendirmek için bir görüşme yapalım.
          </p>
          <Button variant="primary" size="lg" href="/iletisim">
            Ücretsiz Görüşme Al
          </Button>
        </Container>
      </section>
    </PageTransition>
  );
}
