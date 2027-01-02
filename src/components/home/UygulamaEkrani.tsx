"use client";

import type { ReactNode } from "react";
import type { SimgeAdi } from "../../../araclar/bomonti-ada/platform";
import { Simge } from "./Simge";
import "./uygulama-ekrani.css";

/**
 * Hizmet popup'ında her maddenin altındaki örnek ekran: o iş hangi uygulamada
 * yapılıyorsa onun menü adları ve düzeni (Reklam Yöneticisi, Google Ads,
 * İşletme Profili, GA4, WhatsApp Business...). Sıra FILM ile aynıdır: ilki "bu
 * yoksa", sonra `yapiyoruz` maddeleri; teslim adımının ekranı yoktur. Ayar
 * değerleri örnektir, sonuç rakamı yazılmaz: sonuçlar çubukla gösterilir.
 */
type Blok =
  /** Seçenekler; seçili olanların sıra numarası */
  | { t: "sec"; baslik?: string; s: string[]; acik: number[] }
  /** Ayar alanları: ad, değer */
  | { t: "alan"; s: [string, string][] }
  /** Hücre "#70" çubuk, "+Etkin" yeşil, "-Kapalı" soluk */
  | { t: "tablo"; bas: string[]; s: string[][] }
  | { t: "anahtar"; s: [string, boolean][] }
  | { t: "sohbet"; s: [0 | 1, string][] }
  | { t: "gonderi"; alt: string; metin: string; dugme: string; oynat?: boolean }
  | { t: "profil"; bio: string; daire: string[]; dugme: string[]; bos?: boolean }
  | { t: "sonuc"; soru: string; s: { reklam?: boolean; ad: string; adres: string; metin: string; ek?: string[] }[] }
  | { t: "kurgu"; s: [string, number, number][] }
  | { t: "kare"; s: string[]; oran?: "dik" | "yatay" };
type Ekran = { app: SimgeAdi; ad: string; sekme?: string[]; no?: number; b: Blok[] };

const RY = (no: number, ...b: Blok[]): Ekran => ({ app: "meta", ad: "Reklam Yöneticisi", sekme: ["Kampanyalar", "Reklam setleri", "Reklamlar"], no, b });
const EY = (no: number, ...b: Blok[]): Ekran => ({ app: "meta", ad: "Etkinlik Yöneticisi", sekme: ["Genel Bakış", "Test Etkinlikleri", "Ayarlar"], no, b });
const KITLE = (...b: Blok[]): Ekran => ({ app: "meta", ad: "Hedef Kitleler", b });
const GA = (sekme: string[], no: number, ...b: Blok[]): Ekran => ({ app: "ads", ad: "Google Ads", sekme, no, b });
const GIP = (no: number, ...b: Blok[]): Ekran => ({ app: "haritalar", ad: "İşletme Profili", sekme: ["Profil", "Yorumlar", "Fotoğraflar", "Performans"], no, b });
const GA4 = (sekme: string[], no: number, ...b: Blok[]): Ekran => ({ app: "analytics", ad: "Google Analytics", sekme, no, b });
const WA = (ad: string, ...s: [0 | 1, string][]): Ekran => ({ app: "whatsapp", ad, b: [{ t: "sohbet", s }] });
const IG = (...b: Blok[]): Ekran => ({ app: "instagram", ad: "Instagram", b });
const YT = (no: number, ...b: Blok[]): Ekran => ({ app: "youtube", ad: "YouTube Studio", sekme: ["İçerik", "Oynatma listeleri", "Analizler"], no, b });
const KURGU = (ad: string, s: [string, number, number][]): Ekran => ({ app: "video", ad, b: [{ t: "kurgu", s }] });
const PLAN = (ad: string, ...b: Blok[]): Ekran => ({ app: "form", ad, b });

