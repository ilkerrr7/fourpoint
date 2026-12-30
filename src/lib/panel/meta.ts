import "server-only";

/**
 * Müşteri merkezi (/panel) için Meta'dan salt okunur canlı veri.
 *
 * Token yalnızca META_PANEL_TOKEN ortam değişkeninden okunur ve yalnızca
 * graph.facebook.com'a, Authorization başlığında gider. Sonuçlar sunucu
 * belleğinde kısa süre tutulur: kaç kişi bakarsa baksın Meta'ya giden istek
 * sayısı artmaz.
 */
const KOK = "https://graph.facebook.com/v23.0/";
const SOHBET = "onsite_conversion.messaging_conversation_started_7d";
const DURUM: Record<number, string> = {
  1: "Aktif",
  2: "Kapatılmış",
  3: "Ödeme bekliyor",
  7: "İncelemede",
  9: "Ödeme ek süresinde",
};

/** En az 2 ve en az 3 mesaj yazılan sohbetler: "merhaba" deyip susanları ciddi yazanlardan ayırır. */
const IKI = "onsite_conversion.messaging_user_depth_2_message_send";
const UC = "onsite_conversion.messaging_user_depth_3_message_send";

type Eylem = { action_type: string; value: string };
type Olcum = {
  spend?: string;
  actions?: Eylem[];
  date_start?: string;
  campaign_id?: string;
  campaign_name?: string;
  reach?: string;
  hourly_stats_aggregated_by_advertiser_time_zone?: string;
};
type Liste<T> = { data?: T[] };
type Kampanya = {
  id: string;
  name: string;
  daily_budget?: string;
  stop_time?: string;
  adsets?: Liste<{ daily_budget?: string; end_time?: string }>;
  ads?: Liste<{ id: string }>;
  insights?: Liste<Olcum>;
};
type Hesap = {
  account_status?: number;
  balance?: string;
  spend_cap?: string;
  campaigns?: Liste<Kampanya>;
  saatlik?: Liste<Olcum>;
};
type Derin = { ay?: Liste<Olcum>; toplam?: Liste<Olcum>; kamp?: Liste<Olcum> };
type Medya = {
  id: string;
  timestamp: string;
  media_type?: string;
  media_product_type?: string;
  caption?: string;
  permalink?: string;
  like_count?: number;
  comments_count?: number;
};
type Profil = {
  username?: string;
  followers_count?: number;
  media?: Liste<Medya>;
  stories?: Liste<{ id: string; timestamp: string }>;
};

const eylem = (o: Olcum | undefined, tur: string) =>
  (o?.actions ?? []).reduce((t, a) => (a.action_type === tur ? t + Number(a.value) : t), 0);
const sohbet = (o?: Olcum) => eylem(o, SOHBET);
const huni = (o?: Olcum) => ({ h: harcama(o), c: sohbet(o), iki: eylem(o, IKI), uc: eylem(o, UC) });
const harcama = (o?: Olcum) => Number(o?.spend ?? 0);

/** İstanbul takvim günü, YYYY-AA-GG. */
const gun = (kayma = 0) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(Date.now() - kayma * 864e5);

/** Dört ay öncesinin ilk günü. */
const ayBasi = () => {
  const [y, a] = gun().split("-").map(Number);
  return new Date(Date.UTC(y, a - 5, 1)).toISOString().slice(0, 10);
};

/** Bugünkü ayarlarla önümüzdeki 30 günde en çok ne kadar harcanabilir. Bitişi yaklaşan reklam yalnızca kalan günü kadar sayılır. */
function ileri(k: Kampanya) {
  const kalan = (son?: string) =>
    son ? Math.min(30, Math.max(0, (Date.parse(son) - Date.now()) / 864e5)) : 30;
  const ust = Number(k.daily_budget ?? 0);
  if (ust) return (ust / 100) * kalan(k.stop_time);
  return (k.adsets?.data ?? []).reduce(
    (t, s) => t + (Number(s.daily_budget ?? 0) / 100) * Math.min(kalan(s.end_time), kalan(k.stop_time)),
    0,
  );
}

const bellek = new Map<string, { son: number; is: Promise<unknown> }>();

