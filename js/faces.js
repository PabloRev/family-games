// Detección de caras en el teléfono. La foto no sale del dispositivo en este paso.
// Orden: 1) MediaPipe Face Detector (Google, gratis, se carga del CDN la primera vez),
//        2) FaceDetector nativo del navegador si existe,
//        3) null -> la página pasa a modo manual (el cliente toca cada cara).
(function () {
  var MP_VERSION = "1.5.0";
  var MP_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@" + MP_VERSION;
  var MP_MODEL = "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";
  var SMALL_PX = 120; // cara más chica que esto en la foto original: se marca para reemplazar
  var BIG_PX = 1024;  // lado máximo del recorte para el personaje
  var detectorPromise = null;

  function withTimeout(p, ms) {
    return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error("timeout")); }, ms); })]);
  }

  function getMediaPipe() {
    if (detectorPromise) return detectorPromise;
    detectorPromise = withTimeout((async function () {
      var vision = await import(MP_CDN + "/vision_bundle.mjs");
      var fileset = await vision.FilesetResolver.forVisionTasks(MP_CDN + "/wasm");
      var det = await vision.FaceDetector.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MP_MODEL, delegate: "GPU" },
        runningMode: "IMAGE",
        minDetectionConfidence: 0.5,
      });
      return function (canvas) {
        return det.detect(canvas).detections.map(function (d) {
          var b = d.boundingBox; return { x: b.originX, y: b.originY, w: b.width, h: b.height, score: (d.categories[0] || {}).score || 0.5 };
        });
      };
    })(), 15000).catch(function (e) { console.warn("mediapipe no disponible", e && e.message); detectorPromise = null; return null; });
    return detectorPromise;
  }

  async function getNative() {
    if (!("FaceDetector" in window)) return null;
    try {
      var fd = new window.FaceDetector({ fastMode: false, maxDetectedFaces: 40 });
      return async function (canvas) {
        var r = await fd.detect(canvas);
        return r.map(function (f) { var b = f.boundingBox; return { x: b.x, y: b.y, w: b.width, h: b.height, score: 0.6 }; });
      };
    } catch (e) { return null; }
  }

  function iou(a, b) {
    var x1 = Math.max(a.x, b.x), y1 = Math.max(a.y, b.y), x2 = Math.min(a.x + a.w, b.x + b.w), y2 = Math.min(a.y + a.h, b.y + b.h);
    var inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
    return inter / (a.w * a.h + b.w * b.h - inter);
  }
  function nms(boxes) {
    boxes.sort(function (a, b) { return b.score - a.score; });
    var keep = [];
    boxes.forEach(function (b) { if (keep.every(function (k) { return iou(k, b) < 0.35; })) keep.push(b); });
    return keep;
  }

  function toCanvas(img, maxSide) {
    var s = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    var c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    c._scale = s;
    return c;
  }

  // Pasada entera + 4 cuadrantes superpuestos (las fotos grupales traen caras chicas).
  async function runDetector(fn, img) {
    var full = toCanvas(img, 1600), s = full._scale, boxes = [];
    (await fn(full)).forEach(function (b) { boxes.push({ x: b.x / s, y: b.y / s, w: b.w / s, h: b.h / s, score: b.score }); });
    if (Math.max(img.naturalWidth, img.naturalHeight) > 1000) {
      var W = img.naturalWidth, H = img.naturalHeight, tw = W * 0.6, th = H * 0.6;
      var tiles = [[0, 0], [W - tw, 0], [0, H - th], [W - tw, H - th]];
      for (var i = 0; i < tiles.length; i++) {
        var t = document.createElement("canvas"), ts = Math.min(1, 1200 / Math.max(tw, th));
        t.width = Math.round(tw * ts); t.height = Math.round(th * ts);
        t.getContext("2d").drawImage(img, tiles[i][0], tiles[i][1], tw, th, 0, 0, t.width, t.height);
        (await fn(t)).forEach(function (b) {
          boxes.push({ x: tiles[i][0] + b.x / ts, y: tiles[i][1] + b.y / ts, w: b.w / ts, h: b.h / ts, score: b.score * 0.98 });
        });
      }
    }
    return nms(boxes);
  }

  // Cuadrado dentro de la foto original, centrado en la cara. Nunca sale de la foto ni la agranda.
  function square(img, box, pad, down) {
    var W = img.naturalWidth, H = img.naturalHeight;
    var side = Math.min(Math.max(box.w, box.h) * pad, W, H);
    var x = box.x + box.w / 2 - side / 2, y = box.y + box.h / 2 + box.h * down - side / 2;
    return { x: Math.max(0, Math.min(x, W - side)), y: Math.max(0, Math.min(y, H - side)), side: side };
  }
  function draw(img, sq, max) {
    var px = Math.max(1, Math.min(max, Math.round(sq.side))), c = document.createElement("canvas");
    c.width = c.height = px;
    var ctx = c.getContext("2d"); ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sq.x, sq.y, sq.side, sq.side, 0, 0, px, px);
    return c;
  }

  // Dos recortes por cara, los dos sacados del archivo original:
  // src = miniatura ajustada a la cara, para reconocerla en pantalla.
  // blob = el que se usa para el personaje: hasta 1024 px, con pelo, orejas y hombros.
  async function crop(img, box, manual) {
    var thumb = draw(img, square(img, box, manual ? 1 : 1.7, manual ? 0 : -0.08), 240);
    var big = draw(img, square(img, box, manual ? 2 : 2.6, 0.1), BIG_PX);
    var blob = await new Promise(function (res) { big.toBlob(res, "image/jpeg", 0.92); });
    return { src: thumb.toDataURL("image/jpeg", 0.85), blob: blob, px: big.width, small: box.w < SMALL_PX, box: box };
  }

  async function detect(img) {
    var cfg = window.TRACK_CONFIG || {};
    var fn = cfg.noAutoDetect ? null : await getMediaPipe(), method = "mediapipe";
    if (!fn) { fn = await getNative(); method = "native"; }
    if (!fn) return { method: "manual", faces: null };
    try {
      var boxes = await runDetector(fn, img);
      boxes.sort(function (a, b) { return a.y - b.y || a.x - b.x; });
      var faces = [];
      for (var i = 0; i < boxes.length; i++) faces.push(await crop(img, boxes[i]));
      return { method: method, faces: faces };
    } catch (e) {
      console.warn("detección falló", e);
      return { method: "manual", faces: null };
    }
  }

  function loadImage(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () { res(img); };
      img.onerror = rej;
      img.src = url;
    });
  }

  window.Faces = { detect: detect, crop: crop, loadImage: loadImage, SMALL_PX: SMALL_PX };
})();
