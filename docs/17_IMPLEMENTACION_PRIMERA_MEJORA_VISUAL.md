# AppCorus V3.8.7.1 — Implementación de la primera mejora visual

## Objetivo
Entregar una primera versión funcional de mejoras visuales sin alterar los procesos existentes.

## Archivos modificados

| Archivo | Cambio |
|---|---|
| `css/design-system-3871.css` | Nueva capa con tokens semánticos y estilos limitados a `#inicio`. |
| `index.html` | Incluye la hoja nueva al final de la cascada y actualiza parámetros de caché. |
| `js/boot.js` | Revisión `3.8.7.1` y aseguramiento versionado de la hoja nueva. |
| `js/app.js` | Solo se actualiza `APPCORUS_VERSION.build` de 0 a 1. |
| `version.json` | Identifica V3.8.7.1. |
| `firebase-messaging-sw.js` | Caché nueva e inclusión de la hoja nueva en precaché. |
| `actualizar.html` | Objetivo de actualización V3.8.7.1. |
| `README.md`, `CHANGELOG.md`, `backend/SNAPSHOT_INFO.txt`, `backend/README.md` | Documentación de la entrega. |
| `docs/14_SISTEMA_VISUAL_COMUN.md`, `docs/16_PLAN_REDISENO_INICIO.md` | Estado actualizado de la implementación. |

## Componentes visuales intervenidos
- Encabezado de Inicio y fecha actual.
- Tarjeta Próximo evento.
- Lista Hoy en el coro.
- Tarjetas Para ti (continuidad y sugerencia).
- Estado sin eventos.
- Adaptación responsive y foco visible de botones dentro de Inicio.

## Componentes y contratos preservados
- `#inicio`, `#inicioEventos`.
- `.evento-destacado`, `.appcorus-home-today`, `.appcorus-home-foryou`.
- `.appcorus-today-card`, `.appcorus-smart-card`.
- `data-home-event`, `data-smart-action`.
- `renderizarInicio`, `enhanceHome`, `openSmartAction` y la lógica de datos.

## Verificaciones realizadas
- La sintaxis de los JavaScript principales y scripts de la PWA fue validada.
- La nueva hoja se encuentra en `index.html`, `boot.js` y la lista de precaché.
- Todas las rutas locales referenciadas por el HTML y la PWA existen.
- Las referencias de versión del shell corresponden a `3.8.7.1`.
- Se generó una vista previa estática representativa de Inicio para 360, 375, 390, 430, 753, 1024 y 1440 px.
- El ZIP final se prueba con `ZipFile.testzip()` y conserva el backend original byte por byte.

## Limitación de prueba
El entorno no dispone de una sesión autenticada de AppCorus contra el Google Apps Script publicado. Por tanto, la vista previa es una validación de maquetación CSS con el marcado real de clases, no una prueba de flujos, datos vivos ni acceso por roles. La validación final de uso debe realizarse al desplegar la copia en un entorno de prueba o producción controlada.

## Reversión
Quitar la llamada y el enlace de `design-system-3871.css` devuelve la presentación de Inicio a la cascada anterior. Los datos y la lógica no requieren rollback. Si se revierte el frontend completo, también hay que restaurar juntos `index.html`, `boot.js`, `version.json`, `actualizar.html` y `firebase-messaging-sw.js` para mantener la caché coherente.
