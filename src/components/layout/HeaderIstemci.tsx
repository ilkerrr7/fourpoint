"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import MobileNav from "./MobileNav";
import { BUYUME_ADRESI, TEST_ADRESI } from "./TestKarti";
import { Button } from "@/components/ui";
import { useBuyumeKaydi, useTestKaydi } from "@/lib/test-kaydi";
import { TEST_SURESI, TEST_SURESI_KISA } from "@/lib/test-sabitleri";
import type { MenuOgesi } from "@/lib/ust-menu";

/** false: kapalı · "uzerinde": fare üzerindeyken açık · "tiklandi": tıklanıp sabitlendi */
type PanelDurumu = false | "uzerinde" | "tiklandi";

/**
 * Açılışta görünürlük hemen gelir (odak ve Tab hemen çalışsın), kapanışta
 * solma bitene kadar bekler. Tailwind 4'te translate-y ayrı `translate`
 * özelliğidir; geçiş listesinde transform değil translate yazılır.
 */
const GORUNUR = "visible translate-y-0 opacity-100 [transition:opacity_200ms_ease-out,translate_200ms_ease-out]";
const GIZLI =
  "invisible -translate-y-1 opacity-0 [transition:opacity_200ms_ease-out,translate_200ms_ease-out,visibility_0s_linear_200ms]";

/** Fare kazara geçerken panel açılmasın, panele inerken de kapanmasın. */
const ACILMA_GECIKMESI = 150;
const KAPANMA_GECIKMESI = 300;

/** Masaüstü menünün başladığı genişlik: Tailwind lg (64rem = 1024px) */
const MASAUSTU = "(min-width: 64rem)";

interface HeaderIstemciProps {
  ogeler: MenuOgesi[];
  soruSayisi: number;
  whatsapp: string;
  /** Sunucuda hazırlanan Hizmetler paneli (HizmetlerPaneli) */
  hizmetlerPaneli: ReactNode;
}

/**
 * Üst menünün tarayıcı tarafı: kaydırınca dolan zemin, Hizmetler paneli,
 * telefon menüsü ve kayıtlı test puanı.
 *
 * Hizmetler paneli aç-kapa (disclosure) kalıbıdır, ARIA "menu" değil:
 * düğme aria-expanded taşır; fareyle üzerine gelince 150ms sonra açılır,
 * çıkınca 300ms sonra kapanır (odak paneldeyse kapanmaz); tıklama ya da
 * dokunma paneli sabitler, ikinci tıklama kapatır. Enter/Space açar, Esc
 * kapatıp odağı düğmeye geri verir, klavyeyle panelden çıkınca ya da dışarı
 * tıklayınca kapanır. Panel içeriği DOM'da düğmenin hemen ardındadır: Tab
 * sırası doğrudan panele iner.
 *
 * Geçerli sayfayı gök mavisi tek bir çizgi gösterir (CSS, .menu-cizgisi):
 * sayfa değişince öğeden öğeye kayar; ilk yüklemede, ekran genişliği ya da
 * puan değişince kaymadan yerleşir. Ana sayfada çizgi yoktur.
 */
