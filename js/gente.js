// Las personas de los juegos que ya están en el carrito, para usarlas en el próximo sin cargar las fotos de nuevo.
// Todo sale de este teléfono (Crops). Nada se agrega solo: el cliente toca el botón y da el permiso en cada juego.
// Los de pareja y los de familia nunca se mezclan.
(function () {
  // Juegos donde cada foto es una persona. En ANY pueden ser también mascotas o lugares: sirven solo entre ellos.
  var FACES = ["whos-who", "trivia", "cards", "poker", "crazy", "checkers", "oldmaid", "dominoes", "tictactoe", "four", "spicy", "jealous", "couplecards"];
  var ANY = ["match", "bingo", "gofish"];
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function uid() { return crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2); }
  function couples(game) { return window.GAMES.byId(game).cat === "couples"; }
  function key(p) { return p.from || p.id; }

  // Para el juego "game": { people: [{ from, id, src, name, small, demo }], names: [], couple: ["", ""], place: "" }. skip: la línea que se está editando.
  function load(game, skip) {
    var two = couples(game), demo = !!Cart.demo(), out = { people: [], names: [], couple: null, place: "" };
    var lines = Cart.read().filter(function (l) { return l.id !== skip && couples(window.SKUS[l.sku].game) === two; });
    // En pareja alcanza con el último juego: son siempre los mismos dos.
    if (two) lines = lines.slice(-1);
    return Promise.all(lines.map(function (l) { return Crops.get("draft:" + l.id); })).then(function (drafts) {
      drafts.forEach(function (st, k) {
        if (!st) return;
        var g = window.SKUS[lines[k].sku].game, list = [];
        if (g === "whos-who") list = st.faces.filter(function (f) { return !f.guest && !f.off; });
        else if (FACES.indexOf(g) >= 0 || ANY.indexOf(g) >= 0 && ANY.indexOf(game) >= 0) list = st.photos;
        list.forEach(function (p, i) {
          if (p.demo && !demo) return;
          var name = String(two ? st.couple[i] || "" : p.name || p.demoName || "").trim(), old = out.people.filter(function (x) { return x.from === key(p); })[0];
          if (old) old.name = old.name || name;
          else out.people.push({ from: key(p), id: p.id, src: p.src, name: name, small: !!p.small, demo: !!p.demo });
        });
        if (two) { out.couple = st.couple.slice(); out.place = st.place || ""; }
        (st.people || []).forEach(function (p) { add(p.name); });
      });
      out.people.forEach(function (p) { add(p.name); });
      return out;
    }).catch(function (e) { console.warn("no se pudieron leer las personas del carrito", e && e.message); return out; });
    function add(n) { n = String(n || "").trim(); if (n && !out.names.some(function (x) { return x.toLowerCase() === n.toLowerCase(); })) out.names.push(n); }
  }

  // Una copia para el juego nuevo, con su propia foto grande: borrarla acá no toca el otro juego. null = la foto ya no está.
  function take(p) {
    var id = uid(), n = { id: id, from: p.from, src: p.src, name: p.name, small: p.small };
    if (p.demo) { n.demo = true; return Promise.resolve(n); }
    return Crops.get(p.id).then(function (blob) { return blob && Crops.put(id, blob).then(function () { return n; }); });
  }

  // "Grandma, Dad and Lucy". Con muchos: "Grandma, Dad, Lucy and 3 more".
  function list(names) {
    if (names.length > 4) names = names.slice(0, 3).concat(names.length - 3 + " more");
    return names.length < 2 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
  }

  // Recuadro con las caras del carrito. o: { game, skip, room() lugares libres, used() ya puestas, ok() hay permiso, add(personas), each: se puede tocar una por una }
  // Devuelve una función para volver a dibujarlo.
  function offer(el, o) {
    var data = null, busy = false, bad = false;
    function left() { var used = o.used(); return data.people.filter(function (p) { return used.indexOf(p.from) < 0; }); }
    function use(some) {
      if (busy) return; busy = true; bad = false;
      Promise.all(some.map(take)).then(function (r) { busy = false; var good = r.filter(Boolean); bad = good.length < some.length; if (good.length) o.add(good); draw(); });
    }
    function draw() {
      if (!data) return;
      var room = o.room(), rest = left(), all = rest.slice(0, room), ok = o.ok();
      el.hidden = !all.length; if (el.hidden) return;
      el.innerHTML = "<b>" + (ANY.indexOf(o.game) >= 0 ? "Photos from your cart" : "People from your cart") + "</b><p>" + (bad ? "One photo is not on this phone anymore. Add it again." : !ok ? "Check the box to use their photos here too." : o.each && rest.length > 1 ? "Tap a face, or add them all." : "No need to add their photos again.") + '</p><div class="samefaces">' +
        rest.map(function (p, i) { var c = '<img alt="" src="' + p.src + '">' + (p.name ? "<span>" + esc(p.name) + "</span>" : ""); return o.each ? '<button type="button" data-i="' + i + '" aria-label="Add ' + esc(p.name || "photo " + (i + 1)) + '"' + (ok ? "" : " disabled") + ">" + c + "</button>" : "<div>" + c + "</div>"; }).join("") +
        '</div><button type="button" class="btn alt" data-all' + (ok ? "" : " disabled") + ">" + (all.length === 1 ? "Use this one" : "Use " + (all.length < rest.length ? "the first " : "these ") + all.length) + "</button>";
      [].slice.call(el.querySelectorAll("[data-i]")).forEach(function (b) { b.onclick = function () { use([rest[+b.getAttribute("data-i")]]); }; });
      el.querySelector("[data-all]").onclick = function () { use(all); };
    }
    el.className = "same"; el.hidden = true;
    load(o.game, o.skip).then(function (r) { data = r; if (el.isConnected) draw(); });
    return draw;
  }

  window.Gente = { load: load, offer: offer, list: list, reuses: function (game) { return FACES.indexOf(game) >= 0 || ANY.indexOf(game) >= 0; } };
})();
