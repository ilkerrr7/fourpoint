import { SOZ } from "@/lib/sozler";
import type { TestKaydi } from "@/lib/test-kaydi";
import { BUYUME_SURUMU, TEST_SURUMU } from "@/lib/test-sabitleri";

/**
 * Reklam Sağlık Testi: beş soru, puan, eksik listesi ve ilk adım. Temeli
 * tam (100) olana "ikinci kat" açılır: Büyüme Testi, aynı düzende beş soru
 * daha (BUYUME_TEST). Temel test eksik arar; büyüme testi, temeli sağlam bir
 * hesabın nereden büyüyebileceğine bakar.
 *
 * Test tamamen tarayıcıda hesaplanır; cevaplar bize gönderilmez. Biten test
 * yalnızca bu tarayıcıda saklanır (lib/test-kaydi.ts): üst menü puanı oradan
 * gösterir. "Evet" dışındaki her cevap (Bilmiyorum dahil) bir eksiktir:
 * sayfadaki metin de "birine bile 'bilmiyorum' diyorsanız" diye başlar.
 *
 * `cozum.href` /hizmetler sayfasındaki kart çapalarına bağlanır
 * (lib/hizmetler.ts `id`leri). Bir çapa değişirse burası da değişmeli.
 * Sorular önem sırasındadır: eksikler arasında ilk sıradaki "ilk adım" olur.
 *
 * Sorular, puanlar ya da bantlar değişirse lib/test-sabitleri.ts'deki
 * TEST_SURUMU (büyüme testi için BUYUME_SURUMU) bir artırılır; tarayıcılardaki
 * eski puanlar yok sayılır.
 */

export type Cevap = "evet" | "bilmiyorum" | "hayir";

export interface TestSorusu {
  id: string;
  soru: string;
  /** Oyunda dükkânın neresi (araclar/bomonti-ada/test.ts, aynı sırada) */
  yer: string;
  /** Aynı sorunun herkesin anlayacağı hâli: dükkân benzetmesiyle */
  sade: string;
  /** Sorunun altında küçük açıklama */
  ipucu?: string;
  /** "Evet" denmezse sonuçta görünen eksik */
  eksik: string;
  /** Eksiğin kısa adı: WhatsApp mesajında listelenir */
  konu: string;
  /** Bu eksik ilk adım olursa ne yaparız ve ne zaman (sözler.ts'den) */
  ilkAdim: string;
  /** Eksiği kapatan hizmet ya da bölüm */
  cozum: { etiket: string; href: string };
}

export const SECENEKLER: { deger: Cevap; etiket: string }[] = [
  { deger: "evet", etiket: "Evet" },
  { deger: "bilmiyorum", etiket: "Bilmiyorum" },
  { deger: "hayir", etiket: "Hayır" },
];

/** Soru başına puan; beş soru, en fazla 100. */
export const PUAN: Record<Cevap, number> = { evet: 20, bilmiyorum: 5, hayir: 0 };

