// AppCorus V3.9.4.6. Ejecutar UNA VEZ desde el editor de Apps Script.
// Usa la misma base, generador de IDs y validación del backend actual.
// No modifica esquemas, cantos, usuarios ni permisos. No crea otra implementación web.
function habilitarCantoAdicionalAppCorus() {
  const grupo = "MOMENTO_MISA";
  const valor = "Canto adicional";
  const db = obtenerBaseDatos();
  const nombreHoja = APPCORUS_CONFIG.HOJAS.CATALOGO;
  const hoja = db.getSheetByName(nombreHoja);
  if (!hoja) throw new Error("No se encontró la hoja Catalogo.");
  const lock = LockService.getDocumentLock() || LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const cabecera = hoja.getRange(1, 1, 1, 5).getDisplayValues()[0]
      .map(v => String(v).trim().toLowerCase());
    const esperada = ["id_catalogo", "grupo", "valor", "orden", "activo"];
    if (esperada.some((v, i) => cabecera[i] !== v)) {
      throw new Error("La estructura de Catalogo no coincide. No se modificó ninguna fila.");
    }
    const catalogo = apiV2LeerTabla(db, nombreHoja);
    const momentos = catalogo.filter(r => apiV2Normalizar(r.grupo) === apiV2Normalizar(grupo));
    const existentes = momentos.filter(r => apiV2Normalizar(r.valor) === apiV2Normalizar(valor));
    const activos = existentes.filter(r => apiV2EsActivo(r.activo));
    if (activos.length) {
      console.log("Canto adicional ya está habilitado en MOMENTO_MISA. ID: " + activos[0].id_catalogo);
      if (activos.length > 1) console.warn("Hay duplicados preexistentes; no se creó otro ni se eliminó ninguno.");
      return {ok:true,estado:"YA_HABILITADO",idCatalogo:activos[0].id_catalogo};
    }

    const nuevoOrden = momentos.reduce((max, r) => Math.max(max, Number(r.orden) || 0), 0) + 1;
    let idCatalogo;
    let estado;
    if (existentes.length) {
      // Reactivar el valor existente, en vez de crear otro con un ID distinto.
      const id = String(existentes[0].id_catalogo || "").trim();
      if (!id) throw new Error("El momento existente carece de ID; no se modificó el catálogo.");
      const ids = hoja.getRange(2, 1, hoja.getLastRow()-1, 1).getDisplayValues().flat();
      const coincidencias = ids.map((v,i)=>String(v).trim()===id?i+2:0).filter(Boolean);
      if (coincidencias.length !== 1) throw new Error("El ID del catálogo no es único. No se modificó ninguna fila.");
      const fila = coincidencias[0];
      hoja.getRange(fila, 3, 1, 3).setValues([[valor,nuevoOrden,true]]);
      idCatalogo = id;
      estado = "REACTIVADO";
    } else {
      // Usar el siguiente ID real, no los miles de checkboxes vacíos.
      const fila = apiV2SiguienteFilaRealPorId_(hoja);
      if (fila > hoja.getMaxRows()) hoja.insertRowsAfter(hoja.getMaxRows(), fila-hoja.getMaxRows());
      const destino = hoja.getRange(fila,1,1,5);
      const previo = destino.getDisplayValues()[0];
      if (previo.slice(0,4).some(v=>String(v).trim()!=="")) {
        throw new Error("La siguiente fila contiene datos sin ID. No se sobrescribió.");
      }
      idCatalogo = generarSiguienteId(hoja, CONFIG_IDS.catalogo);
      destino.setValues([[idCatalogo,grupo,valor,nuevoOrden,true]]);
      estado = "CREADO";
    }
    SpreadsheetApp.flush();
    if (!valorExisteEnCatalogo(grupo,valor)) {
      throw new Error("No se pudo confirmar el momento Canto adicional. Revisa Catalogo antes de repetir.");
    }
    console.log("Canto adicional habilitado correctamente en MOMENTO_MISA. ID: " + idCatalogo);
    return {ok:true,estado:estado,idCatalogo:idCatalogo};
  } finally {
    lock.releaseLock();
  }
}
