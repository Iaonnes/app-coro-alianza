# Riesgos y plan de mantenimiento

## 1. Riesgos técnicos observados

### A. Núcleo JavaScript concentrado

`js/app.js` contiene aprox. 27,819 líneas. Ahí conviven sesión, datos, eventos, esquemas, Cantoral, administración, actualizaciones, push y otras responsabilidades.

**Riesgo:** una modificación aparentemente pequeña puede afectar funciones ubicadas lejos de la pantalla que se está ajustando.

**Tratamiento:** inventariar funciones y dependencias; hacer cambios acotados; no dividir el archivo hasta contar con pruebas de regresión y un mapa de llamadas.

### B. Cascada CSS compleja

Se encontraron diez hojas CSS y un volumen alto de `!important` y reglas responsivas. Las hojas se cargan en un orden específico.

**Riesgo:** un estilo puede parecer local y sobrescribir otra pantalla, modal o estado responsivo.

**Tratamiento:** añadir estilos nuevos con alcance de componente; evitar selectores globales; comprobar móvil/tablet/escritorio y revisar el orden de carga.

### C. Backend no incluido

El ZIP solo contiene el frontend y la URL del Web App. No permite confirmar la lógica actual del servidor.

**Riesgo:** cambiar payloads, permisos o datos sin conocer el comportamiento real del `.gs` puede interrumpir operaciones o dañar datos.

**Tratamiento:** conseguir el `.gs` exacto de producción y su diccionario de hojas antes de cualquier ajuste de contrato o almacenamiento.

### D. Caché PWA

El Service Worker tiene caché versionada y lista de precarga propia.

**Riesgo:** publicar un JS/CSS con versión incorrecta o sin actualizar el nombre de caché puede provocar que algunos usuarios mantengan recursos mezclados.

**Tratamiento:** usar una lista de publicación que revise `version.json`, `boot.js`, `actualizar.html`, query strings, Service Worker y recursos precargados.

### E. Dependencias externas

La app depende de servicios de Google, Firebase y bibliotecas remotas/dinámicas.

**Riesgo:** cambios de proveedor, políticas del navegador, permisos o bloqueos de red pueden afectar login, PDF o push aunque el frontend no cambie.

**Tratamiento:** documentar dependencias y versiones; ejecutar una prueba específica de cada integración cuando se modifique.

## 2. Orden recomendado de mantenimiento

1. Completar respaldo e inventario de fuente vigente, incluido `.gs` y hojas.
2. Documentar funciones principales de `app.js` por módulo, sin refactorizar aún.
3. Construir un conjunto de pruebas de regresión manuales para flujos críticos.
4. Establecer tokens/componentes visuales comunes y documentar el CSS actual.
5. Mejorar pantallas una por una, comenzando por Inicio, con cambios visuales aislados.
6. Revisar Esquemas/visor, Calendario, Biblioteca, Administración, Tesorería y Afinador por separado.
7. Optimizar estructura JavaScript/CSS solo con evidencia de dependencias y pruebas.

## 3. Reglas de cambios seguros

- Una tarea debe tener un objetivo verificable y un conjunto pequeño de archivos permitidos.
- Separar cambios visuales de cambios funcionales y de cambios de datos/backend.
- Conservar una copia íntegra de la versión base y no sobrescribirla.
- Antes de editar, registrar comportamiento actual y puntos de entrada.
- No tocar PDFs, JSON del Cantoral, hojas ni backend para una solicitud visual.
- No borrar código duplicado hasta confirmar cuál versión se ejecuta y qué componentes la requieren.
- Cada cambio debe tener una prueba mínima y un procedimiento de reversión.
- No publicar cambios con errores de sintaxis, referencias rotas o discrepancias de versión/caché.

## 4. Paquete requerido para completar la documentación

- Código `.gs` completo y actual del proyecto publicado.
- Exportación de estructura de Google Sheets: nombres de hojas, encabezados y claves, ocultando información personal.
- Inventario de carpetas/archivos de Drive usados por cada módulo.
- Identificación de perfiles/roles y permisos esperados.
- URL/domino de producción y procedimiento actual de publicación, sin contraseñas ni secretos.

## 5. Primera pantalla que se recomienda mejorar

Después de cerrar la línea base, se recomienda empezar por Inicio. Es una modificación de presentación y jerarquía visual; no requiere modificar el Cantoral ni la estructura de datos. La lógica de carga debe conservarse y probarse con sesión y sin sesión.


## 7. Hallazgos nuevos del backend

El `.gs` actual ya está incorporado como `backend/Code.gs`. Sus riesgos principales —clave de coro guardada directamente, sesiones firmadas sin revocación central visible, discrepancia de versiones y creación automática de hojas/columnas por Tesorería— están descritos en `11_REVISION_SEGURIDAD_Y_RIESGOS_BACKEND.md`. No corregirlos durante cambios visuales; tratarlos como proyectos técnicos separados, primero en entorno de pruebas.

## 8. Funciones operativas de alto cuidado

No ejecutar en producción durante mantenimiento documental o visual: `completarIdsFaltantes`, `inicializarContadores`, `configurarTriggerRecordatoriosAppCorus`, `eliminarTriggerRecordatoriosAppCorus`, pruebas de envío push ni carga de datos demo de Tesorería. Sus efectos y precauciones están descritos en `backend/README.md`.