/** Önem sırasıyla: ölçüm her şeyin temeli, harita en son. */
export const SORULAR: TestSorusu[] = [
  {
    id: "olcum",
    yer: "Kapıdaki sayaç",
    sade: "Dükkânınıza gireni ve alışveriş yapanı sayan bir sayaç var mı?",
    soru: "Sitenizde Meta Pikseli ve Dönüşüm API'si kurulu mu, doğru olayları gönderiyor mu?",
    ipucu: "Siteniz yoksa: reklamdan gelen mesaj ve formlar ölçülüyor mu?",
    eksik: "Ölçüm altyapınız eksik; Meta reklamı kime göstereceğini öğrenemiyor.",
    konu: "Piksel ve Dönüşüm API'si",
    ilkAdim: `Meta Pikseli ve Dönüşüm API'sini, erişimler bize ulaştıktan sonra ${SOZ.olcumKurulumu} içinde kurar ve test ederiz.`,
    cozum: { etiket: "Ölçüm Altyapısı", href: "#olcum-altyapisi" },
  },
  {
    id: "musteri-sayisi",
    yer: "Skor tabelası",
    sade: "Reklamın kaç müşteri getirdiğini tabelada görebiliyor musunuz?",
    soru: "Son 30 günde reklamdan kaç müşteri geldiğini sayıyla söyleyebiliyor musunuz?",
    eksik: "Reklamın getirdiği müşteriyi sayamıyorsunuz.",
    konu: "sonuç ölçümü",
    ilkAdim: `Gelen her mesajı, formu ve aramayı sayarız: ${SOZ.haftalikOzet} kısa özet, ${SOZ.aylikRapor} içinde aylık rapor.`,
    cozum: { etiket: "Raporlama ve Analiz", href: "#raporlama" },
  },
  {
    id: "hesap-sahipligi",
    yer: "Kasa ve anahtar",
    sade: "Kasanın anahtarı sizde mi?",
    soru: "Reklam hesabınız sizin adınıza mı? Ajansınızla yollarınız ayrılsa hesap ve geçmiş veriler sizde kalır mı?",
    eksik: "Reklam hesabınız ve geçmiş verileriniz güvencede değil.",
    konu: "hesap sahipliği",
    ilkAdim: `Reklam hesabını sizin adınıza açar ya da sizin hesabınıza iş ortağı olarak bağlanırız; ayrılırsanız erişimimizi ${SOZ.erisimKaldirma} kaldırırız.`,
    cozum: { etiket: "Hesap neden sizde kalmalı", href: "/nasil-calisiyoruz#ayrilik" },
  },
  {
    id: "kreatif",
    yer: "Vitrin",
    sade: "Vitrini son bir ayda yenilediniz mi?",
    soru: "Yayındaki reklam görselleriniz son 30 günde yenilendi mi?",
    eksik: "Reklam görselleriniz yorulmuş olabilir.",
    konu: "kreatif yenileme",
    ilkAdim: `Size bir çekim listesi göndeririz; yeni kreatifler görüntüler gelince en geç ${SOZ.kreatifOnay} içinde onayınızda olur.`,
    cozum: { etiket: "İçerik ve Reels Üretimi", href: "#icerik-reels" },
  },
  {
    id: "haritalar",
    yer: "Yol işareti",
    sade: "Yakınınızda sizi arayan biri dükkânı bulabiliyor mu?",
    soru: "Biri Google Haritalar'da “yakınımdaki” diye hizmetinizi arattığında ilk sonuçlarda siz çıkıyor musunuz?",
    eksik: "Haritalarda sizi arayan müşteriyi kaçırıyor olabilirsiniz.",
    konu: "Google Haritalar",
    ilkAdim:
      "Google İşletme Profilinizi eksiksiz doldurur, yorum toplama akışını kurarız; doğrulama süresini Google belirler.",
    cozum: { etiket: "Google Haritalar ve Yerel Görünürlük", href: "#google-haritalar" },
  },
];

export interface SonucBandi {
  min: number;
  baslik: string;
  metin: string;
}

/** Puan bantları, yüksekten düşüğe; ilk eşleşen kullanılır. */
export const SONUC_BANTLARI: SonucBandi[] = [
  {
    min: 100,
    baslik: "Temeliniz sağlam",
    // 100'ün dürüst okuması: bu test temeli ölçer, büyümeyi ölçmez
    metin:
      "Beş temel taşın beşi de yerinde: ölçüm, müşteri sayımı, hesap sahipliği, kreatif yenileme ve harita. Bu test burada biter, çünkü temeli ölçer; büyümeyi ölçmez.",
  },
  {
    min: 80,
    baslik: "Tek bir eksik kaldı",
    metin:
      "Temelin çoğu yerinde; aşağıdaki eksik kapanmadan bütçenin bir kısmı nereye gittiği görünmeden harcanıyor olabilir.",
  },
  {
    min: 45,
    baslik: "Görünmeyen bir kayıp var",
    metin:
      "Bazı temel taşlar eksik. Bütçenizin bir kısmı nereye gittiği görünmeden harcanıyor olabilir.",
  },
  {
    min: 0,
    baslik: "Reklamınız körlemesine çalışıyor olabilir",
    metin:
      "Temel taşların çoğu eksik. Yeni bütçe eklemeden önce ölçümü ve hesap düzenini kurmak gerekiyor.",
  },
];

