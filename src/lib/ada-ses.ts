/**
 * Adanın sesi: seslendirme, arka plan müziği, mekânların ortam sesi ve oyun
 * efektleri. Kayıtlar public/media/ada-ses/; seslendirmenin metinleri
 * BomontiAda.tsx'teki yazılarla aynıdır: yazı değişirse kayıt da yenilenir.
 *
 * Seslendirme tek bir <audio> ile çalar: iPhone sesi yalnızca dokunuşla açar ve
 * izin o oynatıcıda kalır. Geri kalan her şey Web Audio'dadır. Ziyaretçi sesi
 * açmadan (sesAc) hiçbir kayıt indirilmez. Konuşurken müzik kısılır.
 */
const KOK = "/media/ada-ses/";

/* ---- seslendirme ---- */
let calar: HTMLAudioElement | null = null;

/** Kaydı çalar; bitince, kesilince ya da çalamayınca söz yerine gelir (true: sonuna kadar çaldı). */
export function soyle(ad: string): Promise<boolean> {
  calar ??= new Audio();
  const c = calar;
  c.src = `${KOK}${ad}.mp3`;
  kis(true);
  return new Promise((bitti) => {
    const son = (tam: boolean) => {
      if (c.paused || c.ended) kis(false);
      bitti(tam);
    };
    c.onended = () => son(true);
    c.onerror = () => son(false);
    c.onpause = () => {
      if (c.paused && !c.ended) son(false);
    };
    c.play().catch(() => son(false));
  });
}
export function sus() {
  calar?.pause();
  if (anlatim) {
    anlatim = null;
    speechSynthesis.cancel();
    kis(false);
  }
}

let anlatim: SpeechSynthesisUtterance | null = null;
/** Anlatıcının sesiyle kaydedilmiş hizmet adımları ("instagram-reklam-0"...); dosyaları hizmet/ klasöründedir */
const KAYITLI = new Set<string>([]);
/**
 * Hizmet adımının cümlesi. Kaydı varsa anlatıcı konuşur. Yoksa cihazın erkek
 * Türkçe sesi okur: sunumdaki anlatıcı erkektir, araya kadın sesi girmez. O da
 * yoksa sessiz geçer (false).
 */
export function konus(metin: string, ad: string): Promise<boolean> {
  if (!acik) return Promise.resolve(false);
  sus();
  if (KAYITLI.has(ad)) return soyle(`hizmet/${ad}`);
  if (!("speechSynthesis" in window)) return Promise.resolve(false);
  const sesler = speechSynthesis.getVoices().filter((s) => /^tr/i.test(s.lang) && /ahmet|tolga|\bcem\b|erkek|\bmale/i.test(s.name));
  if (!sesler.length) return Promise.resolve(false);
  const u = new SpeechSynthesisUtterance(metin);
  // aynı cihazda doğal sesler önce gelir
  u.voice = sesler.find((s) => /natural|premium|enhanced|geliştirilmiş|google/i.test(s.name)) ?? sesler[0];
  u.lang = "tr-TR";
  anlatim = u;
  kis(true);
  return new Promise((bitti) => {
    const son = (tam: boolean) => {
      if (anlatim === u) { anlatim = null; kis(false); }
      bitti(tam);
    };
    u.onend = () => son(true);
    u.onerror = () => son(false);
    speechSynthesis.speak(u);
  });
}

/* ---- müzik, ortam, efekt ---- */
type Dongu = { kazanc: GainNode; suzgec: BiquadFilterNode; seviye: number };
/** Döngülerin saniye olarak boyu; dosyanın sonunda başının devamı durur, dikiş duyulmaz */
const BOY = { muzik: 36.52, parti: 8.9954, "ortam-avlu": 14.2, "ortam-ofis": 11.3, motor: 3.5 };
type DonguAdi = keyof typeof BOY;
const EFEKT = ["dugme", "kart", "varis", "ac", "kapi", "zipla", "tas1", "tas2", "tas3", "ahsap1", "ahsap2", "ahsap3", "kedi", "bardak", "tabak", "isik", "alkis"];

let ctx: AudioContext | null = null;
let ana: GainNode;
let fon: GainNode; // konuşurken kısılan her şey
let acik = false;
let bekliyor = false;
let uyku = 0;
const kayit = new Map<string, Promise<AudioBuffer | null>>();
const hazir = new Map<string, AudioBuffer>();
const donguler = new Map<DonguAdi, Dongu>();

const yukle = (ad: string) => {
  let k = kayit.get(ad);
  if (!k) {
    k = fetch(`${KOK}${ad}.mp3`)
      .then((r) => r.arrayBuffer())
      .then((b) => new Promise<AudioBuffer>((al, olmadi) => void ctx!.decodeAudioData(b, al, olmadi)))
      .then((t) => {
        hazir.set(ad, t);
        return t;
      })
      .catch(() => null);
    kayit.set(ad, k);
  }
  return k;
};
const kay = (p: AudioParam, deger: number, sure: number) => p.setTargetAtTime(deger, ctx!.currentTime, sure);
const kis = (konusuyor: boolean) => {
  if (ctx) kay(fon.gain, konusuyor ? 0.38 : 1, konusuyor ? 0.12 : 0.5);
};

