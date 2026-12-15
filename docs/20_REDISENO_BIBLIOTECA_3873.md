# AppCorus V3.8.7.3 · Rediseño de Biblioteca musical

**Tipo:** versión visual de frontend.

## Objetivo

Convertir Biblioteca musical en un espacio más atractivo y orientado a descubrir, practicar y aprender, conservando la identidad roja/borgoña, blanco aperlado, marfil y dorado de AppCorus.

## Cambios de presentación

- Hero editorial de Biblioteca con los mensajes «Descubre · Practica · Aprende».
- Accesos Cantoral y Formación musical como tarjetas claras con título y descripción.
- Cantoral con encabezado de repertorio, buscador destacado y filtros presentados como herramientas de exploración.
- Resultados del Cantoral con mejor jerarquía de código, título, metadatos y acción.
- Formación musical con tarjetas de categorías más visuales y un espacio de trabajo más claro.
- Ajustes de tarjetas de teoría, rutinas y ejercicios individuales, respetando el contenido generado por la aplicación.
- Adaptación responsive para pantallas anchas, móviles y dispositivos de 360 px o menos.

## Archivos modificados

- `index.html`: solo se enriqueció el marcado de Biblioteca. Se conservaron IDs, nombres de campos, `onclick`, `oninput` y selectores que utiliza JavaScript.
- `css/biblioteca-experience-3873.css`: nueva capa visual aislada bajo `#cantos`.
- `js/boot.js`: revision de caché y carga garantizada de la nueva hoja CSS.
- `firebase-messaging-sw.js`: versión nueva de caché y precarga de la hoja.
- `actualizar.html` y `version.json`: versión 3.8.7.3.

## Elementos que no se modificaron

- `js/app.js` y `js/experience-3860.js` (lógica de Biblioteca y entrenamiento).
- `backend/Code.gs` y su endpoint publicado.
- Google Sheets, registros y estructura del Cantoral.
- PDF, JSON de texto, archivos de Drive, códigos, personalizaciones y permisos.
- Reglas de filtros, búsqueda, apertura de letras y visor.

## Integración y caché

La nueva hoja se carga desde `index.html`, se garantiza también desde `boot.js` y se incorpora al precaché del Service Worker. La revision y el nombre de caché pasan a `3.8.7.3`.

## Pruebas realizadas

- Sintaxis: `node --check` aceptada para `js/boot.js`, `js/app.js`, `js/experience-3860.js` y una copia temporal `.js` de `backend/Code.gs`.
- CSS: analizado con parser; sin errores de sintaxis.
- Referencias locales de `index.html`, `boot.js` y precaché del Service Worker: se verificaron contra los archivos del paquete.
- Presentación: escenarios de Cantoral y Formación musical renderizados con las hojas CSS reales y la cascada en su orden de carga.
- Responsive: 320, 360, 375, 390, 430, 753, 1024 y 1440 px; sin desbordamiento horizontal.
- Se verificó que el buscador reserva espacio para el icono y el texto, y que las tarjetas de Formación musical permanecen dentro del viewport.
- `backend/Code.gs`, `js/app.js` y `js/experience-3860.js` se conservaron byte por byte respecto a V3.8.7.2.
- La integridad del ZIP final debe comprobarse después del empaquetado.

**Límite:** las vistas previas son escenarios de presentación y no ejecutan una sesión autenticada. La búsqueda con datos reales, filtros, apertura de letras/PDF, acceso a Drive y ejercicios deben confirmarse desde la aplicación publicada.

## Publicación

Reemplazar el frontend completo desde el ZIP V3.8.7.3, respetando la raíz y las carpetas; después abrir `actualizar.html`. No se requiere volver a desplegar Apps Script.
