---
name: fp-office-ux
description: Refactor and simplify the Four Point Medya Three.js 3D office scene by removing floating label clutter, consolidating hotspots into 4 interactive stations, and presenting the 13 services in minimal-text, game-like auto-flowing interactive icon popups (HUD). Use whenever editing the 3D office, hotspots, camera focus transitions, service popups, FP·Engine ticker, or UI text density.
---

# FP Office UX — Three.js Sadeleştirme & Oyunsu İkon Popup Skilli

## Amaç
Four Point Medya'nın 3D ofis deneyimini **"az yazı, net odak, oyunsu HUD"** prensibiyle sadeleştirmek. Kullanıcının 3D sahne içinde metin okumaya zorlanmadan, yalnızca ikonlar, mikro-rozetler ve yumuşak hareketle 13 hizmeti keşfetmesini sağlamak.

## Sonradan verilen kararlar (2 Ocak 2027, aşağıdaki kurallardan önce gelir)
- Sayfa açılınca oyun doğrudan başlar. Kaydırınca sunum (sabit hikâye) başlar; "Oyuna gir" sunumda hep durur ve sahnede bir yere dokunmak oyuna sokar.
- Simge şeridi kısa kalır, ama hizmet seçilince açılan popup (`HizmetDetayi.tsx`) hizmeti madde madde anlatır: "popup içinde paragraf 0" kuralı burada geçmez. Her maddenin kendi sahnesi vardır (`HizmetFilmi.tsx`), sahneyi kaydırma ilerletir, ses açıksa okunur.
- Her maddenin altında o işin yapıldığı uygulamanın örnek ekranı durur (`UygulamaEkrani.tsx`): gerçek menü adları, "Örnek" etiketi, sonuç rakamı yok. Maddeler arasında boşluk bırakılmaz.
- Popup'ta yalnız sunumdaki erkek anlatıcı konuşur; kayıtlar `public/media/ada-ses/hizmet/<hizmet>-<adım>.mp3`, listesi `ada-ses.ts` içindeki `KAYITLI`.
- Ofise ilk girişte `Karsilama.tsx` 16 hizmeti madde madde gösterir.
- Telefonda uygulama gibi: oyuna girince sayfa kaymaz, tarayıcı izin verirse tam ekran açılır (`tam-ekran.ts`), popup ekranın tamamını kaplar. Yürütme kolu yoktur; yere dokununca yürünür.
- Her animasyon marka kimliğindedir. Renk: yalnız lacivert, mavi, gök, buz, krem, beyaz ve gri (olumlu mavi, olumsuz lacivert ya da gri; kırmızı, yeşil, hardal yok). 3B'de hareketli parçalar `RM` paletini (`kil.ts`) kullanır; tuğla ve yeşil yalnız binada, ağaçta ve mobilyada kalır. Hareket: `globals.css` içindeki `--ease-out-expo`, `--ease-yay`, `--ease-git` ve `--nabiz`; yeni eğri eklenmez.
- Oyunun arayüzü tek takımdır: sol üst durum (`OyunDurum.tsx`), sağ üst ses ve menü (`OyunMenu.tsx`; site bölümleri ve çıkış burada), ortada tek büyük "sıradaki adım" düğmesi, altta yalnız dört istasyon (`ZamanCizgisi.tsx`). Logolar aynı açık zeminde laciverttir; mavi yalnız "buradasınız" ve "şimdi bunu yapın" demektir. İstasyon ve hizmet adları simgenin altında yazar.
- Simgeler yuvarlak, tek set ve tek renktir; her araç kendi logosuyla görünür.

## Ne Zaman Kullanılır
- Three.js ofis sahnesinde karmaşa, üst üste binen etiket veya çok fazla tıklanabilir nesne düzeltilirken
- Hizmet popup/modal bileşeni yeniden tasarlanırken veya sıfırdan yazılırken
- Kamera odak geçişleri (`lerp`/GSAP), hotspot nabız halkaları veya FP·Engine ticker eklenirken
- Sitedeki yoğun metinler mikro-etiket/rozet formatına indirilirken

## Ne Zaman Kullanılmaz
- Backend, ödeme, form API veya SEO blog sayfalarında
- Tam kapsamlı yasal metinlerde (KVKK, Gizlilik, Çerez Politikası — bu metinler kısaltılmaz)

## Sert Tasarım Kuralları (Değiştirilemez)
1. **Sıfır sabit etiket:** 3D nesnelerin üzerinde sürekli görünen metin kutusu (`CSS2DRenderer`, `CSS3DRenderer`, Drei `<Html>` vb.) koyma. Her istasyon için yalnızca minimal, nabız atan bir nokta/halka (`pulse`) göster.
2. **4 istasyon sınırı:** Sadece `meta`, `google`, `studio_ai`, `quick_action` düğümlerini raycast listesinde tut. Dekoratif objelerin tamamını raycast dışına çıkar.
3. **Yazı bütçesi:**
   - İstasyon adı: en fazla **2 kelime**
   - İkon etiketi: en fazla **2 kelime**
   - Alt rozetler: hizmet başına en fazla **3 rozet** (her rozet maks. 2 kelime veya sayı+birim, ör. `3g Kurulum`, `9:16`, `23:00+`)
   - Popup içinde paragraf: **0**