/** İkinci kat: temeli 100 olana açılan Büyüme Testi. Sorular önem sırasında. */
export const BUYUME_SORULARI: TestSorusu[] = [
  {
    id: "mesaj-hizi",
    yer: "Gece zili",
    sade: "Gece zili çalana hemen cevap veren var mı?",
    soru: "Reklamdan gelen mesajlara mesai dışında da (ör. gece 23.00'te) 5 dakika içinde dönülüyor mu?",
    ipucu: "Fiyat soran kişi cevap alamayınca çoğu zaman başka bir yere yazar.",
    eksik: "Mesai dışında gelen mesajlar cevapsız kalıyor; reklamın getirdiği kişi kapıdan dönebilir.",
    konu: "mesajlara dönüş hızı",
    ilkAdim:
      "Instagram DM ve WhatsApp'a gelen sık soruları (fiyat, adres, saat) anında yanıtlayan, randevu talebini alan asistanı işletmenize göre kurarız; kurulum süresini görüşmede birlikte belirleriz.",
    cozum: { etiket: "Yapay Zekâ Asistanı", href: "#yapay-zeka-asistani" },
  },
  {
    id: "yeniden-hedefleme",
    yer: "Tanıdık yüzler",
    sade: "Daha önce gelenle ilk kez geleni ayırt edebiliyor musunuz?",
    // Ayrı reklam seti dayatmaz: küçük bütçede öğrenmeyi aç bırakabilir (surec.ts, ~50 sonuç/hafta)
    soru: "Sizi daha önce görmüş kişilerden (sitenize girenler, profilinizle etkileşenler, videonuzu izleyenler) gelen sonuçları yeni kitleden ayrı görebiliyor musunuz?",
    eksik: "Sizi tanıyan kitleyle yeni kitle karışık; bütçenin hangisinden müşteri getirdiği görünmüyor.",
    konu: "sizi tanıyan kitle",
    ilkAdim:
      "Sitenizi ziyaret edenleri, profilinizle etkileşime girenleri ve videolarınızı izleyenleri ayrı kitlelere ayırırız; sizi tanıyan kitleden ve yeni kitleden gelen sonuçları ayrı ayrı görürsünüz. Siteniz az ziyaret alıyorsa Instagram etkileşimi ve video izleyenlerle başlarız.",
    cozum: { etiket: "Yeniden Hedefleme", href: "#retargeting" },
  },
  {
    id: "arama",
    yer: "Arayan müşteri",
    sade: "Sizi tam şu an arayan kişinin karşısına çıkıyor musunuz?",
    soru: "Hizmetinizi semt adıyla arayanlara (ör. “Şişli lazer epilasyon”) Google'da arama reklamı gösteriyor musunuz?",
    // Google Ads Yardım (answer/148778): kendi aramanız gösterim biriktirir, istatistikleri etkiler
    ipucu:
      "Kontrol için kendi reklamınızı Google'da aratmayın, gösterim istatistiklerinizi etkiler; Google Ads'teki Reklam Önizleme ve Teşhis Aracı'nı kullanın.",
    eksik: "Sizi şu an arayan kişinin karşısına rakibiniz çıkıyor olabilir.",
    konu: "Google arama reklamı",
    ilkAdim: `Satın alma niyeti taşıyan aramaları (“fiyatı”, “randevu”, “en yakın”) seçer, ilk günden negatif kelime listesini kurarız; ilk plan sözleşmeden sonra en geç ${SOZ.kreatifOnay} içinde onayınızda.`,
    cozum: { etiket: "Google Arama Ağı Reklamları", href: "#google-arama" },
  },
  {
    id: "kreatif-testi",
    yer: "İki afiş yarışı",
    sade: "İki afişten hangisinin daha çok müşteri getirdiğini deniyor musunuz?",
    soru: "Yeni kreatifleri birbirine karşı test edip kazananı beğeniyle değil, mesaj ya da randevu başı maliyetle mi seçiyorsunuz?",
    eksik: "Kreatif seçimi tahminle yapılıyor; kazanan reklam görünmeden bütçe dağılıyor.",
    konu: "kreatif testi",
    ilkAdim:
      "Aynı bütçeyle en az iki kreatifi ve iki metni yarıştırır, kazananı büyütür, kaybedeni kapatırız; her ay paketinizdeki adet kadar yeni test kreatifi hazırlarız.",
    cozum: { etiket: "Instagram Reklam Yönetimi", href: "#instagram-reklam" },
  },
  {
    id: "sayfa",
    yer: "Açılan kapı",
    sade: "Gelen kişiye kapı hemen açılıyor mu?",
    soru: "Reklama tıklayan kişi telefonda 3 saniyede açılan, WhatsApp ya da form düğmesi kaydırmadan görünen bir sayfaya mı düşüyor?",
    ipucu:
      "Wi-Fi kapalıyken kendi reklam bağlantınızı telefonda açıp deneyin. Reklamınız doğrudan WhatsApp'a açılıyorsa “Evet” deyin.",
    eksik: "Reklamdan gelen kişi yavaş açılan ya da düğmesi görünmeyen bir sayfada kayboluyor olabilir.",
    konu: "reklamın düştüğü sayfa",
    ilkAdim: `Telefonda hızlı açılan, tek amaca odaklanan, WhatsApp ve formu hazır, ölçümü kurulu bir sayfa kurarız: logo, fotoğraf ve metinler bize ulaştıktan sonra tek sayfa ${SOZ.webTekSayfa} içinde.`,
    cozum: { etiket: "Web Sitesi", href: "#web-sitesi" },
  },
];

