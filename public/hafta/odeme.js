// Sözleşme ödemesi: PayTR'nin kart formu sayfanın içinde açılır. Kart bilgisini biz görmeyiz. Sunucu tarafı: araclar/odeme.
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const kod = () => new URLSearchParams(location.search).get("k") ?? sessionStorage.getItem("fp-kod") ?? "";
const sor = async (g) => { const r = await fetch("/api/odeme", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(g), cache: "no-store" }), y = await r.json().catch(() => ({})); if (!r.ok) throw new Error(y.hata ?? r.status); return y; };
const HATA = { eposta: "E-posta adresini kontrol edin. Türkçe harf olmamalı.", telefon: "Telefon numarasını başında 0 ile yazın.", odendi: "Bu sözleşmenin ödemesi alınmış. Sayfayı yenileyin.", degisti: "Sözleşmedeki tutar değişmiş. Ödemeden önce bize yazın.", cok: "Çok fazla deneme yapıldı. Bir saat sonra yeniden deneyin." };

/** Kartla ödeme açıksa kutuya formu kurar ve true döner; kapalıysa kutuya dokunmaz, sayfa WhatsApp yolunu gösterir. */
export async function odemeKur(kutu, { x, deneme, bitti }) {
  const H = await sor({ is: "hazir" }).catch(() => null);
  if (!H?.hazir || H.deneme !== deneme || !kutu.isConnected) return false;
  const i = x.musteri.iletisim ?? "", eposta = /[\w.+-]+@[\w-]+(\.[\w-]+)+/.exec(i)?.[0] ?? "", tel = /\+?\d[\d ()-]{8,}\d/.exec(i)?.[0] ?? "";
  kutu.innerHTML = `<form class="kof" novalidate><label>Dekontun gideceği e-posta<input name="eposta" type="email" autocomplete="email" maxlength="100" value="${ka(eposta)}"></label><label>Telefon<input name="telefon" type="tel" autocomplete="tel" maxlength="20" value="${ka(tel)}"></label><button class="birinci" type="submit">Kartla ödeyin</button></form><p role="status"></p>`;
  const f = kutu.querySelector("form"), s = kutu.querySelector("[role=status]"), b = f.querySelector("button");
  const de = (m, kotu) => { s.className = kotu ? "hatali" : ""; s.textContent = m; };
  const g = sessionStorage.getItem("fp-no") === x.no ? new URLSearchParams(location.search).get("odeme") : null; if (g === "olmadi") de("Ödeme tamamlanmadı, kartınızdan para çekilmedi. Yeniden deneyebilirsiniz.", true); else if (g === "tamam") de("Ödemenizin onayı birkaç dakika içinde burada görünür. Yeniden ödemeyin, sayfayı biraz sonra yenileyin.");
  f.onsubmit = async (e) => {
    e.preventDefault(); b.disabled = true; de("Güvenli ödeme sayfası açılıyor");
    try {
      const k = kod(), y = await sor({ is: "basla", kod: k, no: x.no, eposta: f.elements.eposta.value.trim(), telefon: f.elements.telefon.value, ...(deneme ? { deneme: true, ay: x.ay, odeme: x.odeme, devam: !!x.paket, ekstra: (x.ekstra ?? []).map((e) => e.ad) } : {}) });
      sessionStorage.setItem("fp-kod", k); sessionStorage.setItem("fp-no", x.no); f.hidden = true; de("");
      const c = document.createElement("iframe"); c.className = "kart"; c.title = "PayTR güvenli ödeme formu"; c.src = `https://www.paytr.com/odeme/guvenli/${encodeURIComponent(y.token)}`; f.after(c);
      // Sonuç yönlendirmeden değil, PayTR'nin sunucumuza yaptığı bildirimden okunur.
      const bas = Date.now(), bak = async () => {
        if (!c.isConnected) return; const d = (await sor({ is: "durum", kod: k, oid: y.oid }).catch(() => null))?.durum;
        if (d === "odendi") { c.remove(); de("Ödemeniz ulaştı, teşekkürler."); return bitti(); }
        if (d === "tutarsiz") { c.remove(); return de("Ödemenizi kontrol ediyoruz. Yeniden ödemeyin, bize yazın.", true); }
        if (d === "olmadi") de("Son deneme onaylanmadı. Başka bir kartla yeniden deneyebilirsiniz.", true);
        if (Date.now() - bas > 32 * 6e4) { c.remove(); f.hidden = false; b.disabled = false; return de("Süre doldu. Yeniden başlatabilirsiniz.", true); }
        setTimeout(bak, 5000);
      }; setTimeout(bak, 8000);
    } catch (e) { b.disabled = false; de(HATA[e.message] ?? "Ödeme sayfası açılamadı. Biraz sonra yeniden deneyin ya da havale seçin.", true); }
  };
  return true;
}
