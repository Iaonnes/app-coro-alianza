# Módulos y flujos visibles en AppCorus V3.8.7.0

Este mapa describe el frontend y sus puntos de entrada. La disponibilidad real de cada operación depende del usuario, su sesión y las respuestas del backend.

## 1. Pantallas principales

Las seis secciones principales declaradas en `index.html` son:

| ID HTML | Nombre funcional visible | Contenido/puntos de entrada |
|---|---|---|
| `inicio` | Inicio | Contenedor `inicioEventos`; se alimenta con los datos de la aplicación. |
| `ensayos` | Calendario | Contenedores `calendarioEventos` y `detalleFecha`; la navegación inferior lo presenta como Calendario. |
| `esquemas` | Esquemas | Contenedor `listaEsquemas`. |
| `afinador` | Afinador | Nota, frecuencia, medidor, cents, estado y botón de inicio/parada. |
| `cantos` | Biblioteca musical | Pestañas de Cantoral y teoría/formación musical. |
| `administracion` | Administración | Acceso Google y panel dinámico que cambia según el perfil/permisos. |

## 2. Módulos complementarios

### Inicio

- Carga y presenta eventos próximos y contenido de la pantalla principal.
- La presentación se complementa con `experience-3860.js` y su hoja CSS.
- Funciones de referencia en `app.js`: `cargarInicio`, `renderizarInicio`.

### Calendario y actividades

- Presenta el calendario y el detalle de un día.
- Incluye funciones para administrar actividades, eventos, lugares y estados de eventos.
- Rango de referencia en `app.js`: aprox. líneas 1744–6328 para administración de eventos; 10964–11766 para calendario base; 15219–16576 para mejoras de estado/calendario; 18203–18535 para utilidades de navegación desde calendario.
- Los rangos son orientativos: los números de línea cambian al editar el archivo.

### Esquemas

- Consulta y administración de esquemas.
- Tiene listado, formularios de alta/edición, guardado y eliminación.
- Utiliza el Cantoral y archivos de Drive como fuentes de selección/consulta.
- Rango de referencia en `app.js`: aprox. líneas 6329–9538 para administración; 10481–10803 para consulta/renderizado; 12350–15218 y 21162–21348 para mecanismos relacionados con archivos y selección de cantos.
- `experience-3860.js` añade mejoras al selector de cantos y a formularios dinámicos.

### Biblioteca musical / Cantoral

- La pantalla `cantos` incluye los paneles Cantoral y teoría musical.
- El código contiene búsqueda y filtros por momento/tiempo, listado, visor, PDF, compartir/imprimir y funciones de administración del Cantoral.
- La formación musical incluye diagramas y herramientas de acordes/escalas, además de los audios incluidos en `assets/audio/training/`.
- Rango de referencia en `app.js`: aprox. líneas 18536–21348 y bloques de administración/identidad en 21871–26747.
- El PDF y el JSON incluidos deben tratarse como recursos de datos: no reemplazarlos ni modificarlos durante un ajuste meramente visual.

### Afinador

- Implementado en `js/afinador.js` y marcado base en `index.html`.
- Contiene inicio/parada, captura, detección/estabilización de frecuencia y actualización de la interfaz.
- No se debe confundir una corrección visual de la aguja/medidor con una modificación del procesamiento de audio.

### Administración

- El contenedor y el panel de acceso se definen en `index.html`.
- `app.js` genera las opciones dinámicamente según los datos y rol del usuario.
- El código incluye administración de eventos, esquemas, miembros, estructura de coros, Cantoral e identidad.
- `tesoreria.js` integra su acceso al panel administrativo desde una capa independiente.
- La seguridad final no debe depender de ocultar botones en frontend: se debe verificar la autorización en el backend.

### Tesorería

- Implementada como módulo aislado en `js/tesoreria.js` y `css/tesoreria.css`.
- Tiene tablero, cobro de cuotas, cuentas de integrantes, movimientos, filtros, configuración y resumen para compartir.
- La autorización se consulta a través de operaciones del backend. La visibilidad del acceso en la interfaz no sustituye la autorización del servidor.

### Sesión, identidad y acceso multi-coro

- Parte importante de la gestión de sesión se encuentra al inicio de `app.js`.
- Incluye acceso por coro, autenticación Google, cambio de coro activo, identificación visual y controles administrativos.
- No cambiar nombres o formatos de tokens/propiedades de sesión sin revisar frontend y backend juntos.

### Notificaciones push

- `app.js` prepara la inicialización Firebase, permisos y registro de tokens.
- `firebase-messaging-sw.js` recibe mensajes y administra el ciclo del Service Worker.
- El flujo requiere pruebas con el proyecto Firebase y navegador/dispositivo real.

## 3. Dependencias críticas entre módulos

- `boot.js` carga `app.js` antes de `tesoreria.js`, `ux-3830.js`, `experience-3860.js` y `theme-liturgico-3860.js`.
- `tesoreria.js` utiliza funciones/estado expuestos por `app.js` (sesión, token, coro activo y panel administrativo).
- `experience-3860.js` observa modificaciones del DOM y mejora formularios/campos que genera el núcleo.
- `theme-liturgico-3860.js` depende de elementos/estado de la aplicación y aplica variables CSS.
- `afinador.js` recibe su estructura HTML desde `index.html` y opera con APIs del navegador.

## 4. Propuesta de pruebas de regresión por módulo

| Módulo | Comprobación mínima después de tocarlo |
|---|---|
| Inicio | Carga con sesión válida, sin sesión y sin datos de eventos. |
| Calendario | Cambio de mes, selección de fecha, detalle y apertura de evento/esquema. |
| Actividades | Alta, edición, validación, caso sin ensayo y guardado. |
| Esquemas | Alta, edición, consulta, selección de cantos y eliminación conforme a permiso. |
| Cantoral | Búsqueda, filtros, abrir/cerrar visor, PDF y contenido dinámico. |
| Afinador | Permiso de micrófono, detección de nota, estabilidad y detener. |
| Administración | Login, cambio de coro, opciones por rol y operaciones no autorizadas. |
| Tesorería | Consulta, cobro, cuenta, movimiento, cancelación y permisos. |
| PWA/Push | Instalación, carga offline, actualización y permiso/notificación push. |
