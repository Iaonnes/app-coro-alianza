# Documentación técnica de AppCorus

**Frontend de referencia:** V3.8.7.3  
**Backend fuente recibido:** versión declarada 3.8.5.8  
**Fecha de revisión:** 15 de diciembre de 2026

## Propósito

Permitir que un desarrollador que no haya participado en el proyecto entienda su estructura, encuentre cada módulo y función, conozca las dependencias y pueda mantener AppCorus sin depender de una conversación previa.

## Orden recomendado de lectura

1. `01_ARQUITECTURA_ACTUAL.md` — visión general del sistema.
2. `02_MAPA_DE_ARCHIVOS.md` — ubicación y responsabilidad de los archivos.
3. `03_MODULOS_Y_FLUJOS.md` — pantallas y procesos del frontend.
4. `07_BACKEND_ACTUAL.md` — módulos y dependencias del `.gs`.
5. `08_API_Y_CONTRATOS.md` — acciones y contratos entre frontend y servidor.
6. `09_DICCIONARIO_DE_DATOS.md` — hojas, encabezados e identificadores conocidos.
7. `12_MAPA_RELACIONES.md` — cómo se conectan los registros entre hojas.
8. `13_AUDITORIA_ESTRUCTURA_DATOS.md` — comparación con el XLSX de referencia y comprobaciones de integridad.
9. `10_CATALOGO_FUNCIONES_BACKEND.md` — índice de las 231 funciones con líneas.
10. `11_REVISION_SEGURIDAD_Y_RIESGOS_BACKEND.md` — controles y mejoras futuras.
11. `05_LINEA_BASE_Y_PRUEBAS.md` y `06_RIESGOS_Y_PLAN_DE_MANTENIMIENTO.md` — estado de validación y reglas de trabajo seguro.

## Reglas de mantenimiento

- Cada cambio funcional actualiza el documento del módulo y el contrato API si corresponde.
- Cada cambio visual actualiza el mapa de pantalla/estilos, pero no modifica Sheets ni backend salvo solicitud explícita.
- Cualquier acción nueva debe documentar payload, respuesta, autorización, alcance de coro y efectos en datos.
- Cualquier migración de hojas debe actualizar el diccionario y ejecutarse primero en copia.
- Cada entrega registra versión, archivos cambiados, pruebas realizadas y límites.
- No llamar “prueba funcional” a una inspección estática.
- No editar directamente la copia de referencia: trabajar sobre una rama/carpeta de trabajo y conservar respaldo.

## Clasificación de certeza

- **Verificado en archivos:** está presente en los ZIP o en el `.gs` entregado.
- **Compatibilidad estática:** contrato observado en frontend y ruta correspondiente en backend.
- **Pendiente de entorno:** depende de propiedades, despliegue, permisos, datos o servicios remotos.

## Alcance de esta entrega

Se conserva el frontend V3.8.7.0 del ZIP recibido y `backend/Code.gs` como copia exacta del archivo actual compartido. El diccionario y el mapa de relaciones se contrastaron con la exportación `AppCorus_DB.xlsx`. La exportación es una referencia documental; no se conectó producción. No se modifican la lógica del frontend ni del backend, las hojas, los archivos de Drive, los PDFs, el Cantoral o la implementación publicada.
