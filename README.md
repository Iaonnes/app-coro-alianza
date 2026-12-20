# AppCorus V3.9.3.0

**Actualización vigente:** [Audio propio y video en el Cantoral](docs/MULTIMEDIA_3930.md). Esta versión requiere actualizar y publicar Google Apps Script (backend V3.9.3.0); el contrato de Tesorería sigue siendo 3.9.1.3.

### Actualización desde V3.9.2.0
1. Conserva un respaldo del archivo Code.gs vigente y la base de datos. Copia el contenido de `backend/Code.gs` al proyecto Apps Script existente. Guarda y edita la implementación actual (nueva versión), conservando su URL. Autoriza Drive si Google lo solicita.
2. En GitHub, sustituye `index.html`, `actualizar.html`, `version.json` y `firebase-messaging-sw.js` en la raíz; `js/app.js` y `js/boot.js` **dentro de js/**; agrega `css/multimedia-3930.css` **dentro de css/**. Los demás recursos ya existen en 3.9.2.0. No copies estos JS a la raíz.
3. Espera el despliegue de GitHub Pages y abre `actualizar.html`. Comprueba V3.9.3.0.
4. Administración → Cantoral → edita o guarda un canto → Audio propio → selecciona y sube la grabación. En el visor, «Escuchar audio» o «Ver video». Prueba roles antes de usarlo ampliamente.

## Documentación técnica y mantenimiento

Este paquete incorpora la documentación del frontend y del backend recibido. Empieza por la [guía técnica](docs/00_GUIA_DE_DOCUMENTACION.md).

Documentos esenciales:

- [Arquitectura actual](docs/01_ARQUITECTURA_ACTUAL.md)
- [Mapa de archivos](docs/02_MAPA_DE_ARCHIVOS.md)
- [Módulos y flujos](docs/03_MODULOS_Y_FLUJOS.md)
- [Backend actual](docs/07_BACKEND_ACTUAL.md)
- [API y contratos](docs/08_API_Y_CONTRATOS.md)
- [Diccionario de datos](docs/09_DICCIONARIO_DE_DATOS.md)
- [Mapa de relaciones](docs/12_MAPA_RELACIONES.md)
- [Auditoría de estructura e integridad](docs/13_AUDITORIA_ESTRUCTURA_DATOS.md)
- [Sistema visual común](docs/14_SISTEMA_VISUAL_COMUN.md)
- [Auditoría CSS y cascada](docs/15_AUDITORIA_CSS_Y_CASCADA.md)
- [Alcance del rediseño de Inicio](docs/16_PLAN_REDISENO_INICIO.md)
- [Plan y criterios de mejora de Esquemas](docs/18_PLAN_Y_CRITERIOS_ESQUEMAS.md)
- [Implementación visual de Esquemas V3.8.7.2](docs/19_IMPLEMENTACION_ESQUEMAS_3872.md)
- [Rediseño de Biblioteca musical V3.8.7.3](docs/20_REDISENO_BIBLIOTECA_3873.md)
- [Refinamiento de Biblioteca y actualizador V3.8.7.4](docs/21_REFINAMIENTO_BIBLIOTECA_Y_ACTUALIZADOR_3874.md)
- [Catálogo de funciones](docs/10_CATALOGO_FUNCIONES_BACKEND.md)
- [Revisión de seguridad](docs/11_REVISION_SEGURIDAD_Y_RIESGOS_BACKEND.md)

El código de Google Apps Script actualizado se encuentra en [`backend/Code.gs`](backend/Code.gs). Consulta [`backend/README.md`](backend/README.md) antes de cualquier operación de despliegue.

**Versiones vigentes del paquete:** frontend y backend V3.9.3.0; contrato de Tesorería V3.9.1.3. La versión remota del backend debe confirmarse por diagnóstico. La versión desplegada debe confirmarse con el diagnóstico remoto.

**Importante:** el XLSX utilizado para el mapa de datos no se incluye en este ZIP para evitar distribuir filas de datos personales o tokens. La documentación registra únicamente nombres de hojas, encabezados, relaciones y conteos estructurales.

---


## Primera mejora visual · V3.8.7.1

Esta versión incorpora el primer piloto visual real de AppCorus: una capa aditiva de tokens semánticos y un rediseño CSS aislado de Inicio. El cambio conserva la estructura y los manejadores existentes.

### Incluye
- Nueva hoja `css/design-system-3871.css`, cargada al final de la cascada y precargada por la PWA.
- Tokens semánticos de marca, perla, marfil, oro, texto, bordes, sombras y radios.
- Mejora de la jerarquía de Inicio: encabezado, próximo evento, Hoy en el coro, Para ti y estado sin eventos.
- Ajustes responsivos para móvil pequeño, móvil estándar y pantallas amplias.
- Versionado del frontend, boot, actualización manual y caché PWA a `3.8.7.1`.

### Integridad funcional
- No se modificaron `js/app.js` salvo el número de versión de respaldo.
- No se modificó `js/experience-3860.js`, la lógica de renderizado, las acciones `data-home-event` / `data-smart-action` ni la navegación.
- No se modificaron backend, hojas de Google Sheets, permisos, login, Cantoral, PDF ni archivos Drive.
- La revisión de eventos, esquemas y sugerencias sigue siendo la implementación existente.

### Publicación
- Publica el frontend completo de este ZIP, conservando la estructura de carpetas.
- No requiere volver a desplegar Google Apps Script.
- Tras publicar, utiliza `actualizar.html` para renovar la caché de AppCorus.

---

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


## Segunda mejora visual · V3.8.7.2 · Lector de Esquemas

Esta entrega corrige el recorte de las acciones «Ver letra» y «Abrir archivo» en las filas de Esquemas. El ajuste se implementa en `css/esquemas-reader-3872.css`, cargado al final de la cascada. Corrige el ancho mínimo heredado de las etiquetas de momento y permite que el título del canto se ajuste sin empujar el botón fuera de su espacio.

### Integridad funcional
- No se modifica la lógica de selección, agrupación o renderizado de esquemas.
- No se modifica la función `appCorusEsquemaActivarCantosCantoral` ni el evento de apertura del visor/Cantoral.
- No se modifica `experience-3860.js`, `js/app.js` ni el backend `.gs`.
- No se modifican Google Sheets, archivos de Drive, PDF, datos del Cantoral ni permisos.

### Publicación
- Reemplaza el frontend completo con el contenido de este ZIP.
- No requiere volver a desplegar Google Apps Script.
- Después de publicar, abre `actualizar.html` para renovar la caché PWA.


## Tercera mejora visual · V3.8.7.3 · Biblioteca musical

Esta entrega rediseña visualmente Biblioteca como un espacio para descubrir cantos, practicar y aprender. Se conserva el contenido existente y las funciones que ya conectan la interfaz con el buscador, los filtros, el visor y Formación musical.

### Incluye
- Hero de Biblioteca con identidad rojo/borgoña, perla, marfil y oro.
- Accesos Cantoral y Formación musical con jerarquía de tarjeta.
- Buscador y filtros del Cantoral reorganizados visualmente sin cambiar sus IDs ni manejadores.
- Mejor presentación de resultados, categorías de aprendizaje, teoría, rutinas y ejercicios.
- Nueva hoja `css/biblioteca-experience-3873.css`, aislada bajo `#cantos`.
- Versionado de `index.html`, `boot.js`, `actualizar.html`, `version.json` y precaché PWA a `3.8.7.3`.

### Sin cambios funcionales
- No se modifican `js/app.js` ni `js/experience-3860.js`.
- No se modifican backend `.gs`, Google Sheets, datos del Cantoral, PDFs, Drive, permisos, búsqueda, filtros, apertura de letras ni ejercicios.

### Publicación
- Reemplaza el frontend completo desde el ZIP, conservando la estructura de carpetas.
- No requiere volver a desplegar Google Apps Script.
- Después de publicar, abre `actualizar.html` para renovar la caché PWA.


## Refinamiento de Biblioteca y actualización discreta · V3.8.7.4

- Biblioteca reordenada visualmente: portada editorial ligera, navegación Cantoral/Formación más clara y tarjetas de aprendizaje homogéneas.
- Se conservan los IDs, acciones, filtros, contenido y estructura dinámica existentes.
- El aviso fijo de nueva versión deja de cubrir la aplicación: el botón del encabezado cambia a «Actualizar» cuando detecta una versión nueva.
- Se actualizan revisión, carga CSS, Service Worker, caché y `actualizar.html` a V3.8.7.4.
- Se actualiza el valor de respaldo de versión en `js/app.js`.
- No se modifican los procesos de Cantoral, Formación musical, Tesorería ni backend.

### Diagnóstico de la captura previa
La captura compartida mostraba la versión local V3.8.7.2 mientras el `version.json` remoto anunciaba V3.8.7.3. Esto confirma que el navegador estaba ejecutando recursos locales anteriores frente a un manifiesto remoto más nuevo. Además, `uiux-3828.css` imponía `position: fixed` al aviso de actualización, causando que cubriera parte del contenido. La V3.8.7.4 evita el panel superpuesto y permite identificar la versión local en el encabezado.


## V3.8.7.7
Capa `css/polish-3877.css`: cabecera en flujo normal, navegación roja, calendario y formulario de actividad. Sin cambios de permisos ni backend.


## V3.8.8.0
Homologación del texto musical. Ver `docs/25_HOMOLOGACION_CANTORAL_3880.md`.


## V3.8.9.0
Filtros de integrantes, corrección de filtros de usuarios, confirmación de baja y mejoras visuales. Véase docs/INTEGRANTES_3890.md. Backend sin cambios.

## V3.9.0.0 — Administración general

Panel adaptable por categorías, tarjetas compactas, contexto del coro e identidad visual adaptable. CSS aislado en `css/admin-3900.css`. Se conservan botones, eventos, permisos y backend. Validación de sesión y visualización real pendiente.

## V3.9.1.0 — Tesorería integral

Requiere actualizar `backend/Code.gs` en Google Apps Script además del frontend. Antes de desplegar, respaldar el código y probar en copia de la hoja. Consulte `docs/TESORERIA_3910.md` para instalación, migración, permisos, limitaciones y matriz de validación. Pruebas unitarias locales: `node tests/tesoreria-3910.test.cjs` (sin servicios reales).


## V3.9.1.1 — Corrección de Tesorería

Actualiza frontend y `backend/Code.gs` en la implementación existente. Consulta `docs/TESORERIA_3911.md`. No requiere cambios manuales de hojas respecto a 3.9.1.0.

## V3.9.1.2 — Diagnóstico de alta de tesorero
Actualizar frontend y `backend/Code.gs`, publicar la implementación existente y ejecutar `actualizar.html`. Las cuentas de otros coros no se trasladan. Los errores de alta se muestran junto al botón Guardar.
