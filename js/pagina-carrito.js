// Pantalla del carrito: juegos, copias, descuentos, pack, envío y pago.
(function () {
  var T = window.Track || { track: function () {} }, esc = Landing.esc, box = document.getElementById("cart");
  var DEMO = /[?&]demo=1/.test(location.search), zip = "", rates = null, mode = Price.shipOptions[0].id, undo = null, busy = false, warn = "", who = null;
  try {
    zip = sessionStorage.getItem("fg_zip") || "";
    var saved = sessionStorage.getItem("fg_ship");
    if (Price.shipOptions.some(function (o) { return o.id === saved; })) mode = saved;
  } catch (e) {}
  function $(id) { return document.getElementById(id); }
  function on(sel, fn) { [].slice.call(box.querySelectorAll(sel)).forEach(function (el) { el.onclick = function () { fn(el); }; }); }
  function money(c) { return "$" + (c % 100 ? (c / 100).toFixed(2) : c / 100); }
  function game(id) { return window.GAMES.byId(id); }
  function firstStep(g) { return g.url + Cart.demo() + (g.cat === "puzzles" ? "#photo" : g.cat === "couples" ? "#couple" : "#name"); }
  function say(t) { $("cartMsg").textContent = t; }
  // El aviso queda hasta la próxima acción, aunque la pantalla se vuelva a dibujar.
  function fail(t) { warn = t; var e = $("payErr"); if (!e) return; e.textContent = t; e.hidden = false; }
  // Lo que suma al total agregar este juego ahora, con el descuento ya puesto.
  function extra(a, sku) { var s = window.SKUS[sku]; return Cart.price(a, [{ game: s.game, price: s.price }]).total - Cart.price(a).total; }

  function lineHtml(l, p) {
    var s = window.SKUS[l.sku], g = game(s.game), us = p.units.filter(function (u) { return u.line === l.id; });
    var pay = us.reduce(function (n, u) { return n + u.pay; }, 0), offs = us.map(function (u) { return u.off; });
    var same = offs.every(function (o) { return o === offs[0]; });
    var note = same ? (offs[0] ? offs[0] + "% off" : "") : offs.filter(Boolean).map(function (o) { return "one at " + o + "% off"; }).slice(0, 2).join(", ") + (offs.filter(Boolean).length > 2 ? " and more" : "");
    return '<li class="cline" data-id="' + esc(l.id) + '"><div class="cpic" aria-hidden="true">' + Landing.picture(s.game) + '</div><div class="cinfo"><div class="ctop"><h2>' + esc(g.name) + "</h2><b>" + money(pay * 100) + "</b></div>" +
      '<p>For ' + esc(l.family) + (s.detail ? ". " + s.detail : "") + "</p>" + (note ? '<p class="coff">' + note + "</p>" : "") + "</div>" +
      '<div class="cact"><div class="qty" role="group" aria-label="Copies of ' + esc(g.name) + '"><button type="button" data-less aria-label="One copy less"' + (l.qty === 1 ? " disabled" : "") + '>&minus;</button><span aria-live="polite">' + l.qty + (l.qty === 1 ? " copy" : " copies") + '</span><button type="button" data-more aria-label="One copy more"' + (Cart.count() >= Cart.MAX ? " disabled" : "") + '>+</button></div><button type="button" class="link" data-edit aria-label="Edit ' + esc(g.name) + '">Edit</button><button type="button" class="link" data-del aria-label="Remove ' + esc(g.name) + '">Remove</button></div></li>';
  }

  function packHtml(a) {
    var done = 0, next = null;
    var rows = window.PACK.map(function (id) { var ok = Cart.has(id); if (ok) done++; else if (!next) next = game(id); return "<li" + (ok ? ' class="ok"' : "") + ">" + esc(game(id).name) + (ok ? " <span>Ready</span>" : "") + "</li>"; }).join("");
    if (!next) return '<section class="cbox"><h2>Your Family Game Night pack is complete</h2><ul class="packlist">' + rows + "</ul></section>";
    return '<section class="cbox"><h2>Family Game Night: ' + done + " of 4 ready</h2><ul class=\"packlist\">" + rows + '</ul><a class="btn" href="' + firstStep(next) + '">Make ' + esc(next.name) + ", $" + extra(a, next.sku) + '</a><button type="button" class="btn ghost" id="packOff">I only want these games</button></section>';
  }

  // Qué se ofrece, en orden. Los de pareja van solo si el carrito es todo de pareja.
  var MORE = { family: ["whos-who", "trivia", "timeline", "dominoes", "match", "cards", "board", "puzzle", "crazy", "gofish", "bingo"], couples: ["couplecards", "jealous", "spicy", "coupons", "knowme", "never"] };
  function onlyCouples(a) { return a.every(function (l) { return game(window.SKUS[l.sku].game).cat === "couples"; }); }
  function moreHtml(a) {
    if (Cart.count(a) >= Cart.MAX) return '<section class="cbox"><p>Your cart is full. The limit is ' + Cart.MAX + " games per order.</p></section>";
    var couples = onlyCouples(a), one = a.length === 1 && a[0].qty === 1, ready = who && who.people.length;
    // Con personas ya cargadas, primero los juegos que las pueden usar.
    var list = MORE[couples ? "couples" : "family"].filter(function (id) { return !Cart.has(id); });
    if (ready) list = list.filter(Gente.reuses).concat(list.filter(function (id) { return !Gente.reuses(id); }));
    var names = ready ? who.people.map(function (p) { return p.name; }).filter(Boolean) : [];
    return '<section class="cbox"><h2>' + (couples ? "Another game for you two" : "Another game for the family") + "</h2><p>" + Price.rule + ". The biggest discount goes to the lowest-priced game.</p>" +
      (ready ? '<div class="crew"><div aria-hidden="true">' + who.people.slice(0, 4).map(function (p) { return '<img alt="" src="' + p.src + '">'; }).join("") + "</div><p><b>Use the same people.</b> " + (names.length ? esc(Gente.list(names)) + (names.length === 1 ? " is" : " are") : "Your photos are") + " ready for the next game.</p></div>" : "") +
      '<ul class="moregames">' + list.slice(0, 4).map(function (id) {
        var g = game(id), add = extra(a, g.sku), now = window.SKUS[g.sku].price;
        return '<li><a href="' + firstStep(g) + '" data-more-game="' + id + '"><div aria-hidden="true">' + Landing.picture(id) + "</div><b>" + esc(g.name) + "</b><span>" + (window.SIZED[id] ? "From " : "") + (add < now ? "<s>$" + now + "</s> " : "") + "$" + add + "</span>" + (ready && Gente.reuses(id) ? "<small>Same people</small>" : "") + "</a></li>";
      }).join("") + "</ul>" +
      (one ? '<button type="button" class="btn alt" id="addCopy">Add a second copy, $' + extra(a, a[0].sku) + "</button>" : "") +
      '<a class="morelink" href="' + (couples ? "couples-games.html" + Cart.demo() : "index.html" + Cart.demo() + "#games") + '">' + (couples ? "See all games for couples" : "See all games") + "</a></section>";
  }

  // Aparece cuando ya hay código postal: antes no se sabe si llegamos ahí.
  function shipHtml() {
    if (!rates) return "";
    return '<fieldset class="shipopts"><legend>How should we ship it?</legend>' + Price.shipOptions.map(function (o) {
      return '<label><input type="radio" name="ship" value="' + o.id + '"' + (o.id === mode ? " checked" : "") + "><span><strong>" + o.name + "</strong><small>" + o.note + "</small></span><b>" + money(rates[o.id]) + "</b></label>";
    }).join("") + "</fieldset>";
  }

  function render() {
    var a = Cart.read();
    Landing.cartLink();
    if (!a.length) {
      box.innerHTML = '<h1>Your cart</h1><p class="cempty">Your cart is empty.</p>' + (undo ? undoHtml() : "") + '<a class="btn" href="index.html' + Cart.demo() + '#games">Choose a game</a>';
      wireUndo(); return;
    }
    var p = Cart.price(a), rate = Pay.enabled || DEMO, sum = p.total * 100 + (rates ? rates[mode] : 0);
    box.innerHTML = "<h1>Your cart</h1>" + (/[?&]canceled=1/.test(location.search) ? '<p class="draftnote">You were not charged. Your games are still here.</p>' : "") +
      '<ul class="clines">' + a.map(function (l) { return lineHtml(l, p); }).join("") + "</ul>" + (undo ? undoHtml() : "") + '<p class="muted small keep">Your cart and photos stay on this phone for 7 days. We get a copy when you continue to payment.</p>' +
      offers(a) +
      '<div class="summary"><div class="row"><span>' + (p.units.length === 1 ? "1 game" : p.units.length + " games") + "</span><b>" + money(p.list * 100) + "</b></div>" +
      (p.saved ? '<div class="row save"><span>You save</span><b>&minus;' + money(p.saved * 100) + "</b></div>" : "") +
      (rate ? '<form class="row zip" id="zipForm" novalidate><label for="zip">Ship to ZIP code</label><input id="zip" inputmode="numeric" autocomplete="postal-code" maxlength="5" placeholder="33101" value="' + esc(zip) + '" aria-describedby="zipErr"><b id="shipCost"></b></form><p class="err" id="zipErr" role="alert" hidden></p>' + shipHtml() + (Pay.enabled ? "" : '<p class="muted small">Sample rate, only for this demo.</p>')
        : '<div class="row"><span>Shipping (US)</span><b>Added at checkout</b></div>') +
      '<div class="row total"><span>' + (rate && !rates ? "Total before shipping" : "Total") + "</span><b>" + money(sum) + "</b></div></div>" +
      '<p class="err" id="payErr" role="alert"' + (warn ? "" : " hidden") + ">" + esc(warn) + '</p><div class="spacer"></div><div class="sticky pay"><p>By paying, you agree to our <a href="terms.html" target="_blank" rel="noopener">Terms</a>.</p><button class="btn" id="payBtn" type="button">Continue to payment</button></div>';
    wire(a, p);
  }

  // El pack de familia no aparece en un carrito que es solo de pareja. Con el pack completo se ofrecen otros juegos.
  function offers(a) {
    if (!Cart.pack() || onlyCouples(a)) return moreHtml(a);
    return packHtml(a) + (window.PACK.every(Cart.has) ? moreHtml(a) : "");
  }
  // Las personas de los juegos del carrito. Se leen aparte porque están en el teléfono, no en el carrito.
  function people() {
    var a = Cart.read(); if (!a.length) return;
    Gente.load(onlyCouples(a) ? "jealous" : "whos-who").then(function (r) { who = r; if (r.people.length && !busy && !box.contains(document.activeElement)) render(); });
  }
  function undoHtml() { return '<p class="undo">Removed ' + esc(game(window.SKUS[undo.line.sku].game).name) + '. <button type="button" class="link" id="undo">Undo</button></p>'; }
  function wireUndo() { if ($("undo")) $("undo").onclick = function () { Cart.restore(undo.line, undo.at); undo = null; changed("Your game is back."); }; }
  // Cambió la cantidad de juegos: el envío se vuelve a pedir.
  function changed(t) { rates = null; warn = ""; who = null; render(); say(t); people(); if (zip.length === 5) quote(); }
  function idOf(el) { return el.closest(".cline").getAttribute("data-id"); }
  function focus(id, sel) { var el = [].slice.call(box.querySelectorAll(".cline")).filter(function (x) { return x.getAttribute("data-id") === id; })[0], b = el && el.querySelector(sel); if (b && !b.disabled) b.focus(); }
  function step(el, d, sel) { var id = idOf(el), l = Cart.read().filter(function (x) { return x.id === id; })[0]; if (l && Cart.setQty(id, l.qty + d)) { undo = null; changed("Updated. " + (l.qty + d) + (l.qty + d === 1 ? " copy." : " copies.")); focus(id, sel); } }

  function quote() {
    var err = $("zipErr"), z = zip;
    if (!/^\d{5}$/.test(z)) { if (err) { err.textContent = "Enter a 5-digit ZIP code."; err.hidden = false; } return Promise.resolve(false); }
    $("shipCost").textContent = "…";
    var n = Cart.count(), ask = Pay.enabled ? Pay.shipping(z, Cart.read()) : Promise.resolve(Price.shipping(n));
    return ask.then(function (r) { if (z !== zip || n !== Cart.count()) return false; rates = r; try { sessionStorage.setItem("fg_zip", z); } catch (e) {} var had = document.activeElement && document.activeElement.id === "zip"; render(); if (had) $("zip").focus(); return true; })
      .catch(function (e) {
        if (z !== zip || !$("zipErr")) return false;
        $("shipCost").textContent = ""; $("zipErr").hidden = false;
        $("zipErr").textContent = { zip_not_served: "We only ship to the 48 connected states for now.", bad_zip: "We don't know this ZIP code. Check the 5 digits." }[e.message] || "We could not get the shipping price. Try again.";
        return false;
      });
  }

  function wire(a, p) {
    on("[data-more]", function (el) { step(el, 1, "[data-more]"); });
    on("[data-less]", function (el) { step(el, -1, "[data-less]"); });
    on("[data-del]", function (el) { var id = idOf(el), at = a.map(function (l) { return l.id; }).indexOf(id); undo = { line: a[at], at: at }; Cart.remove(id); changed("Removed."); $("undo").focus(); });
    on("[data-edit]", function (el) {
      var l = a.filter(function (x) { return x.id === idOf(el); })[0];
      Cart.edit(l).then(function (url) { if (url) location.href = url; else fail("We can't open this game on this phone anymore. Remove it and make it again."); });
    });
    wireUndo();
    if ($("packOff")) $("packOff").onclick = function () { Cart.pack(false); render(); };
    if ($("addCopy")) $("addCopy").onclick = function () { Cart.setQty(a[0].id, 2); undo = null; changed("Second copy added."); };
    if ($("zip")) {
      $("zip").oninput = function () { var v = this.value.replace(/\D/g, ""); if (v !== this.value) this.value = v; zip = v; $("zipErr").hidden = true; if (rates) { var at = this.selectionStart; rates = null; render(); $("zip").focus(); $("zip").setSelectionRange(at, at); } if (v.length === 5) quote(); };
      $("zipForm").onsubmit = function (e) { e.preventDefault(); quote(); };
    }
    [].slice.call(box.querySelectorAll('input[name="ship"]')).forEach(function (el) {
      el.onchange = function () {
        mode = el.value; warn = "";
        try { sessionStorage.setItem("fg_ship", mode); } catch (e) {}
        render(); box.querySelector('input[name="ship"]:checked').focus();
        say("Shipping changed. Your total is " + money(p.total * 100 + rates[mode]) + ".");
      };
    });
    $("payBtn").onclick = function () { pay(a, p); };
  }

  function items(p) {
    return p.units.map(function (u) { var l = Cart.read().filter(function (x) { return x.id === u.line; })[0]; return { item_id: l.sku, item_name: game(u.game).name, price: u.pay, quantity: 1 }; });
  }
  function pay(a, p) {
    if (busy) return;
    warn = "";
    if (!Pay.enabled) { fail("Checkout is not open yet. You were not charged."); return; }
    if (!rates) { quote().then(function (ok) { if (ok) say("Shipping added. Check your total."); else if ($("zip")) $("zip").focus(); }); return; }
    var its = items(p), b = $("payBtn");
    T.track("begin_checkout", { currency: "USD", value: p.total, items: its });
    busy = true; b.disabled = true; b.textContent = "Saving your games…";
    function send(again) {
      return Orders.send(Cart.read(), function (n, of) { if (of) b.textContent = "Sending photo " + Math.min(n + 1, of) + " of " + of + "…"; }).then(function (cart) {
        b.textContent = "Opening checkout…";
        return Pay.go({ cart: cart, zip: zip, ship: mode, email: a[a.length - 1].email, total: p.total * 100 + rates[mode], value: p.total, items: its });
      }).catch(function (e) {
        // El servidor ya borró un juego guardado (pasó una semana): se manda de nuevo, una sola vez.
        if (again || e.message !== "not_found" && e.message !== "not_saved") throw e;
        a.forEach(function (l) { Cart.setOrder(l.id, null); });
        return send(true);
      });
    }
    send(false).catch(function (e) {
      console.warn("no se abrió el pago:", e.message);
      var bad = a.filter(function (l) { return l.id === e.line; })[0], name = bad ? game(window.SKUS[bad.sku].game).name : "this game";
      busy = false; if (e.message === "price_changed") rates = null; render();
      fail({ price_changed: "The price changed. Check your new total, then continue.", already_paid: "This order is already paid. Check your email.", payment_pending: "A payment for this order is still open. Wait a few minutes.", sample_photos: name + " has sample photos. Tap Edit and add your own.", photo_missing: "We can't find the photos of " + name + " on this phone. Tap Edit and add them again.", upload: "Your photos did not arrive. Check your connection and try again. You were not charged.", sample_not_ready: "One of your samples is not ready. Open the game and check it.", not_ready: "Checkout is not open yet. You were not charged.", too_many: "Too many tries today. Please come back tomorrow." }[e.message] || "We could not open the payment page. You were not charged. Try again.");
      if (e.message === "price_changed" && zip.length === 5) quote();
    });
  }

  // Volver con "atrás" desde Stripe, o cambiar el carrito en otra pestaña.
  window.addEventListener("pageshow", function (e) { if (e.persisted) { busy = false; render(); } });
  window.addEventListener("storage", function (e) { if (e.key === "fg_cart") { rates = null; render(); if (zip.length === 5 && $("zip")) quote(); } });
  Landing.init({ game: null });
  render(); people();
  if (zip.length === 5 && $("zip")) quote();
  if (Cart.count()) { var p0 = Cart.price(); T.track("view_cart", { currency: "USD", value: p0.total, items: items(p0) }); }
})();
