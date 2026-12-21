import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { Container, SectionHeading, Badge, Button, Card, Arrow } from "@/components/ui";
import { PageTransition } from "@/components/layout/PageTransition";
import { AmbientField } from "@/components/home/AmbientField";
import { ServiceRow } from "@/components/hizmetler/ServiceRow";
import { PaketBolumu } from "@/components/hizmetler/PaketBolumu";
import { SaglikTesti } from "@/components/hizmetler/SaglikTesti";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/schema";
import { REKLAM_GRUPLARI, REKLAM_FIYAT_NOTU, BASLANGIC_ONERILERI, type HizmetGrubu } from "@/lib/hizmetler";
import { KATALOG_GRUPLARI, KATALOG_KOSULLARI } from "@/lib/katalog";
import { SOZ, sayiYazi, cumleBasi } from "@/lib/sozler";
import { SORULAR } from "@/lib/saglik-testi";
import {
  INSTAGRAM_SAYFASI,
  GOOGLE_SAYFASI,
  SOSYAL_MEDYA_SAYFASI,
  TEKNOLOJI_SAYFASI,
  type OdakSayfasi,
} from "@/lib/odak-sayfalari";

/**
 * Grubun kısa özet sayfası (odak sayfası). Bu sayfa ayrıntıyı taşır; odak
 * sayfası aynı konunun kısa cevabı ve sık sorulanlarıdır. 2026-12-21: odak
 * sayfalarına gövdeden bağlantı yoktu.
 */
const GRUP_OZET_SAYFALARI: Record<string, OdakSayfasi[] | undefined> = {
  "hizmetler-meta": [INSTAGRAM_SAYFASI],
  "hizmetler-google": [GOOGLE_SAYFASI],
  "paketler-sosyal": [SOSYAL_MEDYA_SAYFASI],
  "paketler-randevu": [TEKNOLOJI_SAYFASI],
};

export const metadata: Metadata = pageMetadata({
  title: "Hizmetler ve Paketler: Kapsam ve Fiyat",
  description:
    "Reklam yönetimi, sosyal medya, web sitesi, e-ticaret, randevu sistemi ve sektöre özel paketler: kapsamı ve fiyatı açıkça yazılı. Fiyatlara KDV dahil değildir.",
  path: "/hizmetler",
  shareImage: "file",
});

/**
 * Metin lib/hizmetler.ts'de, süreler lib/sozler.ts'de; bu dosya yalnızca
 * yerleşimi kurar.
 *
 * Platform grupları sekme değil, alt alta gerçek bölümler: bu sayfa hem
 * "instagram reklam" hem "google reklam" aramalarının indiği sayfa, iki grup
 * da HTML'de olmalı ve `#hizmetler-google` JavaScript olmadan da kaymalı.
 * Ana sayfa sekmeli özetini korur.
 */
