"use client";

import Image from "next/image";
import { useState } from "react";
import { MASKOTLAR, maskotSec, useMaskot } from "@/lib/maskot";
import "./maskot.css";

const resim = (id: string) => <Image src={`/media/maskot/${id}.webp`} alt="" width={96} height={96} unoptimized />;

/**
 * Karakter seçme sırası. Resimler araclar/bomonti-ada/maskot.ts modellerinden
 * çizilir. `kucuk`: tek düğme durur, basınca altı karakter açılır.
 */
export function MaskotSec({ className = "", kucuk = false }: { className?: string; kucuk?: boolean }) {
  const secili = useMaskot();
  const [acik, setAcik] = useState(!kucuk);
  return (
    <div className={`maskot-sec ${className}`} role="group" aria-label="Karakterini seç">
      {acik ? (
        MASKOTLAR.map((m) => (
          <button
            key={m.id}
            type="button"
            title={m.ad}
            aria-label={m.ad}
            aria-pressed={m.id === secili}
            onClick={() => {
              maskotSec(m.id);
              if (kucuk) setAcik(false);
            }}
          >
            {resim(m.id)}
          </button>
        ))
      ) : (
        <button type="button" className="maskot-ac" onClick={() => setAcik(true)}>
          {resim(secili)} Karakterini seç
        </button>
      )}
    </div>
  );
}
