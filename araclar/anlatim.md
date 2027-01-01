# Sesli, kaydırdıkça ilerleyen anlatım

Bütün müşteri sayfalarında aynı motor: `public/marka/anlatim.js` ve `anlatim.css`. Kullanımı js dosyasının başında yazar. İlk örnek: `/teklif/piscespro-plan`.

- Sayfaya boş bir `<section id="adimlar">` ve başlatma düğmesi için bir kutu koyun, `Anlatim.kur({kok, davet, adimlar})` çağırın.
- Her adım: kısa ad, başlık, 20-30 kelimelik metin, ses kaydı ve süresi, görseli kuran `ciz`. Ekrandaki metin ile okunan metin aynıdır.
- Kaydırma tek zaman çizgisidir: ses çalarken sayfayı ses ilerletir, ses kapalıyken ziyaretçi.
- Tarayıcı izinsiz ses çalmaz: sayfa sessiz ilerler, ilk dokunuşta ses açılır.
- `blob:` ses kullanan şifreli sayfalarda CSP'de `media-src 'self' blob:` gerekir.
- Son adım seçenek sunar, satmaz: sözleşme uzamıyorsa bunu açıkça yazın, hiçbir seçeneği önceden işaretlemeyin.
