// Partes comunes de las landings: dibujos, otros juegos, barra fija y botones de empezar.
// Landing.init({ game: "timeline", onStart: fn })
(function () {
  var F = Avatars.FAMILY;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function gameCard(g) {
    return '<a class="gcard" href="' + g.url + '" data-game="' + g.id + '"><div class="gart">' + (g.photo ? '<img alt="" loading="lazy" src="' + g.photo + '">' : Art.svg(g.id)) + (g.tag ? '<span class="gtag">' + esc(g.tag) + "</span>" : "") + '</div><div class="gbody"><h3>' + esc(g.name) + "</h3><p>" + esc(g.line) + '</p><ul class="gmeta"><li>' + esc(g.players) + "</li><li>" + esc(g.time) + '</li></ul><div class="gfoot"><span>From <b>$' + g.from + '</b></span><span class="btn sm">Personalize</span></div></div></a>';
  }

  function grid(exclude) {
    var el = $("gameGrid"); if (!el) return;
    el.innerHTML = window.GAMES.filter(function (g) { return g.id !== exclude; }).map(gameCard).join("");
  }

  function arts() {
    [].slice.call(document.querySelectorAll("[data-art]")).forEach(function (el) { el.innerHTML = Art.svg(el.getAttribute("data-art")); });
    [].slice.call(document.querySelectorAll("[data-av]")).forEach(function (el) { el.innerHTML = '<img alt="" src="' + F[+el.getAttribute("data-av")].src + '">'; });
    [].slice.call(document.querySelectorAll("[data-group]")).forEach(function (el) { el.innerHTML = Avatars.groupSVG(+el.getAttribute("data-group"), 4); });
  }

  function sticky() {
    var bar = $("landingSticky"), cta = $("ctaStart"), land = $("s-landing");
    if (!bar || !cta || !("IntersectionObserver" in window)) return;
    var obs = new IntersectionObserver(function (en) { bar.classList.toggle("on", !en[0].isIntersecting && en[0].boundingClientRect.top < 0 && (!land || !land.hidden)); });
    obs.observe(cta);
  }

  function init(o) {
    o = o || {};
    arts();
    grid(o.game);
    sticky();
    if (o.onStart) {
      [].slice.call(document.querySelectorAll("[data-start]")).concat($("ctaStart") ? [$("ctaStart")] : []).forEach(function (b) { b.onclick = o.onStart; });
    }
    var y = $("year"); if (y) y.textContent = new Date().getFullYear();
  }

  window.Landing = { init: init, gameCard: gameCard };
})();
