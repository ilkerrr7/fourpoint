# Four Point Medya — Three.js Ofis Sadeleştirme & UX Refactor Raporu

## 1. Proje Özeti
- **Site:** `fourpointmedya.com`
- **Konum / Kimlik:** Plaza Cubes, Tarihi Bomonti Bira Fabrikası, Merkez Mah. Silahşör Cad. Birahane Sk. No:42, 34384 Şişli/İstanbul
- **İletişim:** `0543 308 28 59` · `info@fourpointmedya.com` · WhatsApp
- **Problem:** Mevcut web sitesindeki yüksek metin yoğunluğu (13 hizmet × 4 açıklama bloğu, 20+ satırlı üst menü, uzun süreç/AR-GE/SSS metinleri) Three.js 3D ofis sahnesine taşındığında ağır görsel karmaşa ve okuma yorgunluğu yaratıyor.
- **Hedef:** 3D ofisi temizlemek, metni minimuma indirmek ve hizmetleri **oyunsu, otomatik akan ama etkileşimli (hover/tap ile duran) ikon setleri** olarak 2D sabit popup (HUD) katmanında sunmak.

## 2. Sitedeki Mevcut İçerik Yükü (Kaynak Audit)
- **Üst Menü:** 13 hizmet adı + alt sloganları + 5 soruluk Reklam Sağlık Testi + 4 süre taahhüdü aynı anda gösteriliyor.
- **Hizmetler (`/hizmetler`):** Her hizmette *"Bu yoksa ne oluyor?"*, *"Süre"*, *"Ne yapıyoruz"*, *"Elinize geçenler"* olmak üzere 4 yoğun metin katmanı var.
- **Ana Sayfa (`/`):** İtiraz cümleleri, dönen güven etiketleri, 6 yönlendirme kartı, FP·Engine temsili akışı, AR-GE listesi, 3 adımlı süreç, 4 ücretlendirme başlığı ve 9 SSS maddesi üst üste dizili.
- **Nasıl Çalışıyoruz (`/nasil-calisiyoruz`):** 6 rakam + 9 adım + aylık teslimat tablosu + 5 müşteri görevi + 90 gün planı.
- **Oyunlaştırmaya En Hazır 3 Mevcut Modül:**
  1. `FP·Engine` temsili izleme akışı (03:00–03:35: Bütçe akışı, Ölçüm, Çakışma, Maliyet, Kreatif yorgunluğu)
  2. `Reklam Sağlık Testi` (5 soru, ~1 dakika, 0–100 puan, yalnızca tarayıcıda hesaplanır)
  3. `SLA Rakamları` (Teklif `1g`, Ölçüm `3g`, Çekim `7 gün`, Kreatif onay `7g`, Yayın `1g`, Aylık rapor `5g`)

## 3. Hedef Mimari: 4 Etkileşimli Ofis İstasyonu
Sahnedeki tüm tıklanabilir (`raycast`) objeler yalnızca **4 istasyona** indirilecek; diğer mobilya/dekor öğeleri pasif kalacak.

1. **`meta` — Meta İstasyonu (Stüdyo / Telefon Masası):** 5 ikonlu otomatik akan şerit
2. **`google` — Google İstasyonu (Harita / Ekran Masası):** 4 ikonlu otomatik akan şerit
3. **`studio_ai` — Kreatif & AI İstasyonu (Kamera / Sunucu Rafı):** 4 ikonlu şerit + FP·Engine canlı mikro-ticker
4. **`quick_action` — Hızlı Test & İletişim (Resepsiyon / Kapı):** Reklam Sağlık Testi (`5 soru · 1 dk`) + WhatsApp + Ofis kartı

## 4. 13 Hizmetin Minimum Metin / İkon Eşleşmesi

| İstasyon | Gerçek Hizmet | Etiket (≤2 kelime) | Lucide İkon | Mikro-Rozetler (3 adet) |
| :--- | :--- | :--- | :--- | :--- |
| `meta` | Instagram Reklam Yönetimi | `IG Reklam` | `Instagram` | `9:16` · `Randevu` · `7g Onay` |
| `meta` | Facebook Reklam Yönetimi | `FB Reklam` | `Facebook` | `Form` · `Katalog` · `Advantage+` |
| `meta` | Yeniden Hedefleme | `Retargeting` | `Repeat2` | `Sıcak Kitle` · `Sepet` · `Dinamik` |
| `meta` | Ölçüm Altyapısı (Pixel & CAPI) | `Ölçüm / CAPI` | `Activity` | `Pixel` · `CAPI` · `3g Kurulum` |
| `meta` | Raporlama ve Analiz | `Raporlama` | `BarChart3` | `Pzt Özet` · `Aylık` · `20 dk` |
| `google` | Arama Ağı Reklamları | `Arama Ağı` | `Search` | `Niyet` · `Negatif` · `7g Plan` |
| `google` | Haritalar ve Yerel Görünürlük | `Haritalar` | `MapPin` | `Profil` · `QR Yorum` · `Yerel` |
| `google` | Performance Max ve YouTube | `PMax / YT` | `PlaySquare` | `5 Kanal` · `Sinyal` · `Dışlama` |
| `google` | Dönüşüm Takibi | `Dönüşüm` | `Target` | `GA4` · `Çağrı` · `3g Test` |
| `studio_ai` | Web Sitesi | `Web Sitesi` | `LayoutTemplate` | `7g Tek` · `14g Çok` · `KVKK` |
| `studio_ai` | İçerik ve Reels Üretimi | `Reels / Çekim` | `Clapperboard` | `3–4 Sa` · `Hook` · `AI Kurgu` |
| `studio_ai` | Sosyal Medya Yönetimi | `Sosyal Medya` | `CalendarRange` | `Vitrin` · `Takvim` · `Etkileşim` |
| `studio_ai` | Yapay Zekâ Asistanı & WhatsApp | `AI Asistan` | `BotMessageSquare` | `23:00+` · `DM/WA` · `Randevu` |

## 5. FP·Engine Durum Etiketleri (Gerçek Site Verisi)
- `Ölçüm Altyapısı` → **Aktif**
- `7/24 Reklam Otomasyonu` → **Geliştiriliyor**
- `Kreatif Yenileme` → **Geliştiriliyor**
- `Müşteri Rapor Paneli` → **Yakında**

> **Zorunlu doğruluk notları:**
> - FP·Engine akışındaki saatli olaylar gösteriliyorsa küçük bir ibareyle **"Temsili akış"** olduğu belirtilmeli.
> - Satış veya Google Haritalar 1. sıra garantisi **asla** yazılmamalı.
> - Reklam hesabı müşteriye ait, bütçe doğrudan Meta/Google'a ödenir.

## 6. Kabul Kriterleri (Definition of Done)
- [ ] 3D sahnede sabit yüzen metin etiketi (`CSS2DRenderer` / sürekli açık HTML overlay) sayısı = **0**.
- [ ] Tıklanabilir (`raycast`) istasyon sayısı = **4**.
- [ ] Popup içinde tam cümle/paragraf sayısı = **0**.
- [ ] Her hizmet ikonu en fazla **2 kelimelik** etiket + tıklandığında açılan **3 kısa rozet** gösterir.
- [ ] Otomatik akan ikon şeridi **hover/focus/tap** anında yumuşakça durur ve aktif ikon büyür (`scale`).
- [ ] `prefers-reduced-motion: reduce` aktifken otomatik akış durur, yatay kaydırma/dokunma çalışır.
- [ ] Popup `position: fixed` 2D HUD katmanındadır; 3D sahne ölçeğinden etkilenmez ve mobilde taşmaz.
