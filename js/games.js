// Catálogo de juegos de la tienda (lo que se muestra). Lo que se cobra lo decide el servidor.
// "from" es el precio normal en dólares. La oferta de la semana y la segunda copia se calculan en js/precios.js.
(function () {
  window.CATEGORIES = [
    { id: "family", name: "Family games", url: "family-games.html", more: "All about family games", line: "For the whole table" },
    { id: "quick", name: "Quick games", url: "quick-games.html", more: "All about quick games", line: "Easy rules, short rounds" },
    { id: "puzzles", name: "Photo puzzles", url: "photo-puzzles.html", more: "All about photo puzzles", line: "Your photo, in pieces" },
    { id: "couples", name: "For couples", url: "couples-games.html", more: "All about couples games", line: "For two adults" },
  ];
  window.GAMES = [
    { id: "whos-who", cat: "family", url: "whos-who.html", name: "Who's Who", line: "Guess the secret face. Your family hides among our guests.", players: "2 players", age: "Ages 14+", time: "10 min", from: 79, sku: "juego-12" },
    { id: "timeline", cat: "family", url: "timeline.html", name: "Family Timeline", line: "Put your family's moments in order. Who remembers the year?", players: "2 to 8 players", age: "Ages 14+", time: "20 min", from: 79, sku: "timeline-54" },
    { id: "trivia", cat: "family", url: "trivia.html", name: "Family Trivia", line: "108 questions. Vote for the face. The most votes keeps the card.", players: "3 to 7 players", age: "Ages 14+", time: "30 min", from: 59, sku: "trivia-100" },
    { id: "dominoes", cat: "family", url: "dominoes.html", name: "Family Dominoes", line: "Seven faces instead of dots. Match them end to end.", players: "2 to 4 players", age: "Ages 14+", time: "15 min", from: 49, sku: "dominoes-28", tag: "New" },
    { id: "board", cat: "family", url: "board-game.html", name: "Family Board Game", line: "Roll through grandma's house, the beach trip and every family place.", players: "2 to 6 players", age: "Ages 14+", time: "45 min", from: 119, sku: "board-1" },
    { id: "goose", cat: "family", url: "goose-game.html", name: "Family Goose Game", line: "63 squares. Your family stories send you forward or back.", players: "2 to 6 players", age: "Ages 14+", time: "25 min", from: 109, sku: "goose-63", tag: "New" },
    { id: "ludo", cat: "family", url: "ludo.html", name: "Family Ludo", line: "Four players, four homes, and a family story on the way.", players: "2 to 4 players", age: "Ages 14+", time: "30 min", from: 99, sku: "ludo-4", tag: "New" },
    { id: "match", cat: "quick", url: "match.html", name: "Family Match", line: "Turn two cards. Find the same photo.", players: "1 to 4 players", age: "Ages 14+", time: "10 min", from: 39, sku: "match-24", tag: "New" },
    { id: "tictactoe", cat: "quick", url: "tic-tac-toe.html", name: "Family Tic Tac Toe", line: "Two teams. Three faces in a row wins.", players: "2 players", age: "Ages 14+", time: "5 min", from: 49, sku: "tictactoe-10", tag: "New" },
    { id: "four", cat: "quick", url: "four-in-a-row.html", name: "Family Four in a Row", line: "Line up four faces of your team before they do.", players: "2 players", age: "Ages 14+", time: "10 min", from: 59, sku: "four-42", tag: "New" },
    { id: "puzzle", cat: "puzzles", url: "photo-puzzle.html", name: "Family Photo Puzzle", line: "One family photo in 24 or 48 big square pieces.", players: "1 or more players", age: "Ages 14+", time: "20 min", from: 49, sku: "puzzle-24", tag: "New" },
    { id: "spicy", cat: "couples", url: "date-night.html", name: "Spicy Date Night", line: "54 questions for you two: love, fire and know me.", players: "2 players", age: "Ages 18+", time: "30 min", from: 49, sku: "spicy-54", tag: "18+" },
    { id: "jealous", cat: "couples", url: "how-jealous.html", name: "How Jealous Would You Get?", line: "Rate it from 0 to 10. Then guess your partner's number.", players: "2 players", age: "Ages 18+", time: "30 min", from: 49, sku: "jealous-54", tag: "18+" },
    { id: "cards", cat: "family", url: "playing-cards.html", name: "Family Playing Cards", line: "A real 52-card deck. Each suit is someone you love.", players: "1 or more players", age: "Ages 14+", time: "15 min", from: 49, sku: "cards-54", tag: "New" },
    { id: "poker", cat: "family", url: "poker-night.html", name: "Family Poker Night", line: "Your family deck, 100 chips and a one-page rule sheet.", players: "2 to 6 players", age: "Ages 14+", time: "45 min", from: 99, sku: "poker-100", tag: "New" },
    { id: "crazy", cat: "family", url: "crazy-family.html", name: "Crazy Family", line: "Match the color or the number. You pick the name and the shout.", players: "2 to 8 players", age: "Ages 14+", time: "20 min", from: 59, sku: "crazy-108", tag: "New" },
    { id: "bingo", cat: "family", url: "bingo.html", name: "Family Bingo", line: "Call a card, find the face. Five in a row wins.", players: "2 to 6 players", age: "Ages 14+", time: "20 min", from: 69, sku: "bingo-6", tag: "New" },
    { id: "checkers", cat: "family", url: "checkers.html", name: "Family Checkers", line: "Classic checkers, with a face on every piece.", players: "2 players", age: "Ages 14+", time: "20 min", from: 59, sku: "checkers-24", tag: "New" },
    { id: "charades", cat: "family", url: "charades.html", name: "Family Charades", line: "Act out Dad looking for his keys. No words allowed.", players: "4 or more players", age: "Ages 14+", time: "30 min", from: 49, sku: "charades-54", tag: "New" },
    { id: "oldmaid", cat: "quick", url: "old-maid.html", name: "Family Old Maid", line: "Make pairs. Don't get stuck with the grumpy one.", players: "2 to 6 players", age: "Ages 14+", time: "10 min", from: 39, sku: "oldmaid-35", tag: "New" },
    { id: "gofish", cat: "quick", url: "go-fish.html", name: "Family Go Fish", line: "Ask for a face. Collect all 4.", players: "2 to 5 players", age: "Ages 14+", time: "15 min", from: 39, sku: "gofish-36", tag: "New" },
    { id: "snakes", cat: "quick", url: "snakes-and-ladders.html", name: "Family Snakes and Ladders", line: "Proud moments go up. Naughty ones slide down.", players: "2 to 4 players", age: "Ages 14+", time: "25 min", from: 79, sku: "snakes-100", tag: "New" },
    { id: "jigsaw", cat: "puzzles", url: "jigsaw-puzzle.html", name: "Family Jigsaw Puzzle", line: "One photo in 24 classic pieces that lock together.", players: "1 or more players", age: "Ages 14+", time: "20 min", from: 49, sku: "jigsaw-24", tag: "New" },
    { id: "twosided", cat: "puzzles", url: "two-sided-puzzle.html", name: "Secret Message Puzzle", line: "Your photo on the front. A secret message on the back.", players: "1 or more players", age: "Ages 14+", time: "25 min", from: 49, sku: "twosided-24", tag: "New" },
    { id: "couplecards", cat: "couples", url: "couple-playing-cards.html", name: "Couple's Playing Cards", line: "One of you is hearts and diamonds. The other is spades and clubs.", players: "2 players", age: "Adults", time: "15 min", from: 49, sku: "couplecards-54", tag: "New" },
    { id: "never", cat: "couples", url: "never-have-i-ever.html", name: "Never Have I Ever, Us", line: "54 confessions about the two of you.", players: "2 or more players", age: "Ages 18+", time: "30 min", from: 49, sku: "never-54", tag: "18+" },
    { id: "knowme", cat: "couples", url: "how-well-do-you-know-me.html", name: "How Well Do You Know Me?", line: "Guess your partner's answer. Keep the card if you are right.", players: "2 players", age: "Ages 18+", time: "30 min", from: 49, sku: "knowme-54", tag: "18+" },
    { id: "coupons", cat: "couples", url: "love-coupons.html", name: "Love Coupons", line: "36 coupons to give and use. Breakfast in bed is one.", players: "For 2", age: "Adults", time: "All year", from: 39, sku: "coupons-36", tag: "New" },
  ];
  // Todo lo que se puede comprar. Es la única tabla de precios de la web; la del servidor tiene que dar igual.
  window.SKUS = {
    "juego-12": { game: "whos-who", price: 79, detail: "12 faces" }, "juego-16": { game: "whos-who", price: 89, detail: "16 faces" }, "juego-24": { game: "whos-who", price: 109, detail: "24 faces" },
    "timeline-54": { game: "timeline", price: 79 }, "trivia-100": { game: "trivia", price: 59 }, "board-1": { game: "board", price: 119 },
    "goose-63": { game: "goose", price: 109 }, "ludo-4": { game: "ludo", price: 99 },
    "match-24": { game: "match", price: 39 }, "tictactoe-10": { game: "tictactoe", price: 49 }, "four-42": { game: "four", price: 59 },
    "puzzle-24": { game: "puzzle", price: 49, detail: "24 pieces" }, "puzzle-48": { game: "puzzle", price: 59, detail: "48 pieces" },
    "spicy-54": { game: "spicy", price: 49 }, "jealous-54": { game: "jealous", price: 49 },
    "cards-54": { game: "cards", price: 49 }, "poker-100": { game: "poker", price: 99 }, "crazy-108": { game: "crazy", price: 59 }, "bingo-6": { game: "bingo", price: 69 },
    "checkers-24": { game: "checkers", price: 59 }, "charades-54": { game: "charades", price: 49 }, "oldmaid-35": { game: "oldmaid", price: 39 }, "gofish-36": { game: "gofish", price: 39 },
    "dominoes-28": { game: "dominoes", price: 49 }, "snakes-100": { game: "snakes", price: 79 }, "jigsaw-24": { game: "jigsaw", price: 49 }, "twosided-24": { game: "twosided", price: 49 },
    "couplecards-54": { game: "couplecards", price: 49 }, "never-54": { game: "never", price: 49 }, "knowme-54": { game: "knowme", price: 49 }, "coupons-36": { game: "coupons", price: 39 },
  };
  window.SIZED = { "whos-who": true, puzzle: true }; // juegos con más de un tamaño
  window.PACK = ["whos-who", "timeline", "trivia", "board"]; // Family Game Night
  window.GAMES.byId = function (id) { return window.GAMES.filter(function (g) { return g.id === id; })[0]; };
})();
