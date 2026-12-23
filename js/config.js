// Configuración del sitio. Lo que queda vacío no mide nada, y sin apiUrl el pago muestra "Checkout is not open yet".
// Nada de esto es secreto: son IDs y claves públicas. Nunca pongas acá una clave de Stripe (sk_...).
window.TRACK_CONFIG = {
  metaPixelId: "995687340052119",  // Píxel de Meta. No mide en localhost, con ?demo=1 ni si el navegador pide no ser seguido
  ga4Id: "G-6LVE2ZQHS2",   // Analytics directo, sin Tag Manager. No mide en localhost ni con ?demo=1
  // Guarda en Supabase el mail del paso a paso, hasta 12 meses sin actividad. Vacío = no se guarda.
  leadEndpoint: "https://xdoncgjuiqmuayzpkabv.supabase.co/functions/v1/guardar-mail",
  // Anota quién volvió desde un mail, las bajas y quién quiere seguir en la lista.
  contactEndpoint: "https://xdoncgjuiqmuayzpkabv.supabase.co/functions/v1/contacto",
  // Funciones de Supabase que cotizan el envío y abren el pago. Vacío = "Checkout is not open yet".
  apiUrl: "",               // https://<proyecto>.supabase.co/functions/v1
  apiKey: "",               // clave pública (sb_publishable_...). Nunca la secreta
};