/** Büyüme bantları. 100'de sonuç kendi özel ekranıyla gösterilir (ikinci kat da tam). */
export const BUYUME_BANTLARI: SonucBandi[] = [
  {
    min: 100,
    baslik: "İki kat da tam",
    metin: "Temel de büyüme kaldıraçları da yerinde.",
  },
  {
    min: 80,
    baslik: "Bir kaldıraç boşta",
    metin:
      "Büyümenin çoğu kurulu. Aşağıdaki kaldıraç da kurulunca aynı bütçe daha fazla müşteri getirebilir.",
  },
  {
    min: 45,
    baslik: "Kaldıraçların bir kısmı boşta",
    metin:
      "Temeliniz sağlam ama büyümeyi taşıyan kaldıraçların bir kısmı kurulmamış. Bütçe artırmadan önce bunları kurmak çoğu zaman daha verimlidir.",
  },
  {
    min: 0,
    baslik: "Temel sağlam, üstü boş",
    metin:
      "Harcamanız ölçülüyor ve hesap sizin; ama büyümeyi taşıyan katlar henüz kurulmamış. Bütçe artırmadan önce sırayla buradan başlayın.",
  },
];

/** Bir test: soruları ve bantları. Bileşenler ve yardımcılar bununla çalışır. */
export interface TestTanimi {
  id: "temel" | "buyume";
  sorular: TestSorusu[];
  bantlar: SonucBandi[];
}

export const TEMEL_TEST: TestTanimi = { id: "temel", sorular: SORULAR, bantlar: SONUC_BANTLARI };
export const BUYUME_TEST: TestTanimi = { id: "buyume", sorular: BUYUME_SORULARI, bantlar: BUYUME_BANTLARI };

