import { useId } from "react";

/**
 * Kat planı: Reklam Sağlık Testi'nin imza çizimi, önden bakılan bir bina.
 * Altta taralı ve bir tık geniş "Temel" (ilk test), üstüne oturan "İkinci kat"
 * (Büyüme Testi). Ölçülen kat puanı kadar dolar; ölçülmemiş kat kesik çizgiyle
 * durur ve "henüz ölçülmedi" der: bir puan uydurulmaz. Temel bitmeden kat
 * çıkılmaz: çizim yalnızca temeli 100 olana gösterilir.
 *
 * `ustKatEylemi` verilirse ölçülmemiş kat düğme olur (büyüme testine götürür).
 * Durumsuzdur; test sonucunda büyük, menüdeki kartta küçük çizilir.
 */
export function KatPlani({
  temel,
  buyume,
  kucuk = false,
  className = "",
  ustKatEylemi,
}: {
  temel: number;
  buyume: number | null;
  kucuk?: boolean;
  className?: string;
  ustKatEylemi?: () => void;
}) {
  // SVG desen kimliği: useId'deki özel karakterler url(#...) içinde sorun çıkarmasın
  const desen = `kat-tarama-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const yazi = kucuk ? "text-12" : "text-14";

  const ustKatIcerigi = (
    <>
      {buyume !== null && (
        <>
          <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-accent/10" style={{ width: `${buyume}%` }} />
          {/* doluluk çizgisi temelin üstüne döşeme gibi oturur */}
          <span aria-hidden="true" className="absolute bottom-0 left-0 h-0.5 bg-accent" style={{ width: `${buyume}%` }} />
        </>
      )}
      <span className={`relative text-fg ${yazi} ${kucuk ? "" : "font-medium"}`}>İkinci kat · Büyüme</span>
      <span className={`relative ${yazi} ${buyume !== null ? "text-fg" : "text-fg-subtle"}`}>
        {buyume !== null ? (
          `${buyume}/100`
        ) : (
          <>
            henüz ölçülmedi
            {ustKatEylemi && (
              <span className="text-accent">
                {" "}
                · Ölçün <span aria-hidden="true">→</span>
              </span>
            )}
          </>
        )}
      </span>
    </>
  );

  const ustKatSinifi = `relative flex w-full items-center justify-between overflow-hidden rounded-t-[var(--radius-button)] border border-b-0 text-left ${
    buyume !== null ? "border-deep" : "border-dashed border-line-strong"
  } ${kucuk ? "h-8 px-3" : "h-12 px-4"}`;

  return (
    <div className={`${kucuk ? "px-1" : "px-2"} ${className}`}>
      {ustKatEylemi && buyume === null ? (
        <button
          type="button"
          onClick={ustKatEylemi}
          className={`${ustKatSinifi} group transition-colors duration-150 hover:border-accent`}
        >
          {ustKatIcerigi}
        </button>
      ) : (
        <div className={ustKatSinifi}>{ustKatIcerigi}</div>
      )}

      {/* Temel: üst kattan geniş, taralı; temel testi 100 olmadan bu çizim çıkmaz */}
      <div
        className={`relative flex items-center justify-between overflow-hidden rounded-[var(--radius-button)] border border-deep ${
          kucuk ? "-mx-1 h-9 px-3" : "-mx-2 h-14 px-5"
        }`}
      >
        <svg aria-hidden="true" className="absolute inset-y-0 left-0 h-full text-accent/25" style={{ width: `${temel}%` }}>
          <defs>
            <pattern id={desen} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeWidth="1.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${desen})`} />
        </svg>
        <span className={`relative text-fg ${yazi} ${kucuk ? "" : "font-medium"}`}>Temel</span>
        <span className={`relative text-fg ${yazi}`}>{temel}/100</span>
      </div>
    </div>
  );
}
