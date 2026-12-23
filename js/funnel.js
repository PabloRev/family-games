// Paso a paso de Who's Who. Mobile first.
// 1 nombre, 2 foto, 3 caras, 4 cantidad, 5 nombres, 6 elegir muestra, 7 mail, 8 muestra, 9 foto de la caja, 10 control de nombres. Después va al carrito.
// El cliente ve 4 personajes. El resto va tapado, antes y después de pagar.
// La generación se conecta en js/studio.js. El precio que se cobra lo decide el servidor; el de acá es solo para mostrar.
(function () {
  var PRICES = {};
  [12, 16, 24].forEach(function (s) { PRICES[s] = Price.now("whos-who", window.SKUS["juego-" + s].price); });
  var SIZES = [12, 16, 24];
  var TOTAL_STEPS = 10;
  var N = Studio.SAMPLE;
  var ITEM_NAME = "Family Who's Who";
  var KEY = "jf_state2";
  var DEMO = !!(window.TRACK_CONFIG && window.TRACK_CONFIG.prototype) || /[?&]demo=1/.test(location.search);
  var T = window.Track || { track: function () {}, cookie: function () { return ""; }, sha256: async function () { return ""; } };
  var esc = Studio.esc;

  // Si ya hay un juego de familia en el carrito, el mail y el apellido vienen puestos.
  function fresh() {
    var l = Cart.last(), same = l && window.GAMES.byId(window.SKUS[l.sku].game).cat !== "couples";
    return { id: uid(), family: same ? l.family : "", faces: [], size: 12, email: l ? l.email : "", consent: false, picked: [], sample: null, box: null, line: "", order: null };
  }
  var st = Object.assign(fresh(), load());
  var lastPhoto = null, manualBoxes = [], uploading = false;

  function uid() { return (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)); }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { console.warn("no se pudo guardar el avance", e.name); } if (st.lead) Cart.keep("whos-who", st); }
  function load() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; } }
  function $(id) { return document.getElementById(id); }
  function money(n) { return "$" + (Math.round(n * 100) / 100).toString(); }
  function sku() { return "juego-" + st.size; }
  function item(qty) { return { item_id: sku(), item_name: ITEM_NAME + ", " + st.size + " faces", item_variant: st.size + " faces", price: PRICES[st.size], quantity: qty || 1 }; }
  function active() { return st.faces.filter(function (f) { return !f.off; }); }
  function realCount() { return active().filter(function (f) { return !f.guest; }).length; }
  function guestCount() { return active().filter(function (f) { return f.guest; }).length; }
  // Alcanza con 4 caras propias. El resto lo completan los invitados, sin repetir. El servidor cuida la misma regla (juego.ts).
  var MIN_OWN = 4;
  function maxGuests(size) { return Math.min(size - MIN_OWN, GUESTS.length); }
  function inSample(f) { return !!st.sample && st.sample.ids.indexOf(f.id) >= 0; }
  function chosen() {
    // Las mejores N: primero las que ya están en la muestra, después reales nítidas, chicas e invitados.
    var a = active().slice().sort(function (x, y) { return (inSample(y) - inSample(x)) || (x.guest - y.guest) || (x.small - y.small); });
    return a.slice(0, st.size);
  }
  function picked() { return chosen().filter(function (f) { return st.sample ? inSample(f) : !f.guest && st.picked.indexOf(f.id) >= 0; }); }
  function unnamed() { return chosen().filter(function (f) { return !String(f.name || "").trim(); }).length; }
  function addFace(f) { return Object.assign({ id: uid(), small: false, guest: false, off: false, name: "" }, f); }

  // ---------- navegación ----------
  var SCREENS = ["landing", "name", "photo", "faces", "count", "names", "pick", "email", "loading", "preview", "box", "review"];
  var current = null;

  function show(name, push) {
    var to = guard(name);
    if (to !== name) return show(to, true);
    SCREENS.forEach(function (s) { $("s-" + s).hidden = s !== name; });
    var el = $("s-" + name), step = +el.dataset.step;
    $("topbar").hidden = name === "landing";
    $("progFill").style.width = (step / TOTAL_STEPS * 100) + "%";
    $("stepNo").textContent = step ? step + "/" + TOTAL_STEPS : "";
    if (push !== false && location.hash !== "#" + name) history.pushState({ s: name }, "", "#" + name);
    window.scrollTo(0, 0);
    current = name;
    if ($("landingSticky")) $("landingSticky").classList.remove("on");
    if (RENDER[name]) RENDER[name]();
    if (name !== "landing") T.track("step_view", { step_number: step, step_name: el.dataset.name });
  }

  // Devuelve la pantalla pedida, o la primera a la que le falta algo.
  function guard(name) {
    var i = SCREENS.indexOf(name);
    function from(s) { return i >= SCREENS.indexOf(s); }
    if (from("photo") && !st.family.trim() && name !== "review") return "name";
    if (from("faces") && !st.faces.length && !(name === "faces" && (lastPhoto || uploading))) return "photo";
    if (from("count") && !active().length) return "faces";
    if (from("names") && active().length < st.size) return "count";
    if (from("email") && !st.sample && picked().length < N) return "pick";
    if (from("loading") && !validEmail(st.email)) return "email";
    if (from("preview") && !st.sample) return "email";
    if (from("review") && !Caja.ready(st)) return "box";
    return name;
  }

  window.addEventListener("popstate", function () {
    var h = location.hash.replace("#", "") || "landing";
    if (h === "loading") h = "email";
    show(SCREENS.indexOf(h) >= 0 ? h : "landing", false);
  });
  $("back").onclick = function () { history.back(); };

  // ---------- render por pantalla ----------
  var RENDER = {
    name: function () { $("familyName").value = st.family; $("nameNext").disabled = !st.family.trim(); setTimeout(function () { $("familyName").focus(); }, 50); },
    photo: renderPhoto,
    faces: renderFaces,
    count: renderCount,
    names: renderNames,
    pick: renderPick,
    email: function () { $("email").value = st.email; $("emailNext").disabled = !validEmail(st.email); },
    loading: runLoading,
    preview: renderPreview,
    box: renderBox,
    review: renderReview,
  };

  // ---------- landing ----------
  // Un juego que ya está en el carrito no se pisa: empezar de nuevo hace otro.
  function startFunnel() { if (st.line) { st = fresh(); save(); } T.track("start_funnel", {}); show("name"); }
  (function landing() {
    if (DEMO) $("useDemo").hidden = false;
    Landing.init({ game: "whos-who", onStart: startFunnel });
    T.track("view_item", { currency: "USD", value: PRICES[12], items: [{ item_id: "juego-12", item_name: ITEM_NAME + ", 12 faces", item_variant: "12 faces", price: PRICES[12], quantity: 1 }] });
  })();

  // ---------- 1 nombre ----------
  $("familyName").oninput = function () { st.family = this.value; save(); $("nameNext").disabled = !this.value.trim(); };
  $("familyName").onkeydown = function (e) { if (e.key === "Enter" && this.value.trim()) $("nameNext").click(); };
  $("nameNext").onclick = function () { st.family = $("familyName").value.trim(); save(); show(st.faces.length ? "faces" : "photo"); };

  // ---------- 2 foto ----------
  // Las personas de otros juegos del carrito: entran como caras y se revisan en el paso siguiente.
  var again = null;
  function renderPhoto() {
    $("consent").checked = !!st.consent; $("pickGal").disabled = $("pickCam").disabled = !st.consent;
    if (again) return again();
    var el = document.createElement("div"); $("consent").closest("label").insertAdjacentElement("afterend", el);
    again = Gente.offer(el, { game: "whos-who", skip: st.line, room: function () { return 24 - realCount(); }, used: function () { return st.faces.map(function (f) { return f.from || f.id; }); }, ok: function () { return !!st.consent; },
      add: function (some) { some.forEach(function (p) { st.faces.push(addFace(Object.assign({}, p, { name: p.name.slice(0, 18) }))); }); save(); T.track("photo_upload", { photos: some.length, method: "cart" }); show("faces"); } });
  }
  $("consent").onchange = function () { st.consent = this.checked; save(); renderPhoto(); };
  $("pickGal").onclick = function () { $("fileGal").click(); };
  $("pickCam").onclick = function () { $("fileCam").click(); };
  // Sumar otra foto pide el permiso si todavía no lo dio (por ejemplo, con la familia de muestra).
  $("addPhoto").onclick = $("addPhoto2").onclick = function () { if (st.consent) $("fileGal").click(); else show("photo"); };
  $("fileGal").onchange = $("fileCam").onchange = function () { var files = [].slice.call(this.files); this.value = ""; handleFiles(files); };
  $("useDemo").onclick = function () {
    st.faces = Avatars.demoFaces(12).map(function (f) { return addFace({ src: f.src, small: f.small, demoName: f.name, demo: true }); });
    st.picked = []; st.sample = null; save();
    T.track("photo_upload", { photos: 1, method: "demo" });
    T.track("faces_detected", { faces_found: st.faces.length, method: "demo" });
    show("faces");
  };

  async function keep(c) {
    var f = addFace({ src: c.src, small: c.small });
    st.faces.push(f);
    if (c.blob) await Crops.put(f.id, c.blob);
  }

  async function handleFiles(files) {
    if (!files.length || uploading) return;
    uploading = true;
    $("photoErr").hidden = $("facesErr").hidden = true;
    if (current !== "faces") show("faces");
    $("detecting").hidden = false; $("facesFound").hidden = true; $("manual").hidden = true;
    $("facesNext").disabled = $("addPhoto").disabled = true;
    var found = 0, opened = 0, gifs = 0, method = "manual";
    for (var i = 0; i < files.length; i++) {
      var img;
      if (await Crops.isGif(files[i])) { gifs++; continue; }
      try { img = await Faces.loadImage(files[i]); } catch (e) { console.warn("no se pudo abrir la foto"); continue; }
      opened++; lastPhoto = img;
      var r = await Faces.detect(img);
      method = r.method;
      for (var k = 0; k < (r.faces || []).length; k++) { await keep(r.faces[k]); found++; }
    }
    uploading = false;
    save();
    $("detecting").hidden = true; $("addPhoto").disabled = false;
    var skipped = files.length - opened, why = gifs ? Crops.NO_GIF : "We can't open that file. Try a JPG or PNG photo.";
    if (!opened) {
      // Si ya había caras, el aviso va en esta pantalla: no se pierde lo hecho.
      var stay = st.faces.length > 0, box = $(stay ? "facesErr" : "photoErr");
      box.textContent = why; box.hidden = false;
      if (stay) { if (current === "faces") renderFaces(); } else show("photo");
      return;
    }
    if (skipped) { $("facesErr").textContent = "We skipped " + skipped + (skipped === 1 ? " file. " : " files. ") + why; $("facesErr").hidden = false; }
    T.track("photo_upload", { photos: opened, method: method });
    T.track("faces_detected", { faces_found: found, method: method });
    if (current !== "faces") { if (found) RENDER[current] && RENDER[current](); return; }
    if (!found) startManual(); else renderFaces();
  }

  // ---------- 3 caras ----------
  function renderFaces() {
    if (uploading || !$("manual").hidden) return;
    if (!st.faces.length && lastPhoto) return startManual();
    $("facesFound").hidden = false; $("facesNext").textContent = "Continue";
    var n = realCount();
    $("facesTitle").textContent = n === 1 ? "We found 1 face" : "We found " + n + " faces";
    $("facesGrid").innerHTML = "";
    st.faces.forEach(function (f, i) {
      var d = document.createElement("button");
      d.type = "button"; d.className = "face" + (f.off ? " off" : "");
      d.setAttribute("aria-pressed", !f.off); d.setAttribute("aria-label", "Face " + (i + 1) + (f.small ? ", small or blurry" : "") + (f.off ? ", removed" : ""));
      d.innerHTML = '<img alt="" src="' + f.src + '">' + (f.small ? '<span class="warn">&#9888;</span>' : "") + (f.guest ? '<span class="guest">Guest</span>' : "");
      d.onclick = function () { f.off = !f.off; save(); renderFaces(); $("facesGrid").children[i].focus(); };
      $("facesGrid").appendChild(d);
    });
    $("facesNext").disabled = !active().length;
  }

  function startManual() {
    if (!lastPhoto) return;
    $("facesFound").hidden = true; $("manual").hidden = false; manualBoxes = [];
    var wrap = $("manualWrap"); wrap.innerHTML = "";
    var im = new Image(); im.src = lastPhoto.src; im.alt = "Your photo"; wrap.appendChild(im);
    wrap.onclick = function (e) {
      var r = wrap.getBoundingClientRect();
      manualBoxes.push({ px: (e.clientX - r.left) / r.width, py: (e.clientY - r.top) / r.height, size: +$("manualSize").value / 100 });
      drawManual();
    };
    drawManual();
  }
  function drawManual() {
    var wrap = $("manualWrap");
    [].slice.call(wrap.querySelectorAll(".mbox")).forEach(function (b) { b.remove(); });
    var ratio = lastPhoto.naturalWidth / lastPhoto.naturalHeight;
    manualBoxes.forEach(function (b) {
      var d = document.createElement("div"); d.className = "mbox";
      d.style.width = b.size * 100 + "%"; d.style.height = b.size * ratio * 100 + "%";
      d.style.left = (b.px - b.size / 2) * 100 + "%"; d.style.top = (b.py - b.size * ratio / 2) * 100 + "%";
      wrap.appendChild(d);
    });
    $("facesNext").disabled = !manualBoxes.length && !active().length;
    $("facesNext").textContent = $("facesNext").disabled ? "Tap a face first" : "Continue";
    $("manualUndo").disabled = !manualBoxes.length;
  }
  $("manualSize").oninput = function () { if (manualBoxes.length) { manualBoxes[manualBoxes.length - 1].size = +this.value / 100; drawManual(); } };
  $("manualUndo").onclick = function () { manualBoxes.pop(); drawManual(); };

  $("facesNext").onclick = async function () {
    if (!$("manual").hidden) {
      this.disabled = true;
      var W = lastPhoto.naturalWidth, H = lastPhoto.naturalHeight, boxes = manualBoxes;
      manualBoxes = [];
      for (var i = 0; i < boxes.length; i++) {
        var side = boxes[i].size * W;
        await keep(await Faces.crop(lastPhoto, { x: boxes[i].px * W - side / 2, y: boxes[i].py * H - side / 2, w: side, h: side }, true));
      }
      $("manual").hidden = true; this.disabled = false; save();
    }
    st.size = SIZES.filter(function (s) { return s >= active().length; })[0] || 24;
    save();
    show("count");
  };

  // ---------- 4 cantidad ----------
  function sizeList(el, onPick) {
    el.innerHTML = "";
    SIZES.forEach(function (s) {
      var d = document.createElement("button");
      d.type = "button"; d.className = "size" + (st.size === s ? " on" : "");
      d.setAttribute("role", "radio"); d.setAttribute("aria-checked", st.size === s);
      d.innerHTML = "<span>" + s + " faces<small>" + (s === 12 ? "Quick games, smaller families" : s === 16 ? "Most families" : "Big families and reunions") + "</small></span><b>" + money(PRICES[s]) + "</b>";
      d.onclick = function () { st.size = s; save(); onPick(); };
      el.appendChild(d);
    });
  }
  function renderCount() {
    var total = active().length, real = realCount();
    $("countTitle").textContent = "You have " + total + (total === 1 ? " face" : " faces");
    sizeList($("sizes"), renderCount);
    var have = Math.min(total, st.size), pct = have / st.size * 100;
    $("meterFill").style.width = pct + "%";
    $("meterFill").className = "meter-fill" + (total < st.size ? " short" : "");
    var minReal = st.size - maxGuests(st.size);
    var txt;
    if (total >= st.size) txt = total > st.size ? "We use your " + st.size + " clearest faces." + (st.size < 24 ? " Pick a bigger size to include everyone." : "") : st.size + " of " + st.size + ". Ready.";
    else if (real < minReal) txt = have + " of " + st.size + ". Add another photo. The " + st.size + "-face game needs " + minReal + " or more of your own faces.";
    else txt = have + " of " + st.size + ". Add another photo or fill " + (st.size - total) + " spots with guest characters.";
    $("meterTxt").textContent = txt;
    $("countNext").disabled = total < st.size;
    var canGuest = Math.min(st.size - total, maxGuests(st.size) - guestCount());
    $("addGuests").hidden = !(total < st.size && canGuest > 0 && real >= minReal);
  }
  // Personajes 3D fijos, inventados: img/invitado-<nombre>.jpg. No se generan por pedido.
  var GUESTS = ["Robin", "Casey", "Jordan", "Alex", "Sky", "Charlie", "Riley", "Quinn"];
  $("addGuests").onclick = function () {
    var n = Math.min(st.size - active().length, maxGuests(st.size) - guestCount());
    st.faces = st.faces.filter(function (f) { return !(f.guest && f.off); }); // los que sacó no quedan repetidos en la lista
    var used = active().filter(function (f) { return f.guest; }).map(function (f) { return f.src; });
    GUESTS.map(function (g) { return { src: "img/invitado-" + g.toLowerCase() + ".jpg", guest: true, name: g }; })
      .filter(function (g) { return used.indexOf(g.src) < 0; }).slice(0, n).forEach(function (g) { st.faces.push(addFace(g)); });
    save(); renderCount();
  };
  // Con la muestra ya hecha no se repite: vuelve directo al control de nombres.
  $("countNext").onclick = function () { show(st.sample ? "review" : "names"); };

  // ---------- 5 nombres ----------
  var SUGGEST = ["Grandma", "Grandpa", "Mom", "Dad", "Aunt", "Uncle"];
  function nameRows(list, chipsFor, onChange) {
    list.innerHTML = "";
    chosen().forEach(function (f, i) {
      if (f.demo && !f.name && f.demoName) { f.name = f.demoName; save(); }
      var row = document.createElement("div"); row.className = "nrow";
      row.innerHTML = '<img alt="" src="' + f.src + '"><input type="text" maxlength="18" placeholder="Name" aria-label="Name for face ' + (i + 1) + '">';
      var inp = row.querySelector("input"); inp.value = f.name || "";
      function set(v) { f.name = v; row.classList.toggle("miss", !v.trim()); save(); if (onChange) onChange(); }
      inp.oninput = function () { set(this.value); };
      if (onChange) row.classList.toggle("miss", !inp.value.trim());
      list.appendChild(row);
      if (i < chipsFor && !f.guest && !f.name) {
        var chips = document.createElement("div"); chips.className = "chips";
        SUGGEST.forEach(function (s) {
          var c = document.createElement("button"); c.type = "button"; c.className = "chip"; c.textContent = s;
          c.onclick = function () { inp.value = s; set(s); };
          chips.appendChild(c);
        });
        list.appendChild(chips);
      }
    });
  }
  function renderNames() { nameRows($("namesList"), 2); }
  $("namesNext").onclick = function () { show("pick"); };

  // ---------- 6 elegir la muestra ----------
  function renderPick() {
    var done = !!st.sample, grid = $("pickGrid");
    var list = done ? picked() : chosen().filter(function (f) { return !f.guest; });
    st.picked = st.picked.filter(function (id) { return list.some(function (f) { return f.id === id; }); });
    $("pickTitle").textContent = done ? "Your sample is ready" : "Pick " + N + " for your sample";
    $("pickSub").textContent = done ? "You picked these. The rest is a surprise in the box." : "You meet these before you pay. The rest is a surprise.";
    grid.className = "picks"; grid.innerHTML = "";
    list.forEach(function (f, i) {
      var b = document.createElement("button"); b.type = "button"; b.className = "pick"; b.disabled = done;
      b.innerHTML = '<img alt="" src="' + f.src + '"><b>' + esc(f.name || "Face " + (i + 1)) + "</b>";
      b.onclick = function () {
        var at = st.picked.indexOf(f.id);
        if (at >= 0) st.picked.splice(at, 1); else if (st.picked.length < N) st.picked.push(f.id); else return;
        save(); mark();
      };
      grid.appendChild(b);
    });
    function mark() {
      var k = st.picked.length;
      list.forEach(function (f, i) {
        var on = done || st.picked.indexOf(f.id) >= 0, b = grid.children[i];
        b.classList.toggle("on", on); b.classList.toggle("dim", !on && k >= N); b.setAttribute("aria-pressed", on);
      });
      $("pickNext").disabled = !done && k < N;
      $("pickNext").textContent = done || k >= N ? "Continue" : "Pick " + (N - k) + " more";
    }
    mark();
  }
  $("pickNext").onclick = function () { show("email"); };

  // ---------- 7 mail ----------
  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || "").trim()); }
  $("email").oninput = function () { st.email = this.value.trim(); save(); $("emailNext").disabled = !validEmail(st.email); $("emailErr").hidden = true; };
  $("email").onkeydown = function (e) { if (e.key === "Enter") $("emailNext").click(); };
  $("emailNext").onclick = async function () {
    if (!validEmail(st.email)) { $("emailErr").hidden = false; return; }
    if (st.lead !== st.email) {
      st.lead = st.email; save();
      var em = await T.sha256(st.email.toLowerCase());
      T.track("generate_lead", { currency: "USD", value: PRICES[st.size], faces: st.size }, { emHash: em });
      sendLead({ email: st.email, juego: "whos-who", recorrido: st.id, paso: "mail" });
    }
    show(st.sample ? "preview" : "loading");
  };

  // ---------- 7b armando la muestra ----------
  var TIPS = ["Tip: ask about glasses first.", "Tip: the youngest asks first.", "Tip: best of three wins."], run = 0;
  function runLoading() {
    var me = ++run, k = 0, list = picked();
    $("loadingOn").hidden = false; $("loadingErr").hidden = true;
    var stop = Studio.progress($("loadFill"));
    var tips = setInterval(function () { $("loadingTip").textContent = TIPS[++k % TIPS.length]; }, 2500);
    Studio.makeSample({
      game: "whos-who", funnelId: st.id, email: st.email, family: st.family, consent: !!st.consent,
      items: list.map(function (f) { return { id: f.id, name: f.name || "", text: "", image: function () { return Crops.get(f.id); } }; }),
    }).then(function (r) {
      if (me !== run) return;
      st.sample = { ids: list.map(function (f) { return f.id; }), draft: !!r.draft, src: {} };
      r.items.forEach(function (i) { if (i.src) st.sample.src[i.id] = i.src; });
      save();
      if (current === "loading") { history.replaceState({ s: "preview" }, "", "#preview"); show("preview", false); }
    }).catch(function (e) {
      console.warn("la muestra falló", e && e.message);
      if (me === run) { $("loadingOn").hidden = true; $("loadingErr").hidden = false; }
    }).finally(function () { stop(); clearInterval(tips); });
  }
  $("loadRetry").onclick = runLoading;

  // ---------- 8 muestra ----------
  function renderPreview() {
    var open = picked(), rest = chosen().filter(function (f) { return !inSample(f); });
    $("previewTitle").textContent = "Meet " + open.length + " of your characters";
    $("previewSub").textContent = "Your game has " + st.size + ".";
    $("previewNote").hidden = !st.sample.draft;
    $("previewNote").textContent = open.some(function (f) { return f.demo; }) ? "Draft. This is a sample family." : "Draft. Characters are not ready yet, so you see your photos.";
    $("sampleCards").innerHTML = Muestra.html("whos-who", { open: open.map(function (f) { return { img: st.sample.src[f.id] || f.src, label: f.name || "No name yet" }; }) });
    $("restTitle").textContent = "The other " + rest.length + " are a surprise in the box";
    $("coveredCards").innerHTML = Studio.coveredHtml(rest.map(function (f) { return f.name || ""; }));
    T.track("preview_generated", { faces_total: open.length, faces: st.size });
    if (!st.seen) { st.seen = true; save(); sendLead({ email: st.email, juego: "whos-who", recorrido: st.id, paso: "muestra" }); }
  }
  $("previewNext").onclick = function () { show("box"); };

  // ---------- 9 foto de la caja ----------
  function renderBox() {
    Caja.paint($("s-box"), { game: "whos-who", name: ITEM_NAME, st: function () { return st; }, save: save, next: function () { show("review"); }, demo: DEMO, sample: "img/portada-puzzle-750.jpg" });
  }

  // ---------- 10 control de nombres ----------
  function checkReview() {
    var m = unnamed() + (st.family.trim() ? 0 : 1);
    $("reviewNext").disabled = m > 0;
    $("reviewNext").textContent = m ? m + (m === 1 ? " name is missing" : " names are missing") : st.line ? "Save changes" : "Add to cart";
  }
  var boxLabel = null;
  function renderReview() {
    $("boxShow").innerHTML = "";
    boxLabel = Caja.review($("boxShow"), { game: "whos-who", name: ITEM_NAME, st: function () { return st; }, change: function () { show("box"); } });
    $("boxName").value = st.family; nameRows($("reviewList"), 0, checkReview); checkReview();
  }
  $("boxName").oninput = function () { st.family = this.value; save(); if (boxLabel) boxLabel(this.value); checkReview(); };
  $("reviewFaces").onclick = function () { show("faces"); };
  $("reviewSize").onclick = function () { show("count"); };

  // ---------- lo que recibe el taller ----------
  // Las fotos van numeradas: la que dice archivo 3 es la tercera de files. Un invitado es un personaje nuestro y no se sube.
  function make() {
    var files = [], list = chosen();
    var fotos = list.map(function (f) {
      var name = f.name.trim();
      if (f.guest) return { invitado: f.src.replace(/^.*invitado-|\.jpg$/g, ""), nombre: name };
      files.push(f.id); return { archivo: files.length, nombre: name };
    });
    return { content: { fotos: fotos, caja: Caja.order(st, files), muestra: picked().map(function (f) { return f.name.trim(); }) }, files: files, consent: !!st.consent, demo: list.concat(st.box).some(function (f) { return f.demo; }) };
  }

  // ---------- al carrito ----------
  $("reviewNext").onclick = function () {
    var btn = this, isNew = !st.line;
    btn.disabled = true; btn.textContent = "Adding…"; $("addErr").hidden = true;
    if (isNew) st.line = st.id;
    st.family = st.family.trim(); save();
    Cart.add({ id: st.line, sku: sku(), family: st.family, email: st.email, key: KEY, state: st, make: make(), order: st.order }).then(function (r) {
      if (r === "ok") {
        if (isNew) T.track("add_to_cart", { currency: "USD", value: PRICES[st.size], items: [item(1)] });
        sendLead({ email: st.email, juego: "whos-who", recorrido: st.id, paso: "carrito" });
        location.href = Cart.url(); return;
      }
      if (isNew) { st.line = ""; save(); }
      btn.disabled = false; btn.textContent = "Try again";
      $("addErr").textContent = r === "full" ? "Your cart is full. The limit is " + Cart.MAX + " games per order." : "This browser can't save your cart. Turn off private mode and try again.";
      $("addErr").hidden = false;
    });
  };

  // ---------- arranque ----------
  var start = location.hash.replace("#", "");
  if (start === "loading") start = "preview";
  if (SCREENS.indexOf(start) > 0) show(start, false);
  else { history.replaceState({ s: "landing" }, "", location.pathname + location.search); show("landing", false); }
  Cart.resume("whos-who", KEY);
})();
