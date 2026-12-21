// Paso a paso de Línea de tiempo, Trivia y Tablero. Cada juego define sus pasos en FLOWS.
// La muestra son 4 cartas o casilleros que elige el cliente; el resto va tapado, antes y después de pagar.
// El juego sale de <body data-game="...">. Las fotos quedan en el teléfono (miniaturas en sessionStorage).
// El precio que se cobra lo decide el servidor (src/catalog.js); los de acá son solo para mostrar.
(function () {
  var GAME = document.body.getAttribute("data-game");
  var G = window.GAMES.byId(GAME);
  var CFG = window.TRACK_CONFIG || {};
  var PROTO = !!CFG.prototype;
  var DEMO = PROTO || /[?&]demo=1/.test(location.search);
  var SHIP = (CFG.shippingCents || 0) / 100;
  var T = window.Track || { track: function () {}, cookie: function () { return ""; }, sha256: async function () { return ""; } };
  var EXTRA = { "timeline-54": 41, "trivia-100": 35, "board-1": 65 };
  var KEY = "flow2_" + GAME;
  var N = Studio.SAMPLE;
  var UNIT = { timeline: "cards", trivia: "cards", board: "squares" }[GAME], TOTAL = { timeline: 54, trivia: 100, board: 24 }[GAME];

  var DECADES = ["1940s", "1950s", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s", "2020s"];
  var QUESTIONS = ["Who is always late?", "Who tells the worst jokes?", "Who is the best cook?", "Who cries at movies?", "Who is the best driver?", "Who sleeps the most?", "Who was the naughtiest kid?", "Who sings in the shower?", "Who always loses their keys?", "Who is the most competitive?", "Who gives the best hugs?", "Who takes the longest showers?", "Who would survive a zombie apocalypse?", "Who is always on their phone?", "Who is the pickiest eater?", "Who laughs the loudest?", "Who remembers every birthday?", "Who falls asleep on the couch first?", "Who has the most shoes?", "Who tells the best stories?", "Who picks the music?", "Who always wins at cards?", "Who would win a dance-off?", "Who is the bravest?", "Who knows the most random facts?", "Who is the messiest?", "Who plans the trips?", "Who calls grandma the most?", "Who starts the arguments?", "Who is the funniest?"];
  var PLACES = ["Grandma's house", "Our first home", "Favorite vacation spot", "Where Mom and Dad met", "Favorite restaurant", "The kids' school", "The park", "Where the holidays happen", "The beach or the lake", "Best road trip", "Favorite store", "The backyard"];

  var FLOWS = {
    timeline: [
      { id: "name", type: "family" },
      { id: "photos", type: "photos", min: 15, ideal: 20, max: 30, title: "Add 15 to 20 family photos", sub: "Old and new. We ask the year next." },
      { id: "years", type: "years" },
      { id: "pick", type: "pick" },
      { id: "email", type: "email" },
      { id: "loading", type: "loading" },
      { id: "preview", type: "preview" },
      { id: "review", type: "review" },
      { id: "checkout", type: "checkout" },
    ],
    trivia: [
      { id: "name", type: "family" },
      { id: "people", type: "people" },
      { id: "q1", type: "questions", from: 0 },
      { id: "q2", type: "questions", from: 5 },
      { id: "q3", type: "questions", from: 10 },
      { id: "pick", type: "pick" },
      { id: "email", type: "email" },
      { id: "loading", type: "loading" },
      { id: "preview", type: "preview" },
      { id: "review", type: "review" },
      { id: "checkout", type: "checkout" },
    ],
    board: [
      { id: "name", type: "family" },
      { id: "places", type: "places" },
      { id: "memories", type: "memories" },
      { id: "photos", type: "photos", min: 0, ideal: 10, max: 10, title: "Add up to 10 photos", sub: "Optional. They go on the memory cards." },
      { id: "pick", type: "pick" },
      { id: "email", type: "email" },
      { id: "loading", type: "loading" },
      { id: "preview", type: "preview" },
      { id: "review", type: "review" },
      { id: "checkout", type: "checkout" },
    ],
  };
  var STEPS = FLOWS[GAME];
  var COUNTED = STEPS.filter(function (s) { return s.type !== "loading"; });

  var st = load() || { id: uid(), family: "", photos: [], people: [], answers: {}, places: {}, memories: ["", "", ""], picked: [], sample: null, consent: false, email: "", copies: 1 };
  function uid() { return crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2); }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { console.warn("no se pudo guardar el avance", e.name); } }
  function load() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; } }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "$" + (Math.round(n * 100) / 100); }
  function item(q) { return { item_id: G.sku, item_name: G.name, price: G.from, quantity: q || 1 }; }
  function orderValue() { return G.from + (st.copies === 2 ? EXTRA[G.sku] : 0); }
  function items() { var a = [item(1)]; if (st.copies === 2) a.push({ item_id: G.sku + "-copy", item_name: "Second copy", price: EXTRA[G.sku], quantity: 1 }); return a; }

  var flow = $("flow"), current = null;

  // ---------- navegación ----------
  function stepIndex(id) { for (var i = 0; i < STEPS.length; i++) if (STEPS[i].id === id) return i; return -1; }
  function next() { var i = stepIndex(current); if (i >= 0 && i < STEPS.length - 1) go(STEPS[i + 1].id); }
  function go(id, push, silent) {
    var i = stepIndex(id);
    if (i < 0) return landing(push);
    if (!ready(i)) return go(firstMissing(), push);
    $("s-landing").hidden = true;
    flow.hidden = false;
    $("topbar").hidden = false;
    var s = STEPS[i], n = COUNTED.indexOf(s) + 1 || COUNTED.indexOf(STEPS[i + 1]) + 1;
    $("progFill").style.width = (n / COUNTED.length * 100) + "%";
    $("stepNo").textContent = n + "/" + COUNTED.length;
    if (push !== false && location.hash !== "#" + id) history.pushState({ s: id }, "", "#" + id);
    current = id;
    window.scrollTo(0, 0);
    flow.innerHTML = "";
    VIEWS[s.type](s);
    if (!silent) T.track("step_view", { step_number: n, step_name: s.id });
  }
  function landing(push) {
    current = null;
    $("s-landing").hidden = false; flow.hidden = true; $("topbar").hidden = true;
    if (push !== false) history.pushState({ s: "" }, "", location.pathname + location.search);
  }
  // Un paso se abre solo si los anteriores tienen lo mínimo.
  function ok(s) {
    if (s.type === "family") return !!st.family.trim();
    if (s.type === "photos") return st.photos.length >= s.min;
    if (s.type === "people") return named().length >= 4;
    if (s.type === "places") return filledPlaces() >= 8;
    if (s.type === "years") return st.photos.every(function (p) { return p.decade; });
    if (s.type === "pick") return !!st.sample || picked().length === N;
    if (s.type === "email") return validEmail(st.email);
    if (s.type === "loading") return !!st.sample;
    if (s.type === "review") return !missing();
    return true;
  }
  function ready(i) { for (var k = 0; k < i; k++) if (!ok(STEPS[k])) return false; return true; }
  function firstMissing() { for (var k = 0; k < STEPS.length; k++) if (!ok(STEPS[k])) return STEPS[k].id; return STEPS[0].id; }
  window.addEventListener("popstate", function () {
    var h = location.hash.replace("#", "");
    if (h === "loading") h = "email";
    if (!h) landing(false); else go(h, false);
  });
  $("back").onclick = function () { history.back(); };

  // ---------- piezas de pantalla ----------
  function screen(title, sub) {
    var s = document.createElement("section"); s.className = "screen";
    s.innerHTML = '<h2 class="q">' + esc(title) + "</h2>" + (sub ? '<p class="sub">' + esc(sub) + "</p>" : "");
    flow.appendChild(s); return s;
  }
  function footer(sec, buttons) {
    var sp = document.createElement("div"); sp.className = "spacer"; sec.appendChild(sp);
    var bar = document.createElement("div"); bar.className = "sticky" + (buttons.length > 1 ? " col" : "");
    buttons.forEach(function (b) {
      var el = document.createElement("button"); el.type = "button"; el.className = "btn" + (b.cls ? " " + b.cls : ""); el.textContent = b.label; el.id = b.id || "";
      el.onclick = b.onclick; bar.appendChild(el); b.el = el;
    });
    sec.appendChild(bar);
    return buttons;
  }

  var VIEWS = {};

  VIEWS.family = function () {
    var s = screen("What's your family called?", "It goes on the box.");
    s.insertAdjacentHTML("beforeend", '<input class="field" id="familyName" type="text" maxlength="40" autocomplete="family-name" placeholder="The Fergusons" aria-label="Family name">');
    var inp = $("familyName"); inp.value = st.family;
    var b = footer(s, [{ label: "Continue", id: "stepNext", onclick: function () { st.family = inp.value.trim(); save(); next(); } }])[0];
    b.el.disabled = !st.family.trim();
    inp.oninput = function () { st.family = inp.value; save(); b.el.disabled = !inp.value.trim(); };
    inp.onkeydown = function (e) { if (e.key === "Enter" && inp.value.trim()) b.el.click(); };
    setTimeout(function () { inp.focus(); }, 50);
  };

  // Miniatura de 360 px para la vista previa. La foto original no sale del teléfono.
  function thumb(file) {
    return new Promise(function (res) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var sc = Math.min(1, 360 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        res(c.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = function () { res(null); };
      img.src = url;
    });
  }
  function demoPhotos(k) {
    var dec = ["1970s", "1980s", "1980s", "1990s", "1990s", "2000s", "2000s", "2010s", "2010s", "2020s"];
    var out = [];
    for (var i = 0; i < k; i++) {
      var d = dec[i % dec.length];
      out.push({ id: uid(), src: Avatars.dataUrl(Avatars.groupSVG(i, 3 + (i % 4))), decade: d, year: "", note: "", demo: true });
    }
    return out;
  }

  VIEWS.photos = function (cfg) {
    var s = screen(cfg.title, cfg.sub);
    s.insertAdjacentHTML("beforeend", '<label class="consent"><input type="checkbox" id="consent"> <span>I am 18 or older. Everyone in my photos said yes. For anyone under 18, a parent said yes.</span></label><p class="err" id="photoErr" role="alert" hidden></p><p class="meter-txt" id="pcount"></p><div class="pgrid" id="pgrid"></div><p class="privacy">Your photos stay on your phone while you make your game.</p><input type="file" id="pfiles" accept="image/*" multiple hidden>');
    var btns = [{ label: "Continue", id: "stepNext", onclick: function () { T.track("photo_upload", { photos: st.photos.length, method: st.photos.some(function (p) { return p.demo; }) ? "demo" : "upload" }); next(); } },
      { label: "Add photos", id: "addPhotos", cls: "alt", onclick: function () { $("pfiles").click(); } }];
    if (DEMO) btns.push({ label: "Try with sample photos", id: "useDemo", cls: "ghost", onclick: function () { st.photos = demoPhotos(Math.max(cfg.min, 6)); save(); draw(); } });
    var b = footer(s, btns);
    $("pfiles").onchange = async function () {
      var files = [].slice.call(this.files).slice(0, cfg.max - st.photos.length), bad = 0;
      b[1].el.disabled = true; b[1].el.textContent = "Adding photos…";
      for (var i = 0; i < files.length; i++) {
        var t = await thumb(files[i]);
        if (!t) { bad++; continue; }
        var y = new Date(files[i].lastModified || Date.now()).getFullYear();
        st.photos.push({ id: uid(), src: t, decade: "", year: "", hint: y, note: "" });
      }
      this.value = ""; save();
      if (!$("pgrid")) return;
      b[1].el.textContent = "Add photos";
      $("photoErr").textContent = bad === 1 ? "We can't open 1 file. Try a JPG or PNG photo." : "We can't open " + bad + " files. Try JPG or PNG photos.";
      $("photoErr").hidden = !bad;
      draw();
    };
    $("consent").checked = !!st.consent;
    $("consent").onchange = function () { st.consent = this.checked; save(); draw(); };
    function draw() {
      $("pgrid").innerHTML = st.photos.map(function (p, i) { return '<div class="pthumb"><img alt="" src="' + p.src + '"><button type="button" aria-label="Remove photo" data-i="' + i + '">&times;</button></div>'; }).join("");
      [].slice.call($("pgrid").querySelectorAll("button")).forEach(function (x) { x.onclick = function () { st.photos.splice(+x.getAttribute("data-i"), 1); save(); draw(); }; });
      var k = st.photos.length;
      $("pcount").textContent = cfg.min ? k + " of " + cfg.min + " minimum" + (k >= cfg.min && k < cfg.ideal ? ". " + cfg.ideal + " is ideal." : ".") : k + " of " + cfg.max;
      var real = st.photos.some(function (p) { return !p.demo; });
      b[0].el.disabled = k < cfg.min || (real && !st.consent);
      b[1].el.disabled = !st.consent || k >= cfg.max;
      b[0].el.textContent = cfg.min === 0 && k === 0 ? "Skip" : "Continue";
    }
    draw();
  };

  function yearRows(s, check) {
    var list = document.createElement("div"); list.className = "yrows"; s.appendChild(list);
    st.photos.forEach(function (p, i) {
      if (!p.decade && p.hint && p.hint >= 2008) p.decade = Math.floor(p.hint / 10) * 10 + "s";
      var row = document.createElement("div"); row.className = "yrow";
      row.innerHTML = '<img alt="" src="' + p.src + '"><div><select aria-label="Decade of photo ' + (i + 1) + '"><option value="">Decade</option>' + DECADES.map(function (d) { return "<option" + (p.decade === d ? " selected" : "") + ">" + d + "</option>"; }).join("") + '</select><input type="number" inputmode="numeric" min="1900" max="2030" placeholder="Year" aria-label="Year of photo ' + (i + 1) + ', optional"></div>';
      var sel = row.querySelector("select"), yr = row.querySelector("input");
      yr.value = p.year || "";
      sel.onchange = function () { p.decade = sel.value; if (p.year && p.year.slice(0, 3) !== sel.value.slice(0, 3)) { p.year = ""; yr.value = ""; } save(); check(); };
      yr.oninput = function () { p.year = /^(19|20)\d\d$/.test(yr.value) ? yr.value : ""; if (p.year) { p.decade = p.year.slice(0, 3) + "0s"; sel.value = p.decade; } save(); check(); };
      list.appendChild(row);
    });
    save();
  }
  VIEWS.years = function () {
    var s = screen("When was each photo?", "Pick the decade. Add the year if you know it."), b;
    function check() { if (!b) return; var miss = st.photos.filter(function (p) { return !p.decade; }).length; b[0].el.disabled = miss > 0; b[0].el.textContent = miss ? miss + " left" : "Continue"; }
    yearRows(s, check);
    b = footer(s, [{ label: "Continue", id: "stepNext", onclick: next }]);
    check();
  };

  function named() { return st.people.filter(function (p) { return p.name && p.name.trim(); }); }
  VIEWS.people = function () {
    var s = screen("Who's in the family?", "4 to 10 people. Names go on the cards.");
    var list = document.createElement("div"); list.className = "names"; s.appendChild(list);
    if (!st.people.length) for (var i = 0; i < 4; i++) st.people.push({ id: uid(), name: "", av: i });
    var b;
    function draw() {
      list.innerHTML = "";
      st.people.forEach(function (p, i) {
        var row = document.createElement("div"); row.className = "nrow";
        row.innerHTML = '<img alt="" src="' + Avatars.FAMILY[p.av % Avatars.FAMILY.length].src + '"><input type="text" maxlength="18" placeholder="Name ' + (i + 1) + '" aria-label="Name ' + (i + 1) + '">' + (st.people.length > 4 ? '<button type="button" class="x" aria-label="Remove">&times;</button>' : "");
        var inp = row.querySelector("input"); inp.value = p.name;
        inp.oninput = function () { p.name = inp.value; save(); check(); };
        var x = row.querySelector(".x"); if (x) x.onclick = function () { st.people.splice(i, 1); save(); draw(); };
        list.appendChild(row);
      });
      check();
    }
    b = footer(s, [{ label: "Continue", id: "stepNext", onclick: next }, { label: "Add a person", id: "addPerson", cls: "alt", onclick: function () { if (st.people.length < 10) { st.people.push({ id: uid(), name: "", av: st.people.length }); save(); draw(); } } }]);
    if (DEMO) { var d = document.createElement("button"); d.type = "button"; d.className = "btn ghost"; d.id = "useDemo"; d.textContent = "Try with a sample family"; d.onclick = function () { st.people = Avatars.FAMILY.slice(0, 6).map(function (f, i) { return { id: uid(), name: f.name, av: i }; }); save(); draw(); }; b[0].el.parentNode.appendChild(d); }
    function check() { var k = named().length; b[0].el.disabled = k < 4; b[0].el.textContent = k < 4 ? (4 - k) + " more to go" : "Continue"; b[1].el.hidden = st.people.length >= 10; }
    draw();
  };

  VIEWS.questions = function (cfg) {
    var qs = QUESTIONS.slice(cfg.from, cfg.from + 5), people = named();
    var page = cfg.from / 5 + 1;
    var s = screen("Who is it?", "Tap a name. You can skip any. Part " + page + " of 3.");
    qs.forEach(function (q, k) {
      var qi = cfg.from + k, box = document.createElement("div"); box.className = "qbox";
      box.innerHTML = "<b>" + esc(q) + '</b><div class="chips">' + people.map(function (p) { return '<button type="button" class="chip' + (st.answers[qi] === p.id ? " on" : "") + '">' + esc(p.name) + "</button>"; }).join("") + "</div>";
      [].slice.call(box.querySelectorAll(".chip")).forEach(function (c, j) {
        c.onclick = function () { st.answers[qi] = st.answers[qi] === people[j].id ? undefined : people[j].id; save(); [].slice.call(box.querySelectorAll(".chip")).forEach(function (o, m) { o.classList.toggle("on", people[m].id === st.answers[qi]); }); };
      });
      s.appendChild(box);
    });
    if (DEMO) {
      var d = document.createElement("button"); d.type = "button"; d.className = "btn ghost"; d.id = "useDemo"; d.textContent = "Fill with sample answers";
      d.onclick = function () { qs.forEach(function (q, k) { st.answers[cfg.from + k] = people[(cfg.from + k) % people.length].id; }); save(); go(current, false, true); };
      s.appendChild(d);
    }
    footer(s, [{ label: "Continue", id: "stepNext", onclick: next }]);
  };

  function filledPlaces() { return PLACES.filter(function (p, i) { return st.places[i] && st.places[i].trim(); }).length; }
  VIEWS.places = function () {
    var s = screen("Your family places", "Fill at least 8. We fill the rest with fun squares.");
    var list = document.createElement("div"); list.className = "plist"; s.appendChild(list);
    PLACES.forEach(function (label, i) {
      var row = document.createElement("label"); row.className = "prow";
      row.innerHTML = "<span>" + esc(label) + '</span><input type="text" maxlength="24" placeholder="Name it">';
      var inp = row.querySelector("input"); inp.value = st.places[i] || "";
      inp.oninput = function () { st.places[i] = inp.value; save(); check(); };
      list.appendChild(row);
    });
    var b = footer(s, [{ label: "Continue", id: "stepNext", onclick: next }]);
    if (DEMO) {
      var d = document.createElement("button"); d.type = "button"; d.className = "btn ghost"; d.id = "useDemo"; d.textContent = "Try with sample places";
      var SAMPLE = ["Grandma Rose's", "Maple Street", "Lake Tahoe", "The diner", "Tony's Pizza", "Lincoln Elementary", "Central Park", "Aunt Bea's", "Santa Cruz", "Route 66"];
      d.onclick = function () { SAMPLE.forEach(function (v, i) { st.places[i] = v; }); save(); go(current, false, true); };
      b[0].el.parentNode.appendChild(d);
    }
    function check() { var k = filledPlaces(); b[0].el.disabled = k < 8; b[0].el.textContent = k < 8 ? (8 - k) + " more to go" : "Continue"; }
    check();
  };

  VIEWS.memories = function () {
    var s = screen("Any family memories?", "Optional. Short ones work best.");
    var ex = ["Dad's famous burnt pancakes", "The year it snowed on the beach", "Mia's first bike ride"];
    st.memories.forEach(function (m, i) {
      var inp = document.createElement("input"); inp.className = "field mem"; inp.maxLength = 70; inp.placeholder = ex[i]; inp.value = m;
      inp.setAttribute("aria-label", "Memory " + (i + 1));
      inp.oninput = function () { st.memories[i] = inp.value; save(); };
      s.appendChild(inp);
    });
    footer(s, [{ label: "Continue", id: "stepNext", onclick: next }, { label: "Skip", cls: "ghost", onclick: next }]);
  };

  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || "").trim()); }
  VIEWS.email = function () {
    var s = screen("What's your email?", "We use it for your order.");
    s.insertAdjacentHTML("beforeend", '<input class="field" id="email" type="email" inputmode="email" autocomplete="email" placeholder="you@email.com" aria-label="Email"><p class="err" id="emailErr" role="alert" hidden>Check the email address.</p>');
    var inp = $("email"); inp.value = st.email;
    var b = footer(s, [{ label: "Show my sample", id: "emailNext", onclick: async function () {
      if (!validEmail(inp.value)) { $("emailErr").hidden = false; return; }
      st.email = inp.value.trim(); save();
      if (st.lead !== st.email) {
        st.lead = st.email; save();
        var em = await T.sha256(st.email.toLowerCase());
        T.track("generate_lead", { currency: "USD", value: G.from, game: GAME }, { emHash: em });
        sendLead({ email: st.email, family: st.family, game: GAME, funnel_id: st.id });
      }
      if (st.sample) go("preview"); else next();
    } }]);
    b[0].el.disabled = !validEmail(st.email);
    inp.oninput = function () { b[0].el.disabled = !validEmail(inp.value); $("emailErr").hidden = true; };
  };

  // ---------- muestra: 4 a la vista, el resto tapado ----------
  function person(id) { return named().filter(function (p) { return p.id === id; })[0]; }
  function choices() {
    if (GAME === "timeline") return st.photos.map(function (p) { return { id: p.id, img: p.src, label: p.year || p.decade }; });
    if (GAME === "board") return PLACES.map(function (p, i) { return { id: "p" + i, text: (st.places[i] || "").trim(), label: p }; }).filter(function (c) { return c.text; });
    return QUESTIONS.slice(0, 15).map(function (q, i) { var a = person(st.answers[i]); return { id: "q" + i, text: q, label: a ? a.name : "" }; })
      .sort(function (x, y) { return !x.label - !y.label; });
  }
  function picked() { return choices().filter(function (c) { return (st.sample ? st.sample.ids : st.picked).indexOf(c.id) >= 0; }); }
  function face(c) { return c.img ? '<img alt="" src="' + c.img + '">' : '<span class="txt">' + esc(c.text) + "</span>"; }

  VIEWS.pick = function () {
    var done = !!st.sample, b;
    var s = done ? screen("Your sample is ready", "You picked these. The rest is a surprise in the box.")
      : screen("Pick " + N + " for your sample", "You see these " + UNIT + " before you pay. The rest is a surprise.");
    var grid = document.createElement("div"); grid.className = "picks" + (GAME === "timeline" ? "" : " words"); s.appendChild(grid);
    (done ? picked() : choices()).forEach(function (c) {
      var el = document.createElement("button"); el.type = "button"; el.className = "pick"; el.disabled = done;
      el.innerHTML = face(c) + (c.label ? "<b>" + esc(c.label) + "</b>" : "");
      el.onclick = function () {
        var at = st.picked.indexOf(c.id);
        if (at >= 0) st.picked.splice(at, 1); else if (picked().length < N) st.picked.push(c.id); else return;
        save(); mark();
      };
      el._id = c.id; grid.appendChild(el);
    });
    st.picked = st.picked.filter(function (id) { return choices().some(function (c) { return c.id === id; }); });
    b = footer(s, [{ label: "Continue", id: "stepNext", onclick: next }]);
    function mark() {
      var k = picked().length;
      [].slice.call(grid.children).forEach(function (el) {
        var on = done || st.picked.indexOf(el._id) >= 0;
        el.classList.toggle("on", on); el.setAttribute("aria-pressed", on);
        el.classList.toggle("dim", !on && k >= N);
      });
      b[0].el.disabled = !done && k < N;
      b[0].el.textContent = done || k >= N ? "Continue" : "Pick " + (N - k) + " more";
    }
    mark();
  };

  VIEWS.loading = function () {
    var s = document.createElement("section"); s.className = "screen"; flow.appendChild(s);
    s.innerHTML = '<div class="center" role="status"><div class="spinner"></div><h2 class="q">Making your sample…</h2><div class="loadbar"><div class="loadbar-fill" id="loadFill"></div></div></div>';
    var stop = Studio.progress($("loadFill")), ids = picked().map(function (c) { return c.id; });
    Studio.makeSample({
      game: GAME, funnelId: st.id, email: st.email, family: st.family, consent: !!st.consent,
      items: picked().map(function (c) { return { id: c.id, name: c.label, text: c.text || "", image: function () { return c.img ? fetch(c.img).then(function (r) { return r.blob(); }) : Promise.resolve(null); } }; }),
    }).then(function (r) {
      stop();
      st.sample = { ids: ids, draft: !!r.draft, src: {} };
      r.items.forEach(function (i) { if (i.src) st.sample.src[i.id] = i.src; });
      save();
      if (!s.isConnected) return;
      history.replaceState({ s: "preview" }, "", "#preview"); go("preview", false);
    }).catch(function (e) {
      stop(); console.warn("la muestra falló", e && e.message);
      if (!s.isConnected) return;
      s.innerHTML = '<div class="center" role="alert"><h2 class="q">That didn\'t work</h2><p class="sub">Your answers are still here.</p><button class="btn" id="loadRetry" type="button">Try again</button></div>';
      $("loadRetry").onclick = function () { flow.innerHTML = ""; VIEWS.loading(); };
    });
  };

  function boxHtml() { return '<div class="boxmock"><div class="bs">' + esc(G.name) + '</div><div class="bt">' + esc(st.family || "Your family") + "</div></div>"; }
  function boardHtml(open) {
    var pos = [], at = [2, 8, 14, 20], cols = ["#d94e18", "#2f7d6b", "#b4690e", "#7a4fa3"], i;
    for (i = 0; i < 7; i++) pos.push([1, i + 1]);
    for (i = 1; i < 6; i++) pos.push([i + 1, 7]);
    for (i = 6; i >= 0; i--) pos.push([7, i + 1]);
    for (i = 5; i >= 1; i--) pos.push([i + 1, 1]);
    return '<div class="board">' + pos.map(function (p, k) {
      var c = open[at.indexOf(k)];
      return '<div class="sq' + (c ? "" : " off") + '" style="grid-row:' + p[0] + ";grid-column:" + p[1] + (c ? ";--c:" + cols[at.indexOf(k)] : "") + '"><span>' + (c ? esc(c.text) : "?") + "</span></div>";
    }).join("") + '<div class="bcenter"><small>Family board game</small><b>' + esc(st.family || "Your family") + "</b></div></div>";
  }
  VIEWS.preview = function () {
    var open = picked(), rest = TOTAL - open.length;
    var s = screen("See " + open.length + " of your " + UNIT, "The other " + rest + " are a surprise in the box.");
    if (st.sample.draft) s.insertAdjacentHTML("beforeend", '<p class="draftnote">Draft. The final design is not ready yet.</p>');
    s.insertAdjacentHTML("beforeend", '<div class="cards sample' + (GAME === "timeline" ? "" : " words") + '">' + open.map(function (c) {
      return '<div class="card">' + face({ img: st.sample.src[c.id] || c.img, text: c.text }) + (c.label ? '<div class="cn">' + esc(c.label) + "</div>" : "") + "</div>";
    }).join("") + "</div>" + (GAME === "board" ? boardHtml(open) : '<h3 class="rest">' + rest + ' more in the box</h3><div class="cards covered">' + Studio.coveredHtml(["", "", "", "", "", "", "", ""]) + "</div>"));
    footer(s, [{ label: "Love it, continue", id: "previewNext", onclick: function () { T.track("add_to_cart", { currency: "USD", value: G.from, items: [item(1)] }); next(); } }]);
    T.track("preview_generated", { faces_total: open.length, game: GAME });
  };

  // ---------- control antes de pagar: los datos del cliente, no las cartas ----------
  function missing() {
    var k = st.family.trim() ? 0 : 1;
    if (GAME === "timeline") return k + st.photos.filter(function (p) { return !p.decade; }).length;
    if (GAME === "trivia") return k + st.people.filter(function (p) { return p.used && !p.name.trim(); }).length + Math.max(0, 4 - named().length);
    return k + Math.max(0, 8 - filledPlaces());
  }
  function textRow(list, img, value, label, max, set) {
    var row = document.createElement("div"); row.className = "nrow";
    row.innerHTML = (img ? '<img alt="" src="' + img + '">' : "") + '<input type="text" maxlength="' + max + '" aria-label="' + esc(label) + '" placeholder="' + esc(label) + '">';
    var inp = row.querySelector("input"); inp.value = value || "";
    inp.oninput = function () { set(inp.value); save(); };
    list.appendChild(row);
  }
  VIEWS.review = function () {
    var s = screen({ timeline: "Check every year", trivia: "Check names and answers", board: "Check every place" }[GAME], "We print them exactly like this."), b;
    function check() { if (!b) return; var m = missing(); b[0].el.disabled = m > 0; b[0].el.textContent = m ? m + (m === 1 ? " is missing" : " are missing") : "Everything is right"; }
    function group(title) { s.insertAdjacentHTML("beforeend", '<p class="lab">' + title + "</p>"); var d = document.createElement("div"); d.className = "names"; s.appendChild(d); return d; }
    textRow(group("On the box"), "", st.family, "Family name", 40, function (v) { st.family = v; check(); });
    if (GAME === "timeline") { s.insertAdjacentHTML("beforeend", '<p class="lab">On the cards</p>'); yearRows(s, check); }
    if (GAME === "trivia") {
      var people = named(), g = group("Names");
      people.forEach(function (p) { p.used = true; textRow(g, Avatars.FAMILY[p.av % Avatars.FAMILY.length].src, p.name, "Name", 18, function (v) { p.name = v; check(); }); });
      var a = group("Your answers");
      QUESTIONS.slice(0, 15).forEach(function (q, i) {
        if (!st.answers[i]) return;
        var row = document.createElement("label"); row.className = "prow";
        row.innerHTML = "<span>" + esc(q) + "</span><select>" + people.map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === st.answers[i] ? " selected" : "") + ">" + esc(p.name) + "</option>"; }).join("") + "</select>";
        row.querySelector("select").onchange = function () { st.answers[i] = this.value; save(); };
        a.appendChild(row);
      });
      if (!a.children.length) a.previousElementSibling.remove();
    }
    if (GAME === "board") {
      var pl = group("On the squares");
      PLACES.forEach(function (label, i) { if ((st.places[i] || "").trim()) textRow(pl, "", st.places[i], label, 24, function (v) { st.places[i] = v; check(); }); });
      if (st.memories.some(Boolean)) { var me = group("Memories"); st.memories.forEach(function (m, i) { if (m) textRow(me, "", m, "Memory", 70, function (v) { st.memories[i] = v; }); }); }
    }
    b = footer(s, [{ label: "Everything is right", id: "stepNext", onclick: next }]);
    check();
  };

  VIEWS.checkout = function () {
    var s = screen("Your order", "");
    s.insertAdjacentHTML("beforeend", boxHtml() +
      '<label class="copy"><input type="checkbox" id="secondCopy"> <span>Second copy for <b>' + money(EXTRA[G.sku]) + '</b> <span class="muted">(40% off)</span></span></label>' +
      '<div class="summary"><div class="row"><span>' + esc(G.name) + '</span><b>' + money(G.from) + '</b></div><div class="row" id="sumCopyRow" hidden><span>Second copy</span><b>' + money(EXTRA[G.sku]) + '</b></div><div class="row"><span>Shipping (US)</span><b>' + (SHIP ? money(SHIP) : "Free") + '</b></div><div class="row total"><span>Total</span><b id="sumTotal"></b></div></div>' +
      '<form id="payForm" method="post" action="/checkout"><input type="hidden" name="sku" value="' + esc(G.sku) + '"><input type="hidden" name="copies" id="fCopies"><input type="hidden" name="family" id="fFamily"><input type="hidden" name="funnel_id" id="fFunnel"><input type="hidden" name="fbp" id="fFbp"><input type="hidden" name="fbc" id="fFbc">' +
      '<input type="hidden" name="consent" id="fConsent"><p class="err" id="protoMsg" role="alert" hidden>Payment is off in this prototype.</p></form>');
    var b = footer(s, [{ label: "Continue to payment", id: "payBtn", onclick: function () {
      T.track("begin_checkout", { currency: "USD", value: orderValue(), items: items() });
      if (PROTO) { $("protoMsg").hidden = false; return; }
      if (window.Pay && Pay.enabled) {
        if (!Pay.linkFor(G.sku, st.copies)) { $("protoMsg").textContent = "Checkout is not open yet. You were not charged."; $("protoMsg").hidden = false; return; }
        b[0].el.disabled = true; b[0].el.textContent = "Opening secure checkout…";
        setTimeout(function () { Pay.go({ sku: G.sku, copies: st.copies, value: orderValue(), items: items(), email: st.email, funnelId: st.id }); }, 300);
        return;
      }
      b[0].el.disabled = true; b[0].el.textContent = "Opening secure checkout…";
      setTimeout(function () { $("payForm").submit(); }, 300);
    } }]);
    function draw() {
      $("secondCopy").checked = st.copies === 2;
      $("sumCopyRow").hidden = st.copies !== 2;
      $("sumTotal").textContent = money(orderValue() + SHIP);
      $("fCopies").value = st.copies; $("fFamily").value = st.family; $("fFunnel").value = st.id;
      $("fFbp").value = T.cookie("_fbp"); $("fFbc").value = T.cookie("_fbc");
      $("fConsent").value = st.photos.length ? (st.consent ? "yes" : "") : "no_photos";
    }
    $("secondCopy").onchange = function () { st.copies = this.checked ? 2 : 1; save(); draw(); };
    draw();
  };

  // ---------- arranque ----------
  function start() { T.track("start_funnel", { game: GAME }); go(STEPS[0].id); }
  Landing.init({ game: GAME, onStart: start });
  T.track("view_item", { currency: "USD", value: G.from, items: [item(1)] });
  var h = location.hash.replace("#", "");
  if (h === "loading") h = "preview";
  if (h && stepIndex(h) >= 0) go(h, false); else landing(false);
})();
