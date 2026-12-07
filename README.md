# AppCorus V3.8.2.1

Paquete limpio de producción.

Estructura:
- index.html / actualizar.html / Manifest.json / version.json
- js/: app.js, boot.js, tesoreria.js, afinador.js
- css/: style.css, tesoreria.css
- assets/: logos, icono y cantoral
- backend/Codigo_AppCorus.gs

Proceso obligatorio de actualización:
1. Respaldar la versión activa antes de tocar main.
2. Verificar que el respaldo se pueda abrir/descomprimir.
3. Subir la nueva versión completa.
4. Actualizar/desplegar backend si cambió.
5. Validar versión, login, PWA/cache, estilos, rutas y módulos.
6. Solo después de validar, limpiar archivos obsoletos.
7. Si falla, restaurar el respaldo anterior.
