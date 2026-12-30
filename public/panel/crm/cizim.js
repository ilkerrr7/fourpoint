// Modüllerin ortak çizimleri.
import { ka } from "../ortak.js";
/** Yatay çubuklar: [{ ad, n, yaz, biz }]. `biz` olan satır vurgulanır; n null ise "tutulmuyor" yazar. */
export function cubuklar(L) {
  const enb = Math.max(...L.map((x) => x.n ?? 0), 1);
  return `<ul class="cubuk">${L.map((x) => `<li class="${x.biz ? "biz" : ""}"><span>${ka(x.ad)}</span><i><b style="width:${((x.n ?? 0) / enb) * 100}%"></b></i><span class="say">${ka(x.yaz ?? "tutulmuyor")}</span></li>`).join("")}</ul>`;
}
