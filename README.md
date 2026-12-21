# Tienda de juegos familiares (GitHub Pages)

Sitio estático: tienda principal + Who's Who, Timeline, Trivia y Board game, con paso a paso y medición.
Se edita a mano. El generador viejo (`tools/build_pages.sh`) no se usa más: pisaría estos cambios.

## Muestra y generación
- El cliente elige 4 personajes, cartas o casilleros y ve solo esos. El resto va tapado, antes y después de pagar.
- La generación se conecta en un solo lugar: `Studio.makeSample` en `js/studio.js`. Hoy simula la espera. El formato de entrada y salida está ahí.
- `js/crops.js` guarda en el teléfono los recortes grandes (hasta 1024 px) y los borra a las 24 horas.
- Con `?demo=1` cada paso ofrece datos de muestra.
- Las imágenes de `img/` son inventadas: ninguna persona es real.

## Publicar
1. Subir esta carpeta a un repositorio de GitHub (rama `main`, en la raíz).
2. En el repo: Settings > Pages > Source: "Deploy from a branch", rama `main`, carpeta `/ (root)`.
3. Queda en `https://<usuario>.github.io/<repo>/`. GitHub Pages gratis pide repo público; con repo privado hace falta un plan pago de GitHub.

## Configurar (js/config.js)
Todo arranca vacío: no mide nada y el botón de pago dice "Checkout is not open yet".
- `metaPixelId`, `ga4Id`: IDs de Meta y GA4.
- `paymentLinks`: un link de pago de Stripe por versión (12 en total). Usar links de modo prueba hasta aprobar el cobro real.
  En cada link, en "Después del pago", elegir "No mostrar página de confirmación" y poner
  `https://<usuario>.github.io/<repo>/gracias.html?session_id={CHECKOUT_SESSION_ID}`.
  Sumar en cada link un campo "Family name on the box" y pedir dirección de envío (EE.UU.).
- `leadEndpoint`: URL que reciba un POST con el mail del paso a paso (Formspree o Google Apps Script). Vacío = no se guarda.
- Nunca poner una clave de Stripe (`sk_...`) en este repo: todo lo que está acá es público.

## Qué cambia frente a la versión con servidor (Cloudflare)
- El pago va a links de Stripe fijos por versión en lugar de una sesión creada por el servidor.
- Purchase sale solo del navegador en `gracias.html`, y solo si ese navegador empezó el pedido. Se pierde el Purchase desde servidor (Conversions API) y la confirmación del pago contra Stripe en la página de gracias.
- Los mails del paso a paso van a `leadEndpoint` en vez de a la base del Worker.
- El nombre de la familia y la segunda copia no viajan como datos del pedido: el nombre se pide en el link de Stripe y la segunda copia es un link aparte.
- Las fotos siguen sin subirse a ningún lado (igual que antes): hay que pedirlas por mail después del pago.
