# Diccionario de datos de AppCorus

## Alcance y fuentes

Este documento combina dos fuentes distintas:

1. **Backend entregado:** `backend/Code.gs`, que declara nombres de hojas, campos esperados y reglas de lectura/escritura.
2. **Copia de referencia:** `AppCorus_DB.xlsx`, revisada para leer los nombres de pestañas y la fila 1 de encabezados. Es una exportación de trabajo; **no es una conexión en vivo a Google Sheets** y no demuestra que la estructura desplegada hoy sea idéntica.

No se copiaron datos personales, correos, claves, hashes, tokens FCM, comprobantes ni contenido de las filas al ZIP. Los nombres de campo se conservan tal como aparecen en el archivo.

> Google Sheets no impone tipos SQL ni claves foráneas. Los nombres, el orden y la interpretación de los campos forman parte del contrato que usa el código. No renombres, reordenes ni elimines columnas sin revisar primero sus consumidores.

## Convenciones

- **PK lógica:** identificador que el backend utiliza como identidad del registro; no es una restricción de base de datos impuesta por Sheets.
- **Referencia lógica:** campo que apunta a un identificador de otra hoja, o se utiliza para filtrar por esa entidad.
- **GLOBAL / CORO:** alcance compartido entre coros o limitado a un `id_coro`.
- Los campos con `fecha`, `importe`, `activo`, `estado` o `url` se interpretan según el uso del backend; la hoja no fuerza un tipo uniforme.

## 1. Núcleo de eventos y esquemas

### `Eventos`

**Propósito:** calendario de celebraciones, ensayos, actividades y eventos. El backend usa `activo`, `estado`, `alcance` e `id_coro` para determinar visibilidad y estado operativo.

| Columna | Uso documentado |
|---|---|
| `id_evento` | PK lógica del evento; prefijo `EVT`. |
| `fecha` | Fecha del evento. |
| `hora` | Hora del evento. |
| `tipo` | Tipo de evento. |
| `descripcion` | Descripción o título del evento. |
| `lugar` | Lugar del evento. |
| `referencia` | Referencia o dato complementario. |
| `activo` | Indicador de registro activo. |
| `estado` | Estado operativo; el backend normaliza estados como Programado/Cancelado. |
| `id_coro` | Referencia lógica a `Coros.id_coro` cuando el alcance es por coro. |
| `alcance` | `GLOBAL` o `CORO`; determina visibilidad multi-coro. |
| `id_actividad` | Agrupa o identifica la actividad asociada. |
| `rol_evento` | Rol del evento dentro de una actividad. |
| `tiempo_liturgico` | Tiempo litúrgico usado por el calendario. |
| `coro_asignado` | Coro que atiende una actividad GLOBAL; el comentario del backend indica que no cambia quién puede verla. |

El backend comprueba `id_coro` y `alcance`, comprueba `id_actividad` y `rol_evento`, y puede agregar `tiempo_liturgico` y `coro_asignado` si faltan. La copia revisada ya contiene las 15 columnas.

### `Esquemas`

**Propósito:** catálogo de esquemas que pueden asociarse a eventos.

| Columna | Uso documentado |
|---|---|
| `id_esquema` | PK lógica; prefijo `ESQ`. |
| `tipo_esquema` | Clasificación del esquema. |
| `descripcion` | Nombre o descripción. |
| `observaciones` | Notas complementarias. |
| `activo` | Estado de disponibilidad. |

### `Evento_Esquemas`

**Propósito:** tabla puente que asocia eventos con uno o más esquemas.

| Columna | Uso documentado |
|---|---|
| `id_relacion` | PK lógica; prefijo `REL`. |
| `id_evento` | Referencia lógica a `Eventos.id_evento`. |
| `id_esquema` | Referencia lógica a `Esquemas.id_esquema`. |
| `uso` | Uso del esquema dentro del evento. |
| `activo` | Estado de la relación. |

### `Esquema Detalle`

**Propósito:** renglones ordenados que forman el contenido musical de un esquema.

