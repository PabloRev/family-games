// Página de gracias del sitio estático. El link de pago de Stripe vuelve acá con ?session_id={CHECKOUT_SESSION_ID}.
// Manda Purchase solo si este navegador inició ese pedido (pending_order) y una sola vez por pedido.
(function () {
  var q = new URLSearchParams(location.search), sid = q.get("session_id") || "";
  var NEXT = {
    "juego-": "Within 24 hours we email you your final cards to approve. You can swap a photo or redo any character.",
    "timeline-": "Within 24 hours we email you your timeline cards to approve. You can fix any year or swap a photo.",
    "trivia-": "Within 24 hours we email you your question cards to approve. You can edit any question.",
    "board-": "Within 48 hours we email you your board and cards to approve. You can change any square.",
  };
  var pend = null;
  try { pend = JSON.parse(localStorage.getItem("pending_order")); } catch (e) {}
  var okId = /^cs_(test|live)_[A-Za-z0-9]+$/.test(sid);
  if (okId) {
    document.getElementById("tRefNum").textContent = sid.slice(-8).toUpperCase();
    document.getElementById("tRef").hidden = false;
  }
  if (pend && pend.sku) {
    Object.keys(NEXT).forEach(function (k) { if (pend.sku.indexOf(k) === 0) document.getElementById("tNext").textContent = NEXT[k] + " Nothing prints until you approve."; });
  }
  var fresh = pend && Date.now() - (pend.at || 0) < 24 * 3600 * 1000;
  if (okId && fresh && window.Track) {
    Track.purchase({ session: sid, transaction_id: sid.slice(-8).toUpperCase(), value: pend.value, currency: "USD", items: pend.items || [] });
    try { localStorage.removeItem("pending_order"); } catch (e) {}
  }
})();
