// Avatares ilustrados (SVG), estilo personaje de cuento: cabeza grande, ojos con brillo, sombras suaves.
// Se usan en la landing, para invitados del juego y en el modo de prueba. No representan a personas reales.
// Avatars.make(traits) arma uno a partir de rasgos; Avatars.avatarUrl(seed) arma uno al azar.
(function () {
  var SKIN = [["#ffe2cf", "#f2b99b"], ["#f8cfb0", "#e0a07c"], ["#e8b48a", "#c98a60"], ["#c98c5f", "#a66a40"], ["#9c6440", "#7a4a2c"], ["#6e4128", "#4f2c19"]];
  var HAIR = { black: ["#2a2230", "#120d16"], brown: ["#6b4029", "#3f2416"], chestnut: ["#8a4b26", "#5a2d14"], blonde: ["#f0c766", "#c9963a"], red: ["#d4572a", "#9c3415"], grey: ["#d9d9de", "#a4a4ad"], white: ["#f4f4f6", "#c9c9d1"] };
  var EYES = { brown: "#6b3e1f", dark: "#3a2414", blue: "#3d7fd6", green: "#4f9a4f", hazel: "#9a7432" };
  var BG = ["#ffd6c2", "#cfe8ff", "#d8f3d0", "#fff0a8", "#ead6ff", "#c9f1ee", "#ffd2e1"];
  var SHIRT = ["#f4662b", "#2d6bff", "#19a974", "#8b5cf6", "#ffb800", "#ef3e6b", "#1b1f3b"];
  var STYLES = ["short", "swoop", "curly", "long", "pigtails", "bun", "bob", "puffs", "spiky", "afro", "sides", "waves"];

  function rng(seed) {
    var s = (seed * 7919 + 13) % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }

  function randomTraits(seed) {
    var r = rng(seed), style = pick(r, STYLES);
    var hairKeys = ["black", "brown", "chestnut", "blonde", "red", "black", "brown"];
    return {
      skin: Math.floor(r() * SKIN.length), hair: pick(r, hairKeys), style: style, eyes: pick(r, Object.keys(EYES)),
      bg: pick(r, BG), shirt: pick(r, SHIRT), glasses: r() < 0.22, freckles: r() < 0.25,
      acc: style === "long" || style === "bob" ? (r() < 0.3 ? "bow" : r() < 0.2 ? "headband" : null) : style === "short" && r() < 0.18 ? "cap" : null,
      lashes: ["long", "pigtails", "bun", "bob", "puffs", "waves"].indexOf(style) >= 0,
      mouth: r() < 0.7 ? "open" : "smile", id: "a" + seed,
    };
  }

  function make(t) {
    var id = t.id || "a" + Math.floor(Math.random() * 1e9);
    var sk = SKIN[t.skin || 0], hc = HAIR[t.hair] || HAIR.brown, ec = EYES[t.eyes] || EYES.brown;
    var shirt = t.shirt || "#f4662b", bg = t.bg === false ? null : t.bg || "#ffd6c2";
    var p = [];
    var g = function (s) { p.push(s); };
    g('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">');
    g("<defs>");
    g('<radialGradient id="' + id + 'sk" cx="42%" cy="36%" r="70%"><stop offset="0" stop-color="' + sk[0] + '"/><stop offset=".72" stop-color="' + sk[0] + '"/><stop offset="1" stop-color="' + sk[1] + '"/></radialGradient>');
    g('<linearGradient id="' + id + 'hr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + hc[0] + '"/><stop offset="1" stop-color="' + hc[1] + '"/></linearGradient>');
    g('<linearGradient id="' + id + 'sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + shirt + '"/><stop offset="1" stop-color="' + shirt + '" stop-opacity=".78"/></linearGradient>');
    g('<radialGradient id="' + id + 'ir" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".35" stop-color="' + ec + '"/><stop offset="1" stop-color="#1a1210"/></radialGradient>');
    g('<radialGradient id="' + id + 'bl" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff6f7d" stop-opacity=".45"/><stop offset="1" stop-color="#ff6f7d" stop-opacity="0"/></radialGradient>');
    if (bg) g('<radialGradient id="' + id + 'bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>');
    g("</defs>");
    if (bg) { g('<rect width="200" height="200" fill="' + bg + '"/><rect width="200" height="200" fill="url(#' + id + 'bg)"/>'); }

    var H = "url(#" + id + "hr)", S = "url(#" + id + "sk)";
    // pelo de atrás
    if (t.style === "long" || t.style === "waves") g('<path d="M50 96 C44 50 74 30 100 30 C128 30 158 50 150 96 L156 170 C140 182 60 182 44 170 Z" fill="' + H + '"/>');
    if (t.style === "bob") g('<path d="M48 98 C44 52 74 32 100 32 C128 32 156 52 152 98 L154 132 C140 142 60 142 46 132 Z" fill="' + H + '"/>');
    if (t.style === "afro") g('<circle cx="100" cy="80" r="64" fill="' + H + '"/>');
    if (t.style === "puffs") g('<circle cx="52" cy="48" r="26" fill="' + H + '"/><circle cx="148" cy="48" r="26" fill="' + H + '"/>');
    if (t.style === "pigtails") g('<ellipse cx="44" cy="112" rx="15" ry="26" fill="' + H + '" transform="rotate(16 44 112)"/><ellipse cx="156" cy="112" rx="15" ry="26" fill="' + H + '" transform="rotate(-16 156 112)"/><circle cx="54" cy="88" r="6" fill="#ef3e6b"/><circle cx="146" cy="88" r="6" fill="#ef3e6b"/>');
    if (t.style === "bun") g('<circle cx="100" cy="30" r="20" fill="' + H + '"/>');

    // cuerpo
    g('<path d="M34 200 C36 166 62 150 100 150 C138 150 164 166 166 200 Z" fill="url(#' + id + 'sh)"/>');
    g('<path d="M82 151 Q100 168 118 151" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>');
    g('<path d="M86 128 L86 152 Q100 162 114 152 L114 128 Z" fill="' + sk[1] + '"/>');
    // orejas
    g('<ellipse cx="54" cy="104" rx="10" ry="13" fill="' + sk[0] + '"/><ellipse cx="146" cy="104" rx="10" ry="13" fill="' + sk[0] + '"/>');
    g('<ellipse cx="55" cy="105" rx="5" ry="7" fill="' + sk[1] + '" opacity=".6"/><ellipse cx="145" cy="105" rx="5" ry="7" fill="' + sk[1] + '" opacity=".6"/>');
    // cara
    g('<path d="M56 96 C56 58 76 44 100 44 C124 44 144 58 144 96 C144 128 126 146 100 146 C74 146 56 128 56 96 Z" fill="' + S + '"/>');
    // cachetes
    g('<ellipse cx="72" cy="118" rx="13" ry="9" fill="url(#' + id + 'bl)"/><ellipse cx="128" cy="118" rx="13" ry="9" fill="url(#' + id + 'bl)"/>');
    if (t.freckles) g('<g fill="' + sk[1] + '"><circle cx="70" cy="112" r="1.6"/><circle cx="76" cy="115" r="1.6"/><circle cx="66" cy="117" r="1.4"/><circle cx="130" cy="112" r="1.6"/><circle cx="124" cy="115" r="1.6"/><circle cx="134" cy="117" r="1.4"/></g>');
    // ojos
    [82, 118].forEach(function (x) {
      g('<ellipse cx="' + x + '" cy="100" rx="11" ry="13" fill="#fff"/>');
      g('<circle cx="' + (x + 1) + '" cy="102" r="8.5" fill="url(#' + id + 'ir)"/>');
      g('<circle cx="' + (x + 1) + '" cy="102" r="4" fill="#120c0a"/>');
      g('<circle cx="' + (x + 4) + '" cy="98" r="3" fill="#fff"/><circle cx="' + (x - 2) + '" cy="106" r="1.4" fill="#fff" opacity=".85"/>');
      g('<path d="M' + (x - 12) + ' 97 Q' + x + ' 84 ' + (x + 12) + ' 97" fill="none" stroke="#2a1a14" stroke-width="2.6" stroke-linecap="round"/>');
      if (t.lashes) g('<path d="M' + (x + (x < 100 ? -12 : 12)) + ' 97 l' + (x < 100 ? -4 : 4) + ' -4" stroke="#2a1a14" stroke-width="2.2" stroke-linecap="round"/>');
    });
    // cejas
    var bc = t.hair === "grey" || t.hair === "white" ? "#9a9aa3" : hc[1];
    g('<path d="M70 80 Q81 74 92 79" fill="none" stroke="' + bc + '" stroke-width="4.5" stroke-linecap="round"/><path d="M108 79 Q119 74 130 80" fill="none" stroke="' + bc + '" stroke-width="4.5" stroke-linecap="round"/>');
    // nariz
    g('<path d="M95 116 Q100 121 105 116" fill="none" stroke="' + sk[1] + '" stroke-width="3" stroke-linecap="round"/><ellipse cx="99" cy="112" rx="2.4" ry="1.6" fill="#fff" opacity=".5"/>');
    // bigote o barba
    if (t.beard) g('<path d="M66 114 C68 146 88 154 100 154 C112 154 132 146 134 114 C126 132 116 138 100 138 C84 138 74 132 66 114 Z" fill="' + H + '" opacity=".92"/>');
    if (t.mustache) g('<path d="M84 124 C90 118 98 120 100 123 C102 120 110 118 116 124 C110 128 104 127 100 125 C96 127 90 128 84 124 Z" fill="' + H + '"/>');
    // boca
    if (t.mouth === "smile") g('<path d="M88 128 Q100 138 112 128" fill="none" stroke="#8a2f22" stroke-width="3.2" stroke-linecap="round"/>');
    else g('<path d="M86 127 Q100 127 114 127 Q112 142 100 142 Q88 142 86 127 Z" fill="#8a2f22"/><path d="M89 128 L111 128 L110 132 L90 132 Z" fill="#fff"/><path d="M92 138 Q100 133 108 138 Q104 142 100 142 Q96 142 92 138 Z" fill="#ff7b86"/>');
    if (t.wrinkles) g('<path d="M64 108 q-3 4 -1 8 M136 108 q3 4 1 8" fill="none" stroke="' + sk[1] + '" stroke-width="2" stroke-linecap="round"/>');

    // pelo de adelante
    var hl = '" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>';
    switch (t.style) {
      case "short":
        g('<path d="M54 96 C50 50 78 34 104 36 C134 38 152 60 146 96 C142 78 134 66 122 62 C108 72 84 74 64 66 C58 76 56 86 54 96 Z" fill="' + H + '"/>');
        g('<path d="M84 46 Q104 40 124 48' + hl); break;
      case "swoop":
        g('<path d="M54 98 C48 50 80 32 106 36 C136 40 152 64 146 98 C140 76 130 64 116 60 C102 76 74 80 60 70 C56 80 54 88 54 98 Z" fill="' + H + '"/>');
        g('<path d="M70 62 C88 64 104 56 114 48 C110 62 100 70 84 74 Z" fill="' + hc[1] + '" opacity=".5"/><path d="M90 44 Q110 40 128 52' + hl); break;
      case "curly":
        [[62, 70, 14], [74, 54, 15], [92, 46, 15], [110, 46, 15], [128, 54, 15], [140, 70, 14], [56, 88, 11], [146, 88, 11], [100, 58, 12]].forEach(function (c) {
          g('<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="' + H + '"/><circle cx="' + (c[0] - 4) + '" cy="' + (c[1] - 5) + '" r="' + c[2] / 3 + '" fill="#fff" opacity=".18"/>');
        }); break;
      case "long": case "waves":
        g('<path d="M52 104 C46 52 78 36 100 38 C122 36 154 52 148 104 C142 76 128 60 106 54 C100 64 90 72 70 78 C62 86 56 94 52 104 Z" fill="' + H + '"/>');
        if (t.style === "waves") g('<path d="M50 120 q-6 14 2 26 q-6 12 2 22 M150 120 q6 14 -2 26 q6 12 -2 22" fill="none" stroke="' + hc[1] + '" stroke-width="4" stroke-linecap="round" opacity=".6"/>');
        g('<path d="M78 48 Q96 40 114 46' + hl); break;
      case "pigtails":
        g('<path d="M54 98 C50 52 76 38 100 38 C124 38 150 52 146 98 C140 72 124 62 100 62 C76 62 60 72 54 98 Z" fill="' + H + '"/><path d="M100 40 L100 62" stroke="' + hc[1] + '" stroke-width="2.5"/><path d="M76 48 Q88 42 98 44' + hl); break;
      case "bun":
        g('<path d="M54 96 C52 54 76 42 100 42 C124 42 148 54 146 96 C140 70 122 58 100 58 C78 58 60 70 54 96 Z" fill="' + H + '"/><path d="M80 50 Q100 44 120 50' + hl); break;
      case "bob":
        g('<path d="M50 112 C44 54 76 38 100 38 C124 38 156 54 150 112 C146 92 140 80 134 74 C116 76 84 76 66 74 C60 80 54 92 50 112 Z" fill="' + H + '"/><path d="M74 50 Q100 42 126 50' + hl); break;
      case "puffs":
        g('<path d="M56 92 C56 60 76 48 100 48 C124 48 144 60 144 92 C138 74 124 66 100 66 C76 66 62 74 56 92 Z" fill="' + H + '"/><circle cx="46" cy="42" r="6" fill="#fff" opacity=".16"/><circle cx="142" cy="42" r="6" fill="#fff" opacity=".16"/>'); break;
      case "spiky":
        g('<path d="M54 94 C52 70 58 58 62 52 L66 36 L78 46 L86 28 L98 42 L110 26 L118 42 L132 32 L134 50 C142 58 148 72 146 94 C140 76 130 68 118 66 C104 72 84 72 70 66 C62 72 56 82 54 94 Z" fill="' + H + '"/>'); break;
      case "afro":
        g('<path d="M58 84 C62 62 80 54 100 54 C120 54 138 62 142 84 C132 72 118 70 100 70 C82 70 68 72 58 84 Z" fill="' + H + '"/><circle cx="74" cy="40" r="8" fill="#fff" opacity=".12"/>'); break;
      case "sides":
        g('<path d="M54 106 C50 86 54 70 62 62 C64 74 66 86 66 100 Z" fill="' + H + '"/><path d="M146 106 C150 86 146 70 138 62 C136 74 134 86 134 100 Z" fill="' + H + '"/>');
        g('<ellipse cx="88" cy="56" rx="14" ry="6" fill="#fff" opacity=".35" transform="rotate(-14 88 56)"/>'); break;
    }
    if (t.style === "bun" && (t.hair === "grey" || t.hair === "white")) g('<path d="M88 26 Q100 20 112 26' + hl);
    // accesorios
    if (t.acc === "bow") g('<path d="M120 50 L108 40 L108 60 Z M120 50 L132 40 L132 60 Z" fill="#ef3e6b"/><circle cx="120" cy="50" r="5" fill="#d42c58"/>');
    if (t.acc === "headband") g('<path d="M58 72 C70 50 130 50 142 72" fill="none" stroke="#ffb800" stroke-width="7" stroke-linecap="round"/>');
    if (t.acc === "cap") g('<path d="M52 76 C52 42 148 42 148 76 Z" fill="' + (t.capColor || "#2d6bff") + '"/><path d="M48 76 C70 70 150 70 176 82 C150 84 70 84 48 80 Z" fill="' + (t.capColor || "#2d6bff") + '" opacity=".85"/><circle cx="100" cy="44" r="4" fill="#fff" opacity=".6"/>');
    if (t.earrings) g('<circle cx="52" cy="122" r="4" fill="#ffd34d"/><circle cx="148" cy="122" r="4" fill="#ffd34d"/>');
    if (t.glasses) {
      var gc = t.glassesColor || "#1b1f3b";
      g('<g fill="#fff" fill-opacity=".14" stroke="' + gc + '" stroke-width="3.4"><circle cx="82" cy="101" r="15"/><circle cx="118" cy="101" r="15"/></g><path d="M97 99 Q100 96 103 99 M67 98 L57 94 M133 98 L143 94" fill="none" stroke="' + gc + '" stroke-width="3.4" stroke-linecap="round"/>');
      g('<path d="M73 94 L79 90 M109 94 L115 90" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>');
    }
    if (t.necklace) g('<path d="M86 154 Q100 166 114 154" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 5" stroke-linecap="round"/>');
    g("</svg>");
    return p.join("");
  }

  function avatarSVG(seed) { return make(randomTraits(seed)); }
  function dataUrl(svg) { return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); }
  function avatarUrl(seed) { return dataUrl(avatarSVG(seed)); }
  function urlFor(t) { return dataUrl(make(t)); }

  // Familia de muestra (inventada) para la landing y el modo de prueba.
  var FAMILY = [
    { name: "Grandma Rose", t: { skin: 0, hair: "white", style: "bun", eyes: "blue", glasses: true, glassesColor: "#c2185b", lashes: true, wrinkles: true, earrings: true, bg: "#ffd2e1", shirt: "#8b5cf6", mouth: "smile", necklace: true } },
    { name: "Grandpa Joe", t: { skin: 1, hair: "grey", style: "sides", eyes: "brown", glasses: true, mustache: true, wrinkles: true, bg: "#cfe8ff", shirt: "#1b1f3b", mouth: "smile" } },
    { name: "Mom", t: { skin: 2, hair: "brown", style: "waves", eyes: "hazel", lashes: true, earrings: true, bg: "#fff0a8", shirt: "#ef3e6b", mouth: "open" } },
    { name: "Dad", t: { skin: 2, hair: "black", style: "swoop", eyes: "dark", beard: true, bg: "#d8f3d0", shirt: "#2d6bff", mouth: "open" } },
    { name: "Leo", t: { skin: 3, hair: "black", style: "curly", eyes: "dark", bg: "#ffd6c2", shirt: "#ffb800", mouth: "open" } },
    { name: "Mia", t: { skin: 1, hair: "red", style: "pigtails", eyes: "green", freckles: true, lashes: true, bg: "#c9f1ee", shirt: "#19a974", mouth: "open" } },
    { name: "Aunt Bea", t: { skin: 4, hair: "black", style: "puffs", eyes: "brown", lashes: true, earrings: true, bg: "#ead6ff", shirt: "#f4662b", mouth: "open" } },
    { name: "Uncle Sam", t: { skin: 0, hair: "blonde", style: "short", acc: "cap", capColor: "#ef3e6b", eyes: "blue", bg: "#fff0a8", shirt: "#2d6bff", mouth: "smile" } },
    { name: "Zoe", t: { skin: 5, hair: "black", style: "afro", eyes: "dark", acc: "headband", bg: "#ffd2e1", shirt: "#8b5cf6", mouth: "open" } },
    { name: "Max", t: { skin: 1, hair: "blonde", style: "spiky", eyes: "blue", freckles: true, bg: "#cfe8ff", shirt: "#f4662b", mouth: "open" } },
    { name: "Lily", t: { skin: 0, hair: "chestnut", style: "bob", eyes: "hazel", acc: "bow", lashes: true, bg: "#d8f3d0", shirt: "#ffb800", mouth: "open" } },
    { name: "Ben", t: { skin: 3, hair: "brown", style: "short", eyes: "brown", glasses: true, bg: "#ffd6c2", shirt: "#19a974", mouth: "smile" } },
  ];
  FAMILY.forEach(function (f, i) { f.t.id = "f" + i; f.src = urlFor(f.t); });

  // Foto grupal ilustrada: varias caras sobre un fondo, como una foto de familia.
  function groupSVG(seed, n, blur) {
    n = n || 6;
    var out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#bfe0f5"/><circle cx="330" cy="60" r="34" fill="#ffe27a"/><rect y="200" width="400" height="100" fill="#9fd08a"/>'];
    var cols = Math.ceil(n / 2), w = 400 / (cols + 0.5);
    for (var i = 0; i < n; i++) {
      var row = i < cols ? 0 : 1, col = row ? i - cols : i;
      var x = (col + (row ? 0.75 : 0.25)) * w, y = row ? 120 : 50, s = w * 1.06;
      var f = FAMILY[(seed + i) % FAMILY.length];
      var tr = Object.assign({}, f.t, { bg: false, id: "g" + seed + "_" + i });
      if (blur) { tr.glasses = true; tr.glassesColor = "#111"; }
      var inner = make(tr).replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">', "").replace("</svg>", "");
      out.push('<g transform="translate(' + x.toFixed(1) + "," + y + ") scale(" + (s / 200).toFixed(3) + ')">' + inner + "</g>");
    }
    out.push("</svg>");
    return out.join("");
  }

  function demoFaces(count) {
    var res = [];
    for (var i = 0; i < count; i++) {
      var f = FAMILY[i % FAMILY.length];
      res.push({ src: f.src, small: i === 3, guest: false, name: f.name });
    }
    return res;
  }

  // Personas inventadas de la muestra, con foto (img/x-foto.jpg) y personaje 3D (img/x.jpg). Los índices son los de FAMILY.
  var REAL = ["marta", "tomas", "lu", "tomas", "joaquin", "lu"];
  var PAIR = ["img/tomas.jpg", "img/invitado-robin.jpg"]; // pareja de muestra: siempre dos adultos
  function realSrc(i, photo) { return "img/" + REAL[i % REAL.length] + (photo ? "-foto" : "") + ".jpg"; }
  function real(i, photo) { return '<img alt="" src="' + realSrc(i, photo) + '">'; }

  // Círculo con la inicial del nombre (o un número si todavía no hay): a una persona real no se le inventa una cara.
  function badge(name, n) {
    var c = (Array.from(String(name || "").trim())[0] || String(n)).toUpperCase().replace(/[&<>]/g, function (x) { return "&#" + x.charCodeAt(0) + ";"; });
    return dataUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#ffe3d1"/><text x="100" y="135" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="96" fill="#b8400f">' + c + "</text></svg>");
  }

  window.Avatars = { real: real, realSrc: realSrc, PAIR: PAIR, badge: badge, make: make, avatarSVG: avatarSVG, avatarUrl: avatarUrl, urlFor: urlFor, groupSVG: groupSVG, dataUrl: dataUrl, demoFaces: demoFaces, FAMILY: FAMILY, randomTraits: randomTraits };
})();
