# Catálogo de funciones del backend AppCorus

**Fuente:** `backend/Code.gs` (copia exacta del archivo `.gs` proporcionado).
**Tamaño:** 16,708 líneas · 231 funciones declaradas.

Este índice permite localizar cada función sin recorrer el archivo completo. Los rangos terminan justo antes de la siguiente declaración `function`; las constantes y comentarios cercanos pueden quedar dentro del rango. Los nombres con sufijo `_` se usan como auxiliares internos en el backend; no deben tratarse como endpoints públicos sin revisar el enrutador.

## Configuración, IDs y utilidades de base (aprox. líneas 1–928)

Configuración de hojas y contadores; generación y reparación de IDs; diagnóstico y acceso a Spreadsheet.

| Línea inicial | Función |
|---:|---|
| 237 | `obtenerConfiguraciones` (hasta línea 260) |
| 261 | `onEdit` (hasta línea 337) |
| 338 | `procesarFila` (hasta línea 400) |
| 401 | `asignarNuevoId` (hasta línea 473) |
| 474 | `generarSiguienteId` (hasta línea 531) |
| 532 | `obtenerMayorId` (hasta línea 621) |
| 622 | `inicializarContadores` (hasta línea 688) |
| 689 | `completarIdsFaltantes` (hasta línea 763) |
| 764 | `verificarIdsDuplicados` (hasta línea 889) |
| 890 | `verContadores` (hasta línea 918) |
| 919 | `obtenerBaseDatos` (hasta línea 933) |

## Acceso público, alta de coros y notificaciones iniciales (aprox. líneas 929–2,732)

Catálogo público de coros, validación de clave, alta inicial, registro de dispositivos push y acceso Google.

| Línea inicial | Función |
|---:|---|
| 934 | `apiV2ListarCorosPublicos` (hasta línea 996) |
| 997 | `apiV2RespuestaAccesoCoroError_` (hasta línea 1,060) |
| 1,061 | `apiV2ValidarAccesoCoro` (hasta línea 1,207) |
| 1,208 | `apiV2ObtenerDatosCoroConClave` (hasta línea 1,237) |
| 1,238 | `apiV2NormalizarNombreCoro_` (hasta línea 1,261) |
| 1,262 | `apiV2SiguienteIdCoro_` (hasta línea 1,330) |
| 1,331 | `apiV2SiguienteFilaRealPorId_` (hasta línea 1,397) |
| 1,398 | `apiV2ValidarIdentidadGoogleCreador_` (hasta línea 1,578) |
| 1,579 | `apiV2ValidarCreadorCoro` (hasta línea 1,655) |
| 1,656 | `apiV2CrearCoroPublico` (hasta línea 2,319) |
| 2,320 | `registrarDispositivoPushCoro` (hasta línea 2,744) |

## Sesiones, perfiles, padrón y estructura administrativa (aprox. líneas 2,733–3,338)

Tokens firmados, perfiles, sesiones por coro/Google, miembros del coro, coros y coordinadores.

