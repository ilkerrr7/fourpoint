"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Arrow, Button } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";
import { SOZ, YAZILI_DONUS_SOZU, cumleBasi, sayiYazi } from "@/lib/sozler";
import {
  BUYUME_TEST,
  SECENEKLER,
  TEMEL_TEST,
  eksikleriBul,
  puanHesapla,
  sonucBandi,
  testOzeti,
  whatsappMesaji,
  type Cevap,
  type SonucBandi,
  type TestSorusu,
  type TestTanimi,
} from "@/lib/saglik-testi";
import {
  BUYUME_KAYDI,
  TEMEL_KAYDI,
  kaydiSil,
  kaydiYaz,
  tumKayitlariSil,
  useBuyumeKaydi,
  useTestKaydi,
  type TestKaydi,
} from "@/lib/test-kaydi";
import { TEST_SURESI } from "@/lib/test-sabitleri";
import { trackContact, trackCustomEvent } from "@/lib/meta-pixel-events";
import { KatPlani } from "./KatPlani";
import { TestOyunu } from "./TestOyunu";
import "./hizmet-adasi.css";

type Cevaplar = Partial<Record<string, Cevap>>;

/** Sonuç bölümünü çizen fonksiyona verilenler */
interface SonucBilgisi {
  puan: number;
  bant: SonucBandi;
  eksikler: TestSorusu[];
  sifirla: () => void;
  baslikId: string;
}

/**
 * Reklam Sağlık Testi: beş soru, Evet / Bilmiyorum / Hayır.
 *
 * Sorular sunucu HTML'inde hazır gelir (yerel radyo düğmeleri, klavyeyle
 * ok tuşlarıyla gezilir); puan ve eksik listesi tarayıcıda hesaplanır, bize
 * gönderilmez. Son cevapla sonuç açılır: puan, bant, ilk adım (en önemli
 * eksik ve onu ne zaman kapattığımız), eksikler ve her eksiği kapatan
 * hizmete bağlantı. Sonuç, hazır bir mesajla WhatsApp'tan gönderilebilir.
 *
 * 100 alana "ikinci kat" açılır (IkinciKat): temeli sağlam bir hesabın
 * nereden büyüyebileceğine bakan beş soru daha. İkinci katta da 100 alana
 * dürüst cevap verilir: şu an bir ajans gerekmeyebilir. Kat planı çizimi
 * (KatPlani) iki katın durumunu gösterir.
 *
 * Güçlü cihazda test "dükkânınızda ne eksik?" aramasına döner (TestOyunu):
 * her soru dükkânın bir yeridir ve önce sade hâliyle sorulur. Sonda bulunan
 * eksikler listelenir; birine basınca nasıl kapandığı yazar ve sahnede yerine
 * konur (puanı değiştirmez). Radyo düğmeleri aynıdır; sahne açılamazsa beş
 * soru alt alta listelenir.
 *
 * Biten testler bu tarayıcıda saklanır (lib/test-kaydi.ts): üst menü puanı
 * gösterir, ziyaretçi geri gelince sonucu burada bulur. "Testi baştan al"
 * ve menüdeki "Puanı sil" kaydı siler; temel 100'ün altına düşerse ikinci
 * katın kaydı da gider.
 *
 * Piksel (yalnızca çerez onayı varsa yüklü): temel test bitince
 * "ReklamSaglikTesti", ikinci kat bitince "BuyumeTesti" özel olayı, WhatsApp'a
 * tıklanınca "Contact". Cevaplar ve puan gönderilmez.
 */
