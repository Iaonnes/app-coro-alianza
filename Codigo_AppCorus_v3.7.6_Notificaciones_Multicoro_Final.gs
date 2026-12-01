// ======================================================
// APPCORUS V2.4 - MULTICORO PASO 3 / ADMIN GENERAL
// BACKEND COMPLETO - CRUD DE ESQUEMAS + CATÁLOGO DRIVE DE CANTOS
// ======================================================
//
// Incluye:
//
// 1. Generación automática de IDs
// 2. Sincronización y revisión de contadores
// 3. API pública de lectura
// 4. Eventos
// 5. Esquemas
// 6. Cantos
// 7. Catálogos
// 8. Login Google / Administración
// 9. Validación Usuarios_Admin
// 10. Crear eventos
// 11. Editar eventos
// 12. Crear nuevas ubicaciones desde AppCorus
// 13. Administración de esquemas
//
// ======================================================


// ======================================================
// CONFIGURACIÓN GENERAL
// ======================================================

const APPCORUS_CONFIG = {

  SPREADSHEET_ID:
    "1E8cl0L5ELBMaiIawKfEmOW4OaHgJNlCipiL45XvAh5o",

  GOOGLE_CLIENT_ID:
    "765205397306-q1qna5aj3j5ifk62j28us4lqrgjk7ig8.apps.googleusercontent.com",

  HOJAS: {

    EVENTOS:
      "Eventos",

    ESQUEMAS:
      "Esquemas",

    RELACIONES:
      "Evento_Esquemas",

    DETALLES:
      "Esquema Detalle",

    CANTOS:
      "Cantos",

    CATALOGO:
      "Catalogo",

    COROS:
      "Coros",

    USUARIOS_ADMIN:
      "Usuarios_Admin"

  }

};


// ======================================================
// CONFIGURACIÓN DE IDs
// ======================================================

const CONFIG_IDS = {

  eventos: {

    hoja:
      APPCORUS_CONFIG.HOJAS.EVENTOS,

    prefijo:
      "EVT",

    propiedad:
      "ULTIMO_ID_EVENTO",

    columnasRequeridas:
      3

  },


  esquemas: {

    hoja:
      APPCORUS_CONFIG.HOJAS.ESQUEMAS,

    prefijo:
      "ESQ",

    propiedad:
      "ULTIMO_ID_ESQUEMA",

    columnasRequeridas:
      2

  },


  relaciones: {

    hoja:
      APPCORUS_CONFIG.HOJAS.RELACIONES,

    prefijo:
      "REL",

    propiedad:
      "ULTIMO_ID_RELACION",

    columnasRequeridas:
      3

  },


  detalles: {

    hoja:
      APPCORUS_CONFIG.HOJAS.DETALLES,

    prefijo:
      "DET",

    propiedad:
      "ULTIMO_ID_DETALLE",

    columnasRequeridas:
      3

  },


  cantos: {

    hoja:
      APPCORUS_CONFIG.HOJAS.CANTOS,

    prefijo:
      "CAC",

    propiedad:
      "ULTIMO_ID_CATEGORIA_CANTO",

    columnasRequeridas:
      2

  },


  catalogo: {

    hoja:
      APPCORUS_CONFIG.HOJAS.CATALOGO,

    prefijo:
      "CAT",

    propiedad:
      "ULTIMO_ID_CATALOGO",

    columnasRequeridas:
      2

  },


  coros: {

    hoja:
      APPCORUS_CONFIG.HOJAS.COROS,

    prefijo:
      "COR",

    propiedad:
      "ULTIMO_ID_CORO",

    columnasRequeridas:
      1

  },


  usuariosAdmin: {

    hoja:
      APPCORUS_CONFIG.HOJAS.USUARIOS_ADMIN,

    prefijo:
      "ADM",

    propiedad:
      "ULTIMO_ID_USUARIO_ADMIN",

    columnasRequeridas:
      4

  }

};


// ======================================================
// LISTA ÚNICA DE CONFIGURACIONES
// ======================================================

function obtenerConfiguraciones() {

  return [

    CONFIG_IDS.eventos,
    CONFIG_IDS.esquemas,
    CONFIG_IDS.relaciones,
    CONFIG_IDS.detalles,
    CONFIG_IDS.cantos,
    CONFIG_IDS.catalogo,
    CONFIG_IDS.coros,
    CONFIG_IDS.usuariosAdmin

  ];

}


// ======================================================
// ON EDIT
//
// NO EJECUTAR MANUALMENTE
// ======================================================

function onEdit(e) {

  if (
    !e ||
    !e.range
  ) {

    return;

  }


  const hoja =
    e.range.getSheet();


  const nombreHoja =
    hoja.getName();


  if (
    e.range.getLastRow() < 2
  ) {

    return;

  }


  const configuracion =
    obtenerConfiguraciones()
      .find(
        config =>
          config.hoja ===
          nombreHoja
      );


  if (!configuracion) {

    return;

  }


  const filaInicial =
    Math.max(
      e.range.getRow(),
      2
    );


  const filaFinal =
    e.range.getLastRow();


  for (
    let fila = filaInicial;
    fila <= filaFinal;
    fila++
  ) {

    procesarFila(
      hoja,
      fila,
      configuracion
    );

  }

}


// ======================================================
// PROCESAR FILA PARA ID
// ======================================================

function procesarFila(
  hoja,
  fila,
  configuracion
) {

  const celdaId =
    hoja.getRange(
      fila,
      1
    );


  if (
    String(
      celdaId.getValue() || ""
    ).trim() !== ""
  ) {

    return;

  }


  const valores =
    hoja
      .getRange(
        fila,
        2,
        1,
        configuracion.columnasRequeridas
      )
      .getValues()[0];


  const completo =
    valores.every(
      valor =>
        valor !== "" &&
        valor !== null
    );


  if (!completo) {

    return;

  }


  asignarNuevoId(
    hoja,
    fila,
    configuracion
  );

}


// ======================================================
// ASIGNAR NUEVO ID
// ======================================================

function asignarNuevoId(
  hoja,
  fila,
  configuracion
) {

  const lock =
    LockService
      .getDocumentLock();


  try {

    lock.waitLock(
      10000
    );


    const celdaId =
      hoja.getRange(
        fila,
        1
      );


    if (
      String(
        celdaId.getValue() || ""
      ).trim() !== ""
    ) {

      return;

    }


    const nuevoId =
      generarSiguienteId(
        hoja,
        configuracion
      );


    celdaId.setValue(
      nuevoId
    );


  } finally {

    try {

      lock.releaseLock();

    } catch(error) {

      // Ignorar

    }

  }

}


// ======================================================
// GENERAR SIGUIENTE ID
//
// IMPORTANTE:
// Compara el contador guardado contra los IDs reales
// de la hoja para evitar duplicados.
// ======================================================

function generarSiguienteId(
  hoja,
  configuracion
) {

  const propiedades =
    PropertiesService
      .getDocumentProperties();


  const guardado =
    Number(
      propiedades.getProperty(
        configuracion.propiedad
      )
    ) || 0;


  const mayorEnHoja =
    obtenerMayorId(
      hoja,
      configuracion.prefijo
    );


  const ultimoNumero =
    Math.max(
      guardado,
      mayorEnHoja
    );


  const siguiente =
    ultimoNumero + 1;


  propiedades.setProperty(
    configuracion.propiedad,
    String(siguiente)
  );


  return (
    configuracion.prefijo +
    String(siguiente)
      .padStart(
        6,
        "0"
      )
  );

}


// ======================================================
// OBTENER MAYOR ID
// ======================================================

function obtenerMayorId(
  hoja,
  prefijo
) {

  const ultimaFila =
    hoja.getLastRow();


  if (
    ultimaFila < 2
  ) {

    return 0;

  }


  const ids =
    hoja
      .getRange(
        2,
        1,
        ultimaFila - 1,
        1
      )
      .getDisplayValues()
      .flat();


  const expresion =
    new RegExp(
      "^" +
      prefijo +
      "(\\d{6})$"
    );


  let mayor =
    0;


  ids.forEach(
    id => {

      const coincidencia =
        String(
          id || ""
        )
        .trim()
        .match(
          expresion
        );


      if (!coincidencia) {

        return;

      }


      const numero =
        Number(
          coincidencia[1]
        );


      if (
        numero > mayor
      ) {

        mayor =
          numero;

      }

    }
  );


  return mayor;

}


// ======================================================
// INICIALIZAR CONTADORES
// ======================================================

function inicializarContadores() {

  const libro =
    obtenerBaseDatos();


  const propiedades =
    PropertiesService
      .getDocumentProperties();


  obtenerConfiguraciones()
    .forEach(
      config => {

        const hoja =
          libro.getSheetByName(
            config.hoja
          );


        if (!hoja) {

          console.log(
            "No existe la hoja: " +
            config.hoja
          );

          return;

        }


        const mayor =
          obtenerMayorId(
            hoja,
            config.prefijo
          );


        propiedades.setProperty(
          config.propiedad,
          String(mayor)
        );


        console.log(
          config.hoja +
          " → contador inicializado en " +
          mayor
        );

      }
    );


  console.log(
    "✓ Todos los contadores fueron inicializados."
  );

}


// ======================================================
// COMPLETAR IDs FALTANTES
// ======================================================

function completarIdsFaltantes() {

  inicializarContadores();


  const libro =
    obtenerBaseDatos();


  obtenerConfiguraciones()
    .forEach(
      config => {

        const hoja =
          libro.getSheetByName(
            config.hoja
          );


        if (!hoja) {

          return;

        }


        const ultimaFila =
          hoja.getLastRow();


        if (
          ultimaFila < 2
        ) {

          return;

        }


        for (
          let fila = 2;
          fila <= ultimaFila;
          fila++
        ) {

          procesarFila(
            hoja,
            fila,
            config
          );

        }


        console.log(
          "✓ " +
          config.hoja +
          " revisada."
        );

      }
    );


  console.log(
    "✓ Revisión de IDs terminada."
  );

}


// ======================================================
// VERIFICAR IDs DUPLICADOS
// ======================================================

function verificarIdsDuplicados() {

  const libro =
    obtenerBaseDatos();


  obtenerConfiguraciones()
    .forEach(
      config => {

        const hoja =
          libro.getSheetByName(
            config.hoja
          );


        if (!hoja) {

          return;

        }


        const ultimaFila =
          hoja.getLastRow();


        if (
          ultimaFila < 2
        ) {

          console.log(
            config.hoja +
            ": sin registros."
          );

          return;

        }


        const ids =
          hoja
            .getRange(
              2,
              1,
              ultimaFila - 1,
              1
            )
            .getDisplayValues()
            .flat()
            .map(
              id =>
                String(
                  id || ""
                ).trim()
            )
            .filter(
              id =>
                id !== ""
            );


        const encontrados =
          new Set();


        const duplicados =
          new Set();


        ids.forEach(
          id => {

            if (
              encontrados.has(
                id
              )
            ) {

              duplicados.add(
                id
              );

            }


            encontrados.add(
              id
            );

          }
        );


        if (
          duplicados.size === 0
        ) {

          console.log(
            "✓ " +
            config.hoja +
            ": sin IDs duplicados."
          );

        } else {

          console.log(
            "⚠ " +
            config.hoja +
            ": IDs duplicados:",
            [...duplicados]
          );

        }

      }
    );

}


// ======================================================
// VER CONTADORES
// ======================================================

function verContadores() {

  const propiedades =
    PropertiesService
      .getDocumentProperties();


  obtenerConfiguraciones()
    .forEach(
      config => {

        console.log(
          config.hoja +
          ":",
          propiedades.getProperty(
            config.propiedad
          )
        );

      }
    );

}


// ======================================================
// BASE DE DATOS
// ======================================================

function obtenerBaseDatos() {

  return SpreadsheetApp
    .openById(
      APPCORUS_CONFIG.SPREADSHEET_ID
    );

}


// ======================================================
// ACCESO PÚBLICO POR CORO + CLAVE
// APPCORUS - ACCESO SIMPLE
// ======================================================

function apiV2ListarCorosPublicos() {

  const db =
    obtenerBaseDatos();


  const coros =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.COROS
    )
    .filter(
      fila =>
        apiV2EsActivo(
          fila.activo
        )
    )
    .map(
      fila => ({

        idCoro:
          String(
            fila.id_coro || ""
          ).trim(),

        nombreCoro:
          String(
            fila.nombre_coro || ""
          ).trim()

      })
    )
    .filter(
      coro =>
        coro.idCoro &&
        coro.nombreCoro
    )
    .sort(
      (a, b) =>
        a.nombreCoro.localeCompare(
          b.nombreCoro,
          "es",
          {
            sensitivity:
              "base"
          }
        )
    );


  return {

    ok:
      true,

    coros:
      coros

  };

}


function apiV2RespuestaAccesoCoroError_(
  mensaje
) {

  return {

    ensayos:
      [],

    esquemas:
      [],

    cantos:
      [],

    eventos:
      [],

    catalogos: {

      tiposEvento:
        [],

      lugares:
        [],

      usosEsquema:
        [],

      momentosMisa:
        [],

      tiposEsquema:
        []

    },

    meta: {

      apiVersion:
        "2.6-acceso-coro",

      ok:
        false,

      codigo:
        "ACCESO_CORO",

      error:
        String(
          mensaje ||
          "No fue posible acceder al coro."
        )

    }

  };

}


function apiV2ValidarAccesoCoro(
  idCoroEntrada,
  claveEntrada
) {

  const idCoro =
    String(
      idCoroEntrada ||
      ""
    )
    .trim()
    .toUpperCase();


  const clave =
    String(
      claveEntrada == null
        ? ""
        : claveEntrada
    )
    .trim();


  if (
    !/^COR\d{6}$/.test(
      idCoro
    )
  ) {

    return {

      ok:
        false,

      error:
        "Selecciona un coro válido."

    };

  }


  if (!clave) {

    return {

      ok:
        false,

      error:
        "Escribe la clave del coro."

    };

  }


  const db =
    obtenerBaseDatos();


  const coros =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.COROS
    );


  const coro =
    coros.find(
      fila =>
        String(
          fila.id_coro || ""
        )
        .trim()
        .toUpperCase() ===
          idCoro
        &&
        apiV2EsActivo(
          fila.activo
        )
    );


  if (!coro) {

    return {

      ok:
        false,

      error:
        "El coro seleccionado no existe o no está activo."

    };

  }


  const claveGuardada =
    String(
      coro.clave == null
        ? ""
        : coro.clave
    )
    .trim();


  if (
    !claveGuardada ||
    clave !==
      claveGuardada
  ) {

    return {

      ok:
        false,

      error:
        "La clave del coro es incorrecta."

    };

  }


  return {

    ok:
      true,

    idCoro:
      idCoro,

    nombreCoro:
      String(
        coro.nombre_coro ||
        ""
      )
      .trim()

  };

}


