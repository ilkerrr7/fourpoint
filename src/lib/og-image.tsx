import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Sayfa başına paylaşım görseli (Open Graph / Twitter), Next'in
 * `opengraph-image.tsx` dosya kuralıyla üretilir: derleme anında bir kez
 * çizilir ve önbelleklenir. Krem zeminde logo, konu ve başlık; sağda buz zeminde amblem.
 * `public/media/og-image.png` dosya kuralı olmayan rotalar için yedek kalır.
 *
 * Poppins: next/font'un indirdiği dosyalar woff2'dir ve ImageResponse
 * (satori) bunu okuyamaz; bu yüzden yazı tipi derleme anında Google
 * Fonts'tan yalnızca kullanılan karakterlerle (text=) TTF olarak alınır.
 */
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const KREM = "#F7F4EE";
const LACIVERT = "#0B1424";
const GRI = "#4A5568";
const GOK = "#1FA8E8";
const BUZ = "#DDF1FC";

const svgSrc = (veri: string) => `data:image/svg+xml;base64,${veri}`;
const logoSrc = svgSrc(await readFile(join(process.cwd(), "public/marka/logo-acik.svg"), "base64"));
const amblemSrc = svgSrc(await readFile(join(process.cwd(), "public/marka/amblem-acik.svg"), "base64"));

async function poppins(weight: 500 | 600, text: string): Promise<ArrayBuffer> {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Poppins:wght@${weight}&text=${encodeURIComponent(text)}`,
    // eski bir tarayıcı kimliği: Google Fonts woff2 yerine TTF/woff verir
    { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 6.1; WOW64; rv:27.0) Gecko/20100101 Firefox/27.0" } },
  ).then((r) => r.text());
  const url = css.match(/src: url\((.+?)\) format\('(?:woff|truetype|opentype)'\)/)?.[1];
  if (!url) throw new Error("Poppins yazı tipi alınamadı (OG görseli)");
  return fetch(url).then((r) => r.arrayBuffer());
}

export async function ogImage({ eyebrow, title }: { eyebrow: string; title: string }) {
  const domain = "fourpointmedya.com";
  const [semibold, medium] = await Promise.all([poppins(600, title), poppins(500, eyebrow + domain)]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: KREM,
          color: LACIVERT,
          fontFamily: "Poppins",
        }}
      >
        <div
          style={{
            width: 800,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "60px 40px 60px 64px",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse JSX, next/image yok */}
          <img src={logoSrc} width={223} height={68} alt="" />
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, color: GRI, fontSize: 26, fontWeight: 500 }}>
              <div style={{ width: 16, height: 16, borderRadius: 16, background: GOK }} />
              <span>{eyebrow}</span>
            </div>
            <div style={{ fontSize: 62, fontWeight: 600, lineHeight: 1.08, letterSpacing: "-0.03em" }}>{title}</div>
          </div>
          <span style={{ color: GRI, fontSize: 24, fontWeight: 500 }}>{domain}</span>
        </div>
        <div style={{ flex: 1, height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: BUZ }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse JSX, next/image yok */}
          <img src={amblemSrc} width={290} height={300} alt="" />
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Poppins", data: semibold, weight: 600, style: "normal" },
        { name: "Poppins", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
