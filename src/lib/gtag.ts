/**
 * Google tag (gtag.js) helpers for GA4 and Google Ads conversion tracking.
 *
 * Every event is pushed to `window.dataLayer`, so it is safe to call before
 * gtag.js has finished loading: the library replays the queue on load.
 *
 * Each event is sent as a GA4 event and, when a conversion label is set in the
 * environment, also as a Google Ads conversion (`send_to: AW-ID/LABEL`).
 *
 * Env vars (all NEXT_PUBLIC_, set them in the hosting dashboard too):
 *   NEXT_PUBLIC_GOOGLE_ADS_ID                 AW-XXXXXXXXXX
 *   NEXT_PUBLIC_GOOGLE_ADS_LABEL_PURCHASE
 *   NEXT_PUBLIC_GOOGLE_ADS_LABEL_ADD_TO_CART
 *   NEXT_PUBLIC_GOOGLE_ADS_LABEL_BEGIN_CHECKOUT
 *   NEXT_PUBLIC_GOOGLE_ADS_LABEL_WHATSAPP
 */

export const GA_MEASUREMENT_ID = "G-CCEKQ4Y5C6";
// Public ID, safe to ship. The env var overrides it if the account ever changes.
export const GOOGLE_ADS_ID =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "AW-18626785983";

const LABELS = {
  purchase: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_PURCHASE,
  add_to_cart: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_ADD_TO_CART,
  begin_checkout: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_BEGIN_CHECKOUT,
  whatsapp_click: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_WHATSAPP,
} as const;

type ConversionName = keyof typeof LABELS;

export type GtagItem = {
  item_id: string;
  item_name?: string;
  price?: number;
  quantity?: number;
};

type GtagParams = Record<string, unknown>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// gtag.js expects the `arguments` object on the dataLayer, not an array.
function gtag(..._args: unknown[]): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

function send(name: ConversionName, params: GtagParams): void {
  if (typeof window === "undefined") return;

  gtag("event", name, params);

  const label = LABELS[name];
  if (GOOGLE_ADS_ID && label) {
    gtag("event", "conversion", {
      ...params,
      send_to: `${GOOGLE_ADS_ID}/${label}`,
    });
  }
}

export function trackGoogleAddToCart(data: {
  items: GtagItem[];
  value: number;
  currency?: string;
}): void {
  send("add_to_cart", { currency: data.currency || "KES", ...data });
}

export function trackGoogleBeginCheckout(data: {
  items: GtagItem[];
  value: number;
  currency?: string;
}): void {
  send("begin_checkout", { currency: data.currency || "KES", ...data });
}

const PURCHASE_KEY_PREFIX = "gtag_purchase_";

/**
 * Fires the purchase event at most once per order in this browser.
 * Returns false when the order was already reported (reload, revisit, back button).
 */
export function trackGooglePurchase(data: {
  transactionId: string;
  value: number;
  currency?: string;
  shipping?: number;
  items: GtagItem[];
}): boolean {
  if (typeof window === "undefined" || !data.transactionId) return false;

  const key = `${PURCHASE_KEY_PREFIX}${data.transactionId}`;
  try {
    if (window.localStorage.getItem(key)) return false;
    window.localStorage.setItem(key, String(Date.now()));
  } catch {
    // Storage blocked (private mode): fall through. Google still dedupes
    // conversions that share a transaction_id.
  }

  send("purchase", {
    transaction_id: data.transactionId,
    value: data.value,
    currency: data.currency || "KES",
    shipping: data.shipping,
    items: data.items,
  });
  return true;
}

export function trackGoogleWhatsAppClick(location: string): void {
  send("whatsapp_click", { link_location: location });
}
