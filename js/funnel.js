// Funnel paso a paso del juego familiar (Quién es quién). Mobile first.
// Pasos: 1 nombre, 2 foto, 3 caras, 4 cantidad, 5 nombres, 6 mail, 7 vista previa, 8 pago.
// El precio que se cobra lo decide el servidor (src/catalog.js); estos números son solo para mostrar.
(function () {
  var PRICES = { 12: 69, 16: 79, 24: 99 };
  var EXTRA = { 12: 41, 16: 47, 24: 59 };
  var SIZES = [12, 16, 24];
  var TOTAL_STEPS = 8;
  var ITEM_NAME = "Family Who's Who";
  var PROTO = !!(window.TRACK_CONFIG && window.TRACK_CONFIG.prototype); // prototipo: pago apagado, familia de muestra visible
  var DEMO = PROTO || /[?&]demo=1/.test(location.search);
  var SHIP = ((window.Track && Track.config.shippingCents) || 0) / 100;
  var T = window.Track || { track: function () {}, cookie: function () { return ""; }, sha256: async function () { return ""; } };

  var st = load() || { id: uid(), family: "", faces: [], size: 12, copies: 1, email: "", names: false };
  var lastPhoto = null, manualBoxes = [], uploading = false;

  function uid() { return (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)); }
  function save() { try { sessionStorage.setItem("jf_state", JSON.stringify(st)); } catch (e) {} }
  function load() { try { return JSON.parse(sessionStorage.getItem("jf_state")); } catch (e) { return null; } }
  function $(id) { return document.getElementById(id); }
  function money(n) { return "$" + (Math.round(n * 100) / 100).toString(); }
  function sku() { return "juego-" + st.size; }
  function item(qty) { return { item_id: sku(), item_name: ITEM_NAME + ", " + st.size + " faces", item_variant: st.size + " faces", price: PRICES[st.size], quantity: qty || 1 }; }
  function orderValue() { return PRICES[st.size] + (st.copies === 2 ? EXTRA[st.size] : 0); }
  function itemsForOrder() {
    var a = [item(1)];
    if (st.copies === 2) a.push({ item_id: sku() + "-copy", item_name: "Second copy", price: EXTRA[st.size], quantity: 1 });
    return a;
  }
  function active() { return st.faces.filter(function (f) { return !f.off; }); }
  function realCount() { return active().filter(function (f) { return !f.guest; }).length; }
  function guestCount() { return active().filter(function (f) { return f.guest; }).length; }
  function maxGuests(size) { return Math.floor(size / 3); }
  function chosen() {
    // Las mejores N: primero reales nítidas, después chicas, después invitados.
    var a = active().slice().sort(function (x, y) { return (x.guest - y.guest) || (x.small - y.small); });
    return a.slice(0, st.size);
  }

  // ---------- navegación ----------
  var SCREENS = ["landing", "name", "photo", "faces", "count", "names", "email", "loading", "preview", "checkout"];
  var current = null;

  function show(name, push) {
    if (!guard(name)) return;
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

  function guard(name) {
    var need = { photo: st.family, faces: st.faces.length || lastPhoto || uploading, count: st.faces.length, names: st.faces.length, email: st.faces.length, loading: st.email, preview: st.email, checkout: st.email };
    if (name in need && !need[name]) { show(st.family ? "photo" : "name", true); return false; }
    return true;
  }

  window.addEventListener("popstate", function () {
    var h = location.hash.replace("#", "") || "landing";
    if (h === "loading") h = "email";
    show(SCREENS.indexOf(h) >= 0 ? h : "landing", false);
  });
  $("back").onclick = function () { history.back(); };

  // ---------- render por pantalla ----------
  var RENDER = {
    landing: function () {},
    name: function () { $("familyName").value = st.family; $("nameNext").disabled = !st.family.trim(); setTimeout(function () { $("familyName").focus(); }, 50); },
    photo: function () {},
    faces: renderFaces,
    count: renderCount,
    names: renderNames,
    email: function () { $("email").value = st.email; $("emailNext").disabled = !validEmail(st.email); },
    loading: runLoading,
    preview: renderPreview,
    checkout: renderCheckout,
  };

  // ---------- landing ----------
  function startFunnel() { T.track("start_funnel", {}); show("name"); }
  (function landing() {
    $("exGood").innerHTML = Avatars.groupSVG(2, 4);
    $("exBad").innerHTML = Avatars.groupSVG(6, 10, true);
    if (DEMO) $("useDemo").hidden = false;
    Landing.init({ game: "whos-who", onStart: startFunnel });
    T.track("view_item", { currency: "USD", value: PRICES[12], items: [{ item_id: "juego-12", item_name: ITEM_NAME + ", 12 faces", item_variant: "12 faces", price: PRICES[12], quantity: 1 }] });
  })();

  // ---------- 1 nombre ----------
  $("familyName").oninput = function () { st.family = this.value; save(); $("nameNext").disabled = !this.value.trim(); };
  $("familyName").onkeydown = function (e) { if (e.key === "Enter" && this.value.trim()) show("photo"); };
  $("nameNext").onclick = function () { st.family = $("familyName").value.trim(); save(); show("photo"); };

  // ---------- 2 foto ----------
  $("pickGal").onclick = function () { $("fileGal").click(); };
  $("pickCam").onclick = function () { $("fileCam").click(); };
  $("addPhoto").onclick = $("addPhoto2").onclick = function () { $("fileGal").click(); };
  $("fileGal").onchange = $("fileCam").onchange = function () { handleFiles(this.files); this.value = ""; };
  $("useDemo").onclick = function () {
    st.faces = Avatars.demoFaces(10).map(function (f) { return { src: f.src, small: f.small, guest: false, off: false, name: "", demoName: f.name, demo: true }; });
    save();
    T.track("photo_upload", { photos: 1, method: "demo" });
    T.track("faces_detected", { faces_found: st.faces.length, method: "demo" });
    show("faces");
  };

  async function handleFiles(files) {
    if (!files || !files.length) return;
    uploading = true;
    if (current !== "faces") show("faces");
    $("detecting").hidden = false; $("facesFound").hidden = true; $("manual").hidden = true;
    var found = 0, method = "manual";
    for (var i = 0; i < files.length; i++) {
      var img;
      try { img = await Faces.loadImage(files[i]); } catch (e) { continue; }
      lastPhoto = img;
      var r = await Faces.detect(img);
      method = r.method;
      if (r.faces && r.faces.length) {
        r.faces.forEach(function (f) { st.faces.push({ src: f.src, small: f.small, guest: false, off: false, name: "" }); });
        found += r.faces.length;
      }
    }
    uploading = false;
    save();
    T.track("photo_upload", { photos: files.length, method: method });
    T.track("faces_detected", { faces_found: found, method: method });
    $("detecting").hidden = true;
    if (!found) startManual(); else renderFaces();
  }

  // ---------- 3 caras ----------
  function renderFaces() {
    if (!$("manual").hidden) return;
    $("facesFound").hidden = false;
    var n = realCount();
    $("facesTitle").textContent = n === 1 ? "We found 1 face" : "We found " + n + " faces";
    $("facesGrid").innerHTML = "";
    st.faces.forEach(function (f, i) {
      var d = document.createElement("div");
      d.className = "face" + (f.off ? " off" : "");
      d.innerHTML = '<img alt="" src="' + f.src + '">' + (f.small ? '<span class="warn" title="Small or blurry">&#9888;</span>' : "") + (f.guest ? '<span class="guest">Guest</span>' : "");
      d.onclick = function () { f.off = !f.off; save(); renderFaces(); };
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
  }
  $("manualSize").oninput = function () { if (manualBoxes.length) { manualBoxes[manualBoxes.length - 1].size = +this.value / 100; drawManual(); } };
  $("manualUndo").onclick = function () { manualBoxes.pop(); drawManual(); };

  $("facesNext").onclick = function () {
    if (!$("manual").hidden && manualBoxes.length) {
      var W = lastPhoto.naturalWidth, H = lastPhoto.naturalHeight;
      manualBoxes.forEach(function (b) {
        var side = b.size * W;
        var c = Faces.crop(lastPhoto, { x: b.px * W - side / 2, y: b.py * H - side / 2, w: side, h: side }, 1.0);
        st.faces.push({ src: c.src, small: c.small, guest: false, off: false, name: "" });
      });
      manualBoxes = []; $("manual").hidden = true; save();
    }
    st.size = SIZES.filter(function (s) { return s >= active().length; })[0] || 24;
    save();
    show("count");
  };

  // ---------- 4 cantidad ----------
  function sizeList(el, onPick) {
    el.innerHTML = "";
    SIZES.forEach(function (s) {
      var d = document.createElement("div");
      d.className = "size" + (st.size === s ? " on" : "");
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
    if (total >= st.size) txt = total > st.size ? "We'll use your " + st.size + " clearest faces. Pick a bigger size to include everyone." : st.size + " of " + st.size + ". Ready.";
    else if (real < minReal) txt = have + " of " + st.size + ". Add another photo: you need at least " + minReal + " real faces for " + st.size + ".";
    else txt = have + " of " + st.size + ". Add another photo or fill " + (st.size - total) + " spots with guest characters.";
    $("meterTxt").textContent = txt;
    $("countNext").disabled = total < st.size;
    var canGuest = Math.min(st.size - total, maxGuests(st.size) - guestCount());
    $("addGuests").hidden = !(total < st.size && canGuest > 0 && real >= minReal);
  }
  $("addGuests").onclick = function () {
    var n = Math.min(st.size - active().length, maxGuests(st.size) - guestCount());
    for (var i = 0; i < n; i++) st.faces.push({ src: Avatars.avatarUrl(900 + st.faces.length * 3), small: false, guest: true, off: false, name: "Guest" });
    save(); renderCount();
  };
  $("countNext").onclick = function () { show("names"); };

  // ---------- 5 nombres ----------
  var SUGGEST = ["Grandma", "Grandpa", "Mom", "Dad", "Aunt", "Uncle"];
  function renderNames() {
    var list = $("namesList"); list.innerHTML = "";
    chosen().forEach(function (f, i) {
      var row = document.createElement("div"); row.className = "nrow";
      row.innerHTML = '<img alt="" src="' + f.src + '"><input type="text" maxlength="18" placeholder="Name ' + (i + 1) + '" aria-label="Name for face ' + (i + 1) + '">';
      var inp = row.querySelector("input"); inp.value = f.name || "";
      if (f.demo && !f.name && f.demoName) { f.name = f.demoName; inp.value = f.name; }
      inp.oninput = function () { f.name = this.value; save(); };
      list.appendChild(row);
      if (i < 2 && !f.guest && !f.name) {
        var chips = document.createElement("div"); chips.className = "chips";
        SUGGEST.forEach(function (s) {
          var c = document.createElement("button"); c.type = "button"; c.className = "chip"; c.textContent = s;
          c.onclick = function () { inp.value = s; f.name = s; save(); };
          chips.appendChild(c);
        });
        list.appendChild(chips);
      }
    });
  }
  $("namesNext").onclick = function () { st.names = true; save(); show("email"); };
  $("namesSkip").onclick = function () { show("email"); };

  // ---------- 6 mail ----------
  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || "").trim()); }
  $("email").oninput = function () { st.email = this.value.trim(); save(); $("emailNext").disabled = !validEmail(st.email); $("emailErr").hidden = true; };
  $("emailNext").onclick = async function () {
    if (!validEmail(st.email)) { $("emailErr").hidden = false; return; }
    var em = await T.sha256(st.email.toLowerCase());
    T.track("generate_lead", { currency: "USD", value: PRICES[st.size], faces: st.size }, { emHash: em });
    try {
      sendLead({ email: st.email, family: st.family, game: "whos-who", faces: st.size, funnel_id: st.id });
    } catch (e) {}
    show("loading");
  };

  // ---------- 6b generando ----------
  // Hoy simula la espera. Cuando el modelo de avatares esté conectado, acá se suben los recortes y se espera el resultado.
  var TIPS = ["Tip: ask about glasses first.", "Tip: the youngest asks first.", "Tip: best of three wins."];
  function runLoading() {
    var t0 = Date.now(), dur = DEMO ? 1800 : 3500, k = 0;
    var iv = setInterval(function () {
      var p = Math.min(1, (Date.now() - t0) / dur);
      $("loadFill").style.width = p * 100 + "%";
      if (Math.floor(p * 3) > k && k < 2) { k++; $("loadingTip").textContent = TIPS[k]; }
      if (p >= 1) { clearInterval(iv); if (current === "loading") { history.replaceState({ s: "preview" }, "", "#preview"); show("preview", false); } }
    }, 100);
  }

  // ---------- 7 vista previa ----------
  function renderPreview() {
    var faces = chosen();
    $("previewTitle").textContent = (st.family || "Your family") + ": " + faces.length + " characters";
    $("previewNote").hidden = faces.every(function (f) { return f.demo || f.guest; });
    $("boxMock").innerHTML = '<div class="bs">Who\'s Who</div><div class="bt">' + escapeHtml(st.family || "Your family") + "</div>";
    $("cards").innerHTML = faces.map(function (f, i) {
      return '<div class="card"><img alt="" src="' + f.src + '"><div class="cn">' + escapeHtml(f.name || "Name " + (i + 1)) + "</div></div>";
    }).join("");
    T.track("preview_generated", { faces_total: faces.length, faces: st.size });
  }
  $("previewNext").onclick = function () {
    T.track("add_to_cart", { currency: "USD", value: PRICES[st.size], items: [item(1)] });
    show("checkout");
  };

  // ---------- 8 pago ----------
  function renderCheckout() {
    sizeList($("sizes2"), renderCheckout);
    $("secondCopy").checked = st.copies === 2;
    $("copyPrice").textContent = money(EXTRA[st.size]);
    $("sumName").textContent = "Who's Who, " + st.size + " faces";
    $("sumBase").textContent = money(PRICES[st.size]);
    $("sumCopyRow").hidden = st.copies !== 2;
    $("sumCopy").textContent = money(EXTRA[st.size]);
    $("sumShip").textContent = SHIP ? money(SHIP) : "Free";
    $("sumTotal").textContent = money(orderValue() + SHIP);
    $("fSku").value = sku(); $("fCopies").value = st.copies; $("fFamily").value = st.family; $("fFunnel").value = st.id;
    $("fFbp").value = T.cookie("_fbp"); $("fFbc").value = T.cookie("_fbc");
    $("payBtn").disabled = !$("consent").checked;
  }
  $("secondCopy").onchange = function () { st.copies = this.checked ? 2 : 1; save(); renderCheckout(); };
  $("consent").onchange = function () { $("payBtn").disabled = !this.checked; };
  $("payForm").onsubmit = function (e) {
    e.preventDefault();
    var form = this;
    if (PROTO) { T.track("begin_checkout", { currency: "USD", value: orderValue(), items: itemsForOrder() }); $("protoMsg").hidden = false; return; }
    T.track("begin_checkout", { currency: "USD", value: orderValue(), items: itemsForOrder() });
    // Sitio estático (GitHub Pages): link de pago de Stripe. Con servidor: formulario a /checkout.
    if (window.Pay && Pay.enabled) {
      if (!Pay.linkFor(sku(), st.copies)) { $("protoMsg").textContent = "Checkout is not open yet."; $("protoMsg").hidden = false; return; }
      $("payBtn").disabled = true; $("payBtn").textContent = "Opening secure checkout…";
      setTimeout(function () { Pay.go({ sku: sku(), copies: st.copies, value: orderValue(), items: itemsForOrder(), email: st.email, funnelId: st.id }); }, 300);
      return;
    }
    $("payBtn").disabled = true; $("payBtn").textContent = "Opening secure checkout…";
    setTimeout(function () { form.submit(); }, 300);
  };

  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  // ---------- arranque ----------
  var start = location.hash.replace("#", "");
  if (start === "loading") start = "preview";
  if (SCREENS.indexOf(start) > 0) show(start, false);
  else { history.replaceState({ s: "landing" }, "", location.pathname + location.search); show("landing", false); }
})();