export function HeaderIstemci({ ogeler, soruSayisi, whatsapp, hizmetlerPaneli }: HeaderIstemciProps) {
  const pathname = usePathname();
  const kayit = useTestKaydi();
  const buyume = useBuyumeKaydi();
  const panelId = useId();
  const [isScrolled, setIsScrolled] = useState(false);
  const [panel, setPanel] = useState<PanelDurumu>(false);
  const [mobilAcik, setMobilAcik] = useState(false);
  const [oncekiYol, setOncekiYol] = useState(pathname);

  const hizmetlerRef = useRef<HTMLLIElement>(null);
  const hizmetlerDugmesiRef = useRef<HTMLButtonElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const cizgiRef = useRef<HTMLSpanElement>(null);
  const cizgininYolu = useRef<string | null>(null);
  const acmaZamani = useRef<number | undefined>(undefined);
  const kapamaZamani = useRef<number | undefined>(undefined);

  // Sayfa değişince açık panel ve telefon menüsü kapanır. Render sırasında
  // önceki yolla karşılaştırma: effect içinde setState yok.
  if (pathname !== oncekiYol) {
    setOncekiYol(pathname);
    setPanel(false);
    setMobilAcik(false);
  }

  const isCurrent = useCallback(
    (href: string) => pathname === href || pathname.startsWith(`${href}/`),
    [pathname],
  );

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Telefon menüsü açıkken arkadaki sayfa kaymaz
  useEffect(() => {
    document.body.style.overflow = mobilAcik ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobilAcik]);

  // Ekran 1024px'i geçerse (tablet döndürülürse) öbür düzenin açık menüsü
  // kapanır: görünmeyen telefon menüsü sayfayı kilitli bırakmasın.
  useEffect(() => {
    const sorgu = window.matchMedia(MASAUSTU);
    const degisti = () => {
      if (sorgu.matches) setMobilAcik(false);
      else setPanel(false);
    };
    sorgu.addEventListener("change", degisti);
    return () => sorgu.removeEventListener("change", degisti);
  }, []);

  // Geçerli sayfa çizgisi: yalnızca sayfa değişince kayar.
  useLayoutEffect(() => {
    const menu = menuRef.current;
    const cizgi = cizgiRef.current;
    if (!menu || !cizgi) return;
    const yerlestir = (kaysin: boolean) => {
      const hedef = menu.querySelector<HTMLElement>("li[data-gecerli]");
      if (!hedef || menu.offsetWidth === 0) {
        cizgi.dataset.kaysin = "false";
        cizgi.style.opacity = "0";
        return;
      }
      cizgi.dataset.kaysin = kaysin && cizgi.style.opacity === "1" ? "true" : "false";
      cizgi.style.opacity = "1";
      cizgi.style.width = `${hedef.offsetWidth}px`;
      cizgi.style.transform = `translateX(${hedef.offsetLeft}px)`;
    };
    yerlestir(cizgininYolu.current !== null && cizgininYolu.current !== pathname);
    cizgininYolu.current = pathname;
    // Genişlik gerçekten değişince (1280px eşiği, yazı tipi yüklenmesi) kaymadan
    // yeniden yerleşir. ResizeObserver'ın gözlem başlarken gönderdiği ilk bildirim
    // boyut değişmediği için atlanır; yoksa başlamış kaymayı keserdi.
    let sonGenislik = menu.offsetWidth;
    const gozlemci = new ResizeObserver(() => {
      if (menu.offsetWidth === sonGenislik) return;
      sonGenislik = menu.offsetWidth;
      yerlestir(false);
    });
    gozlemci.observe(menu);
    return () => gozlemci.disconnect();
  }, [pathname]);

  const zamanlayicilariDurdur = useCallback(() => {
    window.clearTimeout(acmaZamani.current);
    window.clearTimeout(kapamaZamani.current);
  }, []);
  useEffect(() => zamanlayicilariDurdur, [zamanlayicilariDurdur]);

  const paneliKapat = useCallback(
    (odakDugmeye = false) => {
      zamanlayicilariDurdur();
      setPanel(false);
      if (odakDugmeye) hizmetlerDugmesiRef.current?.focus();
    },
    [zamanlayicilariDurdur],
  );

  // Açıkken: Esc kapatır (odak paneldeyse düğmeye döner), dışarı tıklamak kapatır.
  useEffect(() => {
    if (!panel) return;
    const tus = (olay: KeyboardEvent) => {
      if (olay.key !== "Escape") return;
      paneliKapat(hizmetlerRef.current?.contains(document.activeElement) ?? false);
    };
    const disaridanTik = (olay: PointerEvent) => {
      if (!hizmetlerRef.current?.contains(olay.target as Node)) paneliKapat();
    };
    document.addEventListener("keydown", tus);
    document.addEventListener("pointerdown", disaridanTik);
    return () => {
      document.removeEventListener("keydown", tus);
      document.removeEventListener("pointerdown", disaridanTik);
    };
  }, [panel, paneliKapat]);

  const fareGirdi = (olay: ReactPointerEvent<HTMLLIElement>) => {
    if (olay.pointerType !== "mouse") return;
    window.clearTimeout(kapamaZamani.current);
    window.clearTimeout(acmaZamani.current);
    acmaZamani.current = window.setTimeout(
      () => setPanel((durum) => durum || "uzerinde"),
      ACILMA_GECIKMESI,
    );
  };

  const fareCikti = (olay: ReactPointerEvent<HTMLLIElement>) => {
    if (olay.pointerType !== "mouse") return;
    window.clearTimeout(acmaZamani.current);
    kapamaZamani.current = window.setTimeout(() => {
      // fareyle açılıp klavyeyle içine girildiyse açık kalır (odak kaybolmasın)
      if (hizmetlerRef.current?.contains(document.activeElement)) return;
      setPanel((durum) => (durum === "uzerinde" ? false : durum));
    }, KAPANMA_GECIKMESI);
  };

  const dugmeyeBasildi = () => {
    zamanlayicilariDurdur();
    setPanel((durum) => (durum === "tiklandi" ? false : "tiklandi"));
  };

  // Klavyeyle panelin dışına çıkıldıysa kapanır. Panelin boş bir yerine
  // tıklayınca odak hiçbir öğeye geçmez (hedef yok): o zaman açık kalır.
  const odakCikti = (olay: ReactFocusEvent<HTMLLIElement>) => {
    const hedef = olay.relatedTarget as Node | null;
    if (hedef && !olay.currentTarget.contains(hedef)) paneliKapat();
  };

  // Paneldeki bir bağlantı (aynı sayfadaki çapa dahil) paneli kapatır.
  const panelTiklandi = (olay: ReactMouseEvent<HTMLDivElement>) => {
    if ((olay.target as Element).closest("a")) paneliKapat();
  };

  const mobilKapat = useCallback((odakDugmeye: boolean) => {
    setMobilAcik(false);
    if (odakDugmeye) hamburgerRef.current?.focus();
  }, []);

  const dolu = isScrolled || panel !== false;

  // Test bağlantısı en son yapılan testi gösterir: en görünür sayı en okşayan
  // sayı olmasın (temel 100, büyüme 65 ise başlıkta 65). Temel 100 ise ikinci kata gider.
  const temelTam = kayit?.puan === 100;
  const buyumeGoster = temelTam && buyume !== null;
  const testAlt = !kayit
    ? `${soruSayisi} soru · ${TEST_SURESI}`
    : !temelTam
      ? kayit.ilkAdim
        ? "İlk adımınızı görün"
        : "Sonucunuzu görün"
      : !buyume
        ? "Sıra ikinci katta"
        : buyume.puan === 100
          ? "İki kat da tam"
          : "Temel 100/100";
  const testHref = temelTam ? BUYUME_ADRESI : TEST_ADRESI;

  return (
    <>
      <header
        id="site-header"
        // Panel açıkken çerez çubuğunun (z-50) üstünde kalır
        className={`fixed inset-x-0 top-0 border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${
          panel ? "z-[55]" : "z-50"
        } ${dolu ? "border-deep bg-ink/90 backdrop-blur-md" : "border-transparent bg-transparent"}`}
      >
        <nav
          aria-label="Ana menü"
          className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 md:h-20 lg:px-8"
        >
          <Link
            href="/"
            className="group flex min-h-11 shrink-0 items-center gap-2.5"
            aria-label="Four Point Medya ana sayfaya dön"
          >
            <Image
              src="/logo.svg"
              alt="Four Point Medya"
              width={32}
              height={32}
              priority
              className="h-8 w-8 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:group-hover:scale-100"
            />
            <span className="whitespace-nowrap font-brand text-14 font-semibold leading-none tracking-[0.2em] text-fg md:text-16">
              FOUR POINT
            </span>
          </Link>

          {/* Masaüstü (1024px+): başlık + altında ne olduğu (1280px+) */}
          <div ref={menuRef} className="relative hidden h-full lg:block">
            <ul className="flex h-full items-stretch gap-4">
              {ogeler.map((oge) => {
                const gecerli = isCurrent(oge.href);
                return (
                  <li
                    key={oge.href}
                    ref={oge.panel ? hizmetlerRef : undefined}
                    data-gecerli={gecerli ? "" : undefined}
                    className="flex items-center"
                    onPointerEnter={oge.panel ? fareGirdi : undefined}
                    onPointerLeave={oge.panel ? fareCikti : undefined}
                    onBlur={oge.panel ? odakCikti : undefined}
                  >
                    {oge.panel ? (
                      <button
                        ref={hizmetlerDugmesiRef}
                        type="button"
                        id="hizmetler-dugmesi"
                        aria-expanded={panel !== false}
                        aria-controls={panelId}
                        aria-current={gecerli ? "page" : undefined}
                        onClick={dugmeyeBasildi}
                        className="menu-ogesi group flex flex-col items-start py-2 text-left"
                      >
                        <span className="flex items-center gap-1.5">
                          <span
                            className={`menu-baslik whitespace-nowrap text-14 font-medium transition-colors duration-150 ${
                              panel ? "text-accent" : "text-fg"
                            }`}
                          >
                            {oge.etiket}
                          </span>
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 12 12"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            className={`h-3 w-3 transition-transform duration-200 motion-reduce:transition-none ${
                              panel ? "rotate-180 text-accent" : "text-primary"
                            }`}
                          >
                            <path d="M2 4l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                        <MenuAlt>{oge.alt}</MenuAlt>
                      </button>
                    ) : (
                      <Link
                        href={oge.href}
                        aria-current={gecerli ? "page" : undefined}
                        className="menu-ogesi group flex flex-col items-start py-2"
                      >
                        <span className="menu-baslik whitespace-nowrap text-14 font-medium text-fg">
                          {oge.etiket}
                        </span>
                        <MenuAlt>{oge.alt}</MenuAlt>
                      </Link>
                    )}

                    {oge.panel && (
                      // fixed: header backdrop-filter taşırken kapsayıcı header olur,
                      // taşımazken ekran; ikisinde de header 80px ve tam genişlik,
                      // top-20 aynı yere düşer. Header yüksekliği değişirse bu da değişmeli.
                      <div
                        id={panelId}
                        inert={!panel}
                        onClick={panelTiklandi}
                        className={`fixed inset-x-0 top-20 z-40 max-h-[calc(100svh-5rem)] overflow-y-auto overscroll-contain border-y border-deep bg-surface motion-reduce:transition-none ${
                          panel ? GORUNUR : GIZLI
                        }`}
                      >
                        {hizmetlerPaneli}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            <span ref={cizgiRef} aria-hidden="true" className="menu-cizgisi" />
          </div>

          <div className="flex items-center gap-1 lg:gap-4 xl:gap-5">
            {/* Reklam Sağlık Testi: yapılmadıysa davet, yapıldıysa ziyaretçinin kendi puanı */}
            <Link href={testHref} className="menu-ogesi group hidden flex-col items-start py-2 lg:flex">
              <span className="flex items-center gap-2 text-14 font-medium text-accent">
                <LogoUcu />
                <span className="menu-baslik whitespace-nowrap">
                  {buyumeGoster ? (
                    <>
                      Büyüme <b className="font-semibold">{buyume.puan}</b>/100
                    </>
                  ) : kayit ? (
                    <>
                      Puanınız <b className="font-semibold">{kayit.puan}</b>/100
                    </>
                  ) : (
                    "Reklam testi"
                  )}
                </span>
              </span>
              <MenuAlt>{testAlt}</MenuAlt>
            </Link>

            {/* max-lg:hidden, "hidden lg:inline-flex" değil: Button'ın kendi
                inline-flex sınıfı CSS'te hidden'dan sonra gelip onu ezer */}
            <Button
              href="/iletisim"
              variant="secondary"
              size="sm"
              className="whitespace-nowrap max-lg:hidden"
              id="header-cta"
            >
              Görüşme Al
            </Button>

            {/* Telefon ve tablet: test kısayolu (360px altında sığmaz, menüde var) */}
            <Link href={testHref} className="hidden h-11 items-center max-lg:min-[360px]:inline-flex">
              <span className="inline-flex h-9 items-center whitespace-nowrap rounded-[var(--radius-button)] border border-accent/60 px-3 text-13 font-medium text-accent">
                {buyumeGoster ? (
                  <>
                    Büyüme&nbsp;<b className="font-semibold">{buyume.puan}</b>
                    {/* 390px altında "/100" menü düğmesini kenara iter; ekran okuyucu yine de duyar */}
                    <span className="max-[389px]:sr-only">/100</span>
                    <span className="sr-only">: sonucunuzu açın</span>
                  </>
                ) : kayit ? (
                  <>
                    Puan&nbsp;<b className="font-semibold">{kayit.puan}</b>/100
                    <span className="sr-only">: sonucunuzu açın</span>
                  </>
                ) : (
                  <>
                    {/* görünen yazı adın başında; "dk" harf harf okunmasın */}
                    <span aria-hidden="true">Test · {TEST_SURESI_KISA}</span>
                    <span className="sr-only">Test, {TEST_SURESI}: Reklam Sağlık Testi</span>
                  </>
                )}
              </span>
            </Link>

            <button
              ref={hamburgerRef}
              type="button"
              onClick={() => setMobilAcik(true)}
              aria-label="Menüyü aç"
              aria-expanded={mobilAcik}
              aria-controls="mobil-menu"
              id="mobile-menu-toggle"
              className="-mr-1.5 flex h-11 w-11 items-center justify-center rounded-[var(--radius-button)] text-fg transition-colors hover:bg-elevated/50 lg:hidden"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.75}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
          </div>
        </nav>
      </header>

      <MobileNav
        isOpen={mobilAcik}
        onClose={mobilKapat}
        ogeler={ogeler}
        soruSayisi={soruSayisi}
        whatsapp={whatsapp}
        isCurrent={isCurrent}
      />
    </>
  );
}

/** Başlığın altındaki satır: 1280px ve üstünde görünür. */
function MenuAlt({ children }: { children: ReactNode }) {
  return (
    <span className="hidden whitespace-nowrap text-12 text-fg-subtle transition-colors duration-150 group-hover:text-fg-muted xl:block">
      {children}
    </span>
  );
}

/** Logodaki sağ ok ucu: üst yarısı gök mavisi, alt yarısı elektrik mavisi (public/logo.svg). */
function LogoUcu() {
  return (
    <svg aria-hidden="true" viewBox="0 0 126 92" className="h-2 w-[11px] shrink-0">
      <polygon points="126,46 0,0 0,46" className="fill-accent" />
      <polygon points="126,46 0,92 0,46" className="fill-primary" />
    </svg>
  );
}
