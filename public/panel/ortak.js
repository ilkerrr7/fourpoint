// Panelin ve CRM'in ortak yardımcıları.
const $ = (s) => document.querySelector(s);
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const tl = (n, k = 0) => `${n.toLocaleString("tr-TR", { minimumFractionDigits: k, maximumFractionDigits: k })} TL`;
const say = (n) => n.toLocaleString("tr-TR");
const TZ = "Europe/Istanbul";
const gunKod = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });
const bic = (o) => new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, ...o });
const saatB = bic({ hour: "2-digit", minute: "2-digit" }), gunB = bic({ day: "numeric", month: "short" }), haftaB = bic({ weekday: "short" });
const gunK = (d) => gunKod.format(d);
const an = (t) => new Date(t.length === 10 ? `${t}T23:59:00+03:00` : /[+Z]/.test(t.slice(10)) ? t.replace("+0000", "Z") : `${t}:00+03:00`);
const goreli = (t) => { const d = an(t), k = gunK(d), b = gunK(Date.now()), y = gunK(Date.now() + 864e5), g = gunK(Date.now() - 864e5); return k === b ? "bugün" : k === y ? "yarın" : k === g ? "dün" : gunB.format(d); };
const zaman = (t) => goreli(t) + (t.length > 10 ? ` ${saatB.format(an(t))}` : "");
const bitisGun = (t) => goreli(new Date(an(t) - 6e4).toISOString());
/** Türkçe adı adreste kullanılacak hâle getirir: "Kurtköy VIP" → "kurtkoy-vip". */
const kisa = (s) => s.toLocaleLowerCase("tr").replace(/[çğıöşü]/g, (c) => "cgiosu"["çğıöşü".indexOf(c)]).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** "0544 381 48 28" → "905443814828". Cep numarası değilse boş döner. */
const waNo = (t) => { const r = String(t ?? "").replace(/\D/g, "").replace(/^0?(?=5\d{9}$)/, "90"); return /^905\d{9}$/.test(r) ? r : ""; };
const kopyala = async (metin, dugme) => {
  try { await navigator.clipboard.writeText(metin); } catch { return prompt("Kopyala:", metin); }
  const eski = dugme.textContent; dugme.textContent = "Kopyalandı"; setTimeout(() => { dugme.textContent = eski; }, 1500);
};

export { $, ka, tl, say, saatB, gunB, haftaB, gunK, an, goreli, zaman, bitisGun, kisa, waNo, kopyala };
