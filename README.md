# app-iphone-para-control-de-gastos

App web para llevar los gastos de un negocio desde el iPhone: foto del ticket, forma de pago, fiados por pagar y corte semanal (lunes a domingo).

- `index.html`: toda la app.
- `tests/app.test.js`: prueba en un iPhone simulado con servicios de ejemplo. Requiere Playwright: `node tests/app.test.js`.

La app funciona como artefacto de Claude, que le da el guardado de datos, las fotos, la lectura de tickets y la exportación (`db`, `assets`, `sample` con imágenes, `downloads`, `ui`). Abierta fuera de Claude, no guarda ni lee tickets. Las compras y las fotos no están en este repositorio.
