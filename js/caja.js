// Paso de la foto de la caja, para los juegos que prometen "Box with your photo". Lo usan flow.js y funnel.js.
// En el juego queda st.box: { id, src } con una miniatura, o { none: true } si va solo el nombre.
// La foto grande, que es la que se imprime, queda en este teléfono: Crops.get("box:" + st.box.id).
(function () {
  // Cajas con solo el nombre, y How Jealous, que ya lleva a los dos personajes.
  var NAME_ONLY = ["goose", "ludo", "charades", "snakes", "never", "knowme", "coupons", "spicy", "jealous"];
  // Las cajas de cartas son paradas; el resto, acostadas y más grandes.
  var TALL = ["whos-who", "timeline", "trivia", "match", "cards", "poker", "crazy", "oldmaid", "gofish", "couplecards"];
  var MAX = 2400, THUMB = 480;
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.7"/><path d="M21 16l-5-5-8 9"/></svg>';

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function uid() { return crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2); }
  function has(game) { return NAME_ONLY.indexOf(game) < 0; }
  function tall(game) { return TALL.indexOf(game) >= 0; }
  function ready(st) { return !!st.box && !!(st.box.none || st.box.src); }

  function draw(img, side) {
    var k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c;
  }
  // Abre el archivo y da { src, blob, side }, o null si no es una foto que se pueda abrir.
  function open(file) {
    return new Promise(function (res) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        var src = draw(img, THUMB).toDataURL("image/jpeg", 0.82);
        draw(img, MAX).toBlob(function (b) { res(b ? { src: src, blob: b, side: Math.max(img.naturalWidth, img.naturalHeight) } : null); }, "image/jpeg", 0.9);
      };
      img.onerror = function () { URL.revokeObjectURL(url); res(null); };
      img.src = url;
    });
  }
  // La foto del puzzle también sirve para la caja: se guarda grande y queda propuesta en este paso.
  function suggest(file, st, save) {
    return open(file).then(function (r) {
      if (!r) return;
      var id = uid();
      return Crops.put("box:" + id, r.blob).then(function () { if (!st.box || st.box.auto) { st.box = { id: id, src: r.src, auto: true }; save(); } });
    });
  }

  // o: { game, name, family, box }
  function html(o) {
    var b = o.box || {}, mid = b.src ? '<div class="bph"><img alt="" src="' + esc(b.src) + '"></div>' : b.none ? "" : '<div class="bph empty">' + ICON + "<b>Your photo</b></div>";
    return '<div class="boxmock photo' + (tall(o.game) ? " tall" : "") + '"><div class="bs">' + esc(o.name) + "</div>" + mid + '<div class="bt">' + esc(o.family) + "</div></div>";
  }

  // root: la pantalla vacía. o: { game, name, st(), save(), next(), demo, sample }
  function paint(root, o) {
    var pair = o.game === "couplecards", st = o.st(), who = pair ? "Only our names" : "Only our name";
    root.innerHTML = '<h2 class="q">Add a photo for your box</h2><p class="sub">' + (pair ? "The two of you together" : "Everyone together") + ", faces in the middle. We may trim the edges.</p>" +
      (st.consent ? "" : '<label class="consent"><input type="checkbox"> <span>I am 18 or older. I can use this photo.</span></label>') + '<div class="boxshow"></div>' +
      '<p class="err" role="alert" hidden></p><p class="privacy">This photo stays on your phone while you make your game.</p><input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hidden>' +
      '<div class="spacer"></div><div class="sticky col"><button class="btn" id="boxNext" type="button">Continue</button><button class="btn alt" id="boxAdd" type="button"></button><button class="btn ghost" id="boxNone" type="button">' + who + "</button>" +
      (o.demo ? '<button class="btn ghost" id="boxDemo" type="button">Try with a sample photo</button>' : "") + "</div>";
    var show = root.querySelector(".boxshow"), err = root.querySelector(".err"), file = root.querySelector('input[type="file"]'), ok = root.querySelector(".consent input");
    var next = root.querySelector("#boxNext"), add = root.querySelector("#boxAdd"), none = root.querySelector("#boxNone"), demo = root.querySelector("#boxDemo");
    function mark(busy) {
      var b = st.box, photo = b && b.src;
      show.innerHTML = html({ game: o.game, name: o.name, family: st.family, box: b });
      // La foto propuesta sale de una que ya se aceptó usar en este mismo juego.
      next.disabled = !!busy || !ready(st);
      add.disabled = !!busy || !st.consent; add.textContent = busy ? "Opening photo…" : photo ? "Change photo" : "Add a photo";
      none.disabled = !!busy;
    }
    function fail(t) { err.textContent = t; err.hidden = false; }
    if (ok) ok.onchange = function () { st.consent = this.checked; o.save(); mark(); };
    add.onclick = function () { file.click(); };
    next.onclick = o.next;
    none.onclick = function () { st.box = { none: true }; o.save(); o.next(); };
    if (demo) demo.onclick = function () { st.box = { id: uid(), src: o.sample, demo: true }; err.hidden = true; o.save(); mark(); };
    file.onchange = async function () {
      var f = this.files[0]; this.value = ""; if (!f) return;
      err.hidden = true; mark(true);
      var gif = await Crops.isGif(f), r = gif ? null : await open(f), min = tall(o.game) ? 1000 : 1600;
      if (r && r.side >= min) {
        var id = uid(); await Crops.put("box:" + id, r.blob);
        st.box = { id: id, src: r.src }; o.save();
      }
      if (!root.isConnected) return;
      mark();
      if (!r) fail(gif ? Crops.NO_GIF : "We can't open this file. Try a JPG or PNG photo.");
      else if (r.side < min) fail("This photo is too small to print well. Pick a bigger one, not a screenshot.");
    };
    mark();
  }

  // En el control final: la caja como queda, con el nombre al día y un botón para cambiar la foto.
  function review(root, o) {
    var d = document.createElement("div"); d.className = "boxcheck";
    d.innerHTML = html({ game: o.game, name: o.name, family: o.st().family, box: o.st().box }) + '<button class="btn ghost" id="boxChange" type="button">' + (o.st().box.none ? "Add a photo to the box" : "Change the box photo") + "</button>";
    d.querySelector("#boxChange").onclick = o.change; root.appendChild(d);
    return function (name) { d.querySelector(".bt").textContent = name; };
  }

  // Lo que recibe el taller. La foto va última en files, que es la lista de fotos que se mandan al pagar.
  function order(st, files) { if (st.box.none) return { solo_nombre: true }; files.push("box:" + st.box.id); return { archivo: files.length }; }

  window.Caja = { order: order, has: has, ready: ready, html: html, paint: paint, review: review, suggest: suggest };
})();
