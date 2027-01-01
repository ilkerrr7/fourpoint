// Hizmet sözleşmesinin metni, imza alanı ve belgenin görünüşü. Müşteri sayfası (sozlesme.js) ve CRM (panel/crm/yanit.js) aynı dosyayı kullanır.
// Fiyat, taraf bilgisi ve IBAN burada durmaz (depo herkese açık), şifreli plan dosyasından `v` ile gelir.
// İmzalanan kayıt metnin kendisini değil `v`yi ve metnin özetini taşır. Bu yüzden SABLON'daki bir sürüm yayına çıktıktan sonra DEĞİŞTİRİLMEZ; değişiklik yeni sürüm olarak eklenir.
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const kur = (n) => `${n.toLocaleString("tr-TR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })} TL`;
const gunYaz = (t) => new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${t}T12:00Z`));
const yuv = (n) => Math.round(n * 100) / 100;
export const ODEME = { kart6: "Kredi kartı, 6 taksit", kart3: "Kredi kartı, 3 taksit", kart1: "Kredi kartı, tek çekim", havale: "Havale veya EFT" };
/** kart6 -> 6, kart1 -> 1, havale -> 0 */
export const taksit = (o) => Number(/^kart(\d+)$/.exec(o)?.[1] ?? 0);
/** Müşteriye açılan ödeme seçenekleri. Fiyat hepsinde aynıdır, taksit yalnız 2 ve 3 ayda vardır. Ödeme sunucusu da yalnız bunları kabul eder. */
export const odemeler = (S, ay) => (S.odemeler ?? ["kart6", "kart3", "kart1", "havale"]).filter((k) => ODEME[k] && (ay > 1 || taksit(k) < 2));
/** Süre seçiminin hesabı. `liste` paketin gerçek aylık ücretidir, sadakat indirimi (`sure`) yalnız onun üzerinden hesaplanır.
 *  `giris`: { fiyat, son, uzun } müşteriye özel ilk ay fiyatı, `son` gününe kadar geçerli. uzun: true ise 2 ve 3 ayda da ilk ay bu fiyattandır. KDV en son eklenir. */
export function hesap(s, ay) {
  const ind = s.sure.find(([a]) => a === ay)[1], g = s.giris && s.gun <= s.giris.son && (ay === 1 || s.giris.uzun) ? s.giris.fiyat : null, aylik = (s.liste * (100 - ind)) / 100;
  const aylar = Array.from({ length: ay }, (_, i) => (i === 0 && g != null ? g : aylik)), ara = yuv(aylar.reduce((a, b) => a + b, 0)), kdvli = (n) => yuv(n * (1 + s.kdv / 100)), toplam = kdvli(aylar.reduce((a, b) => a + b, 0));
  return { ay, ind, giris: g, kdvli, aylik, aylar, ara, kdv: yuv(toplam - ara), toplam, gercek: kdvli(s.liste * ay), /** k. aydan sonra kalan ayların KDV dahil bedeli */ kalan: (k) => kdvli(aylar.slice(k).reduce((a, b) => a + b, 0)) };
}

/** Müşteriye sunulan hâl. `teyit: false` iken paketin gerçek fiyatı müşteriyle konuşulmamıştır: yalnız anlaşılan ilk ay görünür, 2 ve 3 ay ön izlemede kalır.
 *  Sayfa ve ödeme sunucusu (araclar/odeme) aynı kuralı buradan okur, çekilen tutar sayfadakiyle hep aynı olur. */
export const sunulanHal = (S, onizle) => (S.teyit === false && !onizle ? { ...S, liste: S.giris.fiyat, giris: null, ozel: S.giris, sure: [[1, 0]], oneri: 1, aylar: S.aylar.slice(0, 1) } : S);

const SABLON = {
  "2027-01"(v) {
    const B = [], h = hesap(v, v.ay), n = v.ay, A = v.ajans, M = v.musteri; let m = 0, f = 0;
    const Mad = (x) => { m++; f = 0; B.push(["h", `Madde ${m}. ${x}`]); }, F = (x) => { f++; B.push(["f", `${m}.${f}`, x]); }, L = (x) => B.push(["l", x]), T = (x, bas) => B.push(["t", x, !!bas]);
    Mad("Taraflar");
    T([["Hizmet veren (“Ajans”)", A.unvan], ["Yetkili", A.yetkili], ["Vergi dairesi ve no", A.vergi], ["Adres", A.adres], ["Telefon ve e-posta", A.iletisim]]);
    T([["Hizmet alan (“Müşteri”)", M.unvan], ["Yetkili", M.yetkili], ["Vergi dairesi ve no", M.vergi], ["Adres", M.adres], ["Telefon ve e-posta", M.iletisim]]);
    F("Müşteri bu hizmeti ticari veya mesleki amaçla alır. İmzalayan kişiler, temsil ettikleri tarafı bağlamaya yetkili olduklarını beyan eder.");
    Mad("Hizmet"); F(`Ajans, Müşteri’ye ${n} ay boyunca şu işleri yapar:`); L(v.kapsam);
    F("Her ayın iş listesi bu Sözleşme’nin Ek 1’indedir. Müşteri listeyi imzadan önce ay ay onaylamıştır.");
    if (v.aylar.some((a) => a.ek?.length)) F("Ek 1’de bir ay için “eklenen” olarak yazılan hizmetler, o aydan sözleşmenin sonuna kadar ilk ayın hizmetlerine ek olarak verilir. Bunlar için ayrıca ücret alınmaz.");
    if (v.sinirsiz) {
      F("Instagram, Facebook ve Google için gereken reklam, paylaşım, hikâye, video kurgusu ve profil işlerinde adet sınırı yoktur. Ek 1’deki haftalık sayılar en az verilecek olandır. Ne kadar fazlasının gerektiğini taraflar her hafta plan sayfasında birlikte belirler, işler bu sırayla hazırlanır.");
      F("Adet sınırının olmaması çekimi, reklam bütçesini ve üçüncü kişilere ödenen ücretleri (oyuncu, mekân, lisans, alan adı gibi) kapsamaz. Instagram, Facebook ve Google dışındaki işler, fiyatı önceden yazılı bildirilip Müşteri onaylarsa ayrıca yapılır. Her iş için iki düzeltme hakkı vardır.");
    } else F("Listede olmayan işler, fiyatı önceden yazılı bildirilip Müşteri onaylarsa ayrıca yapılır. Her iş için iki düzeltme hakkı vardır.");
    F("Çekimi Müşteri yapar. Ajans ne çekileceğini yazar, gelen görüntüyü kurgular ve yayına hazırlar.");
    Mad("Çalışma düzeni");
    F("Plan haftalık yürür. Ajans gelecek haftanın bütçe önerisini ve içeriklerini her cuma Müşteri’nin plan sayfasına koyar. Müşteri sayfadan ya da WhatsApp’tan onaylar.");
    F("Ajans, Müşteri’nin onayı olmadan Müşteri adına içerik, reklam veya yorum yanıtı yayınlamaz.");
    Mad("Süre ve başlangıç");
    F("Sözleşme, iki tarafın imzası ve bedelin ödenmesiyle yürürlüğe girer. Kartla taksitli ödemede bedel, kart işleminin yapıldığı gün ödenmiş sayılır.");
    F(`Hizmet ödeme günü başlar ve ${n} ay sürer. Kendiliğinden yenilenmez; devam etmek için yeni sözleşme yapılır.`);
    Mad("Bedel ve ödeme");
    T([["Paketin gerçek aylık ücreti", kur(h.kdvli(v.liste))], ...h.aylar.map((x, i) => [`${i + 1}. ay`, `${kur(h.kdvli(x))}${i === 0 && h.giris != null ? ", Müşteri’ye özel giriş fiyatı" : h.ind ? `, %${h.ind} sadakat indirimli` : ""}`]), ["Ödenecek toplam", kur(h.toplam)], [`Toplamın içindeki KDV (%${v.kdv})`, kur(h.kdv)], ["Ödeme", taksit(v.odeme) > 1 ? `${ODEME[v.odeme]}, taksit başına ${kur(yuv(h.toplam / taksit(v.odeme)))}` : ODEME[v.odeme]]]);
    F(`Bu Sözleşme’deki bütün tutarlara %${v.kdv} KDV dahildir.`);
    if (h.giris != null) F(`Giriş fiyatı yalnızca ilk hizmet ayı içindir ve bir kez uygulanır.${v.hediye?.length ? " İlk ay şu işler için ayrıca ücret alınmaz; sonraki aylarda bunlar paket ücretine dahildir:" : ""}`);
    if (h.giris != null && v.hediye?.length) L(v.hediye);
    if (h.ind) F("Sadakat indirimi, paketin gerçek aylık ücreti üzerinden hesaplanır.");
    F("Bedel, imzadan sonra 3 iş günü içinde ödenir.");
    if (v.odeme === "havale") F(`Hesap sahibi ${A.hesap}, IBAN ${A.iban}. Açıklamaya ${v.no} yazılır.`);
    else F("Kart işleminin komisyonu Ajans’a aittir; Müşteri’den komisyon veya vade farkı alınmaz. Kart bilgisi yalnızca ödeme kuruluşu PayTR’nin sayfasına girilir, Ajans kart bilgisini görmez ve saklamaz.");
    F("Ajans, yasal süresi içinde Müşteri adına fatura düzenler.");
    F("Reklam bütçesi bu bedele dahil değildir. Müşteri bütçeyi doğrudan reklam platformuna öder. Ajans, Müşteri’nin onayladığı haftalık bütçeyi aşmaz.");
    Mad("Rapor");
    F("Ajans her hafta plan sayfasında harcamayı, yazan kişi sayısını ve sonraki haftanın önerisini gösterir. Her hizmet ayının bitiminden sonra 5 iş günü içinde yazılı aylık raporu gönderir.");
    F("Randevu ve satış sayısını Müşteri bildirir. Raporda hata varsa Ajans, bildirimden sonra 3 iş günü içinde düzeltir.");
    Mad("İşletmenin itibarı");
    F("Ajans sahte yorum, sahte takipçi, gerçek dışı iddia veya başkasına ait içerik kullanmaz. İnsandan ayırt edilemeyen yapay zekâ karakteri kullanılırsa bunu açıkça belirtir.");
    F("Ajans’ın hatasıyla yanlış veya itibarı zedeleyen bir içerik yayınlanırsa Ajans, öğrendiği anda, en geç 1 iş günü içinde içeriği kaldırır ve ücretsiz düzeltir."); v.itibar.forEach(F);
    Mad("Müşteri’nin sorumlulukları");
    F("Müşteri hesap erişimlerini, doğru ve güncel bilgileri sağlar, onaylarını 2 iş günü içinde verir. Müşteri’den kaynaklanan gecikme süresince Ajans gecikmiş sayılmaz.");
    F("Müşteri, verdiği görüntü, müzik ve bilgilerin kullanım hakkına ve çalışanları ile müşterilerinden alınması gereken izinlere sahip olduğunu kabul eder.");
    F("Reklam hesabı, sayfa, alan adı ve müşteri listesi Müşteri’ye aittir. Ajans şifre istemez, platformun iş ortağı erişimini kullanır.");
    Mad("Sonuç ve sorumluluk");
    F("Sonuç; bütçe, rekabet, fiyat ve platform kararlarına da bağlıdır. Ajans özenle çalışmayı üstlenir, belirli bir satış, müşteri veya sıralama garantisi vermez.");
    F("Her taraf kendi kusuruyla verdiği doğrudan zararı karşılar. Ajans’ın hafif kusurundan doğan sorumluluğu paketin gerçek aylık ücretiyle sınırlıdır. Kast ve ağır kusurda, ayrıca kanunun sınırlamaya izin vermediği hâllerde bu sınır uygulanmaz.");
    Mad("Gizlilik ve kişisel veriler");
    F("Taraflar birbirlerinin ticari bilgilerini gizli tutar. Bu yükümlülük Sözleşme bittikten sonra da sürer.");
    F("Müşteri’nin müşterilerine ait verilerde Müşteri veri sorumlusu, Ajans veri işleyendir. Ajans bu verileri yalnızca Müşteri’nin talimatıyla ve bu hizmet için işler, güvenliğini sağlar, bir ihlali öğrendiğinde gecikmeden bildirir.");
    F("Aydınlatma, gereken açık rıza, yurt dışına aktarım şartları ve ticari ileti onayları (İYS dahil) konusunda veri sorumlusunun yükümlülükleri Müşteri’ye aittir.");
    F("Sözleşme bitince Ajans erişimlerini aynı gün kaldırır, verileri Müşteri’ye teslim eder ve kanunen saklaması gerekmeyenleri 30 gün içinde siler.");
    Mad("İçeriklerin hakları");
    F("Ajans, bedeli ödenen içerikleri çoğaltma, yayma, temsil, umuma iletme ve işleme haklarını, Müşteri’nin kendi işletmesi için süresiz ve yer sınırı olmadan kullanması için vermeyi taahhüt eder. Haklar, her dönemin teslim listesinin yazılı ve imzalı olarak verilmesiyle Müşteri’ye geçer.");
    F("Ajans yaptığı işi, Müşteri yazılı olarak itiraz etmedikçe referans gösterebilir. Kişilerin göründüğü içerikler için ayrıca o kişinin izni gerekir.");
    Mad("Erken sona erme");
    F(`Taraflardan her biri Sözleşme’yi her zaman yazılı bildirimle sona erdirebilir.${n > 1 ? "" : " Cayma bedeli yoktur."}`);
    if (n > 1) {
      F("Müşteri erken ayrılırsa kullandığı ayların bedelini öder. Başlamış ay tam sayılır.");
      F(`Müşteri ilk 90 günde ayrılırsa ayrıca, kullanmadığı ayların KDV dahil bedeli üzerinden %${v.cayma} oranında cayma bedeli öder. Bu bedel, zamansız ayrılma nedeniyle Ajans’ın ayırdığı ekip ve planlama giderinin karşılığıdır. İlk 90 gün, ilk üç hizmet ayı olarak hesaplanır.`);
      F("Ödenen tutarın kullanılmayan aylara ait kalanı iade edilir (tutarlar KDV dahildir):");
      T([["Ayrılma zamanı", "Cayma bedeli", "Müşteri’ye iade"], ...Array.from({ length: n - 1 }, (_, i) => { const kalan = h.kalan(i + 1), c = yuv((kalan * v.cayma) / 100); return [`${i + 1}. ay içinde`, kur(c), kur(yuv(kalan - c))]; })], true);
      F(`${n}. ay başladıktan sonra ayrılmada cayma bedeli alınmaz, iade de yapılmaz.`);
    } else F("Müşteri ay içinde ayrılırsa başlamış ayın bedelini öder; bu nedenle iade yapılmaz.");
    F("Ajans ayrılırsa veya Müşteri, Ajans’ın 7 gün içinde gidermediği bir aykırılık nedeniyle ayrılırsa, verilmeyen günlerin bedeli iade edilir ve cayma bedeli alınmaz. Müşteri’nin diğer haklı sebeplerle ayrılmasında da cayma bedeli alınmaz.");
    F("İade, sona ermeden sonra 14 gün içinde ödemenin yapıldığı yolla yapılır.");
    Mad("Bildirimler");
    F("Günlük iletişim ve onaylar plan sayfası, e-posta veya WhatsApp ile yapılabilir ve delil olarak kullanılabilir. Temerrüt ve sona erdirme bildirimleri noter, taahhütlü mektup veya güvenli elektronik imzalı KEP ile yapılır.");
    Mad("Uyuşmazlık");
    F("Türk hukuku uygulanır. Her iki taraf da tacir ise İstanbul Mahkemeleri ve İcra Daireleri, değilse kanunen yetkili yerler yetkilidir. Zorunlu arabuluculuk kuralları saklıdır.");
    F("Damga vergisini taraflar yarı yarıya karşılar. Değişiklikler ancak iki tarafın imzaladığı belgeyle yapılır.");
    Mad("İmza");
    F("Taraflar Sözleşme’yi Müşteri’ye özel plan sayfasında ekrana çizdikleri imzayla onaylar. Bu imza, 5070 sayılı Kanun’daki güvenli elektronik imza değildir; taraflar ekran kaydının delil olarak kullanılacağını kabul eder. Taraflardan biri isterse aynı metin kâğıda basılıp elle de imzalanır.");
    B.push(["ek", "Ek 1. Ay ay yapılacak işler"]);
    v.aylar.forEach((a, i) => { B.push(["h", `${i + 1}. ay: ${a.ad}`]); L(a.is); if (a.ek?.length) { B.push(["p", "Bu aydan itibaren eklenen ve sözleşme sonuna kadar süren hizmetler:"]); L(a.ek); } B.push(["p", `Müşteri’den beklenen: ${a.siz}`]); if (a.not) B.push(["p", `Müşteri’nin notu: ${a.not}`]); });
    if (v.aylar.some((a) => a.not)) B.push(["p", "Müşteri’nin notları, Ajans’ın imzasıyla kabul edilmiş sayılır."]);
    return B;
  },
  // Bilgilendirme kanalı (reklamsız): kısa video hazırlama ve yayın. Sağlık çalışanının tanıtım kurallarına göre yazıldı. Fiyat girilmemişse (liste boş) tutarlar noktalı çıkar.
  "2027-01-kanal"(v) {
    const B = [], n = v.ay, A = v.ajans, M = v.musteri, bos = !v.liste, h = hesap({ ...v, liste: v.liste || 0 }, n), K = (x) => (bos ? "………… TL" : kur(x)); let m = 0, f = 0;
    const Mad = (x) => { m++; f = 0; B.push(["h", `Madde ${m}. ${x}`]); }, F = (x) => { f++; B.push(["f", `${m}.${f}`, x]); }, L = (x) => B.push(["l", x]), T = (x, bas) => B.push(["t", x, !!bas]);
    Mad("Taraflar");
    T([["Hizmet veren (“Ajans”)", A.unvan], ["Yetkili", A.yetkili], ["Vergi dairesi ve no", A.vergi], ["Adres", A.adres], ["Telefon ve e-posta", A.iletisim]]);
    T([["Hizmet alan (“Müşteri”)", M.unvan], ["İmzalayan", M.yetkili], ["Vergi dairesi ve no", M.vergi], ["Adres", M.adres], ["Telefon ve e-posta", M.iletisim]]);
    F("Müşteri bu hizmeti mesleki amaçla alır. İmzalayan kişiler, temsil ettikleri tarafı bağlamaya yetkili olduklarını beyan eder.");
    Mad("Hizmet"); F(`Ajans, Müşteri’nin bilgilendirme kanalı için ${n} ay boyunca şu işleri yapar:`); L(v.kapsam);
    F("Her ayın iş listesi bu Sözleşme’nin Ek 1’indedir. Müşteri listeyi imzadan önce ay ay onaylamıştır.");
    if (v.aylar.some((a) => a.ek?.length)) F("Ek 1’de bir ay için “eklenen” olarak yazılan hizmetler, o aydan sözleşmenin sonuna kadar ilk ayın hizmetlerine ek olarak verilir. Bunlar için ayrıca ücret alınmaz.");
    F("Listede olmayan işler, fiyatı önceden yazılı bildirilip Müşteri onaylarsa ayrıca yapılır. Her video için iki düzeltme hakkı vardır.");
    F("Çekimi Müşteri yapar. Ajans ne çekileceğini yazar, gelen görüntüyü kurgular ve yayına hazırlar.");
    Mad("Onay ve yayın");
    F("Ajans gelecek haftanın videolarını plan sayfasına koyar. Müşteri sayfadan ya da WhatsApp’tan onaylar. Ajans, onaylanmayan videoyu, metni veya yorum yanıtını yayınlamaz.");
    F("Çekim veya onay gecikirse yayın günü aynı süre kadar kayar. Ajans’tan kaynaklanan gecikmede eksik kalan video, Sözleşme süresi dolsa da ayrıca ücret alınmadan tamamlanır.");
    Mad("Sağlık bilgisi ve tanıtım kuralları"); v.itibar.forEach(F);
    F("Sağlık bilgisinin doğruluğundan ve mesleki onayından Müşteri, Ajans’ın eklediği yazı ve görselin onaylanan metne uygunluğundan Ajans sorumludur.");
    F("Taraflardan biri bir içeriğin mevzuata aykırı olabileceğini bildirirse içerik yayınlanmaz, yayındaysa en geç 1 iş günü içinde kaldırılır. Her taraf kendi kusurundan doğan idari yaptırımdan sorumludur.");
    Mad("Süre ve başlangıç");
    F("Sözleşme, iki tarafın imzası ve bedelin ödenmesiyle yürürlüğe girer. Kartla taksitli ödemede bedel, kart işleminin yapıldığı gün ödenmiş sayılır.");
    F(`Hizmet ödeme günü başlar ve ${n} ay sürer. Kendiliğinden yenilenmez; devam etmek için yeni sözleşme yapılır.`);
    Mad("Bedel ve ödeme");
    T([["Paketin gerçek aylık ücreti", K(h.kdvli(v.liste || 0))], ...h.aylar.map((x, i) => [`${i + 1}. ay`, `${K(h.kdvli(x))}${i === 0 && h.giris != null ? ", Müşteri’ye özel giriş fiyatı" : h.ind ? `, %${h.ind} sadakat indirimli` : ""}`]), ["Ödenecek toplam", K(h.toplam)], [`Toplamın içindeki KDV (%${v.kdv})`, K(h.kdv)], ["Ödeme", taksit(v.odeme) > 1 ? `${ODEME[v.odeme]}, taksit başına ${K(yuv(h.toplam / taksit(v.odeme)))}` : ODEME[v.odeme]]]);
    F(`Bu Sözleşme’deki bütün tutarlara %${v.kdv} KDV dahildir.`);
    if (h.giris != null) F(`Giriş fiyatı yalnızca ilk hizmet ayı içindir ve bir kez uygulanır.${v.hediye?.length ? " İlk ay şu işler için ayrıca ücret alınmaz; sonraki aylarda bunlar paket ücretine dahildir:" : ""}`);
    if (h.giris != null && v.hediye?.length) L(v.hediye);
    if (h.ind) F("Sadakat indirimi, paketin gerçek aylık ücreti üzerinden hesaplanır.");
    F("Bedel, imzadan sonra 3 iş günü içinde ödenir.");
    if (v.odeme === "havale") F(`Hesap sahibi ${A.hesap}, IBAN ${A.iban}. Açıklamaya ${v.no} yazılır.`);
    else F("Kart işleminin komisyonu Ajans’a aittir; Müşteri’den komisyon veya vade farkı alınmaz. Kart bilgisi yalnızca ödeme kuruluşu PayTR’nin sayfasına girilir, Ajans kart bilgisini görmez ve saklamaz.");
    F("Ajans, yasal süresi içinde Müşteri adına fatura düzenler.");
    Mad("Rapor ve sonuç");
    F("Ajans her hafta plan sayfasında videoların izlenme sayısını gösterir, her hizmet ayının bitiminden sonra 5 iş günü içinde yazılı özet gönderir.");
    F("İzlenme, konuya ve platform kararlarına da bağlıdır. Ajans özenle çalışmayı üstlenir, belirli bir izlenme, abone veya danışan sayısı garantisi vermez. Sahte izlenme, takipçi veya yorum kullanmaz.");
    F("Her taraf kendi kusuruyla verdiği doğrudan zararı karşılar. Ajans’ın hafif kusurundan doğan sorumluluğu paketin gerçek aylık ücretiyle sınırlıdır. Kast ve ağır kusurda, ayrıca kanunun sınırlamaya izin vermediği hâllerde bu sınır uygulanmaz.");
    Mad("Hesaplar ve içeriklerin hakları");
    F("Kanal ve sosyal medya hesapları Müşteri’nin e-postasıyla açılır ve Müşteri’ye aittir. Ajans şifre istemez, platformun yetkili erişimini kullanır.");
    F("Müşteri’nin adı, yüzü ve sesi yalnızca bu hizmet için ve onaylanan videolarda kullanılır. Ajans bunlardan yapay zekâ ile yeni görüntü veya ses üretmez.");
    F("Ajans, bedeli ödenen içerikleri çoğaltma, yayma, temsil, umuma iletme ve işleme haklarını, Müşteri’nin kendi kanalları için süresiz ve yer sınırı olmadan kullanması için vermeyi taahhüt eder. Haklar, her dönemin teslim listesinin yazılı ve imzalı olarak verilmesiyle Müşteri’ye geçer.");
    F("Ajans yaptığı işi ancak Müşteri’nin yazılı izniyle referans gösterebilir.");
    Mad("Gizlilik ve kişisel veriler");
    F("Taraflar birbirlerinin ticari bilgilerini gizli tutar. Bu yükümlülük Sözleşme bittikten sonra da sürer.");
    F("Müşteri, danışanlarının adını, sağlık bilgisini veya görüntüsünü Ajans’a göndermez. Yanlışlıkla gönderilirse Ajans öğrendiği anda siler ve Müşteri’ye haber verir.");
    F("Yorum yazan kişilerin verilerinde Müşteri veri sorumlusu, Ajans veri işleyendir. Ajans bu verileri yalnızca Müşteri’nin talimatıyla ve bu hizmet için kullanır.");
    F("Sözleşme bitince Ajans erişimlerini aynı gün kaldırır, ham görüntüleri Müşteri’ye teslim eder ve kanunen saklaması gerekmeyenleri 30 gün içinde siler.");
    Mad("Erken sona erme");
    F(`Taraflardan her biri Sözleşme’yi her zaman yazılı bildirimle sona erdirebilir.${n > 1 ? "" : " Cayma bedeli yoktur."}`);
    if (n > 1) {
      F("Müşteri erken ayrılırsa kullandığı ayların bedelini öder. Başlamış ay tam sayılır.");
      F(`Müşteri ilk 90 günde ayrılırsa ayrıca, kullanmadığı ayların KDV dahil bedeli üzerinden %${v.cayma} oranında cayma bedeli öder. Bu bedel, zamansız ayrılma nedeniyle Ajans’ın ayırdığı ekip ve planlama giderinin karşılığıdır. İlk 90 gün, ilk üç hizmet ayı olarak hesaplanır.`);
      F("Ödenen tutarın kullanılmayan aylara ait kalanı iade edilir (tutarlar KDV dahildir):");
      T([["Ayrılma zamanı", "Cayma bedeli", "Müşteri’ye iade"], ...Array.from({ length: n - 1 }, (_, i) => { const kalan = h.kalan(i + 1), c = yuv((kalan * v.cayma) / 100); return [`${i + 1}. ay içinde`, K(c), K(yuv(kalan - c))]; })], true);
      F(`${n}. ay başladıktan sonra ayrılmada cayma bedeli alınmaz, iade de yapılmaz.`);
    } else F("Müşteri ay içinde ayrılırsa başlamış ayın bedelini öder; bu nedenle iade yapılmaz.");
    F("Mevzuat değişikliği veya yetkili makam kararıyla yayın yapılamaz hâle gelirse Sözleşme cayma bedeli olmadan sona erer, verilmeyen hizmetin bedeli iade edilir.");
    F("Ajans ayrılırsa veya Müşteri, Ajans’ın 7 gün içinde gidermediği bir aykırılık nedeniyle ayrılırsa, verilmeyen günlerin bedeli iade edilir ve cayma bedeli alınmaz. Müşteri’nin diğer haklı sebeplerle ayrılmasında da cayma bedeli alınmaz.");
    F("İade, sona ermeden sonra 14 gün içinde ödemenin yapıldığı yolla yapılır.");
    Mad("Bildirimler ve uyuşmazlık");
    F("Günlük iletişim ve onaylar plan sayfası, e-posta veya WhatsApp ile yapılabilir ve delil olarak kullanılabilir. Temerrüt ve sona erdirme bildirimleri noter, taahhütlü mektup veya güvenli elektronik imzalı KEP ile yapılır.");
    F("Türk hukuku uygulanır. Her iki taraf da tacir ise İstanbul Mahkemeleri ve İcra Daireleri, değilse kanunen yetkili yerler yetkilidir. Zorunlu arabuluculuk kuralları saklıdır.");
    F("Damga vergisini taraflar yarı yarıya karşılar. Değişiklikler ancak iki tarafın imzaladığı belgeyle yapılır.");
    Mad("İmza");
    F("Taraflar Sözleşme’yi Müşteri’ye özel plan sayfasında ekrana çizdikleri imzayla onaylar. Bu imza, 5070 sayılı Kanun’daki güvenli elektronik imza değildir; taraflar ekran kaydının delil olarak kullanılacağını kabul eder. Taraflardan biri isterse aynı metin kâğıda basılıp elle de imzalanır.");
    B.push(["ek", "Ek 1. Ay ay yapılacak işler"]);
    v.aylar.forEach((a, i) => { B.push(["h", `${i + 1}. ay: ${a.ad}`]); L(a.is); if (a.ek?.length) { B.push(["p", "Bu aydan itibaren eklenen ve sözleşme sonuna kadar süren hizmetler:"]); L(a.ek); } B.push(["p", `Müşteri’den beklenen: ${a.siz}`]); if (a.not) B.push(["p", `Müşteri’nin notu: ${a.not}`]); });
    if (v.aylar.some((a) => a.not)) B.push(["p", "Müşteri’nin notları, Ajans’ın imzasıyla kabul edilmiş sayılır."]);
    return B;
  },
};
export const SURUM = "2027-01";
export const bloklar = (v) => SABLON[v.sablon](v);
/** Metnin özeti: imzadan sonra metnin değişmediğini gösterir. */
export const metinOzet = async (v) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(bloklar(v)))))].map((b) => b.toString(16).padStart(2, "0")).join("");

/* ---------- imza: parmakla ya da fareyle çizilir, çizgiler nokta listesi olarak saklanır (600 x 200) ---------- */
const yol = (C) => C.map((c) => (c.length < 4 ? `M${c[0]} ${c[1]}h.1` : `M${c[0]} ${c[1]}L${c.slice(2).join(" ")}`)).join("");
export const imzaSvg = (C) => `<svg viewBox="0 0 600 200" role="img" aria-label="İmza"><path d="${yol(C)}" fill="none" stroke="#0B1424" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export function imzaAlani(kutu, degisti = () => {}) {
  let C = [], ciz = null; kutu.innerHTML = `<svg viewBox="0 0 600 200" aria-hidden="true"><path fill="none" stroke="#0B1424" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`; const s = kutu.firstChild, p = s.firstChild, boya = () => p.setAttribute("d", yol(C));
  const nokta = (e) => { const k = s.getBoundingClientRect(); return [Math.round(Math.max(0, Math.min(600, ((e.clientX - k.left) / k.width) * 600))), Math.round(Math.max(0, Math.min(200, ((e.clientY - k.top) / k.height) * 200)))]; };
  kutu.onpointerdown = (e) => { e.preventDefault(); kutu.setPointerCapture(e.pointerId); ciz = nokta(e); C.push(ciz); boya(); };
  kutu.onpointermove = (e) => { if (!ciz || C.flat().length > 800) return; const [x, y] = nokta(e); if (Math.hypot(x - ciz.at(-2), y - ciz.at(-1)) < 8) return; ciz.push(x, y); boya(); };
  kutu.onpointerup = kutu.onpointercancel = () => { if (ciz) { ciz = null; degisti(); } };
  return { al: () => C, sil() { C = []; boya(); degisti(); }, /** Tek nokta ya da kısa bir çizik imza sayılmaz. */ dolu: () => C.reduce((a, c) => { for (let i = 2; i < c.length; i += 2) a += Math.hypot(c[i] - c[i - 2], c[i + 1] - c[i - 1]); return a; }, 0) > 180 };
}

