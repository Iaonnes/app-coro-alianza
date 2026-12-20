# AppCorus V3.9.4.4 — Studio: acordes libres y cambios de tono

Actualización incremental sobre V3.9.4.3. No requiere alterar hojas ni permisos de Drive.

## 1. Backend — necesario
- Guarda un respaldo del código actual de Apps Script.
- Sustituye el contenido de Code.gs con backend/Code.gs de este paquete. 
- Guarda y publica una nueva versión en la misma implementación web: Implementar > Administrar implementaciones > Editar (lápiz) > Nueva versión > Implementar. Conserva la URL y la configuración existentes.
- No subas el archivo de backend a GitHub Pages. No hay que volver a autorizar Drive por este cambio. La nueva versión de backend declara el contrato de guía 4; mantén actualizados ambos lados.

## 2. Frontend — GitHub Pages
Reemplaza los archivos de raíz index.html, actualizar.html, firebase-messaging-sw.js y version.json. Dentro de js, reemplaza app.js y boot.js, agrega studio-3944.js. Dentro de css, agrega studio-3944.css. Conserva nombres y carpetas. No borres los archivos anteriores ni otros módulos. CHANGELOG.md y este instructivo son documentación opcional.

Aguarda el despliegue de Pages; busca actualización desde AppCorus, cierra y vuelve a abrir. Debe mostrar V3.9.4.4.

## 3. Acordes que no pertenecen a la tonalidad
En Cantoral > Practicar > Editar guía > Acordes, toca + Otro acorde. Puedes seleccionar la nota (incluye sostenidos y bemoles), el tipo y, si lo necesitas, el bajo para una inversión; o escribir la notación directamente, por ejemplo F#7, Gm, Bbmaj7/F, C7#11 o Sol7. 
- Añadir a paleta incorpora el acorde a los botones rápidos de la sesión para tocarlo cuando corresponda. Hasta cinco fijados; todos los acordes marcados quedan guardados en la guía y disponibles en la paleta o bajo Otros acordes del canto.
- Marcar acorde registra directamente el acorde construido en el instante del reproductor (sin paso adicional). Sigue disponible la opción Pausar al marcar y el ajuste de la última marca ±0.2 s.
- El catálogo de diagramas no necesariamente tiene posiciones para todos los acordes complejos; la notación se conserva aunque no exista diagrama.

## 4. Cambios de tonalidad durante el canto
Ejemplo: Re mayor → Mi mayor al comenzar el último estribillo.
1. Define Re mayor en Tonalidad original si aún no está definida.
2. Ubica el instante donde empieza el cambio de tono. Puedes pausar el medio.
3. Pulsa Cambiar tono, selecciona Mi mayor o +1 tono y pulsa Marcar cambio.
4. La paleta sugerirá acordes de Mi mayor desde ese instante. Continúa marcando los acordes reales de la nueva sección. Puedes marcar otro cambio si vuelve al tono anterior.
5. Para corregir, abre Cambiar tono. Toca un tiempo para saltar a él, ajusta −.2/+ .2 segundos, quita una marca o deshaz el último cambio tonal. Marcar cambio en el mismo tiempo sustituye únicamente ese cambio tonal.
6. Probar guía y Guardar guía.

La pista tonal no altera las marcas de acordes o letra existentes. Tampoco cambia físicamente el tono de la grabación, ni calcula automáticamente todas las modulaciones. Los cambios de tono sirven de referencia musical y actualizan la paleta/tonalidad mostrada. Los acordes que se escuchen deben seguir marcándose. Audio y YouTube tienen pistas temporales propias. En práctica, se verá la tonalidad actual de la grabación y los acordes marcados; los controles de edición permanecen reservados para los perfiles autorizados.

## 5. Validación
Pruebas automatizadas con reloj/DOM y Apps Script simulados: acordes fuera de tono, extensiones e inversiones, añadir a paleta sin marcar, marcas coincidentes entre las tres pistas, cambios de tonalidad y retroceso, permisos, migración, confirmación de guardado, multimedia y navegación. Pruebas vigentes de tesorería también aprobadas. Una prueba histórica 3.9.1.1 ya fallaba en 3.9.4.3 por un contexto de 3.9.1.3 que su arnés no carga; no se ha modificado Tesorería. No se ha probado visualmente en navegador real porque falta el ejecutable Chromium. Pendiente validar en el móvil y con el audio de un canto real.
