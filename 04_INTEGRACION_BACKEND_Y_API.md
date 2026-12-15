# Integración Backend y API

La integración se ha contrastado ahora contra el `.gs` proporcionado y está documentada en detalle en [`08_API_Y_CONTRATOS.md`](08_API_Y_CONTRATOS.md).

## Estado

- Frontend V3.8.7.0.
- Backend recibido: constante 3.8.5.8.
- Transporte: GET/POST al Web App de Google Apps Script.
- GET: diagnóstico `estadoSistema`/`health` y `listarCoros`.
- POST: autenticación, lectura, administración, eventos, esquemas, Cantoral, visor, push y Tesorería.
- Se identificaron 39 acciones literales del frontend y todas tienen ruta en el backend recibido.

## Reglas de contrato

- Mantener el nombre exacto de `accion`.
- Mantener el nombre de las propiedades de entrada (`credential`, `sessionToken`, `idCoro`, `evento`, `esquema`, etc.) según cada acción.
- Mantener forma y significado de la respuesta `ok`, datos y mensajes de error.
- Verificar el alcance por coro o global en servidor; las restricciones de UI no sustituyen autorización.
- Antes de cambios, revisar la función destino y actualizar API docs.

## Dependencias

- URL del Web App definida en `js/app.js`.
- Script Properties para secreto de sesión, cuenta de servicio Firebase y URL de retorno iOS opcional.
- Sheets, Drive, Docs, Identity Services, FCM y triggers de Apps Script.

No se hizo una petición de red al endpoint ni se publicó el `.gs`. Para conocer la revisión realmente activa, consultar `?accion=estadoSistema` desde un entorno autorizado.