| Columna | Uso documentado |
|---|---|
| `id_detalle` | PK lógica; prefijo `DET`. |
| `id_esquema` | Referencia lógica a `Esquemas.id_esquema`. |
| `orden` | Posición del canto dentro del esquema. |
| `momento` | Momento de la misa o sección musical. |
| `canto` | Nombre o referencia textual del canto. No se confirmó que sea una FK a `Cantos`. |
| `observaciones` | Notas del renglón. |
| `activo` | Estado del detalle. |
| `id_archivo` | Identificador de archivo asociado, utilizado como referencia de archivo/Drive. |

## 2. Cantos, catálogos y listas

### `Cantos`

**Propósito:** categorías/carpetas de cantos y sus recursos asociados.

| Columna | Uso documentado |
|---|---|
| `id_categoria_canto` | PK lógica; prefijo `CAC`. |
| `nombre` | Nombre de la categoría. |
| `url` | URL asociada a la categoría/recurso. |
| `activo` | Estado de la categoría. |
| `id_archivo` | Identificador de archivo/carpeta asociado. |

### `Cantoral_App`

**Propósito:** registros del Cantoral editable y personalizaciones por alcance. El backend admite filas `GLOBAL` y `CORO`, y serializa valores múltiples de tiempo litúrgico y momento usando ` | `.

| Columna | Uso documentado |
|---|---|
| `codigo` | Código del canto. No es único por sí solo entre alcances. |
| `titulo` | Título del canto. |
| `tiempo_liturgico` | Uno o varios tiempos litúrgicos; puede serializarse como texto separado por ` | `. |
| `momento_misa` | Uno o varios momentos de misa; puede serializarse como texto separado por ` | `. |
| `clasificacion` | Clasificación del registro/canto. |
| `letra_acordes` | Letra y/o acordes del canto. |
| `url_video` | Enlace de video. |
| `alcance` | `GLOBAL` o `CORO`. |
| `id_coro` | Identificador de coro para una fila de alcance `CORO`. |
| `activo` | Estado del registro/personalización. |
| `fecha_creacion` | Fecha de creación. |
| `creado_por` | Usuario que creó el registro. |

La identidad lógica que debe revisarse es la combinación **`codigo + alcance + id_coro`**, no `codigo` aislado. La copia analizada contiene códigos repetidos entre los alcances GLOBAL y CORO; la combinación compuesta no presenta repeticiones.

El Cantoral histórico del PDF/JSON es una fuente distinta de esta hoja. No se debe asumir que cada renglón de `Esquema Detalle` es una fila de `Cantoral_App` ni que una página del PDF equivale a un canto.

### `Catalogo`

**Propósito:** catálogo extensible de valores que utiliza el backend para opciones y validaciones.

| Columna | Uso documentado |
|---|---|
| `id_catalogo` | PK lógica; prefijo `CAT`. |
| `grupo` | Grupo del catálogo. |
| `valor` | Valor dentro del grupo. |
| `orden` | Orden de presentación. |
| `activo` | Estado del valor. |

### `Listas`

**Propósito observado:** hoja auxiliar con cinco listas independientes, una por columna. No tiene una PK por fila.

Encabezados: `Tipo_Evento`, `Lugar`, `Uso_Esquema`, `Momento_Misa`, `Tipo_Esquema`.

**Nota:** `Listas` aparece en la copia XLSX, pero no está declarada en `APPCORUS_CONFIG.HOJAS` ni referenciada por nombre en el `.gs` recibido. No debe eliminarse sin comprobar si algún proceso externo o una versión anterior la utiliza.

## 3. Coros, usuarios, integrantes y dispositivos

### `Coros`

**Propósito:** catálogo principal multi-coro y configuración visual del Cantoral por coro.

| Columna | Uso documentado |
|---|---|
| `id_coro` | PK lógica; prefijo `COR` + seis dígitos. |
| `nombre_coro` | Nombre del coro. |
| `activo` | Disponibilidad del coro. |
| `clave` | Clave compartida para el acceso de integrantes. El backend recibido compara este valor directamente. |
| `cantoral_logo_file_id` | Columna presente en la exportación; no se encontró uso en el `.gs` actual recibido. Tratar como legado hasta confirmar. |
| `cantoral_color` | Color personalizado del Cantoral. |
| `cantoral_logo_data_url` | Logotipo almacenado como Data URL. |
| `cantoral_nombre` | Nombre visible del Cantoral. |

