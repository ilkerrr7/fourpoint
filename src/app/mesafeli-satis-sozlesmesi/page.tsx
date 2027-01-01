import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { YasalMetin } from "@/components/layout/YasalMetin";
import { siteConfig, formatPhone } from "@/lib/site-config";

const BASLIK = "Mesafeli Satış Sözleşmesi";
const YOL = "/mesafeli-satis-sozlesmesi";
const { companyName, contact } = siteConfig;

export const metadata: Metadata = pageMetadata({
  title: BASLIK,
  description: "Four Point Medya'dan internet üzerinden alınan dijital ajans hizmetlerinin satış, ödeme, teslim ve iptal koşulları.",
  path: YOL,
});

export default function MesafeliSatisPage() {
  return (
    <YasalMetin
      baslik={BASLIK}
      yol={YOL}
      bolumler={[
        ["Taraflar", [
          `Satıcı: ${companyName}. Adres: ${contact.address}. Telefon: ${formatPhone(contact.phone)}. E-posta: ${contact.email}.`,
          "Alıcı: Hizmeti satın alan ve bilgilerini ödeme öncesinde yazan kişi ya da işletme.",
        ]],
        ["Konu", [
          "Bu metin, alıcının internet üzerinden satın aldığı dijital ajans hizmetlerinin genel koşullarını düzenler. Hizmetler reklam yönetimi, sosyal medya yönetimi, içerik hazırlama, web sitesi ve yazılım işleridir.",
          "Her alıcı için ayrıca bir hizmet sözleşmesi yapılır. Hizmetin kapsamı, süresi ve KDV dahil toplam bedeli o sözleşmede yazar ve ödemeden önce alıcının onayına sunulur. İki metin farklıysa, alıcının imzaladığı hizmet sözleşmesi geçerlidir.",
        ]],
        ["Ödeme", [
          "Bedel kredi kartı, banka kartı ya da havale ile ödenir. Kart ödemeleri PayTR'nin güvenli ödeme sayfasında alınır. Kart bilgileri tarafımızca görülmez ve saklanmaz.",
          "Taksit seçeneği ve toplam tutar ödeme onayından önce gösterilir. Ödeme alındıktan sonra yasal süresi içinde fatura düzenlenir.",
        ]],
        ["Hizmetin teslimi", [
          "Satılan ürün değil hizmettir, kargo gönderimi yapılmaz. Hizmet, sözleşmede başka bir tarih yazmıyorsa ödemenin alındığı gün başlar ve sözleşmedeki süre boyunca elektronik ortamda verilir.",
        ]],
        ["Cayma hakkı", [
          "Tüketici olan alıcı, sözleşmenin kurulmasından itibaren 14 gün içinde gerekçe göstermeden ve cezai şart ödemeden cayabilir. Bildirimi e-posta ile göndermesi yeterlidir.",
          "Hizmet, tüketicinin onayıyla 14 gün dolmadan başladıysa Mesafeli Sözleşmeler Yönetmeliği'nin istisnaları uygulanır. Hizmeti ticari ya da mesleki amaçla alan işletmelerde, imzalanan hizmet sözleşmesinin sona erme hükümleri geçerlidir.",
        ]],
        ["Uyuşmazlık", [
          "Tüketici, Ticaret Bakanlığı'nın her yıl belirlediği parasal sınırlara göre yerleşim yerindeki tüketici hakem heyetine ya da tüketici mahkemesine başvurabilir. Ticari alıcılarda imzalanan hizmet sözleşmesindeki yetki hükmü uygulanır.",
        ]],
      ]}
    />
  );
}
