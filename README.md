# AppCorus V3.8.7.0

## Actualización de versión oficial

Esta entrega establece la versión oficial **3.8.7.0**. Conserva las correcciones del encabezado responsivo y del visor rápido, y actualiza las referencias de versión, el control de actualizaciones y la caché de la PWA para evitar mezclar recursos de versiones anteriores.

### Incluye
- Encabezado compacto y responsivo, con identidad roja, blanco aperlado y detalles dorados.
- Controles de cambio de coro y administración contenidos en su espacio, sin invadir versión ni actualización.
- Acentos litúrgicos y corrección del visor de letras de Esquemas heredados de las versiones anteriores.
- `version.json`, `js/boot.js`, `actualizar.html`, parámetros de recursos y caché PWA actualizados a `3.8.7.0`.
- Hojas CSS del encabezado agregadas al precaché del Service Worker.

### Integridad funcional
- No se modifican el backend, Google Sheets, las hojas de datos ni los contratos API.
- No se cambia la lógica funcional de `js/app.js`; únicamente se alinea su versión de respaldo.
- Los módulos, datos y documentos del Cantoral se conservan.

### Publicación
- Reemplaza los archivos del frontend por los incluidos en este ZIP.
- No requiere volver a desplegar Google Apps Script.
- Después de publicar, utiliza `actualizar.html` para renovar la PWA.

---

## V3.8.6.10 · Corrección del encabezado + blanco aperlado

Esta revisión corrige el problema visual de la V3.8.6.8. La causa era que los dos elementos decorativos `.header-orbe` tenían dimensiones, pero no estaban posicionados de forma absoluta; por ello ocupaban espacio en el flujo normal y expandían el encabezado hasta desordenar la pantalla.

### Cambios
- Los orbes decorativos ahora son absolutos, circulares y no participan en el cálculo del alto del encabezado.
- Se recupera un encabezado compacto y horizontal, con dimensiones adaptables a escritorio, tablet y móvil.
- Se refuerza ligeramente el blanco aperlado en los reflejos del fondo, el marco del logotipo y el botón de actualización.
- Se mantiene el rojo institucional como color dominante y el dorado como filete fino.
- No se cambia el contenido ni la ubicación de los controles funcionales.

### Integridad funcional
- No se modifica `js/app.js`, los módulos JS, los datos del Cantoral ni los esquemas.
- No se modifica el backend ni Google Sheets.
- No requiere publicar Apps Script.

### Publicación
Reemplaza los archivos del frontend por los de este ZIP. Después fuerza la actualización de la PWA para retirar CSS anterior.

---

## V3.8.6.9 · Encabezado institucional: rojo, blanco aperlado y dorado

Esta versión toma como base la 3.8.6.7 y rediseña únicamente la presentación del encabezado principal.

### Qué cambia
- Fondo rojo con gradientes más profundos y capas de luz perlada discretas.
- Filete inferior fluido en blanco aperlado y dorado.
- Marco del logotipo aperlado con borde dorado y sombra más refinada.
- Identidad del coro con mejor jerarquía tipográfica y una pequeña línea dorada.
- Versión y acción de actualización integradas en una columna ordenada.
- Botones de cambiar coro y administración con tratamiento más ligero, borde dorado y fondo translúcido.
- Ajustes específicos para tablet y móvil para evitar cruces entre título y controles.

### Qué permanece igual
- La identidad roja sigue siendo dominante.
- Blanco aperlado y dorado son los dos colores de apoyo claramente visibles.
- Se conservan el contenido, los identificadores, las acciones y la estructura funcional del encabezado.
- No cambia la navegación, el tema litúrgico, los esquemas, el Cantoral ni el visor de letras.
- No se modifica `js/app.js`, el backend, Google Sheets ni los datos.

### Implementación
- El rediseño se encuentra aislado en `css/header-premium-3868.css`.
- `index.html` incorpora la nueva hoja de estilos y actualiza los parámetros de caché de aquella entrega a 3.8.6.9.
- `version.json` identifica la revisión visual 3.8.6.9.

### Publicación
- Sustituye el frontend por los archivos incluidos en este ZIP.
- No requiere desplegar de nuevo Google Apps Script.
- Después de publicar, utiliza el botón «Buscar actualización» o `actualizar.html` para evitar recursos anteriores en caché.

---

# AppCorus V3.8.6.7

## Identidad roja + color litúrgico con mayor presencia

Esta versión parte de AppCorus V3.8.6.4 y conserva su distribución, componentes y experiencia visual general. El ajuste integra el color del tiempo litúrgico en los elementos secundarios sin sustituir la identidad de AppCorus.

