import { Container, Button, Arrow } from "@/components/ui";
import { HeroSahne } from "./HeroSahne";

/** Metin sunucuda gelir ve ilk boyamada görünür; 3B sahne sonradan yüklenir. */
export function Hero() {
  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] flex-col overflow-clip md:min-h-[calc(100svh-5rem)]">
      <Container className="pointer-events-none relative z-10 w-full pt-8 md:flex md:flex-1 md:items-center md:pt-0 md:pb-28">
        <div className="pointer-events-auto md:max-w-[52%]">
          <h1 className="text-fg">Dijital çağın tamamı, tek noktada.</h1>
          <p className="mt-5 max-w-md text-18 leading-relaxed text-fg-muted">
            Önce markanızın internetteki hâline ve rakiplerinize bakarız. Sonra reklamınızı, çekiminizi, sosyal medyanızı ve
            web sitenizi tek ekiple yürütür, satışınızı artırırız.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-2 gap-y-3">
            <Button variant="primary" size="md" href="/iletisim">
              Görüşme ayarla
            </Button>
            <Button variant="ghost" size="md" href="/nasil-calisiyoruz">
              Nasıl çalışıyoruz <Arrow />
            </Button>
          </div>
        </div>
      </Container>
      <HeroSahne />
    </section>
  );
}
