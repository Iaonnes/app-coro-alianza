# V3.9.1.2 — Diagnóstico de alta de tesorero

Se mantiene una cuenta administrativa individual por correo, adscrita a un coro (salvo perfiles globales existentes). Un alta de tesorero nunca traslada una cuenta de otro coro, reactiva accesos ni cambia un perfil de coordinación. Si el coordinador pertenece al mismo coro, utilizar Encargados de Tesorería. Si se trata de una cuenta de pruebas en otro coro, usar otra cuenta Google para comprobar el alta.

El formulario presenta el error del servidor dentro del editor, conserva campos y realiza una comprobación previa sobre la lista de usuarios autorizada. El backend sigue siendo la autoridad. El mensaje de inicio de sesión orienta a seleccionar el coro correcto. El formulario no muestra éxito si la solicitud devuelve error.

Pruebas locales: sintaxis JS y GS; suites de Tesorería 3910/3911 (roles, aislamiento, pagos, altas y cargos ocupados); navegador Chromium móvil 390px con API simulada (alta, bloqueo de otro coro sin llamada de escritura, error de servidor visible, campos conservados, navegación de Encargados). No se comprobó la base publicada ni la cuenta real.

Instalación: respaldar, actualizar backend/Code.gs y publicar la implementación existente conservando la URL; publicar frontend y ejecutar actualizar.html. No hay cambios de esquema ni migración de datos.
