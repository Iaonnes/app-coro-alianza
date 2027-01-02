## V3.9.8.0 — Calendario de México y planificación por coro (2027-01-02)

- El calendario conserva Semana como vista inicial e incorpora las celebraciones en Semana y Mes. Se puede consultar el año y elegir un día para precargar una actividad.
- La planificación se activa por coro. Incluye borradores, esquemas base, copia de repertorio, niveles, frecuencia, avisos en Inicio, ensayos y publicación explícita.
- El superadministrador puede registrar cambios de calendario con fuente e historial. Los planes afectados se marcan para revisión.
- Se verifica la compatibilidad del servidor antes de habilitar las nuevas operaciones. [Implementación y pruebas](docs/Planificacion-3980.md).

## V3.9.7.9 — Estabilidad del afinador (2026-12-31)

- Amortiguación adaptativa de la aguja sin posiciones fijas.
- Suavizado adicional cerca de la afinación. Prueba con instrumentos pendiente.

# Historial de cambios de AppCorus

Este archivo reúne las notas de actualización. Las instrucciones generales vigentes están en [README.md](README.md). Las instrucciones de versiones antiguas son históricas, no pasos que deban repetirse en la versión actual.

## V3.9.7.8 — Aprendizaje, Entrenamiento y Herramientas (2026-12-31)

- Guías para 29 actividades, reproducción lenta y corrección de la primera diferencia en los dictados.
- Práctica de tres retos vinculada a cada actividad. La consulta rápida permite volver al ejercicio y conservar las respuestas durante la sesión.
- Herramientas con pulsos, escucha guiada y práctica sin puntos para acordes, escalas y progresiones en la tonalidad seleccionada. Se añaden la escala menor armónica y la progresión de regreso al inicio.
- Leyenda de los diagramas y acceso al afinador con el instrumento elegido. El micrófono se activa por petición del usuario.
- Se renueva la caché. No requiere cambios en Google Apps Script ni en Google Sheets.

## V3.9.7.7 — Contraste de selección y afinación estable (2026-12-31)

- Calendario semanal con día, número y mes blancos sobre la fecha elegida. El filtro mensual distingue los días sin coincidencias mediante el fondo y conserva la legibilidad de la selección.
- Selección de texto con fondo dorado y letras oscuras. Mayor contraste en pestañas, opciones de cantos, filtros, ejercicios de Biblioteca y controles de lectura.
- El afinador suaviza variaciones pequeñas y confirma el verde tras al menos 200 ms de estabilidad. Mantiene visibles las desviaciones medidas y responde a los cambios de cuerda. Se puede fijar un par de mandolina o una cuerda de guitarra.
- Se actualiza la caché de la PWA. No requiere cambios en Google Apps Script ni Google Sheets.

## V3.9.7.6 — Actualización de estilos (2026-12-31)

- El botón de Administración muestra un solo engrane. Se renueva la caché de los estilos y se comprueba el icono en las vistas de prueba.
- Incluye el afinador y el desplazamiento de letras de la versión anterior.

## V3.9.7.5 — Afinador y lectura de cantos (2026-12-31)

- El afinador muestra la nota, la desviación y la dirección del ajuste en un arco. Conserva la detección de sonido y distingue la última lectura de la señal en vivo.
- Los cuatro modos están a un toque. El cromático sigue siendo el predeterminado. En guitarra se puede fijar una cuerda.
- El visor de Esquemas ofrece desplazamiento de 0.2× a 3× para letras largas. Se pausa al tocar la hoja, cambiar de canto o salir. La velocidad se recuerda en el dispositivo y es independiente del audio.
- Actualización del frontend sin cambios en Apps Script ni en la base de datos.

## V3.9.7.4 — Diseño unificado de AppCorus (2026-12-31)

