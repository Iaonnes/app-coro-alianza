# AppCorus V3.9.1.1 — Alta y navegación de Tesorería

Base: V3.9.1.0 integral. Corrección urgente solicitada por el usuario, no es el paquete 3.9.2.0.

## Uso
- Superadministrador: Administración → Usuarios y permisos → Agregar usuario → Coro → Tipo de acceso Tesorero → Titular o Suplente → Guardar. Cuenta individual de Google. En la lista figura como Tesorero y el cargo correspondiente.
- Coordinador de coro: Administración → Usuarios y accesos (Encargados de Tesorería) → Guardar encargados. También puede entrar desde Tesorería → Encargados/Configurar. Guardar conserva la pantalla; Volver retorna al origen. La asignación desde Usuarios no sustituye automáticamente un cargo ocupado: se cambia expresamente en Encargados.
- Tesorero inicia sesión por Coordinador / Tesorero con su cuenta Google; no recibe permisos de coordinador. Los accesos musicales habituales de consulta se conservan. El módulo debe estar activo para registrar dinero.
- Si una cuenta ya es coordinador, conserva su rol: asignarla desde Encargados. Si se cambia la cuenta Google o el coro, debe revisarse y reasignarse explícitamente, no editar automáticamente. La primera asignación con otros accesos antiguos se gestiona desde Encargados para evitar revocaciones implícitas.

## Instalación
Respaldar el código y hojas; probar en copia. Reemplazar `backend/Code.gs`, conservar configuración propia y publicar nueva versión de la implementación existente con la misma URL. Publicar frontend y ejecutar `actualizar.html`. La versión financiera frontend/backend debe ser 3.9.1.1. No se agregan columnas nuevas respecto de 3.9.1.0. No se tocaron datos reales.

## Pruebas y límites
- `node tests/tesoreria-3910.test.cjs` y `node tests/tesoreria-3911.test.cjs`: reglas aisladas con dependencias simuladas; alta de cargos, conflictos, alcance, permisos, saldo y migración de accesos antiguos.
- Prueba Chromium a 390 × 844 con fragmentos reales del formulario y el módulo, API simulada: visibilidad del nuevo rol, selección y envío de cargo, edición conserva suplente, entrada a Encargados, permanencia después de guardar y regreso a Administración. No equivale a prueba de la PWA completa ni de OAuth/Apps Script reales.
- Validar en Android/iOS y con cuentas reales de superadministrador, coordinador, titular y suplente en copia de la base. Probar también cambio de coro, revocación y conciliación. Google Sheets no ofrece transacciones multihoja; si se interrumpe la operación, revisar los registros antes de reintentar.
