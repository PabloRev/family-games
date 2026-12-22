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
  window.Crops = { put: put, get: get };
})();
