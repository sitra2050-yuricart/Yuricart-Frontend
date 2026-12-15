"use client";

import { useEffect } from "react";
import { trackGoogleWhatsAppClick } from "@/lib/gtag";

/**
 * Tracks every click on a WhatsApp link (wa.me / api.whatsapp.com) site-wide
 * with one delegated listener, so new WhatsApp buttons are covered automatically.
 */
export default function GoogleAdsTracking() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target as Element | null;
      const link = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link) return;

      const href = link.getAttribute("href") || "";
      if (!/^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(href)) return;

      const label =
        link.getAttribute("aria-label") || link.textContent?.trim() || "WhatsApp link";
      trackGoogleWhatsAppClick(`${window.location.pathname} | ${label.slice(0, 60)}`);
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
