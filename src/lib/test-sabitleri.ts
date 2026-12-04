/**
 * Reklam Sağlık Testi'nin sabitleri. React içermez: hem sunucuda okunan veri
 * dosyaları (lib/saglik-testi.ts) hem tarayıcı bileşenleri buradan alır.
 * (lib/test-kaydi.ts useSyncExternalStore kullandığı için sunucu bileşenlerinin
 * içe aktarma zincirine değer olarak giremez.)
 */

/**
 * Testin sürümü. lib/saglik-testi.ts'de sorular, puanlar ya da sonuç
 * bantları değişirse bir artırılır: tarayıcılardaki eski kayıtlar yok
 * sayılır, menü artık geçerli olmayan bir puanı göstermez.
 */
export const TEST_SURUMU = 1;

/** İkinci kat (Büyüme Testi) için aynı kural: BUYUME_SORULARI ya da bantları değişirse artırılır. */
export const BUYUME_SURUMU = 1;

/** Beş soruluk testin tahmini süresi: menü, kartlar ve kısayol tek kaynaktan yazar. */
export const TEST_SURESI = "1 dakika";
export const TEST_SURESI_KISA = "1 dk";
