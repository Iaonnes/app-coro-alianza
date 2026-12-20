# AppCorus V3.9.3.1 — corrección incremental sobre 3.9.3.0

## Primero: Google Apps Script
1. Respaldar Code.gs. En el **proyecto Apps Script existente**, copiar el contenido completo de backend/Code.gs, guardar.
2. Con la cuenta propietaria que ejecuta la aplicación web, seleccionar la función **autorizarAudioAppCorus** en la lista de funciones del editor y pulsar Ejecutar. Revisar y conceder el acceso a Google Drive solicitado por el proyecto propio. Si aparece una solicitud de autorización y la ejecución se detiene, ejecutar otra vez. El registro debe mostrar «Audio AppCorus: Drive autorizado y carpeta lista.» La función reutiliza la carpeta configurada o crea una privada si todavía no existe. No compartir la carpeta públicamente.
3. Si el proyecto usa un campo oauthScopes explícito en appsscript.json y falta Drive, agregar "https://www.googleapis.com/auth/drive" al arreglo existente sin quitar los demás permisos, guardar y repetir el paso 2. Si no existe oauthScopes, no sustituir el manifiesto: Apps Script detecta los permisos automáticamente. Si la cuenta tiene restricciones administrativas de Google Workspace, pedir autorización al administrador.
4. Implementar > Administrar implementaciones > editar la implementación de aplicación web actual > nueva versión > Implementar. Conservar URL y configuración de acceso existentes. Verificar que se ejecuta con la cuenta que autorizó Drive (normalmente «Yo»).

## Segundo: GitHub
Sustituir exclusivamente los siguientes archivos en su carpeta original:
- Raíz: index.html, version.json, actualizar.html, firebase-messaging-sw.js.
- js/: app.js, boot.js.
- css/: multimedia-3930.css.
- CHANGELOG.md (documentación opcional).
No subir LEEME_ACTUALIZACION_3931.md ni backend/Code.gs como sustitutos de archivos de ejecución web. Code.gs se copia en Apps Script, como en el paso anterior.

Esperar publicación de GitHub Pages; abrir actualizar.html y confirmar V3.9.3.1.

## Tercero: prueba
Desde el cantoral, abrir una ficha guardada y seleccionar un MP3 o M4A de tamaño menor a 8 MiB. Esperar «Grabación lista. Pulsa Subir audio». Pulsar y comprobar el resultado. Ante una grabación inaccesible, guardarla primero en Archivos del teléfono (por ejemplo, En mi iPhone o Descargas), luego seleccionarla otra vez. No hay que convertir M4A sistemáticamente.
Verificar reproducción desde la cuenta autorizada y que otro coro sin acceso no pueda leerlo.

## Cambios y pruebas
- La lectura empieza al elegir el archivo, sin deshabilitar el control. Se intenta arrayBuffer y, de ser necesario, FileReader. Se conserva temporalmente en memoria para reintentar la subida sin leer otra vez.
- La falta de autorización de Drive genera un mensaje claro. autorizarAudioAppCorus es una función de editor, no una acción pública de la API.
- Se agrega margen inferior al formulario móvil para que se pueda desplazar hasta Guardar cambios.
- No hay cambios de roles, base de datos o contrato de Tesorería; límite y formatos de audio se mantienen.
- Pruebas locales simuladas: lectura anticipada, respaldo, error de proveedor, reintento tras fallo de Drive, inicialización, carga/reemplazo/eliminación, aislamiento por coro, navegación y Tesorería. La autorización real de la cuenta, lectura/reproducción en teléfono y despliegue siguen pendientes de comprobación.

Referencia oficial: https://developers.google.com/apps-script/reference/drive/drive-app#createfoldername
