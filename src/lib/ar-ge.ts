/** AR-GE işleri: ana sayfadaki bölüm ve adadaki oyun aynı listeden okur. */
export type ArGeDurumu = "Aktif" | "Geliştiriliyor" | "Yakında";

export const ARGE_PROJELERI: { title: string; status: ArGeDurumu; desc: string }[] = [
  {
    title: "7/24 Reklam Otomasyonu",
    status: "Geliştiriliyor",
    desc: "Meta ve Google'da bütçeyi, kitleyi ve kreatif performansını gece gündüz izlemek için tasarlanan sistem.",
  },
  {
    title: "Kreatif Yenileme",
    status: "Geliştiriliyor",
    desc: "Performansı düşmeye başlayan kreatifleri erkenden yakalayıp yenisini hazırlayan akış.",
  },
  {
    title: "Ölçüm Altyapısı",
    status: "Aktif",
    desc: "Pixel ve Conversions API (CAPI) ile reklamdan gelen müşteriyi doğru ölçen kurulum.",
  },
  {
    title: "Müşteri Rapor Paneli",
    status: "Yakında",
    desc: "Harcamanızı, gelen müşteriyi ve maliyetini tek ekrandan görebileceğiniz panel.",
  },
];
