"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion } from "motion/react";
import { Container, SectionHeading, Button } from "@/components/ui";
import { Sekil } from "@/components/marka/Sekil";
import { HIZMET_BICIMI, ServiceDiagram, type ServiceDiagramId } from "@/components/hizmetler/ServiceDiagram";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { EASE_OUT_EXPO } from "@/lib/motion";

type TabId = "meta" | "google";

const TABS: { id: TabId; label: string }[] = [
  { id: "meta", label: "Meta Reklamları" },
  { id: "google", label: "Google Reklamları" },
];

const services: Record<TabId, { title: string; desc: string; diagram: ServiceDiagramId }[]> = {
  meta: [
    {
      title: "Instagram Reklam Yönetimi",
      desc: "Reklamınız, sizden alışveriş yapma ihtimali olan kişilere çıkar. Görseli ve videoyu da biz hazırlarız.",
      diagram: "instagram",
    },
    {
      title: "Facebook Reklam Yönetimi",
      desc: "Müşterilerinizin bir kısmı Instagram'da değil, burada. Onlardan mesaj, arama ya da form toplarız.",
      diagram: "facebook",
    },
    {
      title: "Yarım kalan müşteri",
      desc: "Sitenize girip almadan çıkanlara ya da size yazıp vazgeçenlere kendinizi yeniden hatırlatırız.",
      diagram: "retargeting",
    },
  ],
  google: [
    {
      title: "Google Arama Reklamları",
      desc: "Biri Google'a sizin işinizi yazdığında karşısına siz çıkarsınız. İşinize yaramayan aramalara para gitmez.",
      diagram: "arama",
    },
    {
      title: "Google Haritalar & İşletme Profili",
      desc: "Yakınınızda arayan sizi bulsun. Kaydınızı düzeltir, gerçek müşterilerinizden yorum ister, gelen yoruma cevap yazarız.",
      diagram: "haritalar",
    },
    {
      title: "Performance Max",
      desc: "Google'ın arama, YouTube, Gmail ve Haritalar'daki reklam yerlerini tek kampanyada topluyoruz.",
      diagram: "pmax",
    },
    {
      title: "YouTube Reklamları",
      desc: "Videonuzu, ilgilendiği konuya bakan kişiye izletiriz. Kaç kişinin izleyip size geldiğini görürsünüz.",
      diagram: "youtube",
    },
    {
      title: "Google Alışveriş Reklamları",
      desc: "Ürününüz, arayan kişinin karşısına fotoğrafı ve fiyatıyla çıkar.",
      diagram: "alisveris",
    },
  ],
};


const extras = ["Çekim ve Reels", "Sosyal medya yönetimi", "Web ve satış sitesi", "Yorum takibi", "WhatsApp asistanı"];

const rowContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const row = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT_EXPO } },
};

/** `/#hizmetler-google` opens this section on the Google tab. The footer now
 *  links to /hizmetler#hizmetler-google, but links shared before that still
 *  land here, so the hash is kept. */
const GOOGLE_HASH = "#hizmetler-google";