function apiV2ObtenerDatosCoroConClave(
  idCoro,
  clave
) {

  const acceso =
    apiV2ValidarAccesoCoro(
      idCoro,
      clave
    );


  if (
    !acceso.ok
  ) {

    return apiV2RespuestaAccesoCoroError_(
      acceso.error
    );

  }


  return apiV2ConstruirRespuesta(
    acceso.idCoro
  );

}


function apiV2NormalizarNombreCoro_(
  valor
) {

  return String(
    valor || ""
  )
  .trim()
  .toLowerCase()
  .normalize(
    "NFD"
  )
  .replace(
    /[\u0300-\u036f]/g,
    ""
  )
  .replace(
    /\s+/g,
    " "
  );

}


function apiV2SiguienteIdCoro_(
  filas
) {

  let mayor =
    0;


  (
    Array.isArray(
      filas
    )
      ? filas
      : []
  )
  .forEach(
    fila => {

      const id =
        String(
          fila.id_coro ||
          ""
        )
        .trim()
        .toUpperCase();


      const coincidencia =
        id.match(
          /^COR(\d{6})$/
        );


      if (
        !coincidencia
      ) {

        return;

      }


      mayor =
        Math.max(
          mayor,
          Number(
            coincidencia[1]
          ) ||
          0
        );

    }
  );


  return (
    "COR" +
    String(
      mayor + 1
    )
    .padStart(
      6,
      "0"
    )
  );

}


function apiV2SiguienteFilaRealPorId_(
  hoja
) {

  const ultimaFila =
    hoja.getLastRow();


  if (
    ultimaFila < 2
  ) {

    return 2;

  }


  const ids =
    hoja
      .getRange(
        2,
        1,
        ultimaFila - 1,
        1
      )
      .getDisplayValues()
      .flat();


  for (
    let i =
      ids.length - 1;
    i >= 0;
    i--
  ) {

    if (
      String(
        ids[i] ||
        ""
      )
      .trim()
    ) {

      return (
        i + 3
      );

    }

  }


  return 2;

}


function apiV2CrearCoroPublico(
  nombreEntrada,
  claveEntrada
) {

  const nombre =
    String(
      nombreEntrada ||
      ""
    )
    .trim()
    .replace(
      /\s+/g,
      " "
    );


  const clave =
    String(
      claveEntrada == null
        ? ""
        : claveEntrada
    )
    .trim();


  if (
    nombre.length < 3
  ) {

    return {

      ok:
        false,

      error:
        "Escribe el nombre del coro."

    };

  }


  if (
    !/^\d{4,6}$/.test(
      clave
    )
  ) {

    return {

      ok:
        false,

      error:
        "La clave debe tener entre 4 y 6 dígitos."

    };

  }


  const lock =
    LockService
      .getDocumentLock();


  lock.waitLock(
    10000
  );


  try {

    const db =
      obtenerBaseDatos();


    const hoja =
      db.getSheetByName(
        APPCORUS_CONFIG.HOJAS.COROS
      );


    if (!hoja) {

      return {

        ok:
          false,

        error:
          "No existe la hoja Coros."

      };

    }


    const coros =
      apiV2LeerTabla(
        db,
        APPCORUS_CONFIG.HOJAS.COROS
      );


    const nombreNormalizado =
      apiV2NormalizarNombreCoro_(
        nombre
      );


    const duplicado =
      coros.find(
        fila =>
          apiV2NormalizarNombreCoro_(
            fila.nombre_coro
          ) ===
          nombreNormalizado
      );


    if (duplicado) {

      return {

        ok:
          false,

        error:
          "Ya existe un coro con ese nombre."

      };

    }


    const idCoro =
      apiV2SiguienteIdCoro_(
        coros
      );


    const encabezados =
      hoja
        .getRange(
          1,
          1,
          1,
          Math.max(
            hoja.getLastColumn(),
            4
          )
        )
        .getDisplayValues()[0]
        .map(
          valor =>
            String(
              valor || ""
            )
            .trim()
            .toLowerCase()
        );


    const columnaId =
      encabezados.indexOf(
        "id_coro"
      ) + 1;


    const columnaNombre =
      encabezados.indexOf(
        "nombre_coro"
      ) + 1;


    const columnaActivo =
      encabezados.indexOf(
        "activo"
      ) + 1;


    const columnaClave =
      encabezados.indexOf(
        "clave"
      ) + 1;


    if (
      !columnaId ||
      !columnaNombre ||
      !columnaActivo ||
      !columnaClave
    ) {

      return {

        ok:
          false,

        error:
          "La hoja Coros debe contener id_coro, nombre_coro, activo y clave."

      };

    }


    const fila =
      apiV2SiguienteFilaRealPorId_(
        hoja
      );


    hoja
      .getRange(
        fila,
        columnaId
      )
      .setValue(
        idCoro
      );


    hoja
      .getRange(
        fila,
        columnaNombre
      )
      .setValue(
        nombre
      );


    hoja
      .getRange(
        fila,
        columnaActivo
      )
      .setValue(
        true
      );


    /*
       La clave se guarda como texto para permitir
       claves que eventualmente empiecen con cero.
    */
    hoja
      .getRange(
        fila,
        columnaClave
      )
      .setNumberFormat(
        "@"
      )
      .setValue(
        clave
      );


    SpreadsheetApp.flush();


    return {

      ok:
        true,

      idCoro:
        idCoro,

      nombreCoro:
        nombre,

      mensaje:
        "Coro creado correctamente."

    };


  } finally {

    lock.releaseLock();

  }

}


// ======================================================
// NOTIFICACIONES PUSH MULTI-CORO
// ======================================================
//
// Hoja Notificaciones_Push:
// A id_dispositivo
// B token_fcm
// C fecha_registro
// D ultima_actualizacion
// E activo
// F id_coro
//
// La función original registrarDispositivoPush(token)
// sigue encargándose del alta/reactivación del token.
// Esta capa valida el coro con su clave y actualiza F.
// ======================================================

function registrarDispositivoPushCoro(
  token,
  idCoroEntrada,
  claveEntrada
) {

  const tokenLimpio =
    String(
      token || ""
    )
    .trim();


  if (
    !tokenLimpio ||
    tokenLimpio.length < 80 ||
    tokenLimpio.length > 4096 ||
    !/^[A-Za-z0-9_:\-]+$/.test(
      tokenLimpio
    )
  ) {

    return {
      ok: false,
      error:
        "Token FCM no válido."
    };

  }


  const acceso =
    apiV2ValidarAccesoCoro(
      idCoroEntrada,
      claveEntrada
    );


  if (
    !acceso.ok
  ) {

    return {
      ok: false,
      error:
        acceso.error ||
        "No fue posible validar el coro para las notificaciones."
    };

  }


  const db =
    obtenerBaseDatos();


  const hoja =
    db.getSheetByName(
      APPCORUS_CONFIG
        .HOJAS
        .NOTIFICACIONES_PUSH
    );


  if (!hoja) {

    return {
      ok: false,
      error:
        "No existe la hoja Notificaciones_Push."
    };

  }


  const encabezadosEsperados = [
    "id_dispositivo",
    "token_fcm",
    "fecha_registro",
    "ultima_actualizacion",
    "activo",
    "id_coro"
  ];


  if (
    hoja.getLastColumn() < 6
  ) {

    return {
      ok: false,
      error:
        "Notificaciones_Push debe tener la columna id_coro en F."
    };

  }


  const encabezados =
    hoja
      .getRange(
        1,
        1,
        1,
        6
      )
      .getDisplayValues()[0]
      .map(
        valor =>
          String(
            valor || ""
          )
          .trim()
          .toLowerCase()
      );


  const encabezadosValidos =
    encabezadosEsperados.every(
      (
        esperado,
        indice
      ) =>
        encabezados[indice] ===
        esperado
    );


  if (
    !encabezadosValidos
  ) {

    return {
      ok: false,
      error:
        "Los encabezados de Notificaciones_Push no coinciden con la estructura esperada."
    };

  }


  const lock =
    LockService
      .getDocumentLock();


  try {

    lock.waitLock(
      10000
    );


    const ultimaFila =
      hoja.getLastRow();


    const ahora =
      new Date();


    if (
      ultimaFila >= 2
    ) {

      const tokens =
        hoja
          .getRange(
            2,
            2,
            ultimaFila - 1,
            1
          )
          .getDisplayValues()
          .flat();


      const indice =
        tokens.findIndex(
          valor =>
            String(
              valor || ""
            )
            .trim() ===
            tokenLimpio
        );


      if (
        indice !== -1
      ) {

        const fila =
          indice + 2;


        hoja
          .getRange(
            fila,
            4
          )
          .setValue(
            ahora
          )
          .setNumberFormat(
            "dd/MM/yyyy HH:mm:ss"
          );


        hoja
          .getRange(
            fila,
            5
          )
          .setValue(
            true
          );


        hoja
          .getRange(
            fila,
            6
          )
          .setValue(
            acceso.idCoro
          );


        SpreadsheetApp.flush();


        return {
          ok: true,
          existente: true,
          idDispositivo:
            String(
              hoja
                .getRange(
                  fila,
                  1
                )
                .getDisplayValue() ||
              ""
            )
            .trim(),
          idCoro:
            acceso.idCoro,
          nombreCoro:
            acceso.nombreCoro,
          mensaje:
            "Dispositivo actualizado para el coro."
        };

      }

    }


    let siguienteNumero =
      1;


    if (
      ultimaFila >= 2
    ) {

      const ids =
        hoja
          .getRange(
            2,
            1,
            ultimaFila - 1,
            1
          )
          .getDisplayValues()
          .flat();


      const mayor =
        ids.reduce(
          (
            acumulado,
            id
          ) => {

            const coincidencia =
              String(
                id || ""
              )
              .trim()
              .match(
                /^DSP(\d+)$/
              );


            if (
              !coincidencia
            ) {

              return acumulado;

            }


            return Math.max(
              acumulado,
              Number(
                coincidencia[1]
              ) || 0
            );

          },
          0
        );


      siguienteNumero =
        mayor + 1;

    }


    const idDispositivo =
      "DSP" +
      String(
        siguienteNumero
      )
      .padStart(
        6,
        "0"
      );


    hoja.appendRow([
      idDispositivo,
      tokenLimpio,
      ahora,
      ahora,
      true,
      acceso.idCoro
    ]);


    const nuevaFila =
      hoja.getLastRow();


    hoja
      .getRange(
        nuevaFila,
        3,
        1,
        2
      )
      .setNumberFormat(
        "dd/MM/yyyy HH:mm:ss"
      );


    SpreadsheetApp.flush();


    return {
      ok: true,
      existente: false,
      idDispositivo:
        idDispositivo,
      idCoro:
        acceso.idCoro,
      nombreCoro:
        acceso.nombreCoro,
      mensaje:
        "Dispositivo registrado para el coro."
    };


  } catch(error) {

    console.error(
      "Error registrando dispositivo push multi-coro:",
      error
    );


    return {
      ok: false,
      error:
        String(
          error.message ||
          error
        )
    };


  } finally {

    try {

      lock.releaseLock();

    } catch(error) {

      // Ignorar error al liberar el lock.

    }

  }

}


// ======================================================
// API GET
// ======================================================

function doGet(e) {

  try {

    const accion =
      String(
        e &&
        e.parameter &&
        e.parameter.accion ||
        ""
      )
      .trim();


    if (
      accion ===
      "listarCoros"
    ) {

      return responderJSON(
        apiV2ListarCorosPublicos()
      );

    }


    /*
       Desde esta versión los datos de un coro ya no se
       entregan solo por conocer ?coro=CORxxxxxx.
       El acceso normal usa POST + idCoro + clave.
    */
    return responderJSON({

      ok:
        false,

      error:
        "Selecciona un coro e ingresa su clave para acceder."

    });


  } catch(error) {

    console.error(
      "Error API pública:",
      error
    );


    return responderJSON({

      ok:
        false,

      error:
        String(
          error.message ||
          error
        )

    });

  }

}


// ======================================================
// API POST
// APPCORUS API V2.4
// ======================================================