| Línea inicial | Función |
|---:|---|
| 2,745 | `apiV38PropiedadSecreta_` (hasta línea 2,754) |
| 2,755 | `apiV38Base64UrlTexto_` (hasta línea 2,758) |
| 2,759 | `apiV38TextoBase64Url_` (hasta línea 2,763) |
| 2,764 | `apiV38Firma_` (hasta línea 2,769) |
| 2,770 | `apiV38EmitirToken_` (hasta línea 2,794) |
| 2,795 | `apiV38ValidarToken_` (hasta línea 2,826) |
| 2,827 | `apiV38EsSuper_` (hasta línea 2,833) |
| 2,834 | `apiV38EsAdmin_` (hasta línea 2,841) |
| 2,842 | `apiV38EsGeneral_` (hasta línea 2,848) |
| 2,849 | `apiV38ValidarTokenAdministrador_` (hasta línea 2,861) |
| 2,862 | `apiV38NombreCoro_` (hasta línea 2,868) |
| 2,869 | `apiV38CoroGlobal_` (hasta línea 2,874) |
| 2,875 | `apiV38AdminRegistro_` (hasta línea 2,881) |
| 2,882 | `apiV38IniciarSesionGoogle_` (hasta línea 2,939) |
| 2,940 | `apiV38IniciarSesionCoro_` (hasta línea 2,956) |
| 2,957 | `apiV38ObtenerDatosSesion_` (hasta línea 2,972) |
| 2,973 | `apiV38RegistrarPushSesion_` (hasta línea 2,988) |
| 2,989 | `apiV38AsegurarHojaMiembros_` (hasta línea 3,012) |
| 3,013 | `apiV38LeerMiembros_` (hasta línea 3,017) |
| 3,018 | `apiV38SiguienteIdMiembro_` (hasta línea 3,026) |
| 3,027 | `apiV38CoroObjetivoAdmin_` (hasta línea 3,046) |
| 3,047 | `apiV38DatosAccesoCoro_` (hasta línea 3,057) |
| 3,058 | `apiV38ListarMiembros_` (hasta línea 3,075) |
| 3,076 | `apiV38CrearMiembro_` (hasta línea 3,113) |
| 3,114 | `apiV38CambiarEstadoMiembro_` (hasta línea 3,136) |
| 3,137 | `apiV38ActualizarClaveCoro_` (hasta línea 3,163) |
| 3,164 | `apiV3801PuedeAdministrarEstructura_` (hasta línea 3,167) |
| 3,168 | `apiV3801NormalizarRolCoordinador_` (hasta línea 3,175) |
| 3,176 | `apiV3801ListarEstructura_` (hasta línea 3,201) |
| 3,202 | `apiV3801CrearCoro_` (hasta línea 3,233) |
| 3,234 | `apiV3803EditarCoro_` (hasta línea 3,262) |
| 3,263 | `apiV3801GuardarCoordinador_` (hasta línea 3,317) |
| 3,318 | `apiV3801CambiarEstadoCoordinador_` (hasta línea 3,348) |

## Entrada HTTP y enrutamiento API (aprox. líneas 3,339–4,540)

doGet/doPost, compatibilidad iOS, visor de canto y despacho de acciones públicas/administrativas.

| Línea inicial | Función |
|---:|---|
| 3,349 | `apiEstadoSistema_` (hasta línea 3,433) |
| 3,434 | `doGet` (hasta línea 3,524) |
| 3,525 | `apiV3802UrlPublica_` (hasta línea 3,532) |
| 3,533 | `apiV3802CodigoTemporal_` (hasta línea 3,539) |
| 3,540 | `apiV3802ResponderRedirectIOS_` (hasta línea 3,599) |
| 3,600 | `apiV3802CanjearLoginGoogleIOS_` (hasta línea 3,635) |
| 3,636 | `apiV3848IdsCarpetasCantos_` (hasta línea 3,655) |
| 3,656 | `apiV3848ArchivoPerteneceACantos_` (hasta línea 3,680) |
| 3,681 | `apiV3848ObtenerHojaCanto_` (hasta línea 3,775) |
| 3,776 | `doPost` (hasta línea 4,517) |
| 4,518 | `responderJSON` (hasta línea 4,540) |

## Lectura de datos y construcción de respuestas (aprox. líneas 4,541–5,935)

Lectura dinámica de hojas y armado de eventos, ensayos, esquemas, cantos, Cantoral y catálogos.

| Línea inicial | Función |
|---:|---|
| 4,541 | `apiV2ConstruirRespuesta` (hasta línea 4,853) |
| 4,854 | `apiV2ConstruirEventos` (hasta línea 4,996) |
| 4,997 | `apiV2ConstruirEnsayos` (hasta línea 5,068) |
| 5,069 | `apiV2ConstruirEsquemas` (hasta línea 5,323) |
| 5,324 | `apiV2ConstruirCantos` (hasta línea 5,359) |
| 5,360 | `obtenerArchivosCantosAdminServidor` (hasta línea 5,667) |
| 5,668 | `apiV2ExtraerIdCarpetaDrive` (hasta línea 5,741) |
| 5,742 | `apiV2MomentoDesdeCategoriaCanto` (hasta línea 5,798) |
| 5,799 | `probarLecturaArchivosCantos` (hasta línea 5,835) |
| 5,836 | `apiV2ConstruirCatalogos` (hasta línea 5,848) |
| 5,849 | `obtenerGrupo` (hasta línea 5,938) |

