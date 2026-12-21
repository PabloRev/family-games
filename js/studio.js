// Muestra: 4 personajes, cartas o casilleros. El resto del juego nunca se manda ni se muestra.
// ÚNICO PUNTO DE CONEXIÓN de la generación: Studio.makeSample. Hoy simula la espera y devuelve lo que ya tenía el cliente.
//
// Entra:  { game, funnelId, email, family, consent, items: [{ id, name, text, image }] }
//         items trae como máximo 4. image() devuelve una promesa con el recorte (Blob JPEG de hasta 1024 px) o null.
// Sale:   promesa de { draft, items: [{ id, src }] }
//         src vacío = la página muestra lo que ya tenía. draft true = la página avisa que es un borrador.
// Error:  rechazar la promesa. La página ofrece "Try again" sin perder nada.
// El límite de una muestra por pedido hoy lo cuida solo la página: el servidor tiene que cuidarlo también.
(function () {
  var SAMPLE = 4, TIMEOUT = 120000;

  function generate(o) {
    return new Promise(function (res) {
      setTimeout(function () { res({ draft: true, items: o.items.map(function (i) { return { id: i.id, src: "" }; }) }); }, 2200);
    });
  }

  function makeSample(o) {
    if (!o.items.length || o.items.length > SAMPLE) return Promise.reject(new Error("la muestra lleva de 1 a " + SAMPLE));
    var limit;
    return Promise.race([generate(o), new Promise(function (_, rej) { limit = setTimeout(function () { rej(new Error("timeout")); }, TIMEOUT); })])
      .finally(function () { clearTimeout(limit); });
  }

  // Barra de espera: avanza sola hasta 90% y termina cuando llega la muestra.
  function progress(el) {
    var t0 = Date.now(), iv = setInterval(function () { el.style.width = 90 * (1 - Math.exp(-(Date.now() - t0) / 1500)) + "%"; }, 100);
    return function () { clearInterval(iv); el.style.width = "100%"; };
  }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function coveredHtml(names) { return names.map(function (n) { return '<div class="card off"><i aria-hidden="true">?</i>' + (n ? '<div class="cn">' + esc(n) + "</div>" : "") + "</div>"; }).join(""); }

  window.Studio = { SAMPLE: SAMPLE, makeSample: makeSample, progress: progress, coveredHtml: coveredHtml, esc: esc };
})();