function doPost(e) {

  try {

    // ==================================================
    // VALIDAR PETICIÓN
    // ==================================================

    if (
      !e ||
      !e.postData ||
      !e.postData.contents
    ) {

      return responderJSON({

        ok:
          false,

        error:
          "Solicitud vacía."

      });

    }


    // ==================================================
    // LEER JSON
    // ==================================================

    const datos =
      JSON.parse(
        e.postData.contents
      );


    const accion =
      String(
        datos.accion || ""
      )
      .trim();


    if (!accion) {

      return responderJSON({

        ok:
          false,

        error:
          "No se recibió ninguna acción."

      });

    }


    // ==================================================
    // REGISTRAR DISPOSITIVO PUSH
    // ACCIÓN PÚBLICA - NO REQUIERE LOGIN ADMIN
    // ==================================================

    if (
      accion ===
      "registrarDispositivoPush"
    ) {

      return responderJSON(
        registrarDispositivoPushCoro(
          datos.token || "",
          datos.idCoro || "",
          datos.clave || ""
        )
      );

    }


    // ==================================================
    // OBTENER DATOS DEL CORO
    // ACCIÓN PÚBLICA PROTEGIDA POR CLAVE DEL CORO
    // ==================================================

    if (
      accion ===
      "obtenerDatosCoro"
    ) {

      return responderJSON(
        apiV2ObtenerDatosCoroConClave(
          datos.idCoro || "",
          datos.clave || ""
        )
      );

    }


    // ==================================================
    // CREAR CORO
    // ACCIÓN PÚBLICA SENCILLA
    // ==================================================

    if (
      accion ===
      "crearCoro"
    ) {

      return responderJSON(
        apiV2CrearCoroPublico(
          datos.nombreCoro || "",
          datos.clave || ""
        )
      );

    }


    // ==================================================
    // VALIDAR ADMIN
    // ==================================================

    if (
      accion ===
      "validarAdmin"
    ) {

      return responderJSON(

        validarAdministrador(
          datos.credential
        )

      );

    }


    // ==================================================
    // AUTORIZACIÓN ÚNICA PARA ACCIONES ADMIN
    // ==================================================

    const sesion =
      validarAdministrador(
        datos.credential
      );


    if (
      !sesion.ok
    ) {

      return responderJSON(
        sesion
      );

    }


    const usuario =
      sesion.usuario;


    // ==================================================
    // CREAR EVENTO
    // ==================================================

    if (
      accion ===
      "crearEvento"
    ) {

      return responderJSON(

        crearEventoAdminConNotificacion_(
          datos.evento || {},
          usuario
        )

      );

    }


    // ==================================================
    // EDITAR / ELIMINAR EVENTO
    // ==================================================

    if (
      accion ===
      "editarEvento"
    ) {

      return responderJSON(

        editarEventoAdminConNotificacion_(
          datos.evento || {},
          usuario
        )

      );

    }


    // ==================================================
    // CANCELAR EVENTO
    // APPCORUS V3.6
    // ==================================================

    if (
      accion ===
      "cancelarEvento"
    ) {

      return responderJSON(

        cancelarEventoAdminConNotificacion_(
          datos.idEvento || "",
          usuario
        )

      );

    }


    // ==================================================
    // RESTAURAR EVENTO
    // APPCORUS V3.6
    // ==================================================

    if (
      accion ===
      "restaurarEvento"
    ) {

      return responderJSON(

        restaurarEventoAdminServidor(
          datos.idEvento || "",
          usuario
        )

      );

    }


    // ==================================================
    // ELIMINAR EVENTO
    // APPCORUS V3.6
    // ==================================================

    if (
      accion ===
      "eliminarEvento"
    ) {

      return responderJSON(

        eliminarEventoAdminServidor(
          datos.idEvento || "",
          usuario
        )

      );

    }


    // ==================================================
    // CREAR UBICACIÓN
    // ==================================================

    if (
      accion ===
      "crearLugar"
    ) {

      return responderJSON(

        crearLugarAdmin(
          datos.lugar || "",
          usuario
        )

      );

    }


    // ==================================================
    // OBTENER ESQUEMAS ADMIN
    // ==================================================

    if (
      accion ===
      "obtenerEsquemasAdmin"
    ) {

      return responderJSON(

        apiV2ObtenerEsquemasAdminConAlcance(
          usuario
        )

      );

    }


    // ==================================================
    // OBTENER ARCHIVOS DE CANTOS DESDE GOOGLE DRIVE
    // APPCORUS V3.4 / API V2.4
    // ==================================================

    if (
      accion ===
      "obtenerArchivosCantos"
    ) {

      return responderJSON(

        obtenerArchivosCantosAdminServidor(
          usuario,
          datos.forzar === true
        )

      );

    }


    // ==================================================
    // CREAR ESQUEMA
    // APPCORUS V3.4
    // ==================================================

    if (
      accion ===
      "crearEsquema"
    ) {

      return responderJSON(

        apiV2CrearEsquemaAdminConAlcance(
          datos.esquema || {},
          usuario
        )

      );

    }


    // ==================================================
    // EDITAR ESQUEMA
    // APPCORUS V3.4
    // ==================================================

    if (
      accion ===
      "editarEsquema"
    ) {

      return responderJSON(

        apiV2EditarEsquemaAdminConAlcance(
          datos.esquema || {},
          usuario
        )

      );

    }


    // ==================================================
    // ELIMINAR ESQUEMA
    // APPCORUS V3.4
    // ==================================================

    if (
      accion ===
      "eliminarEsquema"
    ) {

      return responderJSON(

        apiV2EliminarEsquemaAdminConAlcance(
          datos.idEsquema ||
          (
            datos.esquema &&
            datos.esquema.idEsquema
          ) ||
          "",
          usuario
        )

      );

    }


    // ==================================================
    // ACCIÓN DESCONOCIDA
    // ==================================================

    return responderJSON({

      ok:
        false,

      error:
        "Acción no reconocida: " +
        accion

    });


  } catch(error) {

    console.error(
      "Error doPost:",
      error
    );


    return responderJSON({

      ok:
        false,

      error:
        String(
          error.message ||
          error
        )

    });

  }

}


// ======================================================
// RESPUESTA JSON
// ======================================================

function responderJSON(
  datos
) {

  return ContentService
    .createTextOutput(
      JSON.stringify(
        datos
      )
    )
    .setMimeType(
      ContentService
        .MimeType
        .JSON
    );

}


// ======================================================
// RESPUESTA PRINCIPAL API
// ======================================================

function apiV2ConstruirRespuesta(
  idCoroSolicitado
) {

  const db =
    obtenerBaseDatos();


  // ====================================================
  // LEER TABLAS
  // ====================================================

  const eventosDB =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.EVENTOS
    );


  const esquemasDB =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.ESQUEMAS
    );


  const relacionesDB =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.RELACIONES
    );


  const detallesDB =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.DETALLES
    );


  const cantosDB =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.CANTOS
    );


  const catalogoDB =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.CATALOGO
    );


  const corosDB =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.COROS
    );


  // ====================================================
  // VALIDAR CORO SOLICITADO
  // ====================================================

  const idCoro =
    String(
      idCoroSolicitado ||
      ""
    )
    .trim();


  const coroActual =
    corosDB.find(
      fila =>

        String(
          fila.id_coro ||
          ""
        )
        .trim() ===
        idCoro

        &&

        apiV2EsActivo(
          fila.activo
        )
    );


  if (!coroActual) {

    throw new Error(
      "El coro solicitado no existe o no está activo."
    );

  }


  // ====================================================
  // SOLO ACTIVOS / VISIBLES PARA EL CORO
  // ====================================================

  const eventosActivos =
    eventosDB.filter(
      fila => {

        if (
          !apiV2EsActivo(
            fila.activo
          )
        ) {

          return false;

        }


        const alcance =
          String(
            fila.alcance ||
            ""
          )
          .trim()
          .toUpperCase();


        const idCoroEvento =
          String(
            fila.id_coro ||
            ""
          )
          .trim();


        /*
           Un evento GLOBAL se comparte entre todos los coros.
           Un evento CORO solo pertenece al coro indicado.
        */
        return (
          alcance ===
            "GLOBAL"

          ||

          (
            alcance ===
              "CORO"
            &&
            idCoroEvento ===
              idCoro
          )
        );

      }
    );


  // Los eventos cancelados siguen siendo visibles en Calendario
  // y Administración, pero no cuentan como próximos eventos,
  // ensayos vigentes ni celebraciones activas para esquemas.
  const eventosProgramados =
    eventosActivos.filter(
      fila =>
        apiV2NormalizarEstadoEvento(
          fila.estado
        ) ===
        "Programado"
    );


  const esquemasActivos =
    esquemasDB.filter(
      fila =>
        apiV2EsActivo(
          fila.activo
        )
    );


  const relacionesActivas =
    relacionesDB.filter(
      fila =>
        apiV2EsActivo(
          fila.activo
        )
    );


  const detallesActivos =
    detallesDB.filter(
      fila =>
        apiV2EsActivo(
          fila.activo
        )
    );


  const cantosActivos =
    cantosDB.filter(
      fila =>
        apiV2EsActivo(
          fila.activo
        )
    );


  // ====================================================
  // CONSTRUIR RESPUESTAS
  // ====================================================

  const eventos =
    apiV2ConstruirEventos(
      eventosActivos
    );


  const ensayos =
    apiV2ConstruirEnsayos(
      eventosProgramados
    );


  const esquemas =
    apiV2ConstruirEsquemas(

      eventosProgramados,
      esquemasActivos,
      relacionesActivas,
      detallesActivos

    );


  const cantos =
    apiV2ConstruirCantos(
      cantosActivos
    );


  const catalogos =
    apiV2ConstruirCatalogos(
      catalogoDB
    );


  // ====================================================
  // RESPUESTA
  // ====================================================

  return {

    ensayos,
    esquemas,
    cantos,
    eventos,
    catalogos,

    meta: {

      apiVersion:
        "2.5-multicoro",

      ok:
        true,

      idCoro:
        idCoro,

      nombreCoro:
        coroActual.nombre_coro ||
        "",

      generado:
        Utilities.formatDate(

          new Date(),

          Session
            .getScriptTimeZone(),

          "yyyy-MM-dd HH:mm:ss"

        )

    }

  };

}


// ======================================================
// EVENTOS
// ======================================================

function apiV2ConstruirEventos(
  eventosDB
) {

  return [...eventosDB]

    .sort(
      apiV2CompararEventos
    )

    .map(
      evento => ({

        idEvento:
          evento.id_evento || "",

        fecha:
          apiV2FechaVisible(
            evento.fecha
          ),

        hora:
          apiV2HoraVisible(
            evento.hora
          ),

        tipo:
          evento.tipo || "",

        titulo:
          evento.descripcion || "",

        lugar:
          evento.lugar || "",

        referencia:
          evento.referencia || "",

        idCoro:
          String(
            evento.id_coro ||
            ""
          )
          .trim(),

        alcance:
          String(
            evento.alcance ||
            ""
          )
          .trim()
          .toUpperCase(),

        estado:
          apiV2NormalizarEstadoEvento(
            evento.estado
          ),

        cancelado:
          apiV2NormalizarEstadoEvento(
            evento.estado
          ) ===
          "Cancelado",

        fechaISO:
          apiV2FechaISO(
            evento.fecha
          ),

        anio:
          apiV2ObtenerAnio(
            evento.fecha
          )

      })
    );

}


// ======================================================
// ENSAYOS
// ======================================================

function apiV2ConstruirEnsayos(
  eventosDB
) {

  return eventosDB

    .filter(
      evento =>
        apiV2Normalizar(
          evento.tipo
        )
        .includes(
          "ensayo"
        )
    )

    .sort(
      apiV2CompararEventos
    )

    .map(
      evento => ({

        fecha:
          apiV2FechaVisible(
            evento.fecha
          ),

        hora:
          apiV2HoraVisible(
            evento.hora
          ),

        lugar:
          evento.lugar || "",

        descripcion:
          evento.descripcion || "",

        idEvento:
          evento.id_evento || "",

        fechaISO:
          apiV2FechaISO(
            evento.fecha
          )

      })
    );

}


// ======================================================
// ESQUEMAS
// ======================================================

function apiV2ConstruirEsquemas(

  eventosDB,
  esquemasDB,
  relacionesDB,
  detallesDB

) {

  const eventosPorId =
    apiV2CrearMapa(
      eventosDB,
      "id_evento"
    );


  const esquemasPorId =
    apiV2CrearMapa(
      esquemasDB,
      "id_esquema"
    );


  const detallesPorEsquema =
    {};


  detallesDB.forEach(
    detalle => {

      const idEsquema =
        String(
          detalle.id_esquema || ""
        ).trim();


      if (!idEsquema) {

        return;

      }


      if (
        !detallesPorEsquema[
          idEsquema
        ]
      ) {

        detallesPorEsquema[
          idEsquema
        ] = [];

      }


      detallesPorEsquema[
        idEsquema
      ]
      .push(
        detalle
      );

    }
  );


  Object
    .keys(
      detallesPorEsquema
    )
    .forEach(
      idEsquema => {

        detallesPorEsquema[
          idEsquema
        ]
        .sort(
          (a, b) =>

            Number(
              a.orden || 0
            )

            -

            Number(
              b.orden || 0
            )
        );

      }
    );


  const resultado =
    [];


  relacionesDB.forEach(
    relacion => {

      const uso =
        apiV2Normalizar(
          relacion.uso
        );


      if (
        uso !==
        "celebracion"
      ) {

        return;

      }


      const idEvento =
        String(
          relacion.id_evento || ""
        ).trim();


      const idEsquema =
        String(
          relacion.id_esquema || ""
        ).trim();


      const evento =
        eventosPorId[
          idEvento
        ];


      const esquema =
        esquemasPorId[
          idEsquema
        ];


      if (
        !evento ||
        !esquema
      ) {

        return;

      }


      const detalles =
        detallesPorEsquema[
          idEsquema
        ] || [];


      detalles.forEach(
        detalle => {

          resultado.push({

            fecha:
              apiV2FechaVisible(
                evento.fecha
              ),

            hora:
              apiV2HoraVisible(
                evento.hora
              ),

            descripcion:
              esquema.descripcion ||
              evento.descripcion ||
              esquema.tipo_esquema ||
              "",

            momento:
              detalle.momento || "",

            canto:
              detalle.canto || "",

            idEvento:
              idEvento,

            idEsquema:
              idEsquema,

            tipoEsquema:
              esquema.tipo_esquema ||
              "",

            fechaISO:
              apiV2FechaISO(
                evento.fecha
              ),

            anio:
              apiV2ObtenerAnio(
                evento.fecha
              ),

            lugar:
              evento.lugar ||
              "",

            observaciones:
              detalle.observaciones ||
              "",

            idArchivo:
              String(
                detalle.id_archivo ||
                ""
              ).trim()

          });

        }
      );

    }
  );


  resultado.sort(
    (a, b) =>

      apiV2FechaDesdeISO(
        a.fechaISO
      )
      .getTime()

      -

      apiV2FechaDesdeISO(
        b.fechaISO
      )
      .getTime()

  );


  return resultado;

}


// ======================================================
// CANTOS
// ======================================================

function apiV2ConstruirCantos(
  cantosDB
) {

  return cantosDB.map(
    canto => ({

      nombre:
        canto.nombre || "",

      categoria:
        canto.nombre || "",

      url:
        canto.url || "",

      idCategoriaCanto:
        canto.id_categoria_canto ||
        ""

    })
  );

}


// ======================================================
// ARCHIVOS DE CANTOS EN GOOGLE DRIVE
//
// Lee las carpetas configuradas en la hoja Cantos.
// NO forma parte del GET público para no hacer más lento
// el arranque normal de AppCorus. Se consulta únicamente
// desde Administración cuando se necesite seleccionar un
// canto para Crear / Editar un esquema.
// ======================================================

