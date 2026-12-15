"use client";

import { useEffect } from "react";
import { trackGooglePurchase, type GtagItem } from "@/lib/gtag";

/**
 * Reports the order to Google once. Rendered only after the server has loaded the
 * real order, so it never fires for a failed or missing order. Reloads and
 * revisits are blocked by a per-order flag in localStorage.
 */
export default function GooglePurchaseTracker({
  orderNumber,
  total,
  shipping,
  items,
}: {
  orderNumber: string;
  total: number;
  shipping: number;
  items: GtagItem[];
}) {
  useEffect(() => {
    trackGooglePurchase({
      transactionId: orderNumber,
      value: total,
      currency: "KES",
      shipping,
      items,
    });
    // Run once per mount; the dedupe flag handles remounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
