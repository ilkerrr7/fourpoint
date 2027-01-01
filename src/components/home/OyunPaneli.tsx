"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import ContactForm from "@/components/forms/ContactForm";
import { HizmetAdasi } from "@/components/hizmetler/HizmetAdasi";
import { ARGE_PROJELERI } from "@/lib/ar-ge";
import { DESTEK_GRUBU, HIZMET_SAYISI, REKLAM_GRUPLARI, type Hizmet } from "@/lib/hizmetler";
import { formatPhone, officeAddressLine, officeMapsUrl, siteConfig } from "@/lib/site-config";
import { SOZ } from "@/lib/sozler";
import { ADIMLAR } from "@/lib/surec";

/** Ofisteki duraklar: hizmetin kendi id'si ya da sitenin bir sayfası */
export type Sayfa = "siz" | "hizmetler" | "surec" | "arge" | "hakkimizda" | "iletisim";
export type PanelAdi = Sayfa | (string & {});

const GRUPLAR = [...REKLAM_GRUPLARI, DESTEK_GRUBU];
const SIRA = ["Birinci nokta", "İkinci nokta", "Üçüncü nokta"];

type Kol = {
  /** Karakterin başına gittiği hizmetler ve açtığı sayfalar */
  toplanan: PanelAdi[];
  kapat: () => void;
  yuru: (ad: PanelAdi) => void;
  gec: (ad: PanelAdi) => void;
};

