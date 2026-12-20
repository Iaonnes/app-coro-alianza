# AppCorus V3.9.4.1 — Studio acordes y seguimiento
Actualización incremental sobre V3.9.4.0 (también incluye los archivos necesarios para pasar desde 3.9.3.1).

## Instalación
1. Respalda el código actual.
2. Google Apps Script: copia el contenido completo de `backend/Code.gs`, guarda y actualiza la implementación web existente: Implementar > Administrar implementaciones > Editar (lápiz) > Nueva versión > Implementar. Conserva la misma URL.
3. GitHub: reemplaza los cuatro archivos de la raíz (`index.html`, `actualizar.html`, `firebase-messaging-sw.js`, `version.json`); reemplaza `js/app.js`, `js/boot.js`, `js/studio-3940.js` y `css/studio-3940.css`. Las rutas y nombres de Studio se conservan. No copies app.js o boot.js en la raíz.
4. Espera el despliegue de GitHub Pages y pulsa Buscar versión en AppCorus. Cierra y abre la PWA si conserva la versión antigua.
5. No vuelvas a autorizar Drive si ya funcionaba. Sin columnas nuevas respecto a 3.9.4.0; se utiliza la misma columna `studio_appcorus`.

## Probar como coordinador
- Busca un canto y usa Agregar audio / Editar audio. Este acceso reutiliza el mismo cargador autorizado; no abre todo el editor. Si todavía es solo una ficha histórica del PDF, primero se guarda su personalización de texto. Los cantos globales/locales mantienen sus reglas de permisos.
- Pulsa Practicar. Inicia audio o video. La letra se destaca conforme avanza el tiempo. Sin guía guardada, la distribución de tiempos de la letra es proporcional y **estimada**, no una transcripción. En cantos con acordes escritos, aparecen Ahora y Sigue. Los históricos con página inequívoca pueden consultar el texto extraído existente; la guía editable requiere una ficha con texto guardado.
- Editar guía: si hay audio propio, pulsa Proponer acordes del audio. Esta función experimental reconoce candidatos de tríadas mayores y menores, con mejor resultado esperado en acompañamiento armónico claro. Admite grabaciones de hasta cinco minutos, necesita un navegador que decodifique el archivo. No identifica todos los tipos de acorde ni extrae sonidos de YouTube. No necesita pago ni otra autorización de Drive.
- Reproduce y revisa la propuesta. Las marcas aproximadas muestran ≈ y se guardan como estimadas; la letra no se transcribe ni se sincroniza realmente por voz. Para precisar, elimina una marca antigua, sitúa el audio en el tiempo indicado, toca un acorde escrito o frase y pulsa Marcar y avanzar. Cuando la frase no tiene acorde escrito, puedes indicar manualmente Do, Lam, Sol7, etc.; se puede marcar más de un acorde dentro de la misma frase. Para cambiar todos los tiempos, usa Quitar marcas de este medio y vuelve a preparar. Guarda la guía cuando esté lista. La guía del audio no se aplica al video.
- En Posición del acorde puedes consultar guitarra/mandolina sin salir de Studio, usando el diccionario existente. El transporte visual no altera el tono de la grabación.

## Probar como integrante
- Practicar desde el canto; inicia reproducción. Si la guía del coro está guardada, el acorde actual y siguiente y la frase destacada cambian por sus marcas. La etiqueta indica si conserva tiempos estimados.
- Verifica que no aparezcan Agregar audio, Editar guía ni opciones de administración y que no tenga acceso a otro coro sin permiso.
- Las acciones Restaurar original y Eliminar canto se mantienen dentro de Editar, para simplificar el índice y el visor. No se crean dos editores de grabación.

## Validación
Pruebas de lógica con audio de tríadas sintéticas, silencio, progreso simulado, compatibilidad de guías, permisos, conflictos, subida de audio simulada y navegación satisfactorias. La prueba antigua de Tesorería 3.9.1.1 conserva el fallo previo del entorno de prueba; la vigente 3.9.1.3 pasa. Falta validación con grabación real, navegador móvil y despliegue de producción. El reconocimiento de acordes reales puede errar por voces, ruido, inversión, mezcla o armonías complejas.
