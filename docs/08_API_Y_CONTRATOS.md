# API y contratos entre frontend y backend

## Transporte

- Web App de Google Apps Script.
- GET para salud/listado de coros.
- POST con JSON y propiedad `accion` para las operaciones.
- El frontend guarda la URL del Web App en `js/app.js`; no cambiarla sin confirmar una nueva implementación.
- Los contratos varían por acción: algunas reciben `sessionToken`, otras `credential`, y varias requieren `idCoro` o un objeto de datos específico.

## GET

| `accion` | Acceso | Resultado |
|---|---|---|
| `estadoSistema` / `health` | Público | Diagnóstico de spreadsheet, hojas base, listado de coros, versión y duración. Solo lectura. |
| `listarCoros` | Público | Lista de coros activos con ID y nombre. |

Cualquier otro GET devuelve el mensaje para seleccionar coro e ingresar la clave.

## POST — acceso, sesión y lectura

| `accion` | Validación/entrada principal | Función o destino |
|---|---|---|
| `iniciarSesionCoro` / `iniciarSesionCoroLegacy` | `idCoro`, `clave`, `recordar` | `apiV38IniciarSesionCoro_` |
| `iniciarSesionGoogle` | `credential`, `recordar`, `idCoro` | `apiV38IniciarSesionGoogle_` |
| `canjearLoginGoogleIOS` | Código temporal, `recordar`, `idCoro` | `apiV3802CanjearLoginGoogleIOS_` |
| `validarSesion` | `sessionToken` | `apiV38ValidarToken_` |
| `validarAdmin` | `credential` (token AppCorus o ID token Google) | `validarAdministrador` |
| `validarCreadorCoro` | `credential` Google | Valida identidad y que el correo aún no esté en `Usuarios_Admin`; no crea registros. |
| `obtenerDatosCoro` | `sessionToken` o `idCoro` + `clave` | `apiV38ObtenerDatosSesion_` o `apiV2ObtenerDatosCoroConClave` |
| `obtenerIdentidadCantoral` | `idCoro` | Devuelve identidad pública del Cantoral. |
| `obtenerHojaCanto` | `sessionToken`, `idCoro`, `idArchivo` | `apiV3848ObtenerHojaCanto_`; comprueba sesión y pertenencia del archivo a carpetas configuradas. |
| `registrarDispositivoPush` | Token FCM + sesión o clave de coro | `apiV38RegistrarPushSesion_` o `registrarDispositivoPushCoro` |

## POST — integrantes y estructura administrativa

| `accion` | Entrada principal | Resultado |
|---|---|---|
| `listarMiembrosCoro` | `sessionToken`, `idCoro` | Padrón filtrado por coro. |
| `crearMiembroCoro` | `sessionToken`, `miembro` | Alta de miembro validando nombre/función y duplicados activos. |
| `cambiarEstadoMiembroCoro` | `sessionToken`, `idMiembro`, `activo`, `idCoro` | Baja/reactivación conservando el registro. |
| `actualizarClaveCoro` | `sessionToken`, `idCoro`, `nuevaClave` | Actualiza clave de 4–6 dígitos. |
| `obtenerEstructuraAdmin` | `sessionToken` | Lista coros y coordinadores para Coordinador General/Superadministrador. |
| `crearCoro` | `sessionToken`, `nombreCoro`, `clave` | Crea coro desde sesión autorizada. |
| `editarCoroAdmin` | `sessionToken`, `coro` | Edita coro existente. |
| `guardarCoordinadorAdmin` | `sessionToken`, `coordinador` | Alta/actualización de coordinador o tesorero. |
| `cambiarEstadoCoordinadorAdmin` | `sessionToken`, `email`, `activo` | Activa/desactiva acceso administrativo. |

## POST — eventos, esquemas y ubicaciones

