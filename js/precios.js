// Precios que se muestran: oferta de la semana y descuento por cantidad. Un solo lugar para las cuentas.
// El servidor hace la misma cuenta con su propia tabla (servidor/.../precios.ts); un test compara las dos.
// Las ofertas van de lunes a domingo, hora de Nueva York, y el precio vuelve solo al normal.
// Cada unidad lleva UN descuento, el mayor de los dos. Nunca se suman.
(function () {
  var OFFERS = [
    { game: "whos-who", from: "2026-12-21", to: "2026-12-27" },
    { game: "timeline", from: "2026-12-28", to: "2027-01-03" },
    { game: "trivia", from: "2027-01-04", to: "2027-01-10" },
    { game: "board", from: "2027-01-11", to: "2027-01-17" },
  ];
  var WEEK = 20, STEPS = [0, 20, 30, 40]; // % del primer juego, segundo, tercero, cuarto y siguientes
  // Formas de envío, en centavos. La primera es la que viene marcada.
  var SHIP = [
    { id: "standard", name: "Standard", note: "We estimate 2 to 3 weeks from order to door. With tracking.", first: 995, extra: 300 },
    { id: "economy", name: "Economy", note: "We estimate 3 to 6 weeks from order to door. No tracking.", first: 895, extra: 300 },
  ];
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  // Con ?demo=1&day=2027-01-05 se ve cómo queda la tienda otro día.
  function today() {
    var q = /[?&]demo=1/.test(location.search) && /[?&]day=(\d{4}-\d\d-\d\d)/.exec(location.search);
    return q ? q[1] : new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  }
  function offer() { var d = today(); return OFFERS.filter(function (o) { return o.from <= d && d <= o.to; })[0] || null; }
  function cut(n, off) { return Math.round(n * (100 - off) / 100); }
  function onSale(game) { var o = offer(); return !!o && o.game === game; }

  // units: [{ game, price }], una por copia. El más caro va a precio lleno y el descuento más alto cae en el más barato.
  function cart(units) {
    var list = 0, total = 0;
    var out = units.map(function (u, i) { return Object.assign({ i: i, sale: onSale(u.game) }, u); });
    out.sort(function (a, b) { return b.price - a.price || b.sale - a.sale || a.i - b.i; });
    out.forEach(function (u, k) {
      u.off = Math.max(STEPS[Math.min(k, STEPS.length - 1)], u.sale ? WEEK : 0);
      u.pay = cut(u.price, u.off); list += u.price; total += u.pay;
    });
    return { units: out.sort(function (a, b) { return a.i - b.i; }), list: list, total: total, saved: list - total };
  }

  window.Price = {
    offer: offer,
    offers: OFFERS,
    onSale: onSale,
    now: function (game, base) { return onSale(game) ? cut(base, WEEK) : base; },
    second: function (base) { return cut(base, STEPS[1]); },
    cart: cart,
    shipOptions: SHIP,
    // { standard: centavos, economy: centavos } para esa cantidad de juegos.
    shipping: function (n) { var r = {}; SHIP.forEach(function (o) { r[o.id] = o.first + o.extra * (n - 1); }); return r; },
    rule: "2nd game 20% off, 3rd 30% off, 4th and more 40% off",
    ends: function () { var o = offer(); if (!o) return ""; return o.to === today() ? "Ends today" : "Ends " + DAYS[new Date(o.to + "T12:00:00Z").getUTCDay()]; },
  };
})();