## Autorización, alcance y estructura de eventos (aprox. líneas 5,936–7,229)

Validación de administradores, alcance por coro/global, columnas auxiliares y generación de IDs de actividad.

| Línea inicial | Función |
|---:|---|
| 5,939 | `apiV2EsAdministradorGeneral` (hasta línea 5,957) |
| 5,958 | `apiV2ObtenerAlcanceAdministrador` (hasta línea 5,996) |
| 5,997 | `apiV2ValidarAccesoEventoAdmin` (hasta línea 6,124) |
| 6,125 | `validarAdministrador` (hasta línea 6,511) |
| 6,512 | `asegurarColumnaEstadoEventos` (hasta línea 6,687) |
| 6,688 | `buscarFilaEventoPorId` (hasta línea 6,743) |
| 6,744 | `obtenerColumnasMulticoroEventos` (hasta línea 6,821) |
| 6,822 | `obtenerColumnasActividadEventos_` (hasta línea 6,898) |
| 6,899 | `asegurarColumnasCalendarioLiturgicoEventos_` (hasta línea 6,926) |
| 6,927 | `asegurar` (hasta línea 6,979) |
| 6,980 | `apiV2NormalizarTiempoLiturgicoEvento_` (hasta línea 7,023) |
| 7,024 | `apiV2ValidarCoroAsignadoEvento_` (hasta línea 7,129) |
| 7,130 | `generarSiguienteIdActividad_` (hasta línea 7,234) |

## Reglas y operaciones de actividades, eventos y catálogos (aprox. líneas 7,230–9,644)

Validación, creación, edición, cancelación/restauración/eliminación de eventos y administración de lugares.

| Línea inicial | Función |
|---:|---|
| 7,235 | `apiV2PrepararEventoActividad_` (hasta línea 7,458) |
| 7,459 | `apiV2CrearActividadAdmin` (hasta línea 8,076) |
| 8,077 | `obtenerSiguienteFilaEvento` (hasta línea 8,167) |
| 8,168 | `crearEventoAdmin` (hasta línea 8,611) |
| 8,612 | `editarEventoAdminServidor` (hasta línea 9,041) |
| 9,042 | `cambiarEstadoEventoAdminServidor` (hasta línea 9,227) |
| 9,228 | `cancelarEventoAdminServidor` (hasta línea 9,248) |
| 9,249 | `restaurarEventoAdminServidor` (hasta línea 9,272) |
| 9,273 | `eliminarEventoAdminServidor` (hasta línea 9,302) |
| 9,303 | `crearLugarAdmin` (hasta línea 9,580) |
| 9,581 | `valorExisteEnCatalogo` (hasta línea 9,650) |

## Cantoral y utilidades compartidas (aprox. líneas 9,645–11,039)

Categorías de Cantoral, persistencia de Cantoral_App, lectura de tablas, normalización y conversiones.

| Línea inicial | Función |
|---:|---|
| 9,651 | `autorizarServiciosAdmin` (hasta línea 9,685) |
| 9,686 | `apiV3829ListaMultipleCantoral_` (hasta línea 9,702) |
| 9,703 | `apiV3829SerializarMultipleCantoral_` (hasta línea 9,710) |
| 9,711 | `apiV2ObtenerHojaCantoralApp_` (hasta línea 9,758) |
| 9,759 | `apiV2LeerCantoralApp_` (hasta línea 9,779) |
| 9,780 | `apiV2ConstruirCantoralApp_` (hasta línea 9,865) |
| 9,866 | `apiV2NormalizarYoutubeCantoral_` (hasta línea 9,911) |
| 9,912 | `apiV2SiguienteCodigoCantoral_` (hasta línea 9,945) |
| 9,946 | `apiV2CrearCantoCantoralAdmin_` (hasta línea 10,114) |
| 10,115 | `apiV2LeerTabla` (hasta línea 10,285) |
| 10,286 | `apiV2CrearMapa` (hasta línea 10,325) |
| 10,326 | `apiV2EsActivo` (hasta línea 10,366) |
| 10,367 | `apiV2Normalizar` (hasta línea 10,407) |
| 10,408 | `apiV2NormalizarEstadoEvento` (hasta línea 10,446) |
| 10,447 | `apiV2FechaVisible` (hasta línea 10,510) |
| 10,511 | `apiV2FechaISO` (hasta línea 10,545) |
| 10,546 | `apiV2ObtenerAnio` (hasta línea 10,572) |
| 10,573 | `apiV2HoraVisible` (hasta línea 10,625) |
| 10,626 | `apiV2ConvertirFecha` (hasta línea 10,681) |
| 10,682 | `apiV2CompararEventos` (hasta línea 10,710) |
| 10,711 | `apiV2FechaHoraEvento` (hasta línea 10,812) |
| 10,813 | `apiV2FechaDesdeISO` (hasta línea 10,874) |
| 10,875 | `convertirFechaISOFormulario` (hasta línea 10,966) |
| 10,967 | `convertirHoraFormulario` (hasta línea 11,052) |

