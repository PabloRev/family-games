// Tienda principal: grilla de juegos, botones que bajan a la grilla y medición de la lista de productos.
(function () {
  Landing.init({ game: null });
  function toGames(e) { if (e) e.preventDefault(); document.getElementById("games").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  [].slice.call(document.querySelectorAll('[data-go="#games"]')).forEach(function (b) { b.onclick = toGames; });
  var T = window.Track;
  if (!T) return;
  var list = window.GAMES.map(function (g, i) { return { item_id: g.sku, item_name: g.name, price: g.from, index: i, item_list_name: "Our games" }; });
  T.track("view_item_list", { item_list_name: "Our games", items: list });
  [].slice.call(document.querySelectorAll(".gcard")).forEach(function (a) {
    a.addEventListener("click", function () {
      var g = window.GAMES.byId(a.getAttribute("data-game"));
      T.track("select_item", { item_list_name: "Our games", items: [{ item_id: g.sku, item_name: g.name, price: g.from }] });
    });
  });
})();
