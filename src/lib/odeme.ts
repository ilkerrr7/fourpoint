import "server-only";

/** araclar/odeme Worker'ının adresi. PayTR anahtarları orada durur, sitede değil. */
export const ODEME_DEPO = process.env.ODEME_URL ?? "https://fourpoint-odeme.fourpointmedya.workers.dev";
export const ODEME_BASLIK = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