### Qué cambia
- Los iconos de navegación inferior adoptan el color litúrgico; los nombres y la marca mantienen la jerarquía roja.
- Los botones secundarios, filtros y controles de navegación utilizan fondos suaves y bordes del color litúrgico.
- En Esquemas, las etiquetas de momentos, los iconos musicales, los accesos «Ver letra» y el bloque de contexto usan el acento litúrgico.
- La tarjeta del próximo evento y la tarjeta de sugerencias dejan de usar un dorado fijo: toman un matiz discreto del tiempo litúrgico.
- Navidad (25 de diciembre) y Domingo de Resurrección conservan un tratamiento especial con mayor presencia de blanco aperlado y dorado.


### Ajuste visual V3.8.6.7
- Se intensifican moderadamente los tonos litúrgicos manteniendo fondos claros y legibilidad.
- Se corrigen los selectores CSS reales de `#listaEsquemas`; ahora las etiquetas de momento, descripciones, iconos musicales y acciones secundarias reflejan el tiempo litúrgico.
- La navegación inferior hace más visible el color litúrgico también en la etiqueta de la sección activa.
- El evento destacado y la sugerencia de Inicio reciben un matiz litúrgico más reconocible, manteniendo rojos los CTAs principales.
- No se modifica la lógica de selección del tiempo litúrgico, los datos, el Cantoral ni el backend.

### Qué permanece igual
- Encabezado, logotipo, títulos de marca y botones de acción principales permanecen rojos.
- Fondos, tarjetas, tipografía, distribución y navegación mantienen la apariencia general de la versión anterior.
- Administración conserva la identidad roja, sin tematización litúrgica.
- No se modifican el backend, Google Sheets, los datos del Cantoral ni los contratos de API.
- En `js/app.js` solo se ajustó el marcado del icono musical en las filas de Esquemas para que pueda tomar el color litúrgico; no se modificó la lógica de negocio.

### Publicación
- Reemplaza los archivos del frontend por los incluidos en este ZIP.
- No requiere volver a desplegar Google Apps Script.
- La revisión y la caché PWA cambian a `3.8.6.7`.
- Después de publicar, usa `actualizar.html` o el botón de actualización para evitar recursos antiguos en caché.

---

## Historial de cambios anteriores

## V3.8.6.3 · Sugerencias de cantos por esquema

Al seleccionar un canto dentro de un esquema, el selector prioriza:

1. Cantos que coinciden con el **tiempo litúrgico del esquema + momento de la misa**.
2. Otros cantos del mismo **tiempo litúrgico**.
3. Cantos del mismo **momento** pertenecientes a otros tiempos.

La búsqueda por nombre/código continúa siendo global y **Ver todo el cantoral** sigue mostrando el catálogo completo. No cambia el guardado del esquema ni el backend.


## V3.8.6.3 · Prioridad coherente en búsquedas

En el selector de cantos de Esquemas y en el buscador general del Cantoral, cuando se eligen tiempo litúrgico y momento:

1. Primero aparecen los cantos que coinciden con ambos criterios.
2. Después aparecen todos los cantos correspondientes al mismo momento, aunque pertenezcan a otro tiempo litúrgico.
3. Al final aparecen alternativas del mismo tiempo litúrgico que corresponden a otros momentos.

La búsqueda por texto sigue siendo global, pero ordena primero los resultados que mejor corresponden al momento y tiempo seleccionados. No se modifican el backend, el guardado de esquemas ni las fichas del cantoral.


## V3.8.6.7 · Acentos litúrgicos con mayor presencia

- La identidad roja de AppCorus, fondos aperlados y detalles dorados permanece fija.
- Los iconos de la navegación inferior adoptan el color del tiempo litúrgico; el texto y las acciones principales mantienen la jerarquía roja de marca.
- Los colores litúrgicos existentes del calendario se conservan.
- Navidad (25 de diciembre) y Domingo de Resurrección reciben un tratamiento especial con mayor presencia de blanco aperlado y dorado, sin sustituir el encabezado rojo ni los botones principales.
- El motor visual solo escribe variables `--appcorus-liturgical-*`; ya no reemplaza variables globales de marca ni aplica colores litúrgicos a todos los botones, formularios, tarjetas o paneles.
- No se modificaron `js/app.js`, los datos del Cantoral, el backend ni los contratos API.


## V3.8.6.7 · Color litúrgico dentro de la letra y cabecera completa

- El visor rápido de Esquemas conserva los acentos litúrgicos también al consultar la letra: contexto, posición, fondo de lectura, borde de la ficha, páginas PDF y navegación anterior/siguiente.
- La tipografía del canto permanece oscura y legible; el título, el botón cerrar y «Esquema» mantienen el rojo de AppCorus.
- La cabecera del visor y el pie dejan de comprimirse; el desplazamiento queda limitado al área central de la letra/PDF. Los títulos y metadatos largos pueden envolver línea y se muestran completos.
- Sin cambios en `js/app.js`, datos, Cantoral, esquemas, contratos API ni backend.
