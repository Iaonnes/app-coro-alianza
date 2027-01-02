# AppCorus

Aplicación web progresiva (PWA) para organizar coros parroquiales, preparar celebraciones y ensayos, consultar el Cantoral y aprender música.

**Versión del frontend** V3.9.8.0 (2 de enero de 2027). Consulta [version.json](version.json) para identificar la revisión vigente.

## Acceso

- [Abrir AppCorus](https://iaonnes.github.io/app-coro-alianza/)
- [Instalar la aplicación](https://iaonnes.github.io/app-coro-alianza/instalar.html)
- [Actualizar la aplicación](https://iaonnes.github.io/app-coro-alianza/actualizar.html)

## Calendario de México y planificación por coro

- En **Calendario**, abre **Año litúrgico** para consultar los domingos y las celebraciones principales. Elige una fecha para ver el tiempo, el color, el ciclo y la fuente. El calendario muestra las actividades de tu coro por separado.
- En **Esquemas → Configurar**, el coordinador decide si habilita la planificación anual del coro. También puede entrar desde **Administración → Configuración → Planificación del coro**. Los integrantes ven los esquemas que se publiquen.
- Elige una celebración. Empieza con una lista vacía o copia el repertorio de otro esquema del mismo tiempo. Para reutilizarlo con facilidad, dale un nombre en **Guardar como esquema base**. Comprueba el salmo y las partes propias del nuevo día.
- Puedes dejar la hora y el lugar pendientes en el borrador. Vincula una actividad del coro o completa los datos para crearla cuando publiques. Guarda el estado **Aprobado** y confirma **Publicar para el coro**. La activación, la aprobación y la publicación son independientes.
- El superadministrador registra disposiciones de México o del coro seleccionado con su fuente y motivo. Usa **Actualizar fechas** para consultar cambios. Los avisos piden revisar el esquema sin sustituirlo.

La planificación necesita la actualización privada de [Apps Script](backend/README.md). Si el servidor es anterior, el calendario calculado sigue disponible y los controles nuevos de gestión permanecen ocultos. Consulta [la guía de esta versión](docs/Planificacion-3980.md) antes de cambiar la implementación.

## Módulos

- Inicio, calendario, actividades, ensayos y esquemas litúrgicos. En Esquemas, abre una letra larga y pulsa **Deslizar**. Ajusta la velocidad mientras lees. Toca la hoja para pausar y **Continuar** para seguir desde donde la dejaste. La velocidad queda guardada en ese dispositivo. Cada canto empieza en pausa.
- Cantoral con letras, acordes, audio propio y video de YouTube.
- Studio: práctica con seguimiento sincronizado de letra y acordes.
- Biblioteca musical con Teoría, Entrenamiento, ejemplos de audio y herramientas musicales.
- Afinador cromático, guitarra, mandolina y bajo eléctrico. Elige el modo y activa el micrófono. En guitarra o mandolina, toca una nota para fijar la cuerda o el par. Tócala otra vez para volver al modo automático. En mandolina silencia la segunda cuerda del par mientras afinas la primera. Espera a que aparezca «Afinado». Si ves «Última lectura», vuelve a tocar para comprobar el ajuste.
- Administración de coros, integrantes, permisos y tesorería según el rol asignado.

## Aprendizaje y práctica en la Biblioteca

1. En **Aprende desde cero**, elige una actividad. Escucha el modelo y activa **Audio lento** si lo necesitas. **Explicación paso a paso** contiene los detalles.
2. En **Repite**, reproduce lo que escuchaste. Al comprobar, verás dónde corregir tu primera diferencia. **Preguntas** permite comprobar el concepto a tu ritmo.
3. **Practicar con 3 retos** conecta la actividad con Entrenamiento. Los retos guiados guardan el primer intento. En la portada de Entrenamiento puedes retomar la última actividad vista.
4. Desde **Herramientas** puedes tocar cada nombre de una escala, un acorde o una progresión y practicar en la tonalidad elegida sin sumar puntos. En el diagrama, abre **Cómo leer el diagrama** para consultar la leyenda y afinar el instrumento.
5. Usa el botón de regreso dentro de la actividad para recuperar el ejercicio mientras sigues en la misma sesión. El botón **Biblioteca** vuelve a la portada. Las consultas rápidas respetan el progreso y los requisitos de cada tema.

## Estructura del proyecto

| Ruta | Función |
| --- | --- |
| `index.html` | Aplicación principal |
| `instalar.html`, `actualizar.html` | Instalación y actualización |
| `Manifest.json`, `version.json`, `firebase-messaging-sw.js` | Configuración PWA, versión y servicio de caché |
| `js/`, `css/` | Código y estilos activos |
| `assets/` | Iconos, fuentes, audios y recursos del Cantoral |
| `backend/` | Código y documentación de Google Apps Script |
| `docs/` | Documentación técnica |
| `tests/` | Pruebas de regresión |
| `CHANGELOG.md` | Historial de versiones |

## Publicación y mantenimiento

1. Actualizar únicamente los archivos modificados, conservando sus rutas exactas.
2. Para una nueva versión funcional, sincronizar las referencias de versión y caché de la PWA.
3. Publicar los cambios en GitHub y esperar el despliegue de GitHub Pages.
4. Abrir el actualizador y comprobar la versión en escritorio y móvil.
5. Actualizar Google Apps Script solo cuando el cambio lo requiera. Mantener la URL de implementación, los demás scripts, permisos y propiedades del proyecto. La versión remota del backend debe verificarse por separado.

El diseño compartido está en `css/appcorus-ui.css`. Se carga al final de la aplicación, el instalador y el actualizador. Sus estilos se aplican en pantalla y conservan los indicadores litúrgicos y de afinación. Las ilustraciones de Inicio y Biblioteca se reutilizan desde `js/entrenamiento.js`.

Para verificar la navegación, la caché, el contraste, la afinación y el lector de cantos, ejecutar `node --test tests/navigation-3920.test.cjs tests/afinador-lector.test.cjs tests/contraste-3977.test.cjs tests/biblioteca-3978.test.cjs` desde la raíz del proyecto. Para revisar tamaños y posibles solapamientos, abrir [las pruebas de interfaz](tests/interfaz.html) desde el sitio servido por HTTP o HTTPS. Estas pruebas usan contenido de muestra.

Las instrucciones vigentes se mantienen en este README. Las novedades e instrucciones específicas de cada versión se registran en [CHANGELOG.md](CHANGELOG.md). No se crearán nuevos archivos LEEME por cada actualización.

## Documentación técnica

- [Guía de documentación](docs/00_GUIA_DE_DOCUMENTACION.md)
- [Arquitectura](docs/01_ARQUITECTURA_ACTUAL.md) · [Mapa de archivos](docs/02_MAPA_DE_ARCHIVOS.md) · [Módulos y flujos](docs/03_MODULOS_Y_FLUJOS.md)
- [Backend](docs/07_BACKEND_ACTUAL.md) · [API](docs/08_API_Y_CONTRATOS.md) · [Diccionario de datos](docs/09_DICCIONARIO_DE_DATOS.md) · [Relaciones](docs/12_MAPA_RELACIONES.md)
- [Seguridad](docs/11_REVISION_SEGURIDAD_Y_RIESGOS_BACKEND.md) · [Pruebas](docs/05_LINEA_BASE_Y_PRUEBAS.md)
- [Sistema visual](docs/14_SISTEMA_VISUAL_COMUN.md) · [Multimedia](docs/MULTIMEDIA_3930.md)
- [Instrucciones del backend](backend/README.md) · [Código de referencia](backend/Code.gs)

La documentación técnica histórica puede referir versiones anteriores. Antes de eliminar recursos, comprobar sus referencias en el HTML, JavaScript y el service worker. No incluir credenciales ni datos personales de integrantes en el repositorio.
