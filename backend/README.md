# Backend AppCorus — Google Apps Script

## Archivo principal

- `Code.gs`: código fuente entregado como backend actual por el responsable del proyecto.
- Tamaño: 317,050 bytes.
- Líneas: 16,708.
- Funciones declaradas: 231.
- SHA-256 de esta copia: `79577f22f95488cd705b06d1f8d7fe9febaafcba89825d9816c3be69a2439c80`.

## Versiones identificadas

- Frontend del paquete: **V3.8.7.3**.
- Constante `APPCORUS_BACKEND_VERSION` del archivo: **3.8.5.8**.
- Comentarios del encabezado también describen compatibilidad/canonización 3.8.5.8.

La diferencia de numeración queda registrada, no se cambia por documentación. No demuestra por sí sola incompatibilidad: las acciones literales encontradas en el frontend tienen rutas en este backend. Debe confirmarse la revisión que está realmente publicada en Apps Script antes de cualquier despliegue.

## Configuración que requiere el entorno de Apps Script

El código usa propiedades del proyecto para valores sensibles o de entorno. Entre las identificadas están:

- `FIREBASE_SERVICE_ACCOUNT_JSON`: JSON de la cuenta de servicio usado para firmar el JWT de FCM. No debe añadirse al repositorio ni a un ZIP.
- `APPCORUS_SESION_SECRET_V38`: secreto HMAC de las sesiones; el código lo crea si no existe. No debe regenerarse en una actualización normal, porque invalidaría las sesiones existentes.
- `APPCORUS_PUBLIC_URL`: destino opcional para el retorno de login Google en iOS; si no está definido, el código utiliza una URL por defecto.

Los IDs de Spreadsheet y OAuth Client están declarados como configuración en el código. No son contraseñas, pero identifican recursos del proyecto y no deben copiarse a proyectos ajenos.

## Publicación — solo como referencia, no ejecutar ahora

1. Abrir el proyecto Apps Script asociado a la implementación actual.
2. Comparar el contenido publicado con `Code.gs` antes de sustituir nada.
3. Confirmar que las propiedades del script existen y que el proyecto tiene permisos sobre Sheets, Drive, Docs, UrlFetch y Firebase.
4. Actualizar la implementación Web App existente conservando su ID; el frontend referencia una URL de implementación concreta.
5. Probar primero `?accion=estadoSistema` o `?accion=health` y después los flujos de acceso y lectura.

No se ha realizado publicación ni llamada al backend remoto durante esta revisión.

## Operaciones que requieren cautela

No ejecutar en producción durante una revisión documental:

- `completarIdsFaltantes` / `inicializarContadores`: escriben propiedades y pueden asignar IDs a filas.
- `configurarTriggerRecordatoriosAppCorus` / `eliminarTriggerRecordatoriosAppCorus`: crean o eliminan triggers.
- `probarEnvioPushCoro` / `probarEnvioPushGlobal`: pueden enviar notificaciones reales.
- `apiTesoreriaCargarDemo_` o la acción `tesoreriaCargarDatosPrueba`: escribe movimientos y datos ficticios.
- Acciones que crean, editan, cancelan o eliminan registros.

Antes de cualquiera de ellas se requiere respaldo de Sheets y una prueba en un entorno separado.
