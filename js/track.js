// Capa única de medición. Cada evento:
// 1) se empuja a window.dataLayer (sirve para GTM si algún día se usa),
// 2) va a GA4 (gtag) si hay GA4_MEASUREMENT_ID,
// 3) va al Meta Pixel (fbq) si hay META_PIXEL_ID, con eventID para dedupe,
// 4) si Conversions API está prendida, los eventos estándar se repiten por servidor (/api/track) con el mismo event_id.
// Los IDs llegan de /js/config.js (variables del Worker). Vacíos = no se carga nada externo.
// Ver eventos en consola: agregar ?debug_events=1 a la URL.
(function () {
  var C = Object.assign({ metaPixelId: "", ga4Id: "", capi: false, currency: "USD" }, window.TRACK_CONFIG || {});
  var DEBUG = /[?&]debug_events=1/.test(location.search);
  window.dataLayer = window.dataLayer || [];

  // La dirección se ve sin .html: tgfgames.com/couples-games. GitHub Pages abre la misma página con y sin él.
  // En localhost y con archivos sueltos queda como está, porque ahí no abre sin .html.
  window.shortUrl = function (url) { return !/^http/.test(location.protocol) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? url : url.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "") || "./"; };
  if (window.shortUrl(location.pathname) !== location.pathname) history.replaceState(history.state, "", window.shortUrl(location.pathname) + location.search + location.hash);

  // GA4 -> nombre de Meta. Estándar: track. Propios del funnel: trackCustom.
  var META_STD = {
    view_item: "ViewContent",
    generate_lead: "Lead",
    add_to_cart: "AddToCart",
    begin_checkout: "InitiateCheckout",
    add_payment_info: "AddPaymentInfo",
    purchase: "Purchase",
  };
  var META_CUSTOM = {
    start_funnel: "StartFunnel",
    step_view: "FunnelStep",
    photo_upload: "PhotoUpload",
    faces_detected: "FacesDetected",
    preview_generated: "PreviewGenerated",
    view_item_list: "ViewGameList",
    select_item: "SelectGame",
    view_cart: "ViewCart",
  };

  // Quien llega desde un mail trae su clave en ?m=. Se saca de la dirección antes de medir: ni Google ni nadie la recibe.
  var mailKey = (location.search.match(/[?&]m=([0-9a-f-]{36})(?=&|$)/i) || [])[1] || "";
  if (mailKey) history.replaceState(history.state, "", location.pathname + location.search.replace(/([?&])m=[0-9a-f-]{36}(&|$)/i, function (x, a, b) { return b ? a : ""; }) + location.hash);
  // accion: "clic", "baja" o "seguir". Devuelve una promesa que falla si no se pudo guardar.
  window.mailAction = function (accion) {
    if (!mailKey || !C.contactEndpoint) return Promise.reject(new Error("no_key"));
    return fetch(C.contactEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true, body: JSON.stringify({ clave: mailKey, accion: accion }) }).then(function (r) {
      if (!r.ok) throw new Error("status " + r.status); return r.json();
    });
  };
  if (mailKey && !document.documentElement.hasAttribute("data-mails")) window.mailAction("clic").catch(function (e) { console.warn("no se anotó la visita desde el mail:", e.message); });

  function cookie(name) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : "";
  }

  // Ni las pruebas locales ni los recorridos de muestra cuentan como visitas.
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || /[?&]demo=1/.test(location.search)) C.ga4Id = C.metaPixelId = "";
  // Global Privacy Control: el navegador pide que no usemos la visita para anuncios.
  if (navigator.globalPrivacyControl) C.metaPixelId = "";

  // _fbc a partir de fbclid si el píxel todavía no lo creó (sirve para CAPI). Sin píxel no se guarda: la persona pidió no ser seguida.
  (function () {
    var m = location.search.match(/[?&]fbclid=([^&]+)/);
    if (C.metaPixelId && m && !cookie("_fbc")) {
      document.cookie = "_fbc=fb.1." + Date.now() + "." + m[1] + "; path=/; max-age=7776000; SameSite=Lax";
    }
  })();

  if (C.ga4Id) {
    var g = document.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(C.ga4Id);
    document.head.appendChild(g);
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    // Sin publicidad personalizada: por acá pasan familias con chicos.
    window.gtag("config", C.ga4Id, { allow_google_signals: false, allow_ad_personalization_signals: false });
  }

  if (C.metaPixelId) {
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    // Solo los eventos de este archivo. Sin esto, Meta junta solo los textos de los botones y de la página.
    window.fbq("set", "autoConfig", false, C.metaPixelId);
    // Cada paso del armado cambia la dirección. Sin esto, Meta cuenta una visita por paso.
    window.fbq.disablePushState = true;
    window.fbq("init", C.metaPixelId);
    window.fbq("track", "PageView");
  }

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function metaParams(p) {
    var out = {};
    if (p.value != null) out.value = p.value;
    if (p.currency) out.currency = p.currency;
    if (p.items && p.items.length) {
      out.content_ids = p.items.map(function (i) { return i.item_id; });
      out.contents = p.items.map(function (i) { return { id: i.item_id, quantity: i.quantity || 1 }; });
      out.content_type = "product";
      out.num_items = p.items.reduce(function (a, i) { return a + (i.quantity || 1); }, 0);
    }
    // Parámetros propios del funnel (paso, fotos, caras) van tal cual en eventos custom.
    ["step_number", "step_name", "photos", "faces_found", "faces_total", "method", "faces"].forEach(function (k) {
      if (p[k] != null) out[k] = p[k];
    });
    return out;
  }

  function track(name, params, opts) {
    params = params || {};
    opts = opts || {};
    var eventId = opts.eventId || name + "_" + uid();
    var ecommerce = null;
    if (params.items) {
      ecommerce = { currency: params.currency || C.currency, value: params.value, items: params.items };
      if (params.transaction_id) ecommerce.transaction_id = params.transaction_id;
    }
    var flat = {};
    Object.keys(params).forEach(function (k) { if (k !== "items") flat[k] = params[k]; });

    if (ecommerce) window.dataLayer.push({ ecommerce: null });
    var dl = Object.assign({ event: name, event_id: eventId }, flat);
    if (ecommerce) dl.ecommerce = ecommerce;
    window.dataLayer.push(dl);

    if (C.ga4Id && window.gtag) window.gtag("event", name, Object.assign({}, params, { event_id: eventId }));

    var mp = metaParams(params);
    if (C.metaPixelId && window.fbq) {
      if (META_STD[name]) window.fbq("track", META_STD[name], mp, { eventID: eventId });
      else if (META_CUSTOM[name]) window.fbq("trackCustom", META_CUSTOM[name], mp, { eventID: eventId });
    }

    if (C.capi && META_STD[name] && name !== "purchase" && name !== "add_payment_info") {
      var payload = JSON.stringify({
        event_name: META_STD[name],
        event_id: eventId,
        event_source_url: location.href,
        custom_data: mp,
        em: opts.emHash || undefined,
        fbp: cookie("_fbp") || undefined,
        fbc: cookie("_fbc") || undefined,
      });
      try {
        if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([payload], { type: "application/json" }));
        else fetch("/api/track", { method: "POST", body: payload, keepalive: true, headers: { "Content-Type": "application/json" } });
      } catch (e) {}
    }

    if (DEBUG) console.log("[track]", name, META_STD[name] || META_CUSTOM[name] || "-", eventId, params);
    return eventId;
  }

  // Purchase en /gracias: una sola vez por pedido aunque recarguen la página.
  function purchase(d) {
    var key = "purchase_sent_" + d.session;
    try { if (localStorage.getItem(key)) return; } catch (e) {}
    track("purchase", {
      transaction_id: d.transaction_id,
      value: d.value,
      currency: d.currency,
      items: d.items,
    }, { eventId: "purchase_" + d.session });
    try { localStorage.setItem(key, "1"); } catch (e) {}
  }

  async function sha256(s) {
    var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  }

  // Mail del paso a paso y hasta dónde llegó (paso: mail, muestra o carrito). Va a C.leadEndpoint (función guardar-mail). Sin endpoint o con datos de muestra no se guarda.
  // Si falla no frena el juego: reintenta una vez y lo anota en la consola.
  window.sendLead = async function (d) {
    if (!C.leadEndpoint || /[?&]demo=1/.test(location.search)) return;
    // v2: la persona leyó el aviso de 12 meses e ideas cada dos semanas.
    d = Object.assign({ aviso: "v2" }, d);
    for (var i = 0; i < 2; i++) {
      if (i) await new Promise(function (r) { setTimeout(r, 2000); });
      try {
        var r = await fetch(C.leadEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true, body: JSON.stringify(d) });
        if (r.ok) return;
        console.warn("Email not saved:", r.status);
        if (r.status < 500) return;
      } catch (e) { console.warn("Email not saved:", e.message); }
    }
  };

  window.Track = { track: track, purchase: purchase, sha256: sha256, cookie: cookie, config: C };
})();
