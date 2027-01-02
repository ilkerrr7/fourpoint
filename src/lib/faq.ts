/**
 * Sıkça sorulan sorular: tek kaynak.
 *
 * Ana sayfadaki SSS bölümü (components/home/FAQ.tsx) ve FAQPage yapısal
 * verisi (lib/schema.ts) aynı diziden okur, böylece sayfa ile şema hiçbir
 * zaman ayrışmaz. Metni yalnızca burada değiştirin.
 */
import { SOZ, BEKLENTI, cumleBasi } from "@/lib/sozler";
import { AYRILIK_OZET } from "@/lib/surec";

export interface FaqItem {
  question: string;
  answer: string;
}

export const faqItems: FaqItem[] = [
  {
    question: "Google reklamı mı daha iyi, Meta reklamı mı?",
    answer: "İkisi farklı işler görür. Google, ürününüzü ya da hizmetinizi zaten arayan kişiye ulaşır; Meta ise henüz aramayan ama ilgilenebilecek kitleye. Çoğu işletme için doğru cevap ikisinin dengeli kullanımıdır. Görüşmede işinize uygun dağılımı birlikte belirleriz."
  },
  {
    question: "Google Haritalar'da üst sıralara çıkabilir miyim?",
    answer: "Haritalardaki sıralamayı Google belirler; kimse garanti veremez. Biz işletme profilinizi eksiksiz kurar, güncel tutar ve yerel reklamlarla görünürlüğünüzü artırırız."
  },
  {
    question: "Daha önce reklam verdim, sonuç alamadım. Sizinle ne değişecek?",
    answer: "Reklamdan sonuç alınamamasının sebebi çoğu zaman yanlış hedefleme ve takipsizliktir. Biz her kampanyayı veriye dayalı kurar, sürekli izler ve optimize ederiz. İlk görüşmede durumunuzu birlikte değerlendiririz."
  },
  {
    question: "Minimum bütçe ne kadar olmalı?",
    answer: "Her işletmenin durumu farklı olduğu için sabit bir minimum bütçe belirlemiyoruz. Görüşmemizde hedeflerinize uygun bir bütçe önerisi sunuyoruz."
  },
  {
    question: "Sonuçları ne zaman görürüm?",
    answer: `İlk verileri genellikle birkaç gün içinde görmeye başlarsınız. Meta'nın öğrenme dönemi genellikle ilk ${BEKLENTI.ogrenmeDonemi} sürer; anlamlı sonuçlar genellikle ${BEKLENTI.anlamliSonuc} içinde netleşir.`
  },
  {
    question: "Reklam hesabım bana mı ait olacak?",
    answer: "Evet. Reklam hesabınız sizin adınıza açılır ve tüm erişim sizde kalır. Çalışmamız sona erse bile hesap ve veriler sizindir."
  },
  {
    question: "Hangi sektörlere hizmet veriyorsunuz?",
    answer: "Her sektöre: hekimler ve klinikler, e-ticaret, güzellik, spor ve yoga stüdyoları, restoran, emlak, eğitim, hizmet ve üretim. Sağlıkta reklam dili kullanmaz, bilgilendiren içerik hazırlarız. Görüşmemizde sektörünüze uygun yaklaşımı birlikte belirleriz."
  },
  {
    question: "Raporları nasıl alacağım?",
    answer: `${cumleBasi(SOZ.haftalikOzet)} WhatsApp grubunuza kısa bir özet, ${SOZ.aylikRapor} içinde de aylık rapor gönderiyoruz; ardından ${SOZ.degerlendirme}lık bir görüşmeyle birlikte üzerinden geçiyoruz. Teknik jargon yerine harcamayı, gelen sonucu ve sonuç başı maliyeti net bir dille anlatıyoruz.`
  },
  {
    question: "Sözleşme süresi var mı?",
    answer: `${AYRILIK_OZET} Ayrılırsanız reklam hesabı, Piksel ve kitleler zaten sizin adınıza kayıtlıdır; kreatif dosyalarını teslim eder, erişimimizi ${SOZ.erisimKaldirma} kaldırırız.`
  }
];
