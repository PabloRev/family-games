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
  function shadow() { return '<defs><filter id="sh' + n + '" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#1b1f3b" flood-opacity=".22"/></filter></defs>'; }
  // Carta con avatar y nombre o año abajo.
  function card(x, y, w, rot, k, label, color) {
    var h = w * 1.32, id = "sh" + n;
    var out = shadow() + '<g transform="rotate(' + rot + " " + (x + w / 2) + " " + (y + h / 2) + ')" filter="url(#' + id + ')">';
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
    home: function () {
      var out = bg();
      out += photo(16, 30, 160, -6, 0) + card(170, 18, 74, -6, 0, "Grandma") + card(250, 26, 74, 7, 4, "Leo");
      out += box(30, 196, 150, 56, "Who's Who", "The Fergusons", -4) + box(210, 206, 150, 56, "Trivia", "The Fergusons", 3);
      out += card(320, 104, 66, 10, 5, "2009", "#2d6bff");
      return wrap(out);
    },
  };

  function svg(id) { return (ART[id] || ART.home)(); }
  window.Art = { svg: svg, card: card, av: av };
})();
