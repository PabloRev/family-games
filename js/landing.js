// Partes comunes de las landings: dibujos, reseñas de ejemplo, otros juegos, barra fija y botones de empezar.
// Landing.init({ game: "timeline", onStart: fn })
(function () {
  var F = Avatars.FAMILY;
  // Reseñas de ejemplo por juego. Se reemplazan por reseñas reales antes de lanzar.
  var REVIEWS = {
    "whos-who": [[2, "Grandpa laughed so hard when he found himself. Best gift this year."], [6, "My kids ask to play every night. They know everyone's face now."], [3, "Took two minutes from one beach photo. The preview sold me."]],
    timeline: [[0, "We argued for an hour about the year of the camping trip. Loved it."], [3, "The world facts mixed with our photos make it so fun."], [2, "Perfect for our anniversary dinner with the whole family."]],
    trivia: [[7, "Nobody knew who broke the window in 1998. Now everyone does."], [6, "Christmas night was all about this game."], [1, "Grandma won. She knows everything about everyone."]],
    board: [[3, "Our old street, the lake house, grandma's kitchen. All on one board."], [2, "The kids loved landing on the square with their school."], [0, "Feels like a real store game, but it's ours."]],
    home: [[2, "Grandpa laughed so hard when he found himself. Best gift this year."], [7, "Nobody knew who broke the window in 1998. Now everyone does."], [3, "Our old street, the lake house, grandma's kitchen. All on one board."]],
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function reviews(game) {
    var el = $("reviews"); if (!el) return;
    el.innerHTML = (REVIEWS[game] || REVIEWS.home).map(function (r) {
      return '<div class="rev"><div class="top"><img alt="" src="' + F[r[0]].src + '"><div class="who"><b>Example review</b><span class="st" aria-label="5 stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span></div></div><p>' + esc(r[1]) + "</p></div>";
    }).join("");
  }

  function gameCard(g) {
    return '<a class="gcard" href="' + g.url + '" data-game="' + g.id + '"><div class="gart">' + Art.svg(g.id) + (g.tag ? '<span class="gtag">' + esc(g.tag) + "</span>" : "") + '</div><div class="gbody"><h3>' + esc(g.name) + "</h3><p>" + esc(g.line) + '</p><ul class="gmeta"><li>' + esc(g.players) + "</li><li>" + esc(g.time) + '</li></ul><div class="gfoot"><span>From <b>$' + g.from + '</b></span><span class="btn sm">Personalize</span></div></div></a>';
  }

  function grid(exclude) {
    var el = $("gameGrid"); if (!el) return;
    el.innerHTML = window.GAMES.filter(function (g) { return g.id !== exclude; }).map(gameCard).join("");
  }

  function arts() {
    [].slice.call(document.querySelectorAll("[data-art]")).forEach(function (el) { el.innerHTML = Art.svg(el.getAttribute("data-art")); });
    [].slice.call(document.querySelectorAll("[data-av]")).forEach(function (el) { el.innerHTML = '<img alt="" src="' + F[+el.getAttribute("data-av")].src + '">'; });
  }

  function sticky() {
    var bar = $("landingSticky"), cta = $("ctaStart"), land = $("s-landing");
    if (!bar || !cta || !("IntersectionObserver" in window)) return;
    var obs = new IntersectionObserver(function (en) { bar.classList.toggle("on", !en[0].isIntersecting && (!land || !land.hidden)); });
    obs.observe(cta);
  }

  function init(o) {
    o = o || {};
    arts();
    reviews(o.game || "home");
    grid(o.game);
    sticky();
    if (o.onStart) {
      [].slice.call(document.querySelectorAll("[data-start]")).concat($("ctaStart") ? [$("ctaStart")] : []).forEach(function (b) { b.onclick = o.onStart; });
    }
    var y = $("year"); if (y) y.textContent = new Date().getFullYear();
  }

  window.Landing = { init: init, gameCard: gameCard };
})();
