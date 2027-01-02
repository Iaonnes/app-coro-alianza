# AppCorus 3.9.8.0 · Producción

## Qué incluye el calendario

La consulta común en Calendario cubre los domingos y una selección de solemnidades, fiestas y días relevantes. En el año civil 2027 se muestran 84 fechas destacadas, incluidos los 52 domingos. El calendario permite recorrer años y preparar otras fechas. La agenda particular de cada diócesis y el santoral completo requieren revisión local. Una celebración del calendario nunca asigna la misa a un coro.

| Etiqueta | Significado |
| --- | --- |
| Calculada | AppCorus aplicó reglas del calendario. Consulta también la agenda local. |
| Contrastada | La fecha se cotejó con la publicación mexicana enlazada. |
| Por confirmar | Hay una coincidencia o disposición que requiere verificación. |
| Confirmada | El superadministrador registró una disposición y su fuente. |

Se emplean fechas civiles y el cómputo gregoriano de Pascua. El ciclo cambia con el primer domingo de Adviento. La aplicación conserva el tercer domingo de Adviento del 12 de diciembre de 2027 como referencia provisional y destaca la coincidencia con Guadalupe. La resolución de otro año no autoriza un traslado en 2027.

Para revisar los datos se puede consultar la [agenda de la Diócesis de Veracruz](https://diocesisdeveracruz.org.mx/calendario-liturgico/), el [calendario mexicano publicado por Desde la Fe](https://desdelafe.mx/noticias/iglesia-en-el-mundo/calendario-de-la-iglesia-catolica-2027-fiestas-viajes-del-papa-y-encuentros-pastorales/), la [CEM](https://cem.org.mx/) y la [Arquidiócesis de Guadalajara](https://www.arquidiocesisgdl.org/).

## Cambios y permisos

1. El superadministrador entra en **Esquemas → Configurar** o **Ver plan → Ajustes** y elige **Disposiciones del calendario**.
2. Selecciona México para el calendario común o el coro activo para una disposición particular. Para una indicación diocesana se repite el registro en cada coro afectado. La disposición local prevalece mientras esté activa.
3. Registra la fecha, el nombre, el tiempo, el color, el estado, el documento oficial HTTPS y el motivo. Para un traslado corrige ambos días. Una retirada conserva la trazabilidad.
4. Los cambios se consultan al cargar datos, al volver a la app después de un minuto sin editar o al sincronizar. Las autoridades eclesiales no alimentan el sistema automáticamente. Cada coordinador revisa los planes marcados. Si cambia la fecha de una actividad ya publicada, revisa también esa actividad y sus ensayos en Calendario.
5. El coordinador de coro y el superadministrador gestionan la planificación del coro elegido. El coordinador general conserva sus funciones generales. Los roles de consulta y tesorería no reciben borradores ni preferencias. Los avisos de preparación se muestran en Inicio durante los 14 días previos cuando el coro los habilita.

## Despliegue sin cambiar la dirección del servicio

1. Comprueba que el proyecto y la hoja conectada sean los de producción. Guarda una copia del código activo. Si el principal tiene cambios posteriores a la base privada 3.9.4.7, integra la extensión sobre ellos preservando los cambios locales.
2. Actualiza el archivo principal de Apps Script con la [versión integrada privada](../backend/README.md). Mantén los demás archivos, en especial las funciones existentes que crean y editan esquemas. El archivo integrado ya contiene la extensión.
3. En **Implementar → Administrar implementaciones**, edita la aplicación web actual, selecciona **Nueva versión** y pulsa **Implementar**. Conserva la misma URL y los permisos. Comprueba que `?accion=health` informe `ok` y `backendVersion` 3.9.8.0.
4. La aplicación web se publica desde `main` por GitHub Pages. Las revisiones de `version.json`, `js/boot.js`, el instalador, el actualizador y el service worker deben coincidir. La lectura normal del coro anuncia `meta.planificacion = 3980` cuando el nuevo servidor está listo. La app anterior puede seguir usando las acciones originales.
5. Abre [Actualizar AppCorus](https://iaonnes.github.io/app-coro-alianza/actualizar.html) y vuelve a entrar en la app. Comprueba la fecha, el nombre del coro y los permisos antes de activar el plan anual de ese coro. No se generan actividades ni se anuncian misas al abrir el calendario.
6. La hoja `Planificacion_AppCorus` se genera al primer guardado. No hay que crear columnas manualmente. La desactivación de la planificación conserva las filas. Un aviso de publicación incierta requiere comprobar la existencia de la actividad y el esquema antes de repetir una operación.

Para volver a la versión previa selecciona la versión anterior de Apps Script dentro de la misma implementación y revierte el cambio de la aplicación en GitHub. Conserva la hoja de planificación y las publicaciones ya realizadas.

## Pruebas reproducibles

Desde la raíz del repositorio, con Node.js instalado, se pueden ejecutar las siguientes pruebas aisladas.

```sh
node --test tests/planificacion-3980.test.cjs tests/navigation-3920.test.cjs tests/contraste-3977.test.cjs tests/biblioteca-3978.test.cjs
APPCORUS_GS=/ruta/privada/Code_AppCorus_V3.9.8.0_COMPLETO.gs node --test tests/planificacion-3980.test.cjs
```

La prueba `node tests/planificacion-dom.mjs` utiliza LinkeDOM 0.18.15. También admite una ruta absoluta al módulo `worker.js` mediante `LINKEDOM_WORKER`. El servidor y las sesiones se simulan en memoria. El código de pruebas queda fuera de la carga de la PWA.

Para la comprobación visual con Python, Playwright y Chromium, sirve la raíz con `python3 -m http.server 8134 --bind 127.0.0.1`. Ejecuta `python3 tests/planificacion-mobile.py 390` en otra terminal. Admite `CHROME_BIN` para señalar el ejecutable y `AC_SHOTS` para el directorio de capturas. La prueba bloquea la red externa.
