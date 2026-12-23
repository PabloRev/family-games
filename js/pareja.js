// Juegos de pareja con personajes: una foto juntos, preguntas de un toque y la carta con el diseño que se imprime.
// flow.js le pasa sus piezas de pantalla. Las caras quedan en st.photos: la 0 es {a} y la 1 es {b}. El recorte grande va a Crops.
// Las respuestas quedan en st.ask y st.out, viajan con el juego al carrito y sirven para escribir las 54 cartas de esa pareja.
(function () {
  var ASK = {
    years: { title: "How long have you been together?", opts: [["1", "Less than a year"], ["2", "1 to 5 years"], ["3", "6 to 15 years"], ["4", "More than 15 years"]] },
    live: { title: "Do you live together?", opts: [["yes", "Yes"], ["no", "Not yet"]] },
    more: { title: "Who gets more jealous?", sub: "Be honest.", faces: true, opts: [["a", ""], ["b", ""], ["same", "We are the same"]] },
    tone: { title: "How bold do you want it?", opts: [["1", "Sweet and silly", "Safe for a first try"], ["2", "A little spicy", "Some cards will make you think"], ["3", "No filter", "For couples who can laugh at anything"]] },
    out: { title: "Anything to leave out?", sub: "We will not write cards about it.", many: true, opts: [["ex", "Exes"], ["work", "Work and coworkers"], ["phone", "Phones and texts"], ["friends", "Friends"]] },
  };
  // Lo que cambia en Spicy. Las preguntas que no figuran acá son iguales en los dos juegos.
  var SPICY = {
    more: { title: "Who makes the first move?", sub: "Be honest.", faces: true, opts: [["a", ""], ["b", ""], ["same", "We both do"]] },
    mix: { title: "Which cards do you want more of?", sub: "Your game always has all three.", opts: [["love", "Love", "Your story and how you feel"], ["fire", "Fire", "Flirty and sexy"], ["know", "Know me", "How well you know each other"], ["same", "The same of each"]] },
    tone: { title: "How spicy do you want it?", opts: [["1", "Sweet and romantic", "Safe for a first try"], ["2", "Flirty", "Some cards will make you blush"], ["3", "Bold", "Spicy, but never explicit"]] },
    out: { title: "Anything to leave out?", sub: "We will not write cards about it.", many: true, opts: [["ex", "Exes"], ["looks", "Clothes and looks"], ["secret", "Secrets"], ["future", "Plans for the future"]] },
  };
  // Los tres mazos de Spicy. Cada uno tiene su color (css: .love, .fire, .know) y su dibujo, así no dependen solo del color.
  var KINDS = {
    "Love": ["love", '<path d="M12 21C3 14 2 9 4 6c2-3 6-3 8 0 2-3 6-3 8 0 2 3 1 8-8 15z"/>'],
    "Fire": ["fire", '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 2-2 2-5 1-9z"/>'],
    "Know me": ["know", '<path fill-rule="evenodd" d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.9-1.4A10 10 0 1 0 12 2zm-1.2 14h2.400v2.400h-2.400zM8 9.500C8 7 9.700 5.600 12 5.600s4 1.500 4 3.600c0 2.600-2.800 3-2.800 5.300h-2.400c0-3.400 2.700-3.700 2.700-5.200 0-.9-.6-1.500-1.500-1.500s-1.600.6-1.600 1.700z"/>'],
  };
  function icon(kind) { return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + KINDS[kind][1] + "</svg>"; }
  function decks() { return '<div class="decks">' + Object.keys(KINDS).map(function (k) { return '<div class="' + KINDS[k][0] + '">' + icon(k) + "<b>" + k + "</b></div>"; }).join("") + "</div>"; }
  function esc(s) { return Studio.esc(s); }

  // ---------- diseño impreso: la misma estructura que la carta de Who's Who, con una banda de color ----------
  // photo = todavía es la foto del cliente, sin personaje: se encuadra para que no quede tapado el mentón.
  // srcs: una cara, o las dos si la carta es para ambos. kind: el mazo en Spicy, que además cambia el color.
  function card(srcs, text, photo, kind) {
    srcs = [].concat(srcs);
    return '<div class="jc' + (photo ? " ph" : "") + (srcs.length > 1 ? " both" : "") + (kind ? " kind " + KINDS[kind][0] : "") + '">' + srcs.map(function (s) { return '<img alt="" src="' + s + '">'; }).join("") + "<p>" + (kind ? "<small>" + icon(kind) + kind + "</small>" : "") + "<span>" + esc(text) + "</span></p></div>";
  }
  function box(name, who, srcs) { return '<div class="duobox"><small>' + esc(name) + "</small><b>" + esc(who) + "</b><div>" + srcs.map(function (s) { return '<img alt="" src="' + s + '">'; }).join("") + "</div></div>"; }
  function numbers() { return '<div class="nums" aria-hidden="true"><span>3</span><span>8</span><span class="b">3</span><span class="b">8</span></div>'; }
  // Mide el texto contra el alto libre de la banda, sin contar sus márgenes.
  function tight(p) {
    var c = getComputedStyle(p), free = p.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom);
    var used = p.lastElementChild.getBoundingClientRect().bottom - p.firstElementChild.getBoundingClientRect().top;
    return used > free + 0.5 || p.scrollWidth > p.clientWidth;
  }
  // Igual que al imprimir: la letra baja hasta que el texto entra.
  function fit() {
    [].slice.call(document.querySelectorAll(".jc p")).forEach(function (p) {
      p.style.fontSize = "";
      if (!p.clientWidth) return;
      for (var t = 9.6; t > 4 && tight(p);) p.style.fontSize = (t -= 0.3) + "cqw";
    });
  }
  window.addEventListener("resize", fit);
  if (document.fonts) document.fonts.ready.then(fit);

  function flow(f) {
    var spicy = f.game === "spicy", Q = spicy ? Object.assign({}, ASK, SPICY) : ASK;
    function photosReady() { var p = f.st().photos; return p.length === 2 && (f.st().consent || p.every(function (x) { return x.demo; })); }
    function name(i) { return f.st().couple[i].trim(); }

    function people() {
      var st = f.st(); if (st.photos.length === 2) return confirm();
      var one = st.photos[0], b;
      var s = one ? f.screen("Now add " + name(1), "We found one face. Add a photo of the other one.") : f.screen("Add a photo of you two", "You become the characters on your cards.");
      s.insertAdjacentHTML("beforeend", (one ? '<div class="two"><figure><img alt="" src="' + one.src + '">' + esc(name(0)) + '</figure><figure class="empty"><i aria-hidden="true">?</i>' + esc(name(1)) + "</figure></div>"
        : '<div class="examples"><figure class="ex good"><div class="ex-img duo"><img src="img/tomas-foto.jpg" alt=""><img src="img/joaquin-foto.jpg" alt=""></div><figcaption>&#10003; Two clear faces</figcaption></figure><figure class="ex bad"><div class="ex-img duo"><img src="img/tomas-foto.jpg" alt=""><img src="img/joaquin-foto.jpg" alt=""></div><figcaption>&#10007; Hard to see</figcaption></figure></div>') +
        '<div id="same"></div><p class="err" id="photoErr" role="alert" hidden></p><p class="privacy">' + (one ? "" : "No photo together? Add one of each. ") + 'Your photos stay on your phone while you make your game.</p><label class="consent"><input type="checkbox" id="consent"> <span>We both agree to use our photos for this game.</span></label><input type="file" id="pfiles" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple hidden><input type="file" id="pcam" accept="image/*" capture="user" hidden>');
      var btns = [{ label: "Choose a photo", id: "addPhotos", onclick: function () { $("pfiles").click(); } }, { label: "Take a photo", id: "takePhoto", cls: "alt", onclick: function () { $("pcam").click(); } }];
      if (f.demo) btns.push({ label: "Try with sample photos", id: "useDemo", cls: "ghost", onclick: function () { st.photos = Avatars.PAIR.map(function (src) { return { id: f.uid(), src: src, demo: true }; }); f.save(); f.redraw(); } });
      b = f.footer(s, btns);
      $("consent").checked = !!st.consent;
      var again = null;
      $("consent").onchange = function () { st.consent = this.checked; f.save(); lock(); if (again) again(); };
      // Las dos caras de otro juego del carrito, en el orden de los nombres. Después se confirma quién es quién.
      if (!one) again = Gente.offer($("same"), { game: f.game, skip: st.line, room: function () { return 2; }, used: function () { return []; }, ok: function () { return !!st.consent; },
        add: function (some) { if (some.length === 2 && some[0].name === name(1) && some[1].name === name(0)) some.reverse(); st.photos = some; f.save(); T().track("photo_upload", { photos: some.length, method: "cart" }); f.redraw(); } });
      $("pfiles").onchange = $("pcam").onchange = function () { var files = [].slice.call(this.files); this.value = ""; read(files); };
      function lock(busy) { b[0].el.disabled = b[1].el.disabled = busy || !st.consent; b[0].el.textContent = busy ? "Looking for faces…" : "Choose a photo"; }
      function fail(t) { $("photoErr").textContent = t; $("photoErr").hidden = false; }
      async function read(files) {
        if (!files.length) return;
        lock(true); $("photoErr").hidden = true;
        var bad = 0, gifs = 0, method = "manual", before = st.photos.length;
        for (var i = 0; i < files.length && st.photos.length < 2; i++) {
          var img, r, found;
          if (await Crops.isGif(files[i])) { gifs++; bad++; continue; }
          try { img = await Faces.loadImage(files[i]); } catch (e) { console.warn("no se pudo abrir la foto"); bad++; continue; }
          r = await Faces.detect(img); method = r.method;
          // Sin detector, cada foto es una persona y se usa el centro.
          if (r.faces) found = r.faces;
          else { var m = Math.min(img.naturalWidth, img.naturalHeight); found = [await Faces.crop(img, { x: (img.naturalWidth - m) / 2, y: (img.naturalHeight - m) / 2, w: m, h: m }, true)]; }
          // Si hay más de dos, las dos más grandes, de izquierda a derecha.
          found = found.slice().sort(function (x, y) { return y.box.w - x.box.w; }).slice(0, 2 - st.photos.length).sort(function (x, y) { return x.box.x - y.box.x; });
          for (var k = 0; k < found.length; k++) { var p = { id: f.uid(), src: found[k].src, small: found[k].small }; await Crops.put(p.id, found[k].blob); st.photos.push(p); }
        }
        f.save();
        T().track("photo_upload", { photos: files.length - bad, method: method });
        T().track("faces_detected", { faces_found: st.photos.length - before, method: method });
        if (!s.isConnected) return;
        if (st.photos.length > before) return f.redraw();
        lock(); fail(gifs ? Crops.NO_GIF : bad === files.length ? "We can't open this file. Try a JPG or PNG photo." : "We can't find a face there. Try a closer photo, with light on your faces.");
      }
      lock();
    }

    function confirm() {
      var st = f.st(), s = f.screen("Did we get it right?", "Check who is who.");
      s.insertAdjacentHTML("beforeend", '<div class="two">' + st.photos.map(function (p, i) { return '<figure><img alt="Photo for ' + esc(name(i)) + '" src="' + p.src + '">' + esc(name(i)) + "</figure>"; }).join("") + "</div>" + (st.photos.some(function (p) { return p.small; }) ? '<p class="draftnote" style="margin-top:16px">One face is small. A closer photo looks better on the cards.</p>' : ""));
      f.footer(s, [{ label: "Yes, that's us", id: "stepNext", onclick: f.next }, { label: "Swap the names", id: "swap", cls: "alt", onclick: function () { st.photos.reverse(); f.save(); f.redraw(); $("swap").focus(); } }, { label: "Use another photo", id: "retake", cls: "ghost", onclick: function () { st.photos = []; f.save(); f.redraw(); } }]);
    }

    function ask(cfg) {
      var st = f.st(), q = Q[cfg.id], s = f.screen(q.title, q.sub), b, d = document.createElement("div");
      d.className = "sizes ask5" + (q.many ? " many" : ""); s.appendChild(d);
      q.opts.forEach(function (o) {
        var i = "ab".indexOf(o[0]), who = q.faces && i >= 0, el = document.createElement("button"); el.type = "button"; el.className = "size"; el._v = o[0];
        el.innerHTML = (who && st.photos[i] ? '<img alt="" src="' + st.photos[i].src + '">' : "") + "<span>" + esc(who ? name(i) : o[1]) + (o[2] ? "<small>" + esc(o[2]) + "</small>" : "") + '</span><i aria-hidden="true"></i>';
        el.onclick = function () {
          if (!q.many) st.ask[cfg.id] = o[0];
          else if (st.out.indexOf(o[0]) >= 0) st.out = st.out.filter(function (x) { return x !== o[0]; }); else st.out = st.out.concat(o[0]);
          f.save(); mark();
        };
        d.appendChild(el);
      });
      b = f.footer(s, [{ label: "Continue", id: "stepNext", onclick: f.next }]);
      function mark() {
        [].slice.call(d.children).forEach(function (el) { var on = q.many ? st.out.indexOf(el._v) >= 0 : st.ask[cfg.id] === el._v; el.classList.toggle("on", on); el.setAttribute("aria-pressed", on); });
        b[0].el.disabled = !q.many && !st.ask[cfg.id];
        b[0].el.textContent = q.many && !st.out.length ? "Nothing to leave out" : "Continue";
      }
      mark();
    }

    // La muestra genera dos personajes, no cuatro cartas: las cartas se arman con ellos.
    function face(i) { var p = f.st().photos[i], s = f.st().sample; return p ? s && s.src[p.id] || p.src : ""; }
    return {
      people: people, ask: ask, photosReady: photosReady,
      answered: function (id) { return !!Q[id].many || !!f.st().ask[id]; },
      // Una carta queda afuera si toca un tema que no quieren o si necesita que vivan juntos.
      fits: function (topic, home) { return f.st().out.indexOf(topic) < 0 && !(home && f.st().ask.live === "no"); },
      // La cara es la de quien se nombra primero. Sin nombres, la carta es para los dos.
      card: function (raw, text, kind) {
        var m = raw.match(/\{([ab])\}/), who = m ? ["ab".indexOf(m[1])] : [0, 1], p = f.st().photos[who[0]];
        return card(who.map(face), text, p && !p.demo && face(who[0]) === p.src, kind);
      },
      // Las respuestas con la pregunta al lado, para quien escribe las cartas.
      answers: function () {
        var st = f.st();
        return Object.keys(Q).filter(function (id) { return Q[id].many ? st.out.length : st.ask[id]; }).map(function (id) {
          var q = Q[id], got = q.many ? st.out : [st.ask[id]];
          return { pregunta: q.title, respuesta: got.map(function (v) { var i = "ab".indexOf(v); return q.faces && i >= 0 ? name(i) : q.opts.filter(function (o) { return o[0] === v; })[0][1]; }).join(", ") };
        });
      },
      items: function () { return f.st().photos.map(function (p, i) { return { id: p.id, name: name(i), text: "", image: function () { return p.demo ? fetch(p.src).then(function (r) { return r.blob(); }) : Crops.get(p.id); } }; }); },
      extras: function (title) { return spicy ? '<h3 class="rest">Your 3 decks</h3>' + decks() + '<h3 class="rest">Your box</h3><div class="duobox plain"><b>' + esc(f.st().family) + '</b></div><p class="privacy center-t">A plain box with only your names on it.</p>' : '<h3 class="rest">Your box</h3>' + box(title, f.st().family, [face(0), face(1)]) + '<h3 class="rest">22 number cards</h3>' + numbers() + '<p class="privacy center-t">0 to 10 for each of you.</p>'; },
    };
  }
  function $(id) { return document.getElementById(id); }
  function T() { return window.Track || { track: function () {} }; }
  window.Pareja = { flow: flow, card: card, fit: fit, decks: decks, KINDS: Object.keys(KINDS) };
})();
