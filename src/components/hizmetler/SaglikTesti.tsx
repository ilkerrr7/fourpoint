"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Arrow, Button } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";
import { cumleBasi, sayiYazi } from "@/lib/sozler";
import {
  SECENEKLER,
  SORULAR,
  puanHesapla,
  sonucBandi,
  testOzeti,
  whatsappMesaji,
  type Cevap,
} from "@/lib/saglik-testi";
import { testKaydiniSil, testKaydiniYaz, useTestKaydi } from "@/lib/test-kaydi";
import { trackContact, trackCustomEvent } from "@/lib/meta-pixel-events";

type Cevaplar = Partial<Record<string, Cevap>>;

const tamamMi = (cevaplar: Cevaplar) => SORULAR.every((soru) => cevaplar[soru.id]);

/**
 * Reklam Sağlık Testi: beş soru, Evet / Bilmiyorum / Hayır.
 *
 * Sorular sunucu HTML'inde hazır gelir (yerel radyo düğmeleri, klavyeyle
 * ok tuşlarıyla gezilir); puan ve eksik listesi tarayıcıda hesaplanır, bize
 * gönderilmez. Son cevapla sonuç açılır: puan, bant, ilk adım (en önemli
 * eksik ve onu ne zaman kapattığımız), eksikler ve her eksiği kapatan
 * hizmete bağlantı. Sonuç, hazır bir mesajla WhatsApp'tan gönderilebilir.
 *
 * Biten test bu tarayıcıda saklanır (lib/test-kaydi.ts): üst menü puanı
 * gösterir, ziyaretçi geri gelince sonucu burada bulur. "Testi baştan al"
 * ve menüdeki "Sil" kaydı siler.
 *
 * Piksel (yalnızca çerez onayı varsa yüklü): test bitince "ReklamSaglikTesti"
 * özel olayı, WhatsApp'a tıklanınca "Contact". Cevaplar ve puan gönderilmez.
 */
