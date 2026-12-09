AppCorus V3.8.2.9

Base: V3.8.2.8 UI/UX sobre la base funcional V3.8.2.6.

Cambios de esta versión:
- Un canto puede tener varios tiempos litúrgicos.
- Un canto puede tener varios momentos de la celebración.
- Patrón UI reutilizable: elementos seleccionados + botón “+ Agregar”.
- En Nuevo/Editar canto se muestran chips compactos y el botón “+ Agregar” vuelve a abrir la lista.
- En Esquemas aparece “+ Elegir canto” en cada momento.
- El evento aporta automáticamente el tiempo litúrgico al selector del esquema.
- Al abrir Entrada, Kyrie, Gloria, Comunión, etc., se sugieren primero los cantos que coinciden con tiempo + momento.
- La búsqueda escrita SIEMPRE revisa todo el Cantoral y no queda limitada por carpetas, tiempo ni momento.
- Se conserva “Ver todo el cantoral” como salida rápida.
- Compatible con cantos existentes que solo tenían un tiempo y un momento.
- Se conserva la UI/UX, Tesorería, multi-coro, eventos, esquemas, PWA y permisos de la base funcional.

Backend:
- Esta versión incluye Codigo_AppCorus_V3.8.2.9_LISTO.gs.
- No agrega columnas nuevas a Cantoral_App.
- Los valores múltiples se guardan en las columnas actuales tiempo_liturgico y momento_misa separados internamente por “ | ”.
- Debes publicar el backend V3.8.2.9 para que las selecciones múltiples persistan completas.

Publicación recomendada:
1. Conserva la implementación actual como respaldo.
2. Sustituye el código de Apps Script por backend/Codigo_AppCorus_V3.8.2.9_LISTO.gs y crea una nueva versión de la misma implementación Web App.
3. Mantén la misma URL /exec para no cambiar la configuración del frontend.
4. Publica el contenido del ZIP en GitHub/Cloudflare Pages respetando rutas y mayúsculas.
5. Abre actualizar.html una vez o usa el botón Actualizar para limpiar la versión PWA anterior.
6. Prueba: crear canto con 2 tiempos y 2 momentos, editarlo, crear un esquema y comprobar las sugerencias.