export const EKRAN: Record<string, Ekran[]> = {
  "instagram-reklam": [
    IG({ t: "gonderi", alt: "Öne çıkarılan gönderi", metin: "Beğeni, yorum, kaydetme", dugme: "Profili ziyaret et" }),
    RY(0, { t: "sec", baslik: "Kampanya amacı", s: ["Bilinirlik", "Trafik", "Etkileşim", "Potansiyel müşteriler", "Uygulama tanıtımı", "Satış"], acik: [3] }, { t: "alan", s: [["Dönüşüm konumu", "Mesajlaşma uygulamaları"]] }),
    RY(1, { t: "alan", s: [["Konum", "Şişli, +5 km"], ["Yaş", "25 - 45"], ["Detaylı hedefleme", "Cilt bakımı, güzellik salonu"], ["Özel hedef kitle", "Benzer: müşteri listesi"]] }),
    RY(2, { t: "kare", s: ["Reels 9:16", "Hikâye 9:16", "Akış 4:5", "Kare 1:1"] }),
    RY(2, { t: "tablo", bas: ["Reklam", "Yayın", "Sonuç"], s: [["Salonda bir gün", "+Etkin", "#88"], ["Salon turu", "+Etkin", "#54"], ["Kampanya görseli", "-Kapalı", "#18"]] }),
    RY(2, { t: "tablo", bas: ["Reklam", "Sıklık", "Sonuç başı ücret"], s: [["Eski video", "#92", "#84"], ["Yeni video", "#22", "#30"]] }),
  ],
  "facebook-reklam": [
    RY(1, { t: "sec", baslik: "Platformlar", s: ["Instagram", "Facebook", "Messenger", "Audience Network"], acik: [0] }),
    { app: "facebook", ad: "Anında form", b: [{ t: "alan", s: [["Ad soyad", "Kendiliğinden dolar"], ["Telefon", "Kendiliğinden dolar"], ["Hangi hizmet?", "Cilt bakımı"]] }, { t: "sec", s: ["KVKK metnini okudum"], acik: [0] }] },
    RY(1, { t: "alan", s: [["Konum", "İstanbul, Avrupa yakası"], ["Yaş", "40 - 65+"], ["Detaylı hedefleme", "Ev dekorasyonu, bahçe"]] }),
    KITLE({ t: "sec", baslik: "Hedef kitle oluştur", s: ["Özel hedef kitle", "Benzer hedef kitle"], acik: [1] }, { t: "alan", s: [["Kaynak", "Müşteri listesi"], ["Konum", "Türkiye"], ["Kitle boyutu", "%1"]] }),
    { app: "facebook", ad: "Ticaret Yöneticisi", sekme: ["Katalog", "Ürünler", "Setler"], no: 1, b: [{ t: "tablo", bas: ["Ürün", "Stok", "Reklam"], s: [["Keten gömlek", "+Stokta", "+Etkin"], ["Hasır çanta", "+Stokta", "+Etkin"], ["Yün kazak", "-Tükendi", "-Gizli"]] }] },
    RY(1, { t: "sec", baslik: "Reklam alanları", s: ["Advantage+ reklam alanları", "Elle seçilen alanlar"], acik: [0] }, { t: "tablo", bas: ["Alan", "Bütçe payı"], s: [["Facebook Akış", "#72"], ["Instagram Reels", "#58"], ["Facebook Marketplace", "#26"]] }),
  ],
  retargeting: [
    KITLE({ t: "tablo", bas: ["Ziyaretçi", "Son hareket", "Reklam"], s: [["Ürüne baktı", "Çıktı", "-Yok"], ["Fiyat sordu", "Çıktı", "-Yok"], ["Sepete ekledi", "Çıktı", "-Yok"]] }),
    KITLE({ t: "sec", baslik: "Özel hedef kitle kaynağı", s: ["İnternet sitesi", "Instagram hesabı", "Video", "Müşteri listesi"], acik: [0, 1, 2] }, { t: "alan", s: [["Saklama süresi", "30 gün"]] }),
    RY(1, { t: "alan", s: [["Dahil et", "Sepete ekleyenler, 14 gün"], ["Hariç tut", "Satın alanlar, 30 gün"]] }, { t: "tablo", bas: ["Kime", "Ne gösterilir"], s: [["Sepeti yarım kalan", "Sepetteki ürün"], ["Fiyat soran", "Kampanya"]] }),
    { app: "instagram", ad: "Instagram", b: [{ t: "gonderi", alt: "Sponsorlu", metin: "Baktığınız ürün hâlâ stokta", dugme: "Alışveriş yap" }] },
    RY(2, { t: "tablo", bas: ["Reklam", "Sıklık", "Karar"], s: [["Sepet hatırlatma", "#90", "-Değişecek"], ["Yeni kurgu", "#16", "+Etkin"]] }),
  ],
  "olcum-altyapisi": [
    EY(0, { t: "tablo", bas: ["Etkinlik", "Durum"], s: [["Sayfa görüntüleme", "+Alınıyor"], ["Potansiyel müşteri", "-Hiç gelmedi"], ["Satın alma", "-Hiç gelmedi"]] }),
    EY(0, { t: "tablo", bas: ["Etkinlik", "Piksel", "Dönüşüm API'si"], s: [["Lead", "+Tarayıcı", "+Sunucu"], ["Contact", "+Tarayıcı", "+Sunucu"], ["Purchase", "+Tarayıcı", "+Sunucu"]] }),
    EY(1, { t: "tablo", bas: ["Gelen", "event_id", "Sonuç"], s: [["Lead, tarayıcı", "form-a1", "+Sayıldı"], ["Lead, sunucu", "form-a1", "-Tekilleştirildi"]] }),
    EY(2, { t: "tablo", bas: ["Sitede olan", "Meta etkinliği"], s: [["Form gönderildi", "Lead"], ["WhatsApp'a dokundu", "Contact"], ["Randevu aldı", "Schedule"], ["Satın aldı", "Purchase"]] }),
    EY(1, { t: "tablo", bas: ["Test etkinliği", "Kaynak", "Durum"], s: [["Lead", "Sunucu", "+İşlendi"], ["Contact", "Sunucu", "+İşlendi"], ["Purchase", "Sunucu", "+İşlendi"]] }),
    RY(1, { t: "sec", baslik: "Dönüşüm konumu", s: ["İnternet sitesi", "Anında formlar", "Instagram", "WhatsApp"], acik: [1, 2] }),
  ],
  raporlama: [
    WA("Reklam grubu", [1, "Reklamlar nasıl gidiyor?"], [0, "İyi gidiyor."], [1, "Ne kadar iyi?"]),
    RY(0, { t: "tablo", bas: ["Kampanya", "Harcanan", "Sonuç", "Sonuç başı"], s: [["Mesaj", "#62", "#84", "#30"], ["Form", "#48", "#52", "#46"], ["Satış", "#70", "#60", "#58"]] }),
    RY(2, { t: "tablo", bas: ["Reklam", "Sonuç", "Neden"], s: [["Salonda bir gün", "#90", "İlk saniyede yüz var"], ["Duyuru görseli", "#16", "Yazı çok, yüz yok"]] }),
    RY(0, { t: "alan", s: [["Tarih aralığı", "Bu ay"], ["Karşılaştır", "Önceki ay"]] }, { t: "tablo", bas: ["Sonuç", "Önceki", "Bu ay"], s: [["Mesaj", "#48", "#70"], ["Form", "#40", "#56"]] }),
    PLAN("Gelecek ay", { t: "tablo", bas: ["İş", "Karar"], s: [["Salonda bir gün videosu", "+Sürecek"], ["Duyuru görseli", "-Kapanacak"], ["Müşteri yorumu videosu", "+Denenecek"]] }),
  ],
  "google-arama": [
    { app: "google", ad: "Google Arama", b: [{ t: "sonuc", soru: "şişli kuaför", s: [{ reklam: true, ad: "Rakip Salon", adres: "rakipsalon.com", metin: "Bugün randevu alın" }, { ad: "Saç bakımı rehberi", adres: "blog", metin: "Genel bilgi yazısı" }] }] },
    GA(["Anahtar kelimeler", "Arama terimleri"], 0, { t: "tablo", bas: ["Anahtar kelime", "Eşleme", "Durum"], s: [["[kuaför fiyatı]", "Tam", "+Uygun"], ["\"kuaför randevu\"", "Sıralı", "+Uygun"], ["\"en yakın kuaför\"", "Sıralı", "+Uygun"]] }),
    GA(["Anahtar kelimeler", "Arama terimleri"], 1, { t: "tablo", bas: ["Arama terimi", "İşlem"], s: [["kuaför fiyatları", "+Eklendi"], ["ücretsiz kuaför", "-Negatif"], ["kuaför iş ilanı", "-Negatif"], ["evde saç nasıl kesilir", "-Negatif"]] }),
    GA(["Reklamlar", "Öğeler"], 0, { t: "sonuc", soru: "kuaför randevu", s: [{ reklam: true, ad: "Şişli Kuaför | Randevu", adres: "isletmeniz.com", metin: "Uzman ekip, metroya yakın. Bugün yazın.", ek: ["Fiyatlar", "Randevu", "Ara"] }] }, { t: "alan", s: [["Reklam gücü", "İyi"]] }),
    GA(["Yerler", "Reklam zamanlaması"], 1, { t: "alan", s: [["Yer", "Şişli, Beşiktaş"]] }, { t: "tablo", bas: ["Saat", "Teklif"], s: [["Hafta içi 09 - 19", "#90"], ["Cumartesi 10 - 17", "#64"], ["Gece", "#14"]] }),
  ],
  "google-haritalar": [
    { app: "haritalar", ad: "Google Haritalar", b: [{ t: "sonuc", soru: "yakınımdaki kuaför", s: [{ ad: "Rakip Kuaför", adres: "Açık", metin: "Yakınınızda", ek: ["Yol tarifi", "Ara"] }, { ad: "Başka Kuaför", adres: "Açık", metin: "Aynı cadde", ek: ["Yol tarifi", "Ara"] }] }] },
    GIP(0, { t: "alan", s: [["İşletme adı", "İşletmeniz"], ["Sahiplik", "Ana sahip: siz"]] }, { t: "tablo", bas: ["Adım", "Durum"], s: [["Profil kuruldu", "+Tamam"], ["Doğrulama", "+Doğrulandı"]] }),
    GIP(0, { t: "alan", s: [["Ana kategori", "Kuaför"], ["Hizmetler", "Kesim, boya, bakım"], ["Çalışma saatleri", "Pzt - Cmt, 09 - 20"], ["Açıklama", "Tarihi çarşıda, randevulu"]] }),
    GIP(2, { t: "kare", s: ["Dış cephe", "İç mekân", "Ekip", "Video"] }),
    GIP(1, { t: "sohbet", s: [[1, "★★★★★ İlgili ve temizdi."], [0, "İşletme sahibi: Teşekkürler, yine bekleriz."]] }, { t: "alan", s: [["Yorum iste", "Bağlantı, QR, WhatsApp"]] }),
  ],
  "performance-max": [
    GA(["Kampanyalar"], 0, { t: "tablo", bas: ["Kanal", "Yayın"], s: [["Arama", "+Etkin"], ["YouTube", "-Yok"], ["Gmail", "-Yok"], ["Haritalar", "-Yok"]] }),
    GA(["Kampanyalar", "Kanal performansı"], 1, { t: "alan", s: [["Kampanya türü", "Maksimum Performans"]] }, { t: "tablo", bas: ["Kanal", "Yayın"], s: [["Arama", "+Etkin"], ["YouTube", "+Etkin"], ["Haritalar", "+Etkin"], ["Gmail ve Discover", "+Etkin"]] }),
    GA(["Öğe grupları"], 0, { t: "kare", s: ["Yatay", "Kare", "Dikey", "Video"] }, { t: "alan", s: [["Başlıklar", "Bugün randevu alın"], ["Açıklamalar", "Uzman ekip, metroya yakın"]] }),
    GA(["Öğe grupları", "Sinyaller"], 1, { t: "sec", baslik: "Kitle sinyali", s: ["Müşteri listesi", "Siteyi ziyaret edenler", "Arama temaları", "İlgi alanları"], acik: [0, 1, 2] }),
    GA(["Ayarlar"], 0, { t: "alan", s: [["Marka hariç tutma", "İşletmenizin adı"], ["Yerleşim hariç tutma", "Çocuk kanalları, oyunlar"]] }),
  ],
  "donusum-takibi": [
    GA(["Kampanyalar"], 0, { t: "tablo", bas: ["Kampanya", "Tıklama", "Dönüşüm"], s: [["Arama, Şişli", "#90", "-Ölçülmüyor"], ["Arama, Beşiktaş", "#66", "-Ölçülmüyor"]] }),
    GA4(["Yönetici", "Veri akışları"], 1, { t: "alan", s: [["Web akışı", "isletmeniz.com"], ["Google etiketi", "G-XXXXXXX"]] }, { t: "anahtar", s: [["Gelişmiş ölçüm", true]] }),
    GA4(["Etkinlikler", "Önemli etkinlikler"], 1, { t: "tablo", bas: ["Etkinlik", "Ne demek", "Önemli"], s: [["generate_lead", "Form geldi", "+Açık"], ["telefon_tikla", "Aradı", "+Açık"], ["whatsapp_tikla", "Yazdı", "+Açık"], ["randevu", "Randevu aldı", "+Açık"]] }),
    { app: "site", ad: "Çerez tercihi ve izin modu", b: [{ t: "anahtar", s: [["Gerekli çerezler", true], ["Ölçüm izni: analytics_storage", true], ["Reklam izni: ad_storage", false]] }, { t: "alan", s: [["Gelişmiş dönüşümler", "İzin verene açık"]] }] },
    GA(["Anahtar kelimeler"], 0, { t: "tablo", bas: ["Anahtar kelime", "Maliyet", "Dönüşüm"], s: [["cilt bakımı randevu", "#48", "#86"], ["cilt bakımı fiyatı", "#56", "#62"], ["cilt bakımı", "#88", "#18"]] }),
  ],
  "web-sitesi": [
    { app: "site", ad: "PageSpeed Insights", sekme: ["Mobil", "Masaüstü"], no: 0, b: [{ t: "tablo", bas: ["Ölçüm", "Süre"], s: [["En büyük içerik (LCP)", "#92"], ["Dokunmaya yanıt (INP)", "#74"], ["Düzen kayması (CLS)", "#66"]] }] },
    { app: "site", ad: "isletmeniz.com", b: [{ t: "sonuc", soru: "isletmeniz.com", s: [{ ad: "Cilt bakımı, Şişli", adres: "Bugün randevu var", metin: "Tek sayfa, tek amaç", ek: ["WhatsApp'tan yaz", "Randevu al"] }] }] },
    { app: "site", ad: "isletmeniz.com", b: [{ t: "sec", baslik: "Her sayfada sabit", s: ["WhatsApp'tan yaz", "Hemen ara", "Yol tarifi al", "Form doldur"], acik: [0, 1, 2, 3] }] },
    { app: "site", ad: "Form ve çerez penceresi", b: [{ t: "alan", s: [["Ad soyad", ""], ["Telefon", ""]] }, { t: "sec", s: ["KVKK aydınlatma metnini okudum"], acik: [0] }, { t: "sec", baslik: "Çerezler", s: ["Kabul et", "Reddet", "Tercihler"], acik: [] }] },
    { app: "analytics", ad: "Kurulu etiketler", b: [{ t: "tablo", bas: ["Etiket", "Durum"], s: [["Google etiketi", "+Çalışıyor"], ["Meta Pikseli", "+Çalışıyor"], ["Dönüşüm API'si", "+Çalışıyor"]] }] },
    { app: "site", ad: "Alan adı yönetimi", sekme: ["DNS", "SSL"], no: 0, b: [{ t: "tablo", bas: ["Kayıt", "Ad", "Durum"], s: [["A", "isletmeniz.com", "+Bağlı"], ["CNAME", "www", "+Bağlı"], ["SSL", "https", "+Etkin"]] }] },
  ],
  "icerik-reels": [
    { app: "instagram", ad: "Reels istatistikleri", b: [{ t: "tablo", bas: ["Saniye", "İzleyen"], s: [["İlk kare", "#100"], ["1. saniye", "#42"], ["3. saniye", "#16"]] }] },
    PLAN("Çekim listesi", { t: "tablo", bas: ["Sahne", "Açı", "Süre"], s: [["Kapıdan giriş", "Dik, göz hizası", "3 sn"], ["Elde ürün", "Yakın", "2 sn"], ["Sonuç, gülümseme", "Yüz, pencere önü", "4 sn"]] }),
    KURGU("Yeniden kurgu", [["Eski video", 0, 100], ["Kalan", 12, 30], ["Kalan", 58, 26], ["Yeni yazı", 12, 72]]),
    KURGU("Açılış denemeleri", [["A: soru", 0, 24], ["B: sonuç", 0, 24], ["C: yüz", 0, 24], ["Gövde", 26, 74]]),
    PLAN("Dışa aktar", { t: "kare", s: ["Reels 9:16", "Hikâye 9:16", "Akış 4:5", "Kare 1:1"] }),
    KURGU("Kurgu", [["Görüntü", 0, 96], ["Altyazı", 6, 84], ["Seslendirme", 6, 78], ["Müzik", 0, 100]]),
  ],
  "sosyal-medya": [
    IG({ t: "profil", bio: "Biyografi boş", daire: ["", "", ""], dugme: ["Takip et", "Mesaj"], bos: true }),
    { app: "meta", ad: "Meta Business Suite", sekme: ["Planlayıcı", "İçerik", "Gelen kutusu"], no: 0, b: [{ t: "tablo", bas: ["Gün", "Paylaşım", "Durum"], s: [["Pazartesi", "Reels, salonda bir gün", "+Onaylandı"], ["Çarşamba", "Hikâye, soru kutusu", "+Onaylandı"], ["Cuma", "Kaydırmalı, fiyatlar", "-Onayınızda"]] }] },
    IG({ t: "profil", bio: "Şişli'de cilt bakımı. Randevu için yazın.", daire: ["Fiyat", "Yorum", "Yol", "Ekip"], dugme: ["Takip et", "Mesaj", "Randevu al"] }),
    { app: "meta", ad: "Meta Business Suite", sekme: ["Planlayıcı", "İçerik", "Gelen kutusu"], no: 1, b: [{ t: "sec", baslik: "Nerede paylaşılsın", s: ["Instagram", "Facebook"], acik: [0, 1] }, { t: "alan", s: [["Yayınlanma", "Çarşamba 19.00, planlandı"]] }] },
    { app: "meta", ad: "Meta Business Suite", sekme: ["Planlayıcı", "İçerik", "Gelen kutusu"], no: 2, b: [{ t: "sohbet", s: [[1, "Cumartesi açık mısınız?"], [0, "Açığız, 10.00 ile 17.00 arası. Saat ayıralım mı?"]] }] },
  ],
  tiktok: [
    { app: "tiktok", ad: "TikTok", b: [{ t: "sonuc", soru: "cilt bakımı şişli", s: [{ ad: "@rakipsalon", adres: "Video", metin: "Yeni paylaşım" }, { ad: "@baskasalon", adres: "Video", metin: "Yeni paylaşım" }] }] },
    { app: "tiktok", ad: "Hesap ayarları", b: [{ t: "sec", baslik: "Hesap türü", s: ["Kişisel hesap", "İşletme hesabı"], acik: [1] }, { t: "alan", s: [["Kategori", "Güzellik"], ["İnternet sitesi", "isletmeniz.com"]] }] },
    KURGU("TikTok kurgusu", [["Görüntü", 0, 94], ["Yazı", 4, 34], ["Yazı", 44, 42], ["Seslendirme", 4, 84]]),
    { app: "tiktok", ad: "TikTok Studio", sekme: ["Gönderiler", "Planlanan"], no: 1, b: [{ t: "tablo", bas: ["Video", "Saat", "Durum"], s: [["Bir günde salon", "Salı 20.00", "+Planlandı"], ["Sık sorulan üç soru", "Perşembe 20.00", "-Onayınızda"]] }] },
    { app: "tiktok", ad: "TikTok Reklam Yöneticisi", b: [{ t: "sec", baslik: "Reklam hedefi", s: ["Erişim", "Trafik", "Video görüntülemeleri", "Topluluk etkileşimi", "Potansiyel müşteri bulma", "Satış"], acik: [4] }] },
  ],
  youtube: [
    YT(0, { t: "alan", s: [["Başlık", "VID_0412.mp4"], ["Açıklama", "Boş"], ["Küçük resim", "Otomatik kare"]] }),
    YT(1, { t: "tablo", bas: ["Oynatma listesi", "Görünürlük"], s: [["Sık sorulan sorular", "+Herkese açık"], ["İşlem öncesi", "+Herkese açık"], ["İşlem sonrası", "-Taslak"]] }),
    PLAN("Çekim notu", { t: "alan", s: [["Konu", "Lazer acıtır mı?"], ["İlk cümle", "En çok bunu soruyorsunuz."], ["Anlatılacak", "His, süre, sonrası"]] }),
    KURGU("Uzun videodan Shorts", [["Uzun video", 0, 100], ["Shorts 1", 4, 26], ["Shorts 2", 38, 26], ["Shorts 3", 72, 26]]),
    YT(0, { t: "alan", s: [["Başlık", "Lazer acıtır mı? Uzmanı anlatıyor"], ["Açıklama", "Bölümler, adres, randevu bağlantısı"], ["Küçük resim", "Yüz + 3 kelime"]] }, { t: "sec", baslik: "Görünürlük", s: ["Liste dışı", "Herkese açık"], acik: [1] }),
  ],
  "e-ticaret": [
    GA4(["Para kazanma", "Satın alma yolculuğu"], 1, { t: "tablo", bas: ["Adım", "Kalan"], s: [["Ürünü gördü", "#100"], ["Sepete ekledi", "#44"], ["Ödemeye geçti", "#20"], ["Satın aldı", "#7"]] }),
    { app: "sepet", ad: "Mağaza yönetimi", sekme: ["Ürünler", "Siparişler", "Ayarlar"], no: 2, b: [{ t: "tablo", bas: ["Bağlantı", "Durum"], s: [["Kredi kartı ile ödeme", "+Bağlı"], ["Kargo firması", "+Bağlı"], ["İade koşulları", "+Yayında"]] }] },
    { app: "google", ad: "Merchant Center", sekme: ["Ürünler", "Katalog bağlantıları"], no: 1, b: [{ t: "tablo", bas: ["Ürün", "Google", "Meta"], s: [["Keten gömlek", "+Onaylı", "+Onaylı"], ["Hasır çanta", "+Onaylı", "+Onaylı"], ["Yün kazak", "-Stok yok", "-Stok yok"]] }] },
    { app: "instagram", ad: "Instagram", b: [{ t: "gonderi", alt: "Sponsorlu", metin: "Sepetinizde bir ürün kaldı", dugme: "Alışveriş yap" }] },
    GA4(["Gerçek zamanlı", "Etkinlikler"], 1, { t: "tablo", bas: ["Etkinlik", "Ne demek", "Durum"], s: [["view_item", "Ürüne baktı", "+Geliyor"], ["add_to_cart", "Sepete ekledi", "+Geliyor"], ["purchase", "Satın aldı", "+Geliyor"]] }),
  ],
  "yapay-zeka-asistani": [
    WA("WhatsApp Business · 23.00", [1, "Merhaba, fiyat ne kadar?"], [1, "Orada mısınız?"]),
    WA("WhatsApp Business · 23.00", [1, "Adresiniz nerede?"], [0, "Bomontiada, Şişli. Konumu gönderiyorum."], [1, "Kaça kadar açıksınız?"], [0, "Hafta içi 20.00'ye kadar."]),
    WA("WhatsApp Business", [1, "Yarın 15.00 olur mu?"], [0, "Ayırdım: yarın 15.00, cilt bakımı."], [0, "Hatırlatma: randevunuz bugün 15.00'te."]),
    PLAN("Müşteri listesi", { t: "tablo", bas: ["Nereden", "Ne sordu", "Durum"], s: [["WhatsApp", "Cilt bakımı fiyatı", "+Randevulu"], ["Instagram", "Adres", "-Takipte"], ["WhatsApp", "Lazer paketi", "-Takipte"]] }),
    WA("WhatsApp Business", [0, "Yerinizi ayırmak için kapora bağlantınız burada."], [1, "Ödedim."], [0, "Ulaştı, randevunuz kesinleşti."]),
  ],
};

