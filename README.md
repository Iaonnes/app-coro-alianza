AppCorus V3.8.4.5

Corrección del actualizador PWA y sincronización de versión.

- `boot.js` queda como única fuente de la revisión cargada.
- Las capas `app.js` y `ux-3830.js` ya no pueden bajar la revisión global a V3.8.4.3.
- `Actualizar ahora` usa la revisión remota de `version.json` como marca de recarga, sin números hardcodeados.
- Al completar la actualización, el encabezado y el detector de versiones deben mostrar la misma revisión.
- Conserva el visor PDF móvil integrado de V3.8.4.4 y todas las funciones anteriores.

==================

Base: V3.8.2.8 UI/UX + V3.8.2.9 Cantoral inteligente, sobre la base funcional V3.8.2.6.

Objetivo de esta versión
------------------------
Dejar una experiencia más simple y preparada para crecer sin rehacer la navegación cuando aumenten coros, cantos, miembros y eventos.

Cambios principales
-------------------
- V3.8.4.5 corrige la sincronización del actualizador PWA y evita que capas heredadas regresen la versión visible a V3.8.4.3.
- Las hojas del cantoral PDF ya no se incrustan con iframe: se renderizan directamente dentro de AppCorus con el mismo motor PDF.js del Cantoral.
- En móvil se muestra la letra/hoja dentro del visor rápido, sin tarjeta de archivo ni botón “Abrir” obligatorio.
- Se conserva “Abrir hoja completa” únicamente como alternativa.
- Conserva la selección de cantos sin listas desplegables de V3.8.4.3.
- Conserva la corrección V3.8.3.1: “Elegir canto” modifica el control visible al editar un esquema ya guardado.
- Los cantos con varios momentos aparecen en cada momento correspondiente; ya no se toma solamente el primer momento.
- Un canto del Cantoral puede guardarse en el esquema aunque no dependa de un archivo/carpeta de Google Drive.
- Cantos con múltiples tiempos litúrgicos y múltiples momentos de celebración.
- Selector inteligente en Esquemas: prioriza tiempo litúrgico del evento + momento, sin limitar la búsqueda global.
- Patrón consistente de elementos seleccionados + botón “+ Agregar”.
- El Cantoral mantiene la búsqueda siempre visible y deja los filtros bajo demanda.
- Alta de miembros simplificada: primero se ve la lista y “+ Agregar miembro” abre el formulario.
- Datos secundarios se agrupan en “Más opciones” para evitar formularios saturados.
- Ayudas contextuales “?” en datos que afectan otros módulos.
- Mensajes de éxito tipo toast, breves y no intrusivos.
- Administración conserva visibilidad por rol y presenta las acciones disponibles de forma más clara.
- Se conserva el flujo de calendario ya existente: crear actividad desde un día, editar evento y crear/abrir esquema relacionado.
- Compatibilidad con cantos antiguos de un solo tiempo/momento.

Backend
-------
Esta versión conserva `backend/Codigo_AppCorus_V3.8.3.6_LISTO.gs` como referencia. V3.8.4.5 añade experiencia de frontend y no modifica la lógica del backend.

Actualización
-------------
1. Conserva una copia de tu versión publicada actual.
2. Publica el contenido de este ZIP en el mismo repositorio/sitio de AppCorus.
3. El backend no cambia en V3.8.4.5. Si ya tienes el backend de V3.8.3.6 publicado y funcionando, NO necesitas volver a desplegar Apps Script.
4. Al publicar V3.8.4.5, version.json hará que los usuarios de una versión anterior reciban el aviso de nueva versión. El usuario decide cuándo pulsar “Actualizar ahora”. actualizar.html queda únicamente como recuperación manual si algún dispositivo conserva una caché anómala.
5. Prueba principal de esta corrección: desde una versión anterior pulsa “Actualizar ahora”; al recargar, el encabezado debe mostrar V3.8.4.5 y el aviso de actualización debe desaparecer. Después pulsa “Buscar actualización” y debe indicar que ya tienes la última versión.

No se agregan columnas nuevas al Cantoral_App para las selecciones múltiples: se mantienen las columnas actuales y los valores se serializan de forma compatible con los registros anteriores.

## Identidad visual V3.8.4.5

- Icono oficial circular sin texto, optimizado para PWA, iPhone y Android.
- Borgoña principal: `#8A102D`.
- Borgoña oscuro: `#6E0B22`.
- Blanco perla: `#FFFFFF`.
- Blanco marfil: `#F9F8F9`.
- Oro refinado: `#D8BC6A`.
- El dorado se usa como acento; las superficies se mantienen mayormente blancas/perla para no saturar.
- Los colores litúrgicos semánticos (Adviento/Cuaresma, rojo, rosa, etc.) se conservan donde tienen significado funcional.

## Homologación visual V3.8.4.5
- Se retiraron los azules residuales de botones, links, formularios, actualización, Afinador, administración y Cantoral.
- El evento destacado de Inicio adopta borgoña con detalle dorado.
- El oro refinado #D8BC6A ahora aparece como acento visible en bordes, estados activos, versión, actualización, chips y separadores.
- Se mantienen sin cambios los colores litúrgicos con significado funcional.
- El backend no cambia respecto de V3.8.3.6.

### V3.8.4.5 · Evento destacado
El evento principal de Inicio usa una tarjeta marfil/dorada con acentos borgoña para contrastar con el encabezado, sin alterar los colores litúrgicos semánticos.

