"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { maskotSec, MASKOTLAR, useMaskot } from "@/lib/maskot";

/** Sol üst: karakter ve ilerleme. Resme basınca karakter değişir, çubuğa basınca bütün hizmetler açılır. */
export function OyunDurum({ acilan, toplam, liste }: { acilan: number; toplam: number; liste: () => void }) {
  const secili = useMaskot();
  const [sec, setSec] = useState(false);
  const resim = (id: string) => <Image src={`/media/maskot/${id}.webp`} alt="" width={96} height={96} unoptimized />;
  return (
    <div className="oyun-durum">
      <div className="durum-cubuk">
        <button type="button" className="durum-yuz" aria-label="Karakterini değiştir" aria-expanded={sec} onClick={() => setSec(!sec)}>{resim(secili)}</button>
        <button type="button" className="durum-yol" aria-label={`Bütün hizmetler. ${toplam} hizmetin ${acilan} tanesi açıldı`} onClick={liste}>
          <strong>{acilan}/{toplam} hizmet</strong>
          <i style={{ "--oran": `${(acilan / toplam) * 100}%` } as CSSProperties} />
        </button>
      </div>
      {sec && (
        <div className="durum-sec" role="group" aria-label="Karakterini seç">
          {MASKOTLAR.map((m) => (
            <button key={m.id} type="button" aria-label={m.ad} aria-pressed={m.id === secili} onClick={() => { maskotSec(m.id); setSec(false); }}>{resim(m.id)}</button>
          ))}
        </div>
      )}
    </div>
  );
}
