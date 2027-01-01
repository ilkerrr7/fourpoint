import "server-only";
import type { ContactFormData } from "@/types";
import { BUDGET_OPTIONS, SECTOR_OPTIONS } from "@/lib/form-options";
import { kanalCoz } from "@/lib/kanal";

/**
 * Site formundan gelen talep CRM'e (/panel) buradan gider. CRM kayıtları
 * kullanıcının bilgisayarında durduğu için talep, panel açılana kadar
 * araclar/talep Worker'ında şifreli bekler.
 */
const DEPO = process.env.TALEP_URL ?? "https://fourpoint-talep.fourpointmedya.workers.dev";

async function sor(yol: string, govde: unknown, yetki?: string) {
  const y = await fetch(DEPO + yol, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(yetki ? { Authorization: yetki } : {}) },
    body: JSON.stringify(govde),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!y.ok) throw new Error(`Talep deposu ${y.status}`);
  return y.json();
}

const etiket = (L: { value: string; label: string }[], k: string) => L.find((x) => x.value === k)?.label ?? k;

export async function talepYaz(d: ContactFormData, kanal: string): Promise<{ success: boolean; error?: string }> {
  try {
    await sor("/form", {
      ad: `${d.firstName} ${d.lastName}`,
      isletme: d.businessName,
      tel: d.phone,
      eposta: d.email,
      sektor: etiket(SECTOR_OPTIONS, d.sector),
      butce: etiket(BUDGET_OPTIONS, d.budgetRange),
      metin: d.message,
      kanal: kanalCoz(kanal),
    });
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/** null: depoya ulaşılamadı. */
export async function talepOku(son: number, yetki: string): Promise<unknown[] | null> {
  return sor("/oku", { son }, yetki).catch(() => null);
}
