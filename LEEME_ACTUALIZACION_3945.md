# AppCorus V3.9.4.5 — Captura de actividades, repertorio y lectura en misa

Paquete incremental sobre V3.9.4.4. Conserva las funciones de Studio, audio, acordes y tesorería de esa versión.

## Actualizar
1. Extraer el ZIP y subir su contenido a la raíz del repositorio GitHub, conservando las carpetas.
2. Reemplazar index.html, actualizar.html, firebase-messaging-sw.js, version.json, js/app.js, js/boot.js y js/experience-3860.js.
3. Agregar css/captura-3945.css. No borrar ni reemplazar otros archivos.
4. Esperar el despliegue en GitHub Pages. En AppCorus, buscar actualización y volver a abrir. Debe mostrar V3.9.4.5.

**Backend:** este paquete no reemplaza Code.gs, no cambia permisos de Drive ni modifica hojas. Reutiliza los endpoints de esquemas y Cantoral existentes. Los cantos adicionales son detalles ordinarios del esquema con el momento «Canto adicional 1», «Canto adicional 2», etc. y su referencia cantoral:CODIGO. El frontend comprueba los detalles devueltos después de guardar y avisa si no se pueden confirmar. No se ha probado el Apps Script desplegado: si el servidor vigente no admite los nuevos nombres de momento, será necesario adaptar ese backend antes de utilizar el repertorio adicional en producción. No repetir la creación de una actividad que ya fue guardada.

## Comprobar en tu móvil
- Selecciona el 24 de diciembre en Calendario → Nueva actividad. El botón debe indicar el 24 y Fecha debe abrir con 24/12/2026. Comprueba también una fecha de otro mes. Solo administradores pueden crear.
- Elige Navidad en la celebración y prepara el esquema. En Entrada, comprueba Navidad + Entrada. Puedes cambiar el momento, el tiempo o consultar todo el Cantoral. Los otros tiempos del mismo momento aparecen en una sección separada.
- Agrega un canto clasificado como Villancicos (en «También es» al editar el canto; usa «Otro / No aplica» como momento si no es litúrgico). No se reclasifican automáticamente canciones existentes.
- Después de Salida, agrega dos cantos adicionales, reordénalos, guarda, vuelve a abrir y confirma sus referencias y su orden. Quita uno, guarda y revisa la lectura pública. También puedes crear un repertorio libre sin rellenar los momentos de la misa.
- En Evento independiente, guarda el evento y pulsa «Agregar cantos al evento». El formulario reutiliza el editor de esquemas y deja el evento seleccionado.
- Como integrante, abre el esquema: encabezado compacto, fondo blanco, letra negra más grande y negrita, acordes rojo oscuro, A−/A+ con tamaño recordado en el dispositivo. Toca una frase para destacarla en amarillo; vuelve a tocarla para quitar la marca. «Solo letra» oculta las filas identificadas como acordes y adapta las líneas al ancho. «Ver acordes» preserva la alineación y permite desplazamiento horizontal. Frases con acordes incrustados o PDFs escaneados se conservan tal cual; en PDF, los controles de tamaño ajustan el ancho. El resaltado es manual durante la misa, independiente del seguimiento sincronizado en Studio. Los cambios del lector no modifican las letras almacenadas.

## Validación
Prueba automatizada de captura y lector: aprobada. Las pruebas existentes de navegación, multimedia, Studio y las vigentes de tesorería también pasan. Una prueba histórica de tesorería 3.9.1.1 tiene el mismo error en la versión 3.9.4.4 y no se modificó ese módulo. La verificación visual en un navegador real y el guardado con un Apps Script desplegado quedan pendientes (el entorno no tiene el ejecutable de Chromium).
