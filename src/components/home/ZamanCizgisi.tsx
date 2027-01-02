import type { CSSProperties } from "react";
import { ISTASYONLAR, istasyonOgeleri, type StationId } from "@/lib/fpServices";
import { Ikon } from "./Ikon";
import { BUZ, Simge } from "./Simge";

/**
 * Oyunun altındaki çubuk: yalnız dört istasyon, hepsi aynı takımdan. Renk
 * istasyonu değil durumu anlatır: mavi = buradasınız, çevresindeki halka = kaçı
 * açıldı, onay = bitti. Sitenin bölümleri burada değil, menüdedir (OyunMenu).
 */
export function ZamanCizgisi({ yer, gorulen, sirada, git }: {
  /** Açık ya da yanında durulan istasyon */
  yer: StationId | null;
  gorulen: string[];
  /** Görevde sıradaki istasyon: nabız atar */
  sirada?: StationId;
  git: (ad: StationId) => void;
}) {
  return (
    <nav className="cizgi" aria-label="Ofisteki istasyonlar">
      {ISTASYONLAR.map((i) => {
        const l = istasyonOgeleri(i.id), n = l.filter((id) => gorulen.includes(id)).length, bitti = n === l.length;
        return (
          <button
            key={i.id}
            type="button"
            aria-label={`${i.title}, ${l.length} başlığın ${n} tanesi açıldı`}
            aria-current={yer === i.id ? "step" : undefined}
            data-sirada={(sirada === i.id && yer !== i.id) || undefined}
            onClick={() => git(i.id)}
          >
            <span style={{ "--oran": `${(n / l.length) * 100}%` } as CSSProperties}>
              <Simge ad={i.simge[0]} b={40} renk={yer === i.id ? "#1F63E6" : BUZ} />
              {bitti && <em><Ikon ad="tamam" b={10} /></em>}
            </span>
            <b>{i.title}</b>
          </button>
        );
      })}
    </nav>
  );
}