function obtenerArchivosCantosAdminServidor(
  usuario,
  forzar = false
) {

  const cache =
    CacheService.getScriptCache();

  const claveCache =
    "APPCORUS_CANTOS_DRIVE_V2";


  // ==================================================
  // CACHÉ DE SERVIDOR
  //
  // Evita volver a recorrer 15 carpetas de Drive en
  // cada apertura de Crear / Editar esquema.
  // ==================================================

  if (!forzar) {

    try {

      const cacheGuardado =
        cache.get(
          claveCache
        );


      if (cacheGuardado) {

        const resultadoCache =
          JSON.parse(
            cacheGuardado
          );


        resultadoCache.desdeCache =
          true;


        return resultadoCache;

      }

    } catch(error) {

      console.warn(
        "No fue posible leer el caché de cantos:",
        error
      );

    }

  }


  const db =
    obtenerBaseDatos();


  const cantosDB =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.CANTOS
    )
    .filter(
      fila =>
        apiV2EsActivo(
          fila.activo
        )
    );


  const archivos = [];
  const categorias = [];
  const errores = [];


  cantosDB.forEach(
    categoria => {

      const idCategoriaCanto =
        String(
          categoria.id_categoria_canto ||
          ""
        ).trim();


      const nombreCategoria =
        String(
          categoria.nombre ||
          ""
        ).trim();


      const urlCarpeta =
        String(
          categoria.url ||
          ""
        ).trim();


      const idCarpeta =
        apiV2ExtraerIdCarpetaDrive(
          urlCarpeta
        );


      const momento =
        apiV2MomentoDesdeCategoriaCanto(
          nombreCategoria
        );


      const categoriaRespuesta = {
        idCategoriaCanto,
        nombre: nombreCategoria,
        url: urlCarpeta,
        idCarpeta,
        momento,
        cantidadArchivos: 0
      };


      categorias.push(
        categoriaRespuesta
      );


      if (!idCarpeta) {

        errores.push({
          idCategoriaCanto,
          categoria: nombreCategoria,
          error:
            "No se pudo obtener el ID de la carpeta."
        });

        return;

      }


      try {

        const carpeta =
          DriveApp.getFolderById(
            idCarpeta
          );


        const iterador =
          carpeta.getFiles();


        while (
          iterador.hasNext()
        ) {

          const archivo =
            iterador.next();


          const idArchivo =
            archivo.getId();


          const nombreArchivo =
            archivo.getName();


          archivos.push({
            idArchivo,
            nombre: nombreArchivo,
            url: archivo.getUrl(),
            mimeType: archivo.getMimeType(),
            idCategoriaCanto,
            categoria: nombreCategoria,
            momento
          });


          categoriaRespuesta
            .cantidadArchivos++;

        }


      } catch(error) {

        console.error(
          "Error leyendo carpeta de cantos:",
          nombreCategoria,
          error
        );


        errores.push({
          idCategoriaCanto,
          categoria: nombreCategoria,
          error: String(
            error.message ||
            error
          )
        });

      }

    }
  );


  archivos.sort(
    (a, b) => {

      const categoriaA =
        apiV2Normalizar(
          a.categoria
        );


      const categoriaB =
        apiV2Normalizar(
          b.categoria
        );


      if (
        categoriaA !==
        categoriaB
      ) {

        return categoriaA.localeCompare(
          categoriaB
        );

      }


      return String(
        a.nombre ||
        ""
      ).localeCompare(
        String(
          b.nombre ||
          ""
        ),
        "es",
        {
          sensitivity: "base"
        }
      );

    }
  );


  const resultado = {
    ok: true,
    archivos,
    categorias,
    errores,
    totalArchivos:
      archivos.length,
    totalCategorias:
      categorias.length,
    desdeCache:
      false,
    generado:
      Utilities.formatDate(
        new Date(),
        Session.getScriptTimeZone(),
        "yyyy-MM-dd HH:mm:ss"
      )
  };


  // Hasta 6 horas. Si se fuerza la lectura se renueva.
  try {

    cache.put(
      claveCache,
      JSON.stringify(
        resultado
      ),
      21600
    );

  } catch(error) {

    console.warn(
      "No fue posible guardar el caché de cantos:",
      error
    );

  }


  return resultado;

}


// ======================================================
// EXTRAER ID DE CARPETA DE GOOGLE DRIVE
// ======================================================

function apiV2ExtraerIdCarpetaDrive(
  valor
) {

  const texto =
    String(
      valor ||
      ""
    ).trim();


  if (!texto) {

    return "";

  }


  let coincidencia =
    texto.match(
      /\/folders\/([A-Za-z0-9_-]+)/
    );


  if (
    coincidencia &&
    coincidencia[1]
  ) {

    return coincidencia[1];

  }


  coincidencia =
    texto.match(
      /[?&]id=([A-Za-z0-9_-]+)/
    );


  if (
    coincidencia &&
    coincidencia[1]
  ) {

    return coincidencia[1];

  }


  if (
    /^[A-Za-z0-9_-]{20,}$/.test(
      texto
    )
  ) {

    return texto;

  }


  return "";

}


// ======================================================
// RELACIONAR CATEGORÍA DE CANTO CON MOMENTO DE MISA
//
// Las categorías que no corresponden directamente a uno
// de los 11 momentos (Marianos, Adoración, Alabanza, etc.)
// regresan cadena vacía.
// ======================================================

function apiV2MomentoDesdeCategoriaCanto(
  nombreCategoria
) {

  const nombre =
    apiV2Normalizar(
      nombreCategoria
    );


  const reglas = [
    ["postcomunion", "Post-Comunion"],
    ["post-comunion", "Post-Comunion"],
    ["entrada", "Entrada"],
    ["kyrie", "Kyrie"],
    ["gloria", "Gloria"],
    ["salmo", "Salmo"],
    ["aleluya", "Aleluya"],
    ["ofertorio", "Ofertorio"],
    ["santo", "Santo"],
    ["cordero", "Cordero"],
    ["comunion", "Comunion"],
    ["salida", "Salida"]
  ];


  for (
    let i = 0;
    i < reglas.length;
    i++
  ) {

    if (
      nombre.includes(
        reglas[i][0]
      )
    ) {

      return reglas[i][1];

    }

  }


  return "";

}


// ======================================================
// PRUEBA MANUAL DE LECTURA DE CANTOS EN DRIVE
//
// Ejecutar desde Apps Script ANTES de publicar V2.4.
// La primera vez Google puede pedir autorización de Drive.
// ======================================================

function probarLecturaArchivosCantos() {

  const resultado =
    obtenerArchivosCantosAdminServidor(
      {},
      true
    );


  console.log(
    JSON.stringify(
      {
        ok: resultado.ok,
        totalCategorias:
          resultado.totalCategorias,
        totalArchivos:
          resultado.totalArchivos,
        errores:
          resultado.errores,
        muestra:
          resultado.archivos.slice(
            0,
            10
          )
      },
      null,
      2
    )
  );

}


// ======================================================
// CATÁLOGOS
// ======================================================

function apiV2ConstruirCatalogos(
  catalogoDB
) {

  const activos =
    catalogoDB.filter(
      fila =>
        apiV2EsActivo(
          fila.activo
        )
    );


  function obtenerGrupo(
    grupo
  ) {

    return activos

      .filter(
        fila =>
          apiV2Normalizar(
            fila.grupo
          ) ===
          apiV2Normalizar(
            grupo
          )
      )

      .sort(
        (a, b) => {

          const ordenA =
            Number(
              a.orden
            ) || 9999;


          const ordenB =
            Number(
              b.orden
            ) || 9999;


          return (
            ordenA -
            ordenB
          );

        }
      )

      .map(
        fila =>
          String(
            fila.valor || ""
          ).trim()
      )

      .filter(
        valor =>
          valor !== ""
      );

  }


  return {

    tiposEvento:
      obtenerGrupo(
        "TIPO_EVENTO"
      ),

    lugares:
      obtenerGrupo(
        "LUGAR"
      ),

    usosEsquema:
      obtenerGrupo(
        "USO_ESQUEMA"
      ),

    momentosMisa:
      obtenerGrupo(
        "MOMENTO_MISA"
      ),

    tiposEsquema:
      obtenerGrupo(
        "TIPO_ESQUEMA"
      )

  };

}


// ======================================================
// ALCANCE ADMINISTRATIVO
// ======================================================

function apiV2EsAdministradorGeneral(
  usuario
) {

  return (
    apiV2Normalizar(
      usuario &&
      usuario.rol ||
      ""
    ) ===
    "administrador general"
  );

}


function apiV2ObtenerAlcanceAdministrador(
  usuario
) {

  const esGeneral =
    apiV2EsAdministradorGeneral(
      usuario
    );


  return {

    esGeneral:
      esGeneral,

    alcance:
      esGeneral
        ? "GLOBAL"
        : "CORO",

    idCoro:
      esGeneral
        ? ""
        : String(
            usuario &&
            usuario.idCoro ||
            ""
          )
          .trim()

  };

}


// ======================================================
// AUTORIZAR EVENTO SEGÚN ALCANCE DEL ADMIN
// ======================================================

function apiV2ValidarAccesoEventoAdmin(
  hoja,
  fila,
  usuario
) {

  const columnas =
    obtenerColumnasMulticoroEventos(
      hoja
    );


  const idCoroEvento =
    String(
      hoja
        .getRange(
          fila,
          columnas.idCoro
        )
        .getDisplayValue() ||
      ""
    )
    .trim();


  const alcanceEvento =
    String(
      hoja
        .getRange(
          fila,
          columnas.alcance
        )
        .getDisplayValue() ||
      ""
    )
    .trim()
    .toUpperCase();


  const alcanceUsuario =
    apiV2ObtenerAlcanceAdministrador(
      usuario
    );


  if (
    alcanceUsuario.esGeneral
  ) {

    if (
      alcanceEvento !==
      "GLOBAL"
    ) {

      return {

        ok:
          false,

        error:
          "El Administrador General solo puede administrar eventos globales."

      };

    }


    return {

      ok:
        true,

      alcance:
        "GLOBAL",

      idCoro:
        ""

    };

  }


  if (
    alcanceEvento !==
      "CORO" ||
    idCoroEvento !==
      alcanceUsuario.idCoro
  ) {

    return {

      ok:
        false,

      error:
        "No tienes permiso para administrar este evento."

    };

  }


  return {

    ok:
      true,

    alcance:
      "CORO",

    idCoro:
      alcanceUsuario.idCoro

  };

}


// ======================================================
// VALIDAR ADMINISTRADOR
// ======================================================

function validarAdministrador(
  credential
) {

  if (!credential) {

    return {

      ok:
        false,

      error:
        "No se recibió la credencial de Google."

    };

  }


  try {

    // ==================================================
    // VALIDAR TOKEN CON GOOGLE
    // ==================================================

    const url =
      "https://oauth2.googleapis.com/tokeninfo?id_token=" +
      encodeURIComponent(
        credential
      );


    const respuesta =
      UrlFetchApp.fetch(

        url,

        {

          muteHttpExceptions:
            true

        }

      );


    if (
      respuesta.getResponseCode() !==
      200
    ) {

      return {

        ok:
          false,

        error:
          "La sesión de Google no es válida o expiró."

      };

    }


    const googleUsuario =
      JSON.parse(
        respuesta.getContentText()
      );


    // ==================================================
    // VALIDAR CLIENT ID
    // ==================================================

    if (
      String(
        googleUsuario.aud || ""
      ) !==
      APPCORUS_CONFIG.GOOGLE_CLIENT_ID
    ) {

      return {

        ok:
          false,

        error:
          "La credencial no pertenece a AppCorus."

      };

    }


    // ==================================================
    // CORREO VERIFICADO
    // ==================================================

    if (
      String(
        googleUsuario.email_verified
      )
      .toLowerCase() !==
      "true"
    ) {

      return {

        ok:
          false,

        error:
          "La cuenta de Google no está verificada."

      };

    }


    const email =
      String(
        googleUsuario.email || ""
      )
      .trim()
      .toLowerCase();


    if (!email) {

      return {

        ok:
          false,

        error:
          "Google no proporcionó un correo."

      };

    }


    // ==================================================
    // BUSCAR ADMIN
    // ==================================================

    const db =
      obtenerBaseDatos();


    const usuarios =
      apiV2LeerTabla(

        db,

        APPCORUS_CONFIG
          .HOJAS
          .USUARIOS_ADMIN

      );


    const usuario =
      usuarios.find(
        fila =>

          String(
            fila.email || ""
          )
          .trim()
          .toLowerCase() ===
          email

          &&

          apiV2EsActivo(
            fila.activo
          )
      );


    if (!usuario) {

      return {

        ok:
          false,

        error:
          "Esta cuenta no tiene acceso a Administración."

      };

    }


    // ==================================================
    // ALCANCE DEL ADMIN
    // ==================================================

    const rol =
      String(
        usuario.rol || ""
      )
      .trim();


    const esAdminGeneral =
      apiV2Normalizar(
        rol
      ) ===
      "administrador general";


    let idCoro =
      "";


    let nombreCoro =
      "";


    if (
      esAdminGeneral
    ) {

      /*
         El Administrador General no pertenece a un coro:
         su alcance administrativo es exclusivamente GLOBAL.
      */
      idCoro =
        "";

      nombreCoro =
        "Eventos globales";

    }
    else {

      idCoro =
        String(
          usuario.id_coro || ""
        )
        .trim();


      const coros =
        apiV2LeerTabla(

          db,

          APPCORUS_CONFIG
            .HOJAS
            .COROS

        );


      const coro =
        coros.find(
          fila =>

            String(
              fila.id_coro || ""
            )
            .trim() ===
            idCoro

            &&

            apiV2EsActivo(
              fila.activo
            )
        );


      if (!coro) {

        return {

          ok:
            false,

          error:
            "El coro asociado al usuario no está disponible."

        };

      }


      nombreCoro =
        coro.nombre_coro ||
        "";

    }


    // ==================================================
    // USUARIO AUTORIZADO
    // ==================================================

    return {

      ok:
        true,

      usuario: {

        idUsuario:
          usuario.id_usuario ||
          "",

        email:
          email,

        nombre:
          usuario.nombre ||
          googleUsuario.name ||
          "",

        rol:
          rol,

        idCoro:
          idCoro,

        nombreCoro:
          nombreCoro,

        alcance:
          esAdminGeneral
            ? "GLOBAL"
            : "CORO",

        esAdminGeneral:
          esAdminGeneral

      }

    };


  } catch(error) {

    console.error(
      "Error validarAdministrador:",
      error
    );


    return {

      ok:
        false,

      error:
        "No fue posible validar la cuenta."

    };

  }

}


