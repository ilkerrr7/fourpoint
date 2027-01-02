import { ISTASYONLAR, type StationId } from "@/lib/fpServices";
import { Ikon, type IkonAdi } from "./Ikon";
import { Simge } from "./Simge";

/** Sitenin devamı: sahneden çıkıp sayfadaki bölüme götürür */
export type Bolum = "hizmetler" | "surec" | "gorusme";

const SITE: { id: Bolum; ad: string; simge: IkonAdi }[] = [
  { id: "hizmetler", ad: "Hizmetler", simge: "sayfa" },
  { id: "surec", ad: "Nasıl çalışıyoruz", simge: "sure" },
  { id: "gorusme", ad: "Görüşme", simge: "mesaj" },
];

/**
 * Oyunun altındaki zaman çizgisi: avlu, dört istasyon, sitenin devamı.
 * Karakter yürüdükçe dolar; her durağa basılır. Adlar üstüne gelince çıkar.
 */
export function ZamanCizgisi({ yer, panel, tamam, sirada, git, bolum }: {
  /** Karakterin bulunduğu durak: "avlu" ya da istasyon */
  yer: "avlu" | StationId;
  panel: StationId | null;
  /** Bütün simgeleri açılmış istasyonlar */
  tamam: StationId[];
  /** Görevde sıradaki istasyon: nabız atar */
  sirada?: StationId;
  git: (ad: "avlu" | StationId) => void;
  bolum: (ad: Bolum) => void;
}) {
  const duraklar = ["avlu", ...ISTASYONLAR.map((i) => i.id)];
  const no = duraklar.indexOf(yer);
  return (
    <nav className="cizgi" aria-label="Zaman çizgisi">
      <button type="button" aria-label="Avlu" aria-current={yer === "avlu" ? "step" : undefined} data-gecildi={no > 0 || undefined} onClick={() => git("avlu")}>
        <span><Ikon ad="konum" b={22} /></span>
        <b className="tombul" aria-hidden="true">Avlu</b>
      </button>
      {ISTASYONLAR.map((i, n) => (
        <button
          key={i.id}
          type="button"
          aria-label={i.title}
          aria-current={yer === i.id ? "step" : undefined}
          data-panel={panel === i.id || undefined}
          data-gecildi={no > n + 1 || undefined}
          data-sirada={sirada === i.id || undefined}
          onClick={() => git(i.id)}
        >
          <span>
            {i.id === "quick_action" ? <Ikon ad="test" b={22} /> : i.id === "studio_ai" ? <Ikon ad="klaket" b={22} /> : <Simge ad={i.simge[0]} b={30} />}
            {tamam.includes(i.id) && <em><Ikon ad="tamam" b={10} /></em>}
          </span>
          <b className="tombul" aria-hidden="true">{i.title}</b>
        </button>
      ))}
      {SITE.map((s) => (
        <button key={s.id} type="button" aria-label={`Sitede: ${s.ad}`} data-site="" onClick={() => bolum(s.id)}>
          <span><Ikon ad={s.simge} b={22} /></span>
          <b className="tombul" aria-hidden="true">{s.ad}</b>
        </button>
      ))}
    </nav>
  );
}
