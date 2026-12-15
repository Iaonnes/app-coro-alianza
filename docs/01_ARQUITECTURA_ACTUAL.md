# Arquitectura actual de AppCorus

## 1. Vista general

AppCorus es una PWA con frontend estático y backend como Google Apps Script Web App. El frontend V3.8.7.0 se comunica con el `.gs` recibido, que declara la constante de backend 3.8.5.8.

```text
Navegador / PWA
  ├─ index.html + CSS
  ├─ boot.js
  │   ├─ app.js (núcleo principal)
  │   ├─ tesoreria.js
  │   ├─ ux-3830.js
  │   ├─ experience-3860.js
  │   └─ theme-liturgico-3860.js
  ├─ afinador.js
  └─ firebase-messaging-sw.js
        │ fetch GET/POST JSON
        ▼
Google Apps Script Web App (doGet / doPost)
  ├─ autenticación, sesiones y permisos
  ├─ reglas de eventos, esquemas, Cantoral y Tesorería
  ├─ Google Sheets (datos)
  ├─ Google Drive / Docs (archivos y PDFs)
  └─ Firebase Cloud Messaging (push)
```

## 2. Frontend

- `index.html`: estructura principal y referencias de estilo/script.
- `js/app.js`: núcleo de cliente: sesión, navegación, cargas, administración, eventos, esquemas, cantos y operaciones API.
- `js/tesoreria.js`: interfaz separada para Tesorería.
- `js/afinador.js`: afinador y análisis de frecuencia local.
- `js/boot.js`: asegura referencias de CSS y carga secuencial/versionada.
- `js/experience-3860.js`: capa de experiencia y visor rápido de letras.
- `js/theme-liturgico-3860.js`: acentos visuales por tiempo litúrgico.
- `js/ux-3830.js`: validación y ajustes de UX.

## 3. Backend

`backend/Code.gs` es la copia exacta del `.gs` compartido. Sus puntos de entrada son `doGet(e)` y `doPost(e)`. El archivo contiene 231 funciones agrupadas en:

- Configuración, IDs y acceso a Spreadsheet.
- Acceso por coro, autenticación Google y tokens HMAC.
- Padrón y estructura administrativa.
- Lectura/armado de datos, eventos, ensayos, esquemas, cantos y catálogos.
- Escritura de eventos/actividades/esquemas/Cantoral.
- Lectura de archivos de Drive, push y recordatorios.
- Tesorería.

Consultar `07_BACKEND_ACTUAL.md` y `10_CATALOGO_FUNCIONES_BACKEND.md`.

## 4. Datos y servicios

- Google Sheets: almacenamiento principal, IDs y registros por coro.
- Google Drive: carpetas de cantos y comprobantes.
- Google Docs: extracción de letra y generación de PDF financiero.
- Google Identity Services: login Google validado desde Apps Script.
- Firebase Cloud Messaging: notificaciones push.
- Apps Script: CacheService, PropertiesService, LockService y triggers.

## 5. Sesión y permisos

La sesión AppCorus usa tokens `AS1` firmados con HMAC-SHA256. El token contiene identificador, rol/perfil, correo y coro; su expiración en el código es 12 horas o 30 días según “recordar”. El backend separa integrante (clave compartida del coro), coordinador de coro, coordinador general, superadministrador y tesorero.

La autorización y el alcance varían por endpoint. No inferir permisos solo por la presentación de botones: debe revisarse la función de servidor.

## 6. Versiones

| Componente | Versión declarada |
|---|---|
| Frontend `version.json` / boot | V3.8.7.0 |
| Backend `APPCORUS_BACKEND_VERSION` | 3.8.5.8 |

La diferencia se registra como pendiente de confirmación con `?accion=estadoSistema`. No se modificó para hacer coincidir etiquetas.

## 7. PWA y caché

`firebase-messaging-sw.js` declara la caché `appcorus-shell-v3.8.7.0` y los recursos del shell. Revisar `version.json`, `boot.js`, `actualizar.html`, URLs de recursos y Service Worker al preparar una nueva versión.

## 8. Límites

- No se pudo verificar la implementación remota ni sus propiedades.
- No se ejecutaron operaciones reales contra Sheets, Drive o FCM.
- El diccionario completo de las hojas principales requiere exportar encabezados reales de producción, sin datos personales.
