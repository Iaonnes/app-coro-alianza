# AppCorus V3.8.5.3 — Tema litúrgico dinámico

Versión acumulativa de la rama V3.8.5. Conserva Esquemas modo misa, letra rápida homogénea, entrenamiento didáctico, Cantoral administrativo con índice primero y filtros visibles, y la identidad rojo vivo + oro como tema por defecto.

## Novedad V3.8.5.3

- El color principal de AppCorus cambia de forma contextual según el tiempo litúrgico del evento/esquema consultado.
- Tiempo Ordinario: verde.
- Adviento y Cuaresma: morado.
- Navidad, Pascua y Cristo Rey: blanco/marfil + dorado.
- Pentecostés y celebraciones de mártires: rojo.
- Gaudete / Laetare: rosa.
- Si no hay un tiempo reconocible, vuelve al rojo AppCorus `#D70000`.
- El evento/esquema activo tiene prioridad; fuera de Esquemas se usa el próximo evento litúrgico disponible.
- Solo cambian header, navegación activa, botones principales y acentos. Los fondos claros, el dorado y los colores semánticos del calendario se conservan.
- Android recibe también el color dinámico mediante `theme-color`.

## Despliegue

No requiere cambios de backend. Sustituye los archivos actuales del frontend por los de este paquete.

- Versión: **V3.8.5.3**
- Caché PWA: `appcorus-shell-v3.8.5.3`
