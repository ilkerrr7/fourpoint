import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { YasalMetin } from "@/components/layout/YasalMetin";
import { siteConfig, formatPhone } from "@/lib/site-config";

const BASLIK = "İptal ve İade Koşulları";
const YOL = "/iptal-ve-iade";
const { contact } = siteConfig;

export const metadata: Metadata = pageMetadata({
  title: BASLIK,
  description: "Four Point Medya hizmetlerinde iptal bildirimi, iade tutarının hesabı, iade süresi ve karta iadenin nasıl yapıldığı.",
  path: YOL,
});

export default function IptalVeIadePage() {
  return (
    <YasalMetin
      baslik={BASLIK}
      yol={YOL}
      bolumler={[
        ["İptal bildirimi", [
          `Hizmeti sonlandırmak için ${contact.email} adresine yazmanız ya da ${formatPhone(contact.phone)} numarasını aramanız yeterli. İmzaladığınız sözleşme başka bir bildirim şekli istiyorsa o uygulanır.`,
        ]],
        ["İade tutarı", [
          "Başlamış hizmet ayının bedeli iade edilmez. Birden fazla ay için ödeme yaptıysanız kalan ayların bedeli, imzaladığınız sözleşmede yazan cayma bedeli düşülerek iade edilir. Bir aylık hizmette cayma bedeli yoktur.",
          "Hizmeti bizden kaynaklanan bir nedenle veremezsek, verilmeyen günlerin bedelini kesinti yapmadan iade ederiz.",
          "Tüketicilerin yasal cayma hakkı saklıdır. Koşulları Mesafeli Satış Sözleşmesi sayfasında yazar.",
        ]],
        ["İade süresi", [
          "İadeyi, hizmetin sona ermesinden sonra en geç 14 gün içinde ödemeyi aldığımız yolla yaparız. Kartla ödediyseniz iade aynı karta gider. Tutarın ekstrenize yansıma süresi bankanıza bağlıdır.",
          "Taksitli ödemelerde iadenin ekstreye nasıl yansıyacağını bankanız belirler.",
        ]],
        ["Hatalı ya da çift ödeme", [
          "Yanlışlıkla fazla ya da iki kez ödeme yaptıysanız bize yazın. Fazla tutarı kesinti yapmadan iade ederiz.",
        ]],
      ]}
    />
  );
}
