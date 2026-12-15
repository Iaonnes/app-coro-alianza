# Mapa de relaciones del modelo de datos

## Propósito

Este mapa ayuda a localizar dónde se guarda cada dato y qué registros dependen de otros. Representa **relaciones lógicas observadas en el backend y en la copia `AppCorus_DB.xlsx`**. Google Sheets no aplica restricciones FK automáticas: las relaciones dependen de los valores y de las validaciones del código.

## Diagrama lógico

```mermaid
erDiagram
    COROS ||--o{ EVENTOS : "id_coro / alcance CORO"
    COROS ||--o{ USUARIOS_ADMIN : "id_coro"
    COROS ||--o{ USUARIOS_APP : "id_coro cuando aplica"
    COROS ||--o{ MIEMBROS_CORO : "id_coro"
    COROS ||--o{ NOTIFICACIONES_PUSH : "id_coro"
    COROS ||--o| TESORERIA_CONFIG : "id_coro"
    COROS ||--o{ TESORERIA_TARIFAS : "id_coro"
    COROS ||--o{ TESORERIA_PAGOS : "id_coro"
    COROS ||--o{ TESORERIA_APLICACIONES : "id_coro"
    COROS ||--o{ TESORERIA_EXENCIONES : "id_coro"
    COROS ||--o{ TESORERIA_MOVIMIENTOS : "id_coro"
    COROS ||--o{ TESORERIA_BITACORA : "id_coro"

    EVENTOS ||--o{ EVENTO_ESQUEMAS : "id_evento"
    ESQUEMAS ||--o{ EVENTO_ESQUEMAS : "id_esquema"
    ESQUEMAS ||--o{ ESQUEMA_DETALLE : "id_esquema"

    MIEMBROS_CORO ||--o{ TESORERIA_PAGOS : "id_miembro"
    MIEMBROS_CORO ||--o{ TESORERIA_APLICACIONES : "id_miembro"
    MIEMBROS_CORO ||--o{ TESORERIA_EXENCIONES : "id_miembro"
    TESORERIA_PAGOS ||--o{ TESORERIA_APLICACIONES : "id_pago"
```

**Lectura:** `COROS` es el eje multi-coro; `EVENTOS` y `ESQUEMAS` se vinculan mediante `Evento_Esquemas`; cada esquema se compone de filas en `Esquema Detalle`; Tesorería vincula pagos y aplicaciones con integrantes y coros.

## Relaciones por módulo

### Eventos y esquemas

| Origen | Campo | Destino | Campo destino |
|---|---|---|---|
| `Evento_Esquemas` | `id_evento` | `Eventos` | `id_evento` |
| `Evento_Esquemas` | `id_esquema` | `Esquemas` | `id_esquema` |
| `Esquema Detalle` | `id_esquema` | `Esquemas` | `id_esquema` |

`Evento_Esquemas` es la tabla puente. `Esquema Detalle` es hija de `Esquemas`. El campo `canto` es texto/referencia descriptiva en la copia; no se ha confirmado una relación formal con `Cantos.id_categoria_canto`.

### Multi-coro y padrón

| Origen | Campo | Destino | Campo destino | Condición |
|---|---|---|---|---|
| `Eventos` | `id_coro` | `Coros` | `id_coro` | Cuando `alcance = CORO`; un evento `GLOBAL` se comparte. |
| `Usuarios_Admin` | `id_coro` | `Coros` | `id_coro` | Puede estar vacío para alcances globales. |
| `Miembros_Coro` | `id_coro` | `Coros` | `id_coro` | Padrón por coro. |
| `Usuarios_App` | `id_coro` | `Coros` | `id_coro` | Campo presente; uso directo no confirmado en el `.gs` actual. |
| `Notificaciones_Push` | `id_coro` | `Coros` | `id_coro` | Asociación del dispositivo con un coro. |
| `Cantoral_App` | `id_coro` | `Coros` | `id_coro` | Aplicable a filas con alcance `CORO`; los registros `GLOBAL` no se identifican por `id_coro`. |

El padrón `Miembros_Coro` no equivale a cuentas de acceso individuales. El backend declara que los integrantes entran con coro + clave compartida; las cuentas administrativas pasan por Google y `Usuarios_Admin`.

### Tesorería

| Origen | Campo | Destino | Campo destino |
|---|---|---|---|
| `Tesoreria_Config` | `id_coro` | `Coros` | `id_coro` |
| `Tesoreria_Tarifas` | `id_coro` | `Coros` | `id_coro` |
| `Tesoreria_Pagos` | `id_coro` | `Coros` | `id_coro` |
| `Tesoreria_Pagos` | `id_miembro` | `Miembros_Coro` | `id_miembro` |
| `Tesoreria_Aplicaciones` | `id_pago` | `Tesoreria_Pagos` | `id_pago` |
| `Tesoreria_Aplicaciones` | `id_coro` | `Coros` | `id_coro` |
| `Tesoreria_Aplicaciones` | `id_miembro` | `Miembros_Coro` | `id_miembro` |
| `Tesoreria_Exenciones` | `id_coro` | `Coros` | `id_coro` |
| `Tesoreria_Exenciones` | `id_miembro` | `Miembros_Coro` | `id_miembro` |
| `Tesoreria_Movimientos` | `id_coro` | `Coros` | `id_coro` |
| `Tesoreria_Bitacora` | `id_coro` | `Coros` | `id_coro` |

`Tesoreria_Movimientos.referencia_id` es una referencia operativa que puede apuntar a distintos tipos de entidad según el movimiento; no debe documentarse como FK única a pagos. `Tesoreria_Bitacora.id_entidad` también debe interpretarse junto con `entidad`.

## Entidades que no deben fusionarse por similitud de nombre

- `Cantos` es el catálogo de categorías/carpetas de cantos.
- `Cantoral_App` contiene fichas editables y personalizaciones GLOBAL/CORO.
- `assets/cantoral/Cantoral_Nueva_Alianza.pdf` y `cantoral_texto.json` son recursos locales del frontend, no pestañas de Google Sheets.
- `Listas` aparece en el XLSX como cinco listas separadas por columna, pero no se encontró uso por nombre en el `.gs` entregado.
- `Tes_*` aparece en la copia XLSX, separado de `Tesoreria_*`; el backend entregado solo declara la segunda familia.
- `Usuarios_App` está declarada en la configuración del `.gs`, pero no se encontró consumo directo en el archivo recibido.

## Orden seguro para revisar relaciones en una copia

1. Revisar que `Coros.id_coro` no tenga duplicados.
2. Revisar que cada `Miembros_Coro.id_coro` poblado exista en `Coros`.
3. Revisar `Eventos.id_coro` cuando el alcance sea `CORO`.
4. Revisar que `Evento_Esquemas.id_evento` exista en `Eventos` y que `id_esquema` exista en `Esquemas`.
5. Revisar que cada `Esquema Detalle.id_esquema` exista en `Esquemas`.
6. Revisar pagos, aplicaciones y exenciones contra `Coros`, `Miembros_Coro` y `Tesoreria_Pagos`.
7. Revisar `Cantoral_App` por clave compuesta `codigo + alcance + id_coro`, sin borrar variantes.

Realizar estas comprobaciones sobre una exportación de respaldo. No corregir referencias directamente en producción durante una auditoría.