## Administración de esquemas y autenticación Firebase (aprox. líneas 11,040–11,984)

Creación/edición/eliminación de esquemas, alcance de esquemas y base de autenticación para push.

| Línea inicial | Función |
|---:|---|
| 11,053 | `apiV2ObtenerEventosPermitidosAdmin` (hasta línea 11,122) |
| 11,123 | `apiV2CrearSetEventosPermitidosAdmin` (hasta línea 11,160) |
| 11,161 | `apiV2ValidarEventoParaEsquemaAdmin` (hasta línea 11,227) |
| 11,228 | `apiV2ObtenerIdEventoDeEsquemaAdmin` (hasta línea 11,296) |
| 11,297 | `apiV2ValidarAccesoEsquemaAdmin` (hasta línea 11,330) |
| 11,331 | `apiV2ExtraerIdEventoObjetoAdmin` (hasta línea 11,364) |
| 11,365 | `apiV2ObtenerIdsEventoEsquemaObjetoAdmin` (hasta línea 11,372) |
| 11,373 | `agregar` (hasta línea 11,443) |
| 11,444 | `apiV2FiltrarDatosEsquemasAdminPorAlcance` (hasta línea 11,528) |
| 11,529 | `apiV2ObtenerEsquemasAdminConAlcance` (hasta línea 11,546) |
| 11,547 | `apiV2CrearEsquemaAdminConAlcance` (hasta línea 11,577) |
| 11,578 | `apiV2EditarEsquemaAdminConAlcance` (hasta línea 11,633) |
| 11,634 | `apiV2EliminarEsquemaAdminConAlcance` (hasta línea 11,663) |
| 11,664 | `firebaseObtenerCuentaServicio_` (hasta línea 11,719) |
| 11,720 | `firebaseBase64Url_` (hasta línea 11,735) |
| 11,736 | `firebaseObtenerAccessToken_` (hasta línea 11,922) |
| 11,923 | `firebaseEnviarNotificacionToken_` (hasta línea 12,193) |

## Notificaciones push y recordatorios (aprox. líneas 11,985–13,993)

Envío FCM HTTP v1, gestión de tokens, notificaciones de eventos y trigger de recordatorio una hora antes.

| Línea inicial | Función |
|---:|---|
| 12,194 | `firebaseDesactivarTokenPush_` (hasta línea 12,302) |
| 12,303 | `firebaseObtenerTokensActivos_` (hasta línea 12,450) |
| 12,451 | `firebaseObtenerEventoParaNotificacion_` (hasta línea 12,551) |
| 12,552 | `firebaseConstruirCuerpoEvento_` (hasta línea 12,644) |
| 12,645 | `firebaseEnviarNotificacionADispositivos_` (hasta línea 12,782) |
| 12,783 | `firebaseEnviarNotificacionEvento_` (hasta línea 12,879) |
| 12,880 | `firebaseProcesarNotificacionEvento_` (hasta línea 12,963) |
| 12,964 | `firebaseProcesarNotificacionActividad_` (hasta línea 13,111) |
| 13,112 | `crearEventoAdminConNotificacion_` (hasta línea 13,132) |
| 13,133 | `editarEventoAdminConNotificacion_` (hasta línea 13,153) |
| 13,154 | `cancelarEventoAdminConNotificacion_` (hasta línea 13,228) |
| 13,229 | `recordatorioFechaISO_` (hasta línea 13,334) |
| 13,335 | `recordatorioHoraHHMM_` (hasta línea 13,433) |
| 13,434 | `recordatorioFechaHoraEvento_` (hasta línea 13,483) |
| 13,484 | `recordatorioFirmaEvento_` (hasta línea 13,513) |
| 13,514 | `procesarRecordatoriosEventosAppCorus` (hasta línea 13,825) |
| 13,826 | `configurarTriggerRecordatoriosAppCorus` (hasta línea 13,886) |
| 13,887 | `eliminarTriggerRecordatoriosAppCorus` (hasta línea 13,929) |
| 13,930 | `probarEnvioPushCoro` (hasta línea 13,966) |
| 13,967 | `probarEnvioPushGlobal` (hasta línea 13,996) |

