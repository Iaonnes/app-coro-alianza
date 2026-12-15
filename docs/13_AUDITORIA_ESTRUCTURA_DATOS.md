# Auditoría de estructura e integridad de datos

## Fecha y alcance

Revisión documental realizada el 15 de diciembre de 2026 sobre:

- `backend/Code.gs`, el archivo `.gs` recibido como actual (declara backend 3.8.5.8).
- `AppCorus_DB.xlsx`, copia exportada suministrada para revisar pestañas, encabezados y relaciones.

**Limitación:** no se abrió la hoja de Google Sheets en vivo ni se consultó el Web App publicado. Los resultados describen el archivo de referencia y el código proporcionado, no certifican la base de producción.

No se modificaron hojas, filas, columnas ni funciones. No se copiaron datos personales o secretos a este documento.

## Resumen de hallazgos

| Hallazgo | Resultado en la copia | Interpretación |
|---|---:|---|
| Pestañas encontradas | 27 | Incluye núcleo, Cantoral, Tesorería, listas auxiliares y otra familia Tes. |
| `Eventos` con ID | 93 | Registros con primera columna poblada. |
| `Esquemas` con ID | 37 | Registros con primera columna poblada. |
| `Evento_Esquemas` con ID | 46 | Todas las referencias revisadas a eventos/esquemas resolvieron. |
| `Esquema Detalle` con ID | 305 | Todas las referencias revisadas a esquemas resolvieron. |
| `Coros` con ID | 9 | Sin IDs repetidos en la copia. |
| `Miembros_Coro` con ID | 21 | Todos los `id_coro` poblados resolvieron a `Coros`. |
| `Usuarios_Admin` con ID | 5 | Los `id_coro` poblados resolvieron a `Coros`. |
| `Usuarios_App` con ID | 2 | El `id_coro` poblado resolvió a `Coros`; uso en backend no confirmado. |
| `Cantoral_App` con código | 26 | 24 códigos distintos; dos códigos aparecen en GLOBAL y CORO. La clave compuesta es única. |
| `Notificaciones_Push` con ID | 46 | 45 filas tienen `id_coro`; una fila no lo tiene en la copia. |
| Tesorería `Tesoreria_*` | 7 hojas | Los siete juegos de encabezados coinciden exactamente con el backend. |
| Tesorería `Tes_*` | 7 hojas | Sin registros con identificador en la columna A en la copia; no referenciadas por el `.gs` recibido. |

Los conteos se calcularon sobre filas con identificador no vacío en la primera columna, siguiendo el criterio que utiliza `apiV2LeerTabla` para excluir filas auxiliares/formatos vacíos.


### Registros con identificador en la copia

| Hoja | Filas con identificador en columna A |
|---|---:|
| `Tesoreria_Config` | 1 |
| `Tesoreria_Tarifas` | 1 |
| `Tesoreria_Pagos` | 2 |
| `Tesoreria_Aplicaciones` | 2 |
| `Tesoreria_Exenciones` | 0 |
| `Tesoreria_Movimientos` | 4 |
| `Tesoreria_Bitacora` | 6 |
| `Tes_Config`, `Tes_Tarifas`, `Tes_Pagos`, `Tes_Aplicaciones`, `Tes_Exenciones`, `Tes_Movimientos`, `Tes_Bitacora` | 0 |

Los conteos son descriptivos de la exportación y no se usan como valores esperados de producción.

## Comparación de encabezados

### Coincidencia exacta confirmada

Las siguientes siete hojas tienen los mismos encabezados, en el mismo orden, que la constante `APPCORUS_TESORERIA.HEADERS` del backend recibido:

- `Tesoreria_Config` — 14 columnas.
- `Tesoreria_Tarifas` — 7 columnas.
- `Tesoreria_Pagos` — 15 columnas.
- `Tesoreria_Aplicaciones` — 7 columnas.
- `Tesoreria_Exenciones` — 9 columnas.
- `Tesoreria_Movimientos` — 16 columnas.
- `Tesoreria_Bitacora` — 10 columnas.

### Coincidencia por nombre con orden no canónico

`Miembros_Coro` contiene todos los diez encabezados que espera `apiV38AsegurarHojaMiembros_`, pero el orden en la copia es diferente al arreglo que aparece en el código. El backend localiza esos campos por nombre, por lo que no se debe reordenar para “hacerlo coincidir”.

### Columnas dinámicas de Eventos

`Eventos` contiene los campos que las funciones de compatibilidad buscan o aseguran: `id_coro`, `alcance`, `id_actividad`, `rol_evento`, `tiempo_liturgico` y `coro_asignado`. El backend puede agregar `tiempo_liturgico` y `coro_asignado` si faltan; esa operación escribe encabezados.

### Orden estricto de Notificaciones

`Notificaciones_Push` coincide con los seis encabezados requeridos y su orden. `registrarDispositivoPushCoro` valida por posición; no se deben cambiar de lugar las columnas.

### Campos que parecen residuales

