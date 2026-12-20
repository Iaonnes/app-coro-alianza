# Multimedia V3.9.3.0

## Uso
- En Administración > Cantoral, agrega o edita la ficha. La letra, los acordes y la clasificación se guardan como siempre. El video YouTube continúa siendo opcional.
- Para un canto nuevo o una ficha histórica sin personalización, guarda primero. Selecciona **Gestionar audio** después de guardar.
- Para uno existente y editable, en Multimedia > Audio propio, elige una grabación de tu dispositivo y pulsa **Subir audio**. No es necesario grabar desde AppCorus. MP3/M4A recomendados por tamaño y compatibilidad. Límite inicial 8 MiB.
- Se puede conservar video y audio a la vez. El visor ofrece «Escuchar audio» y/o «Ver video» según los recursos disponibles. El usuario inicia manualmente la reproducción mientras lee el canto; no existe sincronización automática todavía.
- No se descarga el contenido de YouTube; se usa su reproductor integrado y se mantiene el enlace externo para videos que no admiten inserción.
- La grabación es visible según el alcance de la ficha: CORO o GLOBAL. No se modifica alcance ni permisos del cantoral. Superadministrador, Coordinación General (global), Coordinación local (su propio coro) administran audio; integrantes con acceso pueden escucharlo.
- El audio se recupera completo bajo demanda; no es streaming por rangos y requiere conexión. Cerrar el reproductor o cambiar de sección/coro cancela la presentación y libera la URL temporal.
- Utilizar grabaciones propias o autorizadas. Una grabación global podrá escucharse en otros coros.

## Persistencia
La primera carga válida crea una carpeta privada de Drive cuyo ID reside en Script Properties, y una columna `audio_appcorus` en la última posición de la hoja existente. El JSON compacto contiene ID de archivo, nombre, tipo, bytes. Nunca se entrega el ID en el catálogo. La API valida la sesión, coro activo autorizado, ficha activa visible y permisos de edición. Subida y reemplazo usan bloqueo; se retira el archivo anterior a papelera después de actualizar la asociación. Quitar audio o eliminar/restaurar la ficha desvincula la grabación. El audio no se guarda como base64 en Sheets ni en el Service Worker. No se cambian credenciales, cuentas ni movimientos de Tesorería.

## Publicación
1. Respaldar Code.gs y base de datos. Copiar backend/Code.gs a Apps Script, guardar y editar la implementación existente con nueva versión. Autorizar acceso a Drive si se solicita. No crear otra URL ni otra base de datos.
2. Publicar los archivos de frontend conservando las rutas. Desde 3.9.2.0, los archivos de ejecución cambiados son: index.html, actualizar.html, version.json, firebase-messaging-sw.js, js/app.js, js/boot.js, css/multimedia-3930.css. No subir los JS en raíz. La documentación y pruebas nuevas son opcionales para desplegar.
3. Comprobar diagnóstico backend 3.9.3.0, frontend V3.9.3.0 y que la actualización esté publicada. Abrir actualizar.html si continúa la antigua.
4. Usar dos coros de pruebas antes de permitir cargas reales. Verificar cuenta de integrante, coordinador local, coordinador general, superadministrador; crear ficha, subir MP3 corto, escuchar, reemplazar, quitar, restringir otro coro, probar un video insertable y uno no insertable.

## Pruebas
- Sintaxis JS y Apps Script con Node.
- multimedia-3930.test.cjs: lógica de almacenamiento y permisos con Sheets/Drive simulados, reemplazo, borrado, tipo y tamaño; verificación de referencias frontend.
- navigation-3920.test.cjs: navegación de Biblioteca, conserva contrato de Tesorería.
- tesoreria-3913.test.cjs: permisos, reactivación/asignación y revocación de sesiones.
- Intento de prueba visual con Chromium local: el lanzador está instalado pero falta el ejecutable de navegador. Queda pendiente probar en PC/Android/iOS reales, autorización Drive, reproducción y despliegue; no se han escrito datos en producción.

## Próximos paquetes
3.9.4.0 — Studio: presentación de letra/acordes, tonalidad y marcas de tiempo editables; sincronización con reproductor. 3.9.5.0 — análisis musical de audio, sujeto a validación de precisión. 4.0.0.0 — consolidación, revisión integral de rendimiento y seguridad.
