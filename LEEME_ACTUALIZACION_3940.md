# AppCorus V3.9.4.0 — Studio
**Actualización incremental sobre V3.9.3.1**, con audio propio ya autorizado y funcional.

## Instalar
1. Guarda un respaldo de la versión que tienes en GitHub y del código actual de Apps Script.
2. En Apps Script, reemplaza **el contenido completo de Code.gs** por el de `backend/Code.gs`. Guarda. Ve a Implementar > Administrar implementaciones > Editar (lápiz), selecciona una **nueva versión** y haz clic en Implementar. Conserva la implementación y la URL actuales. No crees una segunda app web.
3. En GitHub, sube y reemplaza en la raíz los archivos `index.html`, `actualizar.html`, `version.json` y `firebase-messaging-sw.js`. Sube `js/app.js`, `js/boot.js` y el nuevo `js/studio-3940.js` dentro de **js/**; el nuevo `css/studio-3940.css` dentro de **css/**. Conserva las rutas originales. No uses por error los antiguos app.js/boot.js de la raíz.
4. Confirma los cambios, espera al despliegue de GitHub Pages y usa «Buscar versión» en AppCorus. Si queda abierta la versión anterior, cierra y vuelve a abrir la PWA tras la actualización.
5. No vuelvas a autorizar Drive si ya funciona; este paquete no solicita nuevos permisos. No crees hojas ni columnas manualmente. La columna de guía se crea al guardar por primera vez.

Los archivos de documentación y las pruebas no son necesarios para ejecutar AppCorus. Se incluyen exclusivamente las modificaciones y la guía de instalación; no se incluyen assets, dependencias ni otros módulos sin cambios.

## Prueba sugerida
- En un canto con letra y acordes guardados y grabación propia, pulsa **Practicar**. Debe aparecer la letra, el reproductor y controles compactos.
- Como coordinador autorizado, pulsa **Editar guía**. Define la tonalidad original si la conoces. Reproduce o pausa el audio, selecciona una frase y pulsa **Marcar tiempo**; repite para cada entrada. Guarda. Las marcas se guardan por medio (audio y video no comparten tiempos).
- Como integrante del mismo coro, abre el mismo canto, reproduce y observa cómo se destaca la frase. Toca una frase marcada para saltar a su tiempo. La casilla Seguir letra controla el desplazamiento automático.
- Usa los signos −/+ para transportar visualmente. Original restaura los acordes. No modifica el tono del audio o video.
- Verifica que no exista «Editar guía» para integrantes, ni acceso de edición a cantos de otro coro o de catálogo global sin el permiso correspondiente.
- Prueba también un enlace de YouTube (si permite inserción), un canto sin medios y el visor habitual al regresar.

## Límites de esta primera entrega
La guía se prepara manualmente una vez; el seguimiento posterior se hace automáticamente según las marcas guardadas. No se extraen acordes ni se transcribe desde audio. Reconoce acordes textuales separados sobre la letra o incluidos entre corchetes, por ejemplo [C] o [Lam]. Una ficha histórica que solo tenga PDF debe conservarse en el visor normal; para seguirla en Studio, guarda primero la letra y acordes como texto. Se mantienen las grabaciones privadas y el límite de 8 MB. La apertura del audio y la consulta de guía requieren conexión. 

Verificación local: pruebas de Studio, multimedia y móvil simulado, navegación y Tesorería vigente satisfactorias. La prueba histórica de alta de Tesorería 3.9.1.1 ya fallaba en 3.9.3.1 por una dependencia ausente en el entorno simulado; el test actualizado 3.9.1.3 sí pasa. No se ha desplegado en tu instancia ni probado la apariencia y los servicios reales en tu teléfono.
