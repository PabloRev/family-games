// Paso a paso de Línea de tiempo, Trivia y Tablero. Cada juego define sus pasos en FLOWS.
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
  var KEY = "flow_" + GAME;

  var DECADES = ["1940s", "1950s", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s", "2020s"];
  var WORLD = [[1969, "First steps on the Moon"], [1976, "The USA turns 200"], [1985, "Live Aid concert"], [1989, "The Berlin Wall falls"], [1996, "DVDs go on sale"], [2001, "Wikipedia launches"], [2007, "First iPhone"], [2010, "Instagram launches"], [2016, "Pokemon Go craze"], [2020, "The world stays home"]];
  var QUESTIONS = ["Who is always late?", "Who tells the worst jokes?", "Who is the best cook?", "Who cries at movies?", "Who is the best driver?", "Who sleeps the most?", "Who was the naughtiest kid?", "Who sings in the shower?", "Who always loses their keys?", "Who is the most competitive?", "Who gives the best hugs?", "Who takes the longest showers?", "Who would survive a zombie apocalypse?", "Who is always on their phone?", "Who is the pickiest eater?", "Who laughs the loudest?", "Who remembers every birthday?", "Who falls asleep on the couch first?", "Who has the most shoes?", "Who tells the best stories?", "Who picks the music?", "Who always wins at cards?", "Who would win a dance-off?", "Who is the bravest?", "Who knows the most random facts?", "Who is the messiest?", "Who plans the trips?", "Who calls grandma the most?", "Who starts the arguments?", "Who is the funniest?"];
  var PLACES = ["Grandma's house", "Our first home", "Favorite vacation spot", "Where Mom and Dad met", "Favorite restaurant", "The kids' school", "The park", "Where the holidays happen", "The beach or the lake", "Best road trip", "Favorite store", "The backyard"];
  var GENERIC = ["Roll again", "Memory card", "Group photo!", "Go back 2", "Tell a story", "Swap places"];

  var FLOWS = {
    timeline: [
      { id: "name", type: "family" },
      { id: "photos", type: "photos", min: 15, ideal: 20, max: 30, title: "Add 15 to 20 family photos", sub: "Old and new. We ask the year next." },
      { id: "years", type: "years" },
      { id: "email", type: "email" },
      { id: "loading", type: "loading" },
      { id: "preview", type: "preview" },
      { id: "checkout", type: "checkout" },
    ],
    trivia: [
      { id: "name", type: "family" },
      { id: "people", type: "people" },
      { id: "q1", type: "questions", from: 0 },
      { id: "q2", type: "questions", from: 5 },
      { id: "q3", type: "questions", from: 10 },
      { id: "email", type: "email" },
      { id: "loading", type: "loading" },
      { id: "preview", type: "preview" },
      { id: "checkout", type: "checkout" },
    ],
    board: [
      { id: "name", type: "family" },
      { id: "places", type: "places" },
      { id: "memories", type: "memories" },
      { id: "photos", type: "photos", min: 0, ideal: 10, max: 10, title: "Add up to 10 photos", sub: "Optional. They go on the memory cards." },
      { id: "email", type: "email" },
      { id: "loading", type: "loading" },
      { id: "preview", type: "preview" },
      { id: "checkout", type: "checkout" },
    ],
  };
  var STEPS = FLOWS[GAME];
  var COUNTED = STEPS.filter(function (s) { return s.type !== "loading"; });

  var st = load() || { id: uid(), family: "", photos: [], people: [], answers: {}, places: {}, memories: ["", "", ""], email: "", copies: 1 };
  function uid() { return crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2); }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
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
    if (s.type === "email") return !!st.email;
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
    s.insertAdjacentHTML("beforeend", '<input class="field" id="familyName" type="text" maxlength="40" autocomplete="family-name" placeholder="The Fergusons">');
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
      out.push({ src: Avatars.dataUrl(Avatars.groupSVG(i, 3 + (i % 4))), decade: d, year: "", note: "", demo: true });
    }
    return out;
  }

  VIEWS.photos = function (cfg) {
    var s = screen(cfg.title, cfg.sub);
    s.insertAdjacentHTML("beforeend", '<div class="pgrid" id="pgrid"></div><p class="meter-txt" id="pcount"></p><p class="privacy">Your photos stay on your phone until you order.</p><input type="file" id="pfiles" accept="image/*" multiple hidden>');
    var btns = [{ label: "Continue", id: "stepNext", onclick: function () { T.track("photo_upload", { photos: st.photos.length, method: st.photos.some(function (p) { return p.demo; }) ? "demo" : "upload" }); next(); } },
      { label: "Add photos", id: "addPhotos", cls: "alt", onclick: function () { $("pfiles").click(); } }];
    if (DEMO) btns.push({ label: "Try with sample photos", id: "useDemo", cls: "ghost", onclick: function () { st.photos = demoPhotos(Math.max(cfg.min, 6)); save(); draw(); } });
    var b = footer(s, btns);
    $("pfiles").onchange = async function () {
      var files = [].slice.call(this.files).slice(0, cfg.max - st.photos.length);
      for (var i = 0; i < files.length; i++) {
        var t = await thumb(files[i]);
        if (!t) continue;
        var y = new Date(files[i].lastModified || Date.now()).getFullYear();
        st.photos.push({ src: t, decade: "", year: "", hint: y, note: "" });
      }
      this.value = ""; save(); draw();
    };
    function draw() {
      $("pgrid").innerHTML = st.photos.map(function (p, i) { return '<div class="pthumb"><img alt="" src="' + p.src + '"><button type="button" aria-label="Remove photo" data-i="' + i + '">&times;</button></div>'; }).join("");
      [].slice.call($("pgrid").querySelectorAll("button")).forEach(function (x) { x.onclick = function () { st.photos.splice(+x.getAttribute("data-i"), 1); save(); draw(); }; });
      var k = st.photos.length;
      $("pcount").textContent = cfg.min ? k + " of " + cfg.min + " minimum" + (k >= cfg.min && k < cfg.ideal ? ". " + cfg.ideal + " is ideal." : ".") : k + " of " + cfg.max;
      b[0].el.disabled = k < cfg.min;
      b[0].el.textContent = cfg.min === 0 && k === 0 ? "Skip" : "Continue";
    }
    draw();
  };

  VIEWS.years = function () {
    var s = screen("When was each photo?", "Pick the decade. Add the year if you know it.");
    var list = document.createElement("div"); list.className = "yrows"; s.appendChild(list);
    st.photos.forEach(function (p, i) {
      if (!p.decade && p.hint && p.hint >= 2008) p.decade = Math.floor(p.hint / 10) * 10 + "s";
      var row = document.createElement("div"); row.className = "yrow";
      row.innerHTML = '<img alt="" src="' + p.src + '"><div><select aria-label="Decade of photo ' + (i + 1) + '"><option value="">Decade</option>' + DECADES.map(function (d) { return "<option" + (p.decade === d ? " selected" : "") + ">" + d + "</option>"; }).join("") + '</select><input type="number" inputmode="numeric" min="1900" max="2030" placeholder="Year (optional)" aria-label="Year of photo ' + (i + 1) + '"></div>';
      var sel = row.querySelector("select"), yr = row.querySelector("input");
      yr.value = p.year || "";
      sel.onchange = function () { p.decade = sel.value; save(); check(); };
      yr.oninput = function () { p.year = yr.value; if (/^(19|20)\d\d$/.test(yr.value)) { p.decade = yr.value.slice(0, 3) + "0s"; sel.value = p.decade; } save(); check(); };
      list.appendChild(row);
    });
    save();
    var b = footer(s, [{ label: "Continue", id: "stepNext", onclick: next }]);
    function check() { var miss = st.photos.filter(function (p) { return !p.decade; }).length; b[0].el.disabled = miss > 0; b[0].el.textContent = miss ? miss + " left" : "Continue"; }
    check();
  };

  function named() { return st.people.filter(function (p) { return p.name && p.name.trim(); }); }
  VIEWS.people = function () {
    var s = screen("Who's in the family?", "4 to 10 people. Names go on the cards.");
    var list = document.createElement("div"); list.className = "names"; s.appendChild(list);
    if (!st.people.length) for (var i = 0; i < 4; i++) st.people.push({ name: "", av: i });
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
    b = footer(s, [{ label: "Continue", id: "stepNext", onclick: next }, { label: "Add a person", id: "addPerson", cls: "alt", onclick: function () { if (st.people.length < 10) { st.people.push({ name: "", av: st.people.length }); save(); draw(); } } }]);
    if (DEMO) { var d = document.createElement("button"); d.type = "button"; d.className = "btn ghost"; d.id = "useDemo"; d.textContent = "Try with a sample family"; d.onclick = function () { st.people = Avatars.FAMILY.slice(0, 6).map(function (f, i) { return { name: f.name, av: i }; }); save(); draw(); }; b[0].el.parentNode.appendChild(d); }
    function check() { var k = named().length; b[0].el.disabled = k < 4; b[0].el.textContent = k < 4 ? (4 - k) + " more to go" : "Continue"; b[1].el.hidden = st.people.length >= 10; }
    draw();
  };

  VIEWS.questions = function (cfg) {
    var qs = QUESTIONS.slice(cfg.from, cfg.from + 5), people = named();
    var page = cfg.from / 5 + 1;
    var s = screen("Who is it?", "Tap a name. Skip any. Page " + page + " of 3.");
    qs.forEach(function (q, k) {
      var qi = cfg.from + k, box = document.createElement("div"); box.className = "qbox";
      box.innerHTML = "<b>" + esc(q) + '</b><div class="chips">' + people.map(function (p) { return '<button type="button" class="chip' + (st.answers[qi] === p.name ? " on" : "") + '">' + esc(p.name) + "</button>"; }).join("") + "</div>";
      [].slice.call(box.querySelectorAll(".chip")).forEach(function (c, j) {
        c.onclick = function () { st.answers[qi] = st.answers[qi] === people[j].name ? undefined : people[j].name; save(); [].slice.call(box.querySelectorAll(".chip")).forEach(function (o) { o.classList.toggle("on", o.textContent === st.answers[qi]); }); };
      });
      s.appendChild(box);
    });
    if (DEMO) {
      var d = document.createElement("button"); d.type = "button"; d.className = "btn ghost"; d.id = "useDemo"; d.textContent = "Fill with sample answers";
      d.onclick = function () { qs.forEach(function (q, k) { st.answers[cfg.from + k] = people[(cfg.from + k) % people.length].name; }); save(); go(current, false, true); };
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
    var s = screen("Where do we send your preview?", "So you don't lose it.");
    s.insertAdjacentHTML("beforeend", '<input class="field" id="email" type="email" inputmode="email" autocomplete="email" placeholder="you@email.com"><p class="err" id="emailErr" hidden>Check the email address.</p>');
    var inp = $("email"); inp.value = st.email;
    var b = footer(s, [{ label: "Show my game", id: "emailNext", onclick: async function () {
      if (!validEmail(inp.value)) { $("emailErr").hidden = false; return; }
      st.email = inp.value.trim(); save();
      var em = await T.sha256(st.email.toLowerCase());
      T.track("generate_lead", { currency: "USD", value: G.from, game: GAME }, { emHash: em });
      sendLead({ email: st.email, family: st.family, game: GAME, funnel_id: st.id });
      next();
    } }]);
    b[0].el.disabled = !validEmail(st.email);
    inp.oninput = function () { b[0].el.disabled = !validEmail(inp.value); $("emailErr").hidden = true; };
  };

  VIEWS.loading = function () {
    var s = screen("Building your game…", "");
    s.classList.add("center");
    s.insertAdjacentHTML("afterbegin", '<div class="spinner"></div>');
    s.insertAdjacentHTML("beforeend", '<div class="loadbar"><div class="loadbar-fill" id="loadFill"></div></div>');
    var t0 = Date.now(), dur = DEMO ? 1500 : 2500, me = current;
    var iv = setInterval(function () {
      var p = Math.min(1, (Date.now() - t0) / dur);
      if ($("loadFill")) $("loadFill").style.width = p * 100 + "%";
      if (p >= 1) { clearInterval(iv); if (current === me) { history.replaceState({ s: "preview" }, "", "#preview"); go("preview", false); } }
    }, 100);
  };

  // ---------- vistas previas ----------
  function boxHtml() { return '<div class="boxmock"><div class="bs">' + esc(G.name) + '</div><div class="bt">' + esc(st.family || "Your family") + "</div></div>"; }
  var PREVIEW = {
    timeline: function (s) {
      var mine = st.photos.map(function (p) { return { img: p.src, y: p.year || p.decade, sort: +(p.year || (parseInt(p.decade, 10) + 5)) }; });
      var decs = {}; mine.forEach(function (m) { decs[String(m.sort).slice(0, 3)] = 1; });
      var world = WORLD.filter(function (w) { return decs[String(w[0]).slice(0, 3)]; }).slice(0, 4).map(function (w) { return { fact: w[1], y: w[0], sort: w[0] }; });
      var all = mine.concat(world).sort(function (a, b) { return a.sort - b.sort; });
      s.insertAdjacentHTML("beforeend", boxHtml() + '<p class="sub">Your cards in order. In the game, the year is on the back.</p><div class="tl">' + all.map(function (c) {
        return '<div class="tcard' + (c.fact ? " world" : "") + '">' + (c.img ? '<img alt="" src="' + c.img + '">' : '<div class="fact">' + esc(c.fact) + "</div>") + '<b>' + esc(c.y) + "</b></div>";
      }).join("") + '</div><p class="muted small">Plus world-history cards from your decades to fill 54 cards.</p>');
      return all.length;
    },
    trivia: function (s) {
      var cards = QUESTIONS.map(function (q, i) { return { q: q, a: st.answers[i] }; }).filter(function (c) { return c.a; }).slice(0, 9);
      if (!cards.length) cards = QUESTIONS.slice(0, 6).map(function (q) { return { q: q, a: "" }; });
      s.insertAdjacentHTML("beforeend", boxHtml() + '<div class="qcards">' + cards.map(function (c, i) {
        return '<div class="qcard"><small>Question ' + (i + 1) + "</small><b>" + esc(c.q) + "</b>" + (c.a ? '<span class="ans">' + esc(c.a) + "</span>" : "") + "</div>";
      }).join("") + '</div><p class="muted small">We complete your 100 cards with questions about everyone you named.</p>');
      return cards.length;
    },
    board: function (s) {
      var mine = PLACES.map(function (p, i) { return st.places[i] && st.places[i].trim(); }).filter(Boolean);
      var sq = [], g = 0;
      for (var i = 0; i < 24; i++) sq.push(i === 0 ? "Start" : i % 4 === 2 || !mine.length ? GENERIC[g++ % GENERIC.length] : mine.shift() || GENERIC[g++ % GENERIC.length]);
      var pos = [];
      for (i = 0; i < 7; i++) pos.push([1, i + 1]);
      for (i = 1; i < 6; i++) pos.push([i + 1, 7]);
      for (i = 6; i >= 0; i--) pos.push([7, i + 1]);
      for (i = 5; i >= 1; i--) pos.push([i + 1, 1]);
      var cols = ["#f4662b", "#2d6bff", "#ffb800", "#19a974", "#ef3e6b", "#8b5cf6"];
      s.insertAdjacentHTML("beforeend", '<div class="board">' + sq.map(function (t, k) {
        var gen = GENERIC.indexOf(t) >= 0 || t === "Start";
        return '<div class="sq' + (gen ? " gen" : "") + '" style="grid-row:' + pos[k][0] + ";grid-column:" + pos[k][1] + ";--c:" + cols[k % cols.length] + '"><span>' + esc(t) + "</span></div>";
      }).join("") + '<div class="bcenter"><small>Family board game</small><b>' + esc(st.family || "Your family") + '</b></div></div><p class="muted small">Plus memory cards, pawns, a die and the box.' + (st.photos.length ? " Your " + st.photos.length + " photos go on the memory cards." : "") + "</p>");
      return 24;
    },
  };
  VIEWS.preview = function () {
    var s = screen((st.family || "Your family") + ": your game", "");
    var k = PREVIEW[GAME](s);
    footer(s, [{ label: "Love it, continue", id: "previewNext", onclick: function () { T.track("add_to_cart", { currency: "USD", value: G.from, items: [item(1)] }); next(); } }]);
    T.track("preview_generated", { faces_total: k, game: GAME });
  };

  VIEWS.checkout = function () {
    var s = screen("Your order", "");
    s.insertAdjacentHTML("beforeend",
      '<label class="copy"><input type="checkbox" id="secondCopy"> <span>Second copy for <b>' + money(EXTRA[G.sku]) + '</b> <span class="muted">(40% off)</span></span></label>' +
      '<div class="summary"><div class="row"><span>' + esc(G.name) + '</span><b>' + money(G.from) + '</b></div><div class="row" id="sumCopyRow" hidden><span>Second copy</span><b>' + money(EXTRA[G.sku]) + '</b></div><div class="row"><span>Shipping (US)</span><b>' + (SHIP ? money(SHIP) : "Free") + '</b></div><div class="row total"><span>Total</span><b id="sumTotal"></b></div></div>' +
      '<form id="payForm" method="post" action="/checkout"><input type="hidden" name="sku" value="' + esc(G.sku) + '"><input type="hidden" name="copies" id="fCopies"><input type="hidden" name="family" id="fFamily"><input type="hidden" name="funnel_id" id="fFunnel"><input type="hidden" name="fbp" id="fFbp"><input type="hidden" name="fbc" id="fFbc">' +
      '<label class="consent"><input type="checkbox" name="consent" value="yes" id="consent" required> Everyone in my photos agreed to this, and I am the parent or guardian of any child in them.</label><p class="err" id="protoMsg" hidden>Payment is off in this prototype.</p></form>');
    var b = footer(s, [{ label: "Continue to secure payment", id: "payBtn", onclick: function () {
      T.track("begin_checkout", { currency: "USD", value: orderValue(), items: items() });
      if (PROTO) { $("protoMsg").hidden = false; return; }
      if (window.Pay && Pay.enabled) {
        if (!Pay.linkFor(G.sku, st.copies)) { $("protoMsg").textContent = "Checkout is not open yet."; $("protoMsg").hidden = false; return; }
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
      b[0].el.disabled = !$("consent").checked;
    }
    $("secondCopy").onchange = function () { st.copies = this.checked ? 2 : 1; save(); draw(); };
    $("consent").onchange = draw;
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
