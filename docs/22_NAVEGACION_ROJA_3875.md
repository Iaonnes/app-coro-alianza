# V3.8.7.5 — Navegación roja uniforme

## Alcance
- Nueva hoja `css/navigation-red-3875.css` cargada al final del `<head>` y desde `js/boot.js`.
- Íconos y textos de la barra inferior siempre rojos `#D70000` incluso con temas litúrgicos activos.
- Sección activa con fondo aperlado y subrayado rojo.
- Reserva inferior para evitar que la barra fija tape el final de los formularios.

## No modificado
- `js/app.js`, Tesorería, Afinador, cantoral, formularios, backend `Code.gs`, datos y permisos.
- Los colores litúrgicos siguen vigentes en los contenidos y calendario.

## Pruebas pendientes en producción
- Navegar por Inicio, Esquemas, Afinador, Calendario, Biblioteca y Administración.
- Verificar rojo en Adviento, Ordinario, Cuaresma y festividades.
- Verificar últimos botones de formularios largos en móvil.
- Verificar actualización de la PWA a V3.8.7.5.

## Reversión
Restaurar el ZIP V3.8.7.4. No se requiere despliegue de Google Apps Script.
