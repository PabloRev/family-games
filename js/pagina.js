// Arma la página de venta de los juegos nuevos a partir de los textos de abajo. El juego sale de <body data-game="...">.
// Va antes de landing.js y flow.js, que completan precios, oferta, fotos y pasos.
(function () {
  var P = {
    match: {
      h1: ["Find the pair,", "it's family"], lead: "12 photos of your people. 24 matching cards.",
      steps: [["Add 12 photos", "Faces, pets or places.", "faces"], ["Check your sample", "See 4 cards before you pay.", "cards"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Lay the cards face down"], ["eye", "Turn over two"], ["cup", "Same photo? Keep the pair"]],
      box: ["24 thick square cards", "Every photo twice", "Box with your photo and family name"], second: "Second copy for the grandparents",
      faq: [["What photos work best?", "One face per photo, close and clear. Pets are great too."], ["How big are the cards?", "3.5 inches on each side. Thick and easy to hold."]],
    },
    tictactoe: {
      h1: ["Tic tac toe,", "all family"], lead: "Two teams, with your faces on every piece.",
      steps: [["Add 6 to 10 faces", "One close photo each.", "faces"], ["Make two teams", "Red against blue.", "teams"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["face", "Pick your team"], ["grid", "Take turns to place a face"], ["cup", "Three in a row wins"]],
      box: ["Thick game board, 5 by 5 inches", "10 round pieces with your faces", "Box with your photo and family name"], second: "Second copy for the grandparents",
      faq: [["I have fewer than 10 faces", "That's fine. With 6 to 9 faces, some of them repeat."], ["Is there a minimum age?", "Yes, 14. Pieces are 1.25 inches wide, so keep them away from children under 3."]],
    },
    four: {
      h1: ["Four faces", "in a row wins"], lead: "Two teams, 42 pieces, and your family on every one.",
      steps: [["Add 6 to 14 faces", "One close photo each.", "faces"], ["Make two teams", "Red against blue.", "teams"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["face", "Pick your team"], ["grid", "Fill each column from the bottom up"], ["cup", "Line up four of your team"]],
      box: ["Fold-out board that lies flat on the table", "42 round pieces with your faces", "Box with your photo and family name"], second: "Second copy for the grandparents",
      faq: [["Does the board stand up?", "No. It lies flat on the table, so it folds and fits in its box."], ["Is there a minimum age?", "Yes, 14. Pieces are 1 inch wide, so keep them away from children under 3."]],
    },
    puzzle: {
      h1: ["Your best photo,", "in pieces"], lead: "Pick 24 or 48 big square pieces.", cta: "Create my puzzle",
      steps: [["Add one photo", "Big, clear, with good light.", "photo"], ["Pick 24 or 48 pieces", "Easy or not so easy.", "sizes"], ["Build it together", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Mix the pieces"], ["grid", "Put them side by side"], ["heart", "See your family again"]],
      box: ["24 or 48 thick square pieces, 2 inches each", "Finished size: 12 by 8 or 16 by 12 inches", "Box with your photo and family name"], second: "Second copy for the grandparents",
      tiers: [["24 pieces", 49, "12 by 8 inches"], ["48 pieces", 59, "16 by 12 inches"]],
      faq: [["Do the pieces lock together?", "No. They are square, with straight edges, and lie side by side."], ["What photo works best?", "The original from your phone, not a screenshot. Leave some space around the faces."]],
    },
    goose: {
      h1: ["Your family stories,", "on one board"], lead: "Dad burned the pancakes. Go back 2.",
      steps: [["Write 8 short stories", "One line each. We give you ideas.", "story"], ["Check your sample", "See 4 squares before you pay.", "cards"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["dice", "Roll and move"], ["chat", "Land on a story? Tell it out loud"], ["cup", "First to square 63 wins"]],
      box: ["Folding game board, 18 by 18 inches", "63 squares, up to 12 with your stories", "Pawns and dice", "Box with your family name"], second: "Second copy for the grandparents",
      faq: [["I can't think of 8 stories", "We show 12 ideas, like a cooking disaster or a great trip. Short ones work best."], ["Is it hard to learn?", "No. Roll the dice, move and read the story. It is all luck."]],
    },
    ludo: {
      h1: ["Four players,", "four homes"], lead: "Classic ludo with your names and stories on the board.",
      steps: [["Name 4 players", "Each one gets a color.", "names"], ["Write 6 short stories", "One line each. We give you ideas.", "story"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["dice", "Roll and move your pawns"], ["chat", "Land on a story? Do what it says"], ["cup", "First to bring all 4 home wins"]],
      box: ["Folding game board, 18 by 18 inches", "Four homes with your names", "16 pawns and dice", "Box with your family name"], second: "Second copy for the grandparents",
      faq: [["We are more than 4", "Play in teams. Two people can share a color."], ["Is it hard to learn?", "No. Roll the dice and bring your four pawns home."]],
    },
    spicy: {
      h1: ["Date night,", "but spicy"], lead: "One photo of you two. 54 questions about love, fire and how well you know each other.", adult: true,
      steps: [["Add a photo of you two", "You become the characters.", "duo"], ["Answer 5 quick questions", "Then see 4 cards before you pay.", "cards"], ["Put the kids to bed", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Pick a deck: Love, Fire or Know me"], ["chat", "Answer out loud"], ["heart", "Skip it or get it wrong? You owe a kiss"]],
      box: ["54 cards in 3 decks: Love, Fire and Know me", "Your names and characters on the cards", "Plain box. Only your names on it"], second: "Second game, a gift for another couple",
      faq: [["What are the 3 decks?", "Love is about your story. Fire is flirty and sexy. Know me shows how well you know each other."], ["How spicy is it?", "You choose: sweet, flirty or bold. Nothing explicit."], ["Can we skip a card?", "Always. You also choose what to leave out, like exes or secrets."], ["What happens to our photo?", "Used only for your game. Deleted 90 days after you pay."]],
    },
    jealous: {
      h1: ["How jealous", "would you get?"], lead: "One photo of you two. 54 situations to rate from 0 to 10.", adult: true,
      steps: [["Add a photo of you two", "You become the characters.", "duo"], ["Answer 5 quick questions", "Then see 4 cards before you pay.", "cards"], ["Find out the truth", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Read a situation out loud"], ["eye", "Pick your number in secret"], ["cup", "Guess your partner's number to win the card"]],
      box: ["54 situation cards with your names and characters", "Number cards from 0 to 10 for each player", "Box with the two of you on it"], second: "Second game, a gift for another couple",
      faq: [["Will we end up fighting?", "It is made to laugh and talk. You choose what to leave out, like exes or work."], ["What happens to our photo?", "Used only for your game. Deleted 90 days after you pay."], ["Can friends play too?", "It is made for two, but couples can play against couples."]],
    },
    cards: {
      h1: ["Your family,", "in every suit"], lead: "A real deck of 52 cards and 2 jokers. Each suit is one person you love.",
      steps: [["Add 4 to 8 faces", "Each suit is a person.", "suits"], ["Check your sample", "See 4 cards before you pay.", "cards"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["face", "Faces take the place of the symbols"], ["cards", "Numbers stay in the corners"], ["cup", "Play any card game you know"]],
      box: ["52 cards and 2 jokers", "4 aces and 12 kings, queens and jacks with your people", "Box with your photo and family name"], second: "Second copy for the grandparents",
      faq: [["We are more than 4", "Add up to 8 people. The extra ones become kings, queens and jacks."], ["Can we use it for normal card games?", "Yes. It is a full deck in the usual size."]],
    },
    poker: {
      h1: ["Poker night,", "all family"], lead: "Your own deck, 100 chips and rules anyone can learn.",
      steps: [["Add 4 to 8 faces", "Each suit is a person.", "suits"], ["Check your sample", "See 4 cards before you pay.", "cards"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Get 2 cards. 5 more go on the table"], ["chat", "Bet your chips, or pass"], ["cup", "Best 5 cards win the chips"]],
      box: ["52 cards and 2 jokers with your faces", "100 plain plastic chips in 4 colors", "One page with the rules and the winning hands", "Box with your photo and family name"], second: "Second copy for the grandparents",
      faq: [["Nobody here knows poker", "That's fine. The rules and the winning hands fit on one page."], ["Do we play for money?", "No. The chips are only for fun."], ["We are more than 4", "Add up to 8 people. The extra ones become kings, queens and jacks."]],
    },
    crazy: {
      h1: ["Your game,", "your name on it"], lead: "Match the color or the number. Be the first with no cards.",
      steps: [["Add 4 faces", "Each one gets a color.", "faces"], ["Name your game", "And pick the word you all shout.", "shout"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Match the color or the number"], ["chat", "One card left? Shout your word"], ["cup", "No cards left? You win"]],
      box: ["108 cards in 4 colors, with your 4 faces", "Skip, Turn, +2 and Wild cards", "Your rules card, with your shout", "Box with your photo and the name you pick"], second: "Second copy for the grandparents",
      faq: [["What can we call it?", "Almost anything, like Crazy Fergusons. Names of other games are not allowed."], ["We are more than 4", "Pick 4 for the cards this time. Up to 8 people can play."]],
    },
    bingo: {
      h1: ["Bingo!", "It's grandma"], lead: "Your family photos in place of the numbers.",
      steps: [["Add 12 to 24 photos", "Faces, pets or places.", "faces"], ["Check your sample", "See 4 cards before you pay.", "cards"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Draw a card and call it out"], ["eye", "Find it on your board"], ["cup", "Five in a row wins"]],
      box: ["6 different bingo boards", "54 calling cards", "96 markers", "Box with your photo and family name"], second: "Second copy for the grandparents",
      faq: [["I have fewer than 24 photos", "That's fine. We fill the other squares with simple drawings."], ["We are more than 6", "Play in teams. Two people can share a board."]],
    },
    checkers: {
      h1: ["Checkers,", "face to face"], lead: "Two teams, with your family on every piece.",
      steps: [["Add 4 to 24 faces", "One close photo each.", "faces"], ["Make two teams", "Red against blue.", "teams"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["face", "Pick your team"], ["grid", "Move on the diagonal and jump to capture"], ["cup", "Take all their pieces to win"]],
      box: ["Folding board that lies flat", "24 round pieces with your faces", "One page with the rules", "Box with your photo and family name"], second: "Second copy for the grandparents",
      faq: [["How do I make a king?", "Put a captured piece under yours, like in classic checkers."], ["I have fewer than 24 faces", "That's fine. Some of them repeat."]],
    },
    charades: {
      h1: ["Act out", "your own family"], lead: "Dad looking for his keys. No words allowed.",
      steps: [["Write 8 family habits", "One line each. We give you ideas.", "habit"], ["Check your sample", "See 4 cards before you pay.", "cards"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Draw a card. Don't show it"], ["clock", "Act it out before the sand runs out"], ["cup", "Your team guesses? Keep the card"]],
      box: ["54 cards, up to 12 with your family habits", "Sand timer", "One page with the rules", "Box with your family name"], second: "Second copy for the grandparents",
      faq: [["What is on the other cards?", "Family scenes everybody knows, like packing the car for a trip."], ["Is it hard to learn?", "No. Take a card and act it out. The others guess."]],
    },
    oldmaid: {
      h1: ["Don't get stuck", "with the grumpy one"], lead: "Old Maid with your own family. Every card has a pair, but one.",
      steps: [["Add 8 to 18 faces", "Pets are great too.", "faces"], ["Pick the grumpy one", "That card has no pair.", "grumpy"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["eye", "Take a card from the next player"], ["cards", "Got a pair? Put it down"], ["face", "Left with the grumpy one? You lose"]],
      box: ["35 cards: 17 pairs and 1 grumpy card", "One page with the rules", "Box with your photo and family name"], second: "Second copy for the grandparents",
      faq: [["I have fewer than 18 photos", "That's fine. Some faces make more than one pair, each in its own color."], ["Will the grumpy one get upset?", "Pick someone who can take a joke. The dog works too."]],
    },
    gofish: {
      h1: ["Got any", "grandmas?"], lead: "Go Fish with 9 of your family photos.",
      steps: [["Add 9 photos", "Faces, pets or places.", "faces"], ["Check your sample", "See 4 cards before you pay.", "cards"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["chat", "Ask a player for a face"], ["cards", "They don't have it? Draw a card"], ["cup", "Most sets of 4 wins"]],
      box: ["36 cards: 9 photos, 4 of each", "One page with the rules", "Box with your photo and family name"], second: "Second copy for the grandparents",
      faq: [["How do I ask for a card?", "By name. For example: do you have a grandma?"], ["What photos work best?", "One face per photo, close and clear. Pets are great too."]],
    },
    dominoes: {
      h1: ["Faces,", "not dots"], lead: "Match the people you love, end to end.",
      steps: [["Add 7 faces", "They take the place of the dots.", "faces"], ["Check your sample", "See 4 pieces before you pay.", "cards"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Take your pieces"], ["face", "Match a face to the same face"], ["cup", "First with no pieces wins"]],
      box: ["28 thick cardboard pieces, 1 by 2 inches", "7 faces in every mix", "One page with the rules", "Box with your photo and family name"], second: "Second copy for the grandparents",
      faq: [["We are fewer than 7", "Add pets, the house or a favorite toy."], ["Is there a minimum age?", "Yes, 14. Pieces are 1 by 2 inches, so keep them away from children under 3."]],
    },
    snakes: {
      h1: ["Up the ladder,", "down the snake"], lead: "Your proud moments go up. Your naughty ones slide down.",
      steps: [["Write 8 short stories", "One line each. We give you ideas.", "climb"], ["Check your sample", "See 4 squares before you pay.", "cards"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["dice", "Roll and move"], ["chat", "Land on a story? Go up or slide down"], ["cup", "First to square 100 wins"]],
      box: ["Folding game board, 18 by 18 inches", "100 squares, up to 12 with your stories", "4 pawns and 1 die", "Box with your family name"], second: "Second copy for the grandparents",
      faq: [["I can't think of 8 stories", "We show 12 ideas, like a first bike ride or paint on the wall."], ["Is it hard to learn?", "No. Roll the dice, then go up or slide down. It is all luck."]],
    },
    jigsaw: {
      h1: ["Your photo,", "piece by piece"], lead: "24 classic pieces that lock together.", cta: "Create my puzzle",
      steps: [["Add one photo", "Big, clear, with good light.", "photo"], ["Check your sample", "See 4 pieces before you pay.", "lock"], ["Build it together", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Mix the pieces"], ["grid", "Lock them together"], ["heart", "See your family again"]],
      box: ["24 pieces that lock together", "Finished size: 8.25 by 10.5 inches", "Box with your photo and family name"], second: "Second copy for the grandparents",
      faq: [["What photo works best?", "The original from your phone, not a screenshot. Leave some space around the faces."], ["Is there a minimum age?", "Yes, 14. The box has small pieces, so keep it away from children under 3."]],
    },
    twosided: {
      h1: ["Flip it over", "for the secret"], lead: "Your photo on the front. A hidden message on the back.", cta: "Create my puzzle",
      steps: [["Add one photo", "That is the front.", "photo"], ["Write your secret", "Or add a second photo.", "secret"], ["Watch them find it", "We print it and ship it to your door.", "box"]],
      play: [["grid", "Build the photo"], ["cards", "Turn over every piece"], ["heart", "Build it again and read the message"]],
      box: ["24 thick square pieces, 2 inches each, printed on both sides", "Finished size: 12 by 8 inches", "Box with your photo and family name"], second: "Second copy for the grandparents",
      faq: [["What can I write?", "Up to 90 letters. A birthday wish, a trip or a big question."], ["Do the pieces lock together?", "No. They are square, with straight edges, and lie side by side."]],
    },
    couplecards: {
      h1: ["Two hearts,", "one deck"], lead: "One of you is hearts and diamonds. The other is spades and clubs.",
      steps: [["Add your names", "And one photo each.", "pair"], ["Check your sample", "See 4 cards before you pay.", "cards"], ["Play together", "We print it and ship it to your door.", "box"]],
      play: [["face", "Faces take the place of the symbols"], ["cards", "Numbers stay in the corners"], ["cup", "Play any card game you know"]],
      box: ["52 cards and 2 jokers", "Aces, kings, queens and jacks of the two of you", "Box with your photo and names"], second: "Second game, a gift for another couple",
      faq: [["Can we use it for normal card games?", "Yes. It is a full deck in the usual size."], ["Is it a good wedding gift?", "Yes. You only need one photo of each person and their OK."]],
    },
    never: {
      h1: ["Never have I ever,", "about us"], lead: "54 small confessions with your two names on them.", adult: true,
      steps: [["Add your names", "And your first date.", "pair"], ["Check your sample", "See 4 cards before you pay.", "cards"], ["Tell the truth", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Read a card out loud"], ["chat", "Did it? Raise your hand and tell the story"], ["cup", "Fewest hands up wins"]],
      box: ["54 cards with your names", "One page with the rules", "Box with your names"], second: "Second game, a gift for another couple",
      faq: [["How spicy is it?", "Flirty and funny. Nothing explicit."], ["Can we skip a card?", "Always. Skip any card you do not like."]],
    },
    knowme: {
      h1: ["How well do", "you know me?"], lead: "54 questions about the two of you.", adult: true,
      steps: [["Add your names", "And your first date.", "pair"], ["Check your sample", "See 4 cards before you pay.", "cards"], ["Find out who knows more", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Read a question about your partner"], ["chat", "Say your answer. Your partner says the real one"], ["cup", "Right? Keep the card. Most cards wins"]],
      box: ["54 question cards with your names", "One page with the rules", "Box with your names"], second: "Second game, a gift for another couple",
      faq: [["We just met. Is it too hard?", "No. It is a good way to ask things you never asked."], ["Can friends play too?", "It is made for two, but couples can play against couples."]],
    },
    coupons: {
      h1: ["36 ways to say", "I love you"], lead: "Coupons with your two names. Give one, any day.",
      steps: [["Add your names", "And your first date.", "pair"], ["Check your sample", "See 4 coupons before you pay.", "cards"], ["Give the first one", "We print it and ship it to your door.", "box"]],
      play: [["cards", "Pick a coupon"], ["heart", "Give it to your partner"], ["cup", "They use it when they want"]],
      box: ["36 coupons, the size of a playing card", "Your two names on them", "Box with your names"], second: "Second game, a gift for another couple",
      faq: [["Do the coupons end?", "No. Use them this week or next year."], ["Are they spicy?", "No. They are sweet, like breakfast in bed or a night with no dishes."]],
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
    clock: '<path d="M6 3h12M6 21h12M7 3c0 5 3 6 5 9-2 3-5 4-5 9M17 3c0 5-3 6-5 9 2 3 5 4 5 9"/>',
    heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>',
  };
  var id = document.body.getAttribute("data-game"), p = P[id], g = window.GAMES.byId(id), esc = Studio.esc;
  var cta = p.cta || "Create my game", couple = g.cat === "couples", owner = couple ? "Sam & Alex" : "The Fergusons";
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
    suits: function () { return ["scene", '<div class="suitrow">' + [["s", 0], ["h", 4], ["d", 2], ["c", 1]].map(function (x) { return "<span>" + img(x[1]) + Naipes.icon(x[0]) + "</span>"; }).join("") + "</div>"]; },
    shout: function () { return ["scene", '<div class="ask"><b>Crazy Fergusons</b><span class="tag on">Last one!</span></div>']; },
    habit: function () { return ["scene", '<div class="ask"><b>Dad looking for his keys</b><span class="tag on">Act it out</span></div>']; },
    climb: function () { return ["scene", '<div class="ask"><b>Mia drew on the wall</b><span class="tag on">Slide down</span></div>']; },
    grumpy: function () { return ["scene", '<span class="disc red">' + img(1, true) + "<b>The grumpy one</b></span>"]; },
    secret: function () { return ["scene", '<div class="ask"><b>Pack your bags. We are going to the beach!</b></div>']; },
    lock: function () { return ["scene", Art.jigsaw("img/producto-familia-750.jpg", 6, 4, [8, 9, 14, 15], false, true)]; },
    cards: function () { return ["scene", DUO ? '<div class="print">' + duoCards().slice(0, 2).join("") + "</div>" : '<div class="cards8 four">' + sample().slice(0, 4).join("") + "</div>"]; },
    box: function () { return ["scene", '<div class="boxmock"><div class="bs">' + esc(g.name) + '</div><div class="bt">' + esc(owner) + "</div></div>"]; },
  };
  // Cuatro a la vista y el resto tapado: lo mismo que ve el cliente en su muestra.
  // Juegos con la carta de la pareja: a quién muestra (0, 1 o los dos), la frase y el mazo.
  var DUO = {
    spicy: [[0, "Sam, when did you know you loved Alex?", "Love"], [1, "Alex, what should Sam wear more often?", "Fire"], [0, "Sam, what was Alex like at 15?", "Know me"], [[0, 1], "What would your perfect night alone look like?", "Fire"]],
    jealous: [[0, "Sam laughs a lot with the waiter."], [1, "Alex turns the phone face down when you walk in."], [0, "Sam takes a new friend to Tony's Pizza."], [1, "A coworker saves Alex a seat every single day."]],
  }[id];
  function duoCards() { return DUO.map(function (c) { return Pareja.card([].concat(c[0]).map(function (i) { return Avatars.PAIR[i]; }), c[1], false, c[2]); }); }
  function sample() {
    var faces = [0, 4, 5, 3], word = {
      goose: ["Burned pancakes", "Week at the lake", "Lost the exit", "First goal"], ludo: ["Burned pancakes", "Week at the lake", "Lost the exit", "First goal"],
      charades: ["Dad's lost keys", "Grandma on the phone", "Leo's goal dance", "Mom's selfie"], snakes: ["First bike ride", "Paint on the wall", "Lost tooth", "Ate the cake"],
      never: ["Read your phone", "Hid a snack", "Faked a call", "Kept a gift"], knowme: ["Best trip?", "First crush?", "Big fear?", "Dream job?"], coupons: ["Movie night", "No dishes", "Sleep late", "Long hug"],
    }[id];
    var deck = {
      cards: [["A", "s", 0], ["10", "h", 4], ["7", "d", 2], ["K", "c", 1]], poker: [["K", "h", 4], ["A", "d", 2], ["Q", "s", 0], ["8", "c", 1]],
      couplecards: [["K", "h", 0], ["Q", "s", 1], ["A", "d", 0], ["7", "c", 1]], crazy: [["7", 0, 0], ["Skip", 1, 4], ["+2", 2, 2], ["4", 3, 1]],
    }[id];
    var open;
    if (deck) open = deck.map(function (d) { return '<div class="c">' + (id === "crazy" ? Naipes.crazy : Naipes.poker)(d[0], d[1], id === "couplecards" ? Avatars.PAIR[d[2]] : Avatars.realSrc(d[2])) + "</div>"; });
    else if (id === "dominoes") open = [[0, 4], [5, 5], [3, 0], [4, 5]].map(function (d) { return '<div class="c"><span class="dom">' + img(d[0], true) + img(d[1], true) + "</span></div>"; });
    else open = word ? word.map(function (w) { return '<div class="c"><span class="txt">' + w + "</span></div>"; }) : faces.map(function (i) { return '<div class="c">' + img(i, true) + "</div>"; });
    return open.concat(["", "", "", ""].map(function () { return '<div class="c off"><i>?</i></div>'; }));
  }
  function start(label) { return '<button class="btn" type="button" data-start>' + label + "</button>"; }
  var usual = [["Do I see it before I pay?", "You see 4 " + ({ puzzle: "pieces", tictactoe: "pieces", four: "pieces", goose: "squares", ludo: "squares", snakes: "squares", checkers: "pieces", dominoes: "pieces", jigsaw: "pieces", twosided: "pieces", coupons: "coupons" }[id] || "cards") + ". The rest is a surprise in the box."], ["Can I fix something?", "Yes. You check everything before you pay."]];
  var buy = p.tiers ? '<div class="tiers two">' + p.tiers.map(function (t) { return '<div class="tier"><b>' + t[0] + '</b><span class="amt" data-price="' + t[1] + '">$' + t[1] + "</span><small>" + t[2] + "</small></div>"; }).join("") + '</div><p class="center-t"><span class="sale-note" data-sale hidden></span></p><p class="muted center-t">' + p.second + ": 20% off</p>"
    : '<div class="price1"><span class="amt" data-price="' + g.from + '">$' + g.from + '</span><span class="sale-note" data-sale hidden></span><small>' + p.second + ': <span data-second="' + g.from + '"></span> (20% off)</small>' + start(cta) + "</div>";

  document.getElementById("s-landing").innerHTML =
    '<header class="nav"><details class="menu"><summary aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary></details><a class="logo" href="index.html"><img src="img/logo.svg" width="74" height="34" alt="TGF"></a><nav class="links" aria-label="Main"><a href="family-games.html" data-type="family">Family games</a><a href="couples-games.html" data-type="couples">For couples</a><a href="quick-games.html" data-type="quick">Quick games</a><a href="photo-puzzles.html" data-type="puzzles">Photo puzzles</a><a href="#how">How it works</a></nav></header>' +
    '<div class="hero"><div class="hero-copy"><h1>' + p.h1[0] + ' <span class="u">' + p.h1[1] + '<svg viewBox="0 0 100 9" preserveAspectRatio="none" aria-hidden="true"><path d="M1 6C25 1 70 1 99 5 70 4 30 5 1 8z" fill="#d94e18"/></svg></span></h1><p class="lead">' + p.lead + '</p><button class="btn" id="ctaStart" type="button">' + cta + '</button></div><div class="hero-art" data-art="' + id + '"></div></div>' +
    '<p class="strip">' + (p.adult ? "For adults only, 18+" : "See a sample before you pay") + "</p>" +
    '<div class="band mint" id="how"><h2>Just 3 simple steps</h2><p class="intro">About 5 minutes on your phone</p><ol class="steps">' + p.steps.map(function (s, i) { var sc = SCENE[s[2]](); return '<li class="step"><div class="' + sc[0] + '" aria-hidden="true">' + sc[1] + '</div><div class="top"><span class="n">' + (i + 1) + "</span><b>" + s[0] + "</b></div><p>" + s[1] + "</p></li>"; }).join("") + "</ol></div>" +
    (g.cat === "puzzles" ? "" : '<div class="band cream"><h2>See a sample first</h2><p class="intro">See 4 before you pay. The rest is a surprise in the box.</p>' + (DUO ? (DUO[0][2] ? Pareja.decks() : "") + '<div class="print wide" aria-hidden="true">' + duoCards().join("") + "</div>" : '<div data-sample="' + id + '" aria-hidden="true"></div>') + start(cta) + "</div>") +
    '<div class="band"><h2>How you play</h2><div class="play">' + p.play.map(function (x) { return "<div><span>" + icon(x[0]) + "</span><b>" + x[1] + "</b></div>"; }).join("") + '</div><p class="muted center-t">' + g.players + " &middot; " + g.age.toLowerCase() + " &middot; " + g.time.replace("min", "minutes") + "</p></div>" +
    '<div class="band peach"><h2>What\'s in the box</h2><ul class="inbox">' + p.box.map(function (b) { return "<li>" + b + "</li>"; }).join("") + "</ul>" + buy + "</div>" +
    '<div class="band"><h2>' + (couple ? "More for couples" : "More games") + '</h2><div class="ggrid" id="gameGrid"></div></div>' +
    '<div class="band faq"><h2>Questions</h2>' + p.faq.concat(usual).map(function (q) { return "<details><summary>" + q[0] + "</summary><p>" + q[1] + "</p></details>"; }).join("") + "</div>" +
    '<div class="closing"><h2>' + (p.adult ? "Ready for date night?" : couple ? "Ready to make yours?" : "Ready for game night?") + '</h2><button class="btn white" type="button" data-start>' + cta + "</button></div>" +
    '<footer class="foot"><p>Product images are illustrations. The final game may look different.</p><p><a href="index.html">All games</a> &middot; <a href="privacy.html">Privacy</a> &middot; <a href="terms.html">Terms</a></p></footer>' +
    '<div class="sticky landing-sticky" id="landingSticky"><button class="btn" type="button" data-start>' + cta + (p.tiers ? ", from" : ",") + ' <span data-price="' + g.from + '"></span></button></div>';
  if (DUO) Pareja.fit();
})();