## Administración de Cantoral_App (aprox. líneas 13,994–14,647)

Buscar, validar, crear, editar y eliminar cantos del Cantoral editable.

| Línea inicial | Función |
|---:|---|
| 13,997 | `apiV3811BuscarCantoCantoralFisico_` (hasta línea 14,111) |
| 14,112 | `apiV3811PuedeGestionarCantoCantoral_` (hasta línea 14,174) |
| 14,175 | `apiV3811SetCantoral_` (hasta línea 14,208) |
| 14,209 | `apiV3811ValidarDatosCanto_` (hasta línea 14,347) |
| 14,348 | `apiV3811EditarCantoCantoralAdmin_` (hasta línea 14,513) |
| 14,514 | `apiV3811EliminarCantoCantoralAdmin_` (hasta línea 14,650) |

## Personalización de cantos históricos (aprox. líneas 14,648–15,273)

Sobrescrituras por alcance global/coro, edición/restauración de datos históricos.

| Línea inicial | Función |
|---:|---|
| 14,651 | `apiV3813EsCodigoHistoricoCantoral_` (hasta línea 14,688) |
| 14,689 | `apiV3813ObtenerAlcanceHistorico_` (hasta línea 14,811) |
| 14,812 | `apiV3813BuscarSobrescrituraCantoral_` (hasta línea 14,972) |
| 14,973 | `apiV3813GuardarCantoHistoricoCantoral_` (hasta línea 15,135) |
| 15,136 | `apiV3813RestaurarCantoHistoricoCantoral_` (hasta línea 15,281) |

## Identidad visual del Cantoral (aprox. líneas 15,274–15,966)

Nombre, color y logotipo asociados a un coro, con validación de quién puede editar.

| Línea inicial | Función |
|---:|---|
| 15,282 | `apiV3814AsegurarColumnasIdentidadCantoral_` (hasta línea 15,358) |
| 15,359 | `apiV3814BuscarCoroIdentidad_` (hasta línea 15,465) |
| 15,466 | `apiV3814ColorCantoral_` (hasta línea 15,486) |
| 15,487 | `apiV3815LogoDataUrlSeguro_` (hasta línea 15,529) |
| 15,530 | `apiV3814ObtenerIdentidadCantoral_` (hasta línea 15,667) |
| 15,668 | `apiV3814PuedeEditarIdentidadCantoral_` (hasta línea 15,708) |
| 15,709 | `apiV3814GuardarIdentidadCantoral_` (hasta línea 16,001) |

## Tesorería (aprox. líneas 15,967–16,708)

Configuración financiera, tarifas, cuotas, aplicaciones de pagos, exenciones, movimientos, comprobantes, bitácora y exportación PDF.

