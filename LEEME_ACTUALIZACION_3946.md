# AppCorus V3.9.4.6 — Corrección de Canto adicional

Actualización incremental sobre V3.9.4.5. El error «Momento de misa no válido: Canto adicional 1» se corrige registrando un único valor Canto adicional en el catálogo MOMENTO_MISA. La numeración solo se muestra en la pantalla; la posición se guarda por el orden de los detalles. No es necesario crear Canto adicional 1, 2, 3... en la base.

## 1. Apps Script (obligatorio, una sola vez)
1. Abre el mismo proyecto de Apps Script de AppCorus.
2. Copia el contenido de backend/Habilitar_Canto_Adicional.gs al final de tu Code.gs actual o en un archivo de script nuevo. No reemplaces las funciones que ya tienes. Guarda.
3. En el selector de funciones, selecciona habilitarCantoAdicionalAppCorus y pulsa Ejecutar. Si aparece autorización, otórgala con la cuenta administradora del proyecto.
4. El registro debe indicar «Canto adicional habilitado correctamente en MOMENTO_MISA» o «Canto adicional ya está habilitado en MOMENTO_MISA».
5. La función registra o reactiva el valor en Catalogo sin duplicarlo, con un ID generado por el mecanismo existente. No requiere publicar una nueva implementación web para la migración: la API vigente lee esa hoja.

**Alternativa manual:** si ya registraste el valor en la hoja Catalogo, la función detecta el registro activo. Basta un único valor exacto Canto adicional, grupo MOMENTO_MISA, activo TRUE, orden posterior a Salida, ID de catálogo único. No hace falta crear variantes numeradas.

## 2. GitHub Pages
Sube a la raíz index.html, actualizar.html, firebase-messaging-sw.js y version.json. Reemplaza js/app.js y js/boot.js dentro de js. Conserva los demás archivos de V3.9.4.5, incluido css/captura-3945.css y js/experience-3860.js. No subas el script de backend a GitHub Pages.

Espera a que termine el despliegue, busca la actualización de AppCorus y vuelve a abrir. Debe mostrar V3.9.4.6.

## 3. Validación en AppCorus
- Edita el esquema de Navidad y agrega «La familia sagrada» como canto adicional.
- Agrega un segundo canto, cambia su orden, guarda y abre otra vez el esquema. Ambos deben conservar la posición y el enlace al Cantoral.
- Comprueba que no se duplique el bloque Cantos adicionales ni aparezca otro campo fijo con el mismo nombre.
- Comprueba también el alta de nueva actividad y el repertorio de un evento independiente.
- El campo Momento de la misa en Cantoral incluye Canto adicional, pero no es obligatorio reclasificar una canción como adicional para usarla como extra en un esquema.
- Si falta el catálogo, ahora se muestra una instrucción específica antes de crear o editar un esquema con extras.

Las pruebas locales con el validador de catálogo del backend y almacenamiento simulado pasaron: alta/reactivación sin duplicar, dos adicionales, orden, enlaces, edición y comprobación de guardado. No se ha ejecutado la migración contra la base de producción ni las funciones legadas de escritura de esquemas, que están fuera de la copia de Code.gs recibida. Si el servidor desplegado limitara una fila por momento, la confirmación de guardado lo indicaría y habría que revisar esa función de escritura. No se modificó Tesorería; su prueba histórica 3.9.1.1 continúa con el fallo preexistente.
