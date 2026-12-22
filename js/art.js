// Ilustraciones de cada juego (SVG), armadas con los avatares inventados de avatars.js.
// Art.svg(id) devuelve un dibujo 400x300 que escala a cualquier tamaño.
(function () {
  var F = Avatars.FAMILY;
  var n = 0;

  function av(k, x, y, w) {
    var t = Object.assign({}, F[k % F.length].t, { id: "art" + (n++) });
    return Avatars.make(t).replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">', '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '" viewBox="0 0 200 200">');
  }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function shadow() { n++; return '<defs><filter id="sh' + n + '" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#1b1f3b" flood-opacity=".22"/></filter></defs>'; }
  // Carta con avatar y nombre o año abajo.
  function card(x, y, w, rot, k, label, color) {
    var h = w * 1.32, defs = shadow(), id = "sh" + n;
    var out = defs + '<g transform="rotate(' + rot + " " + (x + w / 2) + " " + (y + h / 2) + ')" filter="url(#' + id + ')">';
    out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + w * 0.09 + '" fill="#fff"/>';
    out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + w * 0.07 + '" rx="' + w * 0.04 + '" fill="' + (color || "#f4662b") + '"/>';
    out += av(k, x + w * 0.07, y + w * 0.12, w * 0.86);
    if (label) out += '<text x="' + (x + w / 2) + '" y="' + (y + h - w * 0.1) + '" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-weight="700" font-size="' + w * 0.16 + '" fill="#1b1f3b">' + esc(label) + "</text>";
    return out + "</g>";
  }
  function box(x, y, w, h, small, big, rot) {
    return shadow() + '<g transform="rotate(' + (rot || 0) + " " + (x + w / 2) + " " + (y + h / 2) + ')" filter="url(#sh' + n + ')"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12" fill="#e8541c"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h / 2 + '" rx="12" fill="#f4662b"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + h * 0.4) + '" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="' + h * 0.17 + '" letter-spacing="1.5" fill="#fff" opacity=".9">' + esc(small.toUpperCase()) + "</text>" +
      '<text x="' + (x + w / 2) + '" y="' + (y + h * 0.78) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="' + h * 0.3 + '" fill="#fff">' + esc(big) + "</text></g>";
  }
  function bg(c) { return '<rect width="400" height="300" fill="' + (c || "#fff2ea") + '"/><circle cx="350" cy="40" r="70" fill="#fff" opacity=".5"/><circle cx="30" cy="280" r="60" fill="#fff" opacity=".45"/>'; }
  function wrap(inner) { n = n; return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img">' + inner + "</svg>"; }

  function photo(x, y, w, rot, seed) {
    var h = w * 0.75, s = Avatars.groupSVG(seed, 6).replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">', '<svg x="' + (x + 6) + '" y="' + (y + 6) + '" width="' + (w - 12) + '" height="' + (h - 12) + '" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">');
    // ids de los avatares de la foto grupal no se repiten porque groupSVG usa seed + índice.
    return shadow() + '<g transform="rotate(' + rot + " " + (x + w / 2) + " " + (y + h / 2) + ')" filter="url(#sh' + n + ')"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="#fff"/>' + s + "</g>";
  }

  function tile(x, y, w, rot, color, inner) { return shadow() + '<g transform="rotate(' + rot + " " + (x + w / 2) + " " + (y + w / 2) + ')"><rect filter="url(#sh' + n + ')" x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '" rx="' + Math.min(14, w * 0.14) + '" fill="' + color + '"/>' + inner + "</g>"; }
  function tall(x, y, rot, color, inner) { return shadow() + '<g transform="rotate(' + rot + " " + (x + 55) + " " + (y + 80) + ')"><rect filter="url(#sh' + n + ')" x="' + x + '" y="' + y + '" width="110" height="160" rx="13" fill="' + color + '"/>' + inner + "</g>"; }
  function disc(cx, cy, r, k, color) { var id = "d" + n; return '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 3) + '" fill="' + color + '"/><clipPath id="' + id + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 1) + '"/></clipPath><g clip-path="url(#' + id + ')">' + av(k, cx - r, cy - r, r * 2) + "</g>"; }
  function dice(x, y, rot) { return tile(x - 20, y - 20, 40, rot, "#fff", [[-9, -9], [0, 0], [9, 9]].map(function (p) { return '<circle cx="' + (x + p[0]) + '" cy="' + (y + p[1]) + '" r="4" fill="#1b1f3b"/>'; }).join("")); }

  function naipe(x, y, w, rot, svg) {
    var h = w * 1.4;
    return shadow() + '<g transform="rotate(' + rot + " " + (x + w / 2) + " " + (y + h / 2) + ')" filter="url(#sh' + n + ')">' + svg.replace("<svg ", '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" ') + "</g>";
  }
  function poker(v, k, i) { return Naipes.poker(v, k, Avatars.realSrc(i)); }
  function crazy(v, k, i) { return Naipes.crazy(v, k, Avatars.realSrc(i)); }
  function face(i, cx, cy, r, color, line) {
    var id = "fc" + (n++), w = r * 2.6;
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + line) + '" fill="' + color + '"/><clipPath id="' + id + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/></clipPath><g clip-path="url(#' + id + ')"><image href="' + Avatars.realSrc(i) + '" x="' + (cx - w / 2) + '" y="' + (cy - r - w * 0.04) + '" width="' + w + '" height="' + w + '"/></g>';
  }
  function chip(x, y, color) { return '<ellipse cx="' + x + '" cy="' + (y + 6) + '" rx="27" ry="13" fill="' + color + '"/><ellipse cx="' + x + '" cy="' + (y + 6) + '" rx="27" ry="13" fill="#000" opacity=".28"/><ellipse cx="' + x + '" cy="' + y + '" rx="27" ry="13" fill="' + color + '"/><ellipse cx="' + x + '" cy="' + y + '" rx="17" ry="8" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>'; }
  function grid8() { for (var i = 0, o = ""; i < 64; i++) if ((i + Math.floor(i / 8)) % 2) o += '<rect x="' + (84 + (i % 8) * 30) + '" y="' + (26 + Math.floor(i / 8) * 30) + '" width="30" height="30" fill="#e9c3a8"/>'; return o; }
  function words(x, y, rot, color, lines, ink) { return tall(x, y, rot, color, '<g font-family="Fredoka,sans-serif" font-weight="600" font-size="20" fill="' + (ink || "#fff") + '" text-anchor="middle">' + lines.map(function (t, i) { return '<text x="' + (x + 55) + '" y="' + (y + 62 + i * 25) + '">' + t + "</text>"; }).join("") + "</g>"); }

  // Puzzle que encastra. open = piezas a la vista (null = todas). Las tapadas llevan "?".
  function jigsaw(src, cols, rows, open, bare, top) {
    var cw = cols > rows ? 100 : 118, ch = cols > rows ? 118 : 100, W = cols * cw, H = rows * ch, id = "jg" + (n++), out = "";
    // Borde de (x0,y0) a (x1,y1) con una lengüeta hacia un lado. s = 0: borde recto.
    function edge(x0, y0, x1, y1, s) {
      if (!s) return "L" + x1 + " " + y1;
      var dx = x1 - x0, dy = y1 - y0, k = 22 / 0.22 * s, len = Math.hypot(dx, dy), nx = -dy / len * k, ny = dx / len * k;
      function p(t, h) { return (x0 + dx * t + nx * h).toFixed(1) + " " + (y0 + dy * t + ny * h).toFixed(1); }
      return "C" + p(0.3, 0) + " " + p(0.44, -0.05) + " " + p(0.4, 0.07) + "C" + p(0.32, 0.2) + " " + p(0.42, 0.24) + " " + p(0.5, 0.24) + "C" + p(0.58, 0.24) + " " + p(0.68, 0.2) + " " + p(0.6, 0.07) + "C" + p(0.56, -0.05) + " " + p(0.7, 0) + " " + p(1, 0);
    }
    function sg(a) { return a % 2 ? 1 : -1; }
    for (var i = 0; i < cols * rows; i++) {
      var c = i % cols, r = Math.floor(i / cols), x = c * cw, y = r * ch, on = !open || open.indexOf(i) >= 0;
      var d = "M" + x + " " + y + edge(x, y, x + cw, y, r ? sg(c + r) : 0) + edge(x + cw, y, x + cw, y + ch, c < cols - 1 ? sg(c + r) : 0) + edge(x + cw, y + ch, x, y + ch, r < rows - 1 ? -sg(c + r + 1) : 0) + edge(x, y + ch, x, y, c ? -sg(c - 1 + r) : 0) + "Z";
      out += '<path d="' + d + '" fill="' + (on ? "none" : "#f6dccd") + '" stroke="#fff" stroke-width="3.500"/>' + (on ? "" : '<text x="' + (x + cw / 2) + '" y="' + (y + ch / 2 + 13) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="36" fill="#a8441c">?</text>');
    }
    var inner = '<clipPath id="' + id + '"><rect width="' + W + '" height="' + H + '" rx="8"/></clipPath><g clip-path="url(#' + id + ')"><image href="' + esc(src).replace(/"/g, "&quot;") + '" width="' + W + '" height="' + H + '" preserveAspectRatio="xMidY' + (top ? "Min" : "Mid") + ' slice"/>' + out + "</g>";
    return bare ? inner : '<svg class="jig" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Puzzle">' + inner + "</svg>";
  }

  var ART = {
    "whos-who": function () {
      return wrap(bg() + photo(18, 46, 190, -5, 0) + card(210, 22, 78, -7, 0, "Grandma") + card(296, 30, 78, 6, 4, "Leo") + card(222, 132, 78, 4, 5, "Mia") + card(306, 140, 78, -4, 2, "Mom") + box(46, 214, 196, 66, "Who's Who", "The Fergusons", 0));
    },
    timeline: function () {
      var out = bg("#eaf4ff") + '<path d="M20 196 H380" stroke="#1b1f3b" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 12"/>';
      var yrs = [["1978", 0], ["1994", 3], ["2009", 4], ["2021", 5]];
      yrs.forEach(function (y, i) {
        var x = 22 + i * 92;
        out += '<circle cx="' + (x + 39) + '" cy="196" r="9" fill="#e8541c" stroke="#fff" stroke-width="3"/>';
        out += card(x, 40 + (i % 2) * 14, 78, i % 2 ? 4 : -4, y[1], y[0], "#2d6bff");
      });
      return wrap(out + box(120, 222, 160, 60, "Timeline", "The Fergusons"));
    },
    trivia: function () {
      var out = bg("#fff6d6");
      out += shadow() + '<g filter="url(#sh' + n + ')"><rect x="36" y="30" width="230" height="170" rx="18" fill="#1b1f3b"/></g>';
      out += '<text x="56" y="66" font-family="Nunito,sans-serif" font-weight="800" font-size="13" letter-spacing="1.5" fill="#ffb800">QUESTION 17</text>';
      out += '<text x="56" y="100" font-family="Fredoka,sans-serif" font-weight="600" font-size="25" fill="#fff">Who is always</text><text x="56" y="130" font-family="Fredoka,sans-serif" font-weight="600" font-size="25" fill="#fff">late to dinner?</text>';
      [[3, 56], [7, 122], [1, 188]].forEach(function (a, i) {
        out += '<circle cx="' + (a[1] + 22) + '" cy="168" r="24" fill="#fff"/>' + av(a[0], a[1] - 2, 142, 48);
        if (i === 1) out += '<circle cx="' + (a[1] + 40) + '" cy="150" r="10" fill="#19a974"/><path d="M' + (a[1] + 35) + " 150 l4 4 l7 -8\" stroke=\"#fff\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/>";
      });
      out += card(286, 46, 86, 8, 7, "Uncle Sam", "#ffb800");
      return wrap(out + box(150, 222, 180, 60, "Trivia", "The Fergusons", -2));
    },
    board: function () {
      var out = bg("#e6f7ee"), cols = ["#f4662b", "#2d6bff", "#ffb800", "#19a974", "#ef3e6b", "#8b5cf6"];
      out += shadow() + '<g filter="url(#sh' + n + ')" transform="rotate(-6 200 150)"><rect x="70" y="24" width="252" height="252" rx="16" fill="#fff"/>';
      var s = 36, x0 = 70, y0 = 24, k = 0;
      for (var i = 0; i < 7; i++) {
        [[x0 + i * s, y0], [x0 + 6 * s, y0 + i * s], [x0 + (6 - i) * s, y0 + 6 * s], [x0, y0 + (6 - i) * s]].forEach(function (p) {
          out += '<rect x="' + (p[0] + 2) + '" y="' + (p[1] + 2) + '" width="' + (s - 4) + '" height="' + (s - 4) + '" rx="6" fill="' + cols[k++ % cols.length] + '" opacity=".9"/>';
        });
      }
      out += '<text x="196" y="132" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="22" fill="#1b1f3b">The Fergusons</text>';
      out += '<text x="196" y="156" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="11" letter-spacing="1.5" fill="#e8541c">FAMILY BOARD GAME</text>';
      out += '<path d="M150 200 l16 -14 l16 14 v16 h-32 z" fill="#ffb800"/><rect x="161" y="204" width="10" height="12" fill="#fff"/><circle cx="232" cy="200" r="13" fill="#ffd34d"/><path d="M212 220 q20 -10 40 0" stroke="#2d6bff" stroke-width="4" fill="none"/></g>';
      out += av(4, 18, 168, 76) + av(5, 306, 30, 76);
      out += shadow() + '<g filter="url(#sh' + n + ')" transform="rotate(12 340 236)"><rect x="318" y="214" width="44" height="44" rx="9" fill="#fff"/><circle cx="330" cy="226" r="4" fill="#1b1f3b"/><circle cx="350" cy="246" r="4" fill="#1b1f3b"/><circle cx="340" cy="236" r="4" fill="#1b1f3b"/></g>';
      return wrap(out);
    },
    match: function () {
      var out = bg("#e6f7ee"), k = [0, -1, 4, -1, 4, -1, -1, 0];
      k.forEach(function (f, i) {
        var x = 36 + (i % 4) * 84, y = 58 + Math.floor(i / 4) * 92, r = [-4, 3, -2, 5, 4, -3, 2, -5][i];
        if (f >= 0) out += tile(x, y, 76, r, "#fff", av(f, x + 5, y + 5, 66));
        else out += tile(x, y, 76, r, "#f4662b", '<text x="' + (x + 38) + '" y="' + (y + 51) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="36" fill="#fff" opacity=".85">?</text>');
      });
      return wrap(out);
    },
    tictactoe: function () {
      var out = bg("#eaf4ff") + tile(80, 30, 240, -3, "#fff", ""), at = [[0, 0, 0], [1, 4, 1], [2, 5, 0], [4, 2, 0], [6, 3, 1], [8, 0, 0]];
      for (var i = 0; i < 9; i++) out += '<rect x="' + (91 + (i % 3) * 75) + '" y="' + (41 + Math.floor(i / 3) * 75) + '" width="69" height="69" rx="10" fill="#fbe9dd" transform="rotate(-3 200 150)"/>';
      at.forEach(function (a) { out += disc(126 + (a[0] % 3) * 75, 76 + Math.floor(a[0] / 3) * 75, 29, a[1], a[2] ? "#2d6bff" : "#e8541c"); });
      return wrap(out + disc(40, 240, 26, 6, "#2d6bff") + disc(362, 236, 26, 7, "#e8541c"));
    },
    four: function () {
      var out = bg("#fff6d6") + shadow() + '<g filter="url(#sh' + n + ')"><rect x="42" y="20" width="316" height="260" rx="18" fill="#fff"/></g>';
      var on = { 35: [0, 0], 36: [1, 1], 37: [4, 0], 38: [5, 0], 39: [2, 1], 30: [3, 1], 31: [0, 0], 24: [5, 0], 29: [7, 1], 23: [2, 1], 32: [6, 1], 17: [4, 0] };
      for (var i = 0; i < 42; i++) {
        var x = 74 + (i % 7) * 42, y = 43 + Math.floor(i / 7) * 43;
        out += on[i] ? disc(x, y, 18, on[i][0], on[i][1] ? "#2d6bff" : "#e8541c") : '<circle cx="' + x + '" cy="' + y + '" r="18" fill="#f1e4da"/>';
      }
      return wrap(out);
    },
    puzzle: function () {
      var out = bg("#eaf4ff"), w = 288, s = 48, x0 = 56, y0 = 30, id = "pz" + n++;
      var pic = Avatars.groupSVG(3, 6).replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">', '<svg x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="192" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">');
      out += shadow() + '<g filter="url(#sh' + n + ')"><rect x="' + (x0 - 5) + '" y="' + (y0 - 5) + '" width="' + (w + 10) + '" height="202" rx="8" fill="#fff"/>' + pic + "</g>";
      out += '<g id="' + id + '" stroke="#fff" stroke-width="3">';
      for (var i = 1; i < 6; i++) out += '<path d="M' + (x0 + i * s) + " " + y0 + 'v192"/>';
      for (i = 1; i < 4; i++) out += '<path d="M' + x0 + " " + (y0 + i * s) + 'h288"/>';
      out += '</g><rect x="' + (x0 + 240) + '" y="' + (y0 + 144) + '" width="48" height="48" fill="#d8e6f5"/><rect x="' + (x0 + 48) + '" y="' + (y0 + 144) + '" width="48" height="48" fill="#d8e6f5"/>';
      return wrap(out + tile(300, 236, 48, 12, "#ffd6c2", "") + tile(110, 240, 48, -14, "#c9f1ee", ""));
    },
    goose: function () {
      var out = bg("#e6f7ee") + tile(74, 14, 262, -3, "#fff", ""), cols = ["#f4662b", "#2d6bff", "#ffb800", "#19a974", "#ef3e6b", "#8b5cf6"], faces = { 4: 0, 13: 4, 22: 5, 33: 3 };
      // Puntos a la misma distancia sobre un espiral, de afuera hacia el centro.
      for (var i = 0, a = 2.4, pts = []; i < 44; i++) { var r = 118 - (a - 2.4) * 5.2; pts.push([205 + Math.cos(a) * r, 145 + Math.sin(a) * r]); a += 24.5 / r; }
      pts.forEach(function (q, i) { if (faces[i] === undefined) out += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="10" fill="' + cols[i % 6] + '"/>'; });
      Object.keys(faces).forEach(function (i) { out += disc(pts[i][0], pts[i][1], 18, faces[i], "#e8541c"); });
      return wrap(out + dice(346, 226, 12));
    },
    ludo: function () {
      var out = bg("#fff6d6") + tile(72, 14, 264, 0, "#fff", ""), c = ["#e8541c", "#2d6bff", "#19a974", "#ffb800"], s = 16;
      [[82, 24], [230, 24], [82, 172], [230, 172]].forEach(function (p, i) { out += '<rect x="' + p[0] + '" y="' + p[1] + '" width="96" height="96" rx="12" fill="' + c[i] + '"/>' + disc(p[0] + 48, p[1] + 48, 36, [0, 3, 4, 5][i], "#fff"); });
      for (var i = 0; i < 6; i++) for (var j = 0; j < 3; j++) {
        var mid = j === 1 && i > 0;
        [[180 + j * s, 24 + i * s, 0], [276 + i * s - 50, 122 + j * s, 1], [180 + j * s, 172 + i * s, 3], [82 + i * s, 122 + j * s, 2]].forEach(function (q) {
          out += '<rect x="' + q[0] + '" y="' + q[1] + '" width="14" height="14" rx="3" fill="' + (mid ? c[q[2]] : "#f1e4da") + '"/>';
        });
      }
      return wrap(out + '<rect x="181" y="122" width="44" height="46" rx="8" fill="#1b1f3b"/>' + dice(350, 228, -10));
    },
    spicy: function () {
      var heart = "M0 26C-34 2-30-24-13-26-4-27 0-19 0-15 0-19 4-27 13-26 30-24 34 2 0 26z";
      var out = bg("#ffe3e3") + tall(66, 58, -9, "#fff", '<path d="' + heart + '" fill="#d6294b" transform="translate(121 138) scale(1.35)"/>');
      out += tall(146, 42, 0, "#d6294b", '<path d="M0-34c14 16 24 26 24 42A24 24 0 0 1-24 8c0-9 5-15 10-20 1 8 5 11 8 11 3-11-1-22 6-33z" fill="#fff" transform="translate(201 126) scale(1.25)"/>');
      return wrap(out + tall(226, 58, 9, "#fff", '<text x="281" y="146" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="28" fill="#d6294b">Dare</text>'));
    },
    jealous: function () {
      var out = bg("#e2f3ea") + tall(76, 48, -7, "#fff", '<path d="M96 146a36 36 0 0 1 72 0" transform="translate(-1 0)" fill="none" stroke="#19a974" stroke-width="13"/><path d="M131 110a36 36 0 0 1 36 36" fill="none" stroke="#e8541c" stroke-width="13"/><path d="M131 146l20-22" stroke="#1b1f3b" stroke-width="6" stroke-linecap="round"/>');
      out += tall(186, 40, 5, "#19a974", '<text x="241" y="146" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="76" fill="#fff">7</text>');
      return wrap(out + '<text x="318" y="250" font-family="Fredoka,sans-serif" font-weight="600" font-size="26" fill="#11785a">of 10</text>');
    },
    cards: function () { return wrap(bg("#eaf4ff") + naipe(28, 62, 122, -13, poker("A", "s", 0)) + naipe(104, 38, 122, -4, poker("7", "d", 2)) + naipe(180, 38, 122, 5, poker("10", "h", 4)) + naipe(254, 62, 122, 14, poker("K", "c", 1))); },
    poker: function () {
      var out = bg("#dcefe4") + naipe(48, 26, 132, -9, poker("K", "h", 4)) + naipe(148, 30, 132, 7, poker("A", "s", 0));
      [["#c8262b", 306, 268, 7], ["#1f62b8", 348, 236, 4], ["#26232e", 262, 274, 3], ["#11785a", 356, 278, 5]].forEach(function (c) { for (var i = 0; i < c[3]; i++) out += chip(c[1], c[2] - i * 8, c[0]); });
      return wrap(out);
    },
    crazy: function () { return wrap(bg("#fff6d6") + naipe(26, 60, 124, -14, crazy("7", 0, 0)) + naipe(98, 38, 124, -5, crazy("Skip", 1, 4)) + naipe(174, 38, 124, 5, crazy("+2", 2, 2)) + naipe(250, 60, 124, 14, Naipes.crazy("Wild", 0, [0, 4, 2, 1].map(function (k) { return Avatars.realSrc(k); })))); },
    bingo: function () {
      var out = bg("#ffe9ef") + tile(42, 22, 252, -3, "#fff", ""), col = ["#d94e18", "#1f62b8", "#11785a", "#6d45a0", "#b4690e"], on = { 0: 0, 3: 4, 6: 2, 8: 1, 11: 4, 13: 0, 15: 1, 18: 2, 21: 0, 24: 4 }, x, y;
      "BINGO".split("").forEach(function (l, i) { out += '<text x="' + (78 + i * 46) + '" y="58" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="30" fill="' + col[i] + '" transform="rotate(-3 168 148)">' + l + "</text>"; });
      out += '<g transform="rotate(-3 168 148)">';
      for (var i = 0; i < 25; i++) {
        x = 57 + (i % 5) * 45; y = 68 + Math.floor(i / 5) * 39;
        out += '<rect x="' + x + '" y="' + y + '" width="42" height="36" rx="6" fill="#fbe9dd"/>';
        if (i === 12) out += '<text x="' + (x + 21) + '" y="' + (y + 24) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="14" fill="#a8441c">FREE</text>';
        else if (on[i] !== undefined) out += face(on[i], x + 21, y + 18, 16, "#fff", 1);
        else out += '<circle cx="' + (x + 21) + '" cy="' + (y + 18) + '" r="6" fill="#f1d3c2"/>';
      }
      return wrap(out + "</g>" + tall(280, 74, 9, "#fff", face(5, 335, 142, 42, "#d94e18", 4) + '<text x="335" y="214" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="24" fill="#1b1f3b">Mia</text>'));
    },
    checkers: function () {
      var out = bg("#eaf4ff") + tile(72, 14, 264, -2, "#fff", grid8()), at = [[1, 0, 1, 0], [3, 0, 1, 1], [5, 0, 1, 0], [0, 1, 1, 1], [4, 1, 1, 0], [3, 2, 1, 1], [2, 3, 0, 4], [5, 4, 0, 2], [0, 5, 0, 2], [4, 5, 0, 4], [1, 6, 0, 4], [3, 6, 0, 2], [5, 6, 0, 4]];
      return wrap(out + '<g transform="rotate(-2 204 146)">' + at.map(function (a) { return face(a[3], 100 + a[0] * 30 + 0, 42 + a[1] * 30, 12, a[2] ? "#1f62b8" : "#d1361c", 4); }).join("") + "</g>" + face(4, 44, 232, 30, "#d1361c", 7) + face(0, 366, 68, 28, "#1f62b8", 7));
    },
    charades: function () {
      var out = bg("#fff6d6") + words(46, 52, -8, "#6d45a0", ["Grandma", "on the", "phone"]) + words(140, 40, 4, "#d94e18", ["Dad", "looking for", "his keys"]);
      return wrap(out + '<g transform="translate(318 150)"><path d="M-34-74h68M-34 74h68" stroke="#a8441c" stroke-width="13" stroke-linecap="round"/><path d="M-26-66c0 44 20 46 20 66s-20 22-20 66h52c0-44-20-46-20-66s20-22 20-66z" fill="#fff" stroke="#e3c3b2" stroke-width="3"/><path d="M-17-30h34c-5 14-13 18-15 28h-4c-2-10-10-14-15-28zM-22 62c2-20 14-24 22-32 8 8 20 12 22 32z" fill="#f2b632"/></g>');
    },
    oldmaid: function () { return wrap(bg("#ffe9ef") + tall(26, 78, -12, "#fff", face(4, 81, 158, 44, "#11785a", 5)) + tall(84, 60, -4, "#fff", face(4, 139, 140, 44, "#11785a", 5)) + tall(186, 54, 3, "#fff", face(2, 241, 134, 44, "#1f62b8", 5)) + tall(262, 70, 11, "#d94e18", face(1, 317, 146, 46, "#fff", 5) + '<path d="M292 112l22 9M342 112l-22 9" stroke="#26232e" stroke-width="7" stroke-linecap="round"/><text x="317" y="220" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="22" fill="#fff">Grumpy</text>')); },
    gofish: function () { return wrap(bg("#dff2f7") + [0, 1, 2, 3].map(function (i) { return tall(36 + i * 52, 66 - [0, 14, 14, 0][i], [-14, -5, 5, 14][i], "#fff", face(0, 91 + i * 52, 146 - [0, 14, 14, 0][i], 42, "#1f7a99", 5)); }).join("") + '<g transform="translate(318 238)"><path d="M-46 0c16-30 56-30 74 0-18 30-58 30-74 0z" fill="#f4662b"/><path d="M24 0l30-20v40z" fill="#d94e18"/><circle cx="-24" cy="-5" r="5" fill="#fff"/><circle cx="-24" cy="-5" r="2.500" fill="#26232e"/></g>'); },
    dominoes: function () {
      function dom(x, y, rot, a, b) { return shadow() + '<g transform="translate(' + x + " " + y + ") rotate(" + rot + ')" filter="url(#sh' + n + ')"><rect x="-68" y="-35" width="136" height="70" rx="12" fill="#fff"/><path d="M0-26V26" stroke="#f1d3c2" stroke-width="3"/>' + face(a, -34, 0, 27, "#fbe9dd", 2) + face(b, 34, 0, 27, "#fbe9dd", 2) + "</g>"; }
      return wrap(bg("#e6f7ee") + dom(88, 82, 0, 0, 4) + dom(228, 82, 0, 4, 2) + dom(333, 114, 90, 2, 1) + dom(265, 218, 0, 5, 1) + dom(110, 206, -8, 5, 0));
    },
    snakes: function () {
      var out = bg("#e6f7ee") + tile(68, 14, 268, 0, "#fff", ""), c = ["#fbe1cf", "#d8ecf6", "#fdf0c4", "#d9f0e1"];
      for (var i = 0; i < 36; i++) out += '<rect x="' + (78 + (i % 6) * 42) + '" y="' + (24 + Math.floor(i / 6) * 42) + '" width="39" height="39" rx="6" fill="' + c[(i + Math.floor(i / 6)) % 4] + '"/>';
      out += '<g stroke="#b4690e" stroke-width="6" stroke-linecap="round"><path d="M104 232L148 84M128 240L172 92"/>' + [0, 1, 2, 3, 4].map(function (i) { return '<path d="M' + (109 + i * 8.800) + " " + (214 - i * 29.600) + 'l24 8" />'; }).join("") + "</g>";
      out += '<path d="M300 60c-60 6-70 44-30 60s30 56-14 60-52 34-30 56" fill="none" stroke="#11785a" stroke-width="17" stroke-linecap="round"/><path d="M300 60c-60 6-70 44-30 60s30 56-14 60-52 34-30 56" fill="none" stroke="#7ec79c" stroke-width="4" stroke-dasharray="3 13" stroke-linecap="round"/><circle cx="303" cy="59" r="13" fill="#11785a"/><circle cx="306" cy="55" r="3" fill="#fff"/>';
      return wrap(out + face(5, 160, 66, 20, "#fff", 4) + face(4, 224, 246, 20, "#fff", 4) + dice(360, 236, 12));
    },
    jigsaw: function () { return wrap(bg("#eaf4ff") + '<svg x="50" y="26" width="300" height="236" viewBox="0 0 600 472">' + jigsaw("img/producto-familia-750.jpg", 6, 4, null, true, true) + "</svg>"); },
    twosided: function () {
      function side(x, y, rot, inner) { return shadow() + '<g transform="rotate(' + rot + " " + (x + 105) + " " + (y + 70) + ')" filter="url(#sh' + n + ')"><rect x="' + x + '" y="' + y + '" width="210" height="140" rx="6" fill="#fff"/>' + inner + [1, 2, 3, 4, 5].map(function (i) { return '<path d="M' + (x + i * 35) + " " + y + 'v140" stroke="#fff" stroke-width="2.500"/>'; }).join("") + [1, 2, 3].map(function (i) { return '<path d="M' + x + " " + (y + i * 35) + 'h210" stroke="#fff" stroke-width="2.500"/>'; }).join("") + "</g>"; }
      var t = '<rect x="164" y="138" width="210" height="140" rx="6" fill="#6d45a0"/><g font-family="Fredoka,sans-serif" font-weight="600" font-size="27" fill="#fff" text-anchor="middle"><text x="269" y="198">Pack your bags.</text><text x="269" y="234">Beach time!</text></g>';
      return wrap(bg("#efe8f7") + side(28, 24, -5, '<image href="img/producto-familia-750.jpg" x="28" y="24" width="210" height="140" preserveAspectRatio="xMidYMin slice"/>') + side(164, 138, 5, t));
    },
    couplecards: function () { return wrap(bg("#ffe3e3") + naipe(54, 34, 142, -9, Naipes.poker("K", "h", Avatars.PAIR[0])) + naipe(196, 34, 142, 9, Naipes.poker("Q", "s", Avatars.PAIR[1]))); },
    never: function () { return wrap(bg("#efe8f7") + words(66, 56, -8, "#6d45a0", ["Never", "have I", "ever..."]) + words(202, 48, 7, "#fff", ["read", "your", "phone"], "#6d45a0")); },
    knowme: function () { return wrap(bg("#e2f3ea") + words(66, 56, -8, "#11785a", ["What is", "my dream", "trip?"]) + words(202, 48, 7, "#fff", ["Japan!", "Too", "easy"], "#11785a")); },
    coupons: function () {
      function coupon(x, y, rot, color, a, b) { return shadow() + '<g transform="rotate(' + rot + " " + (x + 115) + " " + (y + 48) + ')" filter="url(#sh' + n + ')"><path d="M' + x + " " + y + "h230v34a14 14 0 0 0 0 28v34h-230v-34a14 14 0 0 0 0-28z\" fill=\"" + color + '"/><path d="M' + (x + 58) + " " + (y + 8) + 'v80" stroke="#fff" stroke-width="3" stroke-dasharray="4 7"/><path d="M0 20C-22 4-20-12-9-13-3-13 0-9 0-7 0-9 3-13 9-13 20-12 22 4 0 20z" fill="#fff" transform="translate(' + (x + 33) + " " + (y + 45) + ')"/><g font-family="Fredoka,sans-serif" font-weight="600" fill="#fff"><text x="' + (x + 72) + '" y="' + (y + 40) + '" font-size="17">' + a + '</text><text x="' + (x + 72) + '" y="' + (y + 66) + '" font-size="23">' + b + "</text></g></g>"; }
      return wrap(bg("#ffe3e3") + coupon(38, 22, -5, "#d6294b", "This coupon is for", "Breakfast in bed").replace(/font-size="23"/, 'font-size="19"') + coupon(118, 108, 3, "#6d45a0", "This coupon is for", "One long hug").replace(/font-size="23"/, 'font-size="21"') + coupon(52, 190, -3, "#d94e18", "This coupon is for", "No dishes"));
    },
    home: function () {
      var out = bg();
      out += photo(16, 30, 160, -6, 0) + card(170, 18, 74, -6, 0, "Grandma") + card(250, 26, 74, 7, 4, "Leo");
      out += box(30, 196, 150, 56, "Who's Who", "The Fergusons", -4) + box(210, 206, 150, 56, "Trivia", "The Fergusons", 3);
      out += card(320, 104, 66, 10, 5, "2009", "#2d6bff");
      return wrap(out);
    },
  };

  function svg(id) { return (ART[id] || ART.home)(); }
  window.Art = { svg: svg, jigsaw: jigsaw, card: card, av: av };
})();
