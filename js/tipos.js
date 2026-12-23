// Landings por tipo de juego: familia, pareja, partidas cortas y puzzles. El color lo pone css/tipos.css según data-type.
(function () {
  var T = window.Track, esc = Landing.esc, type = document.body.getAttribute("data-type");
  var PHOTOS = "Used only for your game. Deleted 90 days after you pay.";
  var TYPES = {
    family: {
      tab: "Family", url: "family-games.html", photo: "producto-familia", at: 32, alt: "A grandmother and her granddaughter laugh as they play with cards that show their family as 3D characters",
      h1: "Put the whole family in the game", lead: "Board games and card games with your people in them.", cta: "See family games",
      strip: "See a sample before you pay", h2: "Games for the whole table", intro: "From 2 players to a full house",
      steps: [["Pick a game", "Cards, boards or a quiz.", ["Who's Who", "Bingo"]], ["Add photos and names", "Then see a sample.", ["marta", "lu", "tomas"]], ["Play together", "We print it and ship it to your door.", ["Family game", "The Fergusons"]]],
      faq: [["Which game is best for a big group?", "Timeline and Crazy Family work for up to 8 people. Charades is for 4 or more."], ["Are the games hard to learn?", "No. Bingo, Goose Game and Ludo are the easiest ones to start with."], ["Do I see it before I pay?", "You see a sample. The rest is a surprise in the box."], ["What happens to my photos?", PHOTOS]],
      end: "Ready for game night?",
    },
    couples: {
      tab: "Couples", url: "couples-games.html", photo: "portada-jealous", at: 76, alt: "A couple laughs as they play with cards that show them as 3D characters",
      h1: "A game about the two of you", lead: "Your names, your faces, your secrets.", cta: "See couple games",
      strip: "For adults only", h2: "Games for two", intro: "Sweet, funny or spicy. You choose.",
      steps: [["Pick a game", "Sweet, funny or spicy.", ["How Jealous?", "Love Coupons"]], ["Make it yours", "Add your names or a photo.", ["sam", "alex"]], ["Play together", "We print it and ship it to your door.", ["Made for", "Sam & Alex"]]],
      faq: [["Can we leave some topics out?", "In How Jealous and Spicy Date Night, yes. You choose what to leave out."], ["Is it a good gift?", "Yes. Love Coupons and Couple's Playing Cards are the sweet ones. The others are spicier."], ["Do I see it before I pay?", "You see a sample. The rest is a surprise in the box."], ["What happens to our photos?", PHOTOS]],
      end: "Ready for date night?",
    },
    quick: {
      tab: "Quick", url: "quick-games.html", photo: "producto-dominoes", h: 1000, at: 50, alt: "Domino pieces with family photos next to their box",
      h1: "Quick games, familiar faces", lead: "Easy rules. Short rounds.", cta: "See quick games",
      strip: "See a sample before you pay", h2: "Games for a free moment", intro: "Open the box and start",
      steps: [["Pick a game", "Most take 15 minutes or less.", ["Match", "Go Fish"]], ["Add the faces you love", "Family, friends and pets.", ["marta", "lu", "joaquin"]], ["Play together", "We print it and ship it to your door.", ["Family game", "The Fergusons"]]],
      faq: [["Which game is the fastest?", "Tic Tac Toe. One round takes about 5 minutes."], ["Is there a minimum age?", "Yes, 14. The boxes have small pieces, so keep them away from children under 3."], ["Can we use pets?", "Yes. Pets are great in Match, Go Fish and Old Maid."], ["What happens to our photos?", PHOTOS]],
      end: "Ready to play?",
    },
    puzzles: {
      tab: "Puzzles", url: "photo-puzzles.html", photo: "portada-puzzle", at: 42, alt: "A girl, her grandmother and a man finish a puzzle of their own family photo",
      h1: "Your best photo, piece by piece", lead: "One photo is all you need.", cta: "See photo puzzles",
      strip: "See a sample before you pay", h2: "Pick your puzzle", intro: "Three ways to put a photo together",
      steps: [["Pick a puzzle", "Classic, square or two-sided.", ["Classic pieces", "Secret message"]], ["Add one photo", "Then see a sample.", ["marta"]], ["Build it together", "We print it and ship it to your door.", ["Photo puzzle", "The Fergusons"]]],
      faq: [["Which pieces lock together?", "The ones in the Jigsaw Puzzle. The other two have square pieces that lie side by side."], ["What photo works best?", "The original from your phone, not a screenshot. Leave some space around the faces."], ["Is there a minimum age?", "Yes, 14. The box has small pieces, so keep it away from children under 3."], ["What happens to my photo?", PHOTOS]],
      end: "Got a photo in mind?",
    },
  };
  var t = TYPES[type], games = window.GAMES.filter(function (g) { return g.cat === type; });

  function scene(i, d) {
    if (i === 0) return "<div>" + d.map(function (x) { return '<div class="row plain">' + esc(x) + "</div>"; }).join("") + "</div>";
    if (i === 1) return d.map(function (x) { return '<img src="img/' + x + '-foto.jpg" alt="">'; }).join("");
    return '<div class="boxmock"><div class="bs">' + esc(d[0]) + '</div><div class="bt">' + esc(d[1]) + "</div></div>";
  }

  document.getElementById("s-landing").innerHTML =
    '<header class="nav"><details class="menu"><summary aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary></details><a class="logo" href="index.html"><img src="img/logo.svg" width="74" height="34" alt="TGF"></a><nav class="links" aria-label="Main"><a href="family-games.html" data-type="family">Family games</a><a href="couples-games.html" data-type="couples">For couples</a><a href="quick-games.html" data-type="quick">Quick games</a><a href="photo-puzzles.html" data-type="puzzles">Photo puzzles</a><a href="#how">How it works</a></nav></header>' +
    '<nav class="types" aria-label="Kinds of games">' + Object.keys(TYPES).map(function (k) { return '<a href="' + TYPES[k].url + '" data-type="' + k + '"' + (k === type ? ' aria-current="page"' : "") + "><i></i>" + TYPES[k].tab + "</a>"; }).join("") + "</nav>" +
    '<div class="hero"><div class="hero-copy"><h1>' + esc(t.h1) + '</h1><p class="lead">' + esc(t.lead) + '</p><a class="btn white" id="ctaStart" href="#games">' + t.cta + "</a></div>" +
    '<div class="shot"><img src="img/' + t.photo + '.jpg" srcset="img/' + t.photo + "-750.jpg 750w, img/" + t.photo + '.jpg 1200w" sizes="(min-width:760px) 540px, 100vw" width="1200" height="' + (t.h || 1500) + '" fetchpriority="high" style="object-position:50% ' + t.at + '%" alt="' + esc(t.alt) + '"><small>Illustration</small></div></div>' +
    '<p class="strip">' + t.strip + "</p>" +
    '<div class="band cream" id="games"><h2>' + t.h2 + '</h2><p class="intro">' + t.intro + '</p><div class="ggrid">' + games.map(Landing.gameCard).join("") + "</div></div>" +
    '<div class="band mint" id="how"><h2>Just 3 simple steps</h2><p class="intro">About 5 minutes on your phone</p><ol class="steps">' + t.steps.map(function (s, i) { return '<li class="step"><div class="scene" aria-hidden="true">' + scene(i, s[2]) + '</div><div class="top"><span class="n">' + (i + 1) + "</span><b>" + esc(s[0]) + "</b></div><p>" + esc(s[1]) + "</p></li>"; }).join("") + "</ol></div>" +
    '<div class="band faq"><h2>Questions</h2>' + t.faq.map(function (q) { return "<details><summary>" + esc(q[0]) + "</summary><p>" + esc(q[1]) + "</p></details>"; }).join("") + "</div>" +
    '<div class="closing"><h2>' + esc(t.end) + '</h2><a class="btn white" href="#games">' + t.cta + "</a></div>" +
    '<footer class="foot"><p>Product images are illustrations. The people shown are not real.</p><p><a href="index.html">All games</a> &middot; <a href="privacy.html">Privacy</a> &middot; <a href="terms.html">Terms</a></p></footer>' +
    '<div class="sticky landing-sticky" id="landingSticky"><a class="btn" href="#games">' + t.cta + "</a></div>";

  Landing.init({ game: null });

  // Se llegó eligiendo el tipo en la portada (js/home.js): abre en la lista. "Atrás" vuelve a la portada, que es otra página.
  if ((history.state || {}).cat === type) document.getElementById("games").scrollIntoView();
  window.addEventListener("popstate", function (e) { if (e.state && e.state.cat && e.state.cat !== type) location.reload(); });

  function item(g, i) { return { item_id: g.sku, item_name: g.name, price: Price.now(g.id, g.from), index: i, item_list_name: t.h2 }; }
  T.track("view_item_list", { item_list_name: t.h2, items: games.map(item) });
  [].forEach.call(document.querySelectorAll(".gcard"), function (a) {
    a.addEventListener("click", function () { T.track("select_item", { item_list_name: t.h2, items: [item(window.GAMES.byId(a.getAttribute("data-game")))] }); });
  });
})();
