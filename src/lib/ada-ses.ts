/**
 * Adanın sesi: sunumun ve avludaki mekânların seslendirmesi, Babylon'da çalan
 * kısa ritim. Kayıtlar public/media/ada-ses/, metinleri BomontiAda.tsx'teki
 * yazılarla aynıdır: yazı değişirse kayıt da yenilenir.
 *
 * Tek bir oynatıcı kullanılır: iPhone sesi yalnızca dokunuşla açar ve izin o
 * oynatıcıda kalır.
 */
let calar: HTMLAudioElement | null = null;

/** Kaydı çalar; bitince, kesilince ya da çalamayınca söz yerine gelir (true: sonuna kadar çaldı). */
export function soyle(ad: string): Promise<boolean> {
  calar ??= new Audio();
  const c = calar;
  c.src = `/media/ada-ses/${ad}.mp3`;
  return new Promise((bitti) => {
    c.onended = () => bitti(true);
    c.onerror = () => bitti(false);
    c.onpause = () => {
      if (c.paused && !c.ended) bitti(false);
    };
    c.play().catch(() => bitti(false));
  });
}
export function sus() {
  calar?.pause();
}

let ritimCtx: AudioContext | null = null;
let ritimSaat = 0;

/** Babylon'da dans: kendi yazdığımız dört vuruşluk ritim */
export function ritim(acik: boolean) {
  window.clearInterval(ritimSaat);
  ritimSaat = 0;
  if (!acik) return void ritimCtx?.suspend();
  ritimCtx ??= new AudioContext();
  const c = ritimCtx;
  void c.resume();
  const vur = (t: number, tur: OscillatorType, f0: number, f1: number, sure: number, guc: number) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = tur;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + sure);
    g.gain.setValueAtTime(guc, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + sure);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + sure);
  };
  const BAS = [55, 55, 65.4, 73.4, 55, 55, 82.4, 73.4];
  const EZGI = [440, 0, 523, 0, 587, 523, 0, 659];
  let n = 0;
  let an = c.currentTime + 0.05;
  ritimSaat = window.setInterval(() => {
    while (an < c.currentTime + 0.3) {
      if (n % 2 === 0) vur(an, "sine", 150, 42, 0.24, 0.32);
      else vur(an, "triangle", BAS[(n >> 1) % 8], BAS[(n >> 1) % 8], 0.2, 0.16);
      if (EZGI[n % 8]) vur(an, "sine", EZGI[n % 8], EZGI[n % 8], 0.22, 0.05);
      n++;
      an += 0.245;
    }
  }, 90);
}
