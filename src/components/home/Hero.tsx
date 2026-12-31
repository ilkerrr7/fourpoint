import { Container, Badge, Button, Arrow } from "@/components/ui";
import { CanliIsaret } from "@/components/decorative/CanliIsaret";
import "./hero.css";

/**
 * Hero: ana söz ve büyük işaret. Sunucu bileşeni: başlık ve düğmeler ilk
 * HTML'de görünür; giriş yalnızca CSS kaymasıdır (hero.css), metni gizlemez.
 */
export function Hero() {
  return (
    <section className="hero relative overflow-clip min-h-[calc(100svh-4rem)] md:min-h-[calc(100svh-5rem)]">

      <div className="hero-mark" aria-hidden="true">
        <CanliIsaret />
      </div>

      <Container className="relative z-10">
        <div className="flex min-h-[calc(100svh-4rem)] md:min-h-[calc(100svh-5rem)] flex-col justify-start pt-10 md:justify-center md:pt-8 pb-20">
          <div className="hero-fit">
            <div className="hero-rise hero-rise--eyebrow">
              <Badge>Plaza Cubes, Bomontiada · İstanbul</Badge>
            </div>

            <div className="hero-stage mt-6">
              <h1 className="hero-title text-fg">
                <span className="hero-line hero-l1">Dördüncü</span>
                <span className="hero-line hero-l2">nokta</span>
                <span className="hero-line hero-l3">
                  <em className="not-italic text-accent">sizsiniz.</em>
                </span>
              </h1>

              <div className="hero-credits hero-rise hero-rise--credits mt-8">
                <p className="text-16 text-fg-muted leading-relaxed max-w-md">
                  Instagram, TikTok, YouTube ve Google&apos;da görünürlüğünüz, e-ticaret ya da web siteniz ve WhatsApp
                  asistanınız tek ekipte. Hesap sizin adınıza açılır; ne harcandığını ve ne geldiğini her pazartesi görürsünüz.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Button variant="primary" size="md" href="/iletisim">
                    Ücretsiz görüşme al
                  </Button>
                  <Button variant="ghost" size="md" href="/nasil-calisiyoruz">
                    Nasıl çalışıyoruz <Arrow />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