export function puanHesapla(cevaplar: Partial<Record<string, Cevap>>, tanim: TestTanimi = TEMEL_TEST): number {
  return tanim.sorular.reduce((toplam, soru) => {
    const cevap = cevaplar[soru.id];
    return toplam + (cevap ? PUAN[cevap] : 0);
  }, 0);
}

export function sonucBandi(puan: number, tanim: TestTanimi = TEMEL_TEST): SonucBandi {
  return tanim.bantlar.find((bant) => puan >= bant.min) ?? tanim.bantlar[tanim.bantlar.length - 1];
}

/** Eksikler, önem sırasıyla: "evet" dışındaki her cevap. */
export function eksikleriBul(cevaplar: Partial<Record<string, Cevap>>, tanim: TestTanimi = TEMEL_TEST): TestSorusu[] {
  return tanim.sorular.filter((soru) => {
    const cevap = cevaplar[soru.id];
    return cevap !== undefined && cevap !== "evet";
  });
}

/** WhatsApp'a hazır gelen mesaj: puan, eksikler, ilk adım ve görüşme isteği. */
export function whatsappMesaji(puan: number, eksikler: TestSorusu[], tanim: TestTanimi = TEMEL_TEST): string {
  if (tanim.id === "buyume") {
    if (puan === 100) {
      return [
        "Merhaba Four Point, sitenizdeki iki testte de 100 aldım: temel ve büyüme.",
        "İkinci bir görüş için hesabıma birlikte bakabilir miyiz?",
      ].join("\n");
    }
    const satirlar = [
      "Merhaba Four Point, Reklam Sağlık Testi'nde temelim 100 çıktı.",
      `Büyüme Testi'nde puanım: ${puan}/100.`,
    ];
    if (eksikler.length > 0) {
      satirlar.push(`Boşta kalan kaldıraçlar: ${eksikler.map((soru) => soru.konu).join(", ")}.`);
      satirlar.push(`İlk olarak ${eksikler[0].konu} konusunu konuşmak istiyorum.`);
    }
    satirlar.push("Hesabıma birlikte bakabilir miyiz?");
    return satirlar.join("\n");
  }
  const satirlar = [
    "Merhaba Four Point, sitenizdeki Reklam Sağlık Testi'ni yaptım.",
    `Puanım: ${puan}/100.`,
  ];
  if (eksikler.length > 0) {
    satirlar.push(`Eksik çıkan konular: ${eksikler.map((soru) => soru.konu).join(", ")}.`);
    satirlar.push(`İlk adım olarak ${eksikler[0].konu} konusuna bakmak istiyorum.`);
  }
  satirlar.push("Hesabıma birlikte bakabilir miyiz?");
  return satirlar.join("\n");
}

/**
 * Biten testin özeti: tarayıcıya kaydedilen ve üst menüde gösterilen hâli.
 * İlk adım, testteki "İlk adımınız" ile aynıdır (önem sırasındaki ilk eksik);
 * sayfa içi çapa menüden de çalışsın diye /hizmetler yoluyla yazılır.
 */
export function testOzeti(cevaplar: Record<string, Cevap>, tanim: TestTanimi = TEMEL_TEST): TestKaydi {
  const puan = puanHesapla(cevaplar, tanim);
  const ilkEksik = tanim.sorular.find((soru) => cevaplar[soru.id] !== "evet");
  return {
    surum: tanim.id === "buyume" ? BUYUME_SURUMU : TEST_SURUMU,
    cevaplar,
    puan,
    bant: sonucBandi(puan, tanim).baslik,
    ilkAdim: ilkEksik
      ? {
          konu: ilkEksik.konu,
          etiket: ilkEksik.cozum.etiket,
          href: ilkEksik.cozum.href.startsWith("#")
            ? `/hizmetler${ilkEksik.cozum.href}`
            : ilkEksik.cozum.href,
        }
      : null,
  };
}
