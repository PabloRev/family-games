// Tienda principal: carrusel, juegos por categoría y medición de la lista de productos.
(function () {
  var T = window.Track || { track: function () {} }, esc = Landing.esc, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(id) { return document.getElementById(id); }
  function all(sel, el) { return [].slice.call((el || document).querySelectorAll(sel)); }

  // El primer cartel está escrito en index.html: carga al instante y se lee sin JavaScript.
  // Cada cartel lleva su foto con gente: img/portada-<juego>.jpg. "at" es la altura del recorte.
  var SLIDES = [
    { game: "puzzle", title: "Your best photo, now a puzzle", text: "Pick 24 or 48 big square pieces.", at: 42, alt: "A girl, her grandmother and a man finish a puzzle of their own family photo" },
    { game: "dominoes", title: "Dominoes with faces, not dots", text: "7 people you love, in 28 pieces.", at: 60, alt: "A girl, her grandmother and a man play dominoes with their own photos on the pieces" },
    { game: "goose", title: "Your funniest stories, on one board", text: "Dad burned the pancakes. Go back 2.", at: 40, alt: "Two men and a girl laugh as they play a board game with their family as 3D characters" },
    { game: "jealous", title: "How well do you know your partner?", text: "A card game for couples. Ages 18+.", at: 76, alt: "A couple laughs as they play with cards that show them as 3D characters" },
  ];
  function build() {
    $("track").insertAdjacentHTML("beforeend", SLIDES.map(function (s) {
      var g = window.GAMES.byId(s.game), src = "img/portada-" + s.game;
      return '<div class="slide hero" role="group"><div class="hero-copy"><h2>' + esc(s.title) + '</h2><p class="lead">' + esc(s.text) + '</p><a class="btn" href="' + g.url + '">Make it from $' + Price.now(g.id, g.from) + '</a></div><div class="shot"><img loading="lazy" src="' + src + '.jpg" srcset="' + src + '-750.jpg 750w, ' + src + '.jpg 1200w" sizes="(min-width:760px) 540px, 100vw" width="1200" height="1500" style="object-position:50% ' + s.at + '%" alt="' + esc(s.alt) + '"><small>Illustration</small></div></div>';
    }).join(""));
  }

  function carousel() {
    var track = $("track"), slides = all(".slide", track), dots = $("dots"), pause = $("carPause"), at = 0, goal = null, timer = null, stopped = calm;
    slides.forEach(function (s, i) {
      s.setAttribute("aria-label", i + 1 + " of " + slides.length);
      s.setAttribute("aria-roledescription", "slide");
      var d = document.createElement("button"); d.type = "button"; d.setAttribute("aria-label", "Show slide " + (i + 1)); d.onclick = function () { stop(); go(i); };
      dots.appendChild(d);
    });
    // Los carteles que no se ven no reciben foco.
    function mark() { slides.forEach(function (s, i) { s.inert = i !== at; if (i === at) dots.children[i].setAttribute("aria-current", "true"); else dots.children[i].removeAttribute("aria-current"); }); }
    function go(i) { at = goal = (i + slides.length) % slides.length; mark(); track.scrollTo({ left: slides[at].offsetLeft, behavior: calm ? "auto" : "smooth" }); }
    function draw() { pause.setAttribute("aria-label", stopped ? "Play slides" : "Pause slides"); pause.classList.toggle("off", stopped); }
    function stop() { stopped = true; clearInterval(timer); draw(); }
    function play() { stopped = false; clearInterval(timer); timer = setInterval(function () { if (!document.hidden && !held && track.getBoundingClientRect().bottom > 0) go(at + 1); }, 6000); draw(); }
    var held = false, settle, box = $("carousel");
    box.addEventListener("mouseenter", function () { held = true; }); box.addEventListener("mouseleave", function () { held = false; });
    box.addEventListener("focusin", function () { held = true; }); box.addEventListener("focusout", function () { held = false; });
    ["pointerdown", "touchstart", "wheel"].forEach(function (ev) { track.addEventListener(ev, function () { goal = null; stop(); }, { passive: true }); });
    // Con botones manda el destino elegido. Al deslizar con el dedo, el cartel activo se decide cuando el movimiento termina.
    track.addEventListener("scroll", function () { clearTimeout(settle); settle = setTimeout(function () { var i = Math.round(track.scrollLeft / track.clientWidth); if (goal !== null) { if (i === goal) goal = null; return; } if (i !== at && slides[i]) { at = i; mark(); } }, 160); }, { passive: true });
    window.addEventListener("resize", function () { track.scrollTo({ left: slides[at].offsetLeft, behavior: "instant" }); });
    $("carPrev").onclick = function () { stop(); go(at - 1); };
    $("carNext").onclick = function () { stop(); go(at + 1); };
    pause.onclick = function () { if (stopped) play(); else stop(); };
    $("carNav").hidden = false;
    mark(); if (stopped) draw(); else play();
  }

  function shelves() {
    $("shelves").innerHTML = window.CATEGORIES.map(function (c) {
      return '<section class="shelf" id="' + c.id + '"><h3>' + esc(c.name) + "</h3><p>" + esc(c.line) + '</p><a class="typelink" data-type="' + c.id + '" href="' + c.url + '"><i></i>' + esc(c.more) + '</a><div class="ggrid">' + window.GAMES.filter(function (g) { return g.cat === c.id; }).map(Landing.gameCard).join("") + '</div><button type="button" class="btn alt" data-all="' + c.id + '" hidden></button></section>';
    }).join("");
    $("catNav").innerHTML = [{ id: "all", name: "All" }].concat(window.CATEGORIES).map(function (c) { return '<button type="button" class="chip" data-cat="' + c.id + '">' + esc(c.name) + "</button>"; }).join("");
    all("[data-cat]").forEach(function (b) { b.onclick = function () { choose(b.getAttribute("data-cat")); $("catMsg").textContent = all(b.getAttribute("data-cat") === "all" ? ".gcard" : ".shelf:not([hidden]) .gcard").length + " games"; }; });
    all("[data-all]").forEach(function (b) {
      b.textContent = "See all " + b.closest(".shelf").querySelectorAll(".gcard").length + " " + { family: "family games", quick: "quick games", puzzles: "puzzles", couples: "games for couples" }[b.getAttribute("data-all")];
      b.onclick = function () { var c = b.getAttribute("data-all"); document.querySelector('[data-cat="' + c + '"]').click(); $("catNav").scrollIntoView({ block: "center" }); document.querySelector('[data-cat="' + c + '"]').focus({ preventScroll: true }); };
    });
    filter((history.state || {}).cat || "all"); address(at, false);
  }

  // En "All" cada categoría muestra 4 juegos y un botón con el resto: en el celular, 28 juegos seguidos son demasiado.
  var FEW = 4;
  // Cada tipo de juego tiene su dirección. Elegirlo acá la cambia sin recargar ni mover la página, y saca lo que es de otro tipo.
  // Al recargar o compartir esa dirección se abre la página propia del tipo (js/tipos.js).
  var at = "all", HOME = location.pathname, TITLE = document.title;
  function address(cat, push) {
    var c = window.CATEGORIES.filter(function (x) { return x.id === cat; })[0];
    history[push ? "pushState" : "replaceState"]({ cat: cat }, "", (c ? window.shortUrl(c.url) : HOME) + location.search + (push ? "" : location.hash));
    document.title = c ? c.name + " | TGF" : TITLE;
  }
  // De "All" a un tipo suma un paso al historial; entre tipos no, así "atrás" vuelve a la portada completa.
  function choose(cat) { if (cat === at) return; var push = at === "all"; filter(cat); address(cat, push); }
  window.addEventListener("popstate", function (e) { var s = e.state && e.state.cat; if (s) { filter(s); address(s, false); } });

  function filter(cat) {
    at = cat;
    if (cat === "all") document.body.removeAttribute("data-type"); else document.body.setAttribute("data-type", cat);
    $("pack").hidden = cat !== "all" && cat !== "family";
    $("moments").hidden = $("how").hidden = cat === "couples"; // sus ejemplos son de familia
    all("[data-cat]").forEach(function (b) { var on = b.getAttribute("data-cat") === cat; b.setAttribute("aria-pressed", on); b.classList.toggle("on", on); });
    all(".shelf").forEach(function (s) { s.hidden = cat !== "all" && s.id !== cat;
      var cards = all(".gcard", s); cards.forEach(function (c, i) { c.hidden = cat === "all" && i >= FEW; });
      s.querySelector("[data-all]").hidden = cat !== "all" || cards.length <= FEW;
    });
  }

  function pack() {
    var gs = window.PACK.map(function (id) { return window.GAMES.byId(id); }), p = Price.cart(gs.map(function (g) { return { game: g.id, price: window.SKUS[g.sku].price }; }));
    $("pack").innerHTML = '<h2>Family Game Night</h2><p class="intro">All 4 games, made from the same family.</p><ul class="packpics">' + gs.map(function (g) { return '<li><div aria-hidden="true">' + Landing.picture(g.id) + "</div>" + esc(g.name) + "</li>"; }).join("") + '</ul><p class="packprice"><span class="sr">Regular price </span><s>$' + p.list + '</s> <span class="sr">Pack price </span><b>$' + p.total + '</b><span class="save">You save $' + p.saved + "</span></p>"
      + '<button type="button" class="btn" id="packGo">Start the pack</button><p class="muted">You make one game at a time. Stop whenever you want.</p>';
    $("packGo").onclick = function () {
      var next = gs.filter(function (g) { return !Cart.has(g.id); })[0]; Cart.pack(true);
      location.href = next ? next.url + Cart.demo() + "#name" : Cart.url();
    };
  }

  build(); shelves(); pack(); Landing.init({ game: null }); carousel();

  // Solo baja hasta los juegos si se llega desde otra página de la tienda. El # se borra para que la próxima visita abra arriba.
  var goTo = location.hash.slice(1), inside = document.referrer.indexOf(location.origin + "/") === 0;
  if (goTo) {
    history.replaceState(history.state, "", location.pathname + location.search);
    if (inside && $(goTo)) $(goTo).scrollIntoView(); else window.addEventListener("load", function () { window.scrollTo(0, 0); });
  }

  function item(g, i) { return { item_id: g.sku, item_name: g.name, price: Price.now(g.id, g.from), index: i, item_list_name: "Our games" }; }
  T.track("view_item_list", { item_list_name: "Our games", items: window.GAMES.map(item) });
  all(".gcard").forEach(function (a) {
    a.addEventListener("click", function () { T.track("select_item", { item_list_name: "Our games", items: [item(window.GAMES.byId(a.getAttribute("data-game")))] }); });
  });
})();
