# AppCorus V3.9.1.0 · Tesorería integral

Base: AppCorus V3.9.0.0 confirmada por el usuario. No se modificaron app.js, los módulos del Cantoral, Biblioteca, Integrantes ni las reglas del resto de Administración. Se cambió la versión de recursos/caché y exclusivamente el código financiero del backend (más el identificador de versión).

## Instalación segura

1. Antes de publicar, respalda el código de Apps Script actualmente desplegado y crea una copia de la hoja de cálculo. No uses datos de prueba en la tesorería real. Si el código publicado no es el incluido en la V3.9.0.0 (backend 3.8.5.8), compara primero y conserva cambios propios.
2. En un entorno de prueba, reemplaza el contenido de `Code.gs` por `backend/Code.gs`. Conserva el ID de la hoja, el ID cliente Google y la configuración del proyecto que estés usando. Guarda y crea una versión de la implementación existente del Web App (Administrar implementaciones → editar → nueva versión). Conserva la misma URL y los permisos actuales de despliegue. No crees una nueva URL si no hace falta.
3. Publica los archivos web del ZIP en el repositorio; `backend/`, `docs/` y `tests/` son referencia/instalación, no necesarios para el hosting. Abre `actualizar.html`. El frontend V3.9.1.0 desactiva las operaciones financieras si el backend no informa `versionTesoreria: 3.9.1.0`.
4. Accede como Superadministrador o Coordinador del coro. Administración → Tesorería → Configurar; revisa cuota, día, fecha de inicio, saldo inicial y activa el módulo. En Encargados asigna titular/suplente. Si ya existen responsables, selecciona las cuentas correctas antes de guardar: la primera asignación deshabilita la autorización financiera por rol Tesorero legado que no esté asignado.
5. Titular/suplente nuevos: seleccionan el coro e ingresan por la opción Coordinador con su correo Google. Se crea un registro individual de rol Tesorero en Usuarios_Admin, no un coordinador con permisos generales. Si el correo ya es de un coordinador local activo, se conserva su rol. Los nuevos tesoreros tienen acceso financiero individual y las vistas musicales de consulta disponibles para miembros; no se les concede administración por el frontend ni por Tesorería. La cuenta compartida de integrante no se convierte en identidad individual.
6. En una COPIA de la base comprueba los casos de la matriz inferior antes de publicar en producción. No se modificó ninguna hoja real desde este paquete.

## Cambios de datos

La función de estructura existente conserva encabezados y agrega únicamente los faltantes. Se reutilizan Tesoreria_Config, Tarifas, Pagos, Aplicaciones, Exenciones, Movimientos y Bitacora, y Usuarios_Admin. Nuevas columnas en Tesoreria_Config: `tesorero_suplente_id`, `responsables_gestionados`; en Tesoreria_Movimientos: `idempotency_key`. Nueva hoja `Tesoreria_Metas`: id_meta, id_coro, nombre, objetivo, reservado, estado, fecha_actualizacion, usuario_id. No se borran hojas antiguas, filas ni registros. El titular reutiliza `tesorero_id_usuario` y `tesorero_nombre`. Las reservas son informativas: no crean ingresos/egresos y no impiden gastos. La bitácora registra cambios de responsables y metas.

## Funcionalidad y decisiones

- Titular y suplente: identificación por ID de usuario, correo Google verificado y coro; en cada llamada financiera se consulta el registro activo y el rol vigente. Retirar la asignación elimina el permiso derivado de esa asignación (un coordinador sigue conservando sus permisos propios de coordinación). Una cuenta de otro coro no se reasigna automáticamente. El coordinador general conserva la consulta autorizada por configuración; no administra responsables en esta versión para no ampliar privilegios de la base.
- Cobro grupal: última semana generada hasta hoy, saldo completo de los seleccionados. Abonos y adelantos se realizan en cobro individual. Cada pago tiene clave de reintento; el grupo no es una transacción atómica y muestra resultados parciales. El registro financiero usa bloqueo de script. Google Sheets no ofrece transacciones multihoja: comprobar conciliación ante fallos parciales de infraestructura.
- Ingresos/gastos: comprobante opcional de imagen de hasta 1.5 MB (el archivo en Drive conserva sus permisos de acceso); confirmación por saldo insuficiente. Cancelación con motivo; el pago cancelado genera ajuste inverso y permanece en el historial. No se permite cancelar directamente el ajuste inverso ni saldo inicial. No se crean datos de demostración por API.
- Reportes: filtros semana/mes/año/periodo, resumen, CSV compatible con Excel, impresión y guardado PDF mediante navegador. Comprobantes de cuota internos imprimibles. No se implementa XLSX nativo ni facturación fiscal.
- Para preservar cuotas históricas, al existir movimientos se bloquean cambios al inicio, saldo inicial, día de cobro y exenciones permanentes. Se permite exentar una semana sin pagos aplicados. El cambio de tarifa utiliza el mecanismo de vigencia existente; revisar pagos adelantados antes de modificar cuotas.
- La consulta de adeudos personales por miembros con clave colectiva no se habilita porque carece de identidad individual. No se cambia la autenticación del resto de AppCorus.

## Matriz para pruebas en una copia de la base

| Caso | Resultado esperado |
|---|---|
| Superadministrador y coordinador local | Pueden configurar y asignar titulares/suplentes del alcance permitido |
| Titular y suplente con cuentas distintas | Acceso a su coro, registro de pagos, sin administración general |
| Retirar titular/suplente | Siguiente solicitud financiera rechazada para un tesorero sin otra autorización |
| Clave colectiva y cambio de coro no autorizado | Rechazo del servidor |
| Módulo desactivado | Consulta permitida a autorizados; registro rechazado |
| Cobro grupal/individual, parcial y adelantado | Conciliar importe, aplicaciones y movimiento |
| Repetir un pago con misma clave | Un pago, sin duplicar movimiento |
| Gasto con saldo insuficiente | Confirmación antes del guardado |
| Cancelar pago | Ajuste inverso e historial preservado |
| Meta y reserva | No cambia el saldo contable |
| Reporte y comprobante | Revisar cifras, filtros, impresión móvil y CSV |
| Cantoral, Esquemas, Biblioteca, Agenda, Administración | Regresión funcional en Android, iOS y escritorio |

## Verificación realizada

`node --check` en todos los JavaScript y Code.gs; pruebas aisladas del contexto de autorización y del registro de pago con dependencias simuladas: `node tests/tesoreria-3910.test.cjs`. No se ejecutó contra Google Apps Script real, Google Sheets, Drive ni sesiones reales. No se certifica el despliegue ni una auditoría completa de seguridad. Se recomienda desplegar primero en una copia y conciliar pagos, aplicaciones, bitácora y movimientos. No almacenar dinero real hasta completar estas pruebas.