### `Usuarios_Admin`

**Propósito:** usuarios individuales que administran uno o varios ámbitos de AppCorus, autenticados mediante Google.

| Columna | Uso documentado |
|---|---|
| `id_usuario` | PK lógica; prefijo `ADM` + seis dígitos. |
| `email` | Correo utilizado para localizar la cuenta. |
| `nombre` | Nombre visible. |
| `rol` | Rol administrativo. |
| `id_coro` | Referencia lógica al coro asignado; puede estar vacío para ciertos alcances globales. |
| `activo` | Estado de la cuenta. |

### `Usuarios_App`

**Propósito indicado por la hoja:** estructura de cuentas de aplicación.

Encabezados: `id_usuario`, `usuario`, `nombre`, `password_hash`, `salt`, `rol`, `id_coro`, `activo`, `email`, `proveedor`, `fecha_creacion`, `creado_por`, `ultimo_acceso`.

**Nota:** la hoja está declarada en la configuración del backend recibido, pero no se encontró consumo directo de `USUARIOS_APP` en ese archivo. No asumir que es el mecanismo de autenticación actual: el flujo revisado usa `Usuarios_Admin` para administradores y tokens de sesión firmados, y acceso por coro + clave para integrantes.

### `Miembros_Coro`

**Propósito:** padrón de integrantes de cada coro. Los comentarios del backend distinguen este padrón de las cuentas de autenticación.

Encabezados observados: `id_miembro`, `id_coro`, `nombre`, `funcion`, `observaciones`, `activo`, `fecha_alta`, `creado_por`, `fecha_baja`, `fecha_reactivacion`.

El backend asegura estos campos por nombre y puede agregarlos si faltan. No se debe reordenar la hoja: el código utiliza búsquedas de encabezado para campos relevantes. Tesorería usa las fechas de baja/reactivación para calcular las obligaciones históricas.

### `Notificaciones_Push`

**Propósito:** tokens de dispositivos y asociación multi-coro.

Encabezados requeridos **en este orden exacto**: `id_dispositivo`, `token_fcm`, `fecha_registro`, `ultima_actualizacion`, `activo`, `id_coro`.

El método `registrarDispositivoPushCoro` comprueba estos seis encabezados por posición y rechaza la operación si no coinciden. No compartir ni incluir en documentación valores de `token_fcm`.

## 4. Tesorería: estructura utilizada por el backend recibido

El backend define la familia `Tesoreria_*` en `APPCORUS_TESORERIA.HOJAS` y los encabezados exactos en `APPCORUS_TESORERIA.HEADERS`.

| Hoja | Columnas exactas declaradas |
|---|---|
| `Tesoreria_Config` | `id_coro`, `activo`, `cuota_actual`, `dia_cobro`, `fecha_inicio`, `saldo_inicial`, `tipo_cuota`, `tesorero_id_usuario`, `tesorero_nombre`, `general_autorizado`, `exentos_ids`, `demo_cargado`, `fecha_actualizacion`, `usuario_actualizacion` |
| `Tesoreria_Tarifas` | `id_tarifa`, `id_coro`, `fecha_inicio_vigencia`, `importe`, `tipo_cuota`, `creado_por`, `fecha_creacion` |
| `Tesoreria_Pagos` | `id_pago`, `id_coro`, `id_miembro`, `fecha_pago`, `importe`, `estado`, `observaciones`, `idempotency_key`, `usuario_id`, `usuario_nombre`, `fecha_creacion`, `cancelado_por`, `fecha_cancelacion`, `motivo_cancelacion`, `corregido_desde` |
| `Tesoreria_Aplicaciones` | `id_aplicacion`, `id_pago`, `id_coro`, `id_miembro`, `semana`, `importe`, `fecha_creacion` |
| `Tesoreria_Exenciones` | `id_exencion`, `id_coro`, `id_miembro`, `semana`, `motivo`, `estado`, `usuario_id`, `usuario_nombre`, `fecha_creacion` |
| `Tesoreria_Movimientos` | `id_movimiento`, `id_coro`, `fecha`, `tipo`, `categoria`, `concepto`, `observaciones`, `entrada`, `salida`, `referencia_id`, `estado`, `motivo_cancelacion`, `comprobante_url`, `usuario_id`, `usuario_nombre`, `fecha_registro` |
| `Tesoreria_Bitacora` | `id_bitacora`, `id_coro`, `fecha_hora`, `accion`, `entidad`, `id_entidad`, `detalle_anterior`, `detalle_nuevo`, `usuario_id`, `usuario_nombre` |

