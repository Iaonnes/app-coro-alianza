# AppCorus

Aplicación web progresiva (PWA) para organizar coros parroquiales, preparar celebraciones y ensayos, consultar el Cantoral y aprender música.

**Versión del frontend:** V3.9.6.2 (30 de diciembre de 2026). Consulta [version.json](version.json) para identificar la revisión vigente.

## Acceso

- [Abrir AppCorus](https://iaonnes.github.io/app-coro-alianza/)
- [Instalar la aplicación](https://iaonnes.github.io/app-coro-alianza/instalar.html)
- [Actualizar la aplicación](https://iaonnes.github.io/app-coro-alianza/actualizar.html)

## Módulos

- Inicio, calendario, actividades, ensayos y esquemas litúrgicos.
- Cantoral con letras, acordes, audio propio y video de YouTube.
- Studio: práctica con seguimiento sincronizado de letra y acordes.
- Biblioteca musical: aprendizaje ordenado por temas, teoría, ejemplos de audio y ejercicios repetibles (cinco preguntas por actividad), figuras y ritmo con conteo visual.
- Afinador cromático, guitarra, mandolina y bajo eléctrico.
- Administración de coros, integrantes, permisos y tesorería según el rol asignado.

## Estructura del proyecto

| Ruta | Función |
| --- | --- |
| `index.html` | Aplicación principal |
| `instalar.html`, `actualizar.html` | Instalación y actualización |
| `Manifest.json`, `version.json`, `firebase-messaging-sw.js` | Configuración PWA, versión y servicio de caché |
| `js/`, `css/` | Código y estilos activos |
| `assets/` | Iconos, fuentes, audios y recursos del Cantoral |
| `backend/` | Código y documentación de Google Apps Script |
| `docs/` | Documentación técnica |
| `tests/` | Pruebas de regresión |
| `CHANGELOG.md` | Historial de versiones |

## Publicación y mantenimiento

1. Actualizar únicamente los archivos modificados, conservando sus rutas exactas.
2. Para una nueva versión funcional, sincronizar las referencias de versión y caché de la PWA.
3. Publicar los cambios en GitHub y esperar el despliegue de GitHub Pages.
4. Abrir el actualizador y comprobar la versión en escritorio y móvil.
5. Actualizar Google Apps Script solo cuando el cambio lo requiera. Mantener la URL de implementación, los demás scripts, permisos y propiedades del proyecto. La versión remota del backend debe verificarse por separado.

El mantenimiento documental del 30 de diciembre no requiere actualizar la aplicación ni desplegar el backend.

Las instrucciones vigentes se mantienen en este README; las novedades e instrucciones específicas de cada versión se registran en [CHANGELOG.md](CHANGELOG.md). No se crearán nuevos archivos LEEME por cada actualización.

## Documentación técnica

- [Guía de documentación](docs/00_GUIA_DE_DOCUMENTACION.md)
- [Arquitectura](docs/01_ARQUITECTURA_ACTUAL.md) · [Mapa de archivos](docs/02_MAPA_DE_ARCHIVOS.md) · [Módulos y flujos](docs/03_MODULOS_Y_FLUJOS.md)
- [Backend](docs/07_BACKEND_ACTUAL.md) · [API](docs/08_API_Y_CONTRATOS.md) · [Diccionario de datos](docs/09_DICCIONARIO_DE_DATOS.md) · [Relaciones](docs/12_MAPA_RELACIONES.md)
- [Seguridad](docs/11_REVISION_SEGURIDAD_Y_RIESGOS_BACKEND.md) · [Pruebas](docs/05_LINEA_BASE_Y_PRUEBAS.md)
- [Sistema visual](docs/14_SISTEMA_VISUAL_COMUN.md) · [Multimedia](docs/MULTIMEDIA_3930.md)
- [Instrucciones del backend](backend/README.md) · [Código de referencia](backend/Code.gs)

La documentación técnica histórica puede referir versiones anteriores. Antes de eliminar recursos, comprobar sus referencias en el HTML, JavaScript y el service worker. No incluir credenciales ni datos personales de integrantes en el repositorio.
