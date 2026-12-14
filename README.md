# AppCorus V3.8.6.5

## Identidad roja + integración litúrgica refinada

Esta versión parte de AppCorus V3.8.6.4 y conserva su distribución, componentes y experiencia visual general. El ajuste integra el color del tiempo litúrgico en los elementos secundarios sin sustituir la identidad de AppCorus.

### Qué cambia
- Los iconos de navegación inferior adoptan el color litúrgico; los nombres y la marca mantienen la jerarquía roja.
- Los botones secundarios, filtros y controles de navegación utilizan fondos suaves y bordes del color litúrgico.
- En Esquemas, las etiquetas de momentos, los iconos musicales, los accesos «Ver letra» y el bloque de contexto usan el acento litúrgico.
- La tarjeta del próximo evento y la tarjeta de sugerencias dejan de usar un dorado fijo: toman un matiz discreto del tiempo litúrgico.
- Navidad (25 de diciembre) y Domingo de Resurrección conservan un tratamiento especial con mayor presencia de blanco aperlado y dorado.

### Qué permanece igual
- Encabezado, logotipo, títulos de marca y botones de acción principales permanecen rojos.
- Fondos, tarjetas, tipografía, distribución y navegación mantienen la apariencia general de la versión anterior.
- Administración conserva la identidad roja, sin tematización litúrgica.
- No se modifican el backend, Google Sheets, los datos del Cantoral ni los contratos de API.
- En `js/app.js` solo se ajustó el marcado del icono musical en las filas de Esquemas para que pueda tomar el color litúrgico; no se modificó la lógica de negocio.

### Publicación
- Reemplaza los archivos del frontend por los incluidos en este ZIP.
- No requiere volver a desplegar Google Apps Script.
- La revisión y la caché PWA cambian a `3.8.6.5`.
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


## V3.8.6.5 · Identidad de marca + acentos litúrgicos ligeros

- La identidad roja de AppCorus, fondos aperlados y detalles dorados permanece fija.
- Los iconos de la navegación inferior adoptan el color del tiempo litúrgico; el texto y las acciones principales mantienen la jerarquía roja de marca.
- Los colores litúrgicos existentes del calendario se conservan.
- Navidad (25 de diciembre) y Domingo de Resurrección reciben un tratamiento especial con mayor presencia de blanco aperlado y dorado, sin sustituir el encabezado rojo ni los botones principales.
- El motor visual solo escribe variables `--appcorus-liturgical-*`; ya no reemplaza variables globales de marca ni aplica colores litúrgicos a todos los botones, formularios, tarjetas o paneles.
- No se modificaron `js/app.js`, los datos del Cantoral, el backend ni los contratos API.
