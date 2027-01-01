"use client";

import { useEffect } from "react";
import { izliAdres, kanal } from "@/lib/kanal";
import { siteConfig } from "@/lib/site-config";

/**
 * Sitedeki bütün WhatsApp bağlantılarına, dokunulduğu anda ziyaretçinin
 * geldiği kanalı ekler. Betik çalışmazsa bağlantı olduğu gibi açılır.
 */
export function KanalIzi() {
  useEffect(() => {
    kanal();
    const dokun = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (a && siteConfig.contact.whatsapp && a.href.indexOf(siteConfig.contact.whatsapp) === 0) a.href = izliAdres(a.href, kanal());
    };
    // auxclick: orta tuşla yeni sekmede açma
    document.addEventListener("click", dokun, true);
    document.addEventListener("auxclick", dokun, true);
    return () => {
      document.removeEventListener("click", dokun, true);
      document.removeEventListener("auxclick", dokun, true);
    };
  }, []);
  return null;
}
