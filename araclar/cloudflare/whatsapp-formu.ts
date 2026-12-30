// Yalnızca Cloudflare'deki v2 kopyasında kullanılır (hazirla.mjs, src/actions/contact-form.ts yerine koyar).
// Orada sunucu ve e-posta anahtarı yoktur: form aynı alanlarla WhatsApp mesajına dönüşür, hiçbir yere kaydedilmez.
import { contactFormSchema } from "@/lib/validations";
import { BUDGET_OPTIONS, SECTOR_OPTIONS } from "@/lib/form-options";
import { siteConfig } from "@/lib/site-config";
import type { ContactFormData, FormActionResult } from "@/types";

const etiket = (liste: readonly { value: string; label: string }[], v: string) => liste.find((o) => o.value === v)?.label ?? v;

export async function submitContactForm(_onceki: FormActionResult | null, formData: FormData): Promise<FormActionResult> {
  const al = (ad: string) => String(formData.get(ad) ?? "").trim();
  const veri: ContactFormData = {
    firstName: al("firstName"), lastName: al("lastName"), businessName: al("businessName"), phone: al("phone"),
    email: al("email"), sector: al("sector"), budgetRange: al("budgetRange"), message: al("message"),
    kvkkConsent: formData.get("kvkkConsent") === "on", _honey: al("_honey"),
  };
  const sonuc = contactFormSchema.safeParse(veri);
  if (!sonuc.success || veri._honey) {
    const errors: FormActionResult["errors"] = {};
    for (const s of sonuc.success ? [] : sonuc.error.issues) errors[s.path[0] as keyof ContactFormData] ??= s.message;
    return { success: false, message: "Lütfen formu kontrol edin.", errors };
  }
  const metin = [
    "Merhaba, görüşme ayarlamak istiyorum.",
    `İşletme: ${veri.businessName} (${etiket(SECTOR_OPTIONS, veri.sector)})`,
    veri.message,
    `Bütçe: ${etiket(BUDGET_OPTIONS, veri.budgetRange)}`,
    `Ad: ${veri.firstName} ${veri.lastName}`,
    `Telefon: ${veri.phone}`,
    veri.email && `E-posta: ${veri.email}`,
  ].filter(Boolean).join("\n");
  window.location.assign(`${siteConfig.contact.whatsapp}?text=${encodeURIComponent(metin)}`);
  return { success: false, message: "WhatsApp açılıyor. Hazırladığımız mesajı gönderdiğinizde bize ulaşır." };
}