/** Döngüyü istenen seviyeye getirir; ilk kez gerekince yükler. kalin: uzaktan, duvarın arkasından duyulur */
const donguAyarla = (ad: DonguAdi, seviye: number, kalin = false) => {
  let d = donguler.get(ad);
  if (!d) {
    if (!seviye) return;
    const kazanc = ctx!.createGain();
    const suzgec = ctx!.createBiquadFilter();
    kazanc.gain.value = 0;
    suzgec.type = "lowpass";
    suzgec.frequency.value = kalin ? 420 : 18000;
    suzgec.connect(kazanc).connect(fon);
    const yeni = { kazanc, suzgec, seviye };
    donguler.set(ad, yeni);
    d = yeni;
    void yukle(ad).then((t) => {
      if (!t) return;
      const s = ctx!.createBufferSource();
      s.buffer = t;
      s.loop = true;
      s.loopStart = 0.12;
      s.loopEnd = 0.12 + BOY[ad];
      s.connect(suzgec);
      s.start(0, 0.12);
      kay(kazanc.gain, yeni.seviye, 0.6);
    });
  }
  d.seviye = seviye;
  kay(d.suzgec.frequency, kalin ? 420 : 18000, 0.25);
  if (hazir.has(ad)) kay(d.kazanc.gain, seviye, 0.45);
};

const durumla = () => {
  if (!ctx) return;
  clearTimeout(uyku);
  if (acik && !bekliyor) {
    void ctx.resume();
    kay(ana.gain, 1, 0.15);
  } else {
    kay(ana.gain, 0, 0.08);
    uyku = window.setTimeout(() => void ctx?.suspend(), 450);
  }
};
const gizlendi = () => {
  if (document.hidden) sus();
  bekliyor = document.hidden;
  durumla();
};

/** Dokunuşla birlikte çağrılır: sesi açar, kayıtları indirmeye başlar */
export function sesAc() {
  acik = true;
  if (!ctx) {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    // iPhone'da sessiz tuşu açıkken de video gibi duyulsun
    const oturum = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (oturum) oturum.type = "playback";
    ctx = new Ctx();
    ana = ctx.createGain();
    fon = ctx.createGain();
    ana.gain.value = 0;
    fon.connect(ana).connect(ctx.destination);
    document.addEventListener("visibilitychange", gizlendi);
  }
  bekliyor = false;
  durumla();
  EFEKT.forEach(yukle);
  if ("speechSynthesis" in window) speechSynthesis.getVoices(); // liste ilk istekte dolmaya başlar
  if (!calar) {
    // mekânlar sonradan, dokunuşsuz konuşur: oynatıcının izni şimdi alınır
    calar = new Audio(`${KOK}sessiz.mp3`);
    calar.play().catch(() => {});
  }
}
export function sesKapat() {
  acik = false;
  sus();
  durumla();
}
/** Ada ekrandan çıkınca bekler, dönünce kaldığı yerden sürer */
export function sesBeklet(x: boolean) {
  if (x) sus();
  bekliyor = x;
  durumla();
}

/**
 * Bulunulan yerin sesi. parti: Babylon'un müziği; "uzak" iken salonun
 * duvarının arkasından gelir, "sahne" iken ada müziğinin yerini alır.
 */
export function ortam({ iceride, parti }: { iceride: boolean; parti: "" | "uzak" | "sahne" }) {
  if (!ctx || !acik) return;
  donguAyarla("muzik", parti === "sahne" ? 0 : parti ? 0.22 : iceride ? 0.5 : 0.6);
  donguAyarla("parti", parti === "sahne" ? 0.75 : parti ? 0.55 : 0, parti !== "sahne");
  donguAyarla("ortam-avlu", iceride ? 0 : 0.7);
  donguAyarla("ortam-ofis", iceride ? 0.8 : 0);
}

const GUC: Record<string, number> = { tas: 0.3, ahsap: 0.3, dugme: 0.35, kart: 0.45, varis: 0.4, ac: 0.55, kapi: 0.6, zipla: 0.35, alkis: 0.6 };
let adimNo = 0;

/** Kısa oyun sesi. "tas" ve "ahsap" adımdır: üç kayıttan biri, her seferinde biraz farklı */
export function efekt(ad: string, perde = 1) {
  if (!ctx || !acik || bekliyor) return;
  if (ad === "motor" || ad === "motor-sus") return donguAyarla("motor", ad === "motor" ? 0.5 : 0);
  const adim = ad === "tas" || ad === "ahsap";
  const t = hazir.get(adim ? `${ad}${(adimNo++ % 3) + 1}` : ad);
  if (!t) return;
  const s = ctx.createBufferSource();
  const g = ctx.createGain();
  s.buffer = t;
  s.playbackRate.value = adim ? 0.92 + Math.random() * 0.18 : perde;
  g.gain.value = (GUC[ad] ?? 0.6) * (adim ? 0.75 + Math.random() * 0.35 : 1);
  s.connect(g).connect(ana);
  s.start();
}
