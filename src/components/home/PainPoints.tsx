import { Container } from "@/components/ui";

const painPoints = [
  "Reklama para verdim, kime gösterildiğini hâlâ bilmiyorum.",
  "Ajans her ay rapor yolluyor. Açıp bakıyorum, bir şey anlamıyorum.",
  "Mesaj çok geliyor ama çoğu fiyat sorup kayboluyor.",
  "Yan sokaktaki rakibim benden iyi değil ama herkes ona gidiyor.",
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
