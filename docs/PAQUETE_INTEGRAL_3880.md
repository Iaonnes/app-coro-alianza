# AppCorus 3.8.8.0 — paquete integral

Base: 3.8.8.0 Homologación. Conserva editor y permisos previos.

- `js/app.js`: implementación activa de filtros: búsqueda por palabras, prioridad de tiempo exacto y alternativas del mismo momento. No mezcla Entrada con Salida. Selector de Esquemas intacto.
- Impresión de texto: fuente monoespaciada, escala común según longitud máxima. Exportación completa PDF: escala común medida con fuente PDF; no se colapsan espacios. Líneas extremadamente largas pueden quedar pequeñas. Impresión histórica conserva su ruta previa (primera página).
- `css/cantoral-editor-3878.css`: resultados adaptables y tarjetas de formación compactas.
- `js/boot.js`, `index.html`, service worker: sufijo de caché integral; versión pública 3.8.8.0. Ejecutar actualizar.html tras publicar.
- Backend y datos intactos. No se migran letras ni se cambian permisos.
- Validar en sesión real: alta/edición por rol, filtros, visor, impresión individual y PDF completo, formación. No se realizaron pruebas de servidor ni de impresión física.
