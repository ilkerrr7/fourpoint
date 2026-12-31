"use client";

import { motion } from "motion/react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { FourPointMark } from "@/components/decorative/FourPointMark";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { SOZ } from "@/lib/sozler";

export function ClosingCTA() {
  return (
    <section className="relative py-32 md:py-40 overflow-hidden zemin-mavi">

      <Container className="relative z-10">
        <motion.div
          className="text-center max-w-3xl mx-auto"
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
        >
          <FourPointMark className="w-16 h-16 md:w-20 md:h-20 mb-10" zemin="mavi" />
          <h2 className="text-fg">
            İşletmenize birlikte bakalım.
          </h2>
          <p className="text-fg-muted text-18 mt-6 mb-10 max-w-xl mx-auto">
            {`Ücretsiz görüşme ${SOZ.kesifGorusmesi} sürer. Gördüklerimizi ${SOZ.yaziliDonus} içinde yazılı göndeririz; bizimle çalışmasanız da o yazı sizde kalır.`}
          </p>
          <Button variant="primary" size="lg" href="/iletisim">
            Ücretsiz Görüşme Al
          </Button>
        </motion.div>
      </Container>
    </section>
  );
}
