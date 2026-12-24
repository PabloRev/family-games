// Partes comunes de las landings: oferta de la semana, precios, dibujos, otros juegos, barra fija y botones de empezar.
// Landing.init({ game: "timeline", onStart: fn })
(function () {
  function $(id) { return document.getElementById(id); }
  function all(sel) { return [].slice.call(document.querySelectorAll(sel)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function hasPhoto(id) { return (window.PHOTOS || []).indexOf(id) >= 0; }

  // Foto de producto si ya existe; si no, el dibujo del juego.
  function picture(id, big) {
    if (!hasPhoto(id)) return Art.svg(id);
    var src = "img/producto-" + id;
    return big ? '<img src="' + src + '.jpg" srcset="' + src + "-750.jpg 750w, " + src + '.jpg 1200w" sizes="(min-width:760px) 540px, 100vw" width="1200" height="1000" class="prod" alt="">'
      : '<img alt="" loading="lazy" src="' + src + '-tarjeta.jpg">';
  }

  function gameCard(g) {
    var sale = Price.onSale(g.id), tag = sale ? "20% off this week" : g.tag;
    return '<a class="gcard" href="' + g.url + '" data-game="' + g.id + '"><div class="gart">' + picture(g.id) + (tag ? '<span class="gtag' + (sale ? " sale" : "") + '">' + esc(tag) + "</span>" : "") + '</div><div class="gbody"><h3>' + esc(g.name) + "</h3><p>" + esc(g.line) + '</p><ul class="gmeta"><li>' + esc(g.players) + "</li><li>" + esc(g.age) + '</li></ul><div class="gfoot"><span>From <b>$' + Price.now(g.id, g.from) + '</b></span><span class="btn sm">Personalize</span></div></div></a>';
  }

  // Hasta 3 juegos: primero los de la misma categoría. Los de pareja no se mezclan con los de familia.
  function grid(current) {
    var el = $("gameGrid"), me = current && window.GAMES.byId(current); if (!el || !me) return;
    var rest = window.GAMES.filter(function (g) { return g.id !== current && (g.cat === me.cat || (g.cat !== "couples" && me.cat !== "couples")); });
    rest.sort(function (a, b) { return (b.cat === me.cat) - (a.cat === me.cat); });
    el.innerHTML = rest.slice(0, 3).map(gameCard).join("");
  }

  function promo() {
    var o = Price.offer(), land = document.querySelector(".landing"); if (!land) return;
    // Sin juego de la semana, la barra cuenta el descuento por cantidad.
    if (!o) { land.insertAdjacentHTML("afterbegin", '<a class="promo" href="index.html#games"><span><b>More games, better price</b></span> <span>' + Price.rule + "</span></a>"); return; }
    var g = window.GAMES.byId(o.game);
    land.insertAdjacentHTML("afterbegin", '<a class="promo" href="' + g.url + '"><span><b>Game of the week: 20% off ' + esc(g.name) + "</b></span> <span>" + Price.ends() + "</span></a>");
  }

  // Menú de celular: se cierra al tocar afuera, al elegir un link o con Escape.
  function menu() {
    var m = document.querySelector(".nav .menu"); if (!m) return;
    document.addEventListener("click", function (e) { if (m.open && !e.target.closest(".menu summary")) m.open = false; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && m.open) { m.open = false; m.querySelector("summary").focus(); } });
  }

  // Link al carrito en la barra de arriba, con la cantidad de juegos.
  function cartLink() {
    var nav = document.querySelector(".nav"), n = Cart.count(); if (!nav) return;
    var a = nav.querySelector(".cartlink") || nav.appendChild(document.createElement("a"));
    a.className = "cartlink"; a.href = Cart.url(); a.setAttribute("aria-label", "Cart, " + (n === 1 ? "1 game" : n + " games"));
    a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3.5h2.6l2.7 11.3a1.6 1.6 0 0 0 1.6 1.2h8.6a1.6 1.6 0 0 0 1.6-1.2L21 7.5H5.6"/><circle cx="9.6" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg>' + (n ? "<b>" + n + "</b>" : "");
  }

  // data-price y data-second llevan el precio normal; acá se les aplica la oferta o el descuento de la segunda copia.
  function prices(game) {
    all("[data-price]").forEach(function (el) { el.textContent = "$" + Price.now(game, +el.getAttribute("data-price")); });
    all("[data-second]").forEach(function (el) { el.textContent = "$" + Price.second(+el.getAttribute("data-second")); });
    if (game && Price.onSale(game)) all("[data-sale]").forEach(function (el) { el.textContent = "20% off this week. " + Price.ends() + "."; el.hidden = false; });
  }

  function arts() {
    all("[data-art]").forEach(function (el) {
      var id = el.getAttribute("data-art");
      el.innerHTML = picture(id, true) + (hasPhoto(id) ? "<small>Illustration</small>" : "");
      if (hasPhoto(id)) el.className = "shot";
    });
    all("[data-sample]").forEach(function (el) { var id = el.getAttribute("data-sample"); el.innerHTML = Muestra.html(id, Muestra.demo(id)); });
    all("[data-av]").forEach(function (el) { el.innerHTML = Avatars.real(+el.getAttribute("data-av")); });
    all("[data-group]").forEach(function (el) { el.innerHTML = Avatars.real(+el.getAttribute("data-group"), true); });
  }

  function sticky() {
    var bar = $("landingSticky"), cta = $("ctaStart"), land = $("s-landing");
    if (!bar || !cta || !("IntersectionObserver" in window)) return;
    // En la portada, la barra se esconde mientras se ve la lista: ahí ya está cada botón y la barra taparía los juegos.
    var games = $("games"), past = false, list = false;
    var obs = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.target === cta) past = !x.isIntersecting && x.boundingClientRect.top < 0; else list = x.isIntersecting; });
      bar.classList.toggle("on", past && !list && (!land || !land.hidden));
    });
    obs.observe(cta); if (games) obs.observe(games);
  }

  function init(o) {
    o = o || {};
    promo();
    cartLink(); menu();
    arts();
    prices(o.game);
    grid(o.game);
    sticky();
    if (o.onStart) all("[data-start]").concat($("ctaStart") ? [$("ctaStart")] : []).forEach(function (b) { b.onclick = o.onStart; });
  }

  // "Games" y "How it works" bajan dentro de la página sin dejar el # en la dirección.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.defaultPrevented) return;
    var t = /^#(games|how)$/.test(a.hash) && a.pathname.replace(/(index)?\.html$/, "") === location.pathname.replace(/(index)?\.html$/, "") && $(a.hash.slice(1)); if (!t) return;
    e.preventDefault(); t.tabIndex = -1; t.focus({ preventScroll: true });
    t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });

  window.addEventListener("pageshow", function (e) { if (e.persisted) cartLink(); });
  window.Landing = { init: init, cartLink: cartLink, gameCard: gameCard, picture: picture, hasPhoto: hasPhoto, esc: esc };
})();
