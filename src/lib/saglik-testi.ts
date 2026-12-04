/**
 * Reklam Sağlık Testi: beş soru, puan ve eksik listesi.
 *
 * Test tamamen tarayıcıda hesaplanır; cevaplar hiçbir yere gönderilmez ve
 * saklanmaz. "Evet" dışındaki her cevap (Bilmiyorum dahil) bir eksiktir:
 * sayfadaki metin de "birine bile 'bilmiyorum' dediyseniz" diye başlar.
 *
 * `cozum.href` /hizmetler sayfasındaki kart çapalarına bağlanır
 * (lib/hizmetler.ts `id`leri). Bir çapa değişirse burası da değişmeli.
 */

export type Cevap = "evet" | "bilmiyorum" | "hayir";

export interface TestSorusu {
  id: string;
  soru: string;
  /** Sorunun altında küçük açıklama */
  ipucu?: string;
  /** "Evet" denmezse sonuçta görünen eksik */
  eksik: string;
  /** Eksiğin kısa adı: WhatsApp mesajında listelenir */
  konu: string;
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

export const SORULAR: TestSorusu[] = [
  {
    id: "musteri-sayisi",
    soru: "Son 30 günde reklamdan kaç müşteri geldiğini sayıyla söyleyebiliyor musunuz?",
    eksik: "Reklamın getirdiği müşteriyi sayamıyorsunuz.",
    konu: "sonuç ölçümü",
    cozum: { etiket: "Raporlama ve Analiz", href: "#raporlama" },
  },
  {
    id: "hesap-sahipligi",
    soru: "Reklam hesabınız sizin adınıza mı? Ajansınızla yollarınız ayrılsa hesap ve geçmiş veriler sizde kalır mı?",
    eksik: "Reklam hesabınız ve geçmiş verileriniz güvencede değil.",
    konu: "hesap sahipliği",
    cozum: { etiket: "Hesap neden sizde kalmalı", href: "/nasil-calisiyoruz#ayrilik" },
  },
  {
    id: "olcum",
    soru: "Sitenizde Meta Pikseli ve Dönüşüm API kurulu mu, doğru olayları gönderiyor mu?",
    ipucu: "Siteniz yoksa: reklamdan gelen mesaj ve formlar ölçülüyor mu?",
    eksik: "Ölçüm altyapınız eksik; Meta reklamı kime göstereceğini öğrenemiyor.",
    konu: "Piksel ve Dönüşüm API",
    cozum: { etiket: "Ölçüm Altyapısı", href: "#olcum-altyapisi" },
  },
  {
    id: "kreatif",
    soru: "Yayındaki reklam görselleriniz son 30 günde yenilendi mi?",
    eksik: "Reklam görselleriniz yorulmuş olabilir.",
    konu: "kreatif yenileme",
    cozum: { etiket: "İçerik ve Reels Üretimi", href: "#icerik-reels" },
  },
  {
    id: "haritalar",
    soru: "Biri Google Haritalar'da \"yakınımdaki\" diye hizmetinizi arattığında ilk sonuçlarda siz çıkıyor musunuz?",
    eksik: "Haritalarda sizi arayan müşteriyi kaçırıyor olabilirsiniz.",
    konu: "Google Haritalar",
    cozum: { etiket: "Google Haritalar ve Yerel Görünürlük", href: "#google-haritalar" },
  },
];

/** Puan bantları, yüksekten düşüğe; ilk eşleşen kullanılır. */
export const SONUC_BANTLARI: { min: number; baslik: string; metin: string }[] = [
  {
    min: 80,
    baslik: "Temeliniz sağlam",
    metin:
      "Reklamınızın temel taşları yerinde. Bundan sonraki kazanç, kreatif testlerinden ve bütçeyi kazananlara kaydırmaktan gelir.",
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

export function puanHesapla(cevaplar: Partial<Record<string, Cevap>>): number {
  return SORULAR.reduce((toplam, soru) => {
    const cevap = cevaplar[soru.id];
    return toplam + (cevap ? PUAN[cevap] : 0);
  }, 0);
}

export function sonucBandi(puan: number) {
  return SONUC_BANTLARI.find((bant) => puan >= bant.min) ?? SONUC_BANTLARI[SONUC_BANTLARI.length - 1];
}

/** WhatsApp'a hazır gelen mesaj: puan, eksikler ve görüşme isteği. */
export function whatsappMesaji(puan: number, eksikler: TestSorusu[]): string {
  const satirlar = [
    "Merhaba Four Point, sitenizdeki Reklam Sağlık Testi'ni yaptım.",
    `Puanım: ${puan}/100.`,
  ];
  if (eksikler.length > 0) {
    satirlar.push(`Eksik çıkan konular: ${eksikler.map((soru) => soru.konu).join(", ")}.`);
  }
  satirlar.push("Hesabıma birlikte bakabilir miyiz?");
  return satirlar.join("\n");
}
