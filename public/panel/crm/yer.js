// Haritadaki yer: kaydın "konum" alanı (koordinat ya da uzun Google Haritalar linki), yoksa ilçesinin ortası.
export const ILCE = {"Adalar": [40.8579, 29.1221], "Arnavutköy": [41.2354, 28.6737], "Ataşehir": [40.9863, 29.1276], "Avcılar": [41.0273, 28.7146], "Bağcılar": [41.0443, 28.8367], "Bahçelievler": [41.0076, 28.8409], "Bakırköy": [40.98, 28.834], "Başakşehir": [41.0985, 28.759], "Bayrampaşa": [41.0489, 28.8992], "Beşiktaş": [41.0705, 29.0219], "Beykoz": [41.1465, 29.198], "Beylikdüzü": [40.985, 28.6454], "Beyoğlu": [41.0399, 28.9664], "Büyükçekmece": [41.0424, 28.4883], "Çatalca": [41.3247, 28.3562], "Çekmeköy": [41.0741, 29.2819], "Esenler": [41.0627, 28.867], "Esenyurt": [41.043, 28.6586], "Eyüpsultan": [41.1953, 28.8824], "Fatih": [41.0127, 28.9488], "Gaziosmanpaşa": [41.0739, 28.9066], "Güngören": [41.0187, 28.8799], "Kadıköy": [40.9799, 29.0616], "Kağıthane": [41.0831, 28.978], "Kartal": [40.9134, 29.2078], "Küçükçekmece": [41.0281, 28.7807], "Maltepe": [40.9466, 29.1602], "Pendik": [40.959, 29.3517], "Sancaktepe": [41.008, 29.2649], "Sarıyer": [41.1847, 29.0174], "Şile": [41.0976, 29.6113], "Silivri": [41.1793, 28.1817], "Şişli": [41.0599, 28.9889], "Sultanbeyli": [40.9646, 29.2742], "Sultangazi": [41.1196, 28.8744], "Tuzla": [40.8908, 29.3673], "Ümraniye": [41.0223, 29.1319], "Üsküdar": [41.0304, 29.0554], "Zeytinburnu": [41.0048, 28.9085]};

/** "41.05, 28.98" ya da içinde koordinat geçen Google Haritalar linki → [enlem, boylam]. Kısa linkte koordinat yoktur, null döner. */
export function konumOku(s) {
  if (!s) return null;
  const t = decodeURIComponent(String(s).replace(/%(?![0-9a-f]{2})/gi, "%25"));
  const e = t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) ?? t.match(/[@=](-?\d+\.\d+),\s*\+?(-?\d+\.\d+)/) ?? t.match(/^\s*(-?\d+(?:\.\d+)?)\s*[,; ]\s*(-?\d+(?:\.\d+)?)\s*$/);
  const p = e && [Number(e[1]), Number(e[2])];
  return p && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180 ? p : null;
}
/** Kaydın yeri: { lat, lon, yaklasik } ya da null. */
export function yeri(k) {
  const p = konumOku(k?.konum), i = !p && ILCE[k?.ilce];
  return p ? { lat: p[0], lon: p[1], yaklasik: false } : i ? { lat: i[0], lon: i[1], yaklasik: true } : null;
}
/** İki yer arası kuş uçuşu uzaklık, km. */
export function uzaklik(a, b) {
  const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos(((a.lat + b.lat) / 2) * r), y = (b.lat - a.lat) * r;
  return Math.hypot(x, y) * 6371;
}
export const YER_ALAN = [
  { k: "konum", ad: "Haritadaki yeri", ipucu: "41.0520, 28.9848 gibi ya da Google Haritalar'da adres çubuğundaki uzun link. Boşsa ilçenin ortasında durur." },
  { k: "ilce", ad: "İlçe", tip: "sec", sec: [["", "Seçilmedi"], ...Object.keys(ILCE).map((i) => [i, i])] },
];
