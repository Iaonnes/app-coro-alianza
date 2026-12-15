# AppCorus V3.8.7.4 — Refinamiento de Biblioteca y actualizador

## Motivo
Las capturas compartidas después de publicar V3.8.7.3 mostraron dos incidencias: el aviso «Nueva versión disponible» permanecía superpuesto sobre el contenido y la Biblioteca se mostraba con la jerarquía visual desordenada. La etiqueta de la aplicación indicaba V3.8.7.2 mientras el manifiesto remoto anunciaba V3.8.7.3, señal de que el navegador seguía ejecutando recursos locales anteriores frente a un `version.json` más nuevo.

## Cambios
- Se agregó `css/biblioteca-refine-3874.css` como capa aditiva de presentación, cargada después de `biblioteca-experience-3873.css`.
- Se simplificó la portada visual de Biblioteca para reducir competencia con el encabezado institucional rojo.
- Se reorganizó la jerarquía visual de las pestañas Cantoral/Formación, buscador, filtros, tarjetas formativas y espacio de trabajo.
- Se corrigió la cascada del aviso de actualización: ya no puede usar posicionamiento fijo ni cubrir la pantalla.
- El aviso de nueva versión se sustituyó por un botón «Actualizar» en el propio encabezado, con la versión remota en `title` y `aria-label`.
- El botón conserva la búsqueda manual; al detectar una versión disponible, su acción cambia a actualizar.
- Se actualizó versión de respaldo a 3.8.7.4, `boot.js`, `version.json`, `actualizar.html`, Service Worker, precaché y referencias de recursos.

## Archivos funcionales tocados
- `js/app.js`: solo versión de respaldo y gestión de aviso/acción de actualización. No se modifican los módulos de biblioteca ni sus procesos de datos.
- `js/boot.js`: versión y carga de hoja CSS nueva.
- `index.html`: carga de hoja CSS nueva y cache-busting de recursos.
- `firebase-messaging-sw.js`: versión de caché y precaché de la hoja CSS nueva.
- `actualizar.html`, `version.json`: actualización de versión.

## Archivos no modificados
- `js/experience-3860.js` (generación/acciones de Formación musical).
- `backend/Code.gs`.
- PDF y JSON del Cantoral, IDs de cantos, filtros, datos de Google Sheets y permisos.

## Cómo verificar tras publicar
1. La etiqueta bajo el nombre del coro debe indicar V3.8.7.4.
2. No debe aparecer una tarjeta fija «Nueva versión disponible» sobre el contenido.
3. Si hay una versión nueva, el control del encabezado debe decir «Actualizar»; al pulsarlo, la PWA limpia su caché propia y vuelve a abrir la URL conservando `coro` y `canto`.
4. Biblioteca debe mostrar portada editorial, tabs con estilo de selector, Cantoral con buscador/filtros y Formación con tarjetas alineadas.
5. Probar ambos tabs, búsqueda, filtros, apertura de canto, ejercicios y rutinas en una sesión real.

## Reversión
La hoja nueva puede retirarse de `index.html` y `boot.js`; la gestión discreta de actualización se puede revertir restaurando el bloque original de actualización de `js/app.js`. No hay migración de datos ni cambio backend.

## Límite de pruebas
Las pruebas locales de CSS/sintaxis no equivalen a probar con sesión autenticada y datos reales. La aceptación de comportamiento se completa tras revisar el despliegue publicado.
