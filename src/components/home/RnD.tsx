"use client";

import { Ikon } from "@/components/marka/Ikon";
import type { Bicim } from "@/lib/marka/motor";
import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { Container, SectionHeading, Card } from "@/components/ui";
import { EASE_OUT_EXPO } from "@/lib/motion";

const BICIMLER: Bicim[] = ["yorunge", "kamera", "arama", "grafik"];

type Status = "Aktif" | "Geliştiriliyor" | "Yakında";

const projects: { title: string; status: Status; desc: string }[] = [
  {
    title: "Reklam takip sistemi",
    status: "Geliştiriliyor",
    desc: "Bütçe bir yere boşa akmaya başladığında ya da maliyet birden arttığında, saat kaç olursa olsun ekibimize haber versin diye yazıyoruz.",
  },
  {
    title: "Eskiyen reklamı yakalama",
    status: "Geliştiriliyor",
    desc: "İnsanlar aynı reklamı görmekten bıkınca sonuç düşer. Bunu erkenden fark edip yenisini hazırlamamız için.",
  },
  {
    title: "Satış ölçümü",
    status: "Aktif",
    desc: "Hangi müşteri hangi reklamdan geldi, onu görürüz. Meta Piksel ve Conversions API kullanıyoruz.",
  },
  {
    title: "Müşteri paneli",
    status: "Yakında",
    desc: "Ne harcadınız, kaç kişi geldi, biri size kaça mal oldu: telefonunuzdan açıp bakacağınız tek ekran.",
  },
];

// "Aktif" is the one live item, so it alone gets the brand sky blue (accent);
// the in-progress states stay in the neutral greys of the palette.
const STATUS_CLASS: Record<Status, string> = {
  Aktif: "text-accent border-accent/40 bg-accent/10",
  Geliştiriliyor: "text-fg-muted border-deep bg-elevated",
  Yakında: "text-fg-subtle border-deep bg-elevated/60",
};

// The dot in front of each label (effects.css): a pulse for the live item, a
// slow breath for work in progress, a hollow ring for what has not started.
const STATUS_DOT: Record<Status, string> = {
  Aktif: "status-dot--live",
  Geliştiriliyor: "status-dot--dev",
  Yakında: "status-dot--soon",
};

const gridContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const card = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT_EXPO } },
};

export function RnD() {
  // the status dots only loop while the section is on screen
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);

  return (
    <section
      ref={ref}
      id="ar-ge"
      className="py-section"
      data-live={inView ? "on" : "off"}
    >
      <Container>
        <SectionHeading
          badge="AR-GE"
          title="Kullandığımız araçları kendimiz yazıyoruz."
          description="Elle takip edilince gözden kaçan işler oluyor. Yazılım ekibimiz bunlar için araç yapıyor. Hangisi hazır, hangisi yolda, açıkça yazdık."
          align="left"
        />

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mt-16 md:mt-20"
          variants={gridContainer}
          initial={false}
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          {projects.map((project, index) => (
            <motion.div key={project.title} variants={card} className="h-full">
              <Card hover className="h-full p-6 md:p-8 flex flex-col">
                <div className="flex items-start justify-between gap-4">
                  <Ikon bicim={BICIMLER[index]} className="-m-1 size-14" />
                  <span
                    className={`inline-flex items-center h-6 px-2.5 rounded-[var(--radius-badge)] border text-12 font-medium whitespace-nowrap ${STATUS_CLASS[project.status]}`}
                  >
                    <span className={`status-dot ${STATUS_DOT[project.status]}`} aria-hidden="true" />
                    {project.status}
                  </span>
                </div>
                <h3 className="text-fg mt-6">{project.title}</h3>
                <p className="text-fg-muted text-16 leading-relaxed mt-3">{project.desc}</p>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </Container>
    </section>
  );
}
