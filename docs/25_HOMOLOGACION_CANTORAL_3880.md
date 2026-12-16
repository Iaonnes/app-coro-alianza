# V3.8.8.0 — Presentación de texto musical

Base: V3.8.7.9. Se unifica la tipografía, peso, interlineado, tabulaciones y tratamiento de espacios de editor, vista previa, Cantoral y visor rápido de Esquemas. Las líneas largas se desplazan horizontalmente; el zoom del editor sigue siendo local. No se modifica la persistencia ni la autorización. La vista previa y el render rápido conservan espacios iniciales y finales del texto recibido; el guardado existente puede normalizar extremos.

Archivos: css/cantoral-editor-3878.css (contrato visual), js/cantoral-editor-3878.js (sincronización), js/experience-3860.js (renderLetra), js/app.js (versión de respaldo), archivos de versión y caché.

Pruebas pendientes en producción: comparar un canto con acordes indentados y líneas largas en las tres vistas, verificar edición Superusuario y consulta Integrante, revisar PDF histórico e impresión. La impresión no cambia en esta entrega.

Reversión: restaurar el ZIP 3.8.7.9 completo y renovar caché. No requiere desplegar Apps Script.
