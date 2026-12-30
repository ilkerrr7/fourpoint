import { Container } from "@/components/ui";

const painPoints = [
  "Reklama para harcadım ama kime gösterildiğini bile bilmiyorum.",
  "Ajansla çalıştım, raporları anlayamadım, sonuç da gelmedi.",
  "Hedefleme yanlış yapılıyor ama nasıl düzeltileceğini bilmiyorum.",
  "Reklam veriyorum, tıklama geliyor ama satışa dönmüyor.",
];

export function PainPoints() {
  return (
    <section className="zemin-buz py-section">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <h2 className="text-fg lg:col-span-4">Tanıdık geldi mi?</h2>
          <ul className="lg:col-span-7 lg:col-start-6">
            {painPoints.map((soz) => (
              <li
                key={soz}
                className="border-b border-deep py-6 text-22 leading-[1.3] font-medium text-fg first:pt-0 last:border-0 last:pb-0 md:text-28"
              >
                &ldquo;{soz}&rdquo;
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
