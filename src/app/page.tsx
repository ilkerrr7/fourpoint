import type { Metadata } from "next";
import { PageTransition } from "@/components/layout/PageTransition";
import { pageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/lib/site-config";
import { Hero } from "@/components/home/Hero";
import { PainPoints } from "@/components/home/PainPoints";
import { Services } from "@/components/home/Services";
import { Konum } from "@/components/home/Konum";
import { EngineConsole } from "@/components/home/EngineConsole";
import { Automation } from "@/components/home/Automation";
import { RnD } from "@/components/home/RnD";
import { Process } from "@/components/home/Process";
import { Differentiators } from "@/components/home/Differentiators";
import { PricingLogic } from "@/components/home/PricingLogic";
import { FAQ } from "@/components/home/FAQ";
import { ClosingCTA } from "@/components/home/ClosingCTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqPageJsonLd } from "@/lib/schema";
import { faqItems } from "@/lib/faq";

export const metadata: Metadata = pageMetadata({
  title: siteConfig.homeTitle,
  description: siteConfig.description,
  path: "/",
  absolute: true,
});

export default function HomePage() {
  return (
    <PageTransition>
      {/* SSS bölümüyle aynı veriden üretilir, elle yazılmaz */}
      <JsonLd data={faqPageJsonLd(faqItems)} />
      <Hero />
      <PainPoints />
      <Services />
      <Konum />
      <EngineConsole />
      <Automation />
      <RnD />
      <Process />
      <Differentiators />
      <PricingLogic />
      <FAQ />
      <ClosingCTA />
    </PageTransition>
  );
}
