# AppCorus V3.9.4.7 — Varios cantos adicionales

Actualización incremental sobre V3.9.4.6. La hoja de producción fue consultada sin modificarla: el esquema ESQ000040 tenía un solo Canto adicional activo, «La familia sagrada». Si se seleccionaron varios, falta recuperar los demás desde el Cantoral.

## 1. Backend obligatorio
- Conserva una copia del código actual de Apps Script.
- Reemplaza el contenido del mismo archivo Code.gs que actualizaste en 3.9.4.6 por el archivo completo Code_AppCorus_V3.9.4.7_COMPLETO.gs entregado aparte. Conserva todos los demás archivos del proyecto. El paquete contiene todo el Code.gs anterior y la corrección, pero las funciones legadas crearEsquemaAdminServidor, editarEsquemaAdminServidor y obtenerEsquemasAdminServidor se encuentran fuera de la copia de Code.gs recibida; no borres los demás scripts que las contienen. No agregues todo el código al final del existente.
- Guarda. Ve a Implementar > Administrar implementaciones > editar la implementación web existente > Nueva versión > Implementar. Conserva la URL anterior. No hace falta volver a autorizar Drive ni dar de alta más valores en el catálogo MOMENTO_MISA: Canto adicional ya está activo.
- No ejecutes manualmente los helpers api3947. Se invocan al guardar y consultar con la sesión autorizada.

## 2. Frontend
Descomprime el ZIP incremental y sustituye en GitHub únicamente:
- index.html
- actualizar.html
- firebase-messaging-sw.js
- version.json
- js/app.js
- js/boot.js

Conserva los demás archivos en su ubicación. Tras el despliegue, busca versión y verifica que la aplicación muestre V3.9.4.7. No subas el backend de Apps Script a GitHub Pages.

## 3. Prueba recomendada
1. Abre el esquema de Navidad existente, no crees otro.
2. Conserva La familia sagrada y agrega dos cantos adicionales.
3. Guarda. Debe indicar 3 cantos adicionales guardados.
4. Vuelve a editar y comprueba títulos, vínculos, notas y orden; visualiza el esquema como integrante.
5. Cambia el orden de los tres, guarda; elimina uno, guarda de nuevo. Comprueba que los demás permanecen.
6. Prueba crear un evento independiente con dos o más cantos.

## 4. Alcance y verificación
Se conserva el momento canónico «Canto adicional» y cada canción tiene su propio ID de detalle, orden y vínculo. El servidor ejecuta primero el guardado legado con una fila semilla (evita que se pierdan extras por la agrupación por momento); completa después las filas adicionales del mismo esquema bajo bloqueo, y comprueba el resultado leyendo la hoja. No modifica filas de otros esquemas. Si falla la segunda fase, devuelve una advertencia en vez de afirmar que todo se guardó. Se mantiene el límite anterior de 50 adicionales por esquema.

Pruebas automatizadas locales: tres adicionales en alta y edición, reordenar, repetir un canto, retirar todos, permisos, conservar otros esquemas, notas e IDs, y lectura posterior. Simulación del guardado legado con una fila por momento. Sintaxis de frontend/backend y regresiones superadas; la prueba histórica 3.9.1.1 de Tesorería presenta su error preexistente del contexto de prueba, ajeno a este cambio. No se ha desplegado ni ejecutado el nuevo backend en producción. Este cambio no recupera cantos que no llegaron a registrarse antes.