- Acceso, Inicio, Calendario, Esquemas, Afinador, Biblioteca, Cantoral, Studio, Administración y Tesorería comparten los estilos de Teoría y Entrenamiento. Se conservan los indicadores litúrgicos y los de afinación.
- Inicio reutiliza las ilustraciones de la Biblioteca. Los accesos permiten retomar la última actividad, consultar el esquema y abrir Entrenamiento.
- Mejoras de lectura en móvil, foco de teclado, botones, pasos de captura y contraste. Instalación y actualización usan la misma identidad.
- Actualización del frontend y de la caché de la PWA. No requiere publicar Google Apps Script ni migrar datos.

## V3.9.6.2 — Aprende, practica y comprueba (2026-12-30)

- 29 actividades explican primero los conceptos necesarios y cómo practicar; 145 preguntas (cinco por actividad) con retroalimentación y resultado repetible.
- Figuras y silencios: duración, símbolos, equivalencias y ejemplos sonoros con pulso, representación visual de los sonidos y silencios, y conteo durante la reproducción.
- Mejoras CSS acotadas a la biblioteca de aprendizaje: contraste, tamaños, distribución de tarjetas y evaluación adaptable a móvil.
- Se conserva el avance local y la navegación por temas; no se requiere aprobar exámenes para recorrer la biblioteca. Sin cambios de backend ni datos.

## V3.9.6.1 — Aprendizaje musical (2026-12-30)

- Biblioteca musical organizada por temas en un orden pedagógico, con exploración libre, ejemplos sonoros, ejercicios repetibles y teoría de consulta.
- La versión se mantiene en V3.9.6.1 durante la limpieza documental del repositorio.

### Mantenimiento del repositorio (2026-12-30)

