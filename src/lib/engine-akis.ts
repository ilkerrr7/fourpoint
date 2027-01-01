/**
 * FP·Engine'in temsili akışı: ana sayfadaki konsol (EngineConsole) ve 3D
 * ofisteki tek satırlık şerit (ServiceFlowHUD) aynı olayları gösterir. Gerçek
 * hesap verisi değildir; gösterildiği her yerde "Temsili" yazar.
 */
export const EVENTS: readonly { tag: string; text: string }[] = [
  { tag: "Bütçe akışı", text: "Harcama plan dahilinde ilerliyor" },
  { tag: "Kreatif yorgunluğu", text: "Görsel 3 için yenileme sinyali" },
  { tag: "Maliyet", text: "Kitle C: maliyet yükseliyor" },
  { tag: "Çakışma", text: "İki kampanya aynı kitleye yarışıyor" },
  { tag: "Ölçüm", text: "Pixel ve CAPI eşleşmesi doğrulandı" },
  { tag: "Bütçe akışı", text: "Öneri: A setinden B setine kaydır" },
  { tag: "Zamanlama", text: "Akşam saatlerinde dönüşüm artıyor" },
];

/** the feed's clock starts at 03:00 — "gece üçte bütçeyi izleyecek olan sistem" */
const START_MINUTES = 3 * 60;
const STEP_MINUTES = 7;

export function clock(seq: number): string {
  const total = (START_MINUTES + seq * STEP_MINUTES) % (24 * 60);
  const h = String(Math.floor(total / 60)).padStart(2, "0");
  const m = String(total % 60).padStart(2, "0");
  return `${h}:${m}`;
}

