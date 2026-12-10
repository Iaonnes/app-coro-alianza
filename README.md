# AppCorus V3.8.4.7

## Visor rápido de letras: texto primero, PDF como respaldo

Esta versión rehace el visor rápido de Esquemas sobre la base V3.8.4.6 y conserva todas las funciones previas de AppCorus.

### Regla del visor
1. Si el canto ya tiene **letra capturada en AppCorus**, se muestra directamente como texto adaptable a móvil.
2. Si el archivo vinculado es un **Google Doc**, Apps Script extrae su texto y AppCorus lo muestra como letra, sin abrir Google Drive ni un visor de documentos.
3. Si la fuente es un **PDF**, AppCorus renderiza las páginas dentro del visor rápido con PDF.js.
4. Otros archivos compatibles se convierten a PDF únicamente como respaldo.
5. `Abrir archivo original` permanece como alternativa si la lectura interna falla.

### Esquemas y Biblioteca
- Abrir una letra desde Esquemas no navega a Biblioteca.
- El visor se cierra y vuelve al mismo esquema.
- Biblioteca conserva su estado independiente.
- Se mantienen los campos de canto sin listas desplegables: `Elegir canto` + `Quitar`.

### PWA / actualización
- Versión: **V3.8.4.7**.
- Caché: `appcorus-shell-v3.8.4.7`.
- `boot.js` es la fuente de revisión del frontend.

## Backend

**Sí requiere actualizar Apps Script** porque la acción `obtenerHojaCanto` ahora distingue entre contenido de texto y PDF:

- Google Docs → `formato: "texto"`.
- Archivos de texto → `formato: "texto"`.
- PDF y otros formatos exportables → `formato: "pdf"`.

Archivo incluido:

`backend/Codigo_AppCorus_V3.8.4.7_LISTO.gs`

No se modifican los documentos originales de Drive ni se agregan columnas a las hojas de datos.

## Instalación
1. Publica todos los archivos del ZIP en el repositorio de AppCorus.
2. Sustituye el código del proyecto de Google Apps Script por `Codigo_AppCorus_V3.8.4.7_LISTO.gs`.
3. Actualiza la implementación existente del Web App para conservar la misma URL.
4. En AppCorus pulsa `Buscar actualización` / `Actualizar ahora`.

## Funciones anteriores conservadas
- Inicio inteligente, Calendario y Biblioteca formativa.
- Entrenamiento didáctico y rutinas guiadas.
- Audio de piano, palmas y dicción.
- Diagramas de guitarra/mandolina y círculos armónicos.
- Visor rápido dentro de Esquemas.
- Selección de cantos sin desplegables.
- Corrección del actualizador PWA.
