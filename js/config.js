// Configuración del sitio. Todo vacío = no mide nada y el pago muestra "Checkout is not open yet".
// Nada de esto es secreto: son IDs y claves públicas. Nunca pongas acá una clave de Stripe (sk_...).
window.TRACK_CONFIG = {
  staticSite: true,
  metaPixelId: "",          // ID del píxel de Meta
  ga4Id: "",                // G-XXXXXXX
  leadEndpoint: "",         // URL https que reciba un POST con los mails del paso a paso (Formspree, Google Apps Script)
  // Funciones de Supabase que cotizan el envío y abren el pago. Vacío = "Checkout is not open yet".
  apiUrl: "",               // https://<proyecto>.supabase.co/functions/v1
  apiKey: "",               // clave pública (sb_publishable_...). Nunca la secreta
};
