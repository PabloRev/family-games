// Carrito. Las líneas viven en localStorage (juego, copias, nombre de la caja y mail).
// Las fotos y respuestas de cada juego quedan en este teléfono, en Crops, para poder editarlas. Todo vence a los 7 días.
// Un precio nunca se guarda: se calcula cada vez con SKUS y Price.
(function () {
  var KEY = "fg_cart", PACK = "fg_pack", WEEK = 7 * 24 * 3600 * 1000, MAX = 10;

  function read() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY)) || [];
      return a.filter(function (l) { return l && window.SKUS[l.sku] && l.qty >= 1 && Date.now() - l.at < WEEK; });
    } catch (e) { return []; }
  }
  function write(a) {
    try { localStorage.setItem(KEY, JSON.stringify(a)); return true; }
    catch (e) { console.warn("no se pudo guardar el carrito", e.name); return false; }
  }
  function count(a) { return (a || read()).reduce(function (n, l) { return n + l.qty; }, 0); }
  function units(a) {
    var out = [];
    a.forEach(function (l) { for (var i = 0; i < l.qty; i++) out.push({ line: l.id, game: window.SKUS[l.sku].game, price: window.SKUS[l.sku].price }); });
    return out;
  }

  // o: { id, sku, family, email, key, state, make, order }. id existente = actualiza esa línea y respeta sus copias.
  // make: lo que se manda al servidor al pagar { content, files (fotos en Crops), consent, demo }. Lo usa js/pedidos.js.
  // Devuelve una promesa con: "ok", "full" (llegó al máximo) o "error" (el navegador no deja guardar).
  function add(o) {
    var a = read(), old = a.filter(function (l) { return l.id === o.id; })[0];
    if (!old && count(a) >= MAX) return Promise.resolve("full");
    var line = { id: o.id, sku: o.sku, qty: old ? old.qty : 1, family: o.family, email: o.email, key: o.key, order: o.order || null, at: Date.now() };
    a = old ? a.map(function (l) { return l.id === o.id ? line : l; }) : a.concat(line);
    return Promise.all([Crops.put("draft:" + o.id, o.state), Crops.put("make:" + o.id, o.make)]).then(function (r) { return r[1] && write(a) ? "ok" : "error"; });
  }
  function setQty(id, n) {
    var a = read(), l = a.filter(function (x) { return x.id === id; })[0];
    if (!l || n < 1 || count(a) - l.qty + n > MAX) return false;
    l.qty = n; return write(a);
  }
  // La clave del pedido guardado en el servidor. null = hay que mandarlo de nuevo.
  function setOrder(id, order) { var a = read(); a.forEach(function (l) { if (l.id === id) l.order = order; }); write(a); }
  function remove(id) { write(read().filter(function (l) { return l.id !== id; })); }
  function restore(line, at) { var a = read(); a.splice(at, 0, line); write(a); }

  // Vuelve a poner las respuestas del juego en su paso a paso. Da la dirección, o null si ya no están en este teléfono.
  function edit(line) {
    return Crops.get("draft:" + line.id).then(function (state) {
      if (!state) return null;
      try { sessionStorage.setItem(line.key, JSON.stringify(state)); } catch (e) { return null; }
      return window.GAMES.byId(window.SKUS[line.sku].game).url + demo() + "#review";
    });
  }
  // Un juego sin terminar queda en este teléfono 7 días, para que el link del mail lo encuentre. Con datos de muestra no.
  function keep(game, state) { if (!demo()) Crops.put("last:" + game, state); }
  // Llega desde un mail con ?seguir=1: vuelve al juego donde quedó. En otro teléfono no está, y se dice.
  function resume(game, key) {
    if (!/[?&]seguir=1/.test(location.search)) return;
    var clean = location.pathname + location.search.replace(/([?&])seguir=1(&|$)/, function (m, a, b) { return b ? a : ""; });
    Crops.get("last:" + game).then(function (state) {
      if (!state) {
        history.replaceState(history.state, "", clean + location.hash);
        var p = document.createElement("p"); p.className = "backnote"; p.setAttribute("role", "status");
        p.textContent = "Your game is not on this device. Open the link on the phone or computer you used, or start again here. We keep it for 7 days.";
        document.querySelector("main").prepend(p); return;
      }
      try { sessionStorage.setItem(key, JSON.stringify(state)); } catch (e) { console.warn("no se pudo recuperar el juego", e.name); return; }
      // Con solo cambiar el paso la página no se vuelve a cargar: primero la dirección, después la recarga.
      history.replaceState(null, "", clean + (state.sample ? "#preview" : "#email")); location.reload();
    });
  }
  function demo() { return /[?&]demo=1/.test(location.search) ? location.search : ""; }

  window.Cart = {
    MAX: MAX, read: read, count: count, add: add, setQty: setQty, setOrder: setOrder, remove: remove, restore: restore, edit: edit, keep: keep, resume: resume,
    price: function (a, extra) { return Price.cart(units(a || read()).concat(extra || [])); },
    has: function (game) { return read().some(function (l) { return window.SKUS[l.sku].game === game; }); },
    last: function () { var a = read(); return a[a.length - 1] || null; },
    url: function () { return "cart.html" + demo(); },
    demo: demo,
    pack: function (on) {
      try {
        if (on === undefined) return !!localStorage.getItem(PACK);
        if (on) localStorage.setItem(PACK, "1"); else localStorage.removeItem(PACK);
      } catch (e) {}
      return !!on;
    },
  };
})();
