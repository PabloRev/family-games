// Arma la página de venta de los juegos nuevos a partir de los textos de abajo. El juego sale de <body data-game="...">.
// Va antes de landing.js y flow.js, que completan precios, oferta, fotos y pasos.
(function () {
  var P = {
    match: {
      h1: ["Their first game,", "full of family"], lead: "12 photos of your people. 24 matching cards.",
      steps: [["Add 12 photos", "Faces, pets or places.", "faces"], ["Check your sample", "See 4 cards before you pay.", "cards"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Lay the cards face down"], ["eye", "Turn over two"], ["cup", "Same photo? Keep the pair"]],
      box: ["24 thick square cards", "Every photo twice", "Box with your family name"], second: "Second copy for the grandparents",
      faq: [["What photos work best?", "One face per photo, close and clear. Pets are great too."], ["How big are the cards?", "3.5 inches on each side. Easy for small hands."]],
    },
    tictactoe: {
      h1: ["Kids against", "grown-ups"], lead: "Tic tac toe with your family's faces on the pieces.",
      steps: [["Add 6 to 10 faces", "One close photo each.", "faces"], ["Make two teams", "Red against blue.", "teams"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["face", "Pick your team"], ["grid", "Take turns to place a face"], ["cup", "Three in a row wins"]],
      box: ["Thick game board, 5 by 5 inches", "10 round pieces with your faces", "Box with your family name"], second: "Second copy for the grandparents",
      faq: [["I have fewer than 10 faces", "That's fine. With 6 to 9 faces, some of them repeat."], ["Is it safe for small kids?", "Pieces are 1.25 inches wide. Not for children under 3."]],
    },
    four: {
      h1: ["Four faces", "in a row wins"], lead: "Two teams, 42 pieces, and your family on every one.",
      steps: [["Add 6 to 14 faces", "One close photo each.", "faces"], ["Make two teams", "Red against blue.", "teams"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["face", "Pick your team"], ["grid", "Fill each column from the bottom up"], ["cup", "Line up four of your team"]],
      box: ["Fold-out board that lies flat on the table", "42 round pieces with your faces", "Box with your family name"], second: "Second copy for the grandparents",
      faq: [["Does the board stand up?", "No. It lies flat on the table, so it folds and fits in a small box."], ["Is it safe for small kids?", "Pieces are 1 inch wide. Not for children under 3."]],
    },
    puzzle: {
      h1: ["Your best photo,", "in pieces"], lead: "Pick 24 or 48 big square pieces.", cta: "Create my puzzle",
      steps: [["Add one photo", "Big, clear, with good light.", "photo"], ["Pick 24 or 48 pieces", "Easy or not so easy.", "sizes"], ["Build it together", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Mix the pieces"], ["grid", "Put them side by side"], ["heart", "See your family again"]],
      box: ["24 or 48 thick square pieces, 2 inches each", "Finished size: 12 by 8 or 16 by 12 inches", "Box with your family name"], second: "Second copy for the grandparents",
      tiers: [["24 pieces", 45, "Ages 4+"], ["48 pieces", 59, "Ages 6+"]],
      faq: [["Do the pieces lock together?", "No. They are square, with straight edges, and lie side by side."], ["What photo works best?", "The original from your phone, not a screenshot. Leave some space around the faces."]],
    },
    goose: {
      h1: ["Your family stories,", "on one board"], lead: "Dad burned the pancakes. Go back 2.",
      steps: [["Write 8 short stories", "One line each. We give you ideas.", "story"], ["Check your sample", "See 4 squares before you pay.", "cards"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["dice", "Roll and move"], ["chat", "Land on a story? Tell it out loud"], ["cup", "First to square 63 wins"]],
      box: ["Folding game board, 18 by 18 inches", "63 squares, up to 12 with your stories", "Pawns and dice", "Box with your family name"], second: "Second copy for the grandparents",
      faq: [["I can't think of 8 stories", "We show 12 ideas, like a cooking disaster or a great trip. Short ones work best."], ["Can small kids play?", "Yes. It is all luck, so a 5-year-old can win."]],
    },
    ludo: {
      h1: ["Four players,", "four homes"], lead: "Classic ludo with your names and stories on the board.",
      steps: [["Name 4 players", "Each one gets a color.", "names"], ["Write 6 short stories", "One line each. We give you ideas.", "story"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["dice", "Roll and move your pawns"], ["chat", "Land on a story? Do what it says"], ["cup", "First to bring all 4 home wins"]],
      box: ["Folding game board, 18 by 18 inches", "Four homes with your names", "16 pawns and dice", "Box with your family name"], second: "Second copy for the grandparents",
      faq: [["We are more than 4", "Play in teams. Two people can share a color."], ["Can small kids play?", "Yes, from age 5 with some help."]],
    },
    spicy: {
      h1: ["Date night,", "but spicy"], lead: "54 truths and dares with your two names on them.", adult: true,
      steps: [["Add your names", "And your first date.", "pair"], ["Check your sample", "See 4 cards before you pay.", "cards"], ["Put the kids to bed", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Draw a card"], ["chat", "Tell the truth or take the dare"], ["heart", "Skip one? You owe a kiss"]],
      box: ["54 cards: truths and dares", "Your two names on the cards", "Plain box. Only your names on it"], second: "Second game, a gift for another couple",
      faq: [["How spicy is it?", "Flirty and romantic. Nothing explicit."], ["Can we skip a card?", "Always. Skip any card you do not like."]],
    },
    jealous: {
      h1: ["How jealous", "would you get?"], lead: "One photo of you two. 54 situations to rate from 0 to 10.", adult: true,
      steps: [["Add a photo of you two", "You become the characters.", "duo"], ["Answer 5 quick questions", "Then see 4 cards before you pay.", "cards"], ["Find out the truth", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Read a situation out loud"], ["eye", "Pick your number in secret"], ["cup", "Guess your partner's number to win the card"]],
      box: ["54 situation cards with your names and characters", "Number cards from 0 to 10 for each player", "Box with the two of you on it"], second: "Second game, a gift for another couple",
      faq: [["Will we end up fighting?", "It is made to laugh and talk. You choose what to leave out, like exes or work."], ["What happens to our photo?", "Used only for your game. Deleted 30 days after delivery."], ["Can friends play too?", "It is made for two, but couples can play against couples."]],
    },
  };
  var ICON = {
    cards: '<rect x="6" y="3" width="13" height="16" rx="2"/><path d="M3 7v12a2 2 0 0 0 2 2h10"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    cup: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    face: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.01M16 16h.01M12 12h.01M16 8h.01M8 16h.01"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/>',
    heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>',
  };
  var id = document.body.getAttribute("data-game"), p = P[id], g = window.GAMES.byId(id), esc = Studio.esc;
  var cta = p.cta || "Create my game", owner = p.adult ? "Sam & Alex" : "The Fergusons";
  function icon(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + "</svg>"; }
  function img(i, photo) { return Avatars.real(i, photo); }
  var SCENE = {
    faces: function () { return ["scene", img(0, true) + img(4, true) + img(5, true)]; },
    teams: function () { return ["scene", '<span class="disc red">' + img(4, true) + '</span><span class="disc blue">' + img(0, true) + "</span>"]; },
    names: function () { return ["scene", '<div><div class="row">' + img(0) + 'Grandma</div><div class="row">' + img(4) + "Leo</div></div>"]; },
    photo: function () { return ["scene pics", "<span>" + img(0, true) + "</span><span>" + img(5, true) + "</span>"]; },
    sizes: function () { return ["scene", '<div class="row plain">24 pieces</div><div class="row plain">48 pieces</div>']; },
    story: function () { return ["scene", '<div class="ask"><b>Dad burned the pancakes</b><span class="tag on">Go back 2</span></div>']; },
    duo: function () { return ["scene", '<div>' + ["Sam", "Alex"].map(function (n, i) { return '<div class="row"><img alt="" src="' + Avatars.PAIR[i] + '">' + n + "</div>"; }).join("") + "</div>"]; },
    pair: function () { return ["scene", '<div><div class="row plain">Sam</div><div class="row plain">Alex</div></div>']; },
    cards: function () { return ["scene", id === "jealous" ? '<div class="print">' + duoCards().slice(0, 2).join("") + "</div>" : '<div class="cards8 four">' + sample().slice(0, 4).join("") + "</div>"]; },
    box: function () { return ["scene", '<div class="boxmock"><div class="bs">' + esc(g.name) + '</div><div class="bt">' + esc(owner) + "</div></div>"]; },
  };
  // Cuatro a la vista y el resto tapado: lo mismo que ve el cliente en su muestra.
  function duoCards() { return [[0, "Sam laughs a lot with the waiter."], [1, "Alex turns the phone face down when you walk in."], [0, "Sam takes a new friend to Tony's Pizza."], [1, "A coworker saves Alex a seat every single day."]].map(function (c) { return Pareja.card(Avatars.PAIR[c[0]], c[1]); }); }
  function sample() {
    var c = { match: [0, 4, 5, 3], tictactoe: [0, 4, 5, 3], four: [0, 4, 5, 3] }[id];
    var words = { goose: ["Burned pancakes", "Week at the lake", "Lost the exit", "First goal"], ludo: ["Burned pancakes", "Week at the lake", "Lost the exit", "First goal"], spicy: ["Slow dance", "First date?", "One long kiss", "Whisper it"] }[id];
    var open = c ? c.map(function (i) { return '<div class="c">' + img(i, true) + "</div>"; }) : words ? words.map(function (w) { return '<div class="c"><span class="txt">' + w + "</span></div>"; }) : [];
    return open.concat(["", "", "", ""].map(function () { return '<div class="c off"><i>?</i></div>'; }));
  }
  function start(label) { return '<button class="btn" type="button" data-start>' + label + "</button>"; }
  var usual = [["Do I see it before I pay?", "You see 4 " + ({ puzzle: "pieces", tictactoe: "pieces", four: "pieces", goose: "squares", ludo: "squares" }[id] || "cards") + ". The rest is a surprise in the box."], ["Can I fix something?", "Yes. You check everything before you pay."]];
  var buy = p.tiers ? '<div class="tiers two">' + p.tiers.map(function (t) { return '<div class="tier"><b>' + t[0] + '</b><span class="amt" data-price="' + t[1] + '">$' + t[1] + "</span><small>" + t[2] + "</small></div>"; }).join("") + '</div><p class="center-t"><span class="sale-note" data-sale hidden></span></p><p class="muted center-t">' + p.second + ": 20% off</p>"
    : '<div class="price1"><span class="amt" data-price="' + g.from + '">$' + g.from + '</span><span class="sale-note" data-sale hidden></span><small>' + p.second + ': <span data-second="' + g.from + '"></span> (20% off)</small>' + start(cta) + "</div>";

  document.getElementById("s-landing").innerHTML =
    '<header class="nav"><a class="logo" href="index.html">family games</a><nav class="links"><a href="index.html#games">Games</a><a href="#how">How it works</a></nav></header>' +
    '<div class="hero"><div class="hero-copy"><h1>' + p.h1[0] + ' <span class="u">' + p.h1[1] + '<svg viewBox="0 0 100 9" preserveAspectRatio="none" aria-hidden="true"><path d="M1 6C25 1 70 1 99 5 70 4 30 5 1 8z" fill="#d94e18"/></svg></span></h1><p class="lead">' + p.lead + '</p><button class="btn" id="ctaStart" type="button">' + cta + '</button></div><div class="hero-art" data-art="' + id + '"></div></div>' +
    '<p class="strip">' + (p.adult ? "For adults only, 18+" : "See a sample before you pay") + "</p>" +
    '<div class="band mint" id="how"><h2>Just 3 simple steps</h2><p class="intro">About 5 minutes on your phone</p><ol class="steps">' + p.steps.map(function (s, i) { var sc = SCENE[s[2]](); return '<li class="step"><div class="' + sc[0] + '" aria-hidden="true">' + sc[1] + '</div><div class="top"><span class="n">' + (i + 1) + "</span><b>" + s[0] + "</b></div><p>" + s[1] + "</p></li>"; }).join("") + "</ol></div>" +
    (id === "puzzle" ? "" : '<div class="band cream"><h2>See a sample first</h2><p class="intro">See 4 before you pay. The rest is a surprise in the box.</p>' + (id === "jealous" ? '<div class="print wide" aria-hidden="true">' + duoCards().join("") : '<div class="cards8" aria-hidden="true">' + sample().join("")) + "</div>" + start(cta) + "</div>") +
    '<div class="band"><h2>How you play</h2><div class="play">' + p.play.map(function (x) { return "<div><span>" + icon(x[0]) + "</span><b>" + x[1] + "</b></div>"; }).join("") + '</div><p class="muted center-t">' + g.players + " &middot; " + g.age.toLowerCase() + " &middot; " + g.time.replace("min", "minutes") + "</p></div>" +
    '<div class="band peach"><h2>What\'s in the box</h2><ul class="inbox">' + p.box.map(function (b) { return "<li>" + b + "</li>"; }).join("") + "</ul>" + buy + "</div>" +
    '<div class="band"><h2>' + (p.adult ? "More for couples" : "More games") + '</h2><div class="ggrid" id="gameGrid"></div></div>' +
    '<div class="band faq"><h2>Questions</h2>' + p.faq.concat(usual).map(function (q) { return "<details><summary>" + q[0] + "</summary><p>" + q[1] + "</p></details>"; }).join("") + "</div>" +
    '<div class="closing"><h2>' + (p.adult ? "Ready for date night?" : "Ready for game night?") + '</h2><button class="btn white" type="button" data-start>' + cta + "</button></div>" +
    '<footer class="foot"><p>Product images are illustrations. The final game may look different.</p><p><a href="index.html">All games</a> &middot; <a href="privacy.html">Privacy</a> &middot; <a href="terms.html">Terms</a></p></footer>' +
    '<div class="sticky landing-sticky" id="landingSticky"><button class="btn" type="button" data-start>' + cta + (p.tiers ? ", from" : ",") + ' <span data-price="' + g.from + '"></span></button></div>';
  if (id === "jealous") Pareja.fit();
})();
