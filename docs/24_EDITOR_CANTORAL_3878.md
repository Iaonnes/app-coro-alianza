# Editor musical 3.8.7.8

- `js/cantoral-editor-3878.js`: mejora progresiva del textarea `adminCantoLetra`, conserva su ID, valor y formulario original. Vista previa mediante textContent, sin HTML ni llamadas al servidor. Observa inserciones DOM para formularios dinámicos.
- `css/cantoral-editor-3878.css`: fuente monoespaciada compartida, líneas sin ajuste automático y desplazamiento horizontal; tamaño local de edición, pantalla completa y acciones del visor agrupadas sin crear permisos nuevos.
- El guardado existente aplica trim(); la vista previa reproduce ese criterio. No cambia la representación almacenada ni los PDF históricos. La ampliación de fuente es local al editor.
- Reversión: restaurar ZIP 3.8.7.7 completo y renovar caché. No se requiere cambio de Apps Script.
- Pruebas pendientes en sesión real: alta, edición, guardado, permisos, impresión, compartir, PDF histórico, iOS/Android y escritorio. Comprobar que las líneas largas se desplazan sin romper alineación.
