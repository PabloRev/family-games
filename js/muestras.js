// La muestra de cada juego: una escena propia, con las 4 cartas, caras o historias que se dejan ver. El resto va tapado.
// La usan la página de cada juego (con la familia inventada) y el último paso antes de pagar (con lo del cliente).
// Muestra.html(juego, { open, family, names, qs })   open: [{ img, img2, text, label, team, svg }], como máximo 4
// Muestra.demo(juego)   los datos de la familia inventada
// Los rompecabezas y How Jealous dibujan la suya en flow.js y pareja.js.
(function () {
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function im(src) { return '<img alt="" src="' + esc(src) + '">'; }
  function times(k, f) { for (var i = 0, o = ""; i < k; i++) o += f(i); return o; }
  var OFF = '<i class="mq">?</i>', PIN = ["#d94e18", "#2457d6", "#11785a", "#7a4fa3"];

  // Lista numerada debajo de un tablero: el número es el de la casilla marcada.
  function notes(open) { return '<ol class="mnotes">' + open.map(function (c, i) { return '<li><b style="--c:' + PIN[i] + '">' + (i + 1) + "</b><span>" + esc(c.text) + "</span><small>" + esc(c.label) + "</small></li>"; }).join("") + "</ol>"; }
  function pin(i, x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 15) + '" fill="' + PIN[i] + '" stroke="#fff" stroke-width="3"/><text x="' + x + '" y="' + (y + 6) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="17" fill="#fff">' + (i + 1) + "</text>"; }
  function svg(inner) { return '<svg class="mboard" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" aria-hidden="true"><rect width="320" height="320" rx="16" fill="#fff"/>' + inner + "</svg>"; }

  // Tablero de fichas con caras. at(i) dice qué equipo va en cada casillero: "red", "blue" o nada. Solo salen las 4 caras de la muestra.
  function discs(cols, cells, at, open, cls) {
    var use = { red: 0, blue: 0 };
    return '<div class="mgrid ' + cls + '" style="grid-template-columns:repeat(' + cols + ',minmax(0,1fr))">' + times(cells, function (i) {
      var t = at(i), mine = t && open.filter(function (c) { return c.team === t; });
      if (!t) return "<span></span>";
      return '<span><em class="' + t + '">' + (mine.length ? im(mine[use[t]++ % mine.length].img) : "?") + "</em></span>";
    }) + "</div>";
  }
  function fan(list, cls) { var mid = (list.length - 1) / 2; return '<div class="mfan ' + (cls || "n" + list.length) + '">' + list.map(function (h, i) { return '<div style="--r:' + (i - mid) * 9 + "deg;--y:" + Math.abs(i - mid) * 5 + '%">' + h + "</div>"; }).join("") + "</div>"; }
  function photoCard(c, cls) { return '<div class="mcard ' + (cls || "") + '">' + im(c.img) + (c.label ? "<b>" + esc(c.label) + "</b>" : "") + "</div>"; }
  function textCard(c, cls, foot) { return '<div class="mtext ' + (cls || "") + '"><p>' + esc(c.text) + "</p>" + (foot ? "<small>" + esc(foot) + "</small>" : "") + "</div>"; }
  function year(c) { return parseInt(c.label, 10) || 0; }

  var DRAW = {
    // Cartas paradas en su soporte de color.
    "whos-who": function (o) { return '<div class="mstands">' + o.open.map(function (c, i) { return '<div style="--c:' + ["#d1361c", "#2457d6", "#e0a100", "#11785a"][i] + '">' + photoCard(c) + "</div>"; }).join("") + "</div>"; },
    // Una línea de tiempo, en orden, con huecos por llenar.
    timeline: function (o) {
      return '<ol class="mline">' + o.open.slice().sort(function (a, b) { return year(a) - year(b); }).map(function (c, i) {
        return "<li>" + (c.img ? im(c.img) : '<span class="mt">' + esc(c.text) + "</span>") + "<b>" + esc(c.label) + "</b></li>" + (i < o.open.length - 1 ? '<li class="gap"><i>?</i></li>' : "");
      }).join("") + "</ol>";
    },
    // Una vuelta: la carta de la pila, su otro lado y los votos.
    trivia: function (o) {
      var q = o.qs, v = ["3 votes", "1 vote", "1 vote", ""];
      return '<div class="mvote"><div class="mpile"><div class="mq1"><small>Side 1</small><p>' + esc(q[0]) + '</p></div><div class="mq2"><small>Side 2</small><p>' + esc(q[1]) + "</p></div></div>" +
        '<div class="mfaces">' + o.open.map(function (c, i) { return '<div class="' + (i ? "" : "win") + '">' + photoCard(c) + (v[i] ? "<em>" + v[i] + "</em>" : "") + "</div>"; }).join("") + "</div>" +
        '<p class="mwin">' + esc(o.open[0].label) + " keeps the card</p></div>";
    },
    // Lugares de la familia alrededor del tablero.
    board: function (o) {
      var pos = [], at = [2, 8, 14, 20], i;
      for (i = 0; i < 7; i++) pos.push([1, i + 1]);
      for (i = 1; i < 6; i++) pos.push([i + 1, 7]);
      for (i = 6; i >= 0; i--) pos.push([7, i + 1]);
      for (i = 5; i >= 1; i--) pos.push([i + 1, 1]);
      return '<div class="board">' + pos.map(function (p, k) {
        var c = o.open[at.indexOf(k)];
        return '<div class="sq' + (c ? "" : " off") + '" style="grid-row:' + p[0] + ";grid-column:" + p[1] + (c ? ";--c:" + PIN[at.indexOf(k)] : "") + '"><span>' + (c ? at.indexOf(k) + 1 : "?") + "</span></div>";
      }).join("") + '<div class="bcenter"><small>Family board game</small><b>' + esc(o.family) + "</b></div></div>" + notes(o.open);
    },
    // Camino en espiral hacia el centro.
    goose: function (o) {
      var cols = ["#f7c9b0", "#bfd3f7", "#fbe1a0", "#bfe6d2"], at = [5, 17, 30, 45], pts = [], a = 2.4, i, r;
      for (i = 0; i < 62; i++) { r = 140 - (a - 2.4) * 5.4; pts.push([160 + Math.cos(a) * r, 160 + Math.sin(a) * r]); a += 23.5 / r; }
      return svg(pts.map(function (p, k) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="10" fill="' + cols[k % 4] + '"/>'; }).join("") + '<circle cx="160" cy="160" r="21" fill="#fbf4e6" stroke="#d94e18" stroke-width="3"/><text x="160" y="167" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="18" fill="#d94e18">63</text>' +
        o.open.map(function (c, k) { return pin(k, Math.round(pts[at[k]][0]), Math.round(pts[at[k]][1])); }).join("")) + notes(o.open);
    },
    // Cruz con cuatro casas, una por jugador.
    ludo: function (o) {
      var home = ["#f3b4a4", "#b3c6f5", "#f6dc95", "#a9dcc6"], out = "", i, at = [[137, 80], [240, 137], [183, 240], [80, 183]];
      [[14, 14], [198, 14], [14, 198], [198, 198]].forEach(function (p, k) {
        var w = String(o.names[k] || "Player " + (k + 1));
        out += '<rect x="' + p[0] + '" y="' + p[1] + '" width="108" height="108" rx="14" fill="' + home[k] + '"/><circle cx="' + (p[0] + 54) + '" cy="' + (p[1] + 54) + '" r="46" fill="#fff"/><text x="' + (p[0] + 54) + '" y="' + (p[1] + 60) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="' + (w.length > 7 ? Math.max(8, 126 / w.length).toFixed(1) : 18) + '" fill="#2e2b33">' + esc(w) + "</text>";
      });
      for (i = 0; i < 6; i++) [0, 1, 2].forEach(function (j) {
        [[126 + j * 23, 14 + i * 18.4, 22, 17.4], [126 + j * 23, 198 + i * 18.4, 22, 17.4], [14 + i * 18.4, 126 + j * 23, 17.4, 22], [198 + i * 18.4, 126 + j * 23, 17.4, 22]].forEach(function (q, k) { out += '<rect x="' + q[0].toFixed(1) + '" y="' + q[1].toFixed(1) + '" width="' + q[2] + '" height="' + q[3] + '" rx="4" fill="' + (j === 1 && (k % 2 ? i < 5 : i > 0) ? home[[1, 2, 0, 3][k]] : "#f4ebe4") + '"/>'; });
      });
      return svg(out + '<rect x="126" y="126" width="68" height="68" rx="10" fill="#fbf4e6"/>' + o.open.map(function (c, k) { return pin(k, at[k][0], at[k][1], 14); }).join("")) + notes(o.open);
    },
    // Escaleras que suben y serpientes que bajan.
    snakes: function (o) {
      var out = "", i, up = [[[62, 268], [94, 142]], [[222, 236], [258, 76]]], down = [["M130 62C80 110 190 130 128 214", 130, 62], ["M282 128C230 160 310 200 268 282", 282, 128]], u = 0, d = 0;
      for (i = 0; i < 100; i++) out += '<rect x="' + (12 + i % 10 * 29.6).toFixed(1) + '" y="' + (12 + Math.floor(i / 10) * 29.6).toFixed(1) + '" width="28.6" height="28.6" rx="4" fill="' + ["#fbe9dd", "#e3ecfb", "#fdf3d3", "#e2f3ea"][(i % 10 + Math.floor(i / 10)) % 4] + '"/>';
      var pins = "";
      o.open.forEach(function (c, k) {
        var climb = /climb/i.test(c.label), p = climb ? up[u++ % 2] : down[d++ % 2];
        if (climb) {
          var a = p[0], b = p[1];
          out += '<g stroke="#9a6a3c" stroke-width="5" stroke-linecap="round"><path d="M' + (a[0] - 9) + " " + a[1] + "L" + (b[0] - 9) + " " + b[1] + "M" + (a[0] + 9) + " " + a[1] + "L" + (b[0] + 9) + " " + b[1] + '"/>' + times(6, function (s) { var t = (s + 0.7) / 6.4, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; return '<path d="M' + (x - 9).toFixed(1) + " " + y.toFixed(1) + 'h18" stroke-width="4"/>'; }) + "</g>";
          pins += pin(k, a[0], a[1]);
        } else { out += '<path d="' + p[0] + '" fill="none" stroke="#7a4fa3" stroke-width="13" stroke-linecap="round"/><path d="' + p[0] + '" fill="none" stroke="#cdb3e6" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 13"/>'; pins += pin(k, p[1], p[2]); }
      });
      return svg(out + pins) + notes(o.open);
    },
    // Pares boca arriba, el resto boca abajo.
    match: function (o) {
      var at = [0, -1, 1, 2, -1, 3, -1, 0, 1, -1, 3, -1, -1, 2, -1, -1];
      return '<div class="mgrid tiles" style="grid-template-columns:repeat(4,minmax(0,1fr))">' + at.map(function (k) { return k >= 0 && o.open[k] ? "<div>" + im(o.open[k].img) + "</div>" : OFF; }).join("") + "</div>";
    },
    tictactoe: function (o) { return discs(3, 9, function (i) { return ["red", "blue", "", "blue", "red", "", "", "", "red"][i]; }, o.open, "ttt"); },
    four: function (o) { return discs(7, 42, function (i) { return { 38: "blue", 37: "red", 36: "red", 35: "blue", 39: "red", 40: "blue", 31: "red", 30: "blue", 29: "red", 32: "blue", 25: "red", 24: "blue", 23: "red", 33: "red", 17: "blue", 19: "red" }[i]; }, o.open, "four"); },
    checkers: function (o) { return discs(8, 64, function (i) { var r = Math.floor(i / 8), dark = (i + r) % 2; if (!dark) return ""; return i === 28 ? "" : r < 2 || i === 17 || i === 19 || i === 26 ? "blue" : r > 5 || i === 44 || i === 46 || i === 37 ? "red" : ""; }, o.open, "chk"); },
    // Un cartón de cinco por cinco, con marcadores.
    bingo: function (o) {
      var at = { 1: 0, 8: 1, 15: 2, 23: 3 }, on = [6, 12, 18];
      return '<div class="mbingo"><b>Bingo</b><div class="mgrid" style="grid-template-columns:repeat(5,minmax(0,1fr))">' + times(25, function (i) { return on.indexOf(i) >= 0 ? '<span class="on"></span>' : at[i] !== undefined && o.open[at[i]] ? im(o.open[at[i]].img) : OFF; }) + "</div></div>";
    },
    // Una cadena que dobla.
    dominoes: function (o) { return '<div class="mdom">' + o.open.map(function (c) { return "<div>" + im(c.img) + im(c.img2) + "</div>"; }).join("") + '<div class="off">' + OFF + OFF + "</div></div>"; },
    // Una mano de cartas con la gruñona.
    oldmaid: function (o) {
      var l = o.open.slice().sort(function (a, b) { return !!a.label - !!b.label; });
      return fan(['<div class="mcard mback">' + OFF + "</div>"].concat(l.map(function (c) { return '<div class="mcard round' + (c.label ? " grump" : "") + '">' + im(c.img) + (c.label ? "<b>Grumpy</b>" : "") + "</div>"; })));
    },
    // Las cuatro iguales de un lado, y a quién pedirle el resto.
    gofish: function (o) {
      return '<div class="mfish">' + fan([0, 1, 2, 3].map(function () { return '<div class="mcard round">' + im(o.open[0].img) + "</div>"; }), "tight") + '<p class="mwin">All 4. Keep them!</p><p class="mask">Do you have one of these?</p><div class="mrow">' + o.open.slice(1).map(function (c) { return '<div class="mcard round">' + im(c.img) + "</div>"; }).join("") + "</div></div>";
    },
    cards: function (o) { return fan(o.open.map(function (c) { return c.svg; })); },
    // Dos en la mano, el resto en la mesa y las fichas.
    poker: function (o) {
      return '<div class="mpoker"><div class="mrow">' + o.open.slice(2).map(function (c) { return "<div>" + c.svg + "</div>"; }).join("") + times(3, function () { return '<div class="mcard mback">' + OFF + "</div>"; }) + "</div>" +
        '<div class="mhand">' + fan(o.open.slice(0, 2).map(function (c) { return c.svg; }), "pair") + '<div class="mchips" aria-hidden="true">' + ["#d1361c", "#2457d6", "#11785a", "#2e2b33"].map(function (c, i) { return '<span style="--c:' + c + ";--h:" + (46 + i % 3 * 16) + 'px"></span>'; }).join("") + "</div></div></div>";
    },
    // La pila en el centro y la mano abajo.
    crazy: function (o) { return '<div class="mcrazy"><div class="mrow"><div class="mcard mback">' + OFF + "</div><div>" + o.open[0].svg + "</div></div>" + fan(o.open.slice(1).map(function (c) { return c.svg; })) + "</div>"; },
    couplecards: function (o) { return '<div class="mduo"><div>' + fan(o.open.slice(0, 2).map(function (c) { return c.svg; }), "pair") + "<b>" + esc(o.names[0]) + "</b></div><div>" + fan(o.open.slice(2).map(function (c) { return c.svg; }), "pair") + "<b>" + esc(o.names[1]) + "</b></div></div>"; },
    // Una para actuar contra el reloj y tres más.
    charades: function (o) { return '<div class="mact">' + textCard(o.open[0], "", "Act it out. No words!") + '<div class="mclock" aria-hidden="true"><b>1:00</b></div><div class="mrow">' + o.open.slice(1).map(function (c) { return textCard(c); }).join("") + "</div></div>"; },
    // Dos pilas: verdad y reto.
    spicy: function (o) {
      return '<div class="mtruth">' + ["Truth", "Dare"].map(function (k) {
        var mine = o.open.filter(function (c) { return c.label === k; });
        return '<div class="' + k.toLowerCase() + '"><b>' + k + "</b>" + (mine.length ? mine.map(function (c) { return textCard(c); }).join("") : '<div class="mtext off">' + OFF + "</div>") + "</div>";
      }).join("") + "</div>";
    },
    // Confesiones y manos levantadas.
    never: function (o) {
      var hand = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 13V6a1.500 1.500 0 0 1 3 0v5-7a1.500 1.500 0 0 1 3 0v7-6a1.500 1.500 0 0 1 3 0v7-3a1.500 1.500 0 0 1 3 0v6c0 4-2.500 7-6.500 7-3 0-4.700-1.300-6-3.600L4 14.500a1.500 1.500 0 0 1 2.600-1.500z"/></svg>';
      return '<ul class="mnever">' + o.open.map(function (c, i) { return "<li><p>" + esc(c.text) + '</p><span class="h' + [2, 0, 1, 2][i] + '">' + hand + hand + "</span></li>"; }).join("") + "</ul>";
    },
    // Pregunta y lugar para la respuesta.
    knowme: function (o) { return '<ul class="mknow">' + o.open.map(function (c, i) { return "<li><p>" + esc(c.text) + "</p><span>" + ["I say...", "Right! Keep it", "I say...", "Wrong this time"][i] + "</span></li>"; }).join("") + "</ul>"; },
    // Talonario de cupones.
    coupons: function (o) { return '<ul class="mcoupon">' + o.open.map(function (c, i) { return "<li><b>No. " + (i + 1) + "</b><p>" + esc(c.text) + "</p></li>"; }).join("") + "</ul>"; },
  };

  // ---------- la familia inventada ----------
  function f(i, label, team) { return { img: Avatars.realSrc(i, true), label: label || "", team: team }; }
  function d(i, label) { return { img: Avatars.realSrc(i), label: label }; }
  function t(text, label) { return { text: text, label: label || "" }; }
  function np(kind, list, src) { return list.map(function (x) { return { svg: Naipes[kind](x[0], x[1], src ? src[x[2]] : Avatars.realSrc(x[2])) }; }); }
  var DEMO = {
    "whos-who": function () { return [d(0, "Grandma"), d(1, "Dad"), d(2, "Lucy"), d(4, "Jay")]; },
    timeline: function () { return [f(0, "1974"), f(1, "1988"), t("First steps on the Moon", "1969"), f(2, "2012")]; },
    trivia: function () { return [d(1, "Dad"), d(0, "Grandma"), d(2, "Lucy"), d(4, "Jay")]; },
    board: function () { return [t("Grandma Rose's house", "Grandma's house"), t("Lake Tahoe", "Best trip"), t("The old diner", "Favorite restaurant"), t("Maple Street", "Our first home")]; },
    goose: function () { return [t("Dad burned the pancakes", "Go back 2"), t("The week at the lake", "Go forward 3"), t("Uncle Sam missed the exit twice", "Miss a turn"), t("Leo scored his first goal", "Go forward 4")]; },
    ludo: function () { return [t("Dad burned the pancakes", "Go back 2"), t("The week at the lake", "Go forward 3"), t("Six hours with no radio", "Miss a turn"), t("Grandma danced on the table", "Roll again")]; },
    snakes: function () { return [t("Mia rode her bike alone", "Climb up"), t("Leo drew on the wall", "Slide down"), t("Zoe read to the class", "Climb up"), t("Flour all over the kitchen", "Slide down")]; },
    match: function () { return [f(0), f(4), f(5), f(3)]; },
    tictactoe: function () { return [f(4, "", "red"), f(5, "", "red"), f(0, "", "blue"), f(3, "", "blue")]; },
    bingo: function () { return [f(0), f(4), f(5), f(3)]; },
    dominoes: function () { return [[0, 4], [4, 2], [2, 1], [1, 0]].map(function (x) { return { img: Avatars.realSrc(x[0], true), img2: Avatars.realSrc(x[1], true) }; }); },
    oldmaid: function () { return [f(0), f(4), f(5), f(1, "The grumpy one")]; },
    gofish: function () { return [f(0), f(4), f(5), f(3)]; },
    cards: function () { return np("poker", [["A", "s", 0], ["10", "h", 4], ["7", "d", 2], ["K", "c", 1]]); },
    poker: function () { return np("poker", [["K", "h", 4], ["A", "d", 2], ["Q", "s", 0], ["8", "c", 1]]); },
    crazy: function () { return np("crazy", [["7", 0, 0], ["Skip", 1, 4], ["+2", 2, 2], ["4", 3, 1]]); },
    couplecards: function () { return np("poker", [["K", "h", 0], ["A", "d", 0], ["Q", "s", 1], ["7", "c", 1]], Avatars.PAIR); },
    charades: function () { return [t("Dad looking for his keys"), t("Grandma on the phone"), t("Leo's goal dance"), t("Mom and the spider")]; },
    spicy: function () { return [t("Alex, say the first thing you noticed about Sam.", "Truth"), t("Slow dance for one full song.", "Dare"), t("Sam, what should Alex wear more often?", "Truth"), t("Look into each other's eyes for 30 seconds.", "Dare")]; },
    never: function () { return [t("Never have I ever hidden a snack from Sam."), t("Never have I ever read Alex's messages."), t("Never have I ever kept a gift from an ex."), t("Never have I ever watched our show without Sam.")]; },
    knowme: function () { return [t("What is Alex's dream trip?"), t("Which song makes Sam sing out loud?"), t("Who was Alex's first crush?"), t("What is Sam most afraid of?")]; },
    coupons: function () { return [t("Breakfast in bed, made by Sam."), t("A long hug. No questions."), t("Movie night. Alex picks."), t("One morning to sleep late.")]; },
  };
  DEMO.four = DEMO.checkers = DEMO.tictactoe;
  var COUPLE = ["couplecards"];
  function demo(game) { return { open: DEMO[game](), family: "The Fergusons", names: COUPLE.indexOf(game) >= 0 ? ["Sam", "Alex"] : ["Grandma", "Dad", "Lucy", "Jay"], qs: ["Who is always late?", "Who tells the worst jokes?"] }; }

  function html(game, o) { return '<div class="mu mu-' + game + '">' + DRAW[game](o) + "</div>"; }
  window.Muestra = { has: function (game) { return !!DRAW[game]; }, html: html, demo: demo };
})();
