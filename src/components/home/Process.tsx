"use client";

import { motion } from "motion/react";
import { Arrow, Container, SectionHeading } from "@/components/ui";
import Link from "next/link";
import { ProcessRoute, RouteStep } from "@/components/effects/ProcessRoute";
import { EASE_OUT_EXPO } from "@/lib/motion";

const steps = [
  {
    title: "Tanışırız",
    desc: "Ne sattığınızı, kime sattığınızı ve nerede tıkandığınızı anlatırsınız. Görüşme ücretsizdir, sizi hiçbir şeye bağlamaz.",
  },
  {
    title: "Durumunuzu çıkarırız",
    desc: "Google puanınıza, yorumlarınıza, sosyal medyanıza, sitenize ve rakiplerinize bakarız. Neyiniz iyi, ne eksik, ilk iki ayda ne yapmalı, hepsini önünüze koyarız.",
  },
  {
    title: "Her hafta yürütürüz",
    desc: "Gelecek haftanın işlerini hafta sonuna doğru onayınıza göndeririz. Pazartesi görüşür, geçen haftayı kapatır, yenisine başlarız.",
  },
];

const stepContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.13 } },
};

const stepItem = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT_EXPO } },
};

export function Process() {
  return (
    <section className="py-section bg-surface">
      <Container>
        <SectionHeading badge="Süreç" title="Nasıl çalışıyoruz?" description="İlk görüşmeden haftalık düzene kadar işler böyle ilerler." />

        {/* Süreç rotası (effects.css "Process route"): adımlar tek bir hatla
            bağlı, düğümler sırayla yanar. Metin canlanması eskisi gibi
            (stagger) — varyantlar RouteStep üzerinden içeriğe iner. */}
        <motion.div
          className="max-w-5xl mx-auto mt-16 md:mt-20"
          variants={stepContainer}
          initial={false}
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          <ProcessRoute>
            {steps.map((step, index) => (
              <RouteStep key={step.title} index={index}>
                <motion.div variants={stepItem}>
                  <span className="font-heading text-48 text-fg-subtle">0{index + 1}</span>
                  <h3 className="mt-4 mb-3 text-fg">
                    {step.title}
                  </h3>
                  <p className="text-fg-muted text-16 leading-relaxed">
                    {step.desc}
                  </p>
                </motion.div>
              </RouteStep>
            ))}
          </ProcessRoute>
        </motion.div>

        {/* Gün gün takvim ve her adımın süresi alt sayfada */}
        <div className="mt-14 flex justify-center">
          <Link
            href="/nasil-calisiyoruz"
            className="group inline-flex items-center gap-2 text-15 font-medium text-primary transition-colors duration-150 hover:text-fg"
          >
            Gün gün takvim ve süreler <Arrow />
          </Link>
        </div>
      </Container>
    </section>
  );
}
