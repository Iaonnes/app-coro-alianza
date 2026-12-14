# AppCorus V3.8.6.4

Corrección puntual de validación de ensayos opcionales.

- Al elegir **Sin ensayo**, fecha, hora y lugar de ensayo no se validan ni bloquean el guardado.
- Al elegir **Con ensayo(s)**, cada ensayo agregado sigue requiriendo fecha, hora y lugar.
- La fecha, hora y lugar de la **celebración principal** siguen siendo obligatorios.
- No cambia el payload, las acciones API, el backend, Esquemas, Cantoral ni las sugerencias por tiempo litúrgico y momento de misa.


Hotfix de estabilidad para Administración.

## Corrección principal
- Corrige el ciclo infinito del `MutationObserver` del selector inteligente de cantos.
- Ese ciclo reescribía los botones `Elegir canto / Quitar`, se autodisparaba y congelaba **Nueva actividad** y **Nuevo esquema**.
- El selector ahora es idempotente: se instala una sola vez por campo.
- El observer agrupa ráfagas de cambios y ya no puede entrar en recursión visual.

## Seguridad de carga
- `obtenerEsquemasAdmin` y `obtenerArchivosCantos` tienen timeout de 15 segundos para evitar pantallas eternas de `Preparando...` / `Cargando...`.
- No cambia el formato de guardado, tablas, IDs ni contrato del backend.

## Tema litúrgico
- Adviento: morado.
- Navidad: blanco + dorado; 25 de diciembre dorado protagonista.
- Tiempo Ordinario: verde.
- Cuaresma: morado.
- Gaudete / Laetare: rosa + blanco + dorado.
- Semana Santa: color por día.
- Domingo de Resurrección: dorado protagonista.
- Tiempo Pascual: blanco + dorado.
- Celebraciones marianas: azul.
- Virgen de Guadalupe: verde + blanco + rojo + detalles dorados.
- Fiesta patronal Reina de los Mártires: rojo dominante.

El motor visual sigue separado en `js/theme-liturgico-3860.js` y `css/theme-liturgico-3860.css`, y nunca usa nombres de cantos para decidir el tema.

## Backend
Compatible con la implementación Apps Script ya publicada (implementación 56 / backend 3.8.5.8). No requiere volver a desplegar el `.gs`.


## V3.8.6.3 · Sugerencias de cantos por esquema

Al seleccionar un canto dentro de un esquema, el selector prioriza:

1. Cantos que coinciden con el **tiempo litúrgico del esquema + momento de la misa**.
2. Otros cantos del mismo **tiempo litúrgico**.
3. Cantos del mismo **momento** pertenecientes a otros tiempos.

La búsqueda por nombre/código continúa siendo global y **Ver todo el cantoral** sigue mostrando el catálogo completo. No cambia el guardado del esquema ni el backend.


## V3.8.6.3 · Prioridad coherente en búsquedas

En el selector de cantos de Esquemas y en el buscador general del Cantoral, cuando se eligen tiempo litúrgico y momento:

1. Primero aparecen los cantos que coinciden con ambos criterios.
2. Después aparecen todos los cantos correspondientes al mismo momento, aunque pertenezcan a otro tiempo litúrgico.
3. Al final aparecen alternativas del mismo tiempo litúrgico que corresponden a otros momentos.

La búsqueda por texto sigue siendo global, pero ordena primero los resultados que mejor corresponden al momento y tiempo seleccionados. No se modifican el backend, el guardado de esquemas ni las fichas del cantoral.


## V3.8.6.4 · Identidad de marca + acentos litúrgicos ligeros

- La identidad roja de AppCorus, fondos aperlados y detalles dorados permanece fija.
- Los iconos de la navegación inferior adoptan el color del tiempo litúrgico; el texto y las acciones principales mantienen la jerarquía roja de marca.
- Los colores litúrgicos existentes del calendario se conservan.
- Navidad (25 de diciembre) y Domingo de Resurrección reciben un tratamiento especial con mayor presencia de blanco aperlado y dorado, sin sustituir el encabezado rojo ni los botones principales.
- El motor visual solo escribe variables `--appcorus-liturgical-*`; ya no reemplaza variables globales de marca ni aplica colores litúrgicos a todos los botones, formularios, tarjetas o paneles.
- No se modificaron `js/app.js`, los datos del Cantoral, el backend ni los contratos API.
