/**
 * The order confirmation page looks an order up by order number plus the checkout
 * email. Keeping that email out of the address bar stops it reaching analytics and
 * ad tags (they send the page URL with every event), browser history and referrers.
 *
 * Before navigating we leave the email in a short-lived cookie scoped to the
 * confirmation page; the page reads it on the server. Links that still carry
 * `?email=` (old emails, bookmarks) keep working.
 */
export const ORDER_EMAIL_COOKIE = "yc_order_email";

export function rememberOrderEmail(email: string): void {
  if (typeof document === "undefined" || !email) return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${ORDER_EMAIL_COOKIE}=${encodeURIComponent(email)}; Path=/checkout-success; Max-Age=3600; SameSite=Lax${secure}`;
}