| `accion` | Entrada principal | Destino |
|---|---|---|
| `crearActividad` | `credential`, `actividad` | Crea celebración y ensayos relacionados; procesa notificación. |
| `crearEvento` | `credential`, `evento` | Crea evento y procesa notificación. |
| `editarEvento` | `credential`, `evento` | Edita evento y notifica según la operación. |
| `cancelarEvento` | `credential`, `idEvento` | Cancela conservando registro. |
| `restaurarEvento` | `credential`, `idEvento` | Restaura evento cancelado/eliminado según reglas. |
| `eliminarEvento` | `credential`, `idEvento` | Elimina mediante la función de servidor. Revisar efectos antes de usar. |
| `crearLugar` | `credential`, `lugar` | Agrega ubicación al catálogo validando duplicados. |
| `obtenerEsquemasAdmin` | `credential` | Devuelve esquemas permitidos para el alcance del administrador. |
| `crearEsquema` | `credential`, `esquema` | Valida evento asociado y crea esquema. |
| `editarEsquema` | `credential`, `esquema` | Valida acceso al esquema/evento y edita. |
| `eliminarEsquema` | `credential`, `idEsquema` | Valida alcance y elimina. |
| `obtenerArchivosCantos` | `credential`, `forzar` | Lista archivos de Drive configurados para cantos. |

## POST — Cantoral

| `accion` | Entrada principal | Resultado |
|---|---|---|
| `crearCantoCantoral` | `credential`, `canto` | Crea registro en `Cantoral_App`; admite varios tiempos y momentos. |
| `editarCantoCantoral` | `credential`, `canto` | Edita registro de Cantoral. |
| `eliminarCantoCantoral` | `credential`, `codigo` | Elimina/desactiva según la lógica de Cantoral. |
| `guardarCantoHistoricoCantoral` | `credential`, `canto`, `alcanceObjetivo`, `idCoroObjetivo` | Guarda personalización de canto histórico. |
| `restaurarCantoHistoricoCantoral` | `credential`, `codigo`, `alcanceObjetivo`, `idCoroObjetivo` | Restaura la versión histórica para el alcance. |
| `guardarIdentidadCantoral` | `credential` y campos de identidad | Guarda logo, color y nombre del Cantoral con autorización. |

## POST — Tesorería

El backend deriva toda acción cuyo nombre cumple `tesoreria[A-Z]` a `apiTesoreriaProcesarAccion_`. Se conserva una capa de compatibilidad para nombres usados por la UI actual.

| Acción usada por la UI V3.8.7.0 | Función/operación |
|---|---|
| `tesoreriaObtener` | Panel principal (compatibilidad V3.8.2.1). |
| `tesoreriaEstadoCuenta` | Estado de cuenta de un integrante. |
| `tesoreriaRegistrarPago` | Registra pago y aplicaciones a semanas; evita duplicados mediante `idempotencyKey`. |
| `tesoreriaExentarSemana` | Exenta una semana de cuota. |
| `tesoreriaRegistrarMovimiento` | Registra ingreso/gasto. |
| `tesoreriaCancelarPago` | Corrige/cancela pago con motivo y conserva historial. |
| `tesoreriaCancelarMovimiento` | Cancela movimiento no asociado a cuota. |
| `tesoreriaGuardarConfig` | Guarda configuración y tarifa vigente. |
| `tesoreriaCargarDatosPrueba` | Carga escenario ficticio; no ejecutar en el entorno real. |

También existen nombres de compatibilidad/alternativos en el dispatcher: `tesoreriaObtenerPanel`, `tesoreriaExentarCuota`, `tesoreriaCorregirPago`, `tesoreriaObtenerMovimientos`, `tesoreriaGuardarConfiguracion` y `tesoreriaGenerarPdf`.

## Verificación estática de contratos

En los archivos JS cargados por la aplicación se identificaron 39 nombres literales de acción. Todos tienen una ruta detectada en `doPost` o en el despachador de Tesorería del `.gs` entregado. Esto es una comparación estática de fuentes; no confirma que el código remoto publicado sea idéntico ni que las operaciones se hayan probado con cuentas reales.

## Reglas para modificar contratos

1. Buscar todas las llamadas al nombre de acción en los JS.
2. Revisar la rama correspondiente de `doPost` y la función destino.
3. Documentar campos requeridos, respuesta `ok`, errores y alcance de coro.
4. Mantener nombres y alias de compatibilidad mientras haya versiones cliente en uso.
5. Probar en una copia de la hoja y con perfiles de permisos pertinentes.
