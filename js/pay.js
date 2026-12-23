// Pago. Le pide al servidor (Supabase) el envío y la página de pago de Stripe. Sin apiUrl en js/config.js no hay pago.
// Se manda el total que vio el cliente solo para comparar: el servidor calcula el suyo y, si no coinciden, no cobra.
(function () {
  var CFG = window.TRACK_CONFIG || {}, API = /^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)[:\/])/.test(CFG.apiUrl || "") ? CFG.apiUrl.replace(/\/$/, "") : "";

  function call(name, body) {
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 25000);
    var h = { "Content-Type": "application/json" }; if (CFG.apiKey) h.apikey = CFG.apiKey;
    return fetch(API + "/" + name, { method: "POST", headers: h, body: JSON.stringify(body), signal: ac.signal }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || "server"); return j; });
    }).finally(function () { clearTimeout(t); });
  }
  function lines(a) { return a.map(function (l) { return Object.assign({ sku: l.sku, copias: l.qty }, l.order || {}); }); }

  window.Pay = {
    enabled: !!API,
    call: call,
    // Centavos de cada forma de envío para ese código postal: { standard, economy }.
    shipping: function (zip, a) { return call("cotizar", { zip: zip, lineas: lines(a) }).then(function (r) { return r.envios; }); },
    // o: { cart, zip, ship (forma de envío), email, total (centavos, con envío), value, items }
    go: function (o) {
      return call("pagar", { lineas: lines(o.cart), zip: o.zip, modo_envio: o.ship, email: o.email, total: o.total }).then(function (r) {
        if (!/^https:\/\/checkout\.stripe\.com\//.test(r.url)) throw new Error("bad_url");
        // Para que gracias.html mida la compra y saque estos juegos del carrito.
        try { localStorage.setItem("pending_order", JSON.stringify({ value: o.value, items: o.items, lines: o.cart.map(function (l) { return l.id; }), at: Date.now() })); } catch (e) {}
        location.href = r.url;
      });
    },
  };
})();
