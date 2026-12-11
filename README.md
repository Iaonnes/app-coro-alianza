# AppCorus V3.8.5.1 — Letra rápida homogénea

## Cambio principal

El visor de **Esquemas → Letra rápida** ahora usa una sola presentación para todos los cantos siempre que exista texto legible:

1. Letra capturada en AppCorus → texto HTML.
2. Texto extraído del Cantoral → texto HTML.
3. Google Docs → texto HTML.
4. PDF con capa de texto → se extrae y muestra como texto HTML, conservando renglones y separación de acordes.
5. PDF escaneado/sin texto → render visual como respaldo.

Esto elimina la diferencia entre cantos que antes aparecían como una hoja PDF pequeña y otros que aparecían como letra grande.

## Se conserva

- Navegación Anterior / Esquema / Siguiente.
- Gestos laterales en móvil.
- Precarga de letras del esquema.
- Paleta rojo vivo + oro.
- Colores litúrgicos independientes.
- Entrenamiento, Biblioteca, Calendario y Afinador sin cambios.

## Backend

**No requiere cambio de backend** respecto al backend ya publicado para el visor de Drive. La extracción de texto de PDFs se realiza en el frontend con PDF.js.

- Versión: **V3.8.5.1**
- Caché: `appcorus-shell-v3.8.5.1`