export function Services() {
  const [tab, setTab] = useState<TabId>("meta");
  // etkin satır: sekme değişince ilk satır
  const [active, setActive] = useState(0);
  const hoverable = useMediaQuery("(hover: hover) and (pointer: fine)");
  const wide = useMediaQuery("(min-width: 1024px)");
  // vurgu kaynağı: fare/odak ya da sahne görünürken React durumu; dokunmatik
  // telefonda satırın kendi şeması (CSS :has, okuma bandı)
  const emphasizeByState = hoverable || wide;
  const baseId = useId();
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({ meta: null, google: null });

  // sekme değişince etkin satır ilk satıra döner (şema yerleşimleri)
  const selectTab = (id: TabId) => {
    setTab(id);
    setActive(0);
  };

  useEffect(() => {
    const fromHash = () => {
      if (window.location.hash === GOOGLE_HASH) selectTab("google");
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  // Roving tabindex: arrows move between tabs, Home/End jump; the tab that
  // receives focus is selected (automatic activation, WAI-ARIA tabs pattern).
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % TABS.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    if (next === null) return;
    e.preventDefault();
    const id = TABS[next].id;
    selectTab(id);
    tabRefs.current[id]?.focus();
  };

  const tabId = (id: TabId) => `${baseId}-tab-${id}`;
  const panelId = (id: TabId) => `${baseId}-panel-${id}`;

  return (
    <section id="hizmetler" className="py-section">
      <Container>
        <SectionHeading
          badge="Hizmetler"
          title="Sonra sizi doğru kişinin önüne çıkarırız."
          description="Hangi reklamı nerede vereceğimize, müşterinizin sizi nerede aradığına bakıp karar veririz."
          align="left"
        />

        {/* anchor for /#hizmetler-google: always in the DOM, whichever tab is open */}
        <div id="hizmetler-google" aria-hidden="true" />

        {/* 375px: both tabs fit side by side (tighter padding + tracking below sm) */}
        <div
          role="tablist"
          aria-label="Reklam platformu"
          className="mt-10 md:mt-12 flex items-center gap-2"
        >
          {TABS.map((t, i) => {
            const selected = tab === t.id;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[t.id] = el;
                }}
                type="button"
                role="tab"
                id={tabId(t.id)}
                aria-selected={selected}
                aria-controls={panelId(t.id)}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectTab(t.id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={`h-11 md:h-10 px-3 sm:px-5 rounded-[var(--radius-button)] border text-12 sm:text-14 font-medium whitespace-nowrap transition-[color,background-color,border-color] duration-150 ease-out ${
                  selected
                    ? "bg-fg text-ink border-fg"
                    : "bg-transparent text-fg-muted border-deep hover:text-fg hover:border-fg/50"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* key=tab remounts the list on a switch so the rows stagger in again */}
        <div className="lg:grid lg:grid-cols-12 lg:gap-10 lg:items-start">
          <motion.div
            key={tab}
            role="tabpanel"
            id={panelId(tab)}
            aria-labelledby={tabId(tab)}
            tabIndex={0}
            className="mt-8 md:mt-10 border-t border-deep lg:col-span-7"
            variants={rowContainer}
            initial={false}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            {services[tab].map((service, index) => {
              const isActive = active === index;
              return (
                <motion.a
                  key={service.title}
                  // The tab ids match the section ids on /hizmetler, so a card
                  // lands on the group it belongs to rather than the page top.
                  href={`/hizmetler#hizmetler-${tab}`}
                  variants={row}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  data-active={emphasizeByState && isActive ? "on" : undefined}
                  // 1024 altı: [numara / başlık | şema], açıklama ve ok tam genişlikte altta
                  className="svc-row group relative isolate overflow-hidden grid grid-cols-[minmax(0,1fr)_5.5rem] items-start gap-x-4 gap-y-3 py-8 border-b border-deep lg:grid-cols-12 lg:items-center lg:gap-8 lg:py-10"
                >
                  <div className="col-start-2 row-start-1 w-full self-center lg:hidden">
                    <ServiceDiagram id={service.diagram} size="small" />
                  </div>
                  <h3 className="svc-title col-start-1 row-start-1 self-center text-fg transition-colors duration-200 lg:col-span-6 lg:col-start-auto lg:row-start-auto">
                    {service.title}
                  </h3>
                  <p className="col-span-2 row-start-2 text-fg-muted text-16 leading-relaxed transition-colors duration-200 group-hover:text-fg lg:col-span-5 lg:row-start-auto">
                    {service.desc}
                  </p>
                  <span
                    className="col-span-2 row-start-3 justify-self-start text-fg-subtle transition-[color,transform] duration-200 ease-out group-hover:text-primary group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0 lg:col-span-1 lg:row-start-auto lg:justify-self-end"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </motion.a>
              );
            })}
          </motion.div>

          {/* sahne: etkin satır değişince aynı üç yay ve nokta yeni biçime akar */}
          <div className="hidden lg:sticky lg:top-28 lg:col-span-5 lg:mt-10 lg:block">
            <Sekil
              bicim={HIZMET_BICIMI[services[tab][active].diagram]}
              egim={[-0.14, 0.34]}
              boy={0.8}
              className="aspect-square overflow-hidden rounded-[var(--radius-card)] bg-[#DDF1FC]"
            />
          </div>
        </div>

        {/* What the ads need around them: one thin strip, independent of the tabs */}
        <motion.div
          id="web-icerik"
          className="mt-8 md:mt-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-8 py-6 border-b border-deep"
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
            <p className="font-heading text-18 font-medium text-fg">
              Reklam tek başına satmaz. Gerisi de bizde.
            </p>
            <ul className="flex flex-wrap gap-2" aria-label="Ek hizmetler">
              {extras.map((label) => (
                <li
                  key={label}
                  className="inline-flex items-center h-8 px-3 rounded-[var(--radius-badge)] border border-deep bg-surface text-12 text-fg-muted whitespace-nowrap"
                >
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <Button href="/iletisim" variant="secondary" size="sm" className="self-start md:self-auto shrink-0">
            Görüşme ayarla
          </Button>
        </motion.div>
      </Container>
    </section>
  );
}
