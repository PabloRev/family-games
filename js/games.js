// Catálogo de juegos de la tienda (lo que se muestra). Lo que se cobra lo decide el servidor (src/catalog.js).
(function () {
  window.GAMES = [
    {
      id: "whos-who", url: "whos-who.html", name: "Who's Who", tag: "New",
      line: "Guess the family member. Every face is someone you love.",
      players: "2 players", age: "Ages 5+", time: "10 min", from: 69, sku: "juego-12", photo: "img/producto-mesa-750.jpg",
      needs: "1 family photo",
    },
    {
      id: "timeline", url: "timeline.html", name: "Family Timeline", tag: "New",
      line: "Put your family's moments in order. Who remembers the year?",
      players: "2 to 8 players", age: "Ages 8+", time: "20 min", from: 69, sku: "timeline-54",
      needs: "15 to 20 photos",
    },
    {
      id: "trivia", url: "trivia.html", name: "Family Trivia", tag: "New",
      line: "100 questions only your family can answer.",
      players: "2 to 10 players", age: "Ages 8+", time: "30 min", from: 59, sku: "trivia-100",
      needs: "Names and a few answers",
    },
    {
      id: "board", url: "board-game.html", name: "Family Board Game", tag: "New",
      line: "Roll through grandma's house, the beach trip and every family place.",
      players: "2 to 6 players", age: "Ages 6+", time: "45 min", from: 109, sku: "board-1",
      needs: "Your family places",
    },
  ];
  window.GAMES.byId = function (id) { return window.GAMES.filter(function (g) { return g.id === id; })[0]; };
})();