4. **Oyunsu otomatik akış (Marquee / Orbit):**
   - Popup açıldığında ikonlar kesintisiz, sakin hızda (tam döngü ~22–32 sn) aksın.
   - `hover`, `focus-within`, `pointerdown` veya bir ikon seçiliyken akış yumuşakça dursun.
   - Seçili/hover ikon `scale(1.15)`–`scale(1.18)` büyüsün ve ince bir vurgu halkası göstersin.
   - `prefers-reduced-motion: reduce` açıkken otomatik animasyon kapalı gelsin.
5. **2D sabit HUD katmanı:** Hizmet popup'ını 3D sahnenin içine gömme. Masaüstünde alt-orta (`bottom: 24px`), mobilde alt sheet olarak `position: fixed` katmanda, `backdrop-filter: blur(14px)` cam panelde göster.
6. **Odak ve Derinlik:** Bir istasyona tıklandığında kamerayı önceden tanımlı temiz bir açıya yumuşakça kaydır (`lerp` veya GSAP), seçili olmayan istasyon noktalarını sönükleştir (`opacity: 0.25`).
7. **Doğruluk kuralı:** FP·Engine verisini "Temsili akış" olarak işaretle; satış veya Haritalar 1. sıra garantisi ekleme.

## Veri Kontratı (Tek Kaynak)
Hizmet verilerini dağınık JSX/HTML içine gömme; tek bir typed dosyada (ör. `src/data/fpServices.ts`) tut:

```ts
export type StationId = 'meta' | 'google' | 'studio_ai' | 'quick_action';

export interface ServiceNode {
  id: string;
  station: Exclude<StationId, 'quick_action'>;
  label: string;          // maks. 2 kelime
  icon: string;           // Lucide ikon adı
  badges: [string, string, string]; // tam 3 mikro-rozet
  sla?: string;           // ör. "3g", "7g", "1g"
  href?: string;          // isteğe bağlı detay linki
}

export interface OfficeStation {
  id: StationId;
  title: string;          // maks. 2 kelime
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  meshNameHint: string;   // sahnedeki anchor mesh adı
}
```

## Çalışma Akışı (Önce İncele, Sonra Değiştir)

### Adım 1: Mevcut Sahne Envanteri Çıkar (Kod Yazmadan Önce)
Repoyu tara ve kısa bir tablo ile raporla:
- Hangi dosyalar Three.js sahnesini, kamerayı, `raycaster`'ı ve popup UI'ı yönetiyor?
- Şu an kaç adet tıklanabilir obje/hotspot var?
- Şu an kaç adet sabit HTML/CSS2D etiket var?
- Mevcut popup'ta kaç kelime metin basılıyor?

### Adım 2: Temizlik & İstasyon Konsolidasyonu
- Gereksiz `CSS2DRenderer` / sürekli açık label bileşenlerini kaldır.
- Sahnedeki tıklanabilir mesh'leri 4 `StationId` grubuna eşle.
- Boşta kalan dekor objelerini raycast dizisinden çıkar.
- Her istasyon için kilitli `cameraPos` / `cameraTarget` + tek tıkla genel açıya dönüş (`Esc` veya dışarı tıklama) ekle.

### Adım 3: Otomatik Akan İkon Popup (HUD)
- Tek bir yeniden kullanılabilir popup bileşeni kur (`ServiceFlowHUD`).
- Şeridi kesintisiz döngü için çift kopya (`items + items`) veya transform tabanlı CSS marquee ile akıt; `animation-play-state: paused` ile hover/focus/seçili durumda durdur.
- İkon seçilince popup yüksekliğini patlatmadan aynı kompakt şeridin hemen altında yalnızca **3 mikro-rozet + 1 tekil CTA** (`WhatsApp`, `Testi Aç` veya `Detay`) göster.
- Klavye erişilebilirliği ekle (`Tab`, `Enter`, `Esc` ile kapatma, `aria-label`).

### Adım 4: FP·Engine Mikro-Ticker & SLA Rozetleri
- FP·Engine'in 03:00–03:35 olaylarını büyük bir panel yerine üst köşede **tek satırlık oyun HUD ticker** olarak döndür; yanında küçük `Temsili` rozeti olsun.
- 9 adımlı süreci uzun metin yerine tıklanınca açılan **5 ikonlu SLA rozet çubuğuna** indir:
  `Teklif 1g` · `Ölçüm 3g` · `Kreatif 7g` · `Yayın 1g` · `Rapor 5g`

## Kesin Yasaklar (Anti-Patterns)
- 3D nesnelerin üstüne uzun cümle, tooltip paragrafı veya kart yığmak
- Popup içine *"Bu yoksa ne oluyor?"* gibi uzun satış metinlerini olduğu gibi kopyalamak
- Hover sırasında durmayan hızlı kayan ikonlar (tıklamayı imkansızlaştırır)
- Aynı anda iki ayrı modal/popup açmak
- Mobil görünümde yatay taşma veya ekranın %50'sinden fazlasını kaplayan popup

## Teslim Öncesi Öz-Denetim
Değişiklikleri bitirdiğinde aşağıdakileri tek tek doğrula ve sonucu kısaca raporla:
- [ ] Sabit açık 3D etiket sayısı = `0`
- [ ] Aktif hotspot sayısı = `4`
- [ ] 13 hizmetin tamamı eksiksiz ve 2 kelimelik etiketle temsil edildi
- [ ] Popup içinde paragraf yok, her seçimde en fazla 3 rozet var
- [ ] Akış hover/tap/seçimde duruyor ve `prefers-reduced-motion` uyumlu
- [ ] `Esc` / kapat butonu ile kamera genel ofis açısına dönüyor
- [ ] Build/typecheck hatasız geçti
