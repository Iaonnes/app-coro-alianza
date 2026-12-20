# AppCorus V3.9.4.3 — Studio rápido y letra sincronizada
Paquete incremental sobre V3.9.4.2.

## Actualización
1. Respalda los archivos de GitHub.
2. Reemplaza los archivos de raíz: index.html, actualizar.html, firebase-messaging-sw.js, version.json.
3. Dentro de js, reemplaza app.js y boot.js; agrega **studio-3943.js**. Dentro de css, agrega **studio-3943.css**. No renombres estos dos archivos: el nuevo nombre evita el recurso antiguo de caché. No es necesario borrar los archivos 3940.
4. Espera la publicación de GitHub Pages, pulsa Buscar versión, cierra y abre AppCorus. Debe mostrar V3.9.4.3 y los botones de la paleta en Editar guía.
5. El backend no cambia respecto a V3.9.4.2. Si el backend quedó en 3.9.4.1 o anterior, usa backend/Code.gs del paquete V3.9.4.2 y publica una nueva implementación de la misma URL (en Apps Script, Administrar implementaciones > Editar > Nueva versión > Implementar). No se modifican columnas, grabaciones, permisos ni autorizaciones de Drive.

## Captura rápida de acordes
- Practicar > Editar guía > Acordes. Reproduce y toca directamente el acorde que escuchas: se registra su tiempo. Los botones surgen de los acordes existentes, la letra escrita y la tonalidad, no de una detección exacta.
- Si prefieres detenerte, activa Pausar al marcar. Cada toque registra y pausa, y Continuar reanuda. Si te pasaste, pulsa −0.2 s (puedes repetir). +0.2 s mueve la última marca hacia adelante; ↶ 2 s permite volver a escuchar. Las correcciones no sustituyen otras marcas confirmadas.
- Para acordes no incluidos en la paleta, utiliza + Acorde e indica su nombre. Conserva la captura guiada de acordes escritos y las marcas propuestas. Corregir marcas permite editar marcas anteriores. 
- La propuesta de audio sigue siendo experimental; no sincroniza la voz.

## Sincronizar «Alégrate María» u otro canto ya preparado
1. En Editar guía cambia a Letra.
2. Pulsa Preparar letra desde el inicio. Si existen marcas de letra, confirma el reinicio. Esto no borra los acordes ni cambia el audio.
3. Reproduce. No marques durante la introducción. Pulsa Marcar frase y avanzar justo cuando comienza a cantarse la frase seleccionada. Repite para cada frase. Para repetir un estribillo, toca su primera frase y sigue marcando.
4. Ajusta ±0.2 s si te pasaste o utiliza Corregir marcas para cambiar una marca anterior. Deshacer revierte el cambio en la pista actual.
5. Pulsa Probar guía y reproduce. Verifica que los acordes cambien por sus marcas y el resalte por las marcas de letra. Pulsa Guardar guía cuando esté lista.

La letra no se sincroniza por reconocimiento de voz. Sin marcas confirmadas no se resaltan frases al reproducir, evitando adivinar su avance. En una pista parcial solo se sigue lo confirmado; revisa las repeticiones y marca todo el canto para completarla. La introducción queda sin resaltar hasta el primer inicio marcado. Las guías mixtas antiguas mantienen los acordes; sus asociaciones inferidas de letra quedan estimadas para revisar, no se usan para seguimiento. Las pistas ya separadas se conservan; si la letra previamente guardada está mal, rehacer solo Letra es la vía de corrección.

## Validación
Pasaron pruebas automatizadas de migración, captura, auto pausa/continuación, ajustes ±0.2 s, reinicio de letra sin afectar acordes, introducción sin seguimiento, permisos, persistencia simulada del backend, multimedia y navegación. También pasó la prueba vigente de tesorería. Sin validación cromática/visual en navegador real ni comprobación de la interpretación de la grabación del canto; verificar en producción.
