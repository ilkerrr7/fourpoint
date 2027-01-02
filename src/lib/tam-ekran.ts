/** Telefon ve tablet: ada.css'teki dokunmatik koşuluyla aynı */
export const dokunmatikMi = () => matchMedia("(pointer: coarse), (max-width: 767px)").matches;

/** Oyuna girince tarayıcı çubukları da çekilir. iPhone'da tarayıcı buna izin vermez; orada sahne görünen alanı doldurur. */
export function tamEkranAc() {
  if (!matchMedia("(pointer: coarse)").matches || document.fullscreenElement) return;
  document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {});
}

export async function tamEkranKapat() {
  if (!document.fullscreenElement) return;
  await document.exitFullscreen().catch(() => {});
}
