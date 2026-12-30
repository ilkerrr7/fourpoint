"use client";

import { useEffect, useRef, useState } from "react";
import { CIZIM } from "@/lib/marka/cizim";
import { motor, type MarkaGorunum, type MarkaSecenek } from "@/lib/marka/motor";

interface SekilProps extends Omit<MarkaSecenek, "alan"> {
  className?: string;
}

/**
 * Canlı 3B marka biçimi. `bicim` değişince parçalar yeni biçime akar;
 * `dizi` verilirse sırayla kendisi dönüşür. İlk HTML'de aynı biçimin düz
 * çizimi durur; 3B motor kutu ekrana yaklaşınca yüklenir. Veri tasarrufu
 * açıksa hiç yüklenmez; hareket azaltmada motor sabit kare çizer.
 */
export function Sekil({ className = "", ...secenek }: SekilProps) {
  const { bicim = "logo", renk = "acik" } = secenek;
  const kutu = useRef<HTMLDivElement>(null);
  const gorunum = useRef<MarkaGorunum | null>(null);
  const son = useRef(secenek);
  // motorun şu an gösterdiği biçim: dizi kendi ilerlediyse prop değişimi onu yeniden başlatmaz
  const gosterilen = useRef(bicim);
  const [hazir, setHazir] = useState(false);

  useEffect(() => {
    son.current = secenek;
  });

  useEffect(() => {
    const el = kutu.current;
    if (!el) return;
    const ag = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (ag?.saveData) return;
    let iptal = false;
    const gozlemci = new IntersectionObserver(
      ([giris]) => {
        if (!giris.isIntersecting) return;
        gozlemci.disconnect();
        motor()
          .then((m) => {
            if (iptal) return;
            gorunum.current = m.mount(el, {
              ...son.current,
              bicim: son.current.bicim ?? "logo",
              degisti: (b) => {
                gosterilen.current = b;
                son.current.degisti?.(b);
              },
            });
            setHazir(true);
          })
          .catch(() => {}); // düz çizim kalır
      },
      { rootMargin: "300px 0px" },
    );
    gozlemci.observe(el);
    return () => {
      iptal = true;
      gozlemci.disconnect();
      gorunum.current?.birak();
      gorunum.current = null;
    };
  }, []);

  useEffect(() => {
    if (gosterilen.current === bicim) return;
    gosterilen.current = bicim;
    gorunum.current?.git(bicim);
  }, [bicim]);

  return (
    <div className={`relative ${className}`} aria-hidden="true">
      {!hazir && (
        <div
          className="absolute inset-[14%] flex items-center justify-center"
          dangerouslySetInnerHTML={{ __html: CIZIM[renk][bicim] }}
        />
      )}
      <div ref={kutu} className="absolute inset-0" />
    </div>
  );
}
