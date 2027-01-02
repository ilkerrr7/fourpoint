"use client";

import { motion } from "motion/react";
import { Container, Badge } from "@/components/ui";
import { Spotlight } from "@/components/effects/Spotlight";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { SOZ, cumleBasi } from "@/lib/sozler";

const differentiators = [
  {
    title: "Hesap sizin",
    description: `Reklam hesabı, Piksel ve kitleler sizin adınıza açılır; şifrenizi istemeyiz. Ayrılırsanız erişimimizi ${SOZ.erisimKaldirma} kaldırırız, hepsi sizde kalır.`,
  },
  {
    title: "Onaysız harcama yok",
    description: "Bütçeyi siz belirlersiniz. Kampanyayı ve görselleri görüp onay vermeden reklam yayına girmez.",
  },
  {
    title: "Teklif hemen yazılı",
    description: `Görüşmeden sonra ${SOZ.yaziliDonus} içinde yazılı teklif alırsınız. Ajans ücreti ile reklam bütçesi ayrı satırda durur.`,
  },
  {
    title: "Her pazartesi özet",
    description: `Ne harcandı, kaç kişi yazdı, bir mesaj kaça mal oldu: hepsi WhatsApp grubunuza kısa bir özetle gelir. ${cumleBasi(SOZ.aylikRapor)} içinde de aylık rapor.`,
  },
  {
    title: "Yazınca dönüş",
    description: `Hafta içi mesai saatlerinde yazdığınız mesaja ${SOZ.mesajDonus} içinde döneriz.`,
  },
  {
    title: "Satış garantisi vermeyiz",
    description: "Satış; ürününüze, fiyatınıza ve gelen mesaja ne kadar hızlı döndüğünüze de bağlıdır. Garanti ettiğimiz şey kendi işimiz ve yukarıdaki süreler.",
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
    <section className="py-section border-t border-deep">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
          <div className="lg:col-span-4">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
            >
              <Badge>Sözümüz</Badge>
              <h2 className="mt-5 text-fg">
                Size verdiğimiz sözler
              </h2>
            </motion.div>
          </div>

          <motion.div
            className="lg:col-span-8 lg:col-start-6 border-t border-deep"
            variants={rowContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            {differentiators.map((item) => (
              <motion.div
                key={item.title}
                variants={row}
                className="relative isolate overflow-hidden grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-8 py-7 border-b border-deep"
              >
                {/* pointer light along the row; the bottom rule glows near the cursor */}
                <Spotlight edge="bottom" />
                <h3 className="sm:col-span-4 text-fg">{item.title}</h3>
                <p className="sm:col-span-8 text-fg-muted text-14 leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
