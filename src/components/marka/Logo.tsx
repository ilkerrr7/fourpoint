import Image from "next/image";

/**
 * Yatay logo. Sitedeki bütün logolar buradan ve public/marka/ altındaki
 * dosyalardan gelir; çizim değişince araclar/marka/uret.mjs çalıştırılır.
 */
export function Logo({ zemin = "acik", className = "h-9" }: { zemin?: "acik" | "koyu" | "mavi"; className?: string }) {
  return (
    <Image
      src={`/marka/logo-${zemin}.svg`}
      alt="4point"
      width={564}
      height={172}
      loading="eager"
      className={`w-auto ${className}`}
    />
  );
}
