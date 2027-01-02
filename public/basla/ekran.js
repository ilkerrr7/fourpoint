// Meta ekranlarının dokunulabilen örnekleri. Yazılar 2 Ocak 2027'de Türkçe Business Suite'ten alındı.
// Meta düğme adlarını değiştirirse yalnız bu dosya ve adimlar.js değişir.
export const KOD = "2197447680985518";
const h = (ic, sinif = "") => `<button type="button" class="hedef ${sinif}" data-dogru>${ic}</button>`;
const y = (ic, ipucu, sinif = "") => `<button type="button" class="${sinif}" data-ipucu="${ipucu}">${ic}</button>`;
const MENU = ["İşletme bilgileri", "Kişiler", "Ortaklar", "Sayfalar", "Reklam hesapları", "Instagram hesapları"];
const menu = (sec) => `<p class="e-b">Ayarlar</p><div class="e-menu">${MENU.map((m) => m === sec ? h(m) : y(m, `Aradığımız satır “${sec}”.`)).join("")}</div>`;
const ust = (ad, dugme = "") => `<div class="e-ust"><p class="e-b">${ad}</p>${dugme}</div>`;
const anahtar = (ad, ne, hal) => hal === "acik" ? `<div class="e-izin"><i class="an acik"></i><span><b>${ad}</b><small>${ne}</small></span></div>` : h(`<i class="an"></i><span><b>${ad}</b><small>${ne}</small></span>`, "e-izin");
const kutu = (ad, hal) => hal ? `<div class="e-sat"><i class="ku dolu"></i>${ad}</div>` : h(`<i class="ku"></i>${ad}`, "e-sat");
const tur = (L, acik) => `<div class="e-tur">${L.map(([ad, hedef]) => hedef ? h(ad) : `<span${ad === acik ? ' class="acik"' : ""}>${ad}</span>`).join("")}</div>`;
const SAYFA = ["İçerik, Mesajlar, Reklamlar, İstatistikler…", "Kısmi erişim (işletme araçları ve Facebook)"];

