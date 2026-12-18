# V3.9.1.3 — Permisos y reactivación de cuentas

Base: V3.9.1.2. Frontend y backend actualizados; no modifica la base real.

## Matriz

| Operación | Superadmin | Coordinación general | Coordinación local | Tesorero |
|---|---|---|---|---|
| Alta/edición de perfiles locales en Usuarios y permisos | Sí | Sí | No | No |
| Reactivar cuenta inactiva y reasignar coro/perfil local | Sí | Sí | No | No |
| Administrar perfiles globales | Sí | No | No | No |
| Nombrar responsable nuevo o activo del mismo coro | Sí | Sí, alta directa sin sustituir cargo ocupado | Sí, Encargados del propio coro | No |
| Sustituir titular/suplente explícitamente en Encargados | Sí | No (consulta según autorización vigente) | Sí, propio coro | No |
| Trasladar cuenta local activa a otro coro | No, primero desactivar | No, primero desactivar | No | No |

## Flujo
1. Usuarios y permisos > Inactivos > Editar/Reactivar (o Agregar usuario con correo existente).
2. Elegir nuevo coro, tipo de acceso y cargo si corresponde. Confirmar asignación anterior y nueva.
3. El backend comprueba identidad, rol, estado y cargo libre. Conserva ID y correo; retira referencias de titular/suplente del coro anterior si procede. En el formulario general, un cambio de perfil/adscripción revoca la asignación de Tesorería previa; nombrarla de nuevo expresamente si se requiere.
4. Se registra auditoría de reasignación en Tesoreria_Bitacora y se conserva el historial económico en el coro de origen.
5. Para nombrar desde el perfil local, usar Administración > Tesorería > Encargados. Puede agregar un correo nuevo o asignar una cuenta activa del mismo coro sin cambiar su rol principal. Si el correo existe inactivo, debe solicitar su reactivación a un perfil global.

## Seguridad y alcance
- No se amplía el acceso financiero de Coordinación General (mantiene consulta cuando está autorizada); se habilita el alta de tesoreros desde Usuarios y permisos, no la sustitución implícita.
- La validación de tokens AS1 con proveedor GOOGLE verifica el registro activo, ID, rol y coro vigente (excepto alcance global legítimo). `AC_REVOCACION_<id>` en Script Properties invalida tokens emitidos antes de una baja/reactivación/reasignación desde la aplicación. No exige columnas adicionales. Si se modifica directamente Sheets, no se registra un corte de sesión; use la aplicación para cambios administrativos.
- No se modifican letras, esquemas ni movimientos económicos históricos. No se ejecutó ninguna migración en producción.
- Los cambios requieren publicar backend y frontend. Cerrar sesión y entrar con la cuenta individual y coro correcto. No se necesita borrar registros de Sheets.

## Pruebas reproducibles
Desde raíz del paquete: `node tests/tesoreria-3913.test.cjs`, `node tests/tesoreria-3910.test.cjs`, `python tests/tesoreria-3913-mobile.py` (requiere Playwright/Chromium en entorno de pruebas). Los scripts 3911/3912 se conservan como antecedentes ligados a sus versiones originales.
- Pruebas aisladas: superadmin/general, coordinador local, cargo ocupado, cuenta activa de otro coro, usuario inactivo sin confirmación, reactivación con ID original, retiro de encargo anterior, token anterior y pagos sin duplicados.
- Chromium móvil 390 px con API simulada: confirmación/cancelación, error visible, selección de tesorero por coordinación general, permanencia en Encargados y retorno a Administración.
- Pendiente: Apps Script/Sheets reales, Google OAuth, pruebas integrales de sesión y rendimiento por la consulta adicional de usuarios.
