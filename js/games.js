// Catálogo de juegos de la tienda (lo que se muestra). Lo que se cobra lo decide el servidor.
// "from" es el precio normal en dólares. La oferta de la semana y la segunda copia se calculan en js/precios.js.
(function () {
  window.CATEGORIES = [
    { id: "family", name: "Family games", line: "For the whole table" },
    { id: "kids", name: "For kids", line: "Short games for small hands" },
    { id: "puzzles", name: "Photo puzzles", line: "Your photo, in pieces" },
    { id: "couples", name: "For couples", line: "For two adults" },
  ];
  window.GAMES = [
    { id: "whos-who", cat: "family", url: "whos-who.html", name: "Who's Who", line: "Guess the family member. Every face is someone you love.", players: "2 players", age: "Ages 5+", time: "10 min", from: 76, sku: "juego-12" },
    { id: "timeline", cat: "family", url: "timeline.html", name: "Family Timeline", line: "Put your family's moments in order. Who remembers the year?", players: "2 to 8 players", age: "Ages 8+", time: "20 min", from: 76, sku: "timeline-54" },
    { id: "trivia", cat: "family", url: "trivia.html", name: "Family Trivia", line: "100 questions only your family can answer.", players: "2 to 10 players", age: "Ages 8+", time: "30 min", from: 65, sku: "trivia-100" },
    { id: "board", cat: "family", url: "board-game.html", name: "Family Board Game", line: "Roll through grandma's house, the beach trip and every family place.", players: "2 to 6 players", age: "Ages 6+", time: "45 min", from: 120, sku: "board-1" },
    { id: "goose", cat: "family", url: "goose-game.html", name: "Family Goose Game", line: "63 squares. Your family stories send you forward or back.", players: "2 to 6 players", age: "Ages 5+", time: "25 min", from: 109, sku: "goose-63", tag: "New" },
    { id: "ludo", cat: "family", url: "ludo.html", name: "Family Ludo", line: "Four players, four homes, and a family story on the way.", players: "2 to 4 players", age: "Ages 5+", time: "30 min", from: 99, sku: "ludo-4", tag: "New" },
    { id: "match", cat: "kids", url: "match.html", name: "Family Match", line: "Turn two cards. Find the same photo.", players: "1 to 4 players", age: "Ages 3+", time: "10 min", from: 39, sku: "match-24", tag: "New" },
    { id: "tictactoe", cat: "kids", url: "tic-tac-toe.html", name: "Family Tic Tac Toe", line: "Kids against grown-ups. Three faces in a row wins.", players: "2 players", age: "Ages 4+", time: "5 min", from: 49, sku: "tictactoe-10", tag: "New" },
    { id: "four", cat: "kids", url: "four-in-a-row.html", name: "Family Four in a Row", line: "Line up four faces of your team before they do.", players: "2 players", age: "Ages 5+", time: "10 min", from: 59, sku: "four-42", tag: "New" },
    { id: "puzzle", cat: "puzzles", url: "photo-puzzle.html", name: "Family Photo Puzzle", line: "One family photo in 24 or 48 big square pieces.", players: "1 or more players", age: "Ages 4+", time: "20 min", from: 45, sku: "puzzle-24", tag: "New" },
    { id: "spicy", cat: "couples", url: "date-night.html", name: "Spicy Date Night", line: "54 truths and dares with your two names on them.", players: "2 players", age: "Ages 18+", time: "30 min", from: 49, sku: "spicy-54", tag: "18+" },
    { id: "jealous", cat: "couples", url: "how-jealous.html", name: "How Jealous Would You Get?", line: "Rate it from 0 to 10. Then guess your partner's number.", players: "2 players", age: "Ages 18+", time: "30 min", from: 49, sku: "jealous-54", tag: "18+" },
  ];
  // Todo lo que se puede comprar. Es la única tabla de precios de la web; la del servidor tiene que dar igual.
  window.SKUS = {
    "juego-12": { game: "whos-who", price: 76, detail: "12 faces" }, "juego-16": { game: "whos-who", price: 87, detail: "16 faces" }, "juego-24": { game: "whos-who", price: 109, detail: "24 faces" },
    "timeline-54": { game: "timeline", price: 76 }, "trivia-100": { game: "trivia", price: 65 }, "board-1": { game: "board", price: 120 },
    "goose-63": { game: "goose", price: 109 }, "ludo-4": { game: "ludo", price: 99 },
    "match-24": { game: "match", price: 39 }, "tictactoe-10": { game: "tictactoe", price: 49 }, "four-42": { game: "four", price: 59 },
    "puzzle-24": { game: "puzzle", price: 45, detail: "24 pieces" }, "puzzle-48": { game: "puzzle", price: 59, detail: "48 pieces" },
    "spicy-54": { game: "spicy", price: 49 }, "jealous-54": { game: "jealous", price: 49 },
  };
  window.SIZED = { "whos-who": true, puzzle: true }; // juegos con más de un tamaño
  window.PACK = ["whos-who", "timeline", "trivia", "board"]; // Family Game Night
  window.GAMES.byId = function (id) { return window.GAMES.filter(function (g) { return g.id === id; })[0]; };
})();
