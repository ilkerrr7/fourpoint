"use client";

import { useEffect, useRef, type MouseEvent as ReactMouseEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui";
import { trackContact } from "@/lib/meta-pixel-events";
import type { MenuOgesi } from "@/lib/ust-menu";
import { TestKarti } from "./TestKarti";

interface MobileNavProps {
  isOpen: boolean;
  /** odakDugmeye: kapatınca odak menü düğmesine dönsün mü (Esc ve ✕ evet, bağlantı hayır) */
  onClose: (odakDugmeye: boolean) => void;
  ogeler: MenuOgesi[];
  soruSayisi: number;
  whatsapp: string;
  isCurrent: (href: string) => boolean;
}

/**
 * Telefon ve tablet menüsü (1024px altı): tam ekran. En üstte Reklam Sağlık
 * Testi kartı (yapıldıysa ziyaretçinin puanı), sonra başlıklar ve altlarında
 * ne olduğu. "Ücretsiz Görüşme Al" ve WhatsApp ekranın altına sabittir:
 * küçük telefonlarda liste uzasa da görünür kalırlar.
 *
 * Diyalog: açılınca odak ✕'e gelir, Tab menünün içinde döner, Esc kapatır.
 * Kapalıyken inert ve görünmez; sayfanın tek dolu düğmesi kuralı korunur
 * (menü açıkken sayfadaki ana düğme arkada kalır).
 */
export default function MobileNav({ isOpen, onClose, ogeler, soruSayisi, whatsapp, isCurrent }: MobileNavProps) {
  const diyalogRef = useRef<HTMLDivElement>(null);
  const kapatRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    kapatRef.current?.focus();

    const tus = (olay: KeyboardEvent) => {
      if (olay.key === "Escape") {
        onClose(true);
        return;
      }
      if (olay.key !== "Tab" || !diyalogRef.current) return;
      const odaklanabilir = diyalogRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (odaklanabilir.length === 0) return;
      const ilk = odaklanabilir[0];
      const son = odaklanabilir[odaklanabilir.length - 1];
      // odak menünün dışındaysa (ör. sayfanın gövdesine düştüyse) içeri alınır
      if (!diyalogRef.current.contains(document.activeElement)) {
        olay.preventDefault();
        (olay.shiftKey ? son : ilk).focus();
      } else if (olay.shiftKey && document.activeElement === ilk) {
        olay.preventDefault();
        son.focus();
      } else if (!olay.shiftKey && document.activeElement === son) {
        olay.preventDefault();
        ilk.focus();
      }
    };
    document.addEventListener("keydown", tus);
    return () => document.removeEventListener("keydown", tus);
  }, [isOpen, onClose]);

  // Menüdeki her bağlantı (WhatsApp dahil) menüyü kapatır.
  const tiklandi = (olay: ReactMouseEvent<HTMLDivElement>) => {
    if ((olay.target as Element).closest("a")) onClose(false);
  };

  return (
    <div
      ref={diyalogRef}
      id="mobil-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menü"
      inert={!isOpen}
      onClick={tiklandi}
      className={`fixed inset-x-0 top-0 z-[60] flex h-dvh flex-col bg-ink motion-reduce:transition-none lg:hidden ${
        isOpen
          ? // görünürlük hemen gelir: açılınca odak ✕'e hemen geçebilsin
            "visible translate-y-0 opacity-100 [transition:opacity_200ms_ease-out,translate_200ms_ease-out]"
          : // kapanışta solma bitene kadar görünür kalır
            "invisible -translate-y-2 opacity-0 [transition:opacity_200ms_ease-out,translate_200ms_ease-out,visibility_0s_linear_200ms]"
      }`}
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-4 sm:px-6 md:h-20">
        <Link href="/" className="flex min-h-11 items-center gap-2.5" aria-label="Four Point Medya ana sayfaya dön">
          <Image src="/logo.svg" alt="" width={32} height={32} className="h-8 w-8" />
          <span className="whitespace-nowrap font-brand text-14 font-semibold leading-none tracking-[0.2em] text-fg md:text-16">
            FOUR POINT
          </span>
        </Link>
        <button
          ref={kapatRef}
          type="button"
          onClick={() => onClose(true)}
          aria-label="Menüyü kapat"
          id="mobile-menu-close"
          className="-mr-1.5 flex h-11 w-11 items-center justify-center rounded-[var(--radius-button)] text-fg transition-colors hover:bg-elevated/50"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-6 sm:px-6">
        <TestKarti varyant="telefon" soruSayisi={soruSayisi} />

        <nav aria-label="Sayfalar" className="mt-3">
          <ul className="border-t border-deep">
            {ogeler.map((oge) => {
              const gecerli = isCurrent(oge.href);
              return (
                <li key={oge.href} className="border-b border-deep">
                  <Link
                    href={oge.href}
                    aria-current={gecerli ? "page" : undefined}
                    className="group flex min-h-14 items-center justify-between gap-4 py-2"
                  >
                    <span>
                      <span
                        className={`block text-18 font-medium leading-snug ${gecerli ? "text-accent" : "text-fg"}`}
                      >
                        {oge.etiket}
                      </span>
                      <span className="block text-12 text-fg-subtle">{oge.altTelefon ?? oge.alt}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="arrow-shift text-18 text-primary transition-colors duration-150 group-hover:text-fg"
                    >
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="grid shrink-0 gap-2 border-t border-deep bg-ink px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:grid-cols-2 sm:px-6">
        <Button href="/iletisim" variant="primary" size="md" className="w-full" id="mobile-cta">
          Ücretsiz Görüşme Al
        </Button>
        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackContact()}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] border border-line-strong text-15 font-medium text-fg transition-[color,border-color,transform] duration-150 ease-out hover:border-fg active:scale-[0.97] motion-reduce:active:scale-100"
          >
            <svg className="h-4 w-4 text-primary" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
            </svg>
            WhatsApp&apos;tan yazın
          </a>
        )}
      </div>
    </div>
  );
}