function GrupBolumu({ grup, yuzey = false }: { grup: HizmetGrubu; yuzey?: boolean }) {
  return (
    <section
      id={grup.id}
      className={`py-section-sm border-t border-deep ${yuzey ? "bg-surface" : ""}`}
      aria-labelledby={`${grup.id}-heading`}
    >
      <Container>
        <div className="max-w-4xl space-y-5">
          <Badge>{grup.label}</Badge>
          <h2 id={`${grup.id}-heading`} className="text-fg">
            {grup.title}
          </h2>
          <p className="text-fg-muted text-18 leading-relaxed max-w-2xl">{grup.intro}</p>
          <p className="text-15 leading-relaxed text-fg max-w-2xl border-l border-primary pl-4">
            <span className="text-fg-subtle">Fiyat:</span> {REKLAM_FIYAT_NOTU}
          </p>
          {GRUP_OZET_SAYFALARI[grup.id] && (
            <div className="flex flex-col items-start">
              {GRUP_OZET_SAYFALARI[grup.id]!.map((ozet) => (
                <Link
                  key={ozet.path}
                  href={ozet.path}
                  className="group inline-flex min-h-11 items-center gap-2 text-15 font-medium text-primary transition-colors duration-150 hover:text-fg"
                >
                  {ozet.kisaAd}: kısa özet ve sık sorulanlar <Arrow />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Satır: metin bloğu max-w-4xl; şema xl ve üstünde kapsayıcının sağ
            kenarına yaslı (300x200), altında başlığın yanında küçük şema. */}
        <div className="border-t border-deep mt-10 md:mt-12">
          {grup.hizmetler.map((hizmet, index) => (
            <ServiceRow key={hizmet.id} hizmet={hizmet} sira={index + 1} />
          ))}
        </div>
      </Container>
    </section>
  );
}

export default function HizmetlerPage() {
  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd([{ name: "Hizmetler", path: "/hizmetler" }])} />
      {/* sayfanın arkasındaki ışık alanı (ana sayfadaki katman, sayfa modu); bölümler
          arkaplan sınıfı taşımadığında alan görünür, bg-surface bölümler sakin kalır */}
      <AmbientField mode="page" />

      {/* Header */}
      <section className="py-16 md:py-24" aria-labelledby="hizmetler-heading">
        <Container>
          <SectionHeading
            as="h1"
            headingId="hizmetler-heading"
            badge="Hizmetler"
            title="Ne aldığınızı bilerek reklam verin."
            description="Her hizmette dört şeyi açıkça yazıyoruz: o hizmet yoksa neyi kaybettiğinizi, tam olarak ne yaptığımızı, elinize ne geçtiğini ve ne zaman geçtiğini."
          />

          {/* Atlama bağlantıları: önce test, sonra platform grupları */}
          <nav className="mt-10 flex flex-wrap items-center justify-center gap-3" aria-label="Sayfa bölümleri">
            <Button href="#saglik-testi" variant="secondary" size="sm">
              Önce Kendinizi Test Edin
            </Button>
            {REKLAM_GRUPLARI.map((grup) => (
              <Button key={grup.id} href={`#${grup.id}`} variant="secondary" size="sm">
                {grup.label}
              </Button>
            ))}
            <Button href="#paketler" variant="secondary" size="sm">
              Paketler ve Fiyatlar
            </Button>
          </nav>
        </Container>
      </section>

      {/* İmza bölümü: Reklam Sağlık Testi */}
      <section
        id="saglik-testi"
        className="py-section-sm bg-surface border-t border-deep"
        aria-labelledby="saglik-testi-heading"
      >
        <Container>
          <div className="max-w-4xl space-y-5">
            <Badge>Reklam Sağlık Testi</Badge>
            <h2 id="saglik-testi-heading" className="text-fg">
              Reklamınız gerçekten çalışıyor mu?
            </h2>
            <p className="text-fg-muted text-18 leading-relaxed max-w-2xl">
              {cumleBasi(sayiYazi(SORULAR.length))} soruya dürüstçe cevap verin. Birine bile
              &ldquo;bilmiyorum&rdquo; diyorsanız, bütçenizin bir kısmı nereye gittiği görünmeden
              harcanıyor olabilir.
            </p>
          </div>
          <div className="max-w-5xl">
            <SaglikTesti />
          </div>
        </Container>
      </section>

      {REKLAM_GRUPLARI.map((grup) => (
        <GrupBolumu key={grup.id} grup={grup} />
      ))}

      {/* Paketler: katalog (lib/katalog.ts). Önce ortak koşullar ve başlık listesi, sonra başlıklar. */}
      <section
        id="paketler"
        className="py-section-sm bg-surface border-t border-deep scroll-mt-20"
        aria-labelledby="paketler-heading"
      >
        <Container>
          <div className="max-w-4xl space-y-5">
            <Badge>Paketler ve Fiyatlar</Badge>
            <h2 id="paketler-heading" className="text-fg">
              İşletmenize göre hazır paketler.
            </h2>
            <p className="text-fg-muted text-18 leading-relaxed max-w-2xl">
              Reklamın yanında içerik, web sitesi, randevu sistemi ve sektöre özel işleri paket olarak da veriyoruz.
              Her paketin kapsamı ve fiyatı aşağıda yazılı.
            </p>
          </div>

          <nav className="mt-10 max-w-4xl" aria-label="Paket başlıkları">
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 border-t border-deep">
              {KATALOG_GRUPLARI.map((grup) => (
                <li key={grup.id} className="border-b border-deep">
                  <a
                    href={`#${grup.id}`}
                    className="group flex min-h-11 items-center justify-between gap-4 py-3 text-15 font-medium text-fg transition-colors duration-150 hover:text-accent"
                  >
                    <span>{grup.baslik}</span>
                    <span className="text-13 font-normal text-fg-subtle">{grup.urunler.length} paket</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-10 max-w-2xl">
            <h3 className="text-13 font-medium tracking-[0.2em] uppercase text-fg-subtle">Bütün paketlerde</h3>
            <ul className="mt-4 space-y-3">
              {KATALOG_KOSULLARI.map((kosul) => (
                <li key={kosul} className="flex items-baseline gap-3 text-fg-muted text-15 leading-relaxed">
                  <span className="text-primary shrink-0" aria-hidden="true">
                    —
                  </span>
                  {kosul}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {KATALOG_GRUPLARI.map((grup, sira) => (
        <PaketBolumu
          key={grup.id}
          grup={grup}
          yuzey={sira % 2 === 1}
          ozetSayfalari={GRUP_OZET_SAYFALARI[grup.id]}
        />
      ))}

      {/* Nereden başlamalı */}
      <section className="py-section-sm border-t border-deep" aria-labelledby="baslangic-heading">
        <Container>
          <div className="max-w-4xl space-y-5">
            <Badge>Nereden Başlamalı</Badge>
            <h2 id="baslangic-heading" className="text-fg">
              Hangi hizmetle başlamalısınız?
            </h2>
            <p className="text-fg-muted text-18 leading-relaxed max-w-2xl">
              En sık gördüğümüz dört durum ve önerimiz.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mt-10 md:mt-12">
            {BASLANGIC_ONERILERI.map((oneri) => (
              <Card key={oneri.durum} hover spotlight className="h-full p-6 md:p-8 flex flex-col">
                <p className="text-13 font-medium tracking-[0.2em] uppercase text-fg-subtle">Durumunuz</p>
                <h3 className="mt-3 text-fg">{oneri.durum}</h3>
                <p className="mt-3 text-fg-muted text-16 leading-relaxed">{oneri.neden}</p>
                <a
                  href={oneri.href}
                  className="group mt-auto pt-6 inline-flex items-center gap-2 text-15 font-medium text-primary transition-colors duration-150 hover:text-fg"
                >
                  Önerimiz: {oneri.oneri} <Arrow />
                </a>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Kapanış */}
      <section className="py-16 md:py-24 text-center border-t border-deep" aria-label="İletişim çağrısı">
        <Container>
          <h2 className="text-fg mb-4">Mevcut reklam hesabınıza birlikte bakalım.</h2>
          <p className="text-fg-muted text-18 mb-8 max-w-2xl mx-auto">
            Ücretsiz keşif görüşmesinde hesabınızı birlikte açarız. Gördüğümüz eksikleri görüşmeden
            sonra {SOZ.yaziliDonus} içinde WhatsApp&apos;tan yazılı göndeririz; bizimle çalışmasanız da
            liste sizde kalır.
          </p>
          <Button variant="primary" size="lg" href="/iletisim">
            Ücretsiz Görüşme Al
          </Button>
        </Container>
      </section>
    </PageTransition>
  );
}
