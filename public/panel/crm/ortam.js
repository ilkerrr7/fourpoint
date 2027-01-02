// Modüllerin paylaştığı ortam: canlı veri ve müşteri listesi.
import { kisa, gunK } from "../ortak.js";
import { liste } from "./depo.js";

export const O = { D: null, V: new Map(), isler: () => [] };
export const bugun = () => gunK(Date.now());

/** Bütün müşteriler: paketle gelenler ve panelden eklenenler. `kart` elle doldurulan bilgilerdir. */
export function musteriler() {
  const L = O.D.musteri.map((m) => musteri(m.ad)), var_ = new Set(L.map((m) => m.ad));
  for (const k of liste("musteri")) if (!var_.has(k.ad)) L.push(musteri(k.ad));
  return L;
}
export function musteri(ad) {
  const m = O.D.musteri.find((x) => x.ad === ad) ?? {}, c = O.D.crm[ad] ?? {}, id = `m-${kisa(ad)}`, kart = liste("musteri", (k) => k.ad === ad)[0] ?? {};
  return { ad, id: kart.id ?? id, paketli: Boolean(m.ad), kisa: kisa(ad), semt: m.semt ?? kart.semt ?? "", yonetici: kart.yonetici ?? m.yonetici, tel: kart.tel ?? c.tel ?? "", adres: kart.adres ?? c.adres ?? "", asama: kart.asama ?? "aktif", kart, link: c.link ?? [], paket: c.paket, logo: c.logo, zemin: c.zemin, marka: c.marka, saglik: c.saglik ?? [], v: O.V.get(ad) };
}
export const musteriSec = () => musteriler().map((m) => [m.ad, m.ad]);
export const ASAMA = [["aktif", "Aktif"], ["baslangic", "Yeni başladı"], ["risk", "Riskte"], ["durdu", "Durdu"]];
export const adi = (L, k) => L.find(([x]) => x === k)?.[1] ?? k ?? "";