Relaciones lógicas principales:

- `Tesoreria_Config.id_coro` → `Coros.id_coro`.
- `Tesoreria_Tarifas.id_coro` → `Coros.id_coro`.
- `Tesoreria_Pagos.id_coro` → `Coros.id_coro`; `id_miembro` → `Miembros_Coro.id_miembro`.
- `Tesoreria_Aplicaciones.id_pago` → `Tesoreria_Pagos.id_pago`; `id_coro` → `Coros.id_coro`; `id_miembro` → `Miembros_Coro.id_miembro`.
- `Tesoreria_Exenciones.id_coro` → `Coros.id_coro`; `id_miembro` → `Miembros_Coro.id_miembro`.
- `Tesoreria_Movimientos.id_coro` → `Coros.id_coro`; `referencia_id` guarda referencias operativas (por ejemplo, un pago) y no es una FK universal.
- `Tesoreria_Bitacora.id_coro` → `Coros.id_coro`; `id_entidad` depende de `entidad`.

### Estructura `Tes_*` adicional encontrada en el XLSX

La copia también contiene siete hojas con prefijo `Tes_`: `Tes_Config`, `Tes_Tarifas`, `Tes_Pagos`, `Tes_Aplicaciones`, `Tes_Exenciones`, `Tes_Movimientos` y `Tes_Bitacora`. En la copia revisada tienen encabezados, pero no registros con identificador en la columna A. Sus encabezados no son iguales a `Tesoreria_*`.

No se encontraron referencias a esos nombres `Tes_*` en el `.gs` entregado. Se documentan como **estructura antigua/no utilizada por este backend según la fuente recibida**, no como basura. No borrarlas ni migrarlas sin identificar su origen y cualquier consumidor externo.

## 5. Identificadores observados

| Entidad | Prefijo/formato | Observación |
|---|---|---|
| Eventos | `EVT` + seis dígitos | Contador en Document Properties, contrastado con IDs existentes. |
| Esquemas | `ESQ` + seis dígitos | Contador. |
| Relación evento-esquema | `REL` + seis dígitos | Contador. |
| Detalle de esquema | `DET` + seis dígitos | Contador. |
| Categoría de canto | `CAC` + seis dígitos | Contador. |
| Catálogo | `CAT` + seis dígitos | Contador. |
| Coro | `COR` + seis dígitos | Mayor ID existente + 1. |
| Usuario administrativo | `ADM` + seis dígitos | Contador. |
| Miembro | `MIE` + seis dígitos | Mayor ID existente + 1. |
| Dispositivo push | `DSP` + seis dígitos | Mayor ID existente + 1. |
| Cantoral editable | Código `C...` | La identidad del registro depende del alcance y coro además del código. |
| Tesorería | Prefijo + fragmento UUID | Generado por `apiTesoreriaId_`. |

## 6. Reglas de mantenimiento del esquema

1. No eliminar pestañas solo porque no aparezcan en el backend actual.
2. No reordenar `Notificaciones_Push`: su registro valida el orden exacto de los seis campos.
3. No tratar `Cantoral_App.codigo` como único global; respetar GLOBAL/CORO.
4. No asumir que `Esquema Detalle.canto` es una clave foránea de `Cantos`.
5. No mover ni renombrar campos de `Miembros_Coro`; hay lógica automática de alta de columnas.
6. No probar el inicializador de Tesorería sobre producción sin respaldo: puede crear hojas, añadir encabezados y escribir fechas de baja.
7. Los datos de este diccionario describen una exportación y el código recibido; antes de una migración o cambio estructural, contrastar con los encabezados de producción y guardar una copia.