const Hucre = ({ v }: { v: string }): ReactNode => {
  if (v[0] === "#") return <span className="app-cubuk" aria-hidden="true"><i style={{ width: `${v.slice(1)}%` }} /></span>;
  if (v[0] === "+") return <span className="app-durum" data-iyi>{v.slice(1)}</span>;
  if (v[0] === "-") return <span className="app-durum">{v.slice(1)}</span>;
  return v;
};
const Isaret = ({ acik }: { acik: boolean }) => (
  <svg className="app-isaret" data-acik={acik || undefined} width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
    <circle cx="9" cy="9" r="8" />
    {acik && <path d="M5.300 9.200l2.500 2.500 4.900-5.200" />}
  </svg>
);
/** Temsili fotoğraf: gökyüzü, güneş, tepe */
const Foto = ({ oynat }: { oynat?: boolean }) => (
  <svg className="app-foto" viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="120" height="80" fill="var(--acik)" />
    <circle cx="86" cy="24" r="9" fill="#e3ae4b" />
    <path d="M0 80V62l30-26 22 20 16-12 52 32v4z" fill="var(--hizmet)" />
    {oynat && <><circle cx="60" cy="40" r="14" fill="#fff" /><path d="M56 32.500l12 7.500-12 7.500z" fill="#0b1424" /></>}
  </svg>
);

