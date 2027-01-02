import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { bilgi } from "@/lib/onizleme/bilgi";

const orta = await readFile(join(process.cwd(), "src/lib/onizleme/Poppins-Medium.ttf")), kalin = await readFile(join(process.cwd(), "src/lib/onizleme/Poppins-SemiBold.ttf"));
const logo = `data:image/svg+xml;base64,${(await readFile(join(process.cwd(), "public/logo-yatay.svg"))).toString("base64")}`;
const isaret = `data:image/svg+xml;base64,${(await readFile(join(process.cwd(), "public/logo.svg"))).toString("base64")}`;

/** Linkin kapak görseli. Metin adresten alınmaz: ad şifreli plandan, konu sayfanın türünden gelir. */
export async function GET(istek: Request, { params }: { params: Promise<{ yol: string[] }> }) {
  const { yol } = await params, u = new URL(istek.url), b = await bilgi(yol, u.searchParams.get("k") ?? "", u.origin);
  if (!b) return new Response(null, { status: 404 });
  const ad = b.ad || b.konu, boy = ad.length > 20 ? 78 : ad.length > 13 ? 92 : 112;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#F7F4EE", padding: "64px 72px", fontFamily: "Poppins", color: "#0B1424" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 740, height: "100%", justifyContent: "space-between" }}>
          <img src={logo} width={220} height={67} alt="" />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <div style={{ display: "flex", fontSize: boy, fontWeight: 600, lineHeight: 1.08, letterSpacing: "-0.02em" }}>{ad}</div>
            {b.ad ? <div style={{ display: "flex", marginTop: 30, padding: "12px 30px", borderRadius: 60, background: "#1F63E6", color: "#FFFFFF", fontSize: 42, fontWeight: 500 }}>{b.konu}</div> : null}
          </div>
          <div style={{ display: "flex", fontSize: 28, fontWeight: 500, color: "#1F63E6" }}>fourpointmedya.com</div>
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "flex-end" }}><img src={isaret} width={300} height={300} alt="" /></div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: "Poppins", data: orta, weight: 500, style: "normal" }, { name: "Poppins", data: kalin, weight: 600, style: "normal" }], headers: { "Cache-Control": "private, max-age=3600", "X-Robots-Tag": "noindex, nofollow" } },
  );
}
