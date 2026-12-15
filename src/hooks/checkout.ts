"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "./use-toast";
import { Product } from "@/lib/api/types";
import { useCartStore } from "@/lib/cart/cart-store";
import { getProductEffectivePrice, getUnitPrice } from "@/lib/api/product-utils";
import {
  trackAddToCart,
  trackInitiateCheckout,
} from "@/lib/metaPixel";
import { trackGoogleAddToCart, trackGoogleBeginCheckout } from "@/lib/gtag";

export function useCartCheckout() {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.getSubtotal());

  async function startCheckoutFlow() {
    if (!items.length) {
      toast({
        variant: "destructive",
        description: "Your cart is empty.",
      });
      return;
    }

    trackInitiateCheckout({
      content_ids: items.map((item) => item.productId),
      contents: items.map((item) => ({
        id: item.productId,
        quantity: item.quantity,
        item_price: getUnitPrice(item),
      })),
      value: subtotal,
      currency: items[0]?.currency || "KES",
      num_items: items.reduce((sum, item) => sum + item.quantity, 0),
      content_type: "product",
    });
    trackGoogleBeginCheckout({
      items: items.map((item) => ({
        item_id: item.productId,
        item_name: item.title,
        price: getUnitPrice(item),
        quantity: item.quantity,
      })),
      value: subtotal,
      currency: items[0]?.currency || "KES",
    });

    setPending(true);
    router.push("/checkout");
    setPending(false);
  }

  return { startCheckoutFlow, pending };
}

export function useQuickBuy() {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const clearCart = useCartStore((s) => s.clearCart);

  async function startCheckoutFlow(values: {
    product: Product;
    selectedOptions: Record<string, string>;
    quantity: number;
  }) {
    setPending(true);
    try {
      const unitPrice = getProductEffectivePrice(values.product);
      const value = unitPrice * values.quantity;
      const currency = values.product.currency || "KES";

      trackAddToCart({
        content_ids: [values.product._id],
        content_name: values.product.title,
        content_type: "product",
        contents: [
          {
            id: values.product._id,
            quantity: values.quantity,
            item_price: unitPrice,
          },
        ],
        value,
        currency,
        num_items: values.quantity,
      });

      trackInitiateCheckout({
        content_ids: [values.product._id],
        content_name: values.product.title,
        content_type: "product",
        contents: [
          {
            id: values.product._id,
            quantity: values.quantity,
            item_price: unitPrice,
          },
        ],
        value,
        currency,
        num_items: values.quantity,
      });

      const googleItems = [
        {
          item_id: values.product._id,
          item_name: values.product.title,
          price: unitPrice,
          quantity: values.quantity,
        },
      ];
      trackGoogleAddToCart({ items: googleItems, value, currency });
      trackGoogleBeginCheckout({ items: googleItems, value, currency });

      clearCart();
      addItem(values);
      router.push("/checkout");
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        description: "Failed to start checkout. Please try again.",
      });
    } finally {
      setPending(false);
    }
  }

  return { startCheckoutFlow, pending };
}
