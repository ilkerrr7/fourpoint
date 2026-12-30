"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { Container } from "@/components/ui";
import { Sekil } from "@/components/marka/Sekil";
import type { Bicim } from "@/lib/marka/motor";

/**
 * Hizmetler ile Otomasyon arasında: sistemin izlemek için tasarlandığı
 * sinyallerden örnek bir akış. Temsilidir ve bunu üzerinde söyler; müşteri
 * adı ya da sonuç iddiası taşımaz. Asıl içerik hemen altındaki Otomasyon
 * bölümünde olduğu için aria-hidden.
 */

const EVENTS: readonly { tag: string; text: string }[] = [
  { tag: "Bütçe akışı", text: "Harcama plan dahilinde ilerliyor" },
  { tag: "Kreatif yorgunluğu", text: "Görsel 3 için yenileme sinyali" },
  { tag: "Maliyet", text: "Kitle C: maliyet yükseliyor" },
  { tag: "Çakışma", text: "İki kampanya aynı kitleye yarışıyor" },
  { tag: "Ölçüm", text: "Pixel ve CAPI eşleşmesi doğrulandı" },
  { tag: "Bütçe akışı", text: "Öneri: A setinden B setine kaydır" },
  { tag: "Zamanlama", text: "Akşam saatlerinde dönüşüm artıyor" },
];

/** en yeni sinyalin konusu soldaki 3B biçimi belirler */
const BICIMLER: Record<string, Bicim> = {
  "Bütçe akışı": "grafik",
  "Kreatif yorgunluğu": "kamera",
  Maliyet: "canta",
  Çakışma: "yorunge",
  Ölçüm: "arama",
  Zamanlama: "oynat",
};

/** rows on screen; one extra is rendered below the fold so it can slide out */
const ROWS = 5;
const TICK_MS = 2800;
/** the feed's clock starts at 03:00 — "gece üçte bütçeyi izleyecek olan sistem" */
const START_MINUTES = 3 * 60;
const STEP_MINUTES = 7;

function clock(seq: number): string {
  const total = (START_MINUTES + seq * STEP_MINUTES) % (24 * 60);
  const h = String(Math.floor(total / 60)).padStart(2, "0");
  const m = String(total % 60).padStart(2, "0");
  return `${h}:${m}`;
}

export function EngineConsole() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -8% 0px" });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setTick((t) => t + 1);
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [inView]);

  // newest first; seq is the row's identity, so React keeps the old rows and
  // mounts only the new one at the top
  const rows = Array.from({ length: ROWS + 1 }, (_, i) => {
    const seq = tick + ROWS - i;
    return { seq, ...EVENTS[seq % EVENTS.length] };
  });

  return (
    <section className="zemin-lacivert border-t border-deep pt-section-sm md:pt-section" aria-hidden="true">
      <Container>
        <div
          ref={ref}
          className="engine mx-auto max-w-5xl overflow-hidden rounded-[var(--radius-card)] bg-surface"
          data-live={inView ? "on" : "off"}
        >
          <div className="flex h-11 items-center justify-between border-b border-deep px-4 md:px-6">
            <span className="text-12 font-medium text-fg-muted">4point sistem</span>
            <span className="inline-flex items-center text-12 font-medium text-accent">
              <span className="status-dot status-dot--live" />
              İzliyor
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            {/* phone: a centred square. md+: the feed sets the row height and the
                radar fills its cell */}
            <div className="relative mx-auto aspect-square w-full max-w-[20rem] md:aspect-auto md:h-full md:max-w-none">
              <Sekil bicim={BICIMLER[rows[0].tag] ?? "yorunge"} renk="koyu" boy={0.78} className="!absolute inset-0" />
            </div>

            <div className="engine-clip border-t border-deep md:border-l md:border-t-0">
              <ul
                className="engine-feed"
                // alternating between two identical keyframes restarts the
                // slide on every tick without remounting the list
                style={tick > 0 ? { animationName: tick % 2 ? "engine-shift-a" : "engine-shift-b" } : undefined}
              >
                {rows.map((row, i) => (
                  <li
                    key={row.seq}
                    className={`engine-row ${i === 0 ? "engine-row--new" : ""} ${i === 0 && tick > 0 ? "engine-row--enter" : ""}`}
                  >
                    <span className="engine-time">{clock(row.seq)}</span>
                    <span className="min-w-0">
                      <span className="engine-tag">{row.tag}</span>
                      <span className="engine-text">{row.text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="border-t border-deep px-4 py-3 text-12 text-fg-subtle md:px-6">
            Temsili akış. Gerçek hesap verisi değildir.
          </p>
        </div>
      </Container>
    </section>
  );
}
