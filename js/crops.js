// Recortes grandes (hasta 1024 px) y juegos del carrito, guardados en este teléfono. No entran en sessionStorage.
// Si el navegador no deja usar IndexedDB, quedan en memoria mientras la página esté abierta. Se borran solos a los 7 días.
(function () {
  var STORE = "crops", WEEK = 7 * 24 * 3600 * 1000, mem = {}, dbp = null;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var r = indexedDB.open("family-games", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE, { keyPath: "id" }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function run(mode, fn) {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, mode), rq = fn(tx.objectStore(STORE));
        tx.oncomplete = function () { res(rq && rq.result); };
        tx.onerror = tx.onabort = function () { rej(tx.error); };
      });
    });
  }
  function warn(e) { console.warn("recortes solo en memoria:", e && e.message); return null; }

  // Devuelve algo solo si quedó guardado en el teléfono.
  function put(id, blob) {
    mem[id] = blob;
    return run("readwrite", function (s) { return s.put({ id: id, blob: blob, at: Date.now() }); }).catch(warn);
  }
  function get(id) {
    if (mem[id]) return Promise.resolve(mem[id]);
    return run("readonly", function (s) { return s.get(id); }).then(function (r) { return r ? r.blob : null; }).catch(warn);
  }
  function sweep() {
    return run("readwrite", function (s) {
      s.openCursor().onsuccess = function (e) {
        var c = e.target.result; if (!c) return;
        if (Date.now() - c.value.at > WEEK) c.delete();
        c.continue();
      };
    }).catch(warn);
  }
  sweep();
  // Un GIF se abre como imagen, pero es chico y animado: no sirve para imprimir ni para encontrar caras.
  // Se miran los primeros bytes, por si el archivo tiene otro nombre.
  async function isGif(file) {
    try { return String.fromCharCode.apply(null, new Uint8Array(await file.slice(0, 4).arrayBuffer())) === "GIF8"; }
    catch (e) { console.warn("no se pudo leer el archivo", e); return file.type === "image/gif"; }
  }

  // Copia para imprimir: el lado largo llega a max px. Al redibujarla se van los datos ocultos de la foto, como el lugar.
  function print(img, max) {
    var k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    var x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, c.width, c.height);
    return new Promise(function (res) { c.toBlob(res, "image/jpeg", 0.9); });
  }

  window.Crops = { isGif: isGif, print: print, NO_GIF: "GIFs don't work here. Pick a JPG or PNG photo.", put: put, get: get };
})();