export const EKRAN = {
  ortak: [
    ["İşletmenizi seçin", "Linki açınca Meta işletmelerinizi listeler. Kendi işletmenize dokunun. Tek işletmeniz varsa bu ekran çıkmayabilir.", `<p class="e-b">İşletme Seçin</p>${h(`<i class="e-harf">S</i><span><b>Sizin işletmeniz</b><small>1 Reklam hesabı · 1 Sayfa</small></span>`, "e-kart")}`],
    ["Ortaklar bölümüne girin", "Link sizi çoğunlukla doğrudan buraya getirir. Gelmezse soldaki menüden “Ortaklar”ı seçin.", menu("Ortaklar")],
    ["Ekle’ye dokunun", "Mavi düğme sağ üsttedir.", ust("Ortaklar", h("+ Ekle", "e-mavi")) + `<p class="e-bos">Henüz ortak yok</p>`],
    ["İlk seçeneği seçin", "İki seçenek çıkar. Siz bize erişim veriyorsunuz, o yüzden ilki.", ust("Ortaklar", `<span class="e-mavi">+ Ekle</span>`) + `<div class="e-acilir">${h("<b>Bir ortağınıza varlıklarınıza erişim izni verin</b><small>Bir ortak ekleyin ve işletmenizin varlıklarını bu ortağa atayın.</small>")}${y("<b>Bir ortaktan varlıklarını size atamasını isteyin</b><small>Bir ortak ekleyin ve işletmenize varlıklar atamasını sağlayın.</small>", "Bu, sizin başkasından erişim istemeniz içindir. Bize erişim vermek için üstteki seçenek gerekiyor.")}</div>`],
    ["Kodumuzu yapıştırın", "Kodu aşağıdaki düğmeyle kopyalarsınız. Denemek için kutuya dokunun.", `<p class="e-b">Yeni bir ortak ekleyin</p><p class="e-k">Ortağın İşletme Kodunu Girin</p>${h("Ortağın İşletme Kodu", "e-giris")}<div class="e-alt"><span>İptal</span><span class="e-mavi sol">İleri</span></div>`],
    ["İleri’ye dokunun", "Kod girilince “İleri” düğmesi açılır. 16 rakamın tamam olduğuna bakın.", `<p class="e-b">Yeni bir ortak ekleyin</p><p class="e-k">Ortağın İşletme Kodunu Girin</p><p class="e-giris dolu">${KOD}</p><div class="e-alt"><span>İptal</span>${h("İleri", "e-mavi")}</div>`],
    ["Sayfanızı işaretleyin", "Instagram hesabınız sayfanıza bağlıysa altında adı yazar ve aynı izinleri alır. Yazmıyorsa soldaki “Instagram hesapları”ndan ayrıca işaretleyin.", `<p class="e-b">Varlıklar ve izinler atayın</p>${tur([["Facebook Sayfaları"], ["Reklam hesapları"], ["Instagram hesapları"]], "Facebook Sayfaları")}${kutu("<span><b>Sizin sayfanız</b><small>@hesabiniz bu izinleri paylaşıyor</small></span>")}`],
    ["Sayfa iznini açın", "“Kısmi erişim (işletme araçları ve Facebook)” başlığının altındaki anahtar yeter. “Tam erişim” vermeniz gerekmez.", `<p class="e-b">İzinler atayın</p><p class="e-k">${SAYFA[1]}</p>${anahtar(SAYFA[0], "Paylaşım, mesaj ve reklam işlerini yapabiliriz.")}<p class="e-k">Tam erişim</p>${y('<i class="an"></i><span><b>Her şey (hassas işlemler hariç)</b><small>Başkalarına erişim verme yetkisini de içerir.</small></span>', "Bu kadarına ihtiyacımız yok. Üstteki kısmi erişim yeterli.", "e-izin")}`],
    ["Reklam hesaplarına geçin", "Aynı pencerede, soldaki listeden. Reklam hesabınız yoksa burayı atlayabilirsiniz.", `<p class="e-b">Varlıklar ve izinler atayın</p>${tur([["Facebook Sayfaları"], ["Reklam hesapları", 1], ["Instagram hesapları"]])}${kutu("<span><b>Sizin sayfanız</b><small>İzin verildi</small></span>", 1)}`],
    ["Reklam hesabınızı işaretleyin", "Ad yerine uzun bir numara görebilirsiniz, normaldir.", `<p class="e-b">Varlıklar ve izinler atayın</p>${tur([["Facebook Sayfaları"], ["Reklam hesapları"], ["Instagram hesapları"]], "Reklam hesapları")}${kutu("<span><b>Sizin reklam hesabınız</b></span>")}`],
    ["Kampanya iznini açın", "Reklamları kurup düzenleyebiliriz. Kart ve ödeme ayarlarınız bu izne dahil değildir.", `<p class="e-b">İzinler atayın</p><p class="e-k">Kısmi erişim</p>${anahtar("Kampanyaları (reklamlar) yönetme", "Reklamlar oluşturma ve düzenleme, raporlara erişme")}`],
    ["Varlıkları ata’ya dokunun", "Son adım. Bu düğmeye basmadan hiçbir izin verilmiş olmaz.", `<p class="e-b">Varlıklar ve izinler atayın</p>${anahtar("Kampanyaları (reklamlar) yönetme", "Açık", "acik")}<div class="e-alt"><small>2 varlık seçildi</small>${h("Varlıkları ata", "e-mavi")}</div>`],
  ],
  ekle: [
    ["Sayfalar’ı açın", "Soldaki menüde “Hesaplar” başlığının altındadır.", menu("Sayfalar")],
    ["Ekle’ye dokunun", "Sayfanız bu listede zaten varsa Instagram’a geçin.", ust("Sayfa", h("+ Ekle", "e-mavi")) + `<p class="e-bos">Sayfanız listede yok</p>`],
    ["Mevcut sayfanızı ekleyin", "Yeni sayfa oluşturmayın, takipçileriniz eski sayfada kalır.", `<div class="e-acilir">${h("<b>Mevcut bir Facebook Sayfasını ekle</b>")}${y("<b>Bir Facebook Sayfasına paylaşılan erişim iste</b>", "Bu seçenek ajanslar içindir. Sayfa sizin, ilk seçeneği kullanın.")}${y("<b>Yeni bir Facebook Sayfası oluşturun</b>", "Sayfanız varsa yenisini açmayın. İlk seçenek mevcut sayfanızı ekler.")}</div>`],
    ["Instagram hesapları’nı açın", "Aynı menüde, biraz aşağıda.", menu("Instagram hesapları")],
    ["Ekle’ye dokunun", "Hesabınız listede varsa ve yanında “Giriş yapmalısın” yazmıyorsa bu iş tamamdır.", ust("Instagram Hesapları", h("+ Ekle", "e-mavi")) + `<p class="e-bos">Hesabınız listede yok</p>`],
    ["Instagram hesabı ekle’ye dokunun", "Sonra Instagram’ın kendi giriş ekranı açılır. Şifrenizi yalnız oraya yazın.", `<p class="e-b">Bir Instagram hesabı ekleyin</p><p class="e-uy">Bir işletme portfolyosuna sadece Instagram profesyonel hesapları eklenebilir.</p><div class="e-alt"><span>İptal</span>${h("Instagram hesabı ekle", "e-mavi")}</div>`],
  ],
};
