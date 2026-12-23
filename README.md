# Tienda de juegos familiares (GitHub Pages)

Sitio estático: tienda principal y 28 juegos en 4 categorías, con paso a paso y medición.

- `js/games.js`: catálogo y precios normales. `js/precios.js`: oferta de la semana, con fechas, y descuento por cantidad (20, 30 y 40%).
- `cart.html`, `js/carrito.js`, `js/pagina-carrito.js`: carrito. Dura 7 días en el teléfono y admite 10 juegos.
- `js/pay.js`: pide el envío y la página de pago al servidor.
- `js/pagina.js`: textos de las páginas de 24 juegos. `js/naipes.js`: dibujo de las cartas con caras (mazo de póker y Crazy Family). `js/flow.js`: pasos de todos menos Who's Who.
- `js/fotos.js`: fotos de producto que existen. Lo escribe `npm run productos`; no se edita a mano.
- Con `?demo=1&day=2027-01-05` se ve la tienda en otra fecha.
Se edita a mano. El generador viejo (`tools/build_pages.sh`) no se usa más: pisaría estos cambios.

## Muestra y generación
- El cliente elige 4 personajes, cartas o casilleros y ve solo esos. El resto va tapado, antes y después de pagar.
- La generación se conecta en un solo lugar: `Studio.makeSample` en `js/studio.js`. Hoy simula la espera. El formato de entrada y salida está ahí.
- `js/crops.js` guarda en el teléfono los recortes grandes (hasta 1024 px) y los borra a los 7 días, junto con los juegos del carrito.
- Con `?demo=1` cada paso ofrece datos de muestra.
- Las imágenes de `img/` son inventadas: ninguna persona es real.

## Publicar
1. Subir esta carpeta a un repositorio de GitHub (rama `main`, en la raíz).
2. En el repo: Settings > Pages > Source: "Deploy from a branch", rama `main`, carpeta `/ (root)`.
3. Queda en `https://<usuario>.github.io/<repo>/`. GitHub Pages gratis pide repo público; con repo privado hace falta un plan pago de GitHub.

## Configurar (js/config.js)
Todo arranca vacío: no mide nada y el botón de pago dice "Checkout is not open yet".
- `metaPixelId`, `ga4Id`: IDs de Meta y GA4.
- `apiUrl`, `apiKey`: dirección de las funciones de Supabase y clave pública. Vacío = no se puede pagar.
- `leadEndpoint`: función que guarda el mail del paso a paso, hasta 12 meses sin actividad. Vacío = no se guarda. Con `?demo=1` no se guarda nada.
- Nunca poner una clave de Stripe (`sk_...`) en este repo: todo lo que está acá es público.

## Pago
- El precio, los descuentos y el envío los calcula el servidor. Si el total que vio el cliente no coincide, no cobra y se lo avisa.
- Los precios están en `js/games.js` y en el servidor. Un test compara las dos tablas: `npm test` en `servidor/`.
- Purchase sale del navegador en `gracias.html`, solo si ese navegador empezó el pedido. Falta el envío desde el servidor.
