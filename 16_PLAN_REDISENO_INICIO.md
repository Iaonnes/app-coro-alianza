# AppCorus — Alcance de rediseño visual de Inicio

**Pantalla piloto:** Inicio  
**Versión de referencia:** V3.8.7.0
**Primera implementación:** V3.8.7.1  
**Estado:** primera capa visual implementada en V3.8.7.1; pendiente validación funcional autenticada en dispositivos reales.

## Objetivo

Hacer que Inicio sea una portada clara y útil que permita identificar el próximo compromiso del coro y acceder rápidamente a lo más relevante, sin convertirla en un tablero saturado.

## Estructura visual objetivo

1. Encabezado de bienvenida y fecha, compacto.
2. Tarjeta principal «Próximo evento», con fecha, hora, lugar y acción para consultar.
3. Bloque «Hoy en el coro», solo cuando haya actividades para la fecha actual.
4. Bloque «Para ti», con continuidad de la última actividad y una sugerencia contextual.
5. Estados vacíos breves y útiles cuando no existan datos.

La estructura se basa en los bloques que ya genera la versión actual; no es una nueva función de negocio.

## Comportamiento que debe permanecer

- El próximo evento se obtiene de los eventos disponibles.
- «Hoy en el coro» solo aparece cuando existen eventos para hoy.
- «Para ti» conserva el registro local de última actividad y la sugerencia basada en el siguiente evento/esquema.
- Los accesos siguen navegando hacia Calendario, Esquemas o Biblioteca/Formación según la acción.
- Inicio no debe duplicar la navegación principal del Calendario.

## Archivos que se pueden intervenir

Preferencia: CSS de Inicio en `css/experience-3860.css` y reglas específicas de Inicio en las hojas cargadas, una vez aisladas. Solo si fuera indispensable, se permitirá un ajuste de marcado de presentación; no se debe modificar la lógica de negocio en `js/app.js` ni `js/experience-3860.js`.

## Elementos que no deben cambiar

- `#inicio` y `#inicioEventos`.
- `.evento-destacado` y las estructuras que renderiza el Inicio base.
- `.appcorus-home-today`, `.appcorus-home-foryou`, `.appcorus-today-card`, `.appcorus-smart-card`.
- `data-home-event`, `data-smart-action`.
- `window.renderizarInicio`, `enhanceHome`, `openSmartAction` y las funciones de consulta de eventos/esquemas.

## Criterios de aceptación visual

- No hay solapamientos, recortes ni desbordamiento horizontal.
- La tarjeta del próximo evento tiene mayor jerarquía que los bloques auxiliares.
- Los títulos largos pueden envolver sin empujar botones fuera de la tarjeta.
- El estado sin eventos es claro y no deja un hueco visual excesivo.
- El bloque «Hoy en el coro» no se muestra vacío.
- Las acciones primarias siguen siendo rojas; el oro se reserva para detalles; el tema litúrgico se limita a acentos secundarios.
- Se conserva el espacio inferior de la navegación fija.
- Se comprueba al menos a 360, 375, 390, 430, 753, 1024 y escritorio amplio.

## Pruebas de regresión funcional

1. Abrir Inicio con eventos próximos y sin ellos.
2. Abrir Inicio con y sin eventos para hoy.
3. Verificar que «Continuar» abre el módulo correcto según la última actividad.
4. Verificar que la sugerencia abre Esquemas, Calendario o Formación según el caso.
5. Cambiar de coro y confirmar que Inicio muestra los datos del coro seleccionado.
6. Confirmar que Calendario y Esquemas no cambian por el ajuste visual.

## Fuera de alcance

No se modifican backend, Google Sheets, Cantoral, permisos, login, cálculos de fechas, tema litúrgico, notificaciones ni lógica de navegación. No se agrega una nueva sección ni una tarjeta sin una necesidad funcional comprobada.


## Implementación V3.8.7.1

- Hoja nueva: `css/design-system-3871.css`.
- Cargada después de las hojas CSS heredadas; no se reordenaron ni limpiaron las hojas anteriores.
- La capa usa tokens semánticos nuevos y mantiene todos los estilos de componentes bajo `#inicio`.
- Se estilizan las clases existentes de Próximo evento, Hoy en el coro, Para ti y sin eventos.
- No se cambió `renderizarInicio`, `enhanceHome`, `openSmartAction`, la persistencia local ni los eventos de clic.
- El Service Worker incluye la nueva hoja y renueva el nombre de caché a `appcorus-shell-v3.8.7.1`.

### Reversión
Para retirar únicamente este piloto, se puede quitar el enlace `appCorusDesignSystem3871` de `index.html` y la llamada correspondiente en `js/boot.js`; mantener la revisión de la PWA alineada con la versión que se publique. No se requiere revertir JavaScript funcional ni datos.
