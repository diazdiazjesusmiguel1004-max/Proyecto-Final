// Helper de eventos para Google Tag Manager (dataLayer) y Google Analytics 4 (gtag)
export function trackEvent(eventName, params = {}) {
  if (typeof window === "undefined") return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    ...params,
  });

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
  }
}

export function trackAddToCart(producto) {
  trackEvent("add_to_cart", {
    currency: "PEN",
    value: Number(producto.precio || 0),
    items: [
      {
        item_id: producto._id || producto.id,
        item_name: producto.nombre,
        item_category: producto.categoria,
        price: Number(producto.precio || 0),
        quantity: 1,
      },
    ],
  });
}

export function trackPurchase(pedido) {
  trackEvent("purchase", {
    transaction_id: pedido._id,
    currency: "PEN",
    value: Number(pedido.total || 0),
    items: (pedido.items || []).map((i) => ({
      item_id: i.productoId,
      item_name: i.nombre,
      price: Number(i.precio),
      quantity: Number(i.cantidad),
    })),
  });
}

export function trackLogin(method) {
  trackEvent("login", { method });
}