// ======================================================
// COLUMNA ESTADO DE EVENTOS
// APPCORUS V3.6
//
// Crea la columna "estado" si todavía no existe y completa
// filas antiguas como "Programado". Así la migración es
// automática y no obliga a modificar manualmente la hoja.
// ======================================================

function asegurarColumnaEstadoEventos(
  hoja
) {

  const ultimaColumna =
    Math.max(
      hoja.getLastColumn(),
      8
    );


  const encabezados =
    hoja
      .getRange(
        1,
        1,
        1,
        ultimaColumna
      )
      .getDisplayValues()[0]
      .map(
        valor =>
          apiV2Normalizar(
            valor
          )
      );


  let indice =
    encabezados.indexOf(
      "estado"
    );


  let columnaEstado;


  if (
    indice === -1
  ) {

    columnaEstado =
      ultimaColumna + 1;


    hoja
      .getRange(
        1,
        columnaEstado
      )
      .setValue(
        "estado"
      );

  } else {

    columnaEstado =
      indice + 1;

  }


  const ultimaFila =
    hoja.getLastRow();


  if (
    ultimaFila >= 2
  ) {

    const cantidadFilas =
      ultimaFila - 1;


    const ids =
      hoja
        .getRange(
          2,
          1,
          cantidadFilas,
          1
        )
        .getDisplayValues()
        .flat();


    const rangoEstado =
      hoja.getRange(
        2,
        columnaEstado,
        cantidadFilas,
        1
      );


    const estados =
      rangoEstado.getValues();


    let huboCambios =
      false;


    estados.forEach(
      (fila, indiceFila) => {

        const tieneEvento =
          Boolean(
            String(
              ids[indiceFila] || ""
            ).trim()
          );


        const estadoActual =
          String(
            fila[0] || ""
          ).trim();


        if (
          tieneEvento &&
          !estadoActual
        ) {

          fila[0] =
            "Programado";

          huboCambios =
            true;

        }
        else if (
          !tieneEvento &&
          estadoActual
        ) {

          /*
             Una fila sin id_evento no es un evento.
             Limpiamos valores "Programado" que hayan quedado
             en filas vacías de la tabla.
          */
          fila[0] =
            "";

          huboCambios =
            true;

        }

      }
    );


    if (
      huboCambios
    ) {

      rangoEstado.setValues(
        estados
      );

    }

  }


  return columnaEstado;

}


// ======================================================
// BUSCAR FILA DE EVENTO
// ======================================================

function buscarFilaEventoPorId(
  hoja,
  idEvento
) {

  const id =
    String(
      idEvento || ""
    ).trim();


  if (
    !id ||
    hoja.getLastRow() < 2
  ) {

    return 0;

  }


  const ids =
    hoja
      .getRange(
        2,
        1,
        hoja.getLastRow() - 1,
        1
      )
      .getDisplayValues()
      .flat();


  const indice =
    ids.findIndex(
      valor =>
        String(
          valor || ""
        ).trim() ===
        id
    );


  return (
    indice === -1
      ? 0
      : indice + 2
  );

}


// ======================================================
// COLUMNAS MULTI-CORO DE EVENTOS
// ======================================================

function obtenerColumnasMulticoroEventos(
  hoja
) {

  const ultimaColumna =
    Math.max(
      hoja.getLastColumn(),
      11
    );


  const encabezados =
    hoja
      .getRange(
        1,
        1,
        1,
        ultimaColumna
      )
      .getValues()[0]
      .map(
        valor =>
          String(
            valor || ""
          )
          .trim()
          .toLowerCase()
      );


  const indiceIdCoro =
    encabezados.indexOf(
      "id_coro"
    );


  const indiceAlcance =
    encabezados.indexOf(
      "alcance"
    );


  if (
    indiceIdCoro === -1 ||
    indiceAlcance === -1
  ) {

    throw new Error(
      'La hoja Eventos debe contener las columnas "id_coro" y "alcance".'
    );

  }


  return {

    idCoro:
      indiceIdCoro + 1,

    alcance:
      indiceAlcance + 1

  };

}


// ======================================================
// SIGUIENTE FILA REAL DE EVENTO
// ======================================================

function obtenerSiguienteFilaEvento(
  hoja
) {

  const ultimaFilaVisible =
    Math.max(
      hoja.getLastRow(),
      2
    );


  const cantidad =
    ultimaFilaVisible - 1;


  if (
    cantidad <= 0
  ) {

    return 2;

  }


  const ids =
    hoja
      .getRange(
        2,
        1,
        cantidad,
        1
      )
      .getDisplayValues()
      .flat();


  let ultimaFilaConEvento =
    1;


  ids.forEach(
    (valor, indice) => {

      if (
        String(
          valor || ""
        ).trim()
      ) {

        ultimaFilaConEvento =
          indice + 2;

      }

    }
  );


  return (
    ultimaFilaConEvento +
    1
  );

}


// ======================================================
// CREAR EVENTO
// ======================================================
//
// Eventos:
//
// A id_evento
// B fecha
// C hora
// D tipo
// E descripcion
// F lugar
// G referencia
// H activo
// I estado (se crea automáticamente si no existe)
// J id_coro
// K alcance
//
// En esta primera etapa:
// - El coordinador NO selecciona manualmente el coro.
// - id_coro se obtiene de la sesión validada.
// - alcance se guarda como "CORO".
//
// ======================================================

function crearEventoAdmin(
  evento,
  usuario
) {

  if (!evento) {

    return {

      ok:
        false,

      error:
        "No se recibieron datos del evento."

    };

  }


  const alcanceUsuario =
    apiV2ObtenerAlcanceAdministrador(
      usuario
    );


  const idCoroEvento =
    alcanceUsuario.esGeneral
      ? ""
      : alcanceUsuario.idCoro;


  const alcanceEvento =
    alcanceUsuario.esGeneral
      ? "GLOBAL"
      : "CORO";


  if (
    !alcanceUsuario.esGeneral &&
    !idCoroEvento
  ) {

    return {

      ok:
        false,

      error:
        "El usuario no tiene un coro asignado."

    };

  }


  const fecha =
    convertirFechaISOFormulario(
      evento.fecha
    );


  if (!fecha) {

    return {

      ok:
        false,

      error:
        "La fecha no es válida."

    };

  }


  const hora =
    convertirHoraFormulario(
      evento.hora
    );


  if (!hora) {

    return {

      ok:
        false,

      error:
        "La hora no es válida."

    };

  }


  const tipo =
    String(
      evento.tipo || ""
    ).trim();


  const descripcion =
    String(
      evento.descripcion || ""
    ).trim();


  const lugar =
    String(
      evento.lugar || ""
    ).trim();


  const referencia =
    String(
      evento.referencia || ""
    ).trim();


  if (!tipo) {

    return {

      ok:
        false,

      error:
        "Selecciona el tipo de evento."

    };

  }


  if (!descripcion) {

    return {

      ok:
        false,

      error:
        "Escribe una descripción."

    };

  }


  // ==================================================
  // VALIDAR TIPO CONTRA CATÁLOGO
  // ==================================================

  if (
    !valorExisteEnCatalogo(
      "TIPO_EVENTO",
      tipo
    )
  ) {

    return {

      ok:
        false,

      error:
        "El tipo de evento no existe en el catálogo."

    };

  }


  // ==================================================
  // VALIDAR LUGAR CONTRA CATÁLOGO
  // ==================================================

  if (
    lugar &&
    !valorExisteEnCatalogo(
      "LUGAR",
      lugar
    )
  ) {

    return {

      ok:
        false,

      error:
        "La ubicación seleccionada no existe en el catálogo."

    };

  }


  const db =
    obtenerBaseDatos();


  const hoja =
    db.getSheetByName(
      APPCORUS_CONFIG
        .HOJAS
        .EVENTOS
    );


  if (!hoja) {

    throw new Error(
      "No existe la hoja Eventos."
    );

  }


  const lock =
    LockService
      .getDocumentLock();


  try {

    lock.waitLock(
      10000
    );


    const columnaEstado =
      asegurarColumnaEstadoEventos(
        hoja
      );


    const columnasMulticoro =
      obtenerColumnasMulticoroEventos(
        hoja
      );


    const idEvento =
      generarSiguienteId(
        hoja,
        CONFIG_IDS.eventos
      );


    const ultimaFila =
      obtenerSiguienteFilaEvento(
        hoja
      );


    /*
       No usamos appendRow().
       La hoja Eventos está usando una Tabla de Google Sheets y puede
       contener filas visualmente vacías con formato/valores auxiliares.
       Escribimos directamente en la siguiente fila que no tenga
       id_evento.
    */
    hoja
      .getRange(
        ultimaFila,
        1,
        1,
        8
      )
      .setValues([[

        idEvento,
        fecha,
        hora,
        tipo,
        descripcion,
        lugar,
        referencia,
        evento.activo !== false

      ]]);


    hoja
      .getRange(
        ultimaFila,
        columnaEstado
      )
      .setValue(
        "Programado"
      );


    hoja
      .getRange(
        ultimaFila,
        columnasMulticoro.idCoro
      )
      .setValue(
        idCoroEvento
      );


    hoja
      .getRange(
        ultimaFila,
        columnasMulticoro.alcance
      )
      .setValue(
        alcanceEvento
      );


    hoja
      .getRange(
        ultimaFila,
        2
      )
      .setNumberFormat(
        "dd/MM/yyyy"
      );


    hoja
      .getRange(
        ultimaFila,
        3
      )
      .setNumberFormat(
        "HH:mm"
      );


    console.log(
      "Evento creado:",
      idEvento,
      usuario.email,
      idCoroEvento,
      alcanceEvento
    );


    return {

      ok:
        true,

      mensaje:
        "Evento creado correctamente.",

      idEvento:
        idEvento,

      idCoro:
        idCoroEvento,

      alcance:
        alcanceEvento

    };


  } finally {

    try {

      lock.releaseLock();

    } catch(error) {

      // Ignorar

    }

  }

}


// ======================================================
// EDITAR EVENTO
// ======================================================

function editarEventoAdminServidor(
  evento,
  usuario
) {

  if (
    !evento ||
    !evento.idEvento
  ) {

    return {

      ok:
        false,

      error:
        "No se recibió el ID del evento."

    };

  }


  const fecha =
    convertirFechaISOFormulario(
      evento.fecha
    );


  const hora =
    convertirHoraFormulario(
      evento.hora
    );


  if (
    !fecha ||
    !hora
  ) {

    return {

      ok:
        false,

      error:
        "Fecha u hora inválida."

    };

  }


  const tipo =
    String(
      evento.tipo || ""
    ).trim();


  const descripcion =
    String(
      evento.descripcion || ""
    ).trim();


  const lugar =
    String(
      evento.lugar || ""
    ).trim();


  const referencia =
    String(
      evento.referencia || ""
    ).trim();


  if (!tipo) {

    return {

      ok:
        false,

      error:
        "Selecciona el tipo de evento."

    };

  }


  if (!descripcion) {

    return {

      ok:
        false,

      error:
        "Escribe una descripción."

    };

  }


  if (
    !valorExisteEnCatalogo(
      "TIPO_EVENTO",
      tipo
    )
  ) {

    return {

      ok:
        false,

      error:
        "El tipo de evento no existe en el catálogo."

    };

  }


  if (
    lugar &&
    !valorExisteEnCatalogo(
      "LUGAR",
      lugar
    )
  ) {

    return {

      ok:
        false,

      error:
        "La ubicación seleccionada no existe en el catálogo."

    };

  }


  const db =
    obtenerBaseDatos();


  const hoja =
    db.getSheetByName(
      APPCORUS_CONFIG
        .HOJAS
        .EVENTOS
    );


  if (!hoja) {

    return {

      ok:
        false,

      error:
        "No existe la hoja Eventos."

    };

  }


  const columnaEstado =
    asegurarColumnaEstadoEventos(
      hoja
    );


  const fila =
    buscarFilaEventoPorId(
      hoja,
      evento.idEvento
    );


  if (
    !fila
  ) {

    return {

      ok:
        false,

      error:
        "No se encontró el evento."

    };

  }


  const accesoEvento =
    apiV2ValidarAccesoEventoAdmin(
      hoja,
      fila,
      usuario
    );


  if (
    !accesoEvento.ok
  ) {

    return accesoEvento;

  }


  const estadoActual =
    apiV2NormalizarEstadoEvento(
      hoja
        .getRange(
          fila,
          columnaEstado
        )
        .getValue()
    );


  const estadoNuevo =
    Object.prototype
      .hasOwnProperty
      .call(
        evento,
        "estado"
      )

      ? apiV2NormalizarEstadoEvento(
          evento.estado
        )

      : estadoActual;


  hoja
    .getRange(
      fila,
      2,
      1,
      7
    )
    .setValues([[

      fecha,
      hora,
      tipo,
      descripcion,
      lugar,
      referencia,
      evento.activo !== false

    ]]);


  hoja
    .getRange(
      fila,
      columnaEstado
    )
    .setValue(
      estadoNuevo
    );


  hoja
    .getRange(
      fila,
      2
    )
    .setNumberFormat(
      "dd/MM/yyyy"
    );


  hoja
    .getRange(
      fila,
      3
    )
    .setNumberFormat(
      "HH:mm"
    );


  console.log(
    "Evento actualizado:",
    evento.idEvento,
    usuario.email
  );


  return {

    ok:
      true,

    mensaje:
      "Evento actualizado correctamente.",

    idEvento:
      evento.idEvento

  };

}


// ======================================================
// CAMBIAR ESTADO DE EVENTO
// APPCORUS V3.6
//
// Esta función será también el punto de enganche para las
// notificaciones push. Por ahora solamente cambia el estado.
// ======================================================

