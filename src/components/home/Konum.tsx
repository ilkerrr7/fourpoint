import Link from "next/link";
import { Container, Badge, Arrow } from "@/components/ui";
import { Spotlight } from "@/components/effects/Spotlight";
import { officeAddressLine } from "@/lib/site-config";
import {
  INSTAGRAM_SAYFASI,
  GOOGLE_SAYFASI,
  SOSYAL_MEDYA_SAYFASI,
  TEKNOLOJI_SAYFASI,
  ISTANBUL_SAYFASI,
} from "@/lib/odak-sayfalari";
import { KIBRIS_YOLU } from "@/lib/kibris";

/**
 * "Kimiz, neredeyiz": ana sayfanın şehri ve hizmet bölgesini söyleyen tek
 * bölümü. 2026-12-21 denetimi: ana sayfanın gövdesinde "İstanbul" hiç
 * geçmiyordu ve odak sayfalarına yalnızca footer'dan bağlantı vardı.
 *
 * Tanım (sahibi, 2026-12-21): yalnızca reklam ya da sosyal medya ajansı
 * değil; dijital ajans ve aynı zamanda teknoloji şirketi. Başlık ve ilk
 * paragraf bunu söyler, satırlar iki kolu da gösterir.
 *
 * Sunucu bileşeni: metin ilk HTML'de görünür gelir (giriş animasyonu yok).
 * Yeni söz yazılmaz; cümleler /istanbul-medya-ajansi ve /kibris sayfalarında
 * zaten yazılı olanın özetidir.
 */
const ALANLAR: { ad: string; ozet: string; href: string }[] = [
  {
    ad: "Instagram ve Facebook reklam ajansı",
    ozet: "Beğeni değil; mesaj, arama ve randevu getiren kampanyalar.",
    href: INSTAGRAM_SAYFASI.path,
  },
  {
    ad: "Google Ads ajansı",
    ozet: "Sizi arayan müşterinin karşısına çıkan arama ve Haritalar reklamları.",
    href: GOOGLE_SAYFASI.path,
  },
  {
    ad: "Sosyal medya ajansı",
    ozet: "Profil yönetimi, içerik ve Reels üretimi.",
    href: SOSYAL_MEDYA_SAYFASI.path,
  },
  {
    ad: "Yazılım ve otomasyon",
    ozet: "Randevu ve CRM sistemi, web sitesi, e-ticaret ve kendi geliştirdiğimiz altyapı.",
    href: TEKNOLOJI_SAYFASI.path,
  },
  {
    ad: "İstanbul medya ve reklam ajansı",
    ozet: "Bomonti'deki ofisimiz ve İstanbul'da nasıl çalıştığımız.",
    href: ISTANBUL_SAYFASI.path,
  },
  {
    ad: "Kıbrıs'ta reklam yönetimi",
    ozet: "Lefkoşa, Girne, Gazimağusa ve Kuzey Kıbrıs'ın tamamı.",
    href: KIBRIS_YOLU,
  },
];

export function Konum() {
  return (
    <section className="py-section border-t border-deep" aria-labelledby="konum-heading">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Badge>Kimiz, Neredeyiz</Badge>
            <h2 id="konum-heading" className="mt-5 text-fg">
              İstanbul&apos;da bir dijital ajans ve teknoloji şirketi.
            </h2>
            <p className="mt-6 text-fg-muted text-16 leading-relaxed">
              İşletmenizin dijitaldeki işlerini tek ekipte yapıyoruz: reklam yönetimi, içerik ve sosyal medya, web
              sitesi ve e-ticaret, randevu ve müşteri takip sistemi. Reklamları yöneten altyapıyı kendi yazılım
              ekibimiz geliştiriyor.
            </p>
            <p className="mt-4 text-fg-muted text-16 leading-relaxed">
              Şişli Bomonti&apos;deki ofisimizden çalışıyoruz. İstanbul&apos;daki işletmelerle ofiste, işletmede ya da
              görüntülü görüşüyor; Türkiye&apos;nin diğer şehirlerindeki ve Kuzey Kıbrıs&apos;taki işletmelerle uzaktan
              çalışıyoruz.
            </p>
            <p className="mt-4 text-fg-subtle text-14 leading-relaxed">{officeAddressLine}</p>
          </div>

          <ul className="lg:col-span-6 lg:col-start-7 border-t border-deep">
            {ALANLAR.map((alan) => (
              <li key={alan.href}>
                <Link
                  href={alan.href}
                  className="group relative isolate overflow-hidden grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 py-6 border-b border-deep"
                >
                  {/* satır boyunca imleç ışığı; alt çizgi imlecin yakınında parlar */}
                  <Spotlight edge="bottom" />
                  <h3 className="col-start-1 text-fg-muted transition-colors duration-200 group-hover:text-fg">
                    {alan.ad}
                  </h3>
                  <p className="col-start-1 text-fg-muted text-14 leading-relaxed">{alan.ozet}</p>
                  <span className="col-start-2 row-start-1 row-span-2 text-fg-subtle transition-colors duration-200 group-hover:text-primary">
                    <Arrow />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
