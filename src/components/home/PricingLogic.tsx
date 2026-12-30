import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

const pricingItems = [
  {
    title: "Ajans Ücreti",
    description: "Stratejinizi oluşturmak, reklamları yönetmek ve optimize etmek için aldığımız hizmet bedelidir. İşletmenize özel belirlenir.",
  },
  {
    title: "Reklam Bütçesi",
    description: "Meta veya Google'a doğrudan ödediğiniz reklam harcamasıdır. Bu para bize değil, reklam platformuna gider.",
  },
  {
    title: "Neden Ayrı?",
    description: "Ajans ücreti ile reklam bütçesi farklı kalemlerdir. Biz ikisini birbirine karıştırmayız, siz de karıştırmayın.",
  },
  {
    title: "Gizli Maliyet Yok",
    description: "Kurulum ücreti, çıkış cezası, sürpriz fatura yok. Başlamadan önce her şeyi konuşuruz.",
  },
];

export function PricingLogic() {
  return (
    <section className="py-section">
      <Container>
        <SectionHeading
          title="Neyi neden ücretlendiriyoruz?"
          description="Fiyat listesi vermiyoruz çünkü her işletmenin ihtiyacı farklı. Ama neye para ödediğinizi bilmeniz hakkınız."
        />
        <dl className="mx-auto mt-14 grid max-w-5xl gap-4 md:mt-16 md:grid-cols-2">
          {pricingItems.map((kalem) => (
            <div key={kalem.title} className="rounded-[var(--radius-card)] bg-surface p-7 md:p-10">
              <dt className="text-22 font-semibold tracking-[-0.02em] text-fg md:text-28">{kalem.title}</dt>
              <dd className="mt-3 text-16 leading-relaxed text-fg-muted">{kalem.description}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