- `Coros.cantoral_logo_file_id` está en la copia, pero el `.gs` recibido no contiene referencias a ese nombre. El flujo visible en código utiliza `cantoral_logo_data_url`, `cantoral_color` y `cantoral_nombre`.
- `Usuarios_App` está declarada en `APPCORUS_CONFIG`, pero no se encontró lectura/escritura directa por medio de esa constante en el `.gs` entregado.
- `Listas` no está declarada ni referenciada por nombre en el `.gs` entregado.
- Las siete pestañas `Tes_*` no aparecen referenciadas por nombre en el `.gs` entregado; sus encabezados son diferentes a la familia activa `Tesoreria_*`.

Estos hallazgos no autorizan a eliminar columnas u hojas. Puede haber consumidores históricos, manuales u otros scripts no incluidos.

## Comprobaciones de integridad ejecutadas

Se revisaron estas referencias, considerando únicamente campos no vacíos:

| Referencia revisada | Filas con referencia | Referencias sin destino |
|---|---:|---:|
| `Evento_Esquemas.id_evento` → `Eventos.id_evento` | 46 | 0 |
| `Evento_Esquemas.id_esquema` → `Esquemas.id_esquema` | 46 | 0 |
| `Esquema Detalle.id_esquema` → `Esquemas.id_esquema` | 305 | 0 |
| `Eventos.id_coro` → `Coros.id_coro` (solo alcance `CORO`) | 70 | 0 |
| `Cantoral_App.id_coro` → `Coros.id_coro` (solo alcance `CORO`) | 8 | 0 |
| `Usuarios_Admin.id_coro` → `Coros.id_coro` | 4 | 0 |
| `Miembros_Coro.id_coro` → `Coros.id_coro` | 21 | 0 |
| `Usuarios_App.id_coro` → `Coros.id_coro` | 1 | 0 |
| `Notificaciones_Push.id_coro` → `Coros.id_coro` | 45 | 0 |
| `Tesoreria_Pagos.id_coro` → `Coros.id_coro` | 2 | 0 |
| `Tesoreria_Pagos.id_miembro` → `Miembros_Coro.id_miembro` | 2 | 0 |
| `Tesoreria_Aplicaciones.id_pago` → `Tesoreria_Pagos.id_pago` | 2 | 0 |
| `Tesoreria_Aplicaciones.id_miembro` → `Miembros_Coro.id_miembro` | 2 | 0 |
| Referencias `id_coro` de otras hojas Tesorería pobladas → `Coros.id_coro` | 12 | 0 |

También se verificó que no hubiera valores repetidos en las columnas identificadoras principales de las hojas operativas revisadas. `Listas` no tiene PK por fila. `Cantoral_App.codigo` no es clave única por sí sola: los dos códigos repetidos se presentan en alcances distintos y la combinación `codigo + alcance + id_coro` no tiene duplicados en esta copia.

**Caso para revisar, no corregir automáticamente:** una fila de `Notificaciones_Push` tiene `id_coro` vacío. La fila conserva un identificador de dispositivo en el archivo, pero no se expone aquí su token ni su identificador. Puede ser un registro anterior a la asociación multi-coro; no debe borrarse sin validar en una copia y con el flujo real.

## Riesgo operativo importante en Tesorería

El backend llama a `apiTesoreriaAsegurarEstructura_()` antes de leer Tesorería. Esta función puede:

1. Crear cualquiera de las siete hojas `Tesoreria_*` si no existen.
2. Añadir al final encabezados que falten.
3. Asegurar columnas de `Miembros_Coro`.
4. Marcar `fecha_baja` con la fecha actual para integrantes que ya estén inactivos y no tengan fecha de baja.

Por tanto, una operación de consulta de Tesorería puede producir cambios estructurales/de datos durante la inicialización. No ejecutar pruebas de primera activación ni inicializadores contra producción sin copia de seguridad, revisión de impacto y autorización explícita.

## Acciones recomendadas

1. Conservar esta exportación como referencia histórica; no tratarla como réplica en vivo.
2. Antes de tocar datos, descargar una exportación nueva de producción con las mismas pestañas y encabezados, ocultando datos sensibles al compartirla.
3. Confirmar si `Tes_*`, `Listas`, `Usuarios_App` y `cantoral_logo_file_id` siguen teniendo consumidores externos o históricos.
4. Confirmar el registro de `Notificaciones_Push` que no tiene `id_coro`, sin publicar su token.
5. Confirmar el backend desplegado usando el endpoint de diagnóstico descrito en `07_BACKEND_ACTUAL.md`; no modificar su constante de versión solo para igualarla al frontend.
6. Mantener todas las comprobaciones futuras como auditorías de solo lectura sobre una copia hasta definir un procedimiento de migración controlado.

## Conclusión

La estructura principal de la copia es coherente con las relaciones que el backend usa: no se encontraron referencias huérfanas en las uniones revisadas y las tablas activas de Tesorería coinciden exactamente en encabezados. Las principales precauciones son las dos familias de hojas de Tesorería, los campos sin uso identificado, la fila de notificaciones sin `id_coro` y las escrituras automáticas de inicialización. No se realizó ninguna reparación porque el objetivo de esta etapa es documentar sin alterar una aplicación que funciona.