function cambiarEstadoEventoAdminServidor(
  idEvento,
  estado,
  activo,
  usuario
) {

  const id =
    String(
      idEvento || ""
    ).trim();


  if (!id) {

    return {

      ok:
        false,

      error:
        "No se recibió el ID del evento."

    };

  }


  const db =
    obtenerBaseDatos();


  const hoja =
    db.getSheetByName(
      APPCORUS_CONFIG
        .HOJAS
        .EVENTOS
    );


  if (!hoja) {

    return {

      ok:
        false,

      error:
        "No existe la hoja Eventos."

    };

  }


  const lock =
    LockService
      .getDocumentLock();


  try {

    lock.waitLock(
      10000
    );


    const columnaEstado =
      asegurarColumnaEstadoEventos(
        hoja
      );


    const fila =
      buscarFilaEventoPorId(
        hoja,
        id
      );


    if (!fila) {

      return {

        ok:
          false,

        error:
          "No se encontró el evento."

      };

    }


    const accesoEvento =
      apiV2ValidarAccesoEventoAdmin(
        hoja,
        fila,
        usuario
      );


    if (
      !accesoEvento.ok
    ) {

      return accesoEvento;

    }


    const estadoNuevo =
      apiV2NormalizarEstadoEvento(
        estado
      );


    hoja
      .getRange(
        fila,
        columnaEstado
      )
      .setValue(
        estadoNuevo
      );


    hoja
      .getRange(
        fila,
        8
      )
      .setValue(
        activo !== false
      );


    console.log(
      "Estado de evento actualizado:",
      id,
      estadoNuevo,
      usuario &&
      usuario.email ||
      ""
    );


    return {

      ok:
        true,

      idEvento:
        id,

      estado:
        estadoNuevo,

      activo:
        activo !== false

    };


  } finally {

    try {

      lock.releaseLock();

    } catch(error) {

      // Ignorar

    }

  }

}


// ======================================================
// CANCELAR EVENTO
// ======================================================

function cancelarEventoAdminServidor(
  idEvento,
  usuario
) {

  return cambiarEstadoEventoAdminServidor(

    idEvento,
    "Cancelado",
    true,
    usuario

  );

}


// ======================================================
// RESTAURAR EVENTO
// ======================================================

function restaurarEventoAdminServidor(
  idEvento,
  usuario
) {

  return cambiarEstadoEventoAdminServidor(

    idEvento,
    "Programado",
    true,
    usuario

  );

}


// ======================================================
// ELIMINAR EVENTO
//
// La eliminación sigue siendo lógica: activo = false.
// No debe disparar notificaciones push.
// ======================================================

function eliminarEventoAdminServidor(
  idEvento,
  usuario
) {

  return cambiarEstadoEventoAdminServidor(

    idEvento,
    "Eliminado",
    false,
    usuario

  );

}


// ======================================================
// CREAR NUEVA UBICACIÓN
//
// Catalogo:
//
// A id_catalogo
// B grupo
// C valor
// D orden
// E activo
//
// ======================================================

function crearLugarAdmin(
  nombreLugar,
  usuario
) {

  const valor =
    String(
      nombreLugar || ""
    )
    .trim();


  if (!valor) {

    return {

      ok:
        false,

      error:
        "Escribe el nombre de la nueva ubicación."

    };

  }


  if (
    valor.length > 120
  ) {

    return {

      ok:
        false,

      error:
        "El nombre de la ubicación es demasiado largo."

    };

  }


  const db =
    obtenerBaseDatos();


  const hoja =
    db.getSheetByName(
      APPCORUS_CONFIG
        .HOJAS
        .CATALOGO
    );


  if (!hoja) {

    return {

      ok:
        false,

      error:
        "No existe la hoja Catalogo."

    };

  }


  const lock =
    LockService
      .getDocumentLock();


  try {

    lock.waitLock(
      10000
    );


    // ==================================================
    // VOLVER A LEER DENTRO DEL LOCK
    //
    // Así evitamos que dos usuarios creen el mismo
    // lugar al mismo tiempo.
    // ==================================================

    const catalogo =
      apiV2LeerTabla(

        db,

        APPCORUS_CONFIG
          .HOJAS
          .CATALOGO

      );


    const normalizado =
      apiV2Normalizar(
        valor
      );


    const existente =
      catalogo.find(
        fila =>

          apiV2Normalizar(
            fila.grupo
          ) ===
          "lugar"

          &&

          apiV2Normalizar(
            fila.valor
          ) ===
          normalizado
      );


    // ==================================================
    // YA EXISTE
    // ==================================================

    if (existente) {

      return {

        ok:
          true,

        existente:
          true,

        idCatalogo:
          existente.id_catalogo ||
          "",

        lugar:
          String(
            existente.valor ||
            valor
          ).trim(),

        mensaje:
          "La ubicación ya existe en el catálogo."

      };

    }


    // ==================================================
    // SIGUIENTE ORDEN
    // ==================================================

    const lugares =
      catalogo.filter(
        fila =>
          apiV2Normalizar(
            fila.grupo
          ) ===
          "lugar"
      );


    let mayorOrden =
      0;


    lugares.forEach(
      fila => {

        const orden =
          Number(
            fila.orden
          ) || 0;


        if (
          orden >
          mayorOrden
        ) {

          mayorOrden =
            orden;

        }

      }
    );


    const nuevoOrden =
      mayorOrden + 1;


    // ==================================================
    // NUEVO ID
    // ==================================================

    const idCatalogo =
      generarSiguienteId(
        hoja,
        CONFIG_IDS.catalogo
      );


    // ==================================================
    // GUARDAR
    // ==================================================

    hoja.appendRow([

      idCatalogo,
      "LUGAR",
      valor,
      nuevoOrden,
      true

    ]);


    console.log(
      "Nueva ubicación creada:",
      idCatalogo,
      valor,
      usuario.email
    );


    return {

      ok:
        true,

      existente:
        false,

      idCatalogo:
        idCatalogo,

      lugar:
        valor,

      mensaje:
        "Ubicación agregada correctamente."

    };


  } finally {

    try {

      lock.releaseLock();

    } catch(error) {

      // Ignorar

    }

  }

}


// ======================================================
// COMPROBAR VALOR EN CATÁLOGO
// ======================================================

function valorExisteEnCatalogo(
  grupo,
  valor
) {

  const texto =
    String(
      valor || ""
    ).trim();


  if (!texto) {

    return false;

  }


  const db =
    obtenerBaseDatos();


  const catalogo =
    apiV2LeerTabla(

      db,

      APPCORUS_CONFIG
        .HOJAS
        .CATALOGO

    );


  return catalogo.some(
    fila =>

      apiV2EsActivo(
        fila.activo
      )

      &&

      apiV2Normalizar(
        fila.grupo
      ) ===
      apiV2Normalizar(
        grupo
      )

      &&

      apiV2Normalizar(
        fila.valor
      ) ===
      apiV2Normalizar(
        texto
      )
  );

}


// ======================================================
// AUTORIZAR SERVICIOS ADMIN
//
// Solo necesitas ejecutarla manualmente cuando
// Apps Script vuelva a pedir permisos.
// ======================================================

function autorizarServiciosAdmin() {

  const respuesta =
    UrlFetchApp.fetch(

      "https://www.googleapis.com/oauth2/v3/certs",

      {

        muteHttpExceptions:
          true

      }

    );


  console.log(

    "Servicios Admin autorizados. HTTP: " +

    respuesta.getResponseCode()

  );

}


// ======================================================
// LEER HOJA COMO TABLA
// ======================================================

function apiV2LeerTabla(
  spreadsheet,
  nombreHoja
) {

  const hoja =
    spreadsheet.getSheetByName(
      nombreHoja
    );


  if (!hoja) {

    throw new Error(
      'No existe la hoja "' +
      nombreHoja +
      '".'
    );

  }


  const ultimaColumna =
    Math.max(
      hoja.getLastColumn(),
      1
    );


  const encabezados =
    hoja
      .getRange(
        1,
        1,
        1,
        ultimaColumna
      )
      .getValues()[0]
      .map(
        encabezado =>
          String(
            encabezado ||
            ""
          )
          .trim()
          .toLowerCase()
      );


  const ultimaFilaFisica =
    hoja.getLastRow();


  if (
    ultimaFilaFisica < 2
  ) {

    return [];

  }


  // Las hojas de AppCorus pueden tener checkboxes / validaciones
  // muy abajo. Primero revisamos sólo la columna A y después
  // leemos únicamente hasta el último ID real.
  const ids =
    hoja
      .getRange(
        2,
        1,
        ultimaFilaFisica - 1,
        1
      )
      .getDisplayValues();


  let ultimaFilaReal = 1;


  for (
    let i = ids.length - 1;
    i >= 0;
    i--
  ) {

    if (
      String(
        ids[i][0] ||
        ""
      ).trim() !== ""
    ) {

      ultimaFilaReal =
        i + 2;

      break;

    }

  }


  if (
    ultimaFilaReal < 2
  ) {

    return [];

  }


  const valores =
    hoja
      .getRange(
        2,
        1,
        ultimaFilaReal - 1,
        ultimaColumna
      )
      .getValues();


  return valores
    .filter(
      fila =>
        String(
          fila[0] ||
          ""
        ).trim() !== ""
    )
    .map(
      fila => {

        const registro =
          {};


        encabezados.forEach(
          (
            encabezado,
            indice
          ) => {

            if (!encabezado) {

              return;

            }


            registro[
              encabezado
            ] =
              fila[indice];

          }
        );


        return registro;

      }
    );

}


// ======================================================
// CREAR MAPA POR ID
// ======================================================

function apiV2CrearMapa(
  registros,
  campoId
) {

  const mapa =
    {};


  registros.forEach(
    registro => {

      const id =
        String(
          registro[campoId] ||
          ""
        )
        .trim();


      if (id) {

        mapa[id] =
          registro;

      }

    }
  );


  return mapa;

}


// ======================================================
// VALIDAR ACTIVO
// ======================================================

function apiV2EsActivo(
  valor
) {

  if (
    valor === true ||
    valor === 1
  ) {

    return true;

  }


  const texto =
    String(
      valor
    )
    .trim()
    .toLowerCase();


  return (

    texto === "true" ||
    texto === "1" ||
    texto === "si" ||
    texto === "sí"

  );

}


// ======================================================
// NORMALIZAR TEXTO
//
// Celebración → celebracion
// Casa de Juan → casa de juan
// ======================================================

function apiV2Normalizar(
  texto
) {

  return String(
    texto || ""
  )

    .trim()

    .toLowerCase()

    .normalize(
      "NFD"
    )

    .replace(
      /[\u0300-\u036f]/g,
      ""
    )

    .replace(
      /\s+/g,
      " "
    );

}


// ======================================================
// ESTADO DE EVENTO
// APPCORUS V3.6
//
// Valores públicos:
//   Programado
//   Cancelado
//   Eliminado
//
// Las filas antiguas sin estado se consideran Programado.
// ======================================================

function apiV2NormalizarEstadoEvento(
  valor
) {

  const estado =
    apiV2Normalizar(
      valor
    );


  if (
    estado ===
    "cancelado"
  ) {

    return "Cancelado";

  }


  if (
    estado ===
    "eliminado"
  ) {

    return "Eliminado";

  }


  return "Programado";

}


// ======================================================
// FECHA VISIBLE
// ======================================================

function apiV2FechaVisible(
  fecha
) {

  const fechaObj =
    apiV2ConvertirFecha(
      fecha
    );


  if (!fechaObj) {

    return "";

  }


  const meses = [

    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre"

  ];


  return (

    String(
      fechaObj.getDate()
    )
    .padStart(
      2,
      "0"
    )

    +

    " de "

    +

    meses[
      fechaObj.getMonth()
    ]

  );

}


// ======================================================
// FECHA ISO
// ======================================================

function apiV2FechaISO(
  fecha
) {

  const fechaObj =
    apiV2ConvertirFecha(
      fecha
    );


  if (!fechaObj) {

    return "";

  }


  return Utilities.formatDate(

    fechaObj,

    Session
      .getScriptTimeZone(),

    "yyyy-MM-dd"

  );

}


// ======================================================
// OBTENER AÑO
// ======================================================

function apiV2ObtenerAnio(
  fecha
) {

  const fechaObj =
    apiV2ConvertirFecha(
      fecha
    );


  if (!fechaObj) {

    return null;

  }


  return fechaObj
    .getFullYear();

}


// ======================================================
// HORA VISIBLE
// ======================================================

function apiV2HoraVisible(
  hora
) {

  if (
    hora === "" ||
    hora === null
  ) {

    return "";

  }


  if (
    Object.prototype
      .toString
      .call(
        hora
      ) ===
    "[object Date]"
  ) {

    return Utilities.formatDate(

      hora,

      Session
        .getScriptTimeZone(),

      "HH:mm"

    );

  }


  return String(
    hora
  )
  .trim()
  .substring(
    0,
    5
  );

}


// ======================================================
// CONVERTIR FECHA
// ======================================================

function apiV2ConvertirFecha(
  fecha
) {

  if (
    Object.prototype
      .toString
      .call(
        fecha
      ) ===
    "[object Date]"
  ) {

    if (
      !isNaN(
        fecha.getTime()
      )
    ) {

      return fecha;

    }

  }


  if (fecha) {

    const intento =
      new Date(
        fecha
      );


    if (
      !isNaN(
        intento.getTime()
      )
    ) {

      return intento;

    }

  }


  return null;

}


// ======================================================
// COMPARAR EVENTOS
// ======================================================

function apiV2CompararEventos(
  a,
  b
) {

  const fechaA =
    apiV2FechaHoraEvento(
      a
    );


  const fechaB =
    apiV2FechaHoraEvento(
      b
    );


  return (
    fechaA.getTime() -
    fechaB.getTime()
  );

}


// ======================================================
// FECHA + HORA EVENTO
// ======================================================

function apiV2FechaHoraEvento(
  evento
) {

  const fecha =
    apiV2ConvertirFecha(
      evento.fecha
    );


  if (!fecha) {

    return new Date(
      9999,
      0,
      1
    );

  }


  const resultado =
    new Date(

      fecha.getFullYear(),
      fecha.getMonth(),
      fecha.getDate(),

      0,
      0,
      0,
      0

    );


  const hora =
    evento.hora;


  if (
    Object.prototype
      .toString
      .call(
        hora
      ) ===
    "[object Date]"
  ) {

    resultado.setHours(

      hora.getHours(),
      hora.getMinutes(),
      0,
      0

    );

  } else {

    const partes =
      String(
        hora || ""
      )
      .split(
        ":"
      );


    if (
      partes.length >= 2
    ) {

      resultado.setHours(

        Number(
          partes[0]
        ) || 0,

        Number(
          partes[1]
        ) || 0,

        0,
        0

      );

    }

  }


  return resultado;

}