function Parca({ b }: { b: Blok }) {
  switch (b.t) {
    case "sec":
      return (
        <div>
          {b.baslik && <p className="app-etiket">{b.baslik}</p>}
          <ul className="app-sec">{b.s.map((s, i) => <li key={s} data-acik={b.acik.includes(i) || undefined}><Isaret acik={b.acik.includes(i)} />{s}</li>)}</ul>
        </div>
      );
    case "alan":
      return <dl className="app-alan">{b.s.map(([ad, d]) => <div key={ad}><dt>{ad}</dt><dd>{d}</dd></div>)}</dl>;
    case "tablo":
      return (
        <table className="app-tablo">
          <thead><tr>{b.bas.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{b.s.map((r) => <tr key={r.join()}>{r.map((v, i) => <td key={i}><Hucre v={v} /></td>)}</tr>)}</tbody>
        </table>
      );
    case "anahtar":
      return <ul className="app-anahtar">{b.s.map(([ad, acik]) => <li key={ad}>{ad}<i data-acik={acik || undefined} /></li>)}</ul>;
    case "sohbet":
      return <ul className="app-sohbet">{b.s.map(([kim, s]) => <li key={s} data-biz={!kim || undefined}>{s}</li>)}</ul>;
    case "gonderi":
      return (
        <div className="app-gonderi">
          <p><b>isletmeniz</b><span>{b.alt}</span></p>
          <Foto oynat={b.oynat} />
          <p className="app-eylem">{b.dugme}<span aria-hidden="true">›</span></p>
          <p>{b.metin}</p>
        </div>
      );
    case "profil":
      return (
        <div className="app-profil" data-bos={b.bos || undefined}>
          <p><b>isletmeniz</b><span>{b.bio}</span></p>
          <ul className="app-dugme">{b.dugme.map((d) => <li key={d}>{d}</li>)}</ul>
          <ul className="app-daire">{b.daire.map((d, i) => <li key={i}><i />{d}</li>)}</ul>
        </div>
      );
    case "sonuc":
      return (
        <div className="app-sonuc">
          <p className="app-soru">{b.soru}</p>
          {b.s.map((s) => (
            <div key={s.ad}>
              <p><span>{s.reklam && <b>Sponsorlu</b>}{s.adres}</span><strong>{s.ad}</strong>{s.metin}</p>
              {s.ek && <ul className="app-dugme">{s.ek.map((d) => <li key={d}>{d}</li>)}</ul>}
            </div>
          ))}
        </div>
      );
    case "kurgu":
      return <ul className="app-kurgu">{b.s.map(([ad, bas, boy], i) => <li key={i}><span style={{ marginLeft: `${bas}%`, width: `${boy}%` }}>{ad}</span></li>)}</ul>;
    case "kare":
      return <ul className="app-kare">{b.s.map((s) => <li key={s} data-oran={/9:16|Dik/.test(s) ? "dik" : /4:5/.test(s) ? "portre" : undefined}><Foto oynat={/Reels|Video/.test(s)} /><span>{s}</span></li>)}</ul>;
  }
}

/** Maddenin örnek uygulama ekranı; teslim adımında boştur */
export function UygulamaEkrani({ id, no }: { id: string; no: number }) {
  const e = EKRAN[id]?.[no];
  if (!e) return null;
  return (
    <figure className="app" aria-label={`Örnek ekran: ${e.ad}`}>
      <figcaption><Simge ad={e.app} b={24} /><b>{e.ad}</b><span>Örnek</span></figcaption>
      {e.sekme && <ul className="app-sekme">{e.sekme.map((s, i) => <li key={s} data-acik={i === (e.no ?? 0) || undefined}>{s}</li>)}</ul>}
      <div className="app-ic">{e.b.map((b, i) => <Parca key={i} b={b} />)}</div>
    </figure>
  );
}
