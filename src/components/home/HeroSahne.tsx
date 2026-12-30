"use client";

import { useState } from "react";
import { Ikon } from "@/components/marka/Ikon";
import { Sekil } from "@/components/marka/Sekil";
import type { Bicim } from "@/lib/marka/motor";

const BICIMLER: { bicim: Bicim; ad: string }[] = [
  { bicim: "logo", ad: "4point" },
  { bicim: "grafik", ad: "Reklam" },
  { bicim: "kamera", ad: "Çekim" },
  { bicim: "arama", ad: "Google" },
  { bicim: "mesaj", ad: "WhatsApp" },
  { bicim: "konum", ad: "Haritalar" },
  { bicim: "canta", ad: "E-ticaret" },
  { bicim: "oynat", ad: "Video" },
];
const DIZI = BICIMLER.map((b) => b.bicim);

/** Açılış: logo sırayla hizmetlere dönüşür; alttaki düğmeler istenen biçime götürür. */
export function HeroSahne() {
  const [secili, setSecili] = useState<Bicim>("logo");

  return (
    <>
      <Sekil
        bicim={secili}
        dizi={DIZI}
        egim={[-0.16, 0.36]}
        boy={0.84}
        tut
        degisti={setSecili}
        className="min-h-72 flex-1 md:!absolute md:top-0 md:right-0 md:bottom-24 md:w-1/2"
      />
      <div
        role="group"
        aria-label="Ne yapıyoruz"
        className="relative z-10 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pt-3 pb-6 sm:px-6 md:absolute md:inset-x-0 md:bottom-0 lg:justify-center"
      >
        {BICIMLER.map(({ bicim, ad }) => {
          const etkin = bicim === secili;
          return (
            <button
              key={bicim}
              type="button"
              aria-pressed={etkin}
              onClick={() => setSecili(bicim)}
              className={`flex h-12 shrink-0 items-center gap-2 rounded-full pr-5 pl-3 text-15 font-medium transition-colors duration-200 ${
                etkin ? "bg-fg text-ink" : "bg-surface text-fg hover:bg-elevated"
              }`}
            >
              <Ikon bicim={bicim} renk={etkin ? "koyu" : "acik"} className="size-7" />
              {ad}
            </button>
          );
        })}
      </div>
    </>
  );
}
