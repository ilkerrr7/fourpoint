import { Container, Button } from "@/components/ui";
import { Sekil } from "@/components/marka/Sekil";

export function ClosingCTA() {
  return (
    <section className="zemin-mavi overflow-clip py-16 md:py-24">
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <Sekil renk="mavi" boy={0.88} egim={[-0.2, 0.4]} tut className="mx-auto aspect-square w-full max-w-md lg:max-w-none" />
          <div>
            <h2 className="text-fg">Dördüncü nokta sizsiniz.</h2>
            <p className="mt-6 max-w-lg text-18 leading-relaxed text-fg-muted">
              Reklam, içerik ve yazılım bizde. İşi en iyi bilen ise sizsiniz. Bir oturalım, markanızın internette nasıl
              göründüğüne birlikte bakalım. Görüşme ücretsiz.
            </p>
            <Button variant="primary" size="lg" href="/iletisim" className="mt-9">
              Görüşme ayarla
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
