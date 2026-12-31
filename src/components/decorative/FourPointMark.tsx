"use client";

import { useTilt } from "@/hooks/useTilt";

interface FourPointMarkProps {
  className?: string;
  /** False for purely decorative uses — skips the tilt entirely. */
  interactive?: boolean;
  /**
   * "full": scroll-linked rotateX plus pointer rotateY on hover (default).
   * "pointer": pointer only, from the shared pointer field.
   */
  tilt?: "full" | "pointer";
  /** Zemin: açık (krem, beyaz, buz), koyu (lacivert), mavi */
  zemin?: keyof typeof RENKLER;
}

/** [sol üst yay, sol alt yay, sağ alt yay, nokta] */
const RENKLER = {
  acik: ["#0B1424", "#1FA8E8", "#1F63E6", "#1FA8E8"],
  koyu: ["#F7F4EE", "#5CCBFA", "#2F7BFF", "#5CCBFA"],
  mavi: ["#F7F4EE", "#F7F4EE", "#F7F4EE", "#5CCBFA"],
} as const;

const YAYLAR = [
  "M74.97 22.96A81 81 0 0 0 22.96 74.97A15 15 0 0 0 51.50 84.24A51 51 0 0 1 84.24 51.50A15 15 0 0 0 74.97 22.96Z",
  "M22.96 125.03A81 81 0 0 0 74.97 177.04A15 15 0 0 0 84.24 148.50A51 51 0 0 1 51.50 115.76A15 15 0 0 0 22.96 125.03Z",
  "M125.03 177.04A81 81 0 0 0 177.04 125.03A15 15 0 0 0 148.50 115.76A51 51 0 0 1 115.76 148.50A15 15 0 0 0 125.03 177.04Z",
];

/**
 * 4point işareti (public/logo.svg ile aynı çizim): üç yay ekip, nokta müşteri.
 * Eğim kuralları useTilt'te (azaltılmış hareket, telefon, zayıf cihaz).
 */
export function FourPointMark({ className = "", interactive = true, tilt = "full", zemin = "acik" }: FourPointMarkProps) {
  const tiltRef = useTilt<HTMLDivElement>(interactive, {
    scroll: tilt === "full",
    pointer: tilt === "pointer" ? "field" : "element",
  });
  const renk = RENKLER[zemin];

  return (
    // .mark-tilt* (effects.css): perspective + preserve-3d, and will-change only
    // where a tilt can actually run (fine pointers), so phones get no extra layer
    <div className={`inline-block ${interactive ? "mark-tilt-stage" : ""} ${className}`}>
      <div ref={tiltRef} className={interactive ? "mark-tilt" : undefined}>
        <svg viewBox="17 14 166 172" fill="none" className="w-full h-full" aria-hidden="true">
          {YAYLAR.map((d, i) => (
            <path key={d} d={d} fill={renk[i]} />
          ))}
          <circle cx="152.3" cy="47.7" r="25.5" fill={renk[3]} />
        </svg>
      </div>
    </div>
  );
}