/** Aynı anda gelen istekler tek sorguyu paylaşır; hata saklanmaz. */
function sakla<T>(ad: string, saniye: number, is: () => Promise<T>): Promise<T> {
  const eski = bellek.get(ad);
  if (eski && eski.son > Date.now()) return eski.is as Promise<T>;
  const yeni = is();
  bellek.set(ad, { son: Date.now() + saniye * 1000, is: yeni });
  yeni.catch(() => bellek.delete(ad));
  return yeni;
}

async function al<T>(token: string, yol: string, sorgu: Record<string, string>): Promise<T> {
  const cevap = await fetch(`${KOK}${yol}?${new URLSearchParams(sorgu)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (!cevap.ok) {
    const govde = (await cevap.json().catch(() => null)) as { error?: { code?: number } } | null;
    throw new Error(`Meta ${cevap.status}${govde?.error?.code ? `/${govde.error.code}` : ""}`);
  }
  return cevap.json() as Promise<T>;
}

async function hesapOku(token: string, id: string, m: string) {
  const otuz = `time_range({"since":"${gun(30)}","until":"${gun(1)}"})`;
  const [simdi, gunler, hafta, derin] = await Promise.all([
    sakla(`h:${id}`, 50, () =>
      al<Hesap>(token, id, {
        fields:
          'account_status,balance,spend_cap,campaigns.limit(50).effective_status(["ACTIVE"]){name,daily_budget,stop_time,' +
          'adsets.effective_status(["ACTIVE"]).limit(25){daily_budget,end_time},ads.effective_status(["ACTIVE"]).limit(1){id},insights.date_preset(today){spend,actions}},' +
          "insights.date_preset(today).breakdowns(hourly_stats_aggregated_by_advertiser_time_zone).limit(24)" +
          ".as(saatlik){spend,actions}",
      }),
    ),
    sakla(`g:${id}:${gun()}`, 1800, () =>
      al<Liste<Olcum>>(token, `${id}/insights`, {
        time_range: JSON.stringify({ since: gun(30), until: gun(1) }),
        time_increment: "1",
        fields: "spend,actions",
        limit: "40",
      }),
    ),
    sakla(`k:${id}:${gun()}`, 1800, () =>
      al<Liste<Olcum>>(token, `${id}/insights`, {
        time_range: JSON.stringify({ since: gun(7), until: gun(1) }),
        level: "campaign",
        fields: "campaign_id,spend,actions",
        limit: "100",
      }),
    ),
    // Analiz bölümü. Okunamazsa panelin kalanı çalışmaya devam eder.
    sakla(`d:${id}:${gun()}`, 1800, () =>
      al<Derin>(token, id, {
        fields:
          `insights.time_range({"since":"${ayBasi()}","until":"${gun()}"}).time_increment(monthly).limit(6).as(ay){spend,actions},` +
          `insights.${otuz}.as(toplam){spend,reach,actions},` +
          `insights.${otuz}.level(campaign).limit(100).as(kamp){campaign_id,campaign_name,spend,actions}`,
      }),
    ).catch(() => null),
  ]);
  const haftalik = new Map((hafta.data ?? []).map((o) => [o.campaign_id, o]));
  const saat = (simdi.saatlik?.data ?? []).map((o) => ({
    s: Number((o.hourly_stats_aggregated_by_advertiser_time_zone ?? "0").slice(0, 2)),
    h: harcama(o),
    c: sohbet(o),
  }));
  return {
    m,
    durum: DURUM[simdi.account_status ?? 0] ?? "Bilinmiyor",
    bakiye: Number(simdi.balance ?? 0) / 100,
    /** Meta'da kurulu hesap harcama sınırı, yoksa 0. */
    ust: Number(simdi.spend_cap ?? 0) / 100,
    derin: derin && {
      ay: (derin.ay?.data ?? []).map((o) => ({ t: (o.date_start ?? "").slice(0, 7), ...huni(o) })),
      toplam: { gor: Number(derin.toplam?.data?.[0]?.reach ?? 0), ...huni(derin.toplam?.data?.[0]) },
      kamp: (derin.kamp?.data ?? []).map((o) => ({
        id: o.campaign_id ?? "",
        ad: (o.campaign_name ?? "").split(/\s+/).join(" "),
        ...huni(o),
      })),
    },
    bugun: { h: saat.reduce((t, x) => t + x.h, 0), c: saat.reduce((t, x) => t + x.c, 0) },
    saat,
    gun: (gunler.data ?? []).map((o) => ({ t: o.date_start ?? "", h: harcama(o), c: sohbet(o) })),
    kampanya: (simdi.campaigns?.data ?? [])
      // Etkin görünüp içinde yayında reklam kalmayan eski kampanyalar listeyi şişirmesin.
      .filter((k) => (k.ads?.data?.length ?? 0) > 0 && (!k.stop_time || Date.parse(k.stop_time) > Date.now()))
      .map((k) => {
        const h7 = haftalik.get(k.id);
        const setler = (k.adsets?.data ?? []).reduce((t, s) => t + Number(s.daily_budget ?? 0), 0);
        return {
          id: k.id,
          ad: k.name.split(/\s+/).join(" "),
          butce: (Number(k.daily_budget ?? 0) || setler) / 100,
          bitis: k.stop_time ?? null,
          ileri: Math.round(ileri(k)),
          h: harcama(k.insights?.data?.[0]),
          c: sohbet(k.insights?.data?.[0]),
          h7: harcama(h7),
          c7: sohbet(h7),
        };
      }),
  };
}

async function profilOku(token: string, id: string, m: string) {
  const p = await sakla(`i:${id}`, 110, () =>
    al<Profil>(token, id, {
      fields:
        "username,followers_count,media.limit(25){timestamp,media_type,media_product_type,caption,permalink," +
        "like_count,comments_count},stories.limit(50){timestamp}",
    }),
  );
  const esik = Date.now() - 30 * 864e5;
  const medya = p.media?.data ?? [];
  return {
    m,
    kadi: p.username ?? "",
    takipci: p.followers_count ?? 0,
    son: medya[0]?.timestamp ?? null,
    medya: medya
      .filter((x) => Date.parse(x.timestamp) > esik)
      .map((x) => ({
        id: x.id,
        t: x.timestamp,
        tur: x.media_product_type === "REELS" ? "Reels" : "Post",
        ad: (x.caption ?? "").split("\n")[0].slice(0, 90),
        link: x.permalink ?? null,
        b: x.like_count ?? 0,
        y: x.comments_count ?? 0,
      })),
    story: (p.stories?.data ?? []).map((x) => x.timestamp),
  };
}

export type Canli = {
  zaman: string;
  hesap: Awaited<ReturnType<typeof hesapOku>>[];
  ig: Awaited<ReturnType<typeof profilOku>>[];
  /** Okunamayan müşteriler. Eksik veri sıfır gibi görünmesin diye arayüze bildirilir. */
  hata: { m: string; ne: string }[];
};

export async function canliOku(
  token: string,
  hesaplar: Record<string, string>,
  profiller: Record<string, string>,
): Promise<Canli> {
  const [h, i] = await Promise.all([
    Promise.allSettled(Object.entries(hesaplar).map(([id, m]) => hesapOku(token, id, m))),
    Promise.allSettled(Object.entries(profiller).map(([id, m]) => profilOku(token, id, m))),
  ]);
  const hata: Canli["hata"] = [];
  const topla = <T,>(s: PromiseSettledResult<T>[], adlar: string[], ne: string) =>
    s.flatMap((x, n) => {
      if (x.status === "fulfilled") return [x.value];
      hata.push({ m: adlar[n], ne: `${ne}: ${x.reason instanceof Error ? x.reason.message : "okunamadı"}` });
      return [];
    });
  return {
    zaman: new Date().toISOString(),
    hesap: topla(h, Object.values(hesaplar), "Reklam"),
    ig: topla(i, Object.values(profiller), "Instagram"),
    hata,
  };
}

type Kesif = {
  business_discovery?: { followers_count?: number; media?: Liste<{ timestamp: string }> };
};

/** Bir rakibin herkese açık Instagram sayıları. `ig`, sorguyu yapan müşterinin hesabıdır; altı saat saklanır. */
export async function rakipOku(token: string, ig: string, kadi: string) {
  const r = await sakla(`r:${kadi}`, 6 * 3600, () =>
    al<Kesif>(token, ig, {
      fields: `business_discovery.username(${kadi}){followers_count,media.limit(40){timestamp}}`,
    }),
  );
  const medya = r.business_discovery?.media?.data ?? [];
  const esik = Date.now() - 30 * 864e5;
  return {
    takipci: r.business_discovery?.followers_count ?? null,
    p30: medya.filter((x) => Date.parse(x.timestamp) > esik).length,
    sonp: medya[0]?.timestamp ?? null,
  };
}
