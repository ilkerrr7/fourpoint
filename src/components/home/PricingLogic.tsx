import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

const pricingItems = [
  {
    title: "Bize ödediğiniz",
    description: "Planı yapmanın, çekimin, reklamı ve hesapları yönetmenin karşılığı. İşinizin büyüklüğüne ve neye ihtiyacınız olduğuna göre konuşuruz.",
  },
  {
    title: "Reklama giden",
    description: "Bu parayı kendi kartınızdan doğrudan Meta'ya ya da Google'a ödersiniz. Bizim elimizden geçmez.",
  },
  {
    title: "Neden ikisi ayrı?",
    description: "Ayrı olunca reklama tam olarak ne gittiğini kendi hesabınızda görürsünüz. Bütçeyi artırmak da azaltmak da sizin kararınız.",
  },
  {
    title: "Sonradan çıkan bir şey yok",
    description: "Neyi kaça yapacağımızı başlamadan yazarız. Ek bir iş çıkarsa önce size sorarız, siz istemezseniz yapmayız.",
  },
];

export function PricingLogic() {
  return (
    <section className="py-section">
      <Container>
        <SectionHeading
          title="Paranız nereye gidiyor?"
          description="Bir kuaförle bir inşaat firmasının ihtiyacı aynı değil, o yüzden buraya liste koymadık. Ama neye para vereceğinizi baştan bilin isteriz."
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
