import { HeaderIstemci } from "./HeaderIstemci";
import { HizmetlerPaneli } from "./HizmetlerPaneli";
import { KanalIzi } from "./KanalIzi";
import { UST_MENU } from "@/lib/ust-menu";
import { SORULAR } from "@/lib/saglik-testi";
import { siteConfig } from "@/lib/site-config";

/**
 * Üst menü. Sunucu bileşeni: menü metinleri (lib/ust-menu.ts) ve Hizmetler
 * panelinin içeriği burada hazırlanır, tarayıcıya HTML olarak gider. Durum
 * (kaydırma, açık panel, telefon menüsü, kayıtlı test puanı) HeaderIstemci'de.
 */
export default function Header() {
  const soruSayisi = SORULAR.length;
  return (
    <>
      <HeaderIstemci
        ogeler={UST_MENU}
        soruSayisi={soruSayisi}
        whatsapp={siteConfig.contact.whatsapp}
        hizmetlerPaneli={<HizmetlerPaneli soruSayisi={soruSayisi} />}
      />
      <KanalIzi />
    </>
  );
}