export function SaglikTesti() {
  const temel = useTestKaydi();
  const buyume = useBuyumeKaydi();

  // Temel 100'ün altına düşerse ikinci katın kaydı da gider: temel olmadan kat olmaz.
  const temeliKaydet = (kayit: TestKaydi) => {
    kaydiYaz(TEMEL_KAYDI, kayit);
    if (kayit.puan < 100) kaydiSil(BUYUME_KAYDI);
  };

  return (
    <div className="mt-10 md:mt-12">
      <TestAkisi
        tanim={TEMEL_TEST}
        kayit={temel}
        kaydet={temeliKaydet}
        sil={tumKayitlariSil}
        pikselOlayi="ReklamSaglikTesti"
        puanAdi="puanınız"
        sonuc={(bilgi) => <TemelSonuc {...bilgi} buyumePuani={buyume?.puan ?? null} />}
        sonucSonrasi={(bilgi) => bilgi.puan === 100 && <IkinciKat buyume={buyume} />}
      />

      <p className="mt-6 max-w-3xl text-13 leading-relaxed text-fg-subtle">
        Cevaplarınız bize gönderilmez; puan yalnızca tarayıcınızda hesaplanır. Puanınızı menüde
        gösterebilmek için biten testler yalnızca bu tarayıcıda saklanır; &ldquo;Testi baştan
        al&rdquo; siler. Sonucu WhatsApp&apos;tan gönderirseniz yalnızca puanınız ve eksik başlıkları
        bize ulaşır. Çerezlere izin verdiyseniz Meta&apos;ya yalnızca testi bitirdiğiniz bilgisi gider,
        cevaplarınız gitmez.
      </p>
    </div>
  );
}

/**
 * Bir testin akışı: sorular, ilerleme, sonuç bölümü. Temel test de ikinci kat
 * da bununla çizilir; sonuç bölümünün içi `sonuc` ile verilir.
 */