## V3.8.4.5 · Pulido visual global
- Elimina superficies azul-gris heredadas que seguían apareciendo en Esquemas, Biblioteca, administración, login, usuarios y Tesorería.
- Rediseña el Afinador con superficie perla/marfil, acentos dorados, nota circular borgoña y medidor más limpio.
- Conserva el rojo/amarillo/verde del medidor porque indican desafinación/afinación y no forman parte de la identidad cromática.
- Conserva intactos los colores litúrgicos.
- No requiere cambios funcionales de backend respecto de la versión anterior; el `.gs` incluido se conserva como referencia de la V3.8.3.6.

## V3.8.4.5 · Inicio, Calendario y Biblioteca

### Inicio inteligente
- Conserva **Próximo evento** como tarjeta principal.
- Añade **Hoy en el coro** solamente cuando existan actividades en la fecha actual.
- Añade **Para ti** con dos tarjetas: **Continuar** (última actividad real) y **Sugerencia para hoy**.
- La última actividad se conserva localmente por usuario/dispositivo para retomar Cantoral, Biblioteca, Entrenamiento, Calendario o Afinador.

### Calendario renovado
- Vistas **Mes / Semana / Agenda**.
- Filtros rápidos: Todos, Misas, Ensayos y Presentaciones.
- Mantiene los colores litúrgicos existentes y sus significados.
- Agenda y Semana permiten abrir rápidamente el día/evento correspondiente.

### Biblioteca formativa
- Acordes visuales para guitarra y mandolina.
- Escalas mayores y menores sobre un diapasón visual.
- Círculos armónicos mayores y menores con progresiones básicas.
- Teoría musical básica: figuras, silencios, compases, tonos/semitonos y acordes.
- Entrenamiento: vocalización, ritmo, afinación/oído, pulso, dicción y calentamiento.
- Algunos ejercicios incluyen reproducción simple con Web Audio y acceso directo al Afinador.

### Backend
Esta versión es de frontend/experiencia. **No requiere actualizar Apps Script** si el backend de la V3.8.3.6 ya está funcionando.


## V3.8.4.5 · Entrenamiento con rutinas guiadas

- Rutina rápida de 5 minutos.
- Rutina de hoy de 10 minutos (recomendada).
- Rutina completa de 15 minutos.
- Rutina especial “Antes de misa” de 8 minutos.
- Reproductor guiado paso a paso con barra de progreso.
- Acciones “Escuchar ejemplo”, “Practicar” y “Completado · Siguiente”.
- Temporizador por ejercicio.
- El avance de la rutina se conserva localmente para poder continuar después.
- Inicio puede recordar la rutina como última actividad mediante la tarjeta “Continuar”.
- Los ejercicios individuales permanecen disponibles debajo de las rutinas.
- El audio de referencia usa síntesis Web Audio con envolvente y armónicos suaves; no usa archivos MIDI.

Esta mejora es de frontend y no requiere cambios en Apps Script/backend.

## Ajustes finales V3.8.4.5 · Audio, diagramas y círculos armónicos
- Entrenamiento sin tonos MIDI/osciladores: usa muestras WAV locales de piano y palmas.
- Más ejercicios de vocalización, ritmo, pulso, oído, respiración y dicción.
- Botón de reproducción reforzado visualmente.
- Diagramas de acordes para principiantes: 6.ª cuerda arriba y 1.ª abajo en guitarra; 4.ª arriba y 1.ª abajo en mandolina.
- Cejillas representadas como barra continua sobre las cuerdas cubiertas.
- Círculos armónicos revisados: mayor I–vi–ii–V7 y menor i–VI–iv–V7.
- Ejemplo Do mayor: Do – Lam – Rem – Sol7.
- Ejemplo Do menor: Dom – Lab – Fam – Sol7.
- Diagramas incluidos dentro de cada círculo armónico.
- Se agregan acordes dominantes de séptima necesarios para los círculos.
- Teoría musical con ejemplos visuales y guía para leer diagramas.
- La PWA cachea los archivos de audio de entrenamiento para práctica sin conexión.


## V3.8.4.5 · Entrenamiento didáctico
- Cada ejercicio explica objetivo, notas o patrón, pasos, qué escuchar y cómo practicar.
- Las rutinas guiadas muestran instrucciones musicales antes del temporizador.
- Oído indica las notas concretas del ejemplo (p. ej. Do → Mi).
- Ritmo muestra conteo y ubicación de palmas.
- Vocalización muestra todas las notas a cantar.
- El audio acompaña la explicación; no sustituye las instrucciones.


## V3.8.4.5 · Visor rápido de letras y separación de módulos

- Desde Esquemas, tocar un canto ya no navega a Biblioteca.
- La letra se abre en un visor rápido superpuesto al esquema actual.
- Al cerrar, el usuario vuelve exactamente al mismo esquema y posición.
- Los cantos con letra capturada muestran texto limpio; los históricos del cantoral muestran su hoja PDF dentro del visor.
- Los archivos de Drive vinculados se previsualizan sin cambiar de módulo.
- Biblioteca conserva su estado de manera independiente y ya no queda mezclada con la lectura iniciada desde Esquemas.
- Sin cambios de backend.


## V3.8.4.5 · Captura de esquemas sin desplegables
- Se retiraron las listas desplegables de cantos en Nuevo esquema y Editar esquema.
- También se retiraron en Nueva actividad → Esquema.
- Cada momento muestra un campo de solo lectura y el botón `＋ Elegir canto`.
- `Elegir canto` abre el buscador inteligente del Cantoral con sugerencias por tiempo/momento y búsqueda global.
- Se añadió `Quitar` para dejar un momento sin canto.
- Se conserva la referencia del canto al guardar y los cantos existentes al editar.