// ======================================================
// ISO → DATE
// ======================================================

function apiV2FechaDesdeISO(
  fechaISO
) {

  if (!fechaISO) {

    return new Date(
      9999,
      0,
      1
    );

  }


  const partes =
    String(
      fechaISO
    )
    .split(
      "-"
    );


  if (
    partes.length !== 3
  ) {

    return new Date(
      9999,
      0,
      1
    );

  }


  return new Date(

    Number(
      partes[0]
    ),

    Number(
      partes[1]
    ) - 1,

    Number(
      partes[2]
    )

  );

}


// ======================================================
// FECHA FORMULARIO
//
// yyyy-MM-dd
// ======================================================

function convertirFechaISOFormulario(
  valor
) {

  const texto =
    String(
      valor || ""
    )
    .trim();


  const partes =
    texto.split(
      "-"
    );


  if (
    partes.length !== 3
  ) {

    return null;

  }


  const anio =
    Number(
      partes[0]
    );


  const mes =
    Number(
      partes[1]
    );


  const dia =
    Number(
      partes[2]
    );


  if (
    !anio ||
    !mes ||
    !dia
  ) {

    return null;

  }


  const fecha =
    new Date(

      anio,
      mes - 1,
      dia

    );


  if (
    fecha.getFullYear() !==
      anio ||

    fecha.getMonth() !==
      mes - 1 ||

    fecha.getDate() !==
      dia
  ) {

    return null;

  }


  return fecha;

}


// ======================================================
// HORA FORMULARIO
//
// HH:mm
// ======================================================

function convertirHoraFormulario(
  valor
) {

  const texto =
    String(
      valor || ""
    )
    .trim();


  const partes =
    texto.split(
      ":"
    );


  if (
    partes.length < 2
  ) {

    return null;

  }


  const horas =
    Number(
      partes[0]
    );


  const minutos =
    Number(
      partes[1]
    );


  if (

    isNaN(horas) ||
    isNaN(minutos) ||

    horas < 0 ||
    horas > 23 ||

    minutos < 0 ||
    minutos > 59

  ) {

    return null;

  }


  return new Date(

    1899,
    11,
    30,

    horas,
    minutos,

    0,
    0

  );

}

// ======================================================
// APPCORUS V3.7.6
// CORRECCIÓN ADMIN ESQUEMAS MULTI-CORO
// ======================================================
//
// Regla:
// - Coordinador: solo esquemas cuyo evento principal
//   sea CORO y pertenezca a su idCoro.
// - Administrador General: solo esquemas cuyo evento
//   principal sea GLOBAL.
//
// El esquema hereda el alcance de su evento principal.
// ======================================================

function apiV2ObtenerEventosPermitidosAdmin(
  usuario
) {

  const db =
    SpreadsheetApp.openById(
      APPCORUS_CONFIG.SPREADSHEET_ID
    );


  const eventos =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.EVENTOS
    );


  const alcanceUsuario =
    apiV2ObtenerAlcanceAdministrador(
      usuario
    );


  return eventos.filter(
    evento => {

      const alcance =
        String(
          evento.alcance || ""
        )
        .trim()
        .toUpperCase();


      const idCoro =
        String(
          evento.id_coro || ""
        )
        .trim();


      if (
        alcanceUsuario.esGeneral
      ) {

        return (
          alcance ===
          "GLOBAL"
        );

      }


      return (
        alcance ===
          "CORO"
        &&
        idCoro ===
          alcanceUsuario.idCoro
      );

    }
  );

}


function apiV2CrearSetEventosPermitidosAdmin(
  usuario
) {

  const permitidos =
    {};


  apiV2ObtenerEventosPermitidosAdmin(
    usuario
  )
  .forEach(
    evento => {

      const idEvento =
        String(
          evento.id_evento || ""
        )
        .trim();


      if (idEvento) {

        permitidos[
          idEvento
        ] = true;

      }

    }
  );


  return permitidos;

}


function apiV2ValidarEventoParaEsquemaAdmin(
  idEvento,
  usuario
) {

  const id =
    String(
      idEvento || ""
    )
    .trim();


  if (!id) {

    return {

      ok:
        false,

      error:
        "Selecciona el evento al que pertenece el esquema."

    };

  }


  const permitidos =
    apiV2CrearSetEventosPermitidosAdmin(
      usuario
    );


  if (
    !permitidos[id]
  ) {

    return {

      ok:
        false,

      error:
        apiV2EsAdministradorGeneral(
          usuario
        )
          ? "El Administrador General solo puede crear o modificar esquemas de eventos globales."
          : "Solo puedes crear o modificar esquemas de eventos de tu coro."

    };

  }


  return {

    ok:
      true,

    idEvento:
      id

  };

}


function apiV2ObtenerIdEventoDeEsquemaAdmin(
  idEsquema
) {

  const id =
    String(
      idEsquema || ""
    )
    .trim();


  if (!id) {

    return "";

  }


  const db =
    SpreadsheetApp.openById(
      APPCORUS_CONFIG.SPREADSHEET_ID
    );


  const relaciones =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.RELACIONES
    )
    .filter(
      relacion =>
        String(
          relacion.id_esquema || ""
        )
        .trim() ===
          id
        &&
        apiV2EsActivo(
          relacion.activo
        )
    );


  const celebracion =
    relaciones.find(
      relacion =>
        apiV2Normalizar(
          relacion.uso
        ) ===
        "celebracion"
    );


  const relacion =
    celebracion ||
    relaciones[0] ||
    null;


  return relacion
    ? String(
        relacion.id_evento || ""
      )
      .trim()
    : "";

}


function apiV2ValidarAccesoEsquemaAdmin(
  idEsquema,
  usuario
) {

  const idEvento =
    apiV2ObtenerIdEventoDeEsquemaAdmin(
      idEsquema
    );


  if (!idEvento) {

    return {

      ok:
        false,

      error:
        "No fue posible determinar el evento asociado al esquema."

    };

  }


  return apiV2ValidarEventoParaEsquemaAdmin(
    idEvento,
    usuario
  );

}


function apiV2ExtraerIdEventoObjetoAdmin(
  objeto
) {

  if (!objeto) {

    return "";

  }


  return String(

    objeto.idEvento
    ||
    objeto.id_evento
    ||
    (
      objeto.evento &&
      (
        objeto.evento.idEvento
        ||
        objeto.evento.id_evento
      )
    )
    ||
    ""

  )
  .trim();

}


function apiV2ObtenerIdsEventoEsquemaObjetoAdmin(
  esquema
) {

  const ids =
    [];


  function agregar(
    relacion
  ) {

    const id =
      apiV2ExtraerIdEventoObjetoAdmin(
        relacion
      );


    if (
      id &&
      ids.indexOf(
        id
      ) === -1
    ) {

      ids.push(
        id
      );

    }

  }


  if (
    esquema &&
    esquema.celebracion
  ) {

    agregar(
      esquema.celebracion
    );

  }


  if (
    esquema &&
    Array.isArray(
      esquema.ensayos
    )
  ) {

    esquema.ensayos.forEach(
      agregar
    );

  }


  if (
    esquema &&
    Array.isArray(
      esquema.relaciones
    )
  ) {

    esquema.relaciones.forEach(
      agregar
    );

  }


  return ids;

}


function apiV2FiltrarDatosEsquemasAdminPorAlcance(
  resultado,
  usuario
) {

  if (
    !resultado ||
    resultado.ok === false
  ) {

    return resultado;

  }


  const permitidos =
    apiV2CrearSetEventosPermitidosAdmin(
      usuario
    );


  if (
    Array.isArray(
      resultado.eventos
    )
  ) {

    resultado.eventos =
      resultado.eventos.filter(
        evento => {

          const idEvento =
            apiV2ExtraerIdEventoObjetoAdmin(
              evento
            );


          return Boolean(
            permitidos[
              idEvento
            ]
          );

        }
      );

  }


  if (
    Array.isArray(
      resultado.esquemas
    )
  ) {

    resultado.esquemas =
      resultado.esquemas.filter(
        esquema => {

          const idsEvento =
            apiV2ObtenerIdsEventoEsquemaObjetoAdmin(
              esquema
            );


          return idsEvento.some(
            idEvento =>
              Boolean(
                permitidos[
                  idEvento
                ]
              )
          );

        }
      );

  }


  return resultado;

}


function apiV2ObtenerEsquemasAdminConAlcance(
  usuario
) {

  const resultado =
    obtenerEsquemasAdminServidor(
      usuario
    );


  return apiV2FiltrarDatosEsquemasAdminPorAlcance(
    resultado,
    usuario
  );

}


function apiV2CrearEsquemaAdminConAlcance(
  esquema,
  usuario
) {

  const validacionEvento =
    apiV2ValidarEventoParaEsquemaAdmin(
      esquema &&
      esquema.idEventoCelebracion ||
      "",
      usuario
    );


  if (
    !validacionEvento.ok
  ) {

    return validacionEvento;

  }


  return crearEsquemaAdminServidor(
    esquema || {},
    usuario
  );

}


function apiV2EditarEsquemaAdminConAlcance(
  esquema,
  usuario
) {

  const idEsquema =
    String(
      esquema &&
      esquema.idEsquema ||
      ""
    )
    .trim();


  const accesoActual =
    apiV2ValidarAccesoEsquemaAdmin(
      idEsquema,
      usuario
    );


  if (
    !accesoActual.ok
  ) {

    return accesoActual;

  }


  const validacionEvento =
    apiV2ValidarEventoParaEsquemaAdmin(
      esquema &&
      esquema.idEventoCelebracion ||
      "",
      usuario
    );


  if (
    !validacionEvento.ok
  ) {

    return validacionEvento;

  }


  return editarEsquemaAdminServidor(
    esquema || {},
    usuario
  );

}


function apiV2EliminarEsquemaAdminConAlcance(
  idEsquema,
  usuario
) {

  const acceso =
    apiV2ValidarAccesoEsquemaAdmin(
      idEsquema,
      usuario
    );


  if (
    !acceso.ok
  ) {

    return acceso;

  }


  return eliminarEsquemaAdminServidor(
    idEsquema,
    usuario
  );

}



function firebaseObtenerCuentaServicio_() {

  const valor =
    PropertiesService
      .getScriptProperties()
      .getProperty(
        "FIREBASE_SERVICE_ACCOUNT_JSON"
      );


  if (!valor) {

    throw new Error(
      "No existe la propiedad de script FIREBASE_SERVICE_ACCOUNT_JSON."
    );

  }


  let cuenta;


  try {

    cuenta =
      JSON.parse(
        valor
      );

  } catch(error) {

    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT_JSON no contiene un JSON válido."
    );

  }


  if (
    !cuenta.project_id ||
    !cuenta.client_email ||
    !cuenta.private_key
  ) {

    throw new Error(
      "La cuenta de servicio de Firebase está incompleta."
    );

  }


  return cuenta;

}


function firebaseBase64Url_(
  valor
) {

  return Utilities
    .base64EncodeWebSafe(
      valor
    )
    .replace(
      /=+$/g,
      ""
    );

}


function firebaseObtenerAccessToken_() {

  const cache =
    CacheService
      .getScriptCache();


  const tokenCache =
    cache.get(
      "APPCORUS_FIREBASE_ACCESS_TOKEN"
    );


  if (
    tokenCache
  ) {

    return tokenCache;

  }


  const cuenta =
    firebaseObtenerCuentaServicio_();


  const ahora =
    Math.floor(
      Date.now() / 1000
    );


  const encabezado =
    {
      alg:
        "RS256",
      typ:
        "JWT"
    };


  const payload =
    {
      iss:
        cuenta.client_email,

      scope:
        "https://www.googleapis.com/auth/firebase.messaging",

      aud:
        "https://oauth2.googleapis.com/token",

      iat:
        ahora,

      exp:
        ahora + 3600
    };


  const encabezadoCodificado =
    firebaseBase64Url_(
      JSON.stringify(
        encabezado
      )
    );


  const payloadCodificado =
    firebaseBase64Url_(
      JSON.stringify(
        payload
      )
    );


  const contenidoFirmar =
    encabezadoCodificado +
    "." +
    payloadCodificado;


  const firma =
    Utilities
      .computeRsaSha256Signature(
        contenidoFirmar,
        cuenta.private_key
      );


  const firmaCodificada =
    Utilities
      .base64EncodeWebSafe(
        firma
      )
      .replace(
        /=+$/g,
        ""
      );


  const assertion =
    contenidoFirmar +
    "." +
    firmaCodificada;


  const respuesta =
    UrlFetchApp.fetch(
      "https://oauth2.googleapis.com/token",
      {
        method:
          "post",

        contentType:
          "application/x-www-form-urlencoded",

        payload:
          {
            grant_type:
              "urn:ietf:params:oauth:grant-type:jwt-bearer",

            assertion:
              assertion
          },

        muteHttpExceptions:
          true
      }
    );


  const codigo =
    respuesta
      .getResponseCode();


  const texto =
    respuesta
      .getContentText();


  let datos =
    {};


  try {

    datos =
      JSON.parse(
        texto
      );

  } catch(error) {

    // Mantener objeto vacío.
  }


  if (
    codigo < 200 ||
    codigo >= 300 ||
    !datos.access_token
  ) {

    throw new Error(
      "No fue posible obtener el access token de Firebase. HTTP " +
      codigo +
      ": " +
      texto
    );

  }


  cache.put(
    "APPCORUS_FIREBASE_ACCESS_TOKEN",
    datos.access_token,
    3300
  );


  return datos.access_token;

}


