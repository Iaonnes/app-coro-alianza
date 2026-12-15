# AppCorus — Auditoría de CSS y cascada

**Base:** frontend V3.8.7.0.  
**Tipo de revisión:** estática de archivos; no equivale a prueba visual en navegador de producción.

## 1. Hojas CSS cargadas por `index.html`

El orden importa porque las reglas posteriores pueden sobrescribir las anteriores.

| Orden | Archivo | Responsabilidad observada |
|---:|---|---|
| 1 | `css/style.css` | Estilos históricos y base de la aplicación; contiene gran parte de las reglas acumuladas. |
| 2 | `css/tesoreria.css` | Estilos especializados de Tesorería. |
| 3 | `css/uiux-3828.css` | Capa UI/UX global; define tokens `--ac-*`, tipografía y reglas de layout. |
| 4 | `css/ux-3830.css` | Refinamientos UX y estados de controles. |
| 5 | `css/theme-reina.css` | Identidad roja, perla/marfil y oro; redefine tokens globales. |
| 6 | `css/polish-3834.css` | Neutralización de tonos heredados y pulido global. |
| 7 | `css/experience-3860.css` | Inicio, calendario, biblioteca y visor de consulta rápida. |
| 8 | `css/theme-liturgico-3860.css` | Acentos litúrgicos por contexto. |
| 9 | `css/header-premium-3868.css` | Presentación premium del encabezado. |
| 10 | `css/header-responsive-3870.css` | Ajustes responsivos de controles del encabezado. |

`js/boot.js` vuelve a asegurar algunas hojas mediante sus IDs y fija la revisión de caché. No cambia su orden cuando el enlace ya existe en `index.html`.

## 2. Archivos presentes que no están enlazados desde la entrada actual

- `css/uiux-3827.css`
- `css/experience-3858.css`
- `css/experience-3859.css`
- `css/theme-liturgico-3858.css`
- `css/theme-liturgico-3859.css`

Se deben conservar como histórico hasta confirmar todas las referencias y la ausencia de dependencias externas. No borrarlos como parte de una limpieza CSS.

## 3. Magnitud de la cascada

En las diez hojas cargadas se midió:

- 367,886 bytes de CSS en total.
- `style.css`: 8,331 líneas.
- `uiux-3828.css`: 1,721 líneas.
- 2,824 apariciones de `!important`.
- 635 selectores que aparecen en más de una regla al dividir selectores agrupados; el recuento incluye repeticiones dentro de una misma hoja y no significa que todos sean defectos.

La cifra de `!important` confirma que la cascada depende en buena medida de prioridades forzadas. La recomendación es reducirlas solamente durante migraciones acotadas, no mediante sustitución global.

## 4. Puntos de conflicto confirmados

### 4.1 Tipografía

`style.css` declara Poppins en el `body`; `uiux-3828.css` impone Inter con `!important` y carga después. El login define Poppins explícitamente. Se debe decidir y aplicar una sola regla global con excepción intencional solo si el diseño lo justifica.

### 4.2 Colores fríos heredados

`uiux-3828.css` declara valores fríos como `--ac-surface-soft: #f8fbfe`, `--ac-border: #dce6ef` y `--ac-border-strong: #c8d6e3`. `theme-reina.css` redefine varias variables después con tonos cálidos, y `polish-3834.css` neutraliza componentes adicionales. Aun así, hay estilos de componentes con valores literales; se deben localizar y migrar por pantalla.

### 4.3 Anchos y layouts

- `style.css` parte de `main` con un máximo de 900 px.
- `uiux-3828.css`, cargado después, impone `main` con máximo de 1120 px mediante `!important`.
- `#inicio` usa un máximo de 980 px.
- `.header-contenido` usa 980 px.
- Algunos paneles administrativos y formularios tienen anchos propios.

No se debe forzar que todos los módulos usen el mismo ancho. Se requiere un sistema de anchos por tipo de contenido.

### 4.4 Breakpoints

Las hojas cargadas contienen varios cortes responsivos: 380, 420, 430, 460, 480, 520, 560, 600, 620, 640, 650, 700, 720, 760, 768, 900 y 980 px, además de reglas de preferencia y hover. No se deben eliminar los cortes específicos del encabezado o de navegación sin prueba en dispositivo.

## 5. Inventario de dependencias de Inicio

- La estructura base de Inicio y su tarjeta de próximo evento se encuentra en `js/app.js` y sus estilos históricos en `css/style.css`/`css/uiux-3828.css`.
- `js/experience-3860.js` envuelve `window.renderizarInicio` y ejecuta `enhanceHome(data)` después de la función base.
- `enhanceHome` inserta los bloques «Hoy en el coro» y «Para ti» dentro de `#inicioEventos`, elimina bloques previos para evitar duplicidad y registra interacciones de navegación.
- Los estilos de esos bloques están en `css/experience-3860.css`.

La pantalla se puede refinar principalmente desde CSS. Si se necesita cambiar el DOM, deben preservarse `#inicioEventos`, `.evento-destacado`, `.appcorus-home-today`, `.appcorus-home-foryou`, los atributos `data-home-event` y `data-smart-action`, y las funciones de navegación.

## 6. Plan de saneamiento sin regresiones

1. Registrar la apariencia y el comportamiento actual de cada componente antes de tocarlo.
2. Crear un inventario de selectores críticos y sus consumidores JavaScript.
3. Añadir tokens semánticos nuevos, sin retirar las variables existentes.
4. Migrar un componente a la vez y comparar el resultado con la línea base.
5. Mantener reglas antiguas hasta que todas las pantallas que las usan hayan sido verificadas.
6. Retirar duplicados solo cuando la declaración ganadora y los puntos de uso estén identificados.
7. Actualizar este documento y el changelog en cada entrega.

## 7. Limitación de la revisión

La revisión fue estática sobre el paquete entregado. No se consiguió una sesión visual completa de la aplicación publicada en navegador, por lo que no se afirma que los estilos calculados hayan sido verificados en producción. La validación final requiere navegador con acceso a los recursos y sesión de prueba.
