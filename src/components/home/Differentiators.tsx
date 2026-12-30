"use client";

import { motion } from "motion/react";
import { Container } from "@/components/ui";
import { EASE_OUT_EXPO } from "@/lib/motion";

const differentiators = [
  {
    title: "Hesap sizin",
    description: "Reklam hesabınız sizin adınıza açılır. Şifrenizi istemeyiz. Yarın bizimle çalışmasanız da hesap, içindeki her şeyle sizde kalır.",
  },
  {
    title: "Size sormadan yayın yok",
    description: "Reklam, gönderi, hatta bir yoruma verilecek cevap bile önce size gelir. Siz tamam demeden hiçbiri yayına çıkmaz.",
  },
  {
    title: "Her pazartesi konuşuruz",
    description: "Geçen hafta ne yaptık, ne geldi, bu hafta ne yapacağız: bunları her pazartesi oturup konuşuruz. Raporu çözmek size kalmaz.",
  },
  {
    title: "Kötü haberi de veririz",
    description: "Tutmayan reklamı saklamayız, söyler ve değiştiririz. Hakkınızda bir şikâyet yazıldıysa ilk bizden duyarsınız.",
  },
];

const rowContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const row = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT_EXPO } },
};

export function Differentiators() {
  return (
    <section className="zemin-buz py-section">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
          <div className="lg:col-span-4">
            <motion.div
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
            >
              <h2 className="text-fg">
                Neden Four Point?
              </h2>
            </motion.div>
          </div>

          <motion.div
            className="lg:col-span-8 lg:col-start-6 border-t border-deep"
            variants={rowContainer}
            initial={false}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            {differentiators.map((item) => (
              <motion.div
                key={item.title}
                variants={row}
                className="relative isolate overflow-hidden grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-8 py-7 border-b border-deep"
              >
                <h3 className="sm:col-span-4 text-fg">{item.title}</h3>
                <p className="sm:col-span-8 text-fg-muted text-16 leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