export function SaglikTesti() {
  const kimlik = useId();
  const kayit = useTestKaydi();
  // Bu açılışta verilen cevaplar; null iken tarayıcıdaki kayıt gösterilir.
  const [taslak, setTaslak] = useState<Cevaplar | null>(null);
  const [oncekiKayit, setOncekiKayit] = useState(kayit);
  const sonucRef = useRef<HTMLElement>(null);
  const listeRef = useRef<HTMLOListElement>(null);
  const yeniBitti = useRef(false);

  // Kayıt başka yerden silinirse (menüdeki "Sil", başka bir sekme) biten
  // test de boşalır. Render sırasında karşılaştırma: effect içinde setState yok.
  if (kayit !== oncekiKayit) {
    setOncekiKayit(kayit);
    if (kayit === null && taslak && tamamMi(taslak)) setTaslak(null);
  }

  // Sorular değişmişse eski kayıt yarım kalır; o zaman yok sayılır.
  const kayitliCevaplar = kayit && tamamMi(kayit.cevaplar) ? kayit.cevaplar : null;
  const cevaplar: Cevaplar = taslak ?? kayitliCevaplar ?? {};

  const cevaplanan = SORULAR.filter((soru) => cevaplar[soru.id]).length;
  const bitti = cevaplanan === SORULAR.length;
  const puan = puanHesapla(cevaplar);
  const bant = sonucBandi(puan);
  const eksikler = SORULAR.filter((soru) => {
    const cevap = cevaplar[soru.id];
    return cevap !== undefined && cevap !== "evet";
  });
  const whatsappHref = siteConfig.contact.whatsapp
    ? `${siteConfig.contact.whatsapp}?text=${encodeURIComponent(whatsappMesaji(puan, eksikler))}`
    : "";

  const sec = (soruId: string, cevap: Cevap) => {
    const sonraki: Cevaplar = { ...cevaplar, [soruId]: cevap };
    const tamam = tamamMi(sonraki);
    if (!bitti && tamam) {
      yeniBitti.current = true;
      trackCustomEvent("ReklamSaglikTesti");
    }
    setTaslak(sonraki);
    // biten test (ve sonradan değişen her cevap) menünün göstereceği kayda yazılır
    if (tamam) testKaydiniYaz(testOzeti(sonraki as Record<string, Cevap>));
  };

  // Sıfırlayınca sonuç bölümü (ve odaktaki "Testi baştan al") kalkar; odak
  // kaybolmasın diye ilk sorunun ilk seçeneğine taşınır. Kayıt da silinir,
  // menüdeki puan "Reklam testi"ne döner.
  const sifirla = () => {
    yeniBitti.current = false;
    setTaslak({});
    testKaydiniSil();
    listeRef.current?.querySelector<HTMLInputElement>("input")?.focus();
  };

  // Son cevapla açılan sonuç, telefonda ekranın altında kalmasın: görünür
  // alana getirilir (kaydırma yumuşaklığı CSS'ten; hareketi azaltta anında).
  useEffect(() => {
    if (bitti && yeniBitti.current) {
      yeniBitti.current = false;
      sonucRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [bitti]);

  return (
    <div className="mt-10 md:mt-12">
      <ol ref={listeRef} className="space-y-3">
        {SORULAR.map((soru, index) => {
          const soruMetniId = `${kimlik}-${soru.id}`;
          const secili = cevaplar[soru.id];
          return (
            <li
              key={soru.id}
              className="rounded-[var(--radius-card)] border border-deep bg-ink/40 p-5 md:p-6"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
                <div className="flex gap-4">
                  <span className="font-heading text-14 text-fg-subtle pt-1" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p id={soruMetniId} className="text-fg text-16 md:text-18 leading-relaxed">
                      {soru.soru}
                    </p>
                    {soru.ipucu && (
                      <p id={`${soruMetniId}-ipucu`} className="mt-1 text-14 text-fg-subtle">
                        {soru.ipucu}
                      </p>
                    )}
                  </div>
                </div>

                <div
                  role="radiogroup"
                  aria-labelledby={soruMetniId}
                  aria-describedby={soru.ipucu ? `${soruMetniId}-ipucu` : undefined}
                  className="grid shrink-0 grid-cols-3 gap-2 sm:flex sm:pl-8 lg:pl-0"
                >
                  {SECENEKLER.map((secenek) => (
                    <label key={secenek.deger} className="relative block">
                      <input
                        type="radio"
                        name={soruMetniId}
                        value={secenek.deger}
                        checked={secili === secenek.deger}
                        onChange={() => sec(soru.id, secenek.deger)}
                        className="peer sr-only"
                      />
                      {/* seçili hal: gök mavisi çerçeve + açık zemin + ✓ (ana butonla
                          karışmasın diye dolu zemin değil); yüksek karşıtlık modunda
                          renkler ezilir, altı çizili yazı seçimi gösterir */}
                      <span className="flex h-11 w-full cursor-pointer select-none items-center justify-center gap-1.5 rounded-[var(--radius-button)] border border-line-strong px-1.5 text-14 font-medium text-fg-muted transition-colors duration-150 hover:border-fg hover:text-fg sm:min-w-[5.5rem] sm:px-4 sm:text-15 peer-checked:border-accent peer-checked:bg-accent/10 peer-checked:text-accent peer-checked:hover:border-accent peer-checked:hover:text-accent forced-colors:peer-checked:underline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                        {secili === secenek.deger && (
                          <svg
                            className="hidden h-4 w-4 shrink-0 sm:block"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                            aria-hidden="true"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                          </svg>
                        )}
                        {secenek.etiket}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-5 text-14 text-fg-subtle" aria-live="polite">
        {bitti
          ? `${cumleBasi(sayiYazi(SORULAR.length))} soru cevaplandı: puanınız ${puan}/100.`
          : `${cevaplanan}/${SORULAR.length} soru cevaplandı`}
      </p>

      {bitti && (
        <section
          ref={sonucRef}
          aria-labelledby={`${kimlik}-sonuc`}
          className="mt-6 rounded-[var(--radius-card)] border border-deep bg-elevated p-6 md:p-10"
        >
          <p className="text-13 font-medium tracking-[0.3em] uppercase text-accent">Sonucunuz</p>
          <p className="mt-4 flex items-baseline gap-2">
            <span className="font-heading text-72 font-semibold leading-none text-fg">{puan}</span>
            <span className="text-22 text-fg-muted">/100</span>
          </p>
          <div className="mt-6 h-1.5 w-full overflow-hidden rounded-[2px] bg-deep" aria-hidden="true">
            {/* soldan dolan çubuk (globals.css puan-dolum, yalnızca transform);
                cevap değişince genişlik yumuşakça kayar */}
            <div
              className="h-full origin-left rounded-[2px] bg-accent transition-[width] duration-500 ease-out animate-[puan-dolum_900ms_cubic-bezier(0.16,1,0.3,1)_both]"
              style={{ width: `${puan}%` }}
            />
          </div>

          <h3 id={`${kimlik}-sonuc`} className="mt-8 text-fg">
            {bant.baslik}
          </h3>
          <p className="mt-3 max-w-2xl text-16 leading-relaxed text-fg-muted">{bant.metin}</p>

          {/* İlk adım: en önemli eksik (sorular önem sırasında) ve sözümüz */}
          {eksikler.length > 0 && (
            <div className="mt-8 max-w-2xl border-l-2 border-primary pl-5">
              <p className="text-13 font-medium tracking-[0.2em] uppercase text-fg-subtle">İlk adımınız</p>
              <p className="mt-2 text-18 font-medium text-fg">{eksikler[0].cozum.etiket}</p>
              <p className="mt-1 text-16 leading-relaxed text-fg-muted">{eksikler[0].ilkAdim}</p>
            </div>
          )}

          {eksikler.length > 0 && (
            <div className="mt-8">
              <h4 className="text-13 font-medium tracking-[0.2em] uppercase text-fg-subtle">
                Eksik çıkanlar ve çözümü
              </h4>
              <ul className="mt-4 divide-y divide-deep border-y border-deep">
                {eksikler.map((soru) => (
                  <li
                    key={soru.id}
                    className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                  >
                    <span className="text-16 leading-relaxed text-fg">{soru.eksik}</span>
                    <CozumBaglantisi href={soru.cozum.href} etiket={soru.cozum.etiket} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContact()}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-button)] border border-line-strong bg-transparent px-6 text-15 font-medium text-fg transition-[color,border-color,transform] duration-150 ease-out hover:border-fg active:scale-[0.97] motion-reduce:active:scale-100"
              >
                <svg className="w-4 h-4 text-primary" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                </svg>
                Sonucu WhatsApp&apos;tan gönderin
              </a>
            )}
            <Button href="/iletisim" variant="ghost">
              Ücretsiz görüşme al <Arrow />
            </Button>
            <Button variant="ghost" onClick={sifirla}>
              Testi baştan al
            </Button>
          </div>

          <p className="mt-6 max-w-2xl text-13 leading-relaxed text-fg-subtle">
            Bu test bir ön kontrol, kesin teşhis değil. Kesin tablo için ücretsiz keşif görüşmesinde
            hesabınıza birlikte bakalım.
          </p>
        </section>
      )}

      <p className="mt-6 max-w-3xl text-13 leading-relaxed text-fg-subtle">
        Cevaplarınız bize gönderilmez; puan yalnızca tarayıcınızda hesaplanır. Puanınızı menüde
        gösterebilmek için biten test yalnızca bu tarayıcıda saklanır; &ldquo;Testi baştan al&rdquo;
        siler. Sonucu WhatsApp&apos;tan gönderirseniz yalnızca puanınız ve eksik başlıkları bize
        ulaşır. Çerezlere izin verdiyseniz Meta&apos;ya yalnızca testi bitirdiğiniz bilgisi gider,
        cevaplarınız gitmez.
      </p>
    </div>
  );
}

/**
 * Sayfa içi çapaya düz bağlantı. Başka sayfaya giden bağlantı yeni sekmede
 * açılır: biten test tarayıcıda saklanır ama depolaması kapalı tarayıcılarda
 * (bazı gizli sekmeler) aynı sekmede gidilirse geri dönünce test boş gelirdi.
 */
function CozumBaglantisi({ href, etiket }: { href: string; etiket: string }) {
  const sinif =
    "group inline-flex shrink-0 items-center gap-2 text-15 font-medium text-primary transition-colors duration-150 hover:text-fg";
  if (href.startsWith("#")) {
    return (
      <a href={href} className={sinif}>
        {etiket} <Arrow />
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener" className={sinif}>
      {etiket} <span className="text-13 font-normal text-fg-subtle">(yeni sekmede)</span>
    </a>
  );
}
