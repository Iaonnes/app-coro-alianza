AppCorus V3.8.3.1
==================

Base: V3.8.2.8 UI/UX + V3.8.2.9 Cantoral inteligente, sobre la base funcional V3.8.2.6.

Objetivo de esta versión
------------------------
Dejar una experiencia más simple y preparada para crecer sin rehacer la navegación cuando aumenten coros, cantos, miembros y eventos.

Cambios principales
-------------------
- Corrección V3.8.3.1: “Elegir canto” ahora modifica el control visible al editar un esquema ya guardado.
- Los cantos con varios momentos aparecen en cada momento correspondiente; ya no se toma solamente el primer momento.
- Un canto del Cantoral puede guardarse en el esquema aunque no dependa de un archivo/carpeta de Google Drive.
- Cantos con múltiples tiempos litúrgicos y múltiples momentos de celebración.
- Selector inteligente en Esquemas: prioriza tiempo litúrgico del evento + momento, sin limitar la búsqueda global.
- Patrón consistente de elementos seleccionados + botón “+ Agregar”.
- El Cantoral mantiene la búsqueda siempre visible y deja los filtros bajo demanda.
- Alta de miembros simplificada: primero se ve la lista y “+ Agregar miembro” abre el formulario.
- Datos secundarios se agrupan en “Más opciones” para evitar formularios saturados.
- Ayudas contextuales “?” en datos que afectan otros módulos.
- Mensajes de éxito tipo toast, breves y no intrusivos.
- Administración conserva visibilidad por rol y presenta las acciones disponibles de forma más clara.
- Se conserva el flujo de calendario ya existente: crear actividad desde un día, editar evento y crear/abrir esquema relacionado.
- Compatibilidad con cantos antiguos de un solo tiempo/momento.

Backend
-------
Esta versión incluye backend/Codigo_AppCorus_V3.8.3.1_LISTO.gs.
La lógica de persistencia múltiple corresponde a la introducida en V3.8.2.9; el backend se renombra/versiona para mantener el paquete alineado.

Actualización
-------------
1. Conserva una copia de tu versión publicada actual.
2. Publica el contenido de este ZIP en el mismo repositorio/sitio de AppCorus.
3. Sustituye el código de Apps Script por backend/Codigo_AppCorus_V3.8.3.1_LISTO.gs y crea una nueva versión de la misma implementación Web App.
4. Al publicar V3.8.3.1, version.json hará que los usuarios de una versión anterior reciban el aviso de nueva versión. El usuario decide cuándo pulsar “Actualizar ahora”. actualizar.html queda únicamente como recuperación manual si algún dispositivo conserva una caché anómala.
5. Prueba principal de esta corrección: abre un esquema ya guardado, pulsa “Elegir canto”, selecciona otro canto y confirma que el desplegable cambia antes de guardar. Después guarda, vuelve a abrir el esquema y verifica que conserva el canto nuevo. También valida un canto con varios momentos (por ejemplo Entrada y Salida) en ambos momentos.

No se agregan columnas nuevas al Cantoral_App para las selecciones múltiples: se mantienen las columnas actuales y los valores se serializan de forma compatible con los registros anteriores.
