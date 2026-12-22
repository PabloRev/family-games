// Dibuja las cartas con caras: mazo de póker y Crazy Family. Todo es SVG de 300 x 420, sin letras de palos (en el celular salen como emoji).
// Naipes.poker(valor, palo, src, propia)   valor: "A", "5", "7", "8", "10", "J", "Q", "K"   palo: "s", "h", "d", "c"
// Naipes.crazy(valor, color, src, propia)  valor: "0" a "9", "Skip", "Turn", "+2", "Wild"   color: 0 a 3   (Wild: src es una lista de 4)
// propia = foto del cliente: se usa entera. Los personajes nuestros se acercan un poco para que la cara llene el círculo.
(function () {
  var n = 0, RED = "#c8262b", INK = "#26232e";
  var SUIT = {
    s: { name: "Spades", color: INK, d: "M12 1.5C9.5 6.5 3 9.6 3 14.6a4.6 4.6 0 0 0 7.6 3.5c-.2 1.900-1.100 3.300-2.600 4.400h8c-1.500-1.100-2.400-2.500-2.600-4.400A4.600 4.600 0 0 0 21 14.600c0-5-6.500-8.100-9-13.100z" },
    h: { name: "Hearts", color: RED, d: "M12 21.500C5 15.800 2.500 12.200 2.500 8.300A5 5 0 0 1 12 6.500a5 5 0 0 1 9.500 1.800c0 3.900-2.500 7.500-9.500 13.200z" },
    d: { name: "Diamonds", color: RED, d: "M12 1.500L20 12l-8 10.500L4 12z" },
    c: { name: "Clubs", color: INK, d: "M12 1.800a4.600 4.600 0 0 1 3.700 7.400 4.700 4.700 0 1 1-2.500 8c.300 2.200 1.200 4 2.800 5.300H8c1.600-1.300 2.500-3.100 2.800-5.300a4.700 4.700 0 1 1-2.500-8A4.600 4.600 0 0 1 12 1.800z" },
  };
  var NAMES = { A: "Ace", J: "Jack", Q: "Queen", K: "King" };
  var CROWN = {
    K: '<path d="M4 34L0 8l14 11L30 2l16 17L60 8l-4 26z" fill="#f2b632" stroke="#9a6a08" stroke-width="2"/><circle cx="30" cy="24" r="4" fill="#c8262b"/><circle cx="15" cy="27" r="3" fill="#0f7a5a"/><circle cx="45" cy="27" r="3" fill="#0f7a5a"/>',
    Q: '<path d="M4 34C8 18 18 22 20 12c4 8 6 8 10-6 4 14 6 14 10 6 2 10 12 6 16 22z" fill="#f2b632" stroke="#9a6a08" stroke-width="2"/><circle cx="30" cy="22" r="4" fill="#7b4fa3"/>',
    J: '<path d="M6 34C4 14 20 6 38 10c14 3 18 12 16 24z" fill="#d94e18" stroke="#8c2f0a" stroke-width="2"/><path d="M44 12C54-6 62 0 58 10 55 18 48 18 44 12z" fill="#0f7a5a"/><rect x="4" y="29" width="52" height="6" rx="3" fill="#f2b632"/>',
  };
  var L = 81, C = 150, R = 219;
  var AT = {
    5: [[L, 14], [R, 14], [C, 50], [L, 86], [R, 86]],
    7: [[L, 14], [R, 14], [C, 32], [L, 50], [R, 50], [L, 86], [R, 86]],
    8: [[L, 14], [R, 14], [C, 32], [L, 50], [R, 50], [C, 68], [L, 86], [R, 86]],
    10: [[L, 11], [R, 11], [C, 24], [L, 37], [R, 37], [L, 63], [R, 63], [C, 76], [L, 89], [R, 89]],
  };
  var COLORS = [{ name: "Orange", c: "#d94e18" }, { name: "Green", c: "#11785a" }, { name: "Purple", c: "#6d45a0" }, { name: "Blue", c: "#1f62b8" }];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function glyph(k, x, y, w, color) { return '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '" viewBox="0 0 24 24"><path d="' + SUIT[k].d + '" fill="' + (color || SUIT[k].color) + '"/></svg>'; }
  function text(t, x, y, size, color) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-weight="700" font-size="' + size + '" fill="' + color + '">' + t + "</text>"; }
  function image(src, x, y, w) { return '<image href="' + esc(src) + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '" preserveAspectRatio="xMidYMid slice"/>'; }
  // Cara en un círculo de centro 0,0.
  function round(src, r, line, color, own, zoom) {
    var id = "nr" + (++n), w = 2 * r * (own ? 1 : zoom);
    return '<clipPath id="' + id + '"><circle r="' + r + '"/></clipPath><circle r="' + r + '" fill="#fee2d4"/><g clip-path="url(#' + id + ')">' + image(src, -w / 2, own ? -r : -r - w * 0.04, w) + '</g><circle r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + line + '"/>';
  }
  function wrap(label, inner) { return '<svg class="naipe" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 420" role="img" aria-label="' + esc(label) + '"><rect x="1" y="1" width="298" height="418" rx="18" fill="#fff" stroke="#efdccf" stroke-width="2"/>' + inner + "</svg>"; }
  function twice(id, inner) { return '<g id="' + id + '">' + inner + '</g><use href="#' + id + '" transform="rotate(180 150 210)"/>'; }

  function pokerName(v, k) { return (NAMES[v] || v) + " of " + SUIT[k].name.toLowerCase(); }
  function poker(v, k, src, own) {
    var s = SUIT[k], id = "np" + (++n), out = twice(id + "i", text(v, 30, 42, v === "10" ? 31 : 35, s.color) + glyph(k, 16, 50, 28));
    if (v === "A") out += '<g transform="translate(150 196)">' + round(src, 100, 5, s.color, own, 1.18) + "</g>" + glyph(k, 126, 310, 48);
    else if (CROWN[v]) {
      var clip = '<clipPath id="' + id + 'c"><rect x="48" y="34" width="204" height="176"/></clipPath><rect x="48" y="34" width="204" height="352" rx="12" fill="#fee2d4"/>';
      out += clip + twice(id + "h", '<g clip-path="url(#' + id + 'c)">' + image(src, own ? 48 : 47, own ? 34 : 52, own ? 204 : 206) + '<svg x="108" y="33" width="88" height="58" viewBox="0 -6 64 42">' + CROWN[v] + "</svg></g>");
      out += '<path d="M48 210H252" stroke="' + s.color + '" stroke-width="3"/><rect x="48" y="34" width="204" height="352" rx="12" fill="none" stroke="' + s.color + '" stroke-width="3"/><circle cx="150" cy="210" r="21" fill="#fff" stroke="' + s.color + '" stroke-width="3"/>' + glyph(k, 137, 197, 26);
    } else {
      out += '<defs><g id="' + id + 'p">' + round(src, v === "10" ? 28 : 33, 2.5, s.color, own, 1.5) + "</g></defs>";
      AT[v].forEach(function (p) { out += '<use href="#' + id + 'p" x="' + p[0] + '" y="' + (34 + p[1] * 3.52).toFixed(1) + '"/>'; });
    }
    return wrap(pokerName(v, k), out);
  }

  function crazyName(v, k) { return v === "Wild" ? "Wild card" : COLORS[k].name + " " + v; }
  function crazy(v, k, src, own) {
    var id = "nc" + (++n), out = "";
    if (v === "Wild") {
      [[85, 125], [215, 125], [85, 295], [215, 295]].forEach(function (p, i) {
        out += '<rect x="' + (p[0] - 65) + '" y="' + (p[1] - 85) + '" width="130" height="170" fill="' + COLORS[i].c + '"/><g transform="translate(' + p[0] + " " + p[1] + ')">' + round(src[i % src.length], 52, 5, "#fff", own, 1.3) + "</g>";
      });
      return wrap("Wild card", out + '<rect x="80" y="184" width="140" height="52" rx="26" fill="#fff"/>' + text("Wild", 150, 221, 34, INK));
    }
    var c = COLORS[k].c, word = v.length > 1;
    out = '<rect x="16" y="16" width="268" height="388" rx="14" fill="' + c + '"/>' + twice(id + "i", text(v, word ? 66 : 46, word ? 58 : 68, word ? 32 : 50, "#fff"));
    out += '<g transform="translate(150 210)">' + round(src, 96, 7, "#fff", own, 1.2) + "</g>";
    return wrap(crazyName(v, k), out + '<rect x="' + (word ? 98 : 116) + '" y="282" width="' + (word ? 104 : 68) + '" height="56" rx="28" fill="#fff"/>' + text(v, 150, 322, word ? 34 : 42, c));
  }

  window.Naipes = {
    SUIT: SUIT, COLORS: COLORS, poker: poker, crazy: crazy, pokerName: pokerName, crazyName: crazyName,
    icon: function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + SUIT[k].d + '" fill="' + SUIT[k].color + '"/></svg>'; },
  };
})();
