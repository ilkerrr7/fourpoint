/**
 * Kat planı: Reklam Sağlık Testi'nin imza çizimi. Altta "Temel" (ilk test),
 * üstte "İkinci kat" (Büyüme Testi). Ölçülen kat puanı kadar dolar; ölçülmemiş
 * kat kesik çizgiyle durur ve "henüz ölçülmedi" der: bir puan uydurulmaz.
 *
 * Bileşen durumsuzdur; test sonucunda büyük, menüdeki kartta küçük çizilir.
 */
export function KatPlani({
  temel,
  buyume,
  kucuk = false,
  className = "",
}: {
  temel: number;
  buyume: number | null;
  kucuk?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-col ${kucuk ? "gap-1.5" : "gap-2"} ${className}`}>
      <Kat ad="İkinci kat · Büyüme" puan={buyume} kucuk={kucuk} />
      <Kat ad="Temel" puan={temel} kucuk={kucuk} />
    </div>
  );
}

function Kat({ ad, puan, kucuk }: { ad: string; puan: number | null; kucuk: boolean }) {
  const olculdu = puan !== null;
  return (
    <div
      className={`relative flex items-center justify-between overflow-hidden rounded-[var(--radius-button)] border ${
        olculdu ? "border-deep" : "border-dashed border-line-strong"
      } ${kucuk ? "h-8 px-3" : "h-12 px-4"}`}
    >
      {olculdu && (
        <>
          <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-accent/10" style={{ width: `${puan}%` }} />
          <span aria-hidden="true" className="absolute bottom-0 left-0 h-0.5 bg-accent" style={{ width: `${puan}%` }} />
        </>
      )}
      <span className={`relative text-fg ${kucuk ? "text-12" : "text-14 font-medium"}`}>{ad}</span>
      <span className={`relative ${kucuk ? "text-12" : "text-14"} ${olculdu ? "text-fg" : "text-fg-subtle"}`}>
        {olculdu ? `${puan}/100` : "henüz ölçülmedi"}
      </span>
    </div>
  );
}