- Eliminación de 61 archivos redundantes en el mantenimiento previo, conservando los recursos activos.
- Consolidación de los nueve archivos LEEME de actualización en este historial; se reescribe el README como documento principal.
- Sin cambios funcionales, de backend ni de datos. No es necesario reinstalar AppCorus.
- Las notas originales y el README anterior permanecen accesibles en el [historial anterior a la consolidación](https://github.com/Iaonnes/app-coro-alianza/tree/cd569d73124d3f9e2d66db0ddfdb9a74b200f2c0).

## V3.9.4.7 — Varios cantos adicionales

- Permite guardar varios cantos adicionales con un único momento canónico «Canto adicional», cada uno con su ID de detalle, orden, nota y vínculo al Cantoral.
- Completa las filas adicionales después del guardado legado bajo bloqueo y verifica el resultado en la hoja antes de confirmar; informa si la comprobación falla. Conserva el límite de 50 adicionales por esquema y no altera otros esquemas.
- Esta versión requirió actualizar y desplegar el backend completo en la implementación existente de Apps Script, conservando la URL y los scripts legados. No requiere repetir la migración del catálogo si ya está activo.
- Pruebas locales históricas: alta, edición, reordenamiento, repetición, eliminación, permisos y lectura posterior; el backend de producción debía validarse tras desplegar. No recupera cantos nunca registrados.

## V3.9.4.6 — Corrección del momento Canto adicional

- Un único valor «Canto adicional» en el catálogo MOMENTO_MISA permite representar el repertorio extra; la numeración es solo visual.
- Migración histórica: `backend/Habilitar_Canto_Adicional.gs`, función `habilitarCantoAdicionalAppCorus`, registra o reactiva el momento sin duplicarlo. Solo se requiere si falta el valor activo en el catálogo.
- Conserva los enlaces y comprueba el guardado; la versión siguiente corrige la persistencia de múltiples filas de este momento.

## V3.9.4.5 — Captura, repertorio y lectura en misa

- Precarga la fecha elegida en Calendario al crear actividades. Selector de cantos con tiempo y momento, consulta del Cantoral completo y sugerencias ordenadas.
- Categoría Villancicos y sección de cantos adicionales después de Salida, con reordenamiento; repertorio libre para eventos independientes.
- Lector de esquemas con texto más grande, contraste, controles A−/A+, resaltado manual de frases y vista de solo letra o acordes, sin editar el texto almacenado.
- Actualización de frontend; la compatibilidad del guardado de adicionales requirió las correcciones de 3.9.4.6 y 3.9.4.7.

## V3.9.4.4 — Studio: acordes libres y modulaciones
- Nuevas opciones de edición bajo demanda: + Otro acorde permite construir notas cromáticas con extensiones, inversiones o escritura libre; añadir a la paleta no crea una marca. Conserva la captura rápida de un toque.
- Cambiar tono permite elegir la nueva tonalidad mayor o menor, desplazarse +½ o +1 tono y marcar el instante del cambio. Se pueden ajustar, quitar o deshacer cambios; las sugerencias y la tonalidad actual siguen las marcas al reproducir o retroceder.
- Tres pistas independientes por medio (letra, acordes y cambios de tonalidad). La reproducción conserva el audio original; las marcas de modulación no transpongan acordes ni alteran la grabación.
- Guías v4 en el mismo campo studio_appcorus, preservando lectura de v2/v3 y evitando que un cliente anterior sobrescriba cambios de tonalidad. Permisos, revisión y caducidad por sustitución de fuente conservados.
- Pruebas simuladas de Studio, backend, multimedia, navegación y Tesorería vigente correctas. El test histórico de Tesorería 3.9.1.1 ya fallaba en la versión anterior por faltarle una función de contexto de 3.9.1.3; no se modificó ese módulo. Pendiente prueba visual y musical en dispositivo real.

## V3.9.4.3 — Studio: captura rápida y seguimiento verificable
- Paleta de acordes con un toque, basada en la tonalidad, acordes escritos y marcas existentes; conserva orden durante la captura. Entrada manual para otros acordes.
- Pausa opcional después de marcar y botón Continuar. Retroceso de 2 segundos y ajuste inmediato de la última marca ±0.2 s; no sobrescribe otra marca confirmada.
- Letra con marcas confirmadas exclusivamente. Las marcas antiguas mixtas se conservan como candidatas de letra estimadas y no se usan para destacar una frase; los acordes mantienen sus tiempos. Los datos de pistas previamente separados se respetan.
- Preparar letra desde el inicio permite rehacer solo esa pista y deshacer antes de guardar. Sin resaltado durante la introducción antes de la primera marca confirmada.
- Estado de letra sin sincronizar/parcial/marcada, independiente de acordes; mejora de contraste del acorde actual.
- Recursos Studio con nombre nuevo para evitar reutilizar el archivo 3940 en caché. Sin cambio del contrato del backend 3.9.4.2.
- Pruebas de captura, migración, sincronización independiente, pausa, continuación, ajuste, navegación, permisos y multimedia simuladas correctas. Pendiente validación visual y musical con audio real y despliegue.

## V3.9.4.2 — Studio: guía de ensayo sencilla
- Edición guiada por Acordes o Letra; se muestra el elemento anterior, actual y siguiente. Captura en el tiempo del reproductor y avance secuencial.
- Pistas independientes por audio y video, con seguimiento, corrección individual (tiempo, acorde o frase), deshacer por pista, añadir acordes manuales y velocidad de ensayo 50/75/100 % según el reproductor.
- Vista previa del borrador antes de guardar. Los integrantes conservan la misma vista de práctica sin herramientas de edición.
- La propuesta experimental del audio solo modifica los acordes; no cambia las marcas de letra. Las estimaciones se identifican por pista y no se presentan como sincronización real.
- Migración de las guías anteriores al abrir y guardar. Mismo campo studio_appcorus, revisión optimista, acceso y validación del backend; versiones antiguas no pueden sobrescribir una guía ya migrada.
- Pruebas automatizadas de lógica de captura, edición, reproducción simulada, permisos, compatibilidad, multimedia, navegación y Tesorería vigente correctas. Pendiente prueba visual y de audio real en navegador/móvil (Chromium no disponible en el entorno).

## V3.9.4.1 — Studio: acordes y acceso rápido
- Tarjetas y visor del Cantoral: accesos Practicar y Agregar/Editar audio (solo perfiles autorizados); eliminación/restauración permanecen en Editar. Un único cargador compartido, independiente del formulario de la letra.
- Studio: tiempo de reproducción visible, frase destacada y desplazamiento automático, acorde actual y siguiente. Tocar frase o acorde marcado permite ir a su tiempo. Guía inicial proporcional a la duración, identificada como estimada.
- Acordes de la letra y marcas individuales; captura de acordes manuales si no están escritos, transposición visual y posiciones opcionales de guitarra/mandolina reutilizando el diccionario musical.
- Propuesta experimental de acordes mayores/menores sobre grabaciones propias de hasta cinco minutos mediante análisis local, sin extraer audio de YouTube. La alineación con la letra es estimada; permite revisión antes de guardar y señala las marcas estimadas aun guardadas.
- Conserva las guías anteriores por frase y los permisos de acceso. Backend amplía el mismo JSON de Studio sin nuevas columnas o autorizaciones.
- Verificado: clasificación de tríadas sintéticas, silencio, progresión, seguimiento simulado y persistencia de marcas, multimedia móvil simulada, permisos, navegación y Tesorería vigente. Pendiente validación visual y musical con grabaciones reales y navegador de producción.

## V3.9.4.0 — AppCorus Studio
- Cantoral: un solo acceso «Practicar» dentro del canto; reemplaza los accesos separados de audio/video. Se conserva consulta, búsqueda, filtros, edición, imprimir y compartir.
- Una vista de ensayo con letra en texto, acordes reconocidos, transposición visual, grabación propia o video de YouTube, según lo disponible.
- Guía de reproducción con marcas por frase y medio: los integrantes pueden consultar y seguir las marcas; solo los perfiles que ya pueden editar la ficha pueden prepararlas.
- Guarda tonalidad y marcas en `studio_appcorus`, columna creada automáticamente al primer guardado. Valida acceso al coro y edición en servidor. Las marcas no se reutilizan si cambia la grabación o la letra.
- No detecta acordes a partir del audio ni transcribe automáticamente. Cambiar tono modifica la representación, no el audio. Los históricos necesitan letra guardada en texto para sincronizar.
- Caché y versión actualizadas. No modifica Tesorería, usuarios, biblioteca ni permisos de Drive.
- Pruebas automatizadas aisladas: transposición, letra, marcas, permisos, conflictos, navegación, carga de audio y contrato vigente de Tesorería. Se mantiene el fallo preexistente de la prueba antigua de Tesorería 3.9.1.1 (harness incompleto); prueba 3.9.1.3 correcta. Falta validar en navegador/móvil publicado y YouTube real.

## V3.9.3.1 — Corrección incremental de multimedia
- Lectura del archivo al seleccionarlo; lectura directa con respaldo FileReader y estado de preparación. Reintento sin releer ante un error de subida.
- Función manual autorizarAudioAppCorus para conceder el permiso de Drive y preparar la carpeta privada. Mensaje claro cuando el almacenamiento carece de autorización.
- Espacio adicional al final del editor móvil.
- No se ajustan permisos de usuarios ni lógica de Tesorería. Pruebas simuladas satisfactorias; autorización/despliegue y prueba en teléfono reales pendientes.

## V3.9.3.0 — Multimedia del Cantoral y correcciones visuales
- Biblioteca: encabezado de sección independiente, sin el fondo rojo global ni texto oscuro sobre rojo.
- Encabezado general: control «Buscar versión» compacto y adaptable, con etiqueta accesible.
- Cantoral: grabación propia adjunta a una ficha guardada, reproducción dentro del visor, video de YouTube integrado con alternativa de abrir en YouTube.
- Audio privado en Drive, asociación en columna `audio_appcorus` (creación automática), validación de tamaño/formato, alcance de coro y permisos de edición en servidor.
- Audio se carga únicamente al solicitarlo, sin guardarlo en caché; se libera al cerrar/salir/cambiar de coro. Reemplazar o quitar permite retirar el archivo anterior.
- Límite inicial: 8 MiB (MP3, M4A, WAV, OGG o WebM). No incluye grabación con micrófono dentro de AppCorus, transcripción, acordes automáticos ni sincronización de la letra.
- Actualizar frontend y Apps Script; contrato de Tesorería 3.9.1.3 intacto. Pruebas simuladas correctas. Validación real de Drive, YouTube, dispositivos y servicios pendiente.

## V3.9.2.0 — Administración y Biblioteca Musical simplificadas
- Administración: accesos directos compactos, sin repetir encabezados, con los botones originales y los permisos existentes.
- Biblioteca: portada con Cantoral, Formación musical y Herramientas musicales; se muestra una herramienta a la vez y se conserva la navegación de enlaces directos.
- Entrenamiento: rutinas y ejercicios individuales separados; se cancelan muestras de audio al salir. Cantoral conserva búsqueda, filtros, visor y edición.
- La versión del contrato de Tesorería queda independiente de la versión visual; el backend V3.9.1.3 no cambia.
- Renovación de versión y caché de la PWA. No se añaden grabaciones ni detección automática en este paquete.
- Pruebas locales de lógica y estructura; validación visual y sesión publicada pendientes.

## V3.9.1.3 — Reactivación autorizada y nombramiento de tesoreros
- Superadministración y Coordinación General reactivan y reasignan cuentas locales inactivas con confirmación. Solo Superadministración administra perfiles globales.
- Coordinación de coro nombra titular/suplente de su propio coro en Encargados, sin reactivar ni trasladar cuentas.
- Se conserva el ID; se retira el encargo anterior al trasladar y se registran los cambios. No se trasladan movimientos financieros.
- Las sesiones Google se contrastan con el registro vigente; reactivación/reasignación desde la aplicación revoca tokens anteriores mediante Script Properties.
- No se añaden hojas o columnas respecto a 3.9.1.2. Se versiona caché, frontend y backend.
- Pruebas aisladas de permisos, sesión, pagos y formulario móvil con API simulada correctas. Validación real pendiente.

## V3.9.1.2 — Diagnóstico de alta de tesorero
- Mantiene la adscripción exclusiva por coro y los perfiles existentes.
- Distingue cuenta inactiva, otro coro, perfil incompatible y cargo ocupado.
- Muestra errores dentro del formulario de alta, sin cerrar ni perder datos.
- Aclara el mensaje de acceso Google. No añade columnas ni migra usuarios.

## V3.9.1.1 — Corrección de alta y navegación de Tesorería
- Alta explícita de Tesorero desde Usuarios y permisos del Superadministrador, con cargo titular/suplente y cuenta Google por coro.
- El backend conserva el cargo ocupado, impide conversiones implícitas y deja los reemplazos explícitos a Encargados. Conserva el saldo y la configuración financiera.
- Unifica los manejadores de acceso a Encargados, sin pintar el tablero intermedio; guardar conserva la vista y Volver regresa al origen.
- Ajusta el espacio inferior del formulario móvil. Renueva recursos y versión de backend; sin columnas nuevas respecto a 3.9.1.0.
- Pruebas locales de autorización, pagos, alta de responsables y formulario móvil con API simulada. Despliegue real pendiente.

## 3.8.8.0 — paquete integral
- Búsqueda por palabras, alternativas del mismo momento, impresión sin colapsar columnas y pulido de Biblioteca.

## V3.8.7.9 — Corrección Cantoral

- Editar permanece visible para usuarios autorizados.
- Superadmin autenticado puede gestionar cantos del índice sin depender del metadato origen.
- Se mantienen los controles de coordinadores y del servidor.
- Prueba de sesión real pendiente.

## V3.8.7.6 — Pulido visual de Calendario
- Nueva capa `css/calendario-polish-3876.css` limitada a `#ensayos`.
- Mejoras de tarjetas, contraste, foco accesible y adaptación móvil.
- Actualización de referencias versionadas y precaché PWA.
- Sin cambios en backend, datos, eventos ni permisos.
- Requiere validación en sesión real.

## V3.8.7.3 · Rediseño de Biblioteca musical

**Tipo:** versión visual de frontend (Biblioteca).

### Cambios
- Se añade `css/biblioteca-experience-3873.css` como capa visual aislada bajo `#cantos`.
- Biblioteca recibe una bienvenida editorial y dos accesos tipo tarjeta: Cantoral y Formación musical.
- El Cantoral presenta el buscador como acción principal y los filtros como una forma de explorar por ocasión.
- Se mejora la jerarquía de los resultados y los espacios de aprendizaje: acordes, escalas, círculos armónicos, teoría y entrenamiento.
- Se conservan los IDs y manejadores usados por la lógica existente.
- Se actualiza la revisión de recursos y el precaché PWA a `3.8.7.3`.

### Sin cambios funcionales
- Sin cambios en `js/app.js`, `js/experience-3860.js`, backend `.gs`, Google Sheets, Cantoral, PDF, Drive, permisos ni contratos API.
- No se modifican búsqueda, filtros, visor, diagramas, rutinas ni ejercicios.

### Verificación
- Sintaxis JS y CSS, referencias locales y render responsive estático: verificadas.
- ZIP final: integridad verificada al empaquetar.
- La interacción real de búsqueda/filtros/visor debe confirmarse en la app publicada.
- La interacción real de los controles se debe validar en la aplicación publicada.

---

# Historial de cambios — AppCorus

## V3.8.7.2 · Corrección responsiva del lector de Esquemas

**Tipo:** versión funcional de frontend (presentación de Esquemas).

### Cambios
- Se añade `css/esquemas-reader-3872.css` como última capa CSS, aislada bajo `#cardEsquema`.
- Se elimina el recorte visual de «Ver letra» y «Abrir archivo»: se muestra la etiqueta completa en vez del texto escondido detrás de una flecha.
- Se neutraliza el `min-width` heredado de `.momento`, que podía forzar una columna mayor que el espacio disponible.
- El título del canto puede envolver líneas sin desplazar el botón de acción.
- Las filas pendientes conservan una distribución de dos columnas.
- Se actualizan `index.html`, `boot.js`, `actualizar.html`, `version.json` y la caché PWA a `3.8.7.2`.

### Sin cambios funcionales
- No se modifica `js/app.js`, `js/experience-3860.js`, la lógica de selección, la navegación de esquemas, los eventos de los botones ni el visor rápido.
- No se modifican backend, Google Sheets, Drive, Cantoral, archivos PDF, permisos ni datos.

### Verificación
- Sintaxis JS/CSS y referencias locales: verificadas.
- Vista previa estática de las filas en 320, 360, 375, 390, 430, 753 y 1024 px: verificada.
- Prueba autenticada del visor y backend en producción: pendiente de validar desde la instalación real.

---

## V3.8.7.1 · Primera mejora visual controlada de Inicio

**Tipo:** versión funcional de frontend (solo presentación).

### Cambios
- Se añade `css/design-system-3871.css` como hoja aislada y reversible.
- Se establecen tokens semánticos para identidad roja, blanco aperlado, marfil, oro, texto, bordes, radios y sombras.
- Se rediseñan exclusivamente los componentes visibles de `#inicio`: encabezado, próximo evento, Hoy en el coro, Para ti y estado vacío.
- Se mejora el ajuste de títulos largos, acciones, tamaños táctiles y distribución móvil.
- Se actualizan `version.json`, `boot.js`, `actualizar.html`, `firebase-messaging-sw.js` y la caché PWA.

### Sin cambios funcionales
- Sin cambios en lógica de `js/app.js` ni `js/experience-3860.js` (salvo el número de versión de respaldo en `app.js`).
- Sin cambios en backend `.gs`, datos, estructura de Sheets, Cantoral, Drive, permisos o contratos API.
- Se mantienen los selectores y atributos de interacción existentes.

### Verificación
- Sintaxis JavaScript: verificada.
- Referencias locales del frontend: verificadas.
- Integridad del ZIP: verificada.
- Vista previa estática responsive: revisada en anchos 360, 375, 390, 430, 753, 1024 y 1440 px.
- Prueba real autenticada contra el backend publicado: no realizada en este entorno.

---

# Cambios de documentación — Sistema visual común (base V3.8.7.0)

- Se incorporó la especificación del sistema visual común y la paleta institucional.
- Se documentaron la cascada CSS, hojas cargadas y hojas históricas no enlazadas.
- Se definió el alcance y las pruebas de regresión para el rediseño visual de Inicio.
- No se modificaron HTML, CSS activo, JavaScript funcional, backend ni datos.
- Esta entrega es documentación de preparación; no cambia la versión funcional 3.8.7.0.

---

# Historial de cambios de AppCorus

## Primer paso completado — mapa de datos y relaciones

**Tipo:** documentación/auditoría estática. La versión funcional permanece en V3.8.7.0.

### Añadido y actualizado
- Diccionario completo de encabezados observados en `AppCorus_DB.xlsx`.
- Mapa lógico de relaciones entre coros, eventos, esquemas, integrantes y Tesorería.
- Auditoría de coincidencia de encabezados, duplicados y referencias huérfanas sobre la copia XLSX.
- Diferenciación explícita de las hojas `Tesoreria_*` (coinciden con el backend) y `Tes_*` (vacías y no referenciadas por el `.gs` recibido).
- Registro del posible registro antiguo de Push que no tiene `id_coro`.
- Advertencia sobre inicialización de Tesorería, que puede modificar estructura y fechas de baja.

### Sin cambios
- No se modificó `backend/Code.gs` ni ningún archivo funcional de frontend.
- No se modificó la exportación XLSX original ni se incluyó en el paquete final.
- No se modificó Google Sheets ni se llamó a la implementación publicada.

### Pendiente
- Confirmar la estructura contra una exportación actual de producción.
- Confirmar los consumidores de las hojas auxiliares/legadas sin uso identificado en el `.gs` recibido.

---

## V3.8.7.0 — Línea base documentada

**Tipo:** documentación e inventario estático.  
**Versión funcional:** permanece en V3.8.7.0.

### Añadido
- Guía de documentación técnica.
- Arquitectura actual del frontend y sus integraciones conocidas.
- Mapa de carpetas y archivos.
- Mapa de módulos y flujos principales.
- Inventario de acciones que solicita el frontend al backend.
- Línea base de verificaciones estáticas y limitaciones.
- Riesgos y plan de mantenimiento seguro.

### Sin cambios
- No se modificó lógica JavaScript.
- No se modificaron hojas CSS ni estructura HTML.
- No se modificaron archivos del Cantoral, audio, imágenes o manifest.
- No se modificó el Service Worker ni la configuración de Firebase.
- No se modificó ni se volvió a desplegar el backend.

### Pendiente
- Código fuente `.gs` recibido e incorporado en el paquete documental; la implementación remota aún debe confirmarse.
- Contrastar el diccionario de Google Sheets y las relaciones con la copia XLSX de referencia (completado en esta etapa documental; falta verificación contra producción).
- Validar los contratos de API contra el backend.
- Ejecutar pruebas funcionales con cuentas de los diferentes perfiles.


## Documentación integral del backend — frontend V3.8.7.0

**Tipo:** incorporación documental; no cambia la versión funcional.

### Añadido
- Copia exacta del backend `.gs` proporcionado como actual.
- Mapa del backend y sus dependencias de Google.
- Contratos GET/POST y acciones de Tesorería.
- Diccionario de hojas y encabezados observados.
- Catálogo de 231 funciones con ubicación por línea.
- Revisión estática de seguridad, riesgos y operaciones que requieren respaldo.

### Verificaciones
- Sintaxis JavaScript aceptada por `node --check` sobre copia temporal `.js`.
- 39 acciones literales encontradas en el frontend y con ruta en el backend recibido.

### Sin cambios
- No se alteraron funciones de frontend ni `.gs`.
- No se modificaron hojas de Google, datos de Drive, Cantoral o PDFs.
- No se publicó el backend ni se llamó a la implementación remota.

### Pendiente
- Confirmar versión del backend desplegado mediante diagnóstico.
- Confirmar los encabezados documentados contra una exportación actual de producción, sin secretos.
- Ejecutar pruebas funcionales controladas por perfil en copia de datos.


## [3.8.7.4] - 2026-12-15
### Corregido
- El aviso de actualización ya no se muestra como panel fijo superpuesto; el botón del encabezado ofrece la actualización disponible.
- Se corrige la causa CSS heredada que posicionaba el aviso con `position: fixed`.
### Mejorado
- Refinamiento del diseño de Biblioteca musical: portada editorial más ligera, selector de áreas más claro, Cantoral más organizado y Formación musical mejor jerarquizada.
- Se actualizan carga y precaché PWA, versión visible y herramienta `actualizar.html`.
### Conservado
- Lógica del Cantoral y Formación musical, filtros, búsqueda, IDs, archivos PDF, datos y backend sin cambios.

## V3.8.7.5 — Navegación roja institucional
- Nueva capa CSS para fijar iconos y textos de navegación en rojo, sin depender del tiempo litúrgico.
- Fondo activo aperlado y reserva de espacio inferior.
- Sin cambios de lógica ni backend.

## V3.8.7.6 - correccion de permisos de calendario
- Validar perfil administrativo de la sesion vigente antes de mostrar o ejecutar acciones administrativas del calendario.
- Renovar identificador interno de cache sin cambiar version visible.
- Backend sin cambios.


## V3.8.7.7
Capa `css/polish-3877.css`: cabecera en flujo normal, navegación roja, calendario y formulario de actividad. Sin cambios de permisos ni backend.

## 3.8.7.8
Editor musical ampliado, vista previa y acciones compactas del visor. Ver docs/24_EDITOR_CANTORAL_3878.md.


## V3.8.8.0
Homologación del texto musical. Ver `docs/25_HOMOLOGACION_CANTORAL_3880.md`.


## V3.8.9.0
Filtros de integrantes, corrección de filtros de usuarios, confirmación de baja y mejoras visuales. Véase docs/INTEGRANTES_3890.md. Backend sin cambios.

## V3.9.0.0 — Administración general

Panel adaptable por categorías, tarjetas compactas, contexto del coro e identidad visual adaptable. CSS aislado en `css/admin-3900.css`. Se conservan botones, eventos, permisos y backend. Validación de sesión y visualización real pendiente.

## V3.9.1.0 — Tesorería integral (2026-12-18)
- Asignación de titular y suplente por cuenta Google y coro, revalidación de permisos financieros por solicitud.
- Cobro grupal, claves estables de reintento, bloqueo de escrituras, control de cancelaciones y comprobante interno de cuota.
- Resumen por periodo, exportación CSV, impresión/PDF por navegador, metas de ahorro informativas.
- Reutilización de datos existentes; nuevas columnas aditivas y hoja Tesoreria_Metas. Requiere publicar backend y frontend; validación real pendiente.
- Se protege el calendario/exenciones permanentes después de registrar movimientos; no se habilita consulta personal mediante clave colectiva.
