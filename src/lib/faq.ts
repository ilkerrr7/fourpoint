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
    question: "Satışımın artacağını gerçekten garanti ediyor musunuz?",
    answer: "Evet. Önce bugün ne sattığınızı birlikte yazarız, sonra hedefi koyarız. Garantinin şartları her işte aynı olmadığı için görüşmede konuşur, sözleşmenize yazarız."
  },
  {
    question: "Daha önce ajansla çalıştım, olmadı. Sizinle ne değişecek?",
    answer: "Reklama hemen başlamayız. Önce markanızın internette nasıl göründüğüne ve rakiplerinize bakarız, çünkü sorun bazen reklamda değil, müşterinin reklamdan sonra gördüğü şeydedir. Sonra her pazartesi konuşuruz; ne olduğunu ay sonunda öğrenmezsiniz."
  },
  {
    question: "Hakkımda kötü yorumlar var, sildirebilir misiniz?",
    answer: "Gerçek bir müşterinin yazdığı yorumu sildirme sözü vermeyiz. Cevabını birlikte yazar, memnun müşterilerinizden de yorum isteriz. Kurallara aykırı ya da sahte bir yorum varsa platforma bildiririz; kararı platform verir. Sahte yorum yazmayız."
  },
  {
    question: "Rakip analizinde neye bakıyorsunuz?",
    answer: "Çevrenizdeki ve sektörünüzdeki rakiplerin puanına, yorumlarına, fiyatına, kampanyalarına, sitesine ve paylaşımlarına. Hepsini sizinkilerle aynı tabloya koyarız. Herkesin görebildiği bilgileri kullanırız."
  },
  {
    question: "Google reklamı mı vereyim, Instagram mı?",
    answer: "Müşteriniz sizin işinizi Google'a yazıp arıyorsa Google. Görünce aklına gelecek bir şeyse Instagram. Çoğu işletmede ikisi birden işe yarar. Hangisine ne kadar ayıracağımıza görüşmede bakarız."
  },
  {
    question: "Google Haritalar'da üst sıralara çıkabilir miyim?",
    answer: "Sıraya Google karar verir, o yüzden bunun garantisini kimse veremez. Biz kaydınızı eksiksiz hâle getirir, yorumlarınızı takip eder, gerekirse çevrenizde reklam veririz."
  },
  {
    question: "Reklama en az ne kadar ayırmalıyım?",
    answer: "Tek bir rakam söylesek yanlış olur; semte, sektöre ve hedefinize göre değişiyor. Görüşmede size bir rakam öneririz, son kararı siz verirsiniz."
  },
  {
    question: "Sonucu ne zaman görürüm?",
    answer: `İlk rakamlar birkaç günde gelir. Meta'nın reklamı kime göstereceğini öğrenmesi genellikle ${BEKLENTI.ogrenmeDonemi} sürer. Neyin işe yaradığı genellikle ${BEKLENTI.anlamliSonuc} içinde belli olur.`
  },
  {
    question: "Reklam hesabım kimin olacak?",
    answer: "Sizin. Hesap sizin adınıza açılır, şifrenizi istemeyiz. Bizimle çalışmayı bıraksanız da hesap ve içindeki her şey sizde kalır."
  },
  {
    question: "Hangi sektörlerle çalışıyorsunuz?",
    answer: "Güzellik salonu ve kuaför, spor salonu, klinik, internetten satış, tadilat ve hizmet işleri, emlak ve inşaat, otomotiv, kurs ve okul, toptan satış ve ihracat. Sizinki burada yoksa yine yazın, konuşalım."
  },
  {
    question: "Ne yaptığınızı nasıl takip edeceğim?",
    answer: `${cumleBasi(SOZ.haftalikOzet)} online görüşürüz, özeti WhatsApp grubunuza yazarız. ${cumleBasi(SOZ.aylikRapor)} içinde de aylık rapor gelir: ne harcandı, ne geldi, biri kaça mal oldu, yorumlarınız ne durumda.`
  },
  {
    question: "Uzun süre bağlanmam gerekiyor mu?",
    answer: `${AYRILIK_OZET} Ayrılırsanız reklam hesabı zaten sizindir; hazırladığımız dosyaları verir, erişimimizi ${SOZ.erisimKaldirma} kaldırırız.`
  }
];
