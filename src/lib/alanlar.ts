/**
 * Çalıştığımız alanlar: ana sayfadaki "Her alanda çalışıyoruz" bölümü.
 *
 * Sahibi (2026-12-31): e-ticaret, TikTok, YouTube ve hekimler dahil her alana
 * hizmet veriyoruz. Satırlar o alanda ne yaptığımızı söyler; sonuç vaadi yok.
 * Hekim satırı bilerek "reklam" demez: sağlıkta reklam yasak, bilgilendirme
 * serbesttir (Sağlık Hizmetlerinde Tanıtım ve Bilgilendirme Faaliyetleri
 * Hakkında Yönetmelik, RG 12.11.2025).
 *
 * Görseller public/media/alan/<gorsel>.webp (3:2), yapay zekâyla üretilmiş çizimlerdir.
 */
export interface Alan {
  ad: string;
  metin: string;
  gorsel: string;
}

export const ALANLAR: Alan[] = [
  {
    ad: "Hekimler ve klinikler",
    metin: "Bilgilendiren içerik, web sitesi ve randevu asistanı. Sağlıkta tanıtım yönetmeliğini gözeterek hazırlarız.",
    gorsel: "hekim",
  },
  {
    ad: "E-ticaret",
    metin: "Mağaza kurulumu, ürün kataloğu, alışveriş reklamları ve sepeti yarım bırakana hatırlatma.",
    gorsel: "eticaret",
  },
  {
    ad: "Güzellik ve bakım",
    metin: "Reels, kampanya duyuruları ve WhatsApp'tan gelen randevu mesajlarının takibi.",
    gorsel: "guzellik",
  },
  {
    ad: "Spor, pilates ve yoga",
    metin: "Ders ve hoca tanıtımı, günlük hikâyeler, deneme dersi başvuruları.",
    gorsel: "spor",
  },
  {
    ad: "Restoran ve kafe",
    metin: "Menü ve mekân videoları, Google Haritalar profili, çevrenizdekilere reklam.",
    gorsel: "restoran",
  },
  {
    ad: "Emlak",
    metin: "İlan ve proje sayfaları, bölgeye göre reklam, başvuruların tek listede toplanması.",
    gorsel: "emlak",
  },
  {
    ad: "Eğitim",
    metin: "Kayıt dönemi reklamları, tanıtım videoları ve bilgi isteyenlere hızlı cevap.",
    gorsel: "egitim",
  },
  {
    ad: "Hizmet ve üretim",
    metin: "Sizi Google'da arayana görünmek, işinizi anlatan site ve teklif formu.",
    gorsel: "hizmet",
  },
];
