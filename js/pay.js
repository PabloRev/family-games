// Pago sin servidor (GitHub Pages): manda al cliente al link de pago de Stripe de la versión elegida.
// Los links van en js/config.js, en TRACK_CONFIG.paymentLinks[sku][copias], por ejemplo:
//   paymentLinks: { "timeline-54": { "1": "https://buy.stripe.com/test_...", "2": "https://buy.stripe.com/test_..." } }
// Antes de salir guarda el pedido en este navegador, para que /gracias pueda mandar el evento de compra.
(function () {
  var CFG = window.TRACK_CONFIG || {};
  var LINK_RE = /^https:\/\/(buy\.stripe\.com|checkout\.stripe\.com)\//;

  function linkFor(sku, copies) {
    var m = CFG.paymentLinks && CFG.paymentLinks[sku];
    var u = m && m[String(copies)];
    return u && LINK_RE.test(u) ? u : "";
  }

  // o: { sku, copies, value, items, email, funnelId }
  function go(o) {
    var url = linkFor(o.sku, o.copies);
    if (!url) return false;
    try {
      localStorage.setItem("pending_order", JSON.stringify({ sku: o.sku, copies: o.copies, value: o.value, items: o.items, at: Date.now() }));
    } catch (e) {}
    var u = new URL(url);
    if (o.funnelId && /^[A-Za-z0-9_-]{1,200}$/.test(o.funnelId)) u.searchParams.set("client_reference_id", o.funnelId);
    if (o.email) u.searchParams.set("prefilled_email", o.email);
    location.href = u.toString();
    return true;
  }

  window.Pay = { enabled: !!CFG.paymentLinks, linkFor: linkFor, go: go };
})();
