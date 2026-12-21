import { Spotlight } from "@/components/effects/Spotlight";
import { ServiceDiagram } from "@/components/hizmetler/ServiceDiagram";
import type { Hizmet } from "@/lib/hizmetler";

/**
 * /hizmetler sayfasında bir hizmet satırı.
 *
 * Her zaman görünenler: başlık, "Bu yoksa ne oluyor?", süre, varsa not ve
 * kaynak. Kapsam ("Ne yapıyoruz") ve teslimatlar ("Elinize geçenler") yerel
 * <details> içinde: JavaScript olmadan açılır, metin HTML'de durduğu için
 * arama motorları da okur, sayfa da uzamaz.
 *
 * Satırın kendisi bir çapadır (id): Reklam Sağlık Testi ve "Nereden
 * başlamalı" kartları doğrudan satıra iner; inilen satır (:target) hafif bir
 * elektrik mavisi zeminle belli olur.
 */
export function ServiceRow({ hizmet, sira }: { hizmet: Hizmet; sira: number }) {
  const baslikId = `${hizmet.id}-baslik`;

  return (
    <article
      id={hizmet.id}
      aria-labelledby={baslikId}
      className="relative isolate overflow-hidden py-14 border-b border-deep target:bg-primary/5"
    >
      <Spotlight edge="bottom" />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 max-w-4xl">
        <span className="md:col-span-1 font-heading text-14 text-fg-subtle" aria-hidden="true">
          {String(sira).padStart(2, "0")}
        </span>

        <div className="md:col-span-11">
          {hizmet.diagram && (
            <div
              className="xl:hidden float-right ml-4 mb-2 w-[5.5rem] md:ml-6 md:w-[11rem]"
              aria-hidden="true"
            >
              <ServiceDiagram id={hizmet.diagram} size="small" margin="-45% 0px -45% 0px" />
            </div>
          )}

          <h3 id={baslikId} className="text-fg mb-5">
            {hizmet.title}
          </h3>

          <p className="text-13 font-medium tracking-[0.2em] uppercase text-accent">
            Bu yoksa ne oluyor?
          </p>
          <p className="mt-3 text-fg-muted text-18 leading-relaxed max-w-2xl">{hizmet.eksik}</p>

          {hizmet.fiyat && (
            <p className="mt-5 text-15 leading-relaxed text-fg max-w-2xl">
              <span className="text-fg-subtle">Fiyat:</span> {hizmet.fiyat}
            </p>
          )}

          {hizmet.sure && (
            <p className={`${hizmet.fiyat ? "mt-2" : "mt-5"} text-15 leading-relaxed text-fg max-w-2xl`}>
              <span className="text-fg-subtle">{hizmet.sureEtiketi ?? "Süre"}:</span> {hizmet.sure}
            </p>
          )}

          {hizmet.not && (
            <p className="mt-4 text-15 leading-relaxed text-fg-muted max-w-2xl border-l border-primary pl-4">
              <span className="text-fg font-medium">{hizmet.not.baslik}:</span> {hizmet.not.metin}
            </p>
          )}

          {hizmet.kaynak && (
            <p className="mt-3 text-13 text-fg-subtle">
              Kaynak:{" "}
              <a
                href={hizmet.kaynak.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline-offset-4 hover:underline hover:text-fg transition-colors duration-150"
              >
                {hizmet.kaynak.metin}
              </a>
            </p>
          )}

          <details className="group mt-6 clear-both">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-[var(--radius-button)] text-15 font-medium text-fg transition-colors duration-150 hover:text-accent [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">Kapsamı ve teslimatları gör</span>
              <span className="hidden group-open:inline">Kapsamı gizle</span>
              <span className="sr-only">: {hizmet.title}</span>
              <svg
                className="w-4 h-4 text-primary transition-transform duration-200 ease-out group-open:rotate-180"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </summary>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <h4 className="text-13 font-medium tracking-[0.2em] uppercase text-fg-subtle mb-4">
                  Ne yapıyoruz
                </h4>
                <ul className="space-y-3">
                  {hizmet.yapiyoruz.map((madde) => (
                    <li key={madde} className="flex items-baseline gap-3 text-fg-muted text-15 leading-relaxed">
                      <span className="text-primary shrink-0" aria-hidden="true">—</span>
                      {madde}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-13 font-medium tracking-[0.2em] uppercase text-fg-subtle mb-4">
                  Elinize geçenler
                </h4>
                <ul className="space-y-3">
                  {hizmet.teslimler.map((madde) => (
                    <li key={madde} className="flex items-start gap-3 text-fg text-15 leading-relaxed">
                      <svg
                        className="w-4 h-4 text-primary shrink-0 mt-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                      {madde}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </details>
        </div>
      </div>

      {hizmet.diagram && (
        <div
          className="hidden xl:block absolute right-0 top-1/2 w-[300px] -translate-y-1/2"
          aria-hidden="true"
        >
          <ServiceDiagram id={hizmet.diagram} size="stage" margin="-45% 0px -45% 0px" />
        </div>
      )}
    </article>
  );
}
