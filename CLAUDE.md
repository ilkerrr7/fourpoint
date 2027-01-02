@AGENTS.md

# Kalıcı etiketler

- `src/app/layout.tsx` kök metadata'sındaki `verification.other["facebook-domain-verification"]`
  Meta (Facebook) alan adı doğrulaması için KALICIDIR. Layout veya metadata düzenlemelerinde
  silinmez, taşınmaz, JS ile üretilmez; statik `<head>` içinde kalmalıdır
  (kontrol: `curl -s https://fourpointmedya.com | grep -o '<meta name="facebook-domain-verification"[^>]*>'`).

# Four Point Medya (3D Ofis)

## Bağlam
Bu proje `fourpointmedya.com` için sadeleştirilmiş Three.js 3D ofis ve etkileşimli hizmet keşif arayüzüdür.
Detaylı iş kuralları ve 13 hizmet eşleşmesi `FOURPOINT_REFACTOR_BRIEF.md` dosyasında; UI/3D uygulama standartları `.claude/skills/fp-office-ux/SKILL.md` skillindedir.

## Değişmez Kurallar
- Three.js ofis, hotspot, kamera veya popup dosyalarına dokunmadan önce `fp-office-ux` skillini uygula.
- Önce mevcut kodu incele ve neyi sileceğini/birleştireceğini raporla; ilgisiz dosyalara dokunma.
- 3D sahnede sabit yüzen metin etiketi bırakma; maksimum **4 etkileşimli istasyon** kullan.
- Hizmetleri paragraflarla değil, **otomatik akan ve üzerine gelince/dokununca duran ikon + maks. 2 kelime + 3 rozet** düzeniyle sun.
- Marka doğruluğu: FP·Engine örnek akışı **Temsili** olarak etiketlenir; satış veya Haritalar 1. sıra garantisi yazılmaz.

## Kullanıcı Tercihi
- Tüm metinler, etiketler ve raporlar **Türkçe** olur.
- Gereksiz açıklama ekleme; net dosya yolu, kısa özet ve doğrudan çalışan kod üret.

- Not (2 Ocak 2027): sitede 16 hizmet var. TikTok, YouTube ve E-ticaret de Kreatif & AI istasyonundadır; liste `src/lib/fpServices.ts` içindedir.
