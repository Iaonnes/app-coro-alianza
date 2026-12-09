AppCorus V3.8.3.0
==================

Base: V3.8.2.8 UI/UX + V3.8.2.9 Cantoral inteligente, sobre la base funcional V3.8.2.6.

Objetivo de esta versión
------------------------
Dejar una experiencia más simple y preparada para crecer sin rehacer la navegación cuando aumenten coros, cantos, miembros y eventos.

Cambios principales
-------------------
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
Esta versión incluye backend/Codigo_AppCorus_V3.8.3.0_LISTO.gs.
La lógica de persistencia múltiple corresponde a la introducida en V3.8.2.9; el backend se renombra/versiona para mantener el paquete alineado.

Actualización
-------------
1. Conserva una copia de tu versión publicada actual.
2. Publica el contenido de este ZIP en el mismo repositorio/sitio de AppCorus.
3. Sustituye el código de Apps Script por backend/Codigo_AppCorus_V3.8.3.0_LISTO.gs y crea una nueva versión de la misma implementación Web App.
4. Abre actualizar.html una vez en cada dispositivo instalado para forzar la renovación del caché PWA.
5. Prueba: alta/edición de canto con varios tiempos y momentos; esquema ligado a una celebración; alta de miembro; calendario; Tesorería; Coordinador e Integrante.

No se agregan columnas nuevas al Cantoral_App para las selecciones múltiples: se mantienen las columnas actuales y los valores se serializan de forma compatible con los registros anteriores.
