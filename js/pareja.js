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
  function esc(s) { return Studio.esc(s); }

  // ---------- diseño impreso: la misma estructura que la carta de Who's Who, en verde ----------
  // photo = todavía es la foto del cliente, sin personaje: se encuadra para que no quede tapado el mentón.
  function card(src, text, photo) { return '<div class="jc' + (photo ? " ph" : "") + '"><img alt="" src="' + src + '"><p>' + esc(text) + "</p></div>"; }
  function box(name, who, srcs) { return '<div class="duobox"><small>' + esc(name) + "</small><b>" + esc(who) + "</b><div>" + srcs.map(function (s) { return '<img alt="" src="' + s + '">'; }).join("") + "</div></div>"; }
  function numbers() { return '<div class="nums" aria-hidden="true"><span>3</span><span>8</span><span class="b">3</span><span class="b">8</span></div>'; }
  // Igual que al imprimir: la letra baja hasta que el texto entra.
  function fit() {
    [].slice.call(document.querySelectorAll(".jc p")).forEach(function (p) {
      p.style.fontSize = "";
      if (!p.clientWidth) return;
      for (var t = 9.6; t > 4 && (p.scrollHeight > p.clientHeight || p.scrollWidth > p.clientWidth);) p.style.fontSize = (t -= 0.3) + "cqw";
    });
  }
  window.addEventListener("resize", fit);
  if (document.fonts) document.fonts.ready.then(fit);

  function flow(f) {
    function photosReady() { var p = f.st().photos; return p.length === 2 && (f.st().consent || p.every(function (x) { return x.demo; })); }
    function name(i) { return f.st().couple[i].trim(); }

    function people() {
      var st = f.st(); if (st.photos.length === 2) return confirm();
      var one = st.photos[0], b;
      var s = one ? f.screen("Now add " + name(1), "We found one face. Add a photo of the other one.") : f.screen("Add a photo of you two", "You become the characters on your cards.");
      s.insertAdjacentHTML("beforeend", (one ? '<div class="two"><figure><img alt="" src="' + one.src + '">' + esc(name(0)) + '</figure><figure class="empty"><i aria-hidden="true">?</i>' + esc(name(1)) + "</figure></div>"
        : '<div class="examples"><figure class="ex good"><div class="ex-img duo"><img src="img/tomas-foto.jpg" alt=""><img src="img/joaquin-foto.jpg" alt=""></div><figcaption>&#10003; Two clear faces</figcaption></figure><figure class="ex bad"><div class="ex-img duo"><img src="img/tomas-foto.jpg" alt=""><img src="img/joaquin-foto.jpg" alt=""></div><figcaption>&#10007; Hard to see</figcaption></figure></div>') +
        '<p class="err" id="photoErr" role="alert" hidden></p><p class="privacy">' + (one ? "" : "No photo together? Add one of each. ") + 'Your photos stay on your phone while you make your game.</p><label class="consent"><input type="checkbox" id="consent"> <span>We both agree to use our photos for this game.</span></label><input type="file" id="pfiles" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple hidden><input type="file" id="pcam" accept="image/*" capture="user" hidden>');
      var btns = [{ label: "Choose a photo", id: "addPhotos", onclick: function () { $("pfiles").click(); } }, { label: "Take a photo", id: "takePhoto", cls: "alt", onclick: function () { $("pcam").click(); } }];
      if (f.demo) btns.push({ label: "Try with sample photos", id: "useDemo", cls: "ghost", onclick: function () { st.photos = Avatars.PAIR.map(function (src) { return { id: f.uid(), src: src, demo: true }; }); f.save(); f.redraw(); } });
      b = f.footer(s, btns);
      $("consent").checked = !!st.consent;
      $("consent").onchange = function () { st.consent = this.checked; f.save(); lock(); };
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
      var st = f.st(), q = ASK[cfg.id], s = f.screen(q.title, q.sub), b, d = document.createElement("div");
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
      answered: function (id) { return !!ASK[id].many || !!f.st().ask[id]; },
      // Una carta queda afuera si toca un tema que no quieren o si necesita que vivan juntos.
      fits: function (topic, home) { return f.st().out.indexOf(topic) < 0 && !(home && f.st().ask.live === "no"); },
      card: function (raw, text) { var i = raw.indexOf("{b}") >= 0 ? 1 : 0, p = f.st().photos[i]; return card(face(i), text, p && !p.demo && face(i) === p.src); },
      items: function () { return f.st().photos.map(function (p, i) { return { id: p.id, name: name(i), text: "", image: function () { return p.demo ? fetch(p.src).then(function (r) { return r.blob(); }) : Crops.get(p.id); } }; }); },
      extras: function (title) { return '<h3 class="rest">Your box</h3>' + box(title, f.st().family, [face(0), face(1)]) + '<h3 class="rest">22 number cards</h3>' + numbers() + '<p class="privacy center-t">0 to 10 for each of you.</p>'; },
    };
  }
  function $(id) { return document.getElementById(id); }
  function T() { return window.Track || { track: function () {} }; }
  window.Pareja = { flow: flow, card: card, fit: fit };
})();
