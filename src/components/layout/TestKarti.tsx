"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Arrow } from "@/components/ui";
import { KatPlani } from "@/components/hizmetler/KatPlani";
import { tumKayitlariSil, useBuyumeKaydi, useTestKaydi, type TestKaydi } from "@/lib/test-kaydi";
import { TEST_SURESI } from "@/lib/test-sabitleri";

/** Reklam Sağlık Testi'nin yeri: /hizmetler sayfasının başı */
export const TEST_ADRESI = "/hizmetler#saglik-testi";
/** İkinci kat (Büyüme Testi): temel sonucun hemen altı */
export const BUYUME_ADRESI = "/hizmetler#buyume-testi";

interface TestKartiProps {
  /** panel: masaüstünde Hizmetler paneli; telefon: tam ekran menünün başı */
  varyant: "panel" | "telefon";
  soruSayisi: number;
  className?: string;
}

/** Kartın o anki hâli: test yok, temel sonuç, ikinci kat açık, ikinci kat sonucu, iki kat tam */
type Durum =
  | { tur: "davet" }
  | { tur: "temel"; temel: TestKaydi }
  | { tur: "katAcik" }
  | { tur: "buyume"; buyume: TestKaydi }
  | { tur: "ikiKatTam" };

function durumuBul(temel: TestKaydi | null, buyume: TestKaydi | null): Durum {
  if (!temel) return { tur: "davet" };
  if (temel.puan < 100) return { tur: "temel", temel };
  if (!buyume) return { tur: "katAcik" };
  if (buyume.puan < 100) return { tur: "buyume", buyume };
  return { tur: "ikiKatTam" };
}

/**
 * Menüdeki Reklam Sağlık Testi kartı. Test yapılmadıysa davet eder; yapıldıysa
 * ziyaretçinin kendi sonucunu gösterir (lib/test-kaydi.ts, yalnızca bu
 * tarayıcıda). Temel 100 ise ikinci katı (Büyüme Testi) açar, kat planıyla
 * iki katın durumunu çizer. Puan hiçbir yerde uydurulmaz: kayıt yoksa çubuk
 * boştur, ölçülmemiş kat "henüz ölçülmedi" der.
 */
