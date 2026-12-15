# Backend actual de AppCorus

## Fuente revisada

El archivo `backend/Code.gs` es la copia exacta del `.gs` que se entregó como backend actual. No fue reescrito ni reorganizado durante esta revisión.

- 16,708 líneas.
- 231 funciones declaradas; no se encontraron nombres de función duplicados.
- La sintaxis JavaScript fue aceptada por `node --check` al copiar temporalmente el archivo a extensión `.js`. Esto solo comprueba sintaxis; no ejecuta los servicios de Google Apps Script.

## Versiones

| Componente | Versión declarada |
|---|---|
| Frontend | V3.8.7.0 |
| Backend (`APPCORUS_BACKEND_VERSION`) | 3.8.5.8 |
| API de diagnóstico/acceso | `2.6-acceso-coro` |

El encabezado del backend lo describe como compatible/canónico para 3.8.5.8. Debemos mantener visible esta diferencia y confirmarla con `estadoSistema` en el Web App publicado. No cambiar la constante como simple maquillaje documental.

## Mapa funcional del servidor

| Familia | Qué resuelve |
|---|---|
| Configuración e IDs | Spreadsheet, nombres de hojas, prefijos, contadores y asignación automática con `onEdit`. |
| Acceso público | Listado de coros activos y autenticación de integrante con coro + clave. |
| Acceso Google | Validación de ID token contra Google y búsqueda de usuario activo en `Usuarios_Admin`. |
| Sesiones | Token `AS1` firmado con HMAC, datos del perfil, coro y expiración. |
| Padrón | Alta, listado, baja/reactivación y clave del coro. |
| Administración global | Estructura de coros y coordinadores, con alcance general/superadministrador. |
| Lectura | Construcción de respuestas con eventos, ensayos, esquemas, cantos, Cantoral y catálogos. |
| Eventos/actividades | Creación, edición, cancelación, restauración, eliminación, lugares y esquemas asociados. |
| Cantoral | Cantoral editable, personalización/restauración de cantos históricos e identidad del Cantoral. |
| Drive/visor | Obtención segura de archivos de las carpetas configuradas y conversión a texto/PDF. |
| Push | Registro de tokens y notificaciones Firebase Cloud Messaging HTTP v1. |
| Recordatorios | Trigger periódico que busca eventos próximos y gestiona recordatorio de una hora antes. |
| Tesorería | Cuotas, tarifas, pagos, aplicaciones, exenciones, movimientos, comprobantes, reportes y bitácora. |

## Flujo de entrada

```text
GET doGet(e)
  ├─ estadoSistema / health
  └─ listarCoros

POST doPost(e)
  ├─ acceso público/protegido por clave o sesión
  ├─ autenticación y validación de sesión
  ├─ despacho especial de Tesorería
  ├─ estructura administrativa con token
  └─ validación de administrador y operaciones generales
```

El detalle exacto por acción está en `08_API_Y_CONTRATOS.md`.

## Dependencias de Google

- Google Sheets: almacenamiento principal y contadores.
- Google Drive: hojas/archivos de cantos y comprobantes.
- Google Docs: extracción de texto y generación de documentos PDF de Tesorería.
- Google Identity Services / OAuth tokeninfo: validar credenciales de Google.
- Firebase Cloud Messaging: notificaciones push mediante cuenta de servicio guardada en Script Properties.
- Apps Script CacheService, PropertiesService, LockService y triggers instalables.

## Efectos automáticos que debemos conocer

- `onEdit(e)` asigna IDs a filas completas de las hojas configuradas para generación automática.
- Las funciones de padrón pueden crear `Miembros_Coro` y completar encabezados que falten.
- El primer acceso a Tesorería asegura siete hojas, añade encabezados faltantes y puede añadir `fecha_baja`/`fecha_reactivacion` a `Miembros_Coro`.
- El primer guardado de un canto puede crear `Cantoral_App`.
- Las funciones de recordatorio dependen de un trigger instalado.

Por ello, una operación que parece de lectura puede asegurar estructura y modificar encabezados. No probar Tesorería ni ejecutar migraciones en producción sin respaldo.

## Pendiente para cerrar arquitectura completa

El `.gs` ya permite describir el servidor y sus contratos, pero aún falta una exportación vigente de los encabezados reales de cada hoja y la configuración exacta de la implementación de Apps Script (cuenta de ejecución, acceso, triggers y propiedades existentes). Esta información se debe registrar sin copiar secretos.
