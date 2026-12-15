# AppCorus · Plan de mejora visual de Esquemas

**Base funcional:** V3.8.7.1  
**Implementación:** V3.8.7.2  
**Alcance:** presentación de las filas y acciones de consulta en la pantalla Esquemas.

## Problema observado

En la captura real de V3.8.7.1, las acciones «Ver letra» aparecían recortadas en el borde derecho de varias filas. La cascada existente establecía en móvil una anchura fija de 34 px y ocultaba el texto con color transparente, mientras que una regla del tema litúrgico volvía a asignar color al texto. El resultado era una etiqueta parcialmente visible. Además, `.momento` heredaba un `min-width` de la hoja principal, lo que podía forzar una primera columna mayor que la definida por el grid.

## Objetivos

1. Mostrar completas las acciones «Ver letra» y «Abrir archivo».
2. Mantener alineadas las tres columnas: momento, canto y acción.
3. Permitir que nombres de canto largos se envuelvan sin provocar desbordamiento.
4. Mantener la etiqueta del momento legible, compacta y compatible con el acento litúrgico.
5. Conservar una distribución de dos columnas para filas sin canto asociado.

## Límites funcionales

Este cambio es exclusivamente CSS. No altera la construcción del esquema, el filtro de cantos, los identificadores de Drive/Cantoral, la apertura del visor, la navegación entre cantos, ni el retorno desde Cantoral al esquema. No altera el backend o los datos.

## Reglas de diseño

- Acción visible: anchura basada en contenido dentro de límites responsivos; texto con posibilidad de dos líneas.
- Etiqueta `.momento`: `min-width: 0` y `max-width: 100%` para anular el ancho heredado.
- Texto `.canto`: columna flexible `minmax(0,1fr)` y `overflow-wrap` controlado.
- Foco de teclado: contorno visible.
- Respeto a `prefers-reduced-motion`.

## Archivos implicados

| Archivo | Responsabilidad |
|---|---|
| `css/esquemas-reader-3872.css` | Reglas visuales aisladas de filas y acciones. |
| `index.html` | Registro de la nueva hoja al final de la cascada. |
| `js/boot.js` | Carga versionada de la hoja. |
| `firebase-messaging-sw.js` | Precaché de la hoja y nueva clave de caché. |
| `actualizar.html` / `version.json` | Publicación y versión del frontend. |

## Validación

La vista previa estática debe comprobarse en anchos de 320, 360, 375, 390, 430, 753 y 1024 px. Se inspecciona que ningún botón o texto quede fuera de la fila, que el nombre largo envuelva y que la fila pendiente siga legible. La apertura real de letra/archivo debe validarse con una sesión activa de AppCorus después de publicar.