| Línea inicial | Función |
|---:|---|
| 16,002 | `apiTesoreriaZona_` (hasta línea 16,006) |
| 16,007 | `apiTesoreriaFechaClave_` (hasta línea 16,018) |
| 16,019 | `apiTesoreriaDate_` (hasta línea 16,024) |
| 16,025 | `apiTesoreriaHoy_` (hasta línea 16,026) |
| 16,027 | `apiTesoreriaNumero_` (hasta línea 16,031) |
| 16,032 | `apiTesoreriaEsTrue_` (hasta línea 16,037) |
| 16,038 | `apiTesoreriaAsegurarHoja_` (hasta línea 16,058) |
| 16,059 | `apiTesoreriaAsegurarEstructura_` (hasta línea 16,082) |
| 16,083 | `apiTesoreriaLeer_` (hasta línea 16,087) |
| 16,088 | `apiTesoreriaAppend_` (hasta línea 16,095) |
| 16,096 | `apiTesoreriaActualizarFila_` (hasta línea 16,103) |
| 16,104 | `apiTesoreriaId_` (hasta línea 16,107) |
| 16,108 | `apiTesoreriaConfig_` (hasta línea 16,133) |
| 16,134 | `apiTesoreriaGuardarConfigFila_` (hasta línea 16,148) |
| 16,149 | `apiTesoreriaEsTesoreroRol_` (hasta línea 16,154) |
| 16,155 | `apiTesoreriaContexto_` (hasta línea 16,180) |
| 16,181 | `apiTesoreriaTarifaEn_` (hasta línea 16,189) |
| 16,190 | `apiTesoreriaPrimerCobro_` (hasta línea 16,195) |
| 16,196 | `apiTesoreriaSemanas_` (hasta línea 16,204) |
| 16,205 | `apiTesoreriaDatosCoro_` (hasta línea 16,217) |
| 16,218 | `apiTesoreriaEstadoMiembro_` (hasta línea 16,262) |
| 16,263 | `apiTesoreriaSaldo_` (hasta línea 16,266) |
| 16,267 | `apiTesoreriaIndicadores_` (hasta línea 16,290) |
| 16,291 | `apiTesoreriaCatalogoUsuarios_` (hasta línea 16,297) |
| 16,298 | `apiTesoreriaPanel_` (hasta línea 16,305) |
| 16,306 | `apiTesoreriaEstadoCuenta_` (hasta línea 16,314) |
| 16,315 | `apiTesoreriaBitacora_` (hasta línea 16,318) |
| 16,319 | `apiTesoreriaGuardarMovimiento_` (hasta línea 16,324) |
| 16,325 | `apiTesoreriaGuardarComprobante_` (hasta línea 16,333) |
| 16,334 | `apiTesoreriaRegistrarPago_` (hasta línea 16,357) |
| 16,358 | `apiTesoreriaExentar_` (hasta línea 16,367) |
| 16,368 | `apiTesoreriaCorregirPago_` (hasta línea 16,387) |
| 16,388 | `apiTesoreriaRegistrarMovimiento_` (hasta línea 16,398) |
| 16,399 | `apiTesoreriaMovimientos_` (hasta línea 16,431) |
| 16,432 | `apiTesoreriaGuardarConfiguracion_` (hasta línea 16,449) |
| 16,450 | `apiTesoreriaResumenTexto_` (hasta línea 16,453) |
| 16,454 | `apiTesoreriaGenerarPdf_` (hasta línea 16,461) |
| 16,462 | `apiTesoreriaCargarDemo_` (hasta línea 16,488) |
| 16,489 | `apiTesoreriaV3821EstadoUI_` (hasta línea 16,494) |
| 16,495 | `apiTesoreriaV3821MiembroUI_` (hasta línea 16,513) |
| 16,514 | `apiTesoreriaV3821ConfigUI_` (hasta línea 16,531) |
| 16,532 | `apiTesoreriaV3821MovimientoUI_` (hasta línea 16,551) |
| 16,552 | `apiTesoreriaV3821Panel_` (hasta línea 16,587) |
| 16,588 | `apiTesoreriaV3821EstadoCuenta_` (hasta línea 16,601) |
| 16,602 | `apiTesoreriaV3821RegistrarPago_` (hasta línea 16,632) |
| 16,633 | `apiTesoreriaV3821RegistrarMovimiento_` (hasta línea 16,642) |
| 16,643 | `apiTesoreriaV3821GuardarConfig_` (hasta línea 16,660) |
| 16,661 | `apiTesoreriaV3821CancelarMovimiento_` (hasta línea 16,674) |
| 16,675 | `apiTesoreriaV3821Procesar_` (hasta línea 16,688) |
| 16,689 | `apiTesoreriaProcesarAccion_` (hasta línea 16,706) |
| 16,707 | `apiTesoreriaEsAccion_` (hasta línea 16,708) |