/** Oyunda bir durağa varınca açılan sayfa. Metinler sitenin kendi kaynaklarından gelir. */
export function OyunPaneli({ ad, toplanan, kapat, yuru, gec }: Kol & { ad: PanelAdi }) {
  const kutu = useRef<HTMLDivElement>(null);
  const [secilen, setHizmet] = useState<Hizmet | null>(null);
  const baslik = `oyun-${ad}`;

  useEffect(() => {
    kutu.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    kutu.current?.scrollTo({ top: 0 });
  }, [secilen]);

  const acildi = toplanan.includes("siz");
  const no = GRUPLAR.findIndex((g) => g.hizmetler.some((h) => h.id === ad));
  const hizmet = secilen ?? GRUPLAR[no]?.hizmetler.find((h) => h.id === ad);
  const siradaki = GRUPLAR.find((g) => !g.hizmetler.some((h) => toplanan.includes(h.id)));

  return (
    <div ref={kutu} className="oyun-panel" role="dialog" aria-labelledby={baslik} tabIndex={-1}>
      {hizmet ? (
        <HizmetDetayi hizmet={hizmet} id={baslik} ust={secilen ? undefined : SIRA[no] + ": " + GRUPLAR[no].menuBaslik} don={secilen ? () => setHizmet(null) : undefined} />
      ) : ad === "hizmetler" ? (
        <>
          <p className="oyun-ust">Hizmetler</p>
          <h2 id={baslik}>{HIZMET_SAYISI} hizmet, tek ekip</h2>
          {GRUPLAR.map((g) => (
            <section key={g.id}>
              <h3 className="oyun-ara">{g.menuBaslik}</h3>
              <Kartlar hizmetler={g.hizmetler} sec={setHizmet} />
            </section>
          ))}
        </>
      ) : ad === "siz" ? (
        <Siz id={baslik} />
      ) : ad === "surec" ? (
        <>
          <p className="oyun-ust">Nasıl çalışıyoruz</p>
          <h2 id={baslik}>İlk görüşmeden aylık rapora</h2>
          <ol className="oyun-adimlar">
            {ADIMLAR.map((a) => (
              <li key={a.baslik}>
                <span>{a.zaman}</span>
                <h3>{a.baslik}</h3>
                <p>{a.metin}</p>
              </li>
            ))}
          </ol>
        </>
      ) : ad === "arge" ? (
        <>
          <p className="oyun-ust">AR-GE</p>
          <h2 id={baslik}>Sistemi biz yazıyoruz</h2>
          <p className="oyun-metin">Reklamlarınızı yöneten altyapıyı kendi yazılım ekibimizle geliştiriyoruz.</p>
          <ul className="oyun-liste">
            {ARGE_PROJELERI.map((p) => (
              <li key={p.title}>
                <h3>
                  {p.title} <em>{p.status}</em>
                </h3>
                <p>{p.desc}</p>
              </li>
            ))}
          </ul>
        </>
      ) : ad === "hakkimizda" ? (
        <>
          <p className="oyun-ust">Hakkımızda</p>
          <h2 id={baslik}>Dijital ajans, aynı zamanda teknoloji şirketi</h2>
          <p className="oyun-metin">
            Ajans tarafında Instagram, Facebook ve Google reklamlarını yönetiyor, içerik ve Reels üretiyor, sosyal medya hesaplarını
            yürütüyoruz. Teknoloji tarafında web sitesi kuruyor, mesajlara cevap veren yapay zekâ asistanını devreye alıyoruz.
          </p>
          <p className="oyun-metin">
            Ofisimiz Bomontiada&apos;daki Plaza Cubes&apos;ta. İstanbul&apos;daki işletmelerle yüz yüze, diğer şehirlerdekilerle uzaktan
            çalışıyoruz.
          </p>
          <ul className="oyun-liste">
            <li>
              <h3>Şeffaflık</h3>
              <p>Gizli kalem, sürpriz fatura, anlaşılmayan rapor olmaz.</p>
            </li>
            <li>
              <h3>Dürüstlük</h3>
              <p>Yapamayacağımız şeyi vaat etmeyiz. Durum ne olursa olsun gerçeği söyleriz.</p>
            </li>
            <li>
              <h3>Veri</h3>
              <p>Kararlarımızı hislere değil, ölçülen sonuca dayandırırız.</p>
            </li>
          </ul>
        </>
      ) : (
        <>
          <p className="oyun-ust">İletişim</p>
          <h2 id={baslik}>İşletmenizi anlatın</h2>
          <p className="oyun-metin">
            Görüşme ücretsizdir ve {SOZ.kesifGorusmesi} sürer. Ofiste, işletmenizde ya da görüntülü yaparız.
          </p>
          <div className="oyun-iletisim">
            <a href={siteConfig.contact.whatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp&apos;tan yazın
            </a>
            <a href={`tel:${siteConfig.contact.phone}`}>{formatPhone(siteConfig.contact.phone)}</a>
            <a href={officeMapsUrl} target="_blank" rel="noopener noreferrer">
              Haritada açın
            </a>
          </div>
          <ContactForm />
          <p className="oyun-not">{officeAddressLine}</p>
        </>
      )}

      <div className="oyun-alt">
        {!acildi && no >= 0 && (
          <Button variant="primary" size="md" onClick={() => yuru(siradaki ? siradaki.hizmetler[0].id : "siz")}>
            {siradaki ? `Sıradaki: ${siradaki.menuBaslik}` : "Dördüncü noktaya yürü"}
          </Button>
        )}
        {ad === "siz" && (
          <>
            <Button variant="primary" size="md" onClick={() => gec("iletisim")}>
              İşletmemi anlatayım
            </Button>
            <Button variant="secondary" size="md" onClick={() => gec("hizmetler")}>
              Hizmetleri gezeyim
            </Button>
          </>
        )}
        {acildi && ad !== "iletisim" && ad !== "siz" && (
          <Button variant="primary" size="md" onClick={() => gec("iletisim")}>
            İletişime geç
          </Button>
        )}
        {ad !== "siz" && (
          <Button variant="secondary" size="md" onClick={kapat}>
            Ofise dön
          </Button>
        )}
      </div>
    </div>
  );
}

function Kartlar({ hizmetler, sec }: { hizmetler: Hizmet[]; sec: (h: Hizmet) => void }) {
  return (
    <ul className="oyun-kartlar">
      {hizmetler.map((h) => (
        <li key={h.id} className="hizmet-kart" data-kart="">
          <button type="button" onClick={() => sec(h)}>
            <HizmetAdasi oyunda id={h.id} sizes="220px" className="rounded-[18px]" />
            <strong>{h.kisaAd ?? h.title}</strong>
            <span>{h.kanca}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function HizmetDetayi({ hizmet: h, id, ust, don }: { hizmet: Hizmet; id: string; ust?: string; don?: () => void }) {
  return (
    <>
      {ust && <p className="oyun-ust">{ust}</p>}
      {don && (
        <button type="button" className="oyun-don" onClick={don}>
          Tüm kartlar
        </button>
      )}
      <div className="hizmet-kart" data-kart="">
        <HizmetAdasi oyunda id={h.id} sizes="480px" className="oyun-buyuk rounded-[24px]" />
      </div>
      <h2 id={id}>{h.title}</h2>
      <p className="oyun-metin">{h.eksik}</p>
      <h3 className="oyun-ara">Ne yapıyoruz?</h3>
      <ul className="oyun-madde">
        {h.yapiyoruz.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
      <h3 className="oyun-ara">Elinize ne geçiyor?</h3>
      <ul className="oyun-madde">
        {h.teslimler.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
      {h.sure && (
        <p className="oyun-sure">
          <strong>{h.sureEtiketi ?? "Süre"}</strong> {h.sure}
        </p>
      )}
      {h.not && (
        <p className="oyun-sure">
          <strong>{h.not.baslik}</strong> {h.not.metin}
        </p>
      )}
      <Link href={`/hizmetler#${h.id}`} className="oyun-bag">
        Sayfasında açın
      </Link>
    </>
  );
}

/** "Dördüncü nokta sizsiniz": markanın fikri ve işin nasıl bölüşüldüğü. */
function Siz({ id }: { id: string }) {
  return (
    <>
      <p className="oyun-ust">Dördüncü nokta</p>
      <h2 id={id}>Dördüncü nokta sizsiniz.</h2>
      <p className="oyun-metin">
        Ofiste gezdiğiniz üç bölüm bizim işimiz, dördüncü nokta işletmeniz. Adımız da buradan okunur: Four Point, dört noktayı aynı masada
        buluşturan ekiptir. Siz gelince şekil tamamlanır.
      </p>
      <ol className="oyun-dort">
        <li>
          <strong>Instagram ve Facebook</strong>
          <span>Sizi henüz tanımayan kişiye ulaşırız.</span>
        </li>
        <li>
          <strong>Google</strong>
          <span>Sizi o an arayanın karşısına çıkarırız.</span>
        </li>
        <li>
          <strong>İçerik, site ve otomasyon</strong>
          <span>Gelen kişinin göreceği videoyu, sayfayı ve mesajına gelecek cevabı hazırlarız.</span>
        </li>
        <li>
          <strong>Siz</strong>
          <span>İşinizi en iyi siz bilirsiniz. Neyin yayına gireceğine ve ne kadar harcanacağına siz karar verirsiniz.</span>
        </li>
      </ol>
      <h3 className="oyun-ara">Masaya ne koyuyoruz?</h3>
      <ul className="oyun-madde">
        <li>Reklam hesabı sizin adınıza kalır, şifrenizi istemeyiz.</li>
        <li>Onayınız olmadan tek kuruş harcanmaz.</li>
        <li>Ne harcandığını ve ne geldiğini {SOZ.haftalikOzet} yazarız.</li>
        <li>Görüşmeden sonra {SOZ.yaziliDonus} içinde yazılı teklif alırsınız.</li>
      </ul>
    </>
  );
}
