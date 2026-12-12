# AppCorus V3.8.5.4 — Tema litúrgico unificado

Versión acumulativa de la rama V3.8.5. Conserva Esquemas modo misa, letra rápida homogénea, entrenamiento didáctico, Cantoral administrativo con índice primero y filtros visibles, y la identidad rojo vivo + oro como tema de respaldo.

## Novedad V3.8.5.4

- Celebraciones marianas: tema azul.
- Virgen de Guadalupe: excepción visual verde + dorado.
- Fiesta patronal Reina de los Mártires: rojo dominante en toda la app.

- El motor de tema ahora gobierna de forma consistente header, navegación activa, ventanas, botones primarios, títulos, acentos, Cantoral, Afinador y Entrenamiento.
- Se eliminan mezclas visuales como header morado con botones rojos o franjas azules independientes.
- Tiempo Ordinario: verde.
- Adviento y Cuaresma: morado.
- Navidad y Pascua: blanco/marfil + dorado.
- Pentecostés, Domingo de Ramos, Viernes Santo, Apóstoles, Evangelistas y mártires: rojo.
- Gaudete / Laetare: rosa.
- Celebraciones marianas: azul visual AppCorus.
- Virgen de Guadalupe: verde + dorado como excepción mariana propia.
- Fiesta patronal Reina de los Mártires: rojo dominante y con prioridad sobre cualquier otro tema.
- Jerarquía: Patronal Reina de los Mártires > Virgen de Guadalupe > celebración mariana > color propio de celebración > tiempo litúrgico general > rojo AppCorus.
- Fuera de una celebración concreta, la app sigue el tiempo litúrgico general; abrir un evento o esquema aplica el color propio de esa celebración.
- Los colores funcionales de éxito, error y advertencia no se recolorean por el tema.
- Android recibe el color activo mediante `theme-color`.

## Despliegue

No requiere cambios de backend. Sustituye los archivos actuales del frontend por los de este paquete.

- Versión: **V3.8.5.4**
- Caché PWA: `appcorus-shell-v3.8.5.4`
