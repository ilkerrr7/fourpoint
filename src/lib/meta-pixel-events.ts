'use client';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackLead(eventId: string): void {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'Lead', {}, { eventID: eventId });
  }
}

export function trackPageView(): void {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'PageView');
  }
}

/**
 * İletişime geçme niyeti (WhatsApp, telefon). Piksel yalnızca çerez onayından
 * sonra yüklenir; onay yoksa window.fbq yoktur ve hiçbir şey gönderilmez.
 */
export function trackContact(): void {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'Contact');
  }
}

/** Standart olmayan olay (ör. "ReklamSaglikTesti"); parametre gönderilmez. */
export function trackCustomEvent(name: string): void {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('trackCustom', name);
  }
}
