import Link from "next/link";
import { Arrow, Container } from "@/components/ui";
import { Sekil } from "@/components/marka/Sekil";

/**
 * Müşterinin sizi seçmeden önce geçtiği yol ve bizim her adımda yaptığımız iş:
 * internet sicili, itibar, rakip analizi ve konumlandırma tek hikâyede.
 * Yapılan işler /hizmetler#marka-itibar bölümünde ayrıntısıyla yazılıdır.
 */
const YOL = [
  {
    musteri: "Google'a adınızı yazar.",
    biz: "Karşısına çıkan her şey sizin internet siciliniz: puanınız, siteniz, Instagram'ınız, hakkınızda çıkan haber, bir yerde duran eski bir şikâyet. Biz de aynı aramayı yapar, ne varsa çıkarırız.",
  },
  {
    musteri: "Yorumları okur.",
    biz: "İtibarınız orada oluşur. Memnun müşterilerinizden yorum ister, kötü yoruma ne yazılacağını sizinle belirler, cevapsız bırakmayız. Sahte yorum yazmayız.",
  },
  {
    musteri: "Bir de rakibinize bakar.",
    biz: "O yüzden rakiplerinize de bakarız. Puanlarını, fiyatlarını, kampanyalarını ve paylaşımlarını sizinkilerle yan yana koyarız. Nerede öndesiniz, nerede geride, görürsünüz.",
  },
  {
    musteri: "Sonra birinizi seçer.",
    biz: "Neden sizi seçsin? Markanızın yerini bu soruya göre belirleriz. Cevap tek cümleye iner; reklamınız, siteniz ve paylaşımlarınız hep aynı şeyi söyler.",
  },
] as const;

export function Sicil() {
  return (
    <section className="overflow-clip py-section" aria-labelledby="sicil-baslik">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <h2 id="sicil-baslik" className="text-fg">
                Müşteriniz sizi aramadan önce ne yapıyor?
              </h2>
              <p className="mt-6 max-w-md text-18 leading-relaxed text-fg-muted">
                Reklamdan önce buna bakarız. Çünkü reklamınızı gören kişi de önce sizi araştırıyor.
              </p>
              <Link
                href="/hizmetler#marka-itibar"
                className="group mt-7 inline-flex items-center gap-2 text-15 font-medium text-primary transition-colors duration-150 hover:text-fg"
              >
                Markanız için neler yapıyoruz <Arrow />
              </Link>
              <Sekil bicim="arama" boy={0.84} egim={[-0.14, 0.34]} className="mt-10 hidden aspect-square w-full max-w-sm lg:block" />
            </div>
          </div>
          <ol className="lg:col-span-6 lg:col-start-7">
            {YOL.map((adim) => (
              <li key={adim.musteri} className="border-b border-deep py-8 first:pt-0 last:border-0 last:pb-0 md:py-10">
                <h3 className="text-22 leading-[1.25] font-semibold tracking-[-0.02em] text-fg md:text-28">{adim.musteri}</h3>
                <p className="mt-3 text-16 leading-relaxed text-fg-muted md:text-18">{adim.biz}</p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