export function TestKarti({ varyant, soruSayisi, className = "" }: TestKartiProps) {
  const temel = useTestKaydi();
  const buyume = useBuyumeKaydi();
  const kartRef = useRef<HTMLDivElement>(null);
  const [silindi, setSilindi] = useState(false);
  const durum = durumuBul(temel, buyume);
  const kayitVar = durum.tur !== "davet";

  // "Puanı sil" kendi düğmesini de kaldırır: odak yeni "Teste başla"ya geçer,
  // ekran okuyucuya "Puanınız silindi" söylenir. İki katın kaydı birlikte gider.
  const sil = () => {
    tumKayitlariSil();
    setSilindi(true);
    requestAnimationFrame(() => kartRef.current?.querySelector<HTMLAnchorElement>("a")?.focus());
  };

  const ustEtiket = kayitVar ? "Sizin sonucunuz" : "Reklam Sağlık Testi";

  let baslik: ReactNode;
  let metin: ReactNode;
  let kisaMetin: string;
  let eylem: { etiket: string; href: string };
  let telefonEylemi: { etiket: string; href: string };
  let olcek: ReactNode;

  switch (durum.tur) {
    case "davet":
      baslik = "Reklamınız kaç puan?";
      metin = `${soruSayisi} soruda eksiklerinizi ve ilk adımınızı görün. Yaklaşık ${TEST_SURESI} sürer, cevaplarınız bize gönderilmez.`;
      kisaMetin = `${soruSayisi} soru · yaklaşık ${TEST_SURESI}`;
      eylem = { etiket: "Teste başla", href: TEST_ADRESI };
      telefonEylemi = eylem;
      olcek = <Olcek puan={null} />;
      break;
    case "temel":
      baslik = <Puan on="Puanınız" puan={durum.temel.puan} />;
      metin = (
        <>
          {durum.temel.bant}.
          {durum.temel.ilkAdim && (
            <>
              {" "}
              <span className="font-medium text-fg">İlk adımınız:</span> {durum.temel.ilkAdim.konu}.
            </>
          )}
        </>
      );
      kisaMetin = durum.temel.ilkAdim ? `İlk adımınız: ${durum.temel.ilkAdim.konu}` : durum.temel.bant;
      eylem = durum.temel.ilkAdim
        ? { etiket: durum.temel.ilkAdim.etiket, href: durum.temel.ilkAdim.href }
        : { etiket: "Sonucunuzu açın", href: TEST_ADRESI };
      telefonEylemi = { etiket: "Sonucu açın", href: TEST_ADRESI };
      olcek = <Olcek puan={durum.temel.puan} />;
      break;
    case "katAcik":
      baslik = <Puan on="Temel" puan={100} />;
      metin = "Temeliniz sağlam. Sıra ikinci katta: büyümenin beş sorusu.";
      kisaMetin = "Sıra ikinci katta";
      eylem = { etiket: "Büyüme testine başla", href: BUYUME_ADRESI };
      telefonEylemi = { etiket: "Başla", href: BUYUME_ADRESI };
      olcek = <KatPlani temel={100} buyume={null} kucuk className="mt-3" />;
      break;
    case "buyume":
      baslik = <Puan on="Büyüme" puan={durum.buyume.puan} />;
      metin = (
        <>
          {durum.buyume.bant}.
          {durum.buyume.ilkAdim && (
            <>
              {" "}
              <span className="font-medium text-fg">İlk kaldıracınız:</span> {durum.buyume.ilkAdim.konu}.
            </>
          )}
        </>
      );
      kisaMetin = durum.buyume.ilkAdim ? `İlk kaldıraç: ${durum.buyume.ilkAdim.konu}` : durum.buyume.bant;
      eylem = durum.buyume.ilkAdim
        ? { etiket: durum.buyume.ilkAdim.etiket, href: durum.buyume.ilkAdim.href }
        : { etiket: "Sonucunuzu açın", href: BUYUME_ADRESI };
      telefonEylemi = { etiket: "Sonucu açın", href: BUYUME_ADRESI };
      olcek = <KatPlani temel={100} buyume={durum.buyume.puan} kucuk className="mt-3" />;
      break;
    case "ikiKatTam":
      baslik = "İki kat da tam";
      // menüde her açılışta "ajans gerekmeyebilir" denmez: hüküm sonuç sayfasında, bir kez
      metin =
        "Cevaplarınıza göre temel de büyüme kaldıraçları da yerinde. İkinci bir görüş isterseniz görüşmeden sonra yazılı dönüş veririz.";
      kisaMetin = "Temel ve büyüme 100/100";
      eylem = { etiket: "Sonucunuzu açın", href: BUYUME_ADRESI };
      telefonEylemi = { etiket: "Sonucu açın", href: BUYUME_ADRESI };
      olcek = <KatPlani temel={100} buyume={100} kucuk className="mt-3" />;
      break;
  }

  const durumBildirimi = (
    <p role="status" className="sr-only">
      {silindi && !kayitVar ? "Puanınız silindi." : ""}
    </p>
  );

  // Silme yıkıcı bir iş: açık adlı, 44px yüksekliğinde, bağlantıdan ayrı bir satırda.
  const silSatiri = kayitVar && (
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
        {/* telefon menüsünde kart kısa kalır: çubuk yalnızca temel sonuçta, kat planı sonuç sayfasında */}
        {durum.tur === "temel" && olcek}
        <div className={`flex flex-wrap items-center justify-between gap-x-3 ${durum.tur === "temel" ? "mt-1.5" : ""}`}>
          <span className="text-13 text-fg-muted">{kisaMetin}</span>
          <Link
            href={telefonEylemi.href}
            className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 text-15 font-medium text-accent"
          >
            {telefonEylemi.etiket} <Arrow />
          </Link>
        </div>
        {silSatiri}
        {durumBildirimi}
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
        {olcek}
      </div>
      <div className="lg:max-xl:flex-1">
        <p className="mt-4 text-14 leading-relaxed text-fg-muted lg:max-xl:mt-0">{metin}</p>
        <Link
          href={eylem.href}
          className="group mt-4 inline-flex h-10 items-center gap-2 rounded-[var(--radius-button)] border border-accent/60 px-4 text-15 font-medium text-accent transition-colors duration-150 hover:border-accent hover:bg-accent/10"
        >
          {eylem.etiket} <Arrow />
        </Link>
        {silSatiri && <div className="mt-1">{silSatiri}</div>}
        {durumBildirimi}
      </div>
    </div>
  );
}

/** "Puanınız 65/100": sayı gök mavisi */
function Puan({ on, puan }: { on: string; puan: number }) {
  return (
    <>
      {on} <span className="text-accent">{puan}</span>/100
    </>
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
