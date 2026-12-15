# AppCorus V3.8.7.2 · Implementación visual de Esquemas

## Resumen

Se corrigió el recorte de las acciones de consulta en las filas del esquema. La causa era la combinación de una anchura fija de 34 px para el botón de acción en el media query móvil y una regla de tema con prioridad `!important` que volvía a pintar el texto. El ancho mínimo heredado de `.momento` también podía exceder la primera columna del grid.

## Cambio aplicado

La hoja nueva `css/esquemas-reader-3872.css` se carga después de `design-system-3871.css`. Para los botones transformados por `appCorusEsquemaActivarCantosCantoral` define tres columnas: momento, texto flexible y acción de consulta. La acción conserva la etiqueta completa; se desactiva el pseudo-elemento de flecha anterior. Las filas no transformadas mantienen dos columnas.

## No se modificó

- `js/app.js` y la función `appCorusEsquemaActivarCantosCantoral`.
- `js/experience-3860.js` y el visor rápido.
- Selección de cantos, Cantoral, datos de esquemas o relaciones de archivo.
- `backend/Code.gs`, Google Sheets, Drive o permisos.

## Publicación

Reemplazar el frontend completo desde el ZIP V3.8.7.2 y abrir `actualizar.html`. No es necesario volver a desplegar Apps Script.

## Pruebas y límites

Verificaciones realizadas: estructura del ZIP, sintaxis de recursos JS/CSS, referencias locales y pruebas de disposición estática a distintos anchos de pantalla. No se afirma que el visor, los permisos o las llamadas de backend se hayan probado en producción. Debe verificarse la apertura de «Ver letra» y «Abrir archivo» desde una sesión autenticada real.
