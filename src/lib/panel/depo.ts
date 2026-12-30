import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

/**
 * CRM kayıtlarının kalıcı deposu: tek bir Redis tablosu, her kayıt bir alan.
 *
 * Vercel'deki Upstash Redis bağlantısı KV_REST_API_* değişkenlerini kendisi
 * ekler. Bağlı değilse `depoVar` false olur ve panel kayıtları cihazda tutar.
 * Her kayıt panel anahtarıyla şifrelenir: Redis'e bakan kişi bir şey okuyamaz.
 * Panel şifresi değişirse eski kayıtlar açılmaz, önce yeniden şifrelenmelidir.
 */
const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const TABLO = "fp:crm:1";

/** `tur` kaydın modülünü, `g` son değişiklik anını (ms) söyler. Kalan alanları modülün kendisi belirler. */
export type Kayit = { id: string; tur: string; g: number; sil?: boolean; [alan: string]: unknown };

export const depoVar = Boolean(URL_ && TOKEN);

async function redis<T>(...komut: string[]): Promise<T> {
  const cevap = await fetch(URL_!, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(komut),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!cevap.ok) throw new Error(`Depo ${cevap.status}`);
  return ((await cevap.json()) as { result: T }).result;
}

// Panel anahtarı 144 bit rastgele olduğu için yavaş türetmeye gerek yok.
const turet = (anahtar: string) => createHash("sha256").update(`fp-crm-1|${anahtar}`).digest();

function kilitle(anahtar: Buffer, k: Kayit): string {
  const v = randomBytes(12);
  const s = createCipheriv("aes-256-gcm", anahtar, v);
  return Buffer.concat([v, s.update(JSON.stringify(k), "utf8"), s.final(), s.getAuthTag()]).toString("base64");
}

function coz(anahtar: Buffer, metin: string | null): Kayit | null {
  if (!metin) return null;
  try {
    const b = Buffer.from(metin, "base64");
    const c = createDecipheriv("aes-256-gcm", anahtar, b.subarray(0, 12));
    c.setAuthTag(b.subarray(-16));
    return JSON.parse(Buffer.concat([c.update(b.subarray(12, -16)), c.final()]).toString("utf8")) as Kayit;
  } catch {
    return null;
  }
}

export async function kayitlariOku(anahtar: string): Promise<Kayit[]> {
  const a = turet(anahtar);
  return (await redis<string[]>("HVALS", TABLO)).flatMap((x) => coz(a, x) ?? []);
}

/** Aynı kaydın daha yenisi depoda duruyorsa eskisi yazılmaz (iki cihaz aynı anda çalışabilir). */
export async function kayitlariYaz(anahtar: string, gelen: Kayit[]): Promise<void> {
  const a = turet(anahtar);
  const eski = await redis<(string | null)[]>("HMGET", TABLO, ...gelen.map((k) => k.id));
  const yaz = gelen.filter((k, i) => (coz(a, eski[i])?.g ?? -1) < k.g);
  if (yaz.length) await redis("HSET", TABLO, ...yaz.flatMap((k) => [k.id, kilitle(a, k)]));
}
