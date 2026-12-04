import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { Container } from "@/components/ui";
import { PageTransition } from "@/components/layout/PageTransition";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/schema";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = pageMetadata({
  title: "Çerez Politikası",
  description:
    "Çerezin ne olduğu, sitemizde hangi çerezleri hangi amaçla kullandığımız ve çerez tercihlerinizi tarayıcınızdan ya da sitemizden nasıl yönetebileceğiniz.",
  path: "/cerez-politikasi",
});

export default function CerezPolitikasiPage() {
  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd([{ name: "Çerez Politikası", path: "/cerez-politikasi" }])} />
      <section className="py-16 md:py-24 bg-ink" aria-labelledby="cerez-heading">
        <Container>
          <div className="max-w-3xl mx-auto prose prose-invert prose-slate">
            <h1 id="cerez-heading" className="font-heading text-28 md:text-36 font-semibold text-fg mb-8">
              Çerez Politikası
            </h1>

            {/* TODO: Hukuki metin buraya eklenecek */}
            <div className="space-y-6 text-fg-muted leading-relaxed">
              <p>
                Bu çerez politikası, <strong className="text-fg">Four Point Medya</strong> web sitesinde
                kullanılan çerezler ve benzer teknolojiler hakkında sizi bilgilendirmek
                amacıyla hazırlanmıştır.
              </p>

              <h2 className="font-heading text-22 font-semibold text-fg mt-8">
                Çerez Nedir?
              </h2>
              <p>
                Çerezler, web sitelerinin tarayıcınıza kaydettiği küçük metin dosyalarıdır.
                Web sitesinin düzgün çalışmasını sağlamak, kullanım istatistikleri toplamak
                ve reklam performansını ölçmek için kullanılır.
              </p>

              <h2 className="font-heading text-22 font-semibold text-fg mt-8">
                Kullanılan Çerezler
              </h2>

              <h3 className="font-heading text-18 font-semibold text-fg mt-6">
                Zorunlu Çerezler
              </h3>
              <p>
                Web sitesinin temel işlevlerinin çalışması için gereklidir.
                Bu çerezler olmadan site düzgün çalışmaz.
              </p>

              <h3 className="font-heading text-18 font-semibold text-fg mt-6">
                Tarayıcınızda Tutulan Bilgiler
              </h3>
              <p>
                Bazı bilgileri çerez yerine tarayıcınızın yerel depolamasında tutarız: çerez
                tercihiniz ve Reklam Sağlık Testi&apos;ni (ya da ikinci katı olan Büyüme Testi&apos;ni)
                bitirdiyseniz cevaplarınız ile puanınız (puanınızı menüde gösterebilmek için). Bunlar bize gönderilmez; test kaydını
                testteki &ldquo;Testi baştan al&rdquo; ya da menüdeki &ldquo;Puanı sil&rdquo; ile
                silebilirsiniz.
              </p>

              <h3 className="font-heading text-18 font-semibold text-fg mt-6">
                Analitik ve Performans Çerezleri
              </h3>
              <p>
                Reklam kampanyalarının performansını ölçmek için Meta Pixel kullanıyoruz.
                Bu teknoloji, sayfa ziyaretleri ve form gönderimleri gibi eylemleri anonim
                olarak takip eder.
              </p>

              <table className="w-full text-14 mt-4">
                <thead>
                  <tr className="border-b border-deep/50">
                    <th className="text-left py-2 text-fg font-semibold">Çerez</th>
                    <th className="text-left py-2 text-fg font-semibold">Sağlayıcı</th>
                    <th className="text-left py-2 text-fg font-semibold">Amaç</th>
                  </tr>
                </thead>
                <tbody className="text-fg-muted">
                  <tr className="border-b border-deep/30">
                    <td className="py-2">_fbp</td>
                    <td className="py-2">Meta</td>
                    <td className="py-2">Ziyaretçi tanımlama</td>
                  </tr>
                  <tr className="border-b border-deep/30">
                    <td className="py-2">_fbc</td>
                    <td className="py-2">Meta</td>
                    <td className="py-2">Reklam tıklama takibi</td>
                  </tr>
                </tbody>
              </table>

              <h2 className="font-heading text-22 font-semibold text-fg mt-8">
                Çerezleri Yönetme
              </h2>
              <p>
                Tarayıcı ayarlarınızdan çerezleri devre dışı bırakabilir veya silebilirsiniz.
                Ancak bu durumda web sitesinin bazı özellikleri düzgün çalışmayabilir.
              </p>

              <h2 className="font-heading text-22 font-semibold text-fg mt-8">
                İletişim
              </h2>
              <p>
                Çerez politikamız hakkında sorularınız için{" "}
                <a href={`mailto:${siteConfig.contact.email}`} className="text-primary hover:underline">
                  {siteConfig.contact.email}
                </a>{" "}
                adresine yazabilirsiniz.
              </p>

              <p className="text-fg-subtle text-14 mt-12">
                {/* TODO: Son güncelleme tarihi hukuk danışmanı onayından sonra girilecek */}
              </p>
            </div>
          </div>
        </Container>
      </section>
    </PageTransition>
  );
}
