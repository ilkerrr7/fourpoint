"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Arrow } from "@/components/ui";
import { testKaydiniSil, useTestKaydi } from "@/lib/test-kaydi";
import { TEST_SURESI } from "@/lib/test-sabitleri";

/** Reklam Sağlık Testi'nin yeri: /hizmetler sayfasının başı */
export const TEST_ADRESI = "/hizmetler#saglik-testi";

interface TestKartiProps {
  /** panel: masaüstünde Hizmetler paneli; telefon: tam ekran menünün başı */
  varyant: "panel" | "telefon";
  soruSayisi: number;
  className?: string;
}

/**
 * Menüdeki Reklam Sağlık Testi kartı. Test yapılmadıysa davet eder; yapıldıysa
 * ziyaretçinin kendi puanını, sonuç bandını ve ilk adımını gösterir
 * (lib/test-kaydi.ts, yalnızca bu tarayıcıda). Puan hiçbir yerde uydurulmaz:
 * kayıt yoksa çubuk boştur, "?" gibi ölçülmüş görünen bir değer yoktur.
 */
export function TestKarti({ varyant, soruSayisi, className = "" }: TestKartiProps) {
  const kayit = useTestKaydi();
  const kartRef = useRef<HTMLDivElement>(null);
  const [silindi, setSilindi] = useState(false);

  // "Puanı sil" kendi düğmesini de kaldırır: odak yeni "Teste başla"ya geçer,
  // ekran okuyucuya "Puanınız silindi" söylenir.
  const sil = () => {
    testKaydiniSil();
    setSilindi(true);
    requestAnimationFrame(() => kartRef.current?.querySelector<HTMLAnchorElement>("a")?.focus());
  };
  const durum = (
    <p role="status" className="sr-only">
      {silindi && !kayit ? "Puanınız silindi." : ""}
    </p>
  );

  const ustEtiket = kayit ? "Sizin sonucunuz" : "Reklam Sağlık Testi";
  const baslik = kayit ? (
    <>
      Puanınız <span className="text-accent">{kayit.puan}</span>/100
    </>
  ) : (
    "Reklamınız kaç puan?"
  );
  // Silme yıkıcı bir iş: açık adlı, 44px yüksekliğinde, bağlantıdan ayrı bir satırda.
  const silSatiri = kayit && (
    <p className="flex flex-wrap items-center gap-x-1 text-12 text-fg-subtle">
      Yalnızca bu tarayıcıda duruyor ·
      <button
        type="button"
        onClick={sil}
        className="inline-flex min-h-11 items-center px-1.5 underline underline-offset-2 transition-colors duration-150 hover:text-fg"
      >
        Puanı sil
      </button>
    </p>
  );

  if (varyant === "telefon") {
    return (
      <div
        ref={kartRef}
        className={`rounded-[var(--radius-card)] border border-deep bg-elevated px-4 pt-4 pb-2 ${className}`}
      >
        <p className="text-13 font-medium uppercase tracking-[0.3em] text-accent">{ustEtiket}</p>
        <p className="mt-1.5 text-18 font-semibold text-fg">{baslik}</p>
        {kayit && <Olcek puan={kayit.puan} />}
        <div className={`flex flex-wrap items-center justify-between gap-x-3 ${kayit ? "mt-1.5" : ""}`}>
          <span className="text-13 text-fg-muted">
            {kayit
              ? kayit.ilkAdim
                ? `İlk adımınız: ${kayit.ilkAdim.konu}`
                : kayit.bant
              : `${soruSayisi} soru · yaklaşık ${TEST_SURESI}`}
          </span>
          <Link
            href={TEST_ADRESI}
            className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 text-15 font-medium text-accent"
          >
            {kayit ? "Sonucu açın" : "Teste başla"} <Arrow />
          </Link>
        </div>
        {silSatiri}
        {durum}
      </div>
    );
  }

  return (
    <div
      ref={kartRef}
      className={`rounded-[var(--radius-card)] border border-deep bg-elevated p-6 lg:max-xl:flex lg:max-xl:items-center lg:max-xl:gap-10 ${className}`}
    >
      <div className="lg:max-xl:flex-1">
        <p className="text-13 font-medium uppercase tracking-[0.3em] text-accent">{ustEtiket}</p>
        <p className="mt-2.5 text-22 font-semibold leading-snug text-fg">{baslik}</p>
        <Olcek puan={kayit ? kayit.puan : null} />
      </div>
      <div className="lg:max-xl:flex-1">
        <p className="mt-4 text-14 leading-relaxed text-fg-muted lg:max-xl:mt-0">
          {kayit ? (
            <>
              {kayit.bant}.
              {kayit.ilkAdim && (
                <>
                  {" "}
                  <span className="font-medium text-fg">İlk adımınız:</span> {kayit.ilkAdim.konu}.
                </>
              )}
            </>
          ) : (
            `${soruSayisi} soruda eksiklerinizi ve ilk adımınızı görün. Yaklaşık ${TEST_SURESI} sürer, cevaplarınız bize gönderilmez.`
          )}
        </p>
        <Link
          href={kayit?.ilkAdim?.href ?? TEST_ADRESI}
          className="group mt-4 inline-flex h-10 items-center gap-2 rounded-[var(--radius-button)] border border-accent/60 px-4 text-15 font-medium text-accent transition-colors duration-150 hover:border-accent hover:bg-accent/10"
        >
          {kayit ? (kayit.ilkAdim ? kayit.ilkAdim.etiket : "Sonucunuzu açın") : "Teste başla"} <Arrow />
        </Link>
        {silSatiri && <div className="mt-1">{silSatiri}</div>}
        {durum}
      </div>
    </div>
  );
}

/** 0–100 çubuğu: kayıt yoksa boş (bir puan varmış gibi dolu görünmez). */
function Olcek({ puan }: { puan: number | null }) {
  return (
    <div aria-hidden="true" className="mt-3">
      <div className="h-1.5 overflow-hidden rounded-[2px] bg-deep">
        {puan !== null && (
          <div className="h-full rounded-[2px] bg-accent" style={{ width: `${puan}%` }} />
        )}
      </div>
      <div className="mt-1 flex justify-between text-12 text-fg-subtle">
        <span>0</span>
        <span>100</span>
      </div>
    </div>
  );
}
