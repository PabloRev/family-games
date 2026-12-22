// Página de gracias del sitio estático. Stripe vuelve acá con ?session_id={CHECKOUT_SESSION_ID}.
// Manda Purchase solo si este navegador inició ese pedido (pending_order) y una sola vez por pedido.
(function () {
  var q = new URLSearchParams(location.search), sid = q.get("session_id") || "";
  var pend = null;
  try { pend = JSON.parse(localStorage.getItem("pending_order")); } catch (e) {}
  var okId = /^cs_(test|live)_[A-Za-z0-9]+$/.test(sid);
  if (okId) {
    document.getElementById("tRefNum").textContent = sid.slice(-8).toUpperCase();
    document.getElementById("tRef").hidden = false;
  }
  var fresh = pend && Date.now() - (pend.at || 0) < 24 * 3600 * 1000;
  if (okId && fresh && window.Track) {
    Track.purchase({ session: sid, transaction_id: sid.slice(-8).toUpperCase(), value: pend.value, currency: "USD", items: pend.items || [] });
    // Salen del carrito solo los juegos de este pago.
    try {
      var left = (JSON.parse(localStorage.getItem("fg_cart")) || []).filter(function (l) { return (pend.lines || []).indexOf(l.id) < 0; });
      localStorage.setItem("fg_cart", JSON.stringify(left)); localStorage.removeItem("fg_pack"); localStorage.removeItem("pending_order");
    } catch (e) { console.warn("no se pudo vaciar el carrito", e.name); }
  }
})();
