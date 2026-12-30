import type { Metadata } from "next";
import { Container, Badge, Button, Arrow } from "@/components/ui";
import { Sekil } from "@/components/marka/Sekil";

export const metadata: Metadata = {
  title: "Sayfa bulunamadı",
  description: "Aradığınız sayfa bulunamadı. Ana sayfadan devam edebilir ya da bize doğrudan yazabilirsiniz.",
  // replaces the layout's "index, follow", so the page does not carry two
  // contradicting robots tags next to the noindex Next injects for 404s
  robots: { index: false, follow: true },
};

/**
 * 404 — rendered inside the root layout, so the header and footer stay and
 * the visitor is never stranded. Next adds `robots: noindex` automatically.
 */
export default function NotFound() {
  return (
    <section className="relative overflow-clip">
      <Sekil
        bicim="konum"
        dizi={["konum", "arama"]}
        className="pointer-events-none !absolute inset-x-0 bottom-0 h-[40svh] md:inset-y-0 md:left-1/2 md:h-auto"
      />

      <Container className="relative z-10">
        <div className="flex min-h-[calc(100svh-4rem)] md:min-h-[calc(100svh-5rem)] flex-col justify-start pt-16 pb-[44svh] md:justify-center md:py-20 md:pr-[45%]">
          <div>
            <Badge>404</Badge>
          </div>
          <h1 className="mt-6 text-fg max-w-3xl">
            Aradığınız sayfa bulunamadı.
          </h1>
          <div>
            <p className="mt-6 max-w-xl text-18 text-fg-muted leading-relaxed">
              Bağlantı eskimiş ya da adres yanlış yazılmış olabilir. Ana sayfadan
              devam edebilir ya da bize doğrudan yazabilirsiniz.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button variant="primary" size="md" href="/">
                Ana sayfaya dön
              </Button>
              <Button variant="ghost" size="md" href="/iletisim">
                Bize yazın <Arrow />
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
