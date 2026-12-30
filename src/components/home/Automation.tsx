import { Container, SectionHeading } from "@/components/ui";
import { Sekil } from "@/components/marka/Sekil";

const monitored = [
  "Bütçenin nereye aktığını, saat saat",
  "Yorulan kreatifleri, performans düşmeden önce",
  "Maliyeti anormal artan kitleleri",
  "Birbirini yiyen, aynı kişiye yarışan kampanyaları",
];

export function Automation() {
  return (
    <section className="zemin-lacivert overflow-clip py-section">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading title="İnsan yorulur. Sistem yorulmaz." align="left" />
            <div className="mt-8 max-w-xl space-y-6 text-18 leading-relaxed text-fg-muted">
              <p>
                Meta’nın reklam açık artırması günün her saati çalışır. Bir hesap yöneticisi ise günde iki kez
                bakar, o da iyi bir günündeyse. Yorgunsa, yoğunsa, kafası başka yerdeyse gözden kaçar. Sorun
                yeteneksizlik değil, insan olmak.
              </p>
              <p>
                Avrupa’daki ajans modellerini incelerken hep aynı şeyi gördük: iyi ajansları kötülerinden ayıran
                şey daha zeki insanlar değil, daha disiplinli takip. Geliştirdiğimiz sistem; bütçe akışını,
                kreatif yorgunluğunu ve ani maliyet artışlarını 7/24 izlemek için tasarlanıyor. Bugün ölçüm
                altyapımız aktif; otomasyon modülleri geliştirme aşamasında.
              </p>
            </div>
          </div>
          <Sekil bicim="yorunge" renk="koyu" boy={0.92} tut className="aspect-square w-full" />
        </div>

        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-2 lg:gap-16">
          <p className="text-22 leading-[1.3] font-medium text-fg-muted md:text-28">
            <span className="block">Karar insanın, takip sistemin.</span>{" "}
            <span className="block">Strateji, marka dili ve kreatif yön bizden.</span>{" "}
            <span className="block text-fg">Gece üçte bütçeyi izleyecek olan ise sistem.</span>
          </p>
          <div>
            <h3 className="text-fg">Sistem şunları izlemek için tasarlanıyor</h3>
            <ul className="mt-5">
              {monitored.map((madde) => (
                <li key={madde} className="flex items-baseline gap-3 border-t border-deep py-4 text-16 leading-relaxed text-fg">
                  <span className="size-2 -translate-y-0.5 shrink-0 rounded-full bg-gok" aria-hidden="true" />
                  {madde}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
