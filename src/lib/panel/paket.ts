import "server-only";
import { createDecipheriv, pbkdf2 as pbkdf2Geri } from "node:crypto";
import { promisify } from "node:util";
import sifreli from "./paket.json";
import type { Canli } from "./meta";

const pbkdf2 = promisify(pbkdf2Geri);

type Paket = {
  hesap: Record<string, string>;
  ig: Record<string, string>;
  plan: { m: string; t: string; tur: string; ad: string; durum: string }[];
  musteri: {
    ad: string;
    lat: number | null;
    lon: number | null;
    semt: string;
    yonetici: string | null;
    eksik: string[];
    plan_var: boolean;
  }[];
  yedek: Canli | null;
};

let acik: { k: string; p: Paket } | null = null;

/**
 * Depo herkese açık olduğu için müşteri listesi ve plan burada AES-256-GCM ile
 * şifreli durur. Ayrı bir şifre kaydı yoktur: paketi açan anahtar doğrudur.
 * Anahtar 144 bit rastgeledir, bu yüzden denenerek bulunamaz.
 */
export async function paketAc(k: string): Promise<Paket | null> {
  if (acik?.k === k) return acik.p;
  if (k.length < 20 || k.length > 64) return null;
  const [s, v, c] = [sifreli.s, sifreli.v, sifreli.c].map((x) => Buffer.from(x, "base64"));
  try {
    const coz = createDecipheriv("aes-256-gcm", await pbkdf2(k, s, 100_000, 32, "sha256"), v);
    coz.setAuthTag(c.subarray(-16));
    const p = JSON.parse(Buffer.concat([coz.update(c.subarray(0, -16)), coz.final()]).toString("utf8")) as Paket;
    acik = { k, p };
    return p;
  } catch {
    return null;
  }
}
