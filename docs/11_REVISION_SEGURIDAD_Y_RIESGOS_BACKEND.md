# Revisión de seguridad y riesgos operativos del backend

**Alcance:** lectura estática de la copia `.gs` proporcionada. No se ejecutaron pruebas de penetración, no se llamó al Web App publicado y no se inspeccionaron las propiedades de Apps Script.

## Controles observados en el código

- La validación de Google consulta el endpoint de Google `tokeninfo`, compara `aud` con el Client ID configurado y exige `email_verified`.
- Para iniciar sesión administrativo, el correo debe existir en `Usuarios_Admin` y estar activo.
- Las sesiones AppCorus se emiten como token `AS1` con HMAC SHA-256; la clave se mantiene en Script Properties y se genera si no existe.
- La expiración es de 12 horas en sesión normal o 30 días al marcar “recordar”.
- La sesión incluye rol/perfil y `idCoro`; Tesorería aplica permisos diferenciados de consulta, registro y configuración.
- `obtenerHojaCanto` valida sesión, revisa el acceso al coro y comprueba que el archivo pertenezca a una carpeta de Cantos configurada (recorriendo ancestros hasta cinco niveles).
- Varias operaciones de escritura usan `LockService` para proteger contadores y operaciones concurrentes.
- Tesorería mantiene bitácora y realiza cancelaciones lógicas que conservan historial.
- La cuenta de servicio Firebase se obtiene de `FIREBASE_SERVICE_ACCOUNT_JSON` en Script Properties; la llave privada no está incrustada en el `.gs` recibido.

## Hallazgos que requieren revisión prioritaria

### 1. Clave compartida del coro almacenada en texto directo

`Coros.clave` se lee y compara directamente; la creación/actualización limita el valor a 4–6 dígitos. No se encontró un control de intentos fallidos o limitación de tasa en el flujo de validación del coro dentro de este archivo.

**Mejora futura:** diseñar una migración compatible a hash de clave con limitación de intentos y una ventana de recuperación. No cambiarlo durante esta fase documental porque afectaría el acceso actual de todos los integrantes.

### 2. Sesiones firmadas sin revocación central visible

`apiV38ValidarToken_` comprueba firma y expiración del token. El token contiene rol y coro y dura hasta 12 horas o 30 días. La función de validación del token no vuelve a consultar por sí sola si el registro administrativo continúa activo.

**Riesgo:** al desactivar un usuario, una sesión ya emitida podría seguir siendo aceptada hasta que expire en operaciones que confían únicamente en el token.

**Mejora futura:** valorar una lista de revocación, versión de sesión por usuario o validación del estado del usuario en acciones sensibles, cuidando rendimiento y compatibilidad.

### 3. Diferencia de versión frontend/backend

Frontend V3.8.7.0; constante del backend 3.8.5.8. Las acciones encontradas en el frontend coinciden con rutas en el `.gs`, pero el diagnóstico remoto es necesario para comprobar la versión realmente desplegada.

### 4. Endpoint URL fijo en el frontend

`URL_API` está declarado en `js/app.js`. Esto acopla el paquete a una implementación específica. Documentar despliegue y evitar cambiar URL o crear un nuevo ID de implementación sin alinear todos los clientes.

### 5. Operaciones automáticas que modifican estructura

La inicialización de Tesorería puede crear siete hojas y añadir columnas a `Miembros_Coro`. El padrón y `Cantoral_App` también pueden crear hojas/encabezados automáticamente.

**Mejora futura:** separar explícitamente “diagnóstico”, “migración” y “operación”, e incorporar respaldos y bitácora de migraciones. No ejecutar estas acciones en producción como parte de una prueba visual.

## Operaciones que no deben ejecutarse sin plan y respaldo

- `completarIdsFaltantes`, `inicializarContadores`.
- `configurarTriggerRecordatoriosAppCorus`, `eliminarTriggerRecordatoriosAppCorus`.
- `probarEnvioPushCoro`, `probarEnvioPushGlobal`.
- `tesoreriaCargarDatosPrueba`.
- Operaciones de alta/edición/cancelación/eliminación en eventos, esquemas, Cantoral o Tesorería.

## Priorización recomendada

1. Confirmar identidad exacta del backend publicado y mantener copia de respaldo.
2. Revisar revocación de sesiones y protección contra intentos repetidos de clave compartida.
3. Documentar y respaldar el esquema real de Sheets.
4. Separar entornos de pruebas y producción para acciones que escriben.
5. Después, revisar rendimiento y modularización sin alterar contratos.

No se ha aplicado ningún cambio de seguridad en esta entrega.
