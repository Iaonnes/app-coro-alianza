# Línea base y verificaciones realizadas

## Fuente

- Frontend de referencia inicial: ZIP recibido con `version.json` V3.8.7.0.
- Frontend vigente de este paquete: V3.8.7.3.
- Backend: archivo `.gs` compartido en esta conversación, guardado sin cambios en `backend/Code.gs`.

## Verificaciones estáticas

- El ZIP del frontend pudo extraerse y listar sus recursos.
- Se verificaron los recursos activos referenciados desde `index.html`, `boot.js` y Service Worker.
- El backend tiene 16,708 líneas y 231 funciones declaradas; no se detectaron declaraciones duplicadas.
- `node --check` aceptó la sintaxis al comprobar una copia temporal con extensión `.js`.
- Se identificaron 39 nombres literales de acción en los JS cargados; todos aparecen en las rutas directas de `doPost` o en el enrutador de Tesorería del `.gs` recibido.
- Se documentó la estructura exacta de las siete hojas de Tesorería declaradas por el backend.

## No probado

- No se ejecutó el frontend en un navegador con sesión y datos reales durante esta revisión.
- No se ejecutó el `.gs` en el runtime de Apps Script.
- No se llamó al endpoint publicado ni a `estadoSistema`.
- No se verificaron las propiedades del script, permisos, triggers ni la identidad de la cuenta que ejecuta el Web App.
- No se inspeccionaron encabezados vigentes de todas las hojas ni contenido de Drive.
- No se probaron login Google/iOS, push FCM, visor de archivos, pagos, cancelaciones ni operaciones de escritura.

## Diferencia de versión

El frontend informa V3.8.7.0 y `APPCORUS_BACKEND_VERSION` informa 3.8.5.8. Se deja como discrepancia conocida para verificación, no se ajusta automáticamente.

## Línea base de funcionamiento a probar antes de una modificación funcional

1. Login de integrante y lectura de datos de su coro.
2. Login Google como Coordinador de coro, Coordinador General y Superadministrador.
3. Cambio de coro activo del Superadministrador.
4. Consulta/creación/edición/cancelación de evento y actividad.
5. Consulta/creación/edición de esquema.
6. Búsqueda y lectura de Cantoral, visor de texto/PDF.
7. Padrón de miembros.
8. Consulta y operaciones autorizadas de Tesorería en copia de datos.
9. Push y recordatorios, en prueba controlada.
10. PWA y actualización de caché en Android, iOS y escritorio.


## Verificación visual V3.8.7.2 · Esquemas

- Se renderizó un escenario HTML de comprobación con las hojas CSS reales en su orden de cascada y las clases que genera `appCorusEsquemaActivarCantosCantoral`.
- Se revisaron las anchuras de 320, 360, 375, 390, 430, 753 y 1024 px.
- En todas las anchuras, el botón de acción queda dentro de la fila y no provoca desbordamiento horizontal; se verificaron las etiquetas «Ver letra» y «Abrir archivo».
- En 320 px, el botón pasa debajo del título para reservar espacio legible al nombre del canto.
- Se verificó que la fila pendiente continúa con dos columnas.
- Sintaxis del CSS nuevo: aceptada; sintaxis JavaScript: `node --check` aceptada para todos los archivos JS del paquete.
- Referencias locales registradas en `index.html`, `boot.js` y Service Worker: sin rutas faltantes.
- Integridad del ZIP final: pendiente de la comprobación final de empaquetado.

**Límite:** la prueba usó un escenario de presentación con CSS real, no una sesión autenticada de AppCorus. La apertura del visor, acceso a Drive/Cantoral y las llamadas remotas deberán comprobarse desde la aplicación publicada.