function firebaseEnviarNotificacionToken_(
  token,
  titulo,
  cuerpo,
  datosExtra
) {

  const tokenLimpio =
    String(
      token || ""
    )
    .trim();


  if (
    !tokenLimpio
  ) {

    throw new Error(
      "No se recibió un token FCM."
    );

  }


  const cuenta =
    firebaseObtenerCuentaServicio_();


  const accessToken =
    firebaseObtenerAccessToken_();


  const mensaje =
    {

      message: {

        token:
          tokenLimpio,


        // ==============================================
        // CONTENIDO GENERAL
        // ==============================================

        notification: {

          title:
            String(
              titulo || "AppCorus"
            ),

          body:
            String(
              cuerpo || ""
            )

        },


        // ==============================================
        // CONFIGURACIÓN WEB PUSH
        // ==============================================

        webpush: {

          // --------------------------------------------
          // ENTREGA PRIORITARIA
          // --------------------------------------------

          headers: {

            Urgency:
              "high",

            TTL:
              "300"

          },


          // --------------------------------------------
          // APARIENCIA DE LA NOTIFICACIÓN
          // --------------------------------------------

          notification: {

            icon:
              "https://iaonnes.github.io/app-coro-alianza/assets/IconAppCorus.png",

            badge:
              "https://iaonnes.github.io/app-coro-alianza/assets/IconAppCorus.png"

          },


          // --------------------------------------------
          // AL TOCAR LA NOTIFICACIÓN ABRE APPCORUS
          // --------------------------------------------

          fcm_options: {

            link:
              "https://iaonnes.github.io/app-coro-alianza/"

          }

        }

      }

    };


  // ==================================================
  // DATOS ADICIONALES
  // ==================================================

  if (
    datosExtra &&
    typeof datosExtra ===
      "object"
  ) {

    mensaje
      .message
      .data =
        Object.keys(
          datosExtra
        )
        .reduce(
          (
            resultado,
            clave
          ) => {

            resultado[
              String(
                clave
              )
            ] =
              String(
                datosExtra[
                  clave
                ] ?? ""
              );


            return resultado;

          },
          {}
        );

  }


  // ==================================================
  // ENDPOINT FCM HTTP V1
  // ==================================================

  const url =
    "https://fcm.googleapis.com/v1/projects/" +
    encodeURIComponent(
      cuenta.project_id
    ) +
    "/messages:send";


  const respuesta =
    UrlFetchApp.fetch(
      url,
      {

        method:
          "post",

        contentType:
          "application/json; charset=UTF-8",

        headers: {

          Authorization:
            "Bearer " +
            accessToken

        },

        payload:
          JSON.stringify(
            mensaje
          ),

        muteHttpExceptions:
          true

      }
    );


  const codigo =
    respuesta
      .getResponseCode();


  const texto =
    respuesta
      .getContentText();


  let resultado =
    {};


  try {

    resultado =
      JSON.parse(
        texto
      );

  } catch(error) {

    resultado = {

      raw:
        texto

    };

  }


  // ==================================================
  // VALIDAR RESPUESTA FIREBASE
  // ==================================================

  if (
    codigo < 200 ||
    codigo >= 300
  ) {

    throw new Error(

      "FCM rechazó el mensaje. HTTP " +
      codigo +
      ": " +
      texto

    );

  }


  return {

    ok:
      true,

    httpCode:
      codigo,

    respuesta:
      resultado

  };

}


function firebaseDesactivarTokenPush_(
  token
) {

  const tokenLimpio =
    String(
      token || ""
    )
    .trim();


  if (
    !tokenLimpio
  ) {

    return false;

  }


  const db =
    obtenerBaseDatos();


  const hoja =
    db.getSheetByName(
      APPCORUS_CONFIG
        .HOJAS
        .NOTIFICACIONES_PUSH
    );


  if (
    !hoja ||
    hoja.getLastRow() < 2
  ) {

    return false;

  }


  const tokens =
    hoja
      .getRange(
        2,
        2,
        hoja.getLastRow() - 1,
        1
      )
      .getDisplayValues()
      .flat();


  const indice =
    tokens.findIndex(
      valor =>
        String(
          valor || ""
        )
        .trim() ===
        tokenLimpio
    );


  if (
    indice === -1
  ) {

    return false;

  }


  const fila =
    indice + 2;


  hoja
    .getRange(
      fila,
      5
    )
    .setValue(
      false
    );


  return true;

}



// ======================================================
// APPCORUS V3.7.6
// NOTIFICACIONES PUSH MULTI-CORO
// ======================================================
//
// CORO:
//   sólo dispositivos activos cuyo id_coro coincida.
//
// GLOBAL:
//   todos los dispositivos activos.
//
// Se notifica al CREAR, EDITAR y CANCELAR.
// RESTAURAR y ELIMINAR permanecen sin push.
// ======================================================

function firebaseObtenerTokensActivos_(
  idCoroObjetivo,
  alcanceObjetivo
) {

  const db =
    obtenerBaseDatos();


  const hoja =
    db.getSheetByName(
      APPCORUS_CONFIG
        .HOJAS
        .NOTIFICACIONES_PUSH
    );


  if (
    !hoja ||
    hoja.getLastRow() < 2
  ) {

    return [];

  }


  const idCoro =
    String(
      idCoroObjetivo || ""
    )
    .trim()
    .toUpperCase();


  const alcance =
    String(
      alcanceObjetivo || ""
    )
    .trim()
    .toUpperCase();


  const filas =
    hoja
      .getRange(
        2,
        1,
        hoja.getLastRow() - 1,
        6
      )
      .getValues();


  const tokensVistos =
    {};


  return filas
    .filter(
      fila => {

        const token =
          String(
            fila[1] || ""
          )
          .trim();


        const activo =
          fila[4] === true ||
          String(
            fila[4] || ""
          )
          .trim()
          .toLowerCase() ===
            "true";


        const idCoroDispositivo =
          String(
            fila[5] || ""
          )
          .trim()
          .toUpperCase();


        if (
          !token ||
          !activo ||
          tokensVistos[token]
        ) {

          return false;

        }


        if (
          alcance ===
          "CORO"
        ) {

          if (
            !idCoro ||
            idCoroDispositivo !==
              idCoro
          ) {

            return false;

          }

        }


        tokensVistos[token] =
          true;


        return true;

      }
    )
    .map(
      fila => ({
        idDispositivo:
          String(
            fila[0] || ""
          )
          .trim(),
        token:
          String(
            fila[1] || ""
          )
          .trim(),
        idCoro:
          String(
            fila[5] || ""
          )
          .trim()
          .toUpperCase()
      })
    );

}


function firebaseObtenerEventoParaNotificacion_(
  idEvento
) {

  const id =
    String(
      idEvento || ""
    )
    .trim();


  if (!id) {

    return null;

  }


  const db =
    obtenerBaseDatos();


  const eventos =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.EVENTOS
    );


  const evento =
    eventos.find(
      fila =>
        String(
          fila.id_evento || ""
        )
        .trim() ===
        id
    );


  if (!evento) {

    return null;

  }


  return {
    idEvento:
      id,
    fecha:
      evento.fecha || "",
    hora:
      evento.hora || "",
    tipo:
      String(
        evento.tipo || ""
      )
      .trim(),
    descripcion:
      String(
        evento.descripcion || ""
      )
      .trim(),
    lugar:
      String(
        evento.lugar || ""
      )
      .trim(),
    referencia:
      String(
        evento.referencia || ""
      )
      .trim(),
    activo:
      apiV2EsActivo(
        evento.activo
      ),
    estado:
      String(
        evento.estado ||
        "Programado"
      )
      .trim(),
    idCoro:
      String(
        evento.id_coro || ""
      )
      .trim()
      .toUpperCase(),
    alcance:
      String(
        evento.alcance || ""
      )
      .trim()
      .toUpperCase()
  };

}


function firebaseConstruirCuerpoEvento_(
  evento
) {

  if (!evento) {

    return "";

  }


  const nombre =
    String(
      evento.descripcion ||
      evento.tipo ||
      "Evento"
    )
    .trim();


  let fecha =
    "";


  let hora =
    "";


  try {

    fecha =
      apiV2FechaVisible(
        evento.fecha
      );

  } catch(error) {

    fecha =
      String(
        evento.fecha || ""
      );

  }


  try {

    hora =
      apiV2HoraVisible(
        evento.hora
      );

  } catch(error) {

    hora =
      String(
        evento.hora || ""
      )
      .substring(
        0,
        5
      );

  }


  const fechaHora =
    [
      fecha,
      hora
    ]
    .filter(Boolean)
    .join(
      " · "
    );


  return [
    nombre,
    fechaHora,
    String(
      evento.lugar || ""
    )
    .trim()
  ]
  .filter(Boolean)
  .join(
    " · "
  );

}


function firebaseEnviarNotificacionADispositivos_(
  dispositivos,
  titulo,
  cuerpo,
  datosExtra
) {

  const lista =
    Array.isArray(
      dispositivos
    )
      ? dispositivos
      : [];


  if (
    !lista.length
  ) {

    return {
      ok: true,
      total: 0,
      enviados: 0,
      fallidos: 0,
      mensaje:
        "No hay dispositivos push activos para este alcance."
    };

  }


  let enviados =
    0;


  let fallidos =
    0;


  const errores =
    [];


  lista.forEach(
    dispositivo => {

      try {

        firebaseEnviarNotificacionToken_(
          dispositivo.token,
          titulo,
          cuerpo,
          datosExtra
        );


        enviados++;


      } catch(error) {

        fallidos++;


        const mensajeError =
          String(
            error.message ||
            error
          );


        errores.push({
          idDispositivo:
            dispositivo.idDispositivo,
          error:
            mensajeError
        });


        if (
          mensajeError.includes(
            "UNREGISTERED"
          ) ||
          mensajeError.includes(
            "registration-token-not-registered"
          ) ||
          mensajeError.includes(
            "Requested entity was not found"
          )
        ) {

          try {

            firebaseDesactivarTokenPush_(
              dispositivo.token
            );

          } catch(errorDesactivar) {

            console.warn(
              "No fue posible desactivar token inválido:",
              errorDesactivar
            );

          }

        }


        console.error(
          "Error enviando push a " +
          dispositivo.idDispositivo +
          ":",
          mensajeError
        );

      }

    }
  );


  return {
    ok:
      fallidos === 0,
    total:
      lista.length,
    enviados:
      enviados,
    fallidos:
      fallidos,
    errores:
      errores
  };

}


function firebaseEnviarNotificacionEvento_(
  evento,
  titulo,
  tipoNotificacion
) {

  if (!evento) {

    return {
      ok: false,
      error:
        "No fue posible obtener el evento para la notificación."
    };

  }


  const alcance =
    String(
      evento.alcance || ""
    )
    .trim()
    .toUpperCase();


  const idCoro =
    String(
      evento.idCoro || ""
    )
    .trim()
    .toUpperCase();


  if (
    alcance !==
      "CORO" &&
    alcance !==
      "GLOBAL"
  ) {

    return {
      ok: false,
      error:
        "El evento no tiene un alcance válido para notificaciones."
    };

  }


  if (
    alcance ===
      "CORO" &&
    !idCoro
  ) {

    return {
      ok: false,
      error:
        "El evento de coro no tiene id_coro."
    };

  }


  const dispositivos =
    firebaseObtenerTokensActivos_(
      idCoro,
      alcance
    );


  return firebaseEnviarNotificacionADispositivos_(
    dispositivos,
    titulo,
    firebaseConstruirCuerpoEvento_(
      evento
    ),
    {
      tipo:
        tipoNotificacion ||
        "evento",
      idEvento:
        evento.idEvento ||
        "",
      estado:
        evento.estado ||
        "",
      alcance:
        alcance,
      idCoro:
        idCoro
    }
  );

}


function firebaseProcesarNotificacionEvento_(
  resultadoEvento,
  titulo,
  tipoNotificacion
) {

  if (
    !resultadoEvento ||
    !resultadoEvento.ok
  ) {

    return resultadoEvento;

  }


  try {

    const evento =
      firebaseObtenerEventoParaNotificacion_(
        resultadoEvento.idEvento
      );


    const notificacion =
      firebaseEnviarNotificacionEvento_(
        evento,
        titulo,
        tipoNotificacion
      );


    console.log(
      "Notificación push procesada:",
      resultadoEvento.idEvento,
      JSON.stringify(
        notificacion
      )
    );


    return {
      ...resultadoEvento,
      notificacion:
        notificacion
    };


  } catch(error) {

    console.error(
      "El cambio se guardó, pero falló la notificación push:",
      error
    );


    return {
      ...resultadoEvento,
      notificacion: {
        ok: false,
        error:
          String(
            error.message ||
            error
          )
      }
    };

  }

}


function crearEventoAdminConNotificacion_(
  evento,
  usuario
) {

  const resultado =
    crearEventoAdmin(
      evento,
      usuario
    );


  return firebaseProcesarNotificacionEvento_(
    resultado,
    "📅 Nuevo evento",
    "evento_nuevo"
  );

}


function editarEventoAdminConNotificacion_(
  evento,
  usuario
) {

  const resultado =
    editarEventoAdminServidor(
      evento,
      usuario
    );


  return firebaseProcesarNotificacionEvento_(
    resultado,
    "✏️ Evento actualizado",
    "evento_actualizado"
  );

}


function cancelarEventoAdminConNotificacion_(
  idEvento,
  usuario
) {

  const antes =
    firebaseObtenerEventoParaNotificacion_(
      idEvento
    );


  const yaCancelado =
    antes &&
    String(
      antes.estado || ""
    )
    .trim()
    .toLowerCase() ===
      "cancelado";


  const resultado =
    cancelarEventoAdminServidor(
      idEvento,
      usuario
    );


  if (
    !resultado ||
    !resultado.ok
  ) {

    return resultado;

  }


  if (
    yaCancelado
  ) {

    return {
      ...resultado,
      notificacion: {
        ok: true,
        omitida: true,
        motivo:
          "El evento ya estaba cancelado."
      }
    };

  }


  return firebaseProcesarNotificacionEvento_(
    resultado,
    "🚫 Evento cancelado",
    "evento_cancelado"
  );

}


function probarEnvioPushCoro(
  idCoro
) {

  const id =
    String(
      idCoro || ""
    )
    .trim()
    .toUpperCase();


  const dispositivos =
    firebaseObtenerTokensActivos_(
      id,
      "CORO"
    );


  return firebaseEnviarNotificacionADispositivos_(
    dispositivos,
    "AppCorus 🔔",
    "Prueba de notificación para " +
      id,
    {
      tipo:
        "prueba_coro",
      idCoro:
        id,
      alcance:
        "CORO"
    }
  );

}


function probarEnvioPushGlobal() {

  const dispositivos =
    firebaseObtenerTokensActivos_(
      "",
      "GLOBAL"
    );


  return firebaseEnviarNotificacionADispositivos_(
    dispositivos,
    "AppCorus 🌐",
    "Prueba de notificación global.",
    {
      tipo:
        "prueba_global",
      alcance:
        "GLOBAL"
    }
  );

}