function TestAkisi({
  tanim,
  kayit,
  kaydet,
  sil,
  pikselOlayi,
  puanAdi,
  sonuc,
  sonucSonrasi,
}: {
  tanim: TestTanimi;
  kayit: TestKaydi | null;
  kaydet: (kayit: TestKaydi) => void;
  sil: () => void;
  pikselOlayi: string;
  /** Canlı bildirimdeki ad: "puanınız", "büyüme puanınız" */
  puanAdi: string;
  sonuc: (bilgi: SonucBilgisi) => ReactNode;
  sonucSonrasi?: (bilgi: SonucBilgisi) => ReactNode;
}) {
  const kimlik = useId();
  // Bu açılışta verilen cevaplar; null iken tarayıcıdaki kayıt gösterilir.
  const [taslak, setTaslak] = useState<Cevaplar | null>(null);
  const [oncekiKayit, setOncekiKayit] = useState(kayit);
  const sonucRef = useRef<HTMLElement>(null);
  const listeRef = useRef<HTMLOListElement>(null);
  const yeniBitti = useRef(false);
  // Oyun: sahne hazır mı, elle açılan soru (null = sıradaki cevapsız, hepsi bittiyse sonuç)
  const [oyun, setOyun] = useState(false);
  const [adim, setAdim] = useState<number | null>(null);
  // Sonuçta çözümüne bakılan eksikler ve en son bakılan
  const [kapanan, setKapanan] = useState<string[]>([]);
  const isaretci = useRef(false);
  // Cevaptan sonra sıradaki soruya kendiliğinden geçişe kalan süre (ms); 0 = geçiş beklenmiyor
  const [bekleme, setBekleme] = useState(0);
  const gecis = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(gecis.current), []);

  const tamamMi = (cevaplar: Cevaplar) => tanim.sorular.every((soru) => cevaplar[soru.id]);

  // Kayıt başka yerden silinirse (menüdeki "Puanı sil", başka bir sekme)
  // biten test de boşalır. Render sırasında karşılaştırma: effect içinde setState yok.
  if (kayit !== oncekiKayit) {
    setOncekiKayit(kayit);
    if (kayit === null && taslak && tamamMi(taslak)) setTaslak(null);
  }

  // Sorular değişmişse eski kayıt yarım kalır; o zaman yok sayılır.
  const kayitliCevaplar = kayit && tamamMi(kayit.cevaplar) ? kayit.cevaplar : null;
  const cevaplar: Cevaplar = taslak ?? kayitliCevaplar ?? {};

  const soruSayisi = tanim.sorular.length;
  const cevaplanan = tanim.sorular.filter((soru) => cevaplar[soru.id]).length;
  const bitti = cevaplanan === soruSayisi;
  const puan = puanHesapla(cevaplar, tanim);
  const siradaki = tanim.sorular.findIndex((soru) => !cevaplar[soru.id]);
  const aktif = adim ?? (bitti ? soruSayisi : siradaki);
  const eksikler = eksikleriBul(cevaplar, tanim);
  const aktifCevap = cevaplar[tanim.sorular[aktif]?.id];

  const adimaGit = (yeni: number | null) => {
    clearTimeout(gecis.current);
    setBekleme(0);
    setKapanan([]);
    setAdim(yeni);
  };
  const eksigeBak = (id: string) => setKapanan((l) => [...l.filter((x) => x !== id), id]);
  // Klavyeyle ilerleyince odak yeni soruya (ya da sonuç düğmesine) geçer.
  const sonrakiSoru = () => {
    adimaGit(null);
    requestAnimationFrame(() => {
      const yan = listeRef.current?.parentElement;
      yan?.querySelector<HTMLElement>("li:not([hidden]) input, [data-bitis] button")?.focus({ preventScroll: true });
    });
  };

  // Sisin dağılışı görülsün, eksik okunsun, sonra sıradaki soru kendi gelsin. Klavyede ok tuşu
  // seçenekler arasında gezerken de seçer: süre uzundur ve her tuşta baştan başlar.
  const ilerlet = (cevap: Cevap) => {
    const sure = isaretci.current ? (cevap === "evet" ? 1100 : 2200) : 3000;
    clearTimeout(gecis.current);
    setBekleme(sure);
    gecis.current = setTimeout(isaretci.current ? () => adimaGit(null) : sonrakiSoru, sure);
  };

  const sec = (soruId: string, cevap: Cevap) => {
    const sonraki: Cevaplar = { ...cevaplar, [soruId]: cevap };
    const tamam = tamamMi(sonraki);
    if (!bitti && tamam) {
      yeniBitti.current = true;
      trackCustomEvent(pikselOlayi);
    }
    setTaslak(sonraki);
    if (oyun) {
      adimaGit(tanim.sorular.findIndex((soru) => soru.id === soruId));
      ilerlet(cevap);
    } else if (!tamam) {
      // Düz listede sıradaki cevapsız soru ekranın ortasına gelir (son cevapta sonuç gelir)
      clearTimeout(gecis.current);
      const yer = tanim.sorular.findIndex((soru) => !sonraki[soru.id]);
      gecis.current = setTimeout(() => listeRef.current?.children[yer]?.scrollIntoView({ block: "center" }), isaretci.current ? 400 : 1600);
    }
    // biten test (ve sonradan değişen her cevap) menünün göstereceği kayda yazılır
    if (tamam) kaydet(testOzeti(sonraki as Record<string, Cevap>, tanim));
  };

  // Sıfırlayınca sonuç bölümü (ve odaktaki "baştan al") kalkar; odak
  // kaybolmasın diye ilk sorunun ilk seçeneğine taşınır. Kayıt da silinir.
  const sifirla = () => {
    yeniBitti.current = false;
    setTaslak({});
    adimaGit(null);
    sil();
    requestAnimationFrame(() => {
      listeRef.current?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: oyun });
      if (oyun) listeRef.current?.closest(".test-oyun")?.scrollIntoView({ block: "center" });
    });
  };

  // Son cevapla açılan sonuç, telefonda ekranın altında kalmasın: görünür
  // alana getirilir (kaydırma yumuşaklığı CSS'ten; hareketi azaltta anında).
  // Kayıttan geri açılan sonuç kaydırılmaz.
  useEffect(() => {
    if (bitti && yeniBitti.current) {
      yeniBitti.current = false;
      // Oyunda önce bulunan eksikler görünür; sonuca "Ayrıntılı sonuç" götürür.
      if (!oyun) sonucRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [bitti, oyun]);

  const bilgi: SonucBilgisi = {
    puan,
    bant: sonucBandi(puan, tanim),
    eksikler,
    sifirla,
    baslikId: `${kimlik}-sonuc`,
  };

  return (
    <>
      <div className="test-oyun" data-oyun={oyun || undefined}>
        <TestOyunu
          kat={tanim.id === "temel" ? 1 : 2}
          cevaplar={tanim.sorular.map((soru) => cevaplar[soru.id])}
          soru={aktif < soruSayisi ? aktif : kapanan.length === eksikler.length ? -1 : tanim.sorular.findIndex((soru) => soru.id === kapanan.at(-1))}
          kapanan={tanim.sorular.map((soru) => kapanan.includes(soru.id))}
          git={(yer) => {
            const soru = tanim.sorular[yer];
            if (aktif < soruSayisi) adimaGit(yer);
            else if (cevaplar[soru.id] !== "evet") eksigeBak(soru.id);
          }}
          hazir={setOyun}
          acik={oyun}
        />
        <div
          className={oyun ? "test-yan" : undefined}
          onPointerDown={() => { isaretci.current = true; }}
          onKeyDown={() => { isaretci.current = false; }}
        >
          {oyun && (
            <div className="test-adimlar">
              {tanim.sorular.map((soru, index) => (
                <button
                  key={soru.id}
                  type="button"
                  aria-label={`${index + 1}. ${soru.yer}`}
                  aria-current={index === aktif ? "step" : undefined}
                  data-cevap={cevaplar[soru.id]}
                  onClick={() => adimaGit(index)}
                />
              ))}
            </div>
          )}
          <ol ref={listeRef} className={oyun ? undefined : "space-y-3"}>
            {tanim.sorular.map((soru, index) => {
              const soruMetniId = `${kimlik}-${soru.id}`;
              const secili = cevaplar[soru.id];
              return (
                <li
                  key={soru.id}
                  hidden={oyun && index !== aktif}
                  className={oyun ? undefined : "rounded-[var(--radius-card)] border border-deep bg-ink/40 p-5 md:p-6"}
                >
                  <div className={oyun ? "flex flex-col gap-5" : "flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10"}>
                    <div className="flex gap-4">
                      <span className="font-heading text-14 text-fg-subtle pt-1" aria-hidden="true" hidden={oyun}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        {oyun && (
                          <>
                            <p className="text-14 font-medium text-accent">{soru.yer}</p>
                            <p className="mb-2 mt-1 font-heading text-22 font-semibold leading-snug text-fg">{soru.sade}</p>
                          </>
                        )}
                        <p
                          id={soruMetniId}
                          className={oyun ? "text-15 leading-relaxed text-fg-muted" : "text-fg text-16 md:text-18 leading-relaxed"}
                        >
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
                      className={oyun ? "test-secenek" : "grid shrink-0 grid-cols-3 gap-2 sm:flex sm:pl-8 lg:pl-0"}
                    >
                      {SECENEKLER.map((secenek) => (
                        <label key={secenek.deger} className="relative block">
                          <input
                            type="radio"
                            name={soruMetniId}
                            value={secenek.deger}
                            checked={secili === secenek.deger}
                            onChange={() => sec(soru.id, secenek.deger)}
                            // dönülen soruda aynı cevaba yeniden basmak da ilerletir
                            onClick={() => oyun && secili === secenek.deger && !bekleme && ilerlet(secenek.deger)}
                            className="peer sr-only"
                          />
                          {/* seçili hal: gök mavisi çerçeve + açık zemin + ✓ (ana butonla
                              karışmasın diye dolu zemin değil); yüksek karşıtlık modunda
                              renkler ezilir, altı çizili yazı seçimi gösterir */}
                          <span className="flex h-11 w-full cursor-pointer select-none items-center justify-center gap-1.5 rounded-[var(--radius-button)] border border-line-strong px-1.5 text-14 font-medium text-fg-muted transition-colors duration-150 hover:border-fg hover:text-fg sm:min-w-[5.5rem] sm:px-4 sm:text-15 peer-checked:border-accent peer-checked:bg-accent/10 peer-checked:text-accent peer-checked:hover:border-accent peer-checked:hover:text-accent forced-colors:peer-checked:underline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                            {oyun && <span className="test-nokta" data-cevap={secenek.deger} aria-hidden="true" />}
                            {!oyun && secili === secenek.deger && (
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
          {oyun && aktif < soruSayisi && (
            <div className="mt-4 flex min-h-11 items-center justify-between gap-4 text-14 text-fg-muted">
              <span aria-live="polite">
                {aktifCevap
                  ? aktifCevap === "evet"
                    ? "Yerinde, burada eksik yok."
                    : tanim.sorular[aktif].eksik
                  : cevaplanan === 0 && tanim.id === "temel"
                    ? "Henüz işiniz yoksa “Hayır” deyin, kurarken neye ihtiyacınız olacağını görürsünüz."
                    : "Eksik olan yerde müşteri geri döner."}
              </span>
              {aktifCevap && (
                <button
                  type="button"
                  onClick={sonrakiSoru}
                  className="test-sonraki inline-flex min-h-11 shrink-0 items-center gap-2 font-medium text-primary hover:text-fg"
                >
                  {bekleme > 0 && <i key={`${aktif}-${aktifCevap}`} aria-hidden="true" style={{ animationDuration: `${bekleme}ms` }} />}
                  {bitti ? "Sonucu gör" : "Sonraki soru"} <Arrow />
                </button>
              )}
            </div>
          )}
          {oyun && aktif === soruSayisi && (
            <div data-bitis="">
              <p className="font-heading text-28 font-semibold leading-tight text-fg">
                {eksikler.length === 0
                  ? "Eksik yok!"
                  : kapanan.length === eksikler.length
                    ? "Dükkân tamam!"
                    : `${cumleBasi(sayiYazi(eksikler.length))} eksik bulduk`}
              </p>
              <p className="mt-1 text-15 text-fg-muted">
                {eksikler.length > 0 && kapanan.length === eksikler.length && "Eksikler kapanınca böyle görünüyor. "}
                Şu anki puanınız <strong className="font-semibold text-fg">{puan}/100</strong>.
                {eksikler.length > 0 && kapanan.length === 0 && " Birine basın, nasıl kapandığını görün."}
              </p>
              {eksikler.length > 0 && (
                <ul className="test-eksikler">
                  {eksikler.map((soru) => {
                    const acik = kapanan.at(-1) === soru.id;
                    return (
                      <li key={soru.id} data-tamam={kapanan.includes(soru.id) || undefined}>
                        <button type="button" aria-expanded={acik} onClick={() => eksigeBak(soru.id)}>
                          <i aria-hidden="true">{kapanan.includes(soru.id) ? "✓" : cevaplar[soru.id] === "hayir" ? "!" : "?"}</i>
                          <span>
                            <strong>{soru.yer}</strong> {soru.konu}
                          </span>
                        </button>
                        {acik && <p>{soru.ilkAdim}</p>}
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button onClick={() => sonucRef.current?.scrollIntoView({ block: "start" })}>Ayrıntılı sonuç</Button>
                <Button variant="ghost" onClick={sifirla}>
                  Baştan bak
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="mt-5 text-14 text-fg-subtle" aria-live="polite">
        {bitti
          ? `${cumleBasi(sayiYazi(soruSayisi))} soru cevaplandı: ${puanAdi} ${puan}/100.`
          : `${cevaplanan}/${soruSayisi} soru cevaplandı`}
      </p>

      {bitti && (
        <section
          ref={sonucRef}
          aria-labelledby={bilgi.baslikId}
          className="mt-6 scroll-mt-24 rounded-[var(--radius-card)] border border-deep bg-elevated p-6 md:p-10"
        >
          {sonuc(bilgi)}
        </section>
      )}

      {bitti && sonucSonrasi?.(bilgi)}
    </>
  );
}

/** Sonucun başı: üst etiket, büyük puan, soldan dolan çubuk */
function PuanBasi({ etiket, puan }: { etiket: string; puan: number }) {
  return (
    <>
      <p className="text-13 font-medium text-accent">{etiket}</p>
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
    </>
  );
}

/** Temel testin sonucu. 100'de eksik listesi yerine kat planı; ikinci kat hemen altında açılır. */
function TemelSonuc({
  puan,
  bant,
  eksikler,
  sifirla,
  baslikId,
  buyumePuani,
}: SonucBilgisi & { buyumePuani: number | null }) {
  const whatsappHref = whatsappAdresi(whatsappMesaji(puan, eksikler, TEMEL_TEST));

  // Kat planındaki boş kat: ikinci katın ilk sorusuna götürür
  const ikinciKataGec = () => {
    const bolum = document.getElementById("buyume-testi");
    bolum?.scrollIntoView({ block: "start" });
    requestAnimationFrame(() => bolum?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true }));
  };

  return (
    <>
      <PuanBasi etiket="Sonucunuz" puan={puan} />

      <h3 id={baslikId} className="mt-8 text-fg">
        {bant.baslik}
      </h3>
      <p className="mt-3 max-w-2xl text-16 leading-relaxed text-fg-muted">{bant.metin}</p>

      {puan === 100 ? (
        <>
          <KatPlani
            temel={100}
            buyume={buyumePuani}
            className="mt-8 max-w-xl"
            ustKatEylemi={buyumePuani === null ? ikinciKataGec : undefined}
          />
          <OnKontrolNotu kisa />
          <SifirlaBaglantisi onClick={sifirla}>Testi baştan al</SifirlaBaglantisi>
        </>
      ) : (
        <>
          {/* İlk adım: en önemli eksik (sorular önem sırasında) ve sözümüz */}
          <IlkAdim etiket="İlk adımınız" soru={eksikler[0]} />
          <EksikListesi baslik="Eksik çıkanlar ve çözümü" eksikler={eksikler} seviye="h4" />

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {whatsappHref && <WhatsappBaglantisi href={whatsappHref}>Sonucu WhatsApp&apos;tan gönderin</WhatsappBaglantisi>}
            <Button href="/iletisim" variant="ghost">
              Ücretsiz görüşme al <Arrow />
            </Button>
            <Button variant="ghost" onClick={sifirla}>
              Testi baştan al
            </Button>
          </div>

          <OnKontrolNotu />
        </>
      )}
    </>
  );
}

/**
 * İkinci kat: temeli 100 olana açılan Büyüme Testi; beş soru temel sonucun
 * hemen altında hazır gelir. Kat planındaki boş kat ve menüdeki bağlantı
 * (/hizmetler#buyume-testi) buraya getirir.
 */
function IkinciKat({ buyume }: { buyume: TestKaydi | null }) {
  const kimlik = useId();
  const bolumRef = useRef<HTMLElement>(null);

  // Menüden çapayla gelindiyse bölüm görünür alana gelir. Sayfa açılırken bu
  // bölüm kayıt okununca çizildiği için HashScroll onu bulamaz; burada bir kez.
  useEffect(() => {
    if (window.location.hash === "#buyume-testi") bolumRef.current?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <section
      ref={bolumRef}
      id="buyume-testi"
      aria-labelledby={`${kimlik}-baslik`}
      className="mt-6 rounded-[var(--radius-card)] border border-accent/40 bg-ink/40 p-4 sm:p-6 md:p-10"
    >
      <p className="text-13 font-medium text-accent">İkinci kat · Büyüme Testi</p>
      <h3 id={`${kimlik}-baslik`} className="mt-4 text-fg">
        Temeli tam hesaplar için beş soru
      </h3>
      <p className="mt-3 max-w-2xl text-16 leading-relaxed text-fg-muted">
        Temel bitmeden kat çıkılmaz; sizinki tamam. Bu beş soru üstüne bakar: mesajlara dönüş hızı,
        sizi tanıyan kitle, arama niyeti, kreatif testi ve reklamın düştüğü sayfa. Aynı düzen,
        yaklaşık {TEST_SURESI}.
      </p>

      <div className="mt-8">
        <TestAkisi
          tanim={BUYUME_TEST}
          kayit={buyume}
          kaydet={(kayit) => kaydiYaz(BUYUME_KAYDI, kayit)}
          sil={() => kaydiSil(BUYUME_KAYDI)}
          pikselOlayi="BuyumeTesti"
          puanAdi="büyüme puanınız"
          sonuc={(bilgi) => <BuyumeSonuc {...bilgi} />}
        />
      </div>
    </section>
  );
}

/** İkinci katın sonucu. 100'de dürüst cevap: şu an bir ajans gerekmeyebilir. */
function BuyumeSonuc({ puan, bant, eksikler, sifirla, baslikId }: SonucBilgisi) {
  const whatsappHref = whatsappAdresi(whatsappMesaji(puan, eksikler, BUYUME_TEST));

  if (puan === 100) {
    // Önce hüküm, sonra kanıt (kat planı), sonra tek bir davet. Koşullu dil:
    // on öz-beyandan üçüncü bir kişi hakkında kesin hüküm verilmez.
    return (
      <>
        <p className="text-13 font-medium text-accent">Büyüme · 100/100</p>
        <h4 id={baslikId} className="mt-4 text-22 text-fg">
          Şu an size bir ajans gerekmeyebilir.
        </h4>
        <p className="mt-3 max-w-2xl text-16 leading-relaxed text-fg-muted">
          İki testin bütün sorularına &ldquo;evet&rdquo; dediniz. Cevaplarınız doğruysa, bizim
          kuracağımız her şey hesabınızda zaten var. Çalışan düzeni bozmayın.
        </p>

        <KatPlani temel={100} buyume={100} className="mt-8 max-w-xl" />

        <p className="mt-8 max-w-2xl text-16 leading-relaxed text-fg-muted">
          İkinci bir görüş isterseniz hesabınıza{" "}
          <span className="whitespace-nowrap">{SOZ.kesifGorusmesi}da</span> birlikte bakalım.{" "}
          {YAZILI_DONUS_SOZU}
        </p>

        <div className="mt-6">
          {whatsappHref ? (
            <WhatsappBaglantisi href={whatsappHref}>İkinci görüş isteyin</WhatsappBaglantisi>
          ) : (
            <Button href="/iletisim" variant="secondary">
              İkinci görüş isteyin
            </Button>
          )}
        </div>

        <OnKontrolNotu kisa />
        <SifirlaBaglantisi onClick={sifirla}>Büyüme testini baştan al</SifirlaBaglantisi>
      </>
    );
  }

  return (
    <>
      <PuanBasi etiket="Büyüme sonucunuz" puan={puan} />
      <KatPlani temel={100} buyume={puan} className="mt-8 max-w-xl" />

      <h4 id={baslikId} className="mt-8 text-18 text-fg">
        {bant.baslik}
      </h4>
      <p className="mt-3 max-w-2xl text-16 leading-relaxed text-fg-muted">{bant.metin}</p>

      <IlkAdim etiket="İlk kaldıracınız" soru={eksikler[0]} />
      <EksikListesi baslik="Boşta kalan kaldıraçlar" eksikler={eksikler} seviye="h5" />

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {whatsappHref && <WhatsappBaglantisi href={whatsappHref}>Sonucu WhatsApp&apos;tan gönderin</WhatsappBaglantisi>}
        <Button href="/iletisim" variant="ghost">
          Ücretsiz görüşme al <Arrow />
        </Button>
        <Button variant="ghost" onClick={sifirla}>
          Büyüme testini baştan al
        </Button>
      </div>

      <OnKontrolNotu />
    </>
  );
}

function IlkAdim({ etiket, soru }: { etiket: string; soru: TestSorusu | undefined }) {
  if (!soru) return null;
  return (
    <div className="mt-8 max-w-2xl border-l-2 border-primary pl-5">
      <p className="text-13 font-medium text-fg-subtle">{etiket}</p>
      <p className="mt-2 text-18 font-medium text-fg">{soru.cozum.etiket}</p>
      <p className="mt-1 text-16 leading-relaxed text-fg-muted">{soru.ilkAdim}</p>
    </div>
  );
}

/** Eksiklerin listesi; başlık düzeyi testin yerine göre (temel h4, ikinci kat h5) */
function EksikListesi({
  baslik,
  eksikler,
  seviye,
}: {
  baslik: string;
  eksikler: TestSorusu[];
  seviye: "h4" | "h5";
}) {
  if (eksikler.length === 0) return null;
  const Baslik = seviye;
  return (
    <div className="mt-8">
      <Baslik className="text-13 font-medium text-fg-subtle">{baslik}</Baslik>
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
  );
}

/** 100 ekranlarında kısa hâli: satış cümlesi eklemeden sınırı söyler */
function OnKontrolNotu({ kisa = false }: { kisa?: boolean }) {
  return (
    <p className="mt-6 max-w-2xl text-13 leading-relaxed text-fg-subtle">
      Bu test bir ön kontrol, kesin teşhis değil.
      {!kisa && " Kesin tablo için ücretsiz keşif görüşmesinde hesabınıza birlikte bakalım."}
    </p>
  );
}

/** 100 ekranlarında "baştan al": sonraki adımla yarışmasın diye en altta, metin bağlantısı gibi */
function SifirlaBaglantisi({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-2 inline-flex min-h-11 items-center text-14 text-fg-subtle underline underline-offset-4 transition-colors duration-150 hover:text-fg"
    >
      {children}
    </button>
  );
}

function whatsappAdresi(mesaj: string): string {
  return siteConfig.contact.whatsapp ? `${siteConfig.contact.whatsapp}?text=${encodeURIComponent(mesaj)}` : "";
}

function WhatsappBaglantisi({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackContact()}
      className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-button)] border border-line-strong bg-transparent px-6 text-15 font-medium text-fg transition-[color,border-color,transform] duration-150 ease-out hover:border-fg active:scale-[0.97] motion-reduce:active:scale-100"
    >
      <svg className="w-4 h-4 text-primary" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
      </svg>
      {children}
    </a>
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
