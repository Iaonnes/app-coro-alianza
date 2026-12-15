# Mapa de archivos de AppCorus V3.8.7.0

## Raíz

| Archivo | Responsabilidad |
|---|---|
| `index.html` | Documento principal, estructura de pantallas, navegación y puntos de carga. |
| `actualizar.html` | Pantalla auxiliar para facilitar actualización de la PWA. |
| `Manifest.json` | Metadatos de instalación e iconos. |
| `version.json` | Versión, revisión, fecha y descripción publicada. |
| `firebase-messaging-sw.js` | Service Worker, Firebase Messaging y caché del shell. |
| `README.md` | Información e historial de versiones del proyecto. |

## Carpetas de documentación y servidor

| Ruta | Responsabilidad |
|---|---|
| `docs/` | Documentación funcional, técnica, API, datos, seguridad y mantenimiento. |
| `backend/Code.gs` | Copia exacta del backend `.gs` que se entregó como actual. |
| `backend/README.md` | Configuración, propiedades y precauciones de publicación del backend. |

## CSS activo

Estas diez hojas se referencian desde `index.html`:

| Archivo | Alcance general |
|---|---|
| `css/style.css` | Estilos históricos y estructura general. |
| `css/tesoreria.css` | Módulo Tesorería. |
| `css/uiux-3828.css` | Capa amplia de ajustes UI/UX. |
| `css/ux-3830.css` | Ajustes complementarios UX. |
| `css/theme-reina.css` | Identidad visual Reina de los Mártires. |
| `css/polish-3834.css` | Pulido visual anterior. |
| `css/experience-3860.css` | Estilos de mejoras de experiencia. |
| `css/theme-liturgico-3860.css` | Acentos temáticos litúrgicos. |
| `css/header-premium-3868.css` | Encabezado institucional. |
| `css/header-responsive-3870.css` | Encabezado y controles responsivos. |

El orden de carga es parte del comportamiento visual. No reordenar, fusionar o eliminar hojas sin capturas comparativas y pruebas en varias anchuras.

## JavaScript activo

| Archivo | Responsabilidad |
|---|---|
| `js/boot.js` | Arranque y carga secuencial con revisión 3.8.7.0. |
| `js/app.js` | Núcleo principal del frontend; alrededor de 27 mil líneas. |
| `js/tesoreria.js` | UI y llamadas API de Tesorería. |
| `js/afinador.js` | Afinador. |
| `js/ux-3830.js` | Validaciones y mejoras UX. |
| `js/experience-3860.js` | Experiencia y visor rápido de letras. |
| `js/theme-liturgico-3860.js` | Tema litúrgico dinámico. |

`boot.js` carga los scripts principales en secuencia. No cambiar a carga paralela sin comprobar dependencias globales.

## Recursos legacy conservados

El ZIP contiene algunos archivos de versiones anteriores que no aparecen referenciados por `index.html`, `boot.js` ni el Service Worker del paquete actual: `uiux-3827.css`, `experience-3858/3859.css/js` y `theme-liturgico-3858/3859.css/js`. Se conservan por integridad e historial. No borrarlos hasta confirmar que no hay enlaces indirectos, ramas de publicación o rollback que los requieran.

## Recursos multimedia

- `assets/`: logotipos, iconos, favicon y recursos de instalación.
- `assets/audio/training/`: audios WAV para ejercicios de formación musical.
- `assets/cantoral/Cantoral_Nueva_Alianza.pdf`: PDF del cantoral.
- `assets/cantoral/cantoral_texto.json`: texto extraído usado por la aplicación.

No modificar ni reemplazar los activos del Cantoral como parte de una tarea de UI general.

## Backend

| Archivo | Responsabilidad |
|---|---|
| `backend/Code.gs` | Entry points GET/POST, autenticación, permisos, reglas, datos, Drive, notificaciones y Tesorería. |
| `backend/README.md` | Propiedades de script, precauciones y guía de despliegue. |

El catálogo con las 231 funciones está en `docs/10_CATALOGO_FUNCIONES_BACKEND.md`.


## Capa visual piloto V3.8.7.1

- `css/design-system-3871.css`: tokens semánticos compartidos y estilos de Inicio aislados bajo `#inicio`. Es la última hoja CSS cargada y puede retirarse sin cambiar la lógica de negocio.


## Lector de Esquemas · V3.8.7.2 (histórico)

- `css/esquemas-reader-3872.css`: última capa visual del frontend. Controla exclusivamente las filas y acciones de consulta dentro de `#cardEsquema`. No contiene lógica de selección ni de apertura de archivos.
- `index.html`: registra la hoja al final de las hojas de estilo.
- `js/boot.js`: asegura que la hoja se cargue con la revisión actual.
- `firebase-messaging-sw.js`: incluye la hoja en el shell offline y usa un nombre de caché nuevo.

Para retirar este ajuste, quitar el enlace/aseguramiento y la entrada de shell descritos arriba, además del archivo CSS. No es necesario cambiar `js/app.js` ni el backend.


## Biblioteca musical · V3.8.7.3

- `css/biblioteca-experience-3873.css`: capa visual exclusiva de `#cantos`, con los espacios Cantoral y Formación musical. No contiene reglas de negocio ni datos.
- `index.html`: conserva los IDs y manejadores de los controles del Cantoral; añade el hero, las descripciones y la carga de la hoja nueva.
- `js/boot.js`: garantiza la carga de la nueva hoja con la revisión actual.
- `firebase-messaging-sw.js`: precarga la hoja en el shell offline y versiona el caché.
- `js/app.js` mantiene la búsqueda, filtros, resultados y visor del Cantoral.
- `js/experience-3860.js` mantiene el hub, herramientas, teoría, rutinas y ejercicios de Formación musical.
