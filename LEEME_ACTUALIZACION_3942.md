# AppCorus V3.9.4.2 — Studio, guía sencilla
Paquete incremental sobre V3.9.4.1. Incluye únicamente archivos modificados y estas instrucciones.

## Actualización
1. Respalda el código actual.
2. En Apps Script reemplaza el contenido completo de Code.gs por backend/Code.gs. Guarda, y en Implementar > Administrar implementaciones > Editar (lápiz), selecciona Nueva versión e Implementar. Conserva la misma URL. No se agregan columnas ni permisos de Drive.
3. En GitHub reemplaza los archivos de raíz: index.html, actualizar.html, version.json y firebase-messaging-sw.js; dentro de js, reemplaza app.js, boot.js y studio-3940.js; dentro de css, reemplaza studio-3940.css. No subas archivos de carpetas en la raíz por separado. El Code.gs del ZIP corresponde a Apps Script; subirlo únicamente a GitHub no actualiza el backend.
4. Espera GitHub Pages y pulsa Buscar versión. Cierra y vuelve a abrir la PWA si hace falta.
5. Confirma V3.9.4.2. Las grabaciones y guías existentes se conservan; el formato de guía se migra al guardar.

## Uso
- Desde un canto pulsa Practicar > Editar guía (solo perfiles con permiso de editar ese canto).
- Acordes: los acordes escritos aparecen en orden; reproduce, pulsa Marcar acorde y avanzar justo cuando escuches el cambio. Puedes usar Anterior/Siguiente o tocar un acorde. Si faltan acordes, pulsa + Acorde y escribe el nombre, o utiliza Proponer acordes del audio propio.
- Letra: marca el inicio de cada frase. No altera la pista de acordes. Si se repite una frase escrita, vuelve a tocarla y captura otro inicio. Los cambios de acordes no requieren que cambie la letra.
- Velocidad: Normal / 75 % / 50 %. En YouTube solo se utilizan velocidades que admita ese video.
- Corregir marcas: toca el botón de tiempo para escuchar desde allí. Corregir permite cambiar el tiempo en segundos, desplazar ±0.5 s, usar el tiempo actual, modificar el acorde o frase y aplicar. Deshacer revierte el último cambio de la pista seleccionada. Los tiempos no se duplican dentro de una pista; letra y acorde sí pueden comenzar al mismo tiempo.
- Probar guía inicia la revisión desde el comienzo; pulsa reproducir. Guarda cuando esté correcta. Integrantes ven Ahora/Sigue, letra destacada y opciones habituales de práctica; no pueden editar.
- La propuesta automática sigue siendo experimental (acordes mayores/menores, audio propio hasta 5 minutos). No reconoce todos los acordes ni alinea voz con letra. Si no hay marcas de una pista, su avance es estimado cuando hay datos para estimarlo. La sincronización exacta requiere guías revisadas para cada medio.

## Validación
Pasaron pruebas automatizadas de migración, captura y edición simuladas, independencia de pistas, permisos, persistencia, conflicto de revisión, vigencia de fuente, multimedia y navegación. La prueba vigente de Tesorería 3.9.1.3 también pasa. No fue posible ejecutar la prueba visual con Chromium en este entorno; probar en Android/iOS y Apps Script publicado. Comprueba ambos perfiles, marcas de letra y acordes, propuesta, corrección, guardar y abrir de nuevo.
