import { Arrow, Button, Container } from "@/components/ui";
import { Sekil } from "@/components/marka/Sekil";

/**
 * Satış artırma garantisi. Oran, süre ve tutmazsa ne olacağı burada YAZMAZ:
 * şartlar görüşmede belirlenip sözleşmeye girer (lib/surec.ts GARANTI ile aynı söz).
 */
export function Garanti() {
  return (
    <section className="zemin-lacivert overflow-clip py-section" aria-labelledby="garanti-baslik">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="garanti-baslik" className="text-fg">
              Satışınızı artırmayı garanti ediyoruz.
            </h2>
            <div className="mt-7 max-w-xl space-y-5 text-18 leading-relaxed text-fg-muted">
              <p>
                Beğeni sayısı kira ödemez. Bizim baktığımız şey, bu işin sonunda kasanıza daha çok para girip
                girmediği.
              </p>
              <p>
                Önce bugünkü satışınızı birlikte yazarız ki neyin arttığı belli olsun. Hedefi ve garantinin şartlarını
                görüşmede konuşur, sözleşmeye koyarız. Lafta kalmaz.
              </p>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-2 gap-y-3">
              <Button variant="primary" size="md" href="/iletisim">
                Görüşme ayarla
              </Button>
              <Button variant="ghost" size="md" href="/nasil-calisiyoruz#garanti">
                Garanti nasıl işliyor <Arrow />
              </Button>
            </div>
          </div>
          <Sekil bicim="grafik" renk="koyu" boy={0.88} tut className="mx-auto aspect-square w-full max-w-md lg:max-w-none" />
        </div>
      </Container>
    </section>
  );
}
