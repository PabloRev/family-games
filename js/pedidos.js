// Guarda en el servidor los juegos del carrito justo antes de pagar: textos, nombres y fotos en tamaño de impresión.
// Nada sale del teléfono hasta que el cliente toca "Continue to payment". Un juego ya guardado no se manda de nuevo.
// Errores (e.message): sample_photos, photo_missing, upload, too_many, o el código del servidor. e.line = la línea que falló.
(function () {
  var CONSENT = "2026-12-22-order", AT_ONCE = 3, open = {}; // open: envíos a medias, para retomar sin crear otro pedido

  function fail(code, line) { var e = new Error(code); e.line = line.id; return e; }
  async function put(url, blob) {
    var r = await fetch(url, { method: "PUT", headers: { "Content-Type": "image/jpeg" }, body: blob, signal: AbortSignal.timeout(120000) });
    if (!r.ok) throw new Error("status " + r.status);
  }

  async function prepare(line) {
    var make = await Crops.get("make:" + line.id);
    if (!make) throw fail("photo_missing", line);
    if (make.demo) throw fail("sample_photos", line);
    var blobs = await Promise.all(make.files.map(function (id) { return Crops.get(id); }));
    if (blobs.some(function (b) { return !b; })) throw fail("photo_missing", line);
    return { line: line, make: make, blobs: blobs };
  }

  // Devuelve el carrito con la clave de cada pedido. onPhoto(hechas, total) avisa el avance.
  async function send(cart, onPhoto) {
    // Primero se mira que esté todo: no se manda la mitad de un carrito que no se puede pagar.
    var jobs = await Promise.all(cart.filter(function (l) { return !l.order; }).map(prepare));
    var total = jobs.reduce(function (n, j) { return n + j.blobs.length; }, 0), done = 0;
    for (var i = 0; i < jobs.length; i++) {
      var j = jobs[i], l = j.line, o = open[l.id];
      // Si cambió el juego, el pedido a medias ya no sirve.
      if (!o || o.at !== l.at) {
        var r;
        try { r = await Pay.call("guardar-juego", { sku: l.sku, familia: l.family, email: l.email, permiso: j.make.consent, permiso_version: CONSENT, contenido: j.make.content }); }
        catch (e) { e.line = l.id; throw e; }
        o = open[l.id] = { at: l.at, order: { pedido_id: r.pedido_id, token: r.token }, left: r.subidas };
      }
      done += j.blobs.length - o.left.length; onPhoto(done, total);
      while (o.left.length) {
        var part = o.left.slice(0, AT_ONCE);
        var ok = await Promise.all(part.map(function (s) { return put(s.url, j.blobs[s.archivo - 1]).then(function () { onPhoto(++done, total); return true; }, function (e) { console.warn("no subió una foto:", e.message); return false; }); }));
        o.left = part.filter(function (s, k) { return !ok[k]; }).concat(o.left.slice(AT_ONCE));
        if (ok.indexOf(false) >= 0) { expire(l.id, o); throw fail("upload", l); }
      }
      Cart.setOrder(l.id, o.order); delete open[l.id];
    }
    return Cart.read();
  }
  // Los links de subida duran 2 horas. Pasada una, el próximo intento pide links nuevos.
  function expire(id, o) { if (!o.since) o.since = Date.now(); else if (Date.now() - o.since > 3600e3) delete open[id]; }

  window.Orders = { send: send };
})();