/* ---------- belge ---------- */
const STIL = `<style>.blg{background:#fff;color:#0B1424;font-size:15px;line-height:1.55}.blg h3{font-size:22px;line-height:1.25;margin:0 0 4px}.blg h4{font-size:16px;font-weight:600;margin:22px 0 6px}.blg .f{display:grid;grid-template-columns:44px minmax(0,1fr);margin:5px 0}.blg .f span{color:#1F63E6;font-weight:500}.blg p{margin:6px 0}.blg ul{list-style:disc;padding:0 0 0 62px;margin:4px 0}.blg table{color:#0B1424;display:table;table-layout:fixed;width:100%;border-collapse:collapse;margin:10px 0}.blg td,.blg th{border:1px solid #C5CCD6;padding:7px 10px;text-align:left;vertical-align:top;overflow-wrap:anywhere;font-weight:400}.blg th{font-weight:600}.blg .iki td:first-child{width:36%}.blg .im{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:28px;break-inside:avoid}.blg .im>div{border-top:2px solid #0B1424;padding-top:8px}.blg .im svg{display:block;width:100%;max-width:280px;height:auto}.blg .oz{font-size:14px;color:#4A5568;overflow-wrap:anywhere}@media(max-width:560px){.blg ul{padding-left:22px}.blg .f{grid-template-columns:38px minmax(0,1fr)}.blg .im{gap:16px}}
#baski{display:none}@media print{body.baski>*:not(#baski){display:none!important}body.baski{padding:0!important;background:#fff!important}body.baski #baski{display:block}.blg{font-size:10.5pt}.blg h4{break-after:avoid}.blg tr{break-inside:avoid}@page{margin:16mm}}</style>`;
const zamanYaz = (z) => new Date(z).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
/** `im.musteri` ve `im.ajans`: { imza, zaman, ad } */
export function belge(v, im = {}, ozet = "") {
  const sat = (x, t) => `<tr>${x.map((y) => `<${t}>${ka(y)}</${t}>`).join("")}</tr>`;
  const ic = bloklar(v).map(([t, a, b]) => t === "h" ? `<h4>${ka(a)}</h4>` : t === "ek" ? `<h3 style="margin-top:32px">${ka(a)}</h3>` : t === "f" ? `<div class="f"><span>${a}</span><div>${ka(b)}</div></div>` : t === "l" ? `<ul>${a.map((x) => `<li>${ka(x)}</li>`).join("")}</ul>` : t === "p" ? `<p>${ka(a)}</p>` : `<table${b ? "" : ' class="iki"'}>${a.map((x, i) => sat(x, b && !i ? "th" : "td")).join("")}</table>`).join("");
  const kim = (ad, kisi, i) => `<div><b>${ad}</b><p>${ka(kisi)}</p>${i ? `${imzaSvg(i.imza)}<p class="oz">${zamanYaz(i.zaman)}</p>` : `<p class="oz">Henüz imzalanmadı</p>`}</div>`;
  return `${STIL}<article class="blg"><h3>Hizmet sözleşmesi</h3><p class="oz">Sözleşme no ${ka(v.no)}, ${gunYaz(v.gun)}</p>${ic}<div class="im">${kim("Ajans", v.ajans.yetkili, im.ajans)}${kim("Müşteri", v.musteri.yetkili, im.musteri)}</div>${ozet ? `<p class="oz" style="margin-top:20px">Belge özeti (SHA-256): ${ozet}</p>` : ""}</article>`;
}
export function yazdir(ic) { let b = document.getElementById("baski"); if (!b) { b = document.createElement("div"); b.id = "baski"; document.body.append(b); } b.innerHTML = ic; document.body.classList.add("baski"); print(); document.body.classList.remove("baski"); }
