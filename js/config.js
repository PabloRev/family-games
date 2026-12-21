// Configuración del sitio. Todo vacío = no mide nada y el pago muestra "Checkout is not open yet".
// Nada de esto es secreto: son IDs públicos y links de pago. Nunca pongas acá una clave de Stripe (sk_...).
window.TRACK_CONFIG = {
  staticSite: true,
  metaPixelId: "",          // ID del píxel de Meta
  ga4Id: "",                // G-XXXXXXX
  leadEndpoint: "",         // URL https que reciba un POST con los mails del paso a paso (Formspree, Google Apps Script)
  shippingCents: 0,         // envío que se muestra (debe coincidir con el link de pago)
  // Links de pago de Stripe, uno por versión. "1" = una copia, "2" = con segunda copia.
  // En cada link, poner como página de confirmación: https://TU-SITIO/gracias.html?session_id={CHECKOUT_SESSION_ID}
  paymentLinks: {
    "juego-12":    { "1": "", "2": "" },   // Who's Who 12 caras: 69 / 69+41
    "juego-16":    { "1": "", "2": "" },   // Who's Who 16 caras: 79 / 79+47
    "juego-24":    { "1": "", "2": "" },   // Who's Who 24 caras: 99 / 99+59
    "timeline-54": { "1": "", "2": "" },   // Timeline: 69 / 69+41
    "trivia-100":  { "1": "", "2": "" },   // Trivia: 59 / 59+35
    "board-1":     { "1": "", "2": "" },   // Board game: 109 / 109+65
  },
};
