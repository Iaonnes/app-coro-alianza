// AppCorus backend compatible V3.8.5.8 · backend canónico para AppCorus V3.8.5.8
// APPCORUS BACKEND HOTFIX V3.8.2.6
// Respeta el coro seleccionado por el Superadministrador en login Google/iOS.
// Mantiene el mismo ID de implementación al actualizar la implementación existente.

// ======================================================
// APPCORUS BACKEND V3.8.2.1
// BACKEND COMPLETO MULTICORO + ADMINISTRACIÓN + TESORERÍA
// Diagnóstico de arranque: ?accion=estadoSistema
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

// Versión del backend desplegado. Se usa únicamente para diagnóstico y compatibilidad.
const APPCORUS_BACKEND_VERSION = "3.8.5.8";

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

    CANTORAL_APP:
      "Cantoral_App",

    CATALOGO:
      "Catalogo",

    COROS:
      "Coros",

    USUARIOS_ADMIN:
      "Usuarios_Admin",

    USUARIOS_APP:
      "Usuarios_App",

    MIEMBROS_CORO:
      "Miembros_Coro",

    NOTIFICACIONES_PUSH:
      "Notificaciones_Push"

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

    cantoral:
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


// ======================================================
// IDENTIDAD GOOGLE PARA CREAR UN CORO
// ======================================================
//
// Esta validación comprueba el ID token de Google, pero
// NO exige que el usuario ya exista en Usuarios_Admin.
// Se usa únicamente durante el alta inicial de un coro.
// ======================================================

function apiV2ValidarIdentidadGoogleCreador_(
  credential
) {

  if (!credential) {

    return {

      ok:
        false,

      error:
        "Confirma tu cuenta de Google para crear el coro."

    };

  }


  try {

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
          "La cuenta de Google no pudo validarse o la sesión expiró."

      };

    }


    const googleUsuario =
      JSON.parse(
        respuesta.getContentText()
      );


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
          "La credencial de Google no pertenece a AppCorus."

      };

    }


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
          "Google no proporcionó un correo válido."

      };

    }


    const nombre =
      String(
        googleUsuario.name ||
        googleUsuario.given_name ||
        email
      )
      .trim();


    return {

      ok:
        true,

      email:
        email,

      nombre:
        nombre

    };


  } catch(error) {

    console.error(
      "Error validando creador de coro:",
      error
    );


    return {

      ok:
        false,

      error:
        "No fue posible validar la cuenta de Google."

    };

  }

}


// ======================================================
// PREVALIDAR CREADOR DEL CORO
// ======================================================
//
// Evita que una misma cuenta quede asociada a dos filas
// de Usuarios_Admin, ya que validarAdministrador() busca
// un único registro activo por correo.
// ======================================================

function apiV2ValidarCreadorCoro(
  credential
) {

  const identidad =
    apiV2ValidarIdentidadGoogleCreador_(
      credential
    );


  if (
    !identidad.ok
  ) {

    return identidad;

  }


  const db =
    obtenerBaseDatos();


  const usuarios =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.USUARIOS_ADMIN
    );


  const existente =
    usuarios.find(
      fila =>
        String(
          fila.email || ""
        )
        .trim()
        .toLowerCase() ===
        identidad.email
    );


  if (existente) {

    return {

      ok:
        false,

      error:
        "Esta cuenta ya está registrada en Administración de AppCorus."

    };

  }


  return {

    ok:
      true,

    email:
      identidad.email,

    nombre:
      identidad.nombre

  };

}


// ======================================================
// CREAR CORO + COORDINADOR INICIAL
// ======================================================

function apiV2CrearCoroPublico(
  nombreEntrada,
  claveEntrada,
  credentialEntrada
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


  const identidad =
    apiV2ValidarIdentidadGoogleCreador_(
      credentialEntrada
    );


  if (
    !identidad.ok
  ) {

    return identidad;

  }


  const lock =
    LockService
      .getDocumentLock();


  lock.waitLock(
    10000
  );


  let hojaCoros =
    null;

  let hojaUsuarios =
    null;

  let filaCoro =
    0;

  let filaUsuario =
    0;

  let coroEscrito =
    false;

  let usuarioEscrito =
    false;


  try {

    const db =
      obtenerBaseDatos();


    hojaCoros =
      db.getSheetByName(
        APPCORUS_CONFIG.HOJAS.COROS
      );


    hojaUsuarios =
      db.getSheetByName(
        APPCORUS_CONFIG.HOJAS.USUARIOS_ADMIN
      );


    if (!hojaCoros) {

      return {

        ok:
          false,

        error:
          "No existe la hoja Coros."

      };

    }


    if (!hojaUsuarios) {

      return {

        ok:
          false,

        error:
          "No existe la hoja Usuarios_Admin."

      };

    }


    const coros =
      apiV2LeerTabla(
        db,
        APPCORUS_CONFIG.HOJAS.COROS
      );


    const usuarios =
      apiV2LeerTabla(
        db,
        APPCORUS_CONFIG.HOJAS.USUARIOS_ADMIN
      );


    const nombreNormalizado =
      apiV2NormalizarNombreCoro_(
        nombre
      );


    const coroDuplicado =
      coros.find(
        fila =>
          apiV2NormalizarNombreCoro_(
            fila.nombre_coro
          ) ===
          nombreNormalizado
      );


    if (coroDuplicado) {

      return {

        ok:
          false,

        error:
          "Ya existe un coro con ese nombre."

      };

    }


    const usuarioDuplicado =
      usuarios.find(
        fila =>
          String(
            fila.email || ""
          )
          .trim()
          .toLowerCase() ===
          identidad.email
      );


    if (usuarioDuplicado) {

      return {

        ok:
          false,

        error:
          "Esta cuenta ya está registrada en Administración de AppCorus."

      };

    }


    const idCoro =
      apiV2SiguienteIdCoro_(
        coros
      );


    const idUsuario =
      generarSiguienteId(
        hojaUsuarios,
        CONFIG_IDS.usuariosAdmin
      );


    const encabezadosCoros =
      hojaCoros
        .getRange(
          1,
          1,
          1,
          Math.max(
            hojaCoros.getLastColumn(),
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


    const columnaCoroId =
      encabezadosCoros.indexOf(
        "id_coro"
      ) + 1;


    const columnaCoroNombre =
      encabezadosCoros.indexOf(
        "nombre_coro"
      ) + 1;


    const columnaCoroActivo =
      encabezadosCoros.indexOf(
        "activo"
      ) + 1;


    const columnaCoroClave =
      encabezadosCoros.indexOf(
        "clave"
      ) + 1;


    if (
      !columnaCoroId ||
      !columnaCoroNombre ||
      !columnaCoroActivo ||
      !columnaCoroClave
    ) {

      return {

        ok:
          false,

        error:
          "La hoja Coros debe contener id_coro, nombre_coro, activo y clave."

      };

    }


    const encabezadosUsuarios =
      hojaUsuarios
        .getRange(
          1,
          1,
          1,
          Math.max(
            hojaUsuarios.getLastColumn(),
            6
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


    const columnaUsuarioId =
      encabezadosUsuarios.indexOf(
        "id_usuario"
      ) + 1;


    const columnaUsuarioEmail =
      encabezadosUsuarios.indexOf(
        "email"
      ) + 1;


    const columnaUsuarioNombre =
      encabezadosUsuarios.indexOf(
        "nombre"
      ) + 1;


    const columnaUsuarioRol =
      encabezadosUsuarios.indexOf(
        "rol"
      ) + 1;


    const columnaUsuarioCoro =
      encabezadosUsuarios.indexOf(
        "id_coro"
      ) + 1;


    const columnaUsuarioActivo =
      encabezadosUsuarios.indexOf(
        "activo"
      ) + 1;


    if (
      !columnaUsuarioId ||
      !columnaUsuarioEmail ||
      !columnaUsuarioNombre ||
      !columnaUsuarioRol ||
      !columnaUsuarioCoro ||
      !columnaUsuarioActivo
    ) {

      return {

        ok:
          false,

        error:
          "Usuarios_Admin debe contener id_usuario, email, nombre, rol, id_coro y activo."

      };

    }


    filaCoro =
      apiV2SiguienteFilaRealPorId_(
        hojaCoros
      );


    filaUsuario =
      apiV2SiguienteFilaRealPorId_(
        hojaUsuarios
      );


    // --------------------------------------------------
    // Guardar coro
    // --------------------------------------------------

    hojaCoros
      .getRange(
        filaCoro,
        columnaCoroId
      )
      .setValue(
        idCoro
      );


    hojaCoros
      .getRange(
        filaCoro,
        columnaCoroNombre
      )
      .setValue(
        nombre
      );


    hojaCoros
      .getRange(
        filaCoro,
        columnaCoroActivo
      )
      .setValue(
        true
      );


    hojaCoros
      .getRange(
        filaCoro,
        columnaCoroClave
      )
      .setNumberFormat(
        "@"
      )
      .setValue(
        clave
      );


    coroEscrito =
      true;


    // --------------------------------------------------
    // Guardar coordinador inicial
    // --------------------------------------------------

    hojaUsuarios
      .getRange(
        filaUsuario,
        columnaUsuarioId
      )
      .setValue(
        idUsuario
      );


    hojaUsuarios
      .getRange(
        filaUsuario,
        columnaUsuarioEmail
      )
      .setValue(
        identidad.email
      );


    hojaUsuarios
      .getRange(
        filaUsuario,
        columnaUsuarioNombre
      )
      .setValue(
        identidad.nombre
      );


    hojaUsuarios
      .getRange(
        filaUsuario,
        columnaUsuarioRol
      )
      .setValue(
        "Coordinador"
      );


    hojaUsuarios
      .getRange(
        filaUsuario,
        columnaUsuarioCoro
      )
      .setValue(
        idCoro
      );


    hojaUsuarios
      .getRange(
        filaUsuario,
        columnaUsuarioActivo
      )
      .setValue(
        true
      );


    usuarioEscrito =
      true;


    SpreadsheetApp.flush();


    return {

      ok:
        true,

      idCoro:
        idCoro,

      nombreCoro:
        nombre,

      coordinador: {

        idUsuario:
          idUsuario,

        email:
          identidad.email,

        nombre:
          identidad.nombre,

        rol:
          "Coordinador"

      },

      mensaje:
        "Coro y coordinador creados correctamente."

    };


  } catch(error) {

    console.error(
      "Error creando coro y coordinador:",
      error
    );


    /*
       Si algo falla después de escribir una de las dos
       hojas, se limpian únicamente las celdas de la fila
       que acabamos de reservar para evitar un coro huérfano.
    */
    try {

      if (
        usuarioEscrito &&
        hojaUsuarios &&
        filaUsuario
      ) {

        hojaUsuarios
          .getRange(
            filaUsuario,
            1,
            1,
            Math.max(
              hojaUsuarios.getLastColumn(),
              6
            )
          )
          .clearContent();

      }


      if (
        coroEscrito &&
        hojaCoros &&
        filaCoro
      ) {

        hojaCoros
          .getRange(
            filaCoro,
            1,
            1,
            Math.max(
              hojaCoros.getLastColumn(),
              4
            )
          )
          .clearContent();

      }

    } catch(errorRollback) {

      console.error(
        "Error revirtiendo alta de coro:",
        errorRollback
      );

    }


    return {

      ok:
        false,

      error:
        "No fue posible crear el coro y su coordinador."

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
// APPCORUS V3.8.0.0 - SESIÓN POR PERFILES
// ======================================================
// Perfiles de acceso:
// 1. MIEMBRO: entra con Coro + clave compartida. Solo consulta.
// 2. COORDINADOR: entra con Google. Administra su coro.
// 3. COORDINADOR_GENERAL: entra con Google. Alcance global.
//
// Los nombres/instrumentos de los integrantes se registran en
// Miembros_Coro como padrón; NO son cuentas de autenticación.
// ======================================================

function apiV38PropiedadSecreta_(nombre) {
  const props = PropertiesService.getScriptProperties();
  let valor = props.getProperty(nombre);
  if (!valor) {
    valor = Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid();
    props.setProperty(nombre, valor);
  }
  return valor;
}

function apiV38Base64UrlTexto_(texto) {
  return Utilities.base64EncodeWebSafe(String(texto), Utilities.Charset.UTF_8).replace(/=+$/g, "");
}

function apiV38TextoBase64Url_(texto) {
  const bytes = Utilities.base64DecodeWebSafe(String(texto));
  return Utilities.newBlob(bytes).getDataAsString("UTF-8");
}

function apiV38Firma_(texto) {
  const secreto = apiV38PropiedadSecreta_("APPCORUS_SESION_SECRET_V38");
  const firma = Utilities.computeHmacSha256Signature(String(texto), secreto, Utilities.Charset.UTF_8);
  return Utilities.base64EncodeWebSafe(firma).replace(/=+$/g, "");
}

function apiV38EmitirToken_(usuario, recordar) {
  const ahora = Date.now();
  const duracion = recordar ? 30 * 24 * 60 * 60 * 1000 : 12 * 60 * 60 * 1000;
  const payload = {
    v: 2,
    sub: String(usuario.idUsuario || ""),
    usuario: String(usuario.usuario || ""),
    nombre: String(usuario.nombre || ""),
    email: String(usuario.email || ""),
    rol: String(usuario.rol || "Miembro"),
    perfil: String(usuario.perfil || "MIEMBRO"),
    idCoro: String(usuario.idCoro || ""),
    nombreCoro: String(usuario.nombreCoro || ""),
    proveedor: String(usuario.proveedor || "CORO"),
    iat: ahora,
    exp: ahora + duracion
  };
  const cuerpo = apiV38Base64UrlTexto_(JSON.stringify(payload));
  return {
    token: "AS1." + cuerpo + "." + apiV38Firma_(cuerpo),
    expiraEn: payload.exp,
    usuario: payload
  };
}

function apiV38ValidarToken_(token) {
  const texto = String(token || "").trim();
  if (!texto.startsWith("AS1.")) return { ok:false, noEsToken:true, error:"" };
  try {
    const partes = texto.split(".");
    if (partes.length !== 3 || partes[2] !== apiV38Firma_(partes[1])) {
      return { ok:false, error:"La sesión de AppCorus no es válida." };
    }
    const payload = JSON.parse(apiV38TextoBase64Url_(partes[1]));
    if (!payload.exp || Number(payload.exp) <= Date.now()) {
      return { ok:false, error:"Tu sesión expiró. Inicia sesión nuevamente.", codigo:"SESION_EXPIRADA" };
    }
    return {
      ok:true,
      usuario:{
        idUsuario:String(payload.sub || ""),
        usuario:String(payload.usuario || ""),
        nombre:String(payload.nombre || ""),
        email:String(payload.email || ""),
        rol:String(payload.rol || "Miembro"),
        perfil:String(payload.perfil || "MIEMBRO"),
        idCoro:String(payload.idCoro || ""),
        nombreCoro:String(payload.nombreCoro || ""),
        proveedor:String(payload.proveedor || "")
      },
      expiraEn:Number(payload.exp)
    };
  } catch(error) {
    return { ok:false, error:"No fue posible validar la sesión de AppCorus." };
  }
}

function apiV38EsSuper_(usuario) {
  const perfil = String(usuario && usuario.perfil || "").trim().toUpperCase();
  if (perfil === "SUPERADMIN") return true;
  const rol = apiV2Normalizar(usuario && usuario.rol || "");
  return rol === "superadministrador" || rol === "super administrador" || rol === "superadmin";
}

function apiV38EsAdmin_(usuario) {
  const perfil = String(usuario && usuario.perfil || "").trim().toUpperCase();
  if (perfil === "COORDINADOR" || perfil === "COORDINADOR_GENERAL" || perfil === "SUPERADMIN") return true;
  const rol = apiV2Normalizar(usuario && usuario.rol || "");
  return rol === "coordinador" || rol === "administrador de coro" || rol === "coordinador de coro" ||
         rol === "administrador general" || rol === "coordinador general" || apiV38EsSuper_(usuario);
}

function apiV38EsGeneral_(usuario) {
  const perfil = String(usuario && usuario.perfil || "").trim().toUpperCase();
  if (perfil === "COORDINADOR_GENERAL" || perfil === "SUPERADMIN") return true;
  const rol = apiV2Normalizar(usuario && usuario.rol || "");
  return rol === "administrador general" || rol === "coordinador general" || apiV38EsSuper_(usuario);
}

function apiV38ValidarTokenAdministrador_(credential) {
  const texto = String(credential || "").trim();
  if (!texto.startsWith("AS1.")) return null;
  const sesion = apiV38ValidarToken_(texto);
  if (!sesion.ok) return sesion;
  if (!apiV38EsAdmin_(sesion.usuario)) {
    return { ok:false, error:"Tu sesión es de consulta y no tiene permisos de administración." };
  }
  sesion.usuario.esAdminGeneral = apiV38EsGeneral_(sesion.usuario);
  sesion.usuario.alcance = sesion.usuario.esAdminGeneral ? "GLOBAL" : "CORO";
  return { ok:true, usuario:sesion.usuario };
}

function apiV38NombreCoro_(idCoro) {
  if (!idCoro) return "";
  const coros = apiV2LeerTabla(obtenerBaseDatos(), APPCORUS_CONFIG.HOJAS.COROS);
  const coro = coros.find(f => String(f.id_coro || "").trim() === String(idCoro || "").trim() && apiV2EsActivo(f.activo));
  return coro ? String(coro.nombre_coro || "").trim() : "";
}

function apiV38CoroGlobal_() {
  const coros = apiV2LeerTabla(obtenerBaseDatos(), APPCORUS_CONFIG.HOJAS.COROS)
    .filter(f => apiV2EsActivo(f.activo));
  return coros.find(f => apiV2Normalizar(f.nombre_coro || "").includes("reina de los martires")) || null;
}

function apiV38AdminRegistro_(email) {
  const correo = String(email || "").trim().toLowerCase();
  if (!correo) return null;
  const usuarios = apiV2LeerTabla(obtenerBaseDatos(), APPCORUS_CONFIG.HOJAS.USUARIOS_ADMIN);
  return usuarios.find(f => String(f.email || "").trim().toLowerCase() === correo && apiV2EsActivo(f.activo)) || null;
}

function apiV38IniciarSesionGoogle_(credential, recordar, idCoroSolicitado) {
  const validacion = validarAdministrador(credential);
  if (!validacion.ok) return validacion;

  const u = validacion.usuario;
  const rolNormalizado = apiV2Normalizar(u.rol || "");
  const superadmin = rolNormalizado === "superadministrador" || rolNormalizado === "super administrador" || rolNormalizado === "superadmin";
  const general = superadmin || rolNormalizado === "administrador general" || rolNormalizado === "coordinador general" || u.esAdminGeneral === true;
  const registro = apiV38AdminRegistro_(u.email);

  const solicitado = String(idCoroSolicitado || "").trim().toUpperCase();
  const nombreSolicitado = /^COR\d{6}$/.test(solicitado) ? apiV38NombreCoro_(solicitado) : "";

  let idCoro = String(registro && registro.id_coro || u.idCoro || "").trim().toUpperCase();
  let nombreCoro = apiV38NombreCoro_(idCoro);

  // V3.8.2.6: solo el Superadministrador puede elegir libremente el coro activo.
  // Antes el frontend enviaba idCoro, pero el backend lo ignoraba y podía caer en Reina.
  if (superadmin && nombreSolicitado) {
    idCoro = solicitado;
    nombreCoro = nombreSolicitado;
  }

  if (general && !/^COR\d{6}$/.test(idCoro)) {
    const global = apiV38CoroGlobal_();
    if (global) {
      idCoro = String(global.id_coro || "").trim().toUpperCase();
      nombreCoro = String(global.nombre_coro || "Reina de los Mártires").trim();
    }
  }

  if (!general && !/^COR\d{6}$/.test(idCoro)) {
    return { ok:false, error:"El coordinador no tiene un coro asignado en Usuarios_Admin." };
  }

  if (!general && nombreSolicitado && solicitado !== idCoro) {
    return { ok:false, error:"Esta cuenta de Google no está autorizada para el coro seleccionado." };
  }

  const tesorero = rolNormalizado === "tesorero" || rolNormalizado === "tesoreria";
  const perfil = superadmin ? "SUPERADMIN" : (general ? "COORDINADOR_GENERAL" : (tesorero ? "TESORERO" : "COORDINADOR"));
  const perfilVisible = superadmin ? "Superadministrador" : (general ? "Coordinador General" : (tesorero ? "Tesorero" : "Coordinador de coro"));
  const emitida = apiV38EmitirToken_({
    idUsuario:String(u.idUsuario || (registro && registro.id_usuario) || u.email || "COORDINADOR"),
    usuario:String(u.email || "").split("@")[0],
    nombre:u.nombre,
    email:u.email,
    rol:u.rol,
    perfil:perfil,
    perfilVisible:perfilVisible,
    idCoro:idCoro,
    nombreCoro:nombreCoro || u.nombreCoro || "",
    proveedor:"GOOGLE"
  }, !!recordar);

  return { ok:true, sessionToken:emitida.token, expiraEn:emitida.expiraEn, usuario:emitida.usuario, idCoroActual:idCoro };
}

function apiV38IniciarSesionCoro_(idCoro, clave, recordar) {
  const acceso = apiV2ValidarAccesoCoro(idCoro, clave);
  if (!acceso.ok) return acceso;
  const emitida = apiV38EmitirToken_({
    idUsuario:"CORO-" + acceso.idCoro,
    usuario:"miembro",
    nombre:"Miembro",
    email:"",
    rol:"Miembro",
    perfil:"MIEMBRO",
    idCoro:acceso.idCoro,
    nombreCoro:acceso.nombreCoro,
    proveedor:"CORO"
  }, !!recordar);
  return { ok:true, sessionToken:emitida.token, expiraEn:emitida.expiraEn, usuario:emitida.usuario, idCoroActual:acceso.idCoro };
}

function apiV38ObtenerDatosSesion_(token, idCoroSolicitado) {
  const sesion = apiV38ValidarToken_(token);
  if (!sesion.ok) return apiV2RespuestaAccesoCoroError_(sesion.error || "La sesión no es válida.");
  const u = sesion.usuario;
  const general = apiV38EsGeneral_(u);
  let idCoro = general ? String(idCoroSolicitado || u.idCoro || "").trim().toUpperCase() : String(u.idCoro || "").trim().toUpperCase();
  const coros = apiV2ListarCorosPublicos();
  const lista = Array.isArray(coros.coros) ? coros.coros : [];
  if (general && !/^COR\d{6}$/.test(idCoro)) idCoro = lista.length ? String(lista[0].idCoro || "") : "";
  if (!/^COR\d{6}$/.test(idCoro)) return apiV2RespuestaAccesoCoroError_("Tu perfil no tiene un coro disponible.");
  if (general && !lista.some(c => String(c.idCoro || "") === idCoro)) return apiV2RespuestaAccesoCoroError_("El coro seleccionado no está disponible.");
  const respuesta = apiV2ConstruirRespuesta(idCoro);
  respuesta.sesion = { usuario:u, idCoroActual:idCoro, expiraEn:sesion.expiraEn };
  return respuesta;
}

function apiV38RegistrarPushSesion_(tokenPush, sessionToken, idCoroSolicitado) {
  const sesion = apiV38ValidarToken_(sessionToken);
  if (!sesion.ok) return sesion;
  const general = apiV38EsGeneral_(sesion.usuario);
  const idCoro = general ? String(idCoroSolicitado || sesion.usuario.idCoro || "").trim().toUpperCase() : String(sesion.usuario.idCoro || "").trim().toUpperCase();
  const db = obtenerBaseDatos();
  const coros = apiV2LeerTabla(db, APPCORUS_CONFIG.HOJAS.COROS);
  const coro = coros.find(c => String(c.id_coro || "").trim().toUpperCase() === idCoro && apiV2EsActivo(c.activo));
  if (!coro) return { ok:false, error:"No fue posible determinar el coro del dispositivo." };
  return registrarDispositivoPushCoro(tokenPush, idCoro, String(coro.clave || ""));
}

// ======================================================
// PADRÓN DE MIEMBROS DEL CORO
// ======================================================

function apiV38AsegurarHojaMiembros_() {
  const db = obtenerBaseDatos();
  let hoja = db.getSheetByName(APPCORUS_CONFIG.HOJAS.MIEMBROS_CORO);
  const encabezados = [
    "id_miembro", "id_coro", "nombre", "funcion", "observaciones",
    "activo", "fecha_alta", "fecha_baja", "fecha_reactivacion", "creado_por"
  ];
  if (!hoja) {
    hoja = db.insertSheet(APPCORUS_CONFIG.HOJAS.MIEMBROS_CORO);
    hoja.getRange(1,1,1,encabezados.length).setValues([encabezados]);
    hoja.setFrozenRows(1);
    return hoja;
  }
  const ultima = Math.max(hoja.getLastColumn(),1);
  const actuales = hoja.getRange(1,1,1,ultima).getDisplayValues()[0].map(v => String(v||"").trim().toLowerCase());
  encabezados.forEach(nombre => {
    if (!actuales.includes(nombre)) {
      hoja.getRange(1,hoja.getLastColumn()+1).setValue(nombre);
      actuales.push(nombre);
    }
  });
  return hoja;
}

function apiV38LeerMiembros_() {
  apiV38AsegurarHojaMiembros_();
  return apiV2LeerTabla(obtenerBaseDatos(), APPCORUS_CONFIG.HOJAS.MIEMBROS_CORO);
}

function apiV38SiguienteIdMiembro_(miembros) {
  let maximo = 0;
  (miembros || []).forEach(m => {
    const r = String(m.id_miembro || "").match(/^MIE(\d+)$/i);
    if (r) maximo = Math.max(maximo, Number(r[1]) || 0);
  });
  return "MIE" + String(maximo + 1).padStart(6,"0");
}

function apiV38CoroObjetivoAdmin_(usuario, idCoroSolicitado) {
  if (!apiV38EsAdmin_(usuario)) return { ok:false, error:"No tienes permisos de coordinación." };

  const superadmin = apiV38EsSuper_(usuario);
  const general = apiV38EsGeneral_(usuario);

  if (general && !superadmin) {
    return { ok:false, error:"El Coordinador General administra actividades, esquemas, coros y coordinadores; el padrón y la clave pertenecen al Coordinador de cada coro." };
  }

  const idCoro = superadmin
    ? String(idCoroSolicitado || usuario.idCoro || "").trim().toUpperCase()
    : String(usuario.idCoro || "").trim().toUpperCase();

  if (!/^COR\d{6}$/.test(idCoro) || !apiV38NombreCoro_(idCoro)) {
    return { ok:false, error:"Selecciona un coro válido." };
  }
  return { ok:true, idCoro:idCoro, nombreCoro:apiV38NombreCoro_(idCoro), general:general };
}

function apiV38DatosAccesoCoro_(idCoro) {
  const coros = apiV2LeerTabla(obtenerBaseDatos(), APPCORUS_CONFIG.HOJAS.COROS);
  const coro = coros.find(c => String(c.id_coro || "").trim().toUpperCase() === String(idCoro || "").trim().toUpperCase() && apiV2EsActivo(c.activo));
  if (!coro) return null;
  return {
    idCoro:String(coro.id_coro || "").trim(),
    nombreCoro:String(coro.nombre_coro || "").trim(),
    clave:String(coro.clave || "").trim()
  };
}

function apiV38ListarMiembros_(sessionToken, idCoroSolicitado) {
  const sesion = apiV38ValidarToken_(sessionToken);
  if (!sesion.ok) return sesion;
  const destino = apiV38CoroObjetivoAdmin_(sesion.usuario, idCoroSolicitado);
  if (!destino.ok) return destino;
  const miembros = apiV38LeerMiembros_()
    .filter(m => String(m.id_coro || "").trim().toUpperCase() === destino.idCoro)
    .map(m => ({
      idMiembro:String(m.id_miembro || ""),
      nombre:String(m.nombre || ""),
      funcion:String(m.funcion || ""),
      observaciones:String(m.observaciones || ""),
      activo:apiV2EsActivo(m.activo)
    }))
    .sort((a,b) => a.nombre.localeCompare(b.nombre,"es",{sensitivity:"base"}));
  return { ok:true, miembros:miembros, accesoCoro:apiV38DatosAccesoCoro_(destino.idCoro) };
}

function apiV38CrearMiembro_(sessionToken, entrada) {
  const sesion = apiV38ValidarToken_(sessionToken);
  if (!sesion.ok) return sesion;
  const datos = entrada || {};
  const destino = apiV38CoroObjetivoAdmin_(sesion.usuario, datos.idCoro || "");
  if (!destino.ok) return destino;
  const nombre = String(datos.nombre || "").trim();
  const funcion = String(datos.funcion || "").trim();
  const observaciones = String(datos.observaciones || "").trim();
  if (nombre.length < 2) return { ok:false, error:"Escribe el nombre del miembro." };
  if (funcion.length < 2) return { ok:false, error:"Indica su voz, instrumento o función dentro del coro." };

  const hoja = apiV38AsegurarHojaMiembros_();
  const miembros = apiV38LeerMiembros_();
  const duplicado = miembros.some(m =>
    String(m.id_coro || "").trim().toUpperCase() === destino.idCoro &&
    apiV2Normalizar(m.nombre || "") === apiV2Normalizar(nombre) &&
    apiV2EsActivo(m.activo)
  );
  if (duplicado) return { ok:false, error:"Ya existe un miembro activo con ese nombre en el coro." };

  const id = apiV38SiguienteIdMiembro_(miembros);
  const encabezados = hoja.getRange(1,1,1,hoja.getLastColumn()).getDisplayValues()[0].map(v => String(v||"").trim().toLowerCase());
  const valores = {
    id_miembro:id,
    id_coro:destino.idCoro,
    nombre:nombre,
    funcion:funcion,
    observaciones:observaciones,
    activo:true,
    fecha_alta:new Date(),
    creado_por:String(sesion.usuario.email || sesion.usuario.idUsuario || "")
  };
  const fila = hoja.getLastRow()+1;
  encabezados.forEach((h,i) => { if (Object.prototype.hasOwnProperty.call(valores,h)) hoja.getRange(fila,i+1).setValue(valores[h]); });
  return { ok:true, miembro:{idMiembro:id,nombre:nombre,funcion:funcion,observaciones:observaciones,activo:true} };
}

function apiV38CambiarEstadoMiembro_(sessionToken, idMiembro, activo, idCoroSolicitado) {
  const sesion = apiV38ValidarToken_(sessionToken);
  if (!sesion.ok) return sesion;
  const destino = apiV38CoroObjetivoAdmin_(sesion.usuario, idCoroSolicitado || "");
  if (!destino.ok) return destino;
  const hoja = apiV38AsegurarHojaMiembros_();
  const miembros = apiV38LeerMiembros_();
  const miembro = miembros.find(m => String(m.id_miembro || "") === String(idMiembro || "") && String(m.id_coro || "").trim().toUpperCase() === destino.idCoro);
  if (!miembro) return { ok:false, error:"No se encontró el miembro en este coro." };
  const fila = miembros.indexOf(miembro)+2;
  const encabezados = hoja.getRange(1,1,1,hoja.getLastColumn()).getDisplayValues()[0].map(v => String(v||"").trim().toLowerCase());
  const colActivo = encabezados.indexOf("activo")+1;
  const colFechaBaja = encabezados.indexOf("fecha_baja")+1;
  const colFechaReactivacion = encabezados.indexOf("fecha_reactivacion")+1;
  if (colActivo) hoja.getRange(fila,colActivo).setValue(!!activo);
  if (activo) {
    if (colFechaReactivacion) hoja.getRange(fila,colFechaReactivacion).setValue(new Date());
  } else {
    if (colFechaBaja) hoja.getRange(fila,colFechaBaja).setValue(new Date());
  }
  return { ok:true, idMiembro:String(idMiembro || ""), activo:!!activo };
}

function apiV38ActualizarClaveCoro_(sessionToken, idCoroSolicitado, nuevaClave) {
  const sesion = apiV38ValidarToken_(sessionToken);
  if (!sesion.ok) return sesion;
  const destino = apiV38CoroObjetivoAdmin_(sesion.usuario, idCoroSolicitado || "");
  if (!destino.ok) return destino;
  const clave = String(nuevaClave || "").trim();
  if (!/^\d{4,6}$/.test(clave)) return { ok:false, error:"La clave debe contener entre 4 y 6 dígitos." };

  const db = obtenerBaseDatos();
  const hoja = db.getSheetByName(APPCORUS_CONFIG.HOJAS.COROS);
  if (!hoja) return { ok:false, error:"No se encontró la configuración de coros." };
  const coros = apiV2LeerTabla(db, APPCORUS_CONFIG.HOJAS.COROS);
  const coro = coros.find(c => String(c.id_coro || "").trim().toUpperCase() === destino.idCoro && apiV2EsActivo(c.activo));
  if (!coro) return { ok:false, error:"El coro no está disponible." };
  const fila = coros.indexOf(coro)+2;
  const encabezados = hoja.getRange(1,1,1,hoja.getLastColumn()).getDisplayValues()[0].map(v => String(v||"").trim().toLowerCase());
  const colClave = encabezados.indexOf("clave")+1;
  if (!colClave) return { ok:false, error:"La hoja Coros no contiene la columna clave." };
  hoja.getRange(fila,colClave).setValue(clave);
  return { ok:true, accesoCoro:{idCoro:destino.idCoro,nombreCoro:destino.nombreCoro,clave:clave} };
}


// ======================================================
// APPCORUS V3.8.0.1 - COROS, COORDINADORES Y SUPERADMIN
// ======================================================

function apiV3801PuedeAdministrarEstructura_(usuario) {
  return apiV38EsGeneral_(usuario) || apiV38EsSuper_(usuario);
}

function apiV3801NormalizarRolCoordinador_(rol) {
  const n = apiV2Normalizar(rol || "");
  if (n === "superadministrador" || n === "super administrador" || n === "superadmin") return "Superadministrador";
  if (n === "administrador general" || n === "coordinador general") return "Coordinador General";
  if (n === "tesorero" || n === "tesoreria") return "Tesorero";
  return "Coordinador de coro";
}

function apiV3801ListarEstructura_(sessionToken) {
  const sesion = apiV38ValidarToken_(sessionToken);
  if (!sesion.ok) return sesion;
  if (!apiV3801PuedeAdministrarEstructura_(sesion.usuario)) return {ok:false,error:"Solo el Coordinador General o el Superadministrador pueden administrar coros y coordinadores."};

  const db = obtenerBaseDatos();
  const coros = apiV2LeerTabla(db, APPCORUS_CONFIG.HOJAS.COROS).map(c => ({
    idCoro:String(c.id_coro || "").trim(),
    nombreCoro:String(c.nombre_coro || "").trim(),
    activo:apiV2EsActivo(c.activo)
  })).filter(c => c.idCoro);

  const esSuperadmin = apiV38EsSuper_(sesion.usuario);
  let coordinadores = apiV2LeerTabla(db, APPCORUS_CONFIG.HOJAS.USUARIOS_ADMIN).map(u => ({
    idUsuario:String(u.id_usuario || "").trim(),
    email:String(u.email || "").trim().toLowerCase(),
    nombre:String(u.nombre || "").trim(),
    rol:apiV3801NormalizarRolCoordinador_(u.rol),
    idCoro:String(u.id_coro || "").trim().toUpperCase(),
    activo:apiV2EsActivo(u.activo)
  })).filter(u => u.email);
  if (!esSuperadmin) coordinadores = coordinadores.filter(u => u.rol === "Coordinador de coro");

  return {ok:true, esSuperadmin:esSuperadmin, coros:coros, coordinadores:coordinadores};
}

function apiV3801CrearCoro_(sessionToken, nombreEntrada, claveEntrada) {
  const sesion = apiV38ValidarToken_(sessionToken);
  if (!sesion.ok) return sesion;
  if (!apiV3801PuedeAdministrarEstructura_(sesion.usuario)) return {ok:false,error:"No tienes permiso para crear coros."};

  const nombre = String(nombreEntrada || "").trim().replace(/\s+/g," ");
  const clave = String(claveEntrada || "").trim();
  if (nombre.length < 3) return {ok:false,error:"Escribe el nombre del coro."};
  if (!/^\d{4,6}$/.test(clave)) return {ok:false,error:"La clave debe tener entre 4 y 6 dígitos."};

  const lock = LockService.getDocumentLock();
  lock.waitLock(10000);
  try {
    const db = obtenerBaseDatos();
    const hoja = db.getSheetByName(APPCORUS_CONFIG.HOJAS.COROS);
    if (!hoja) return {ok:false,error:"No existe la hoja Coros."};
    const coros = apiV2LeerTabla(db, APPCORUS_CONFIG.HOJAS.COROS);
    if (coros.some(c => apiV2NormalizarNombreCoro_(c.nombre_coro) === apiV2NormalizarNombreCoro_(nombre))) {
      return {ok:false,error:"Ya existe un coro con ese nombre."};
    }
    const idCoro = apiV2SiguienteIdCoro_(coros);
    const headers = hoja.getRange(1,1,1,hoja.getLastColumn()).getDisplayValues()[0].map(v => String(v||"").trim().toLowerCase());
    const valores = {id_coro:idCoro,nombre_coro:nombre,activo:true,clave:clave};
    const fila = Array(headers.length).fill("");
    headers.forEach((h,i)=>{ if (Object.prototype.hasOwnProperty.call(valores,h)) fila[i]=valores[h]; });
    hoja.appendRow(fila);
    return {ok:true,coro:{idCoro:idCoro,nombreCoro:nombre,activo:true}};
  } finally {
    lock.releaseLock();
  }
}

function apiV3803EditarCoro_(sessionToken, entrada) {
  const sesion = apiV38ValidarToken_(sessionToken);
  if (!sesion.ok) return sesion;
  if (!apiV3801PuedeAdministrarEstructura_(sesion.usuario)) return {ok:false,error:"No tienes permiso para editar coros."};
  const d = entrada || {};
  const idCoro = String(d.idCoro || "").trim().toUpperCase();
  const nombre = String(d.nombreCoro || "").trim().replace(/\s+/g," ");
  const clave = String(d.clave || "").trim();
  if (!/^COR\d{6}$/.test(idCoro)) return {ok:false,error:"Coro inválido."};
  if (nombre.length < 3) return {ok:false,error:"Escribe el nombre del coro."};
  if (clave && !/^\d{4,6}$/.test(clave)) return {ok:false,error:"La nueva clave debe tener entre 4 y 6 dígitos."};

  const db = obtenerBaseDatos();
  const hoja = db.getSheetByName(APPCORUS_CONFIG.HOJAS.COROS);
  if (!hoja) return {ok:false,error:"No existe la hoja Coros."};
  const coros = apiV2LeerTabla(db, APPCORUS_CONFIG.HOJAS.COROS);
  const actual = coros.find(c => String(c.id_coro || "").trim().toUpperCase() === idCoro);
  if (!actual) return {ok:false,error:"No se encontró el coro."};
  if (coros.some(c => String(c.id_coro || "").trim().toUpperCase() !== idCoro && apiV2NormalizarNombreCoro_(c.nombre_coro) === apiV2NormalizarNombreCoro_(nombre))) {
    return {ok:false,error:"Ya existe otro coro con ese nombre."};
  }
  const headers = hoja.getRange(1,1,1,hoja.getLastColumn()).getDisplayValues()[0].map(v => String(v||"").trim().toLowerCase());
  const rowIndex = coros.indexOf(actual) + 2;
  const valores = {nombre_coro:nombre};
  if (clave) valores.clave = clave;
  headers.forEach((h,i)=>{ if (Object.prototype.hasOwnProperty.call(valores,h)) hoja.getRange(rowIndex,i+1).setValue(valores[h]); });
  return {ok:true,coro:{idCoro:idCoro,nombreCoro:nombre,activo:apiV2EsActivo(actual.activo)}};
}

function apiV3801GuardarCoordinador_(sessionToken, entrada) {
  const sesion = apiV38ValidarToken_(sessionToken);
  if (!sesion.ok) return sesion;
  if (!apiV3801PuedeAdministrarEstructura_(sesion.usuario)) return {ok:false,error:"No tienes permiso para administrar coordinadores."};
  const esSuper = apiV38EsSuper_(sesion.usuario);
  const d = entrada || {};
  const email = String(d.email || "").trim().toLowerCase();
  const emailOriginal = String(d.emailOriginal || "").trim().toLowerCase();
  const nombre = String(d.nombre || "").trim();
  const rol = apiV3801NormalizarRolCoordinador_(d.rol || "Coordinador de coro");
  let idCoro = String(d.idCoro || "").trim().toUpperCase();
  if (rol === "Coordinador General") {
    const global = apiV38CoroGlobal_();
    if (global) idCoro = String(global.id_coro || "").trim().toUpperCase();
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return {ok:false,error:"Escribe un correo de Google válido."};
  if (nombre.length < 2) return {ok:false,error:"Escribe el nombre del coordinador."};
  if (!esSuper && rol !== "Coordinador de coro") return {ok:false,error:"El Coordinador General solo puede asignar Coordinadores de coro."};
  if (!/^COR\d{6}$/.test(idCoro) || !apiV38NombreCoro_(idCoro)) return {ok:false,error:"Selecciona el coro al que quedará ligado el coordinador."};

  const db = obtenerBaseDatos();
  const hoja = db.getSheetByName(APPCORUS_CONFIG.HOJAS.USUARIOS_ADMIN);
  if (!hoja) return {ok:false,error:"No existe la hoja Usuarios_Admin."};
  const usuarios = apiV2LeerTabla(db, APPCORUS_CONFIG.HOJAS.USUARIOS_ADMIN);
  const objetivo = usuarios.find(u => String(u.email || "").trim().toLowerCase() === (emailOriginal || email));
  const colision = usuarios.find(u => String(u.email || "").trim().toLowerCase() === email && u !== objetivo);
  if (colision) return {ok:false,error:"Ya existe otro coordinador con ese correo."};

  if (objetivo && !esSuper) {
    const rolExistente = apiV3801NormalizarRolCoordinador_(objetivo.rol);
    if (rolExistente !== "Coordinador de coro") return {ok:false,error:"Ese usuario tiene un perfil global y solo el Superadministrador puede modificarlo."};
  }

  const correoSesion = String(sesion.usuario.email || "").trim().toLowerCase();
  if (objetivo && correoSesion && String(objetivo.email || "").trim().toLowerCase() === correoSesion) {
    const rolActual = apiV3801NormalizarRolCoordinador_(objetivo.rol);
    if (rolActual === "Superadministrador" && (rol !== "Superadministrador" || email !== correoSesion)) {
      return {ok:false,error:"Por seguridad, no puedes quitarte tu propio perfil Superadministrador ni cambiar tu correo desde esta sesión."};
    }
  }

  const headers = hoja.getRange(1,1,1,hoja.getLastColumn()).getDisplayValues()[0].map(v => String(v||"").trim().toLowerCase());
  let idUsuario, rowIndex;
  if (objetivo) {
    idUsuario = String(objetivo.id_usuario || "").trim();
    rowIndex = usuarios.indexOf(objetivo)+2;
  } else {
    idUsuario = generarSiguienteId(hoja, CONFIG_IDS.usuariosAdmin);
    rowIndex = hoja.getLastRow()+1;
  }
  const valores = {id_usuario:idUsuario,email:email,nombre:nombre,rol:rol,id_coro:idCoro,activo:true};
  headers.forEach((h,i)=>{ if (Object.prototype.hasOwnProperty.call(valores,h)) hoja.getRange(rowIndex,i+1).setValue(valores[h]); });
  return {ok:true,coordinador:{idUsuario:idUsuario,email:email,nombre:nombre,rol:rol,idCoro:idCoro,activo:true}};
}

function apiV3801CambiarEstadoCoordinador_(sessionToken, emailEntrada, activoEntrada) {
  const sesion = apiV38ValidarToken_(sessionToken);
  if (!sesion.ok) return sesion;
  if (!apiV3801PuedeAdministrarEstructura_(sesion.usuario)) return {ok:false,error:"No tienes permiso para administrar coordinadores."};
  const esSuper = apiV38EsSuper_(sesion.usuario);
  const email = String(emailEntrada || "").trim().toLowerCase();
  const db = obtenerBaseDatos();
  const hoja = db.getSheetByName(APPCORUS_CONFIG.HOJAS.USUARIOS_ADMIN);
  const usuarios = apiV2LeerTabla(db, APPCORUS_CONFIG.HOJAS.USUARIOS_ADMIN);
  const usuario = usuarios.find(u => String(u.email || "").trim().toLowerCase() === email);
  if (!usuario) return {ok:false,error:"No se encontró el coordinador."};
  if (!esSuper && apiV3801NormalizarRolCoordinador_(usuario.rol) !== "Coordinador de coro") return {ok:false,error:"Solo el Superadministrador puede cambiar el estado de perfiles globales."};
  if (!activoEntrada && email === String(sesion.usuario.email || "").trim().toLowerCase()) return {ok:false,error:"No puedes desactivar tu propia sesión administrativa."};
  const headers = hoja.getRange(1,1,1,hoja.getLastColumn()).getDisplayValues()[0].map(v => String(v||"").trim().toLowerCase());
  const col = headers.indexOf("activo")+1;
  if (!col) return {ok:false,error:"Usuarios_Admin no contiene la columna activo."};
  hoja.getRange(usuarios.indexOf(usuario)+2,col).setValue(!!activoEntrada);
  return {ok:true,email:email,activo:!!activoEntrada};
}

// ======================================================
// APPCORUS V3.8.2.1 - DIAGNÓSTICO DE ARRANQUE
// ======================================================
// Endpoint público de solo lectura:
//   ?accion=estadoSistema
//
// No modifica hojas ni configuración. Sirve para comprobar
// que el Web App, la hoja principal y el catálogo de coros
// están disponibles antes de que el frontend continúe.
// ======================================================

function apiEstadoSistema_() {

  const inicio = Date.now();

  const estado = {
    ok: false,
    app: "AppCorus",
    backendVersion: APPCORUS_BACKEND_VERSION,
    apiVersion: "2.6-acceso-coro",
    fechaServidor: new Date().toISOString(),
    checks: {
      spreadsheet: false,
      hojaCoros: false,
      hojaUsuariosAdmin: false,
      listarCoros: false
    },
    corosActivos: 0,
    duracionMs: 0
  };

  try {

    const db = obtenerBaseDatos();
    estado.checks.spreadsheet = !!db;

    if (!db) {
      throw new Error("No fue posible abrir la base de datos de AppCorus.");
    }

    const hojaCoros = db.getSheetByName(APPCORUS_CONFIG.HOJAS.COROS);
    const hojaUsuarios = db.getSheetByName(APPCORUS_CONFIG.HOJAS.USUARIOS_ADMIN);

    estado.checks.hojaCoros = !!hojaCoros;
    estado.checks.hojaUsuariosAdmin = !!hojaUsuarios;

    if (!hojaCoros) {
      throw new Error("No existe la hoja Coros.");
    }

    const catalogo = apiV2ListarCorosPublicos();
    const coros = catalogo && Array.isArray(catalogo.coros)
      ? catalogo.coros
      : [];

    estado.checks.listarCoros = !!(catalogo && catalogo.ok === true);
    estado.corosActivos = coros.length;

    estado.ok =
      estado.checks.spreadsheet &&
      estado.checks.hojaCoros &&
      estado.checks.hojaUsuariosAdmin &&
      estado.checks.listarCoros;

    if (!estado.ok) {
      estado.error = "El backend respondió, pero una o más comprobaciones no pasaron.";
    }

  } catch(error) {

    estado.ok = false;
    estado.error = String(
      error && error.message
        ? error.message
        : error
    );

    console.error(
      "AppCorus · diagnóstico de arranque:",
      error
    );

  } finally {

    estado.duracionMs = Date.now() - inicio;

  }

  return estado;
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
      "estadoSistema" ||
      accion ===
      "health"
    ) {

      return responderJSON(
        apiEstadoSistema_()
      );

    }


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
// APPCORUS V3.8.0.2 - LOGIN GOOGLE EN iPHONE / iPAD
// ======================================================
// Google Identity Services exige UX por redirección en iOS.
// El token de Google NO se coloca en la URL de AppCorus.
// Se guarda por unos minutos en CacheService y se devuelve
// únicamente un código aleatorio de un solo uso.
// ======================================================

function apiV3802UrlPublica_() {
  const configurada = String(
    PropertiesService.getScriptProperties().getProperty("APPCORUS_PUBLIC_URL") || ""
  ).trim();

  return configurada || "https://iaonnes.github.io/app-coro-alianza/";
}

function apiV3802CodigoTemporal_() {
  return (
    Utilities.getUuid().replace(/-/g, "") +
    Utilities.getUuid().replace(/-/g, "")
  ).substring(0, 48);
}

function apiV3802ResponderRedirectIOS_(credential) {
  const tokenGoogle = String(credential || "").trim();
  const codigo = apiV3802CodigoTemporal_();

  if (tokenGoogle) {
    CacheService.getScriptCache().put(
      "APPCORUS_IOS_GOOGLE_" + codigo,
      tokenGoogle,
      300
    );
  }

  const destino = apiV3802UrlPublica_() +
    (apiV3802UrlPublica_().indexOf("?") >= 0 ? "&" : "?") +
    "ios_google_code=" + encodeURIComponent(codigo);

  const destinoHtml = destino
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  /*
     Apps Script sirve HtmlService dentro de un iframe. En Safari/iOS,
     una redirección automática desde ese iframe puede quedarse embebida
     en script.google.com. Un enlace target=_top iniciado por el usuario
     sí puede navegar la ventana principal de forma segura.
  */
  const html = `<!doctype html>
  <html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>Continuar a AppCorus</title>
    <style>
      *{box-sizing:border-box}
      body{margin:0;min-height:100vh;display:grid;place-items:center;padding:28px 18px;background:#f4f8fc;font-family:Arial,sans-serif;color:#173a5e}
      .card{width:min(430px,100%);background:#fff;border-radius:24px;padding:30px 24px;text-align:center;box-shadow:0 18px 50px rgba(23,58,94,.12)}
      .ok{font-size:46px;line-height:1;margin-bottom:12px}
      h1{font-size:24px;margin:0 0 10px}
      p{font-size:15px;line-height:1.5;margin:0 0 22px;color:#5d7083}
      a{display:block;width:100%;padding:15px 18px;border-radius:14px;background:#0f73c9;color:#fff;text-decoration:none;font-weight:700;font-size:16px}
      small{display:block;margin-top:14px;color:#7b8996}
    </style>
  </head>
  <body>
    <main class="card">
      <div class="ok">✅</div>
      <h1>Acceso con Google correcto</h1>
      <p>Tu cuenta ya fue validada. Toca el botón para regresar a AppCorus y completar tu sesión.</p>
      <a href="${destinoHtml}" target="_top">Continuar a AppCorus</a>
      <small>Este acceso temporal solo puede utilizarse una vez.</small>
    </main>
  </body>
  </html>`;

  return HtmlService.createHtmlOutput(html)
    .setTitle("AppCorus");
}

function apiV3802CanjearLoginGoogleIOS_(codigoEntrada, recordar, idCoroSolicitado) {
  const codigo = String(codigoEntrada || "").trim();
  if (!/^[A-Za-z0-9]{20,64}$/.test(codigo)) {
    return { ok:false, error:"El acceso de Google no es válido. Intenta nuevamente." };
  }

  const cache = CacheService.getScriptCache();
  const llave = "APPCORUS_IOS_GOOGLE_" + codigo;
  const credential = cache.get(llave);
  cache.remove(llave);

  if (!credential) {
    return {
      ok:false,
      error:"El acceso de Google expiró o ya fue utilizado. Vuelve a iniciar sesión."
    };
  }

  return apiV38IniciarSesionGoogle_(credential, !!recordar, idCoroSolicitado || "");
}


// ======================================================
// API POST
// APPCORUS API V2.4
// ======================================================



// ======================================================
// APPCORUS V3.8.4.9 - VISOR RÁPIDO: TEXTO PRIMERO (sin cambios de contrato)
// Google Docs se entregan como texto para leer/cantar.
// PDF se entrega como PDF para renderizarlo en AppCorus.
// Otros formatos compatibles usan PDF como respaldo.
// ======================================================

function apiV3848IdsCarpetasCantos_() {
  const cache = CacheService.getScriptCache();
  const clave = "APPCORUS_V3848_CARPETAS_CANTOS";
  const guardado = cache.get(clave);
  if (guardado) {
    try { return JSON.parse(guardado); } catch (_) {}
  }

  const db = obtenerBaseDatos();
  const filas = apiV2LeerTabla(db, APPCORUS_CONFIG.HOJAS.CANTOS)
    .filter(fila => apiV2EsActivo(fila.activo));
  const ids = [];
  filas.forEach(fila => {
    const id = apiV2ExtraerIdCarpetaDrive(String(fila.url || "").trim());
    if (id && !ids.includes(id)) ids.push(id);
  });
  cache.put(clave, JSON.stringify(ids), 600);
  return ids;
}

function apiV3848ArchivoPerteneceACantos_(archivo) {
  const permitidas = apiV3848IdsCarpetasCantos_();
  if (!permitidas.length) return false;

  const visitadas = {};
  let nivel = [];
  const padresArchivo = archivo.getParents();
  while (padresArchivo.hasNext()) nivel.push(padresArchivo.next());

  for (let profundidad = 0; profundidad < 5 && nivel.length; profundidad++) {
    const siguiente = [];
    for (let i = 0; i < nivel.length; i++) {
      const carpeta = nivel[i];
      const id = carpeta.getId();
      if (permitidas.includes(id)) return true;
      if (visitadas[id]) continue;
      visitadas[id] = true;
      const padres = carpeta.getParents();
      while (padres.hasNext()) siguiente.push(padres.next());
    }
    nivel = siguiente;
  }
  return false;
}

function apiV3848ObtenerHojaCanto_(sessionToken, idCoroSolicitado, idArchivo) {
  const sesion = apiV38ValidarToken_(sessionToken || "");
  if (!sesion.ok) return sesion;

  const usuario = sesion.usuario || {};
  const idCoro = String(idCoroSolicitado || usuario.idCoro || "").trim().toUpperCase();
  if (!apiV38EsSuper_(usuario) && idCoro && String(usuario.idCoro || "").trim().toUpperCase() !== idCoro) {
    return { ok:false, error:"No tienes acceso a este coro." };
  }

  const id = String(idArchivo || "").trim();
  if (!id || /^cantoral:/i.test(id)) {
    return { ok:false, error:"La referencia de la hoja no es válida." };
  }

  try {
    const archivo = DriveApp.getFileById(id);
    if (!apiV3848ArchivoPerteneceACantos_(archivo)) {
      return { ok:false, error:"Este archivo no pertenece a las carpetas configuradas del Cantoral." };
    }

    const origenMimeType = String(archivo.getMimeType() || "");
    const nombreOriginal = String(archivo.getName() || "Canto");

    // Google Docs: primero intentamos extraer texto para una lectura limpia.
    // Si DocumentApp no puede abrirlo (permisos, tipo especial, documento compartido,
    // etc.), NO abortamos: continuamos y lo convertimos a PDF como respaldo.
    if (origenMimeType === "application/vnd.google-apps.document") {
      try {
        const texto = String(DocumentApp.openById(id).getBody().getText() || "").trim();
        if (texto) {
          return {
            ok:true,
            idArchivo:id,
            nombre:nombreOriginal,
            formato:"texto",
            mimeType:"text/plain",
            origenMimeType:origenMimeType,
            texto:texto
          };
        }
      } catch(errorTexto) {
        console.warn("No fue posible extraer texto del Google Doc; se intentará PDF:", errorTexto);
      }
    }

    // Archivos de texto simples también se muestran directamente como letra.
    if (/^text\//i.test(origenMimeType)) {
      const textoPlano = String(archivo.getBlob().getDataAsString("UTF-8") || "").trim();
      if (textoPlano) {
        return {
          ok:true,
          idArchivo:id,
          nombre:nombreOriginal,
          formato:"texto",
          mimeType:"text/plain",
          origenMimeType:origenMimeType,
          texto:textoPlano
        };
      }
    }

    // PDF nativo o cualquier formato exportable: renderizar dentro de AppCorus.
    let pdf;
    if (origenMimeType === "application/pdf") {
      pdf = archivo.getBlob();
    } else {
      try {
        pdf = archivo.getAs(MimeType.PDF);
      } catch (conversionError) {
        return {
          ok:false,
          error:"Este tipo de archivo todavía no puede mostrarse dentro del visor de AppCorus.",
          mimeType:origenMimeType
        };
      }
    }

    const nombreBase = nombreOriginal.replace(/\.[^.]+$/, "");
    pdf.setName(nombreBase + ".pdf");
    return {
      ok:true,
      idArchivo:id,
      nombre:pdf.getName(),
      formato:"pdf",
      mimeType:"application/pdf",
      origenMimeType:origenMimeType,
      base64:Utilities.base64Encode(pdf.getBytes())
    };
  } catch(error) {
    console.error("Error preparando letra/hoja de canto V3.8.4.9:", error);
    return { ok:false, error:"No fue posible preparar la letra del canto." };
  }
}

function doPost(e) {

  try {

    // ==================================================
    // GOOGLE REDIRECT iOS (FORM POST)
    // ==================================================
    // Google Identity Services envía credential como
    // application/x-www-form-urlencoded en modo redirect.
    if (e && e.parameter && String(e.parameter.credential || "").trim()) {
      return apiV3802ResponderRedirectIOS_(e.parameter.credential);
    }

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
        datos.sessionToken
          ? apiV38RegistrarPushSesion_(
              datos.token || "",
              datos.sessionToken || "",
              datos.idCoro || ""
            )
          : registrarDispositivoPushCoro(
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
        datos.sessionToken
          ? apiV38ObtenerDatosSesion_(
              datos.sessionToken || "",
              datos.idCoro || ""
            )
          : apiV2ObtenerDatosCoroConClave(
              datos.idCoro || "",
              datos.clave || ""
            )
      );

    }




    // ==================================================
    // VISOR RÁPIDO DE LETRAS · V3.8.4.9
    // Acción de lectura disponible para cualquier sesión válida.
    // ==================================================

    if (accion === "obtenerHojaCanto") {
      return responderJSON(
        apiV3848ObtenerHojaCanto_(
          datos.sessionToken || "",
          datos.idCoro || "",
          datos.idArchivo || ""
        )
      );
    }

    // ==================================================
    // IDENTIDAD PÚBLICA DEL CANTORAL
    // APPCORUS V3.8.1.4
    // ==================================================

    if (
      accion ===
      "obtenerIdentidadCantoral"
    ) {

      return responderJSON(

        apiV3814ObtenerIdentidadCantoral_(
          datos.idCoro || ""
        )

      );

    }


    // ==================================================
    // APPCORUS V3.8 - SESIÓN POR PERFILES
    // ==================================================

    if (accion === "iniciarSesionCoro" || accion === "iniciarSesionCoroLegacy") {
      return responderJSON(apiV38IniciarSesionCoro_(datos.idCoro || "", datos.clave || "", !!datos.recordar));
    }

    if (accion === "iniciarSesionGoogle") {
      return responderJSON(apiV38IniciarSesionGoogle_(datos.credential || "", !!datos.recordar, datos.idCoro || ""));
    }

    if (accion === "canjearLoginGoogleIOS") {
      return responderJSON(apiV3802CanjearLoginGoogleIOS_(datos.codigo || "", !!datos.recordar, datos.idCoro || ""));
    }

    if (accion === "validarSesion") {
      return responderJSON(apiV38ValidarToken_(datos.sessionToken || ""));
    }

    if (accion === "iniciarSesionUsuario") {
      return responderJSON({ok:false,error:"Los integrantes entran seleccionando su coro y usando la clave compartida."});
    }

    if (accion === "listarMiembrosCoro") {
      return responderJSON(apiV38ListarMiembros_(datos.sessionToken || "", datos.idCoro || ""));
    }

    if (accion === "crearMiembroCoro") {
      return responderJSON(apiV38CrearMiembro_(datos.sessionToken || "", datos.miembro || {}));
    }

    if (accion === "cambiarEstadoMiembroCoro") {
      return responderJSON(apiV38CambiarEstadoMiembro_(datos.sessionToken || "", datos.idMiembro || "", !!datos.activo, datos.idCoro || ""));
    }

    if (accion === "actualizarClaveCoro") {
      return responderJSON(apiV38ActualizarClaveCoro_(datos.sessionToken || "", datos.idCoro || "", datos.nuevaClave || ""));
    }

    // ==================================================
    // APPCORUS V3.8.2.1 - TESORERÍA
    // Autorización propia: permite Tesorero sin habilitar el resto de Administración.
    // ==================================================

    if (apiTesoreriaEsAccion_(accion)) {
      return responderJSON(apiTesoreriaProcesarAccion_(accion, datos));
    }

    // ==================================================
    // APPCORUS V3.8.0.1 - ESTRUCTURA ADMINISTRATIVA
    // ==================================================

    if (accion === "obtenerEstructuraAdmin") {
      return responderJSON(apiV3801ListarEstructura_(datos.sessionToken || ""));
    }

    if (accion === "crearCoro") {
      return responderJSON(apiV3801CrearCoro_(datos.sessionToken || "", datos.nombreCoro || "", datos.clave || ""));
    }

    if (accion === "editarCoroAdmin") {
      return responderJSON(apiV3803EditarCoro_(datos.sessionToken || "", datos.coro || {}));
    }

    if (accion === "guardarCoordinadorAdmin") {
      return responderJSON(apiV3801GuardarCoordinador_(datos.sessionToken || "", datos.coordinador || {}));
    }

    if (accion === "cambiarEstadoCoordinadorAdmin") {
      return responderJSON(apiV3801CambiarEstadoCoordinador_(datos.sessionToken || "", datos.email || "", !!datos.activo));
    }

    // ==================================================
    // VALIDAR CREADOR DE CORO
    // COMPATIBILIDAD CON EL FRONTEND V3.8.5.8
    // ==================================================
    //
    // Esta ruta SOLO valida la identidad Google y comprueba
    // que la cuenta no esté ya registrada en Administración.
    // NO reactiva la creación pública de coros.
    // Los coros continúan creándose únicamente desde una
    // sesión General/Superadmin mediante la acción crearCoro.
    // ==================================================

    if (accion === "validarCreadorCoro") {
      return responderJSON(
        apiV2ValidarCreadorCoro(
          datos.credential || ""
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
    // CREAR ACTIVIDAD
    // APPCORUS V3.7.7 - ACTIVIDAD + ENSAYOS
    //
    // No sustituye todavía al flujo existente de crearEvento.
    // Se incorpora como endpoint nuevo para probar primero
    // Celebración + ensayo(s) sin romper eventos anteriores.
    // ==================================================

    if (
      accion ===
      "crearActividad"
    ) {

      const resultadoActividad =
        apiV2CrearActividadAdmin(
          datos.actividad || {},
          usuario
        );


      return responderJSON(

        firebaseProcesarNotificacionActividad_(
          resultadoActividad
        )

      );

    }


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
    // CREAR CANTO EN CANTORAL
    // APPCORUS V3.7.9.6
    // Admin de coro -> CORO / Admin general -> GLOBAL
    // ==================================================

    if (
      accion ===
      "crearCantoCantoral"
    ) {

      return responderJSON(
        apiV2CrearCantoCantoralAdmin_(
          datos.canto || {},
          usuario
        )
      );

    }


    // ==================================================
    // EDITAR / ELIMINAR CANTO EN CANTORAL
    // APPCORUS V3.8.1.1
    // ==================================================

    if (
      accion ===
      "editarCantoCantoral"
    ) {

      return responderJSON(

        apiV3811EditarCantoCantoralAdmin_(
          datos.canto || {},
          usuario
        )

      );

    }


    if (
      accion ===
      "eliminarCantoCantoral"
    ) {

      return responderJSON(

        apiV3811EliminarCantoCantoralAdmin_(
          datos.codigo || "",
          usuario
        )

      );

    }


    // ==================================================
    // PERSONALIZAR / RESTAURAR CANTO HISTÓRICO
    // APPCORUS V3.8.1.3
    // ==================================================

    if (
      accion ===
      "guardarCantoHistoricoCantoral"
    ) {

      return responderJSON(

        apiV3813GuardarCantoHistoricoCantoral_(
          datos.canto || {},
          usuario,
          datos.alcanceObjetivo || "",
          datos.idCoroObjetivo || ""
        )

      );

    }


    if (
      accion ===
      "restaurarCantoHistoricoCantoral"
    ) {

      return responderJSON(

        apiV3813RestaurarCantoHistoricoCantoral_(
          datos.codigo || "",
          usuario,
          datos.alcanceObjetivo || "",
          datos.idCoroObjetivo || ""
        )

      );

    }


    // ==================================================
    // IDENTIDAD DEL CANTORAL
    // APPCORUS V3.8.1.5
    // ==================================================

    if (
      accion ===
      "guardarIdentidadCantoral"
    ) {

      return responderJSON(

        apiV3814GuardarIdentidadCantoral_(
          datos || {},
          usuario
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


  const cantoralDB =
    apiV2LeerCantoralApp_(
      db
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
      eventosActivos,
      corosDB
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


  const cantoral =
    apiV2ConstruirCantoralApp_(
      cantoralDB,
      idCoro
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
    cantoral,
    eventos,
    catalogos,

    meta: {

      apiVersion:
        "2.7-calendario-liturgico",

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
  eventosDB,
  corosDB
) {

  const corosPorId = {};

  (corosDB || []).forEach(
    coro => {
      const id = String(coro.id_coro || "").trim();
      if (id) {
        corosPorId[id] = String(coro.nombre_coro || "").trim();
      }
    }
  );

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

        tiempoLiturgico:
          apiV2NormalizarTiempoLiturgicoEvento_(
            evento.tiempo_liturgico ||
            ""
          ),

        coroAsignado:
          String(
            evento.coro_asignado ||
            ""
          )
          .trim()
          .toUpperCase(),

        nombreCoroAsignado:
          (() => {
            const asignado = String(
              evento.coro_asignado ||
              ""
            ).trim().toUpperCase();

            if (!asignado) {
              return "";
            }

            if (asignado === "UNIVERSAL") {
              return "Universal";
            }

            return corosPorId[asignado] || asignado;
          })(),

        idActividad:
          String(
            evento.id_actividad ||
            ""
          )
          .trim(),

        rolEvento:
          String(
            evento.rol_evento ||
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

        idActividad:
          String(
            evento.id_actividad ||
            ""
          )
          .trim(),

        rolEvento:
          String(
            evento.rol_evento ||
            ""
          )
          .trim()
          .toUpperCase(),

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

  const perfil = String(usuario && usuario.perfil || "").trim().toUpperCase();
  if (perfil === "COORDINADOR_GENERAL" || perfil === "SUPERADMIN") return true;

  const rol = apiV2Normalizar(usuario && usuario.rol || "");
  return (
    rol === "administrador general" ||
    rol === "coordinador general" ||
    rol === "superadministrador" ||
    rol === "super administrador" ||
    rol === "superadmin"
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


  if (apiV38EsSuper_(usuario)) {
    return { ok:true, alcance:alcanceEvento || "CORO", idCoro:idCoroEvento || "" };
  }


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

  const sesionAppCorus =
    apiV38ValidarTokenAdministrador_(
      credential
    );

  if (sesionAppCorus !== null) {
    return sesionAppCorus;
  }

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


    const rolNormalizado = apiV2Normalizar(rol);
    const esAdminGeneral =
      rolNormalizado === "administrador general" ||
      rolNormalizado === "coordinador general" ||
      rolNormalizado === "superadministrador" ||
      rolNormalizado === "super administrador" ||
      rolNormalizado === "superadmin";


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
// COLUMNAS DE ACTIVIDAD EN EVENTOS
// APPCORUS V3.7.7 - PASO 2A
//
// L id_actividad
// M rol_evento
//
// Se buscan por encabezado para no depender de una posición
// fija si la hoja cambia en el futuro.
// ======================================================

function obtenerColumnasActividadEventos_(
  hoja
) {

  const ultimaColumna =
    Math.max(
      hoja.getLastColumn(),
      13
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
          String(
            valor || ""
          )
          .trim()
          .toLowerCase()
      );


  const indiceActividad =
    encabezados.indexOf(
      "id_actividad"
    );


  const indiceRol =
    encabezados.indexOf(
      "rol_evento"
    );


  if (
    indiceActividad === -1 ||
    indiceRol === -1
  ) {

    throw new Error(
      'La hoja Eventos debe contener las columnas "id_actividad" y "rol_evento".'
    );

  }


  return {

    idActividad:
      indiceActividad + 1,

    rolEvento:
      indiceRol + 1

  };

}


// ======================================================
// COLUMNAS CALENDARIO LITÚRGICO / CORO ASIGNADO
// APPCORUS V3.7.9.8
//
// Se crean automáticamente si todavía no existen.
// tiempo_liturgico: controla el marcador de color del calendario.
// coro_asignado: solo indica qué coro atiende una actividad GLOBAL;
//                NO modifica quién puede verla.
// ======================================================

function asegurarColumnasCalendarioLiturgicoEventos_(
  hoja
) {

  let ultimaColumna =
    Math.max(
      hoja.getLastColumn(),
      13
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
          String(valor || "")
            .trim()
            .toLowerCase()
      );


  function asegurar(nombre) {

    let indice =
      encabezados.indexOf(
        nombre
      );


    if (indice === -1) {

      ultimaColumna++;

      hoja
        .getRange(
          1,
          ultimaColumna
        )
        .setValue(
          nombre
        );

      encabezados.push(
        nombre
      );

      indice =
        encabezados.length - 1;

    }


    return indice + 1;

  }


  return {

    tiempoLiturgico:
      asegurar(
        "tiempo_liturgico"
      ),

    coroAsignado:
      asegurar(
        "coro_asignado"
      )

  };

}


function apiV2NormalizarTiempoLiturgicoEvento_(
  valor
) {

  const original =
    String(valor || "")
      .trim();


  if (!original) {
    return "";
  }


  const normalizado =
    apiV2Normalizar(
      original
    );


  const equivalencias = {
    "tiempo ordinario": "Tiempo Ordinario",
    "ordinario": "Tiempo Ordinario",
    "adviento": "Adviento",
    "navidad": "Navidad",
    "cuaresma": "Cuaresma",
    "pascua": "Pascua",
    "tiempo pascual": "Pascua",
    "pentecostes": "Pentecostés",
    "gaudete": "Gaudete / Laetare",
    "laetare": "Gaudete / Laetare",
    "gaudete / laetare": "Gaudete / Laetare",
    "no aplica": "No aplica"
  };


  return (
    equivalencias[normalizado] ||
    original
  );

}


function apiV2ValidarCoroAsignadoEvento_(
  valor,
  usuario,
  db
) {

  const alcanceUsuario =
    apiV2ObtenerAlcanceAdministrador(
      usuario
    );


  if (!alcanceUsuario.esGeneral) {

    return {
      ok: true,
      valor:
        String(
          alcanceUsuario.idCoro ||
          ""
        ).trim()
    };

  }


  const solicitado =
    String(
      valor ||
      "UNIVERSAL"
    )
    .trim()
    .toUpperCase();


  if (
    !solicitado ||
    solicitado ===
      "UNIVERSAL"
  ) {

    return {
      ok: true,
      valor: "UNIVERSAL"
    };

  }


  const coros =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.COROS
    );


  const existe =
    coros.some(
      fila =>
        apiV2EsActivo(
          fila.activo
        )
        &&
        String(
          fila.id_coro ||
          ""
        )
        .trim()
        .toUpperCase() ===
          solicitado
    );


  if (!existe) {

    return {
      ok: false,
      error:
        "El coro asignado no existe o no está activo."
    };

  }


  return {
    ok: true,
    valor: solicitado
  };

}


// ======================================================
// GENERAR SIGUIENTE ID DE ACTIVIDAD
// ======================================================
//
// ACT000001, ACT000002...
//
// El ID se calcula comparando:
// - el contador guardado en DocumentProperties
// - los IDs reales existentes en Eventos
//
// Esta función se ejecuta dentro del mismo DocumentLock
// utilizado al crear toda la actividad.
// ======================================================

function generarSiguienteIdActividad_(
  hoja,
  columnaIdActividad
) {

  const propiedades =
    PropertiesService
      .getDocumentProperties();


  const guardado =
    Number(
      propiedades.getProperty(
        "ULTIMO_ID_ACTIVIDAD"
      )
    ) || 0;


  let mayorEnHoja =
    0;


  if (
    hoja.getLastRow() >= 2
  ) {

    const valores =
      hoja
        .getRange(
          2,
          columnaIdActividad,
          hoja.getLastRow() - 1,
          1
        )
        .getDisplayValues()
        .flat();


    valores.forEach(
      valor => {

        const coincidencia =
          String(
            valor || ""
          )
          .trim()
          .toUpperCase()
          .match(
            /^ACT(\d{6})$/
          );


        if (
          coincidencia
        ) {

          mayorEnHoja =
            Math.max(
              mayorEnHoja,
              Number(
                coincidencia[1]
              ) || 0
            );

        }

      }
    );

  }


  const siguiente =
    Math.max(
      guardado,
      mayorEnHoja
    ) + 1;


  propiedades.setProperty(
    "ULTIMO_ID_ACTIVIDAD",
    String(
      siguiente
    )
  );


  return (
    "ACT" +
    String(
      siguiente
    )
    .padStart(
      6,
      "0"
    )
  );

}


// ======================================================
// NORMALIZAR / VALIDAR EVENTO DE UNA ACTIVIDAD
// ======================================================

function apiV2PrepararEventoActividad_(
  evento,
  opciones
) {

  const datos =
    evento &&
    typeof evento ===
      "object"
      ? evento
      : {};


  const config =
    opciones &&
    typeof opciones ===
      "object"
      ? opciones
      : {};


  const fecha =
    convertirFechaISOFormulario(
      datos.fecha
    );


  if (!fecha) {

    return {
      ok: false,
      error:
        "La fecha no es válida."
    };

  }


  const hora =
    convertirHoraFormulario(
      datos.hora
    );


  if (!hora) {

    return {
      ok: false,
      error:
        "La hora no es válida."
    };

  }


  const tipo =
    String(
      config.tipoForzado ||
      datos.tipo ||
      ""
    )
    .trim();


  let descripcion =
    String(
      datos.descripcion ||
      ""
    )
    .trim();


  if (
    !descripcion &&
    config.descripcionPorDefecto
  ) {

    descripcion =
      String(
        config.descripcionPorDefecto
      )
      .trim();

  }


  const lugar =
    String(
      datos.lugar ||
      ""
    )
    .trim();


  const referencia =
    String(
      datos.referencia ||
      ""
    )
    .trim();


  const tiempoLiturgico =
    apiV2NormalizarTiempoLiturgicoEvento_(
      datos.tiempoLiturgico ||
      datos.tiempo_liturgico ||
      ""
    );


  if (!tipo) {

    return {
      ok: false,
      error:
        "Selecciona el tipo de evento."
    };

  }


  if (!descripcion) {

    return {
      ok: false,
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
      ok: false,
      error:
        "El tipo de evento no existe en el catálogo: " +
        tipo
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
      ok: false,
      error:
        "La ubicación seleccionada no existe en el catálogo: " +
        lugar
    };

  }


  return {

    ok:
      true,

    evento: {

      fecha:
        fecha,

      hora:
        hora,

      tipo:
        tipo,

      descripcion:
        descripcion,

      lugar:
        lugar,

      referencia:
        referencia,

      tiempoLiturgico:
        tiempoLiturgico,

      activo:
        datos.activo !== false

    }

  };

}


// ======================================================
// CREAR ACTIVIDAD
// APPCORUS V3.7.7 - PASO 2A
//
// Modos admitidos:
//
// CELEBRACION:
//   - 1 celebración obligatoria
//   - 0..N ensayos de preparación
//   - todos comparten el mismo id_actividad
//
// ENSAYO_INDEPENDIENTE:
//   - crea un solo evento
//   - conserva su propio id_actividad
//
// Los eventos antiguos con id_actividad / rol_evento vacíos
// siguen funcionando sin migración.
// ======================================================

function apiV2CrearActividadAdmin(
  actividad,
  usuario
) {

  const datos =
    actividad &&
    typeof actividad ===
      "object"
      ? actividad
      : {};


  const modo =
    String(
      datos.modo ||
      "CELEBRACION"
    )
    .trim()
    .toUpperCase();


  if (
    modo !==
      "CELEBRACION" &&
    modo !==
      "ENSAYO_INDEPENDIENTE"
  ) {

    return {
      ok: false,
      error:
        "El tipo de actividad no es válido."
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
      ok: false,
      error:
        "El usuario no tiene un coro asignado."
    };

  }


  const eventosPreparados =
    [];


  if (
    modo ===
    "CELEBRACION"
  ) {

    const celebracion =
      apiV2PrepararEventoActividad_(
        datos.celebracion || {},
        {}
      );


    if (
      !celebracion.ok
    ) {

      return {
        ok: false,
        error:
          "Celebración: " +
          celebracion.error
      };

    }


    eventosPreparados.push({
      rolEvento:
        "CELEBRACION",
      evento:
        celebracion.evento
    });


    const ensayos =
      Array.isArray(
        datos.ensayos
      )
        ? datos.ensayos
        : [];


    for (
      let i = 0;
      i < ensayos.length;
      i++
    ) {

      const descripcionBase =
        "Ensayo de preparación - " +
        celebracion
          .evento
          .descripcion;


      const ensayo =
        apiV2PrepararEventoActividad_(
          ensayos[i],
          {
            tipoForzado:
              "Ensayo",
            descripcionPorDefecto:
              descripcionBase
          }
        );


      if (
        !ensayo.ok
      ) {

        return {
          ok: false,
          error:
            "Ensayo " +
            String(
              i + 1
            ) +
            ": " +
            ensayo.error
        };

      }


      eventosPreparados.push({
        rolEvento:
          "ENSAYO",
        evento:
          ensayo.evento
      });

    }

  }
  else {

    const ensayoIndependiente =
      apiV2PrepararEventoActividad_(
        datos.ensayo || {},
        {
          tipoForzado:
            "Ensayo",
          descripcionPorDefecto:
            "Ensayo general"
        }
      );


    if (
      !ensayoIndependiente.ok
    ) {

      return {
        ok: false,
        error:
          "Ensayo: " +
          ensayoIndependiente.error
      };

    }


    eventosPreparados.push({
      rolEvento:
        "ENSAYO_INDEPENDIENTE",
      evento:
        ensayoIndependiente.evento
    });

  }


  const db =
    obtenerBaseDatos();


  const coroAsignadoValidado =
    apiV2ValidarCoroAsignadoEvento_(
      datos.coroAsignado ||
      (
        datos.celebracion &&
        datos.celebracion.coroAsignado
      ) ||
      "",
      usuario,
      db
    );


  if (!coroAsignadoValidado.ok) {

    return coroAsignadoValidado;

  }


  const coroAsignadoEvento =
    coroAsignadoValidado.valor;


  const hoja =
    db.getSheetByName(
      APPCORUS_CONFIG
        .HOJAS
        .EVENTOS
    );


  if (!hoja) {

    return {
      ok: false,
      error:
        "No existe la hoja Eventos."
    };

  }


  const lock =
    LockService
      .getDocumentLock();


  const filasEscritas =
    [];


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


    const columnasActividad =
      obtenerColumnasActividadEventos_(
        hoja
      );


    const columnasCalendario =
      asegurarColumnasCalendarioLiturgicoEventos_(
        hoja
      );


    const idActividad =
      generarSiguienteIdActividad_(
        hoja,
        columnasActividad.idActividad
      );


    const filaInicial =
      obtenerSiguienteFilaEvento(
        hoja
      );


    const creados =
      [];


    for (
      let i = 0;
      i < eventosPreparados.length;
      i++
    ) {

      const preparado =
        eventosPreparados[i];


      const idEvento =
        generarSiguienteId(
          hoja,
          CONFIG_IDS.eventos
        );


      const fila =
        filaInicial + i;


      const evento =
        preparado.evento;


      hoja
        .getRange(
          fila,
          1,
          1,
          8
        )
        .setValues([[
          idEvento,
          evento.fecha,
          evento.hora,
          evento.tipo,
          evento.descripcion,
          evento.lugar,
          evento.referencia,
          evento.activo
        ]]);


      hoja
        .getRange(
          fila,
          columnaEstado
        )
        .setValue(
          "Programado"
        );


      hoja
        .getRange(
          fila,
          columnasMulticoro.idCoro
        )
        .setValue(
          idCoroEvento
        );


      hoja
        .getRange(
          fila,
          columnasMulticoro.alcance
        )
        .setValue(
          alcanceEvento
        );


      hoja
        .getRange(
          fila,
          columnasActividad.idActividad
        )
        .setValue(
          idActividad
        );


      hoja
        .getRange(
          fila,
          columnasActividad.rolEvento
        )
        .setValue(
          preparado.rolEvento
        );


      hoja
        .getRange(
          fila,
          columnasCalendario.tiempoLiturgico
        )
        .setValue(
          preparado.rolEvento ===
            "CELEBRACION"
            ? evento.tiempoLiturgico || ""
            : ""
        );


      hoja
        .getRange(
          fila,
          columnasCalendario.coroAsignado
        )
        .setValue(
          coroAsignadoEvento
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


      filasEscritas.push(
        fila
      );


      creados.push({
        idEvento:
          idEvento,
        rolEvento:
          preparado.rolEvento
      });

    }


    SpreadsheetApp.flush();


    const celebracionCreada =
      creados.find(
        item =>
          item.rolEvento ===
          "CELEBRACION"
      );


    const ensayosCreados =
      creados
        .filter(
          item =>
            item.rolEvento ===
              "ENSAYO" ||
            item.rolEvento ===
              "ENSAYO_INDEPENDIENTE"
        )
        .map(
          item =>
            item.idEvento
        );


    console.log(
      "Actividad creada:",
      idActividad,
      JSON.stringify(
        creados
      )
    );


    return {

      ok:
        true,

      mensaje:
        modo ===
        "CELEBRACION"
          ? "Actividad creada correctamente."
          : "Ensayo independiente creado correctamente.",

      idActividad:
        idActividad,

      modo:
        modo,

      idEventoCelebracion:
        celebracionCreada
          ? celebracionCreada.idEvento
          : "",

      idsEnsayos:
        ensayosCreados,

      eventos:
        creados,

      idCoro:
        idCoroEvento,

      alcance:
        alcanceEvento,

      coroAsignado:
        coroAsignadoEvento

    };


  } catch(error) {

    /*
       Si ocurre un error inesperado durante la escritura,
       limpiamos las filas insertadas en esta operación.
       Los contadores pueden dejar un salto, lo cual es válido
       y evita reutilizar IDs potencialmente expuestos.
    */
    filasEscritas.forEach(
      fila => {

        try {

          hoja
            .getRange(
              fila,
              1,
              1,
              Math.max(
                hoja.getLastColumn(),
                13
              )
            )
            .clearContent();

        } catch(errorRollback) {

          console.error(
            "No fue posible revertir la fila:",
            fila,
            errorRollback
          );

        }

      }
    );


    console.error(
      "Error creando actividad:",
      error
    );


    return {

      ok:
        false,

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

      // Ignorar error al liberar lock.

    }

  }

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


  const tiempoLiturgico =
    apiV2NormalizarTiempoLiturgicoEvento_(
      evento.tiempoLiturgico ||
      evento.tiempo_liturgico ||
      ""
    );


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


  const coroAsignadoValidado =
    apiV2ValidarCoroAsignadoEvento_(
      evento.coroAsignado ||
      "",
      usuario,
      db
    );


  if (!coroAsignadoValidado.ok) {

    return coroAsignadoValidado;

  }


  const coroAsignadoEvento =
    coroAsignadoValidado.valor;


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


    const columnasCalendario =
      asegurarColumnasCalendarioLiturgicoEventos_(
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
        columnasCalendario.tiempoLiturgico
      )
      .setValue(
        tiempoLiturgico
      );


    hoja
      .getRange(
        ultimaFila,
        columnasCalendario.coroAsignado
      )
      .setValue(
        coroAsignadoEvento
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
        alcanceEvento,

      coroAsignado:
        coroAsignadoEvento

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


  const columnasCalendario =
    asegurarColumnasCalendarioLiturgicoEventos_(
      hoja
    );


  const tiempoLiturgicoActual =
    apiV2NormalizarTiempoLiturgicoEvento_(
      hoja
        .getRange(
          fila,
          columnasCalendario.tiempoLiturgico
        )
        .getDisplayValue()
    );


  const tiempoLiturgicoNuevo =
    Object.prototype
      .hasOwnProperty
      .call(
        evento,
        "tiempoLiturgico"
      )
      ? apiV2NormalizarTiempoLiturgicoEvento_(
          evento.tiempoLiturgico
        )
      : tiempoLiturgicoActual;


  let coroAsignadoNuevo =
    String(
      hoja
        .getRange(
          fila,
          columnasCalendario.coroAsignado
        )
        .getDisplayValue() ||
      ""
    )
    .trim()
    .toUpperCase();


  if (
    Object.prototype
      .hasOwnProperty
      .call(
        evento,
        "coroAsignado"
      )
  ) {

    const coroAsignadoValidado =
      apiV2ValidarCoroAsignadoEvento_(
        evento.coroAsignado,
        usuario,
        db
      );


    if (!coroAsignadoValidado.ok) {
      return coroAsignadoValidado;
    }


    coroAsignadoNuevo =
      coroAsignadoValidado.valor;

  }
  else if (!coroAsignadoNuevo) {

    coroAsignadoNuevo =
      accesoEvento.alcance ===
        "GLOBAL"
        ? "UNIVERSAL"
        : accesoEvento.idCoro || "";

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
      columnasCalendario.tiempoLiturgico
    )
    .setValue(
      tiempoLiturgicoNuevo
    );


  hoja
    .getRange(
      fila,
      columnasCalendario.coroAsignado
    )
    .setValue(
      coroAsignadoNuevo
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
// APPCORUS V3.8.3.6 · VALORES MÚLTIPLES DE CANTORAL
// Se conservan las columnas existentes de Google Sheets.
// Los valores se guardan separados por " | " para evitar
// una migración destructiva de la hoja actual.
// ======================================================

function apiV3829ListaMultipleCantoral_(valor) {
  const origen = Array.isArray(valor)
    ? valor
    : String(valor || "").split(/\\s*\\|\\s*|\\s*;\\s*/);

  const vistos = {};
  return origen
    .map(item => String(item || "").trim())
    .filter(item => {
      if (!item) return false;
      const clave = item.toLowerCase();
      if (vistos[clave]) return false;
      vistos[clave] = true;
      return true;
    });
}

function apiV3829SerializarMultipleCantoral_(valor) {
  return apiV3829ListaMultipleCantoral_(valor).join(" | ");
}

// ======================================================
// CANTORAL APP - V3.7.9.6
// ======================================================

function apiV2ObtenerHojaCantoralApp_(
  db,
  crearSiNoExiste
) {

  let hoja =
    db.getSheetByName(
      APPCORUS_CONFIG.HOJAS.CANTORAL_APP
    );

  if (
    !hoja &&
    crearSiNoExiste
  ) {

    hoja =
      db.insertSheet(
        APPCORUS_CONFIG.HOJAS.CANTORAL_APP
      );

    const encabezados = [[
      "codigo",
      "titulo",
      "tiempo_liturgico",
      "momento_misa",
      "clasificacion",
      "letra_acordes",
      "url_video",
      "alcance",
      "id_coro",
      "activo",
      "fecha_creacion",
      "creado_por"
    ]];

    hoja
      .getRange(1, 1, 1, encabezados[0].length)
      .setValues(encabezados);

    hoja.setFrozenRows(1);
    hoja.getRange(1, 1, 1, encabezados[0].length)
      .setFontWeight("bold");
  }

  return hoja;
}


function apiV2LeerCantoralApp_(
  db
) {

  const hoja =
    apiV2ObtenerHojaCantoralApp_(
      db,
      false
    );

  if (!hoja) {
    return [];
  }

  return apiV2LeerTabla(
    db,
    APPCORUS_CONFIG.HOJAS.CANTORAL_APP
  );
}


function apiV2ConstruirCantoralApp_(
  filas,
  idCoro
) {

  const coro =
    String(idCoro || "").trim();

  return (filas || [])
    .filter(
      fila => {

        if (!apiV2EsActivo(fila.activo)) {
          return false;
        }

        const alcance =
          String(fila.alcance || "")
            .trim()
            .toUpperCase();

        const idCoroCanto =
          String(fila.id_coro || "")
            .trim();

        return (
          alcance === "GLOBAL"
          ||
          (
            alcance === "CORO"
            &&
            idCoroCanto === coro
          )
        );
      }
    )
    .sort(
      (a, b) => {

        const alcanceA =
          String(a.alcance || "")
            .trim()
            .toUpperCase();

        const alcanceB =
          String(b.alcance || "")
            .trim()
            .toUpperCase();

        const prioridadA =
          alcanceA === "CORO"
            ? 1
            : 0;

        const prioridadB =
          alcanceB === "CORO"
            ? 1
            : 0;

        return prioridadA - prioridadB;

      }
    )
    .map(
      fila => ({
        codigo: String(fila.codigo || "").trim().toUpperCase(),
        titulo: String(fila.titulo || "").trim(),
        tiempo: apiV3829SerializarMultipleCantoral_(fila.tiempo_liturgico || ""),
        momento: apiV3829SerializarMultipleCantoral_(fila.momento_misa || ""),
        tiempos: apiV3829ListaMultipleCantoral_(fila.tiempo_liturgico || ""),
        momentos: apiV3829ListaMultipleCantoral_(fila.momento_misa || ""),
        clasificacion: String(fila.clasificacion || "").trim(),
        letra: String(fila.letra_acordes || ""),
        urlVideo: String(fila.url_video || "").trim(),
        alcance: String(fila.alcance || "").trim().toUpperCase(),
        idCoro: String(fila.id_coro || "").trim()
      })
    )
    .filter(
      canto =>
        canto.codigo &&
        canto.titulo
    );
}


function apiV2NormalizarYoutubeCantoral_(
  url
) {

  const texto =
    String(url || "").trim();

  if (!texto) {
    return "";
  }

  let id = "";

  let coincidencia =
    texto.match(
      /youtu\.be\/([A-Za-z0-9_-]{6,})/i
    );

  if (coincidencia) {
    id = coincidencia[1];
  }

  if (!id) {
    coincidencia =
      texto.match(
        /youtube\.com\/(?:watch\?[^#]*v=|shorts\/|live\/)([A-Za-z0-9_-]{6,})/i
      );

    if (coincidencia) {
      id = coincidencia[1];
    }
  }

  if (!id) {
    throw new Error(
      "El enlace del video no parece ser un enlace válido de YouTube."
    );
  }

  return (
    "https://youtu.be/" +
    String(id).substring(0, 11)
  );
}


function apiV2SiguienteCodigoCantoral_(
  filas
) {

  let maximo = 165;

  (filas || []).forEach(
    fila => {
      const texto =
        String(fila.codigo || "")
          .trim()
          .toUpperCase();

      const coincidencia =
        texto.match(/^C(\d{3,})$/);

      if (coincidencia) {
        maximo =
          Math.max(
            maximo,
            Number(coincidencia[1]) || 0
          );
      }
    }
  );

  return (
    "C" +
    String(maximo + 1)
      .padStart(3, "0")
  );
}


function apiV2CrearCantoCantoralAdmin_(
  canto,
  usuario
) {

  const titulo =
    String(canto.titulo || "").trim();

  const tiempos =
    apiV3829ListaMultipleCantoral_(canto.tiempos || canto.tiempo || "");

  const momentos =
    apiV3829ListaMultipleCantoral_(canto.momentos || canto.momento || "");

  const tiempo =
    apiV3829SerializarMultipleCantoral_(tiempos);

  const momento =
    apiV3829SerializarMultipleCantoral_(momentos);

  const clasificacion =
    String(canto.clasificacion || "Ninguna").trim() || "Ninguna";

  const letra =
    String(canto.letra || "").trim();

  const urlVideo =
    apiV2NormalizarYoutubeCantoral_(
      canto.urlVideo || ""
    );

  if (!titulo) {
    return {
      ok: false,
      error: "Escribe el título del canto."
    };
  }

  if (!tiempos.length) {
    return {
      ok: false,
      error: "Agrega al menos un tiempo litúrgico."
    };
  }

  if (!momentos.length) {
    return {
      ok: false,
      error: "Agrega al menos un momento de la misa."
    };
  }

  if (!letra) {
    return {
      ok: false,
      error: "Pega la letra y los acordes del canto."
    };
  }

  const esGeneral =
    Boolean(
      usuario &&
      (
        usuario.esAdminGeneral === true
        ||
        String(usuario.alcance || "")
          .trim()
          .toUpperCase() === "GLOBAL"
      )
    );

  const alcance =
    esGeneral
      ? "GLOBAL"
      : "CORO";

  const idCoro =
    esGeneral
      ? ""
      : String(usuario.idCoro || "").trim();

  if (
    alcance === "CORO" &&
    !idCoro
  ) {
    return {
      ok: false,
      error: "No fue posible identificar el coro del administrador."
    };
  }

  const lock =
    LockService.getScriptLock();

  lock.waitLock(10000);

  try {

    const db =
      obtenerBaseDatos();

    const hoja =
      apiV2ObtenerHojaCantoralApp_(
        db,
        true
      );

    const filas =
      apiV2LeerCantoralApp_(
        db
      );

    const codigo =
      apiV2SiguienteCodigoCantoral_(
        filas
      );

    const fecha =
      Utilities.formatDate(
        new Date(),
        Session.getScriptTimeZone(),
        "yyyy-MM-dd HH:mm:ss"
      );

    hoja.appendRow([
      codigo,
      titulo,
      tiempo,
      momento,
      clasificacion,
      letra,
      urlVideo,
      alcance,
      idCoro,
      true,
      fecha,
      String(usuario.email || usuario.nombre || "").trim()
    ]);

    return {
      ok: true,
      codigo: codigo,
      alcance: alcance,
      idCoro: idCoro,
      canto: {
        codigo: codigo,
        titulo: titulo,
        tiempo: tiempo,
        momento: momento,
        tiempos: tiempos,
        momentos: momentos,
        clasificacion: clasificacion,
        letra: letra,
        urlVideo: urlVideo
      }
    };

  } finally {

    lock.releaseLock();

  }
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


  if (apiV38EsSuper_(usuario)) return eventos;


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
              "https://iaonnes.github.io/app-coro-alianza/assets/logoAppCorusSimbolo.png",

            badge:
              "https://iaonnes.github.io/app-coro-alianza/assets/logoAppCorusSimbolo.png"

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


// APPCORUS V3.7.7
// PUSH AL CREAR UNA ACTIVIDAD
//
// Regla:
// - CELEBRACION: envía UNA sola notificación usando
//   el evento principal. Los ensayos no generan push
//   adicional en el momento de crear toda la actividad.
// - ENSAYO_INDEPENDIENTE: sí envía una notificación
//   propia porque es el único evento creado.
// ======================================================

function firebaseProcesarNotificacionActividad_(
  resultadoActividad
) {

  if (
    !resultadoActividad ||
    !resultadoActividad.ok
  ) {

    return resultadoActividad;

  }


  const modo =
    String(
      resultadoActividad.modo ||
      ""
    )
    .trim()
    .toUpperCase();


  let idEventoObjetivo =
    String(
      resultadoActividad
        .idEventoCelebracion ||
      ""
    )
    .trim();


  if (
    !idEventoObjetivo
  ) {

    const eventos =
      Array.isArray(
        resultadoActividad.eventos
      )
        ? resultadoActividad.eventos
        : [];


    const primero =
      eventos.find(
        item =>
          item &&
          item.idEvento
      );


    idEventoObjetivo =
      String(
        primero &&
        primero.idEvento ||
        ""
      )
      .trim();

  }


  if (
    !idEventoObjetivo
  ) {

    return {
      ...resultadoActividad,

      notificacion: {
        ok: false,
        error:
          "La actividad se creó, pero no se encontró un evento para notificar."
      }
    };

  }


  try {

    const evento =
      firebaseObtenerEventoParaNotificacion_(
        idEventoObjetivo
      );


    const esEnsayoIndependiente =
      modo ===
      "ENSAYO_INDEPENDIENTE";


    const notificacion =
      firebaseEnviarNotificacionEvento_(
        evento,
        esEnsayoIndependiente
          ? "🎼 Nuevo ensayo"
          : "📅 Nueva actividad",
        esEnsayoIndependiente
          ? "ensayo_nuevo"
          : "actividad_nueva"
      );


    console.log(
      "Notificación de actividad procesada:",
      resultadoActividad.idActividad || "",
      idEventoObjetivo,
      JSON.stringify(
        notificacion
      )
    );


    return {
      ...resultadoActividad,

      notificacion:
        notificacion
    };


  } catch(error) {

    console.error(
      "La actividad se creó, pero falló la notificación push:",
      error
    );


    return {
      ...resultadoActividad,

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


// APPCORUS V3.7.7
// RECORDATORIO AUTOMÁTICO 1 HORA ANTES DEL EVENTO
//
// - Revisa eventos cada 5 minutos mediante trigger.
// - Envía cuando faltan entre 55 y 65 minutos.
// - No envía para eventos cancelados, eliminados o inactivos.
// - Guarda una firma por evento/fecha/hora para evitar duplicados.
// - Si un evento cambia de fecha u hora, la nueva programación
//   genera una firma distinta y podrá recibir un nuevo recordatorio.
// ======================================================

function recordatorioFechaISO_(
  valor,
  zonaHoraria
) {

  if (
    valor instanceof Date &&
    !isNaN(
      valor.getTime()
    )
  ) {

    return Utilities.formatDate(
      valor,
      zonaHoraria,
      "yyyy-MM-dd"
    );

  }


  const texto =
    String(
      valor || ""
    )
    .trim();


  if (
    /^\d{4}-\d{2}-\d{2}$/
      .test(
        texto
      )
  ) {

    return texto;

  }


  const formatoLatino =
    texto.match(
      /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
    );


  if (
    formatoLatino
  ) {

    return (
      formatoLatino[3] +
      "-" +
      String(
        formatoLatino[2]
      )
      .padStart(
        2,
        "0"
      ) +
      "-" +
      String(
        formatoLatino[1]
      )
      .padStart(
        2,
        "0"
      )
    );

  }


  try {

    const iso =
      apiV2FechaISO(
        valor
      );


    if (
      iso
    ) {

      return String(
        iso
      )
      .substring(
        0,
        10
      );

    }

  } catch(error) {

    // Continuar.
  }


  return "";

}


function recordatorioHoraHHMM_(
  valor,
  zonaHoraria
) {

  if (
    valor instanceof Date &&
    !isNaN(
      valor.getTime()
    )
  ) {

    return Utilities.formatDate(
      valor,
      zonaHoraria,
      "HH:mm"
    );

  }


  const texto =
    String(
      valor || ""
    )
    .trim();


  const coincidencia =
    texto.match(
      /(\d{1,2}):(\d{2})/
    );


  if (
    coincidencia
  ) {

    return (
      String(
        coincidencia[1]
      )
      .padStart(
        2,
        "0"
      ) +
      ":" +
      coincidencia[2]
    );

  }


  try {

    const visible =
      String(
        apiV2HoraVisible(
          valor
        ) ||
        ""
      );


    const partes =
      visible.match(
        /(\d{1,2}):(\d{2})/
      );


    if (
      partes
    ) {

      return (
        String(
          partes[1]
        )
        .padStart(
          2,
          "0"
        ) +
        ":" +
        partes[2]
      );

    }

  } catch(error) {

    // Continuar.
  }


  return "";

}


function recordatorioFechaHoraEvento_(
  evento,
  zonaHoraria
) {

  const fechaISO =
    recordatorioFechaISO_(
      evento &&
      evento.fecha,
      zonaHoraria
    );


  const horaHHMM =
    recordatorioHoraHHMM_(
      evento &&
      evento.hora,
      zonaHoraria
    );


  if (
    !fechaISO ||
    !horaHHMM
  ) {

    return null;

  }


  try {

    return Utilities.parseDate(
      fechaISO +
      " " +
      horaHHMM,
      zonaHoraria,
      "yyyy-MM-dd HH:mm"
    );

  } catch(error) {

    return null;

  }

}


function recordatorioFirmaEvento_(
  evento,
  zonaHoraria
) {

  const fechaISO =
    recordatorioFechaISO_(
      evento &&
      evento.fecha,
      zonaHoraria
    );


  const horaHHMM =
    recordatorioHoraHHMM_(
      evento &&
      evento.hora,
      zonaHoraria
    );


  return (
    fechaISO +
    "|" +
    horaHHMM
  );

}


function procesarRecordatoriosEventosAppCorus() {

  const db =
    obtenerBaseDatos();


  const zonaHoraria =
    (
      db &&
      db.getSpreadsheetTimeZone &&
      db.getSpreadsheetTimeZone()
    ) ||
    Session.getScriptTimeZone() ||
    "America/Mexico_City";


  const eventos =
    apiV2LeerTabla(
      db,
      APPCORUS_CONFIG.HOJAS.EVENTOS
    );


  const ahora =
    new Date();


  const propiedades =
    PropertiesService
      .getScriptProperties();


  let candidatos =
    0;

  let enviados =
    0;

  let omitidos =
    0;

  const errores =
    [];


  eventos.forEach(
    fila => {

      const idEvento =
        String(
          fila.id_evento ||
          ""
        )
        .trim();


      if (
        !idEvento
      ) {

        return;

      }


      const activo =
        apiV2EsActivo(
          fila.activo
        );


      const estado =
        String(
          fila.estado ||
          "Programado"
        )
        .trim()
        .toLowerCase();


      if (
        !activo ||
        estado ===
          "cancelado" ||
        estado ===
          "eliminado"
      ) {

        omitidos++;

        return;

      }


      const fechaHora =
        recordatorioFechaHoraEvento_(
          fila,
          zonaHoraria
        );


      if (
        !fechaHora
      ) {

        omitidos++;

        return;

      }


      const minutosRestantes =
        (
          fechaHora.getTime() -
          ahora.getTime()
        ) /
        60000;


      if (
        minutosRestantes < 55 ||
        minutosRestantes > 65
      ) {

        return;

      }


      candidatos++;


      const firma =
        recordatorioFirmaEvento_(
          fila,
          zonaHoraria
        );


      const clave =
        "APPCORUS_RECORDATORIO_1H_" +
        idEvento;


      if (
        propiedades.getProperty(
          clave
        ) ===
        firma
      ) {

        omitidos++;

        return;

      }


      try {

        const evento =
          firebaseObtenerEventoParaNotificacion_(
            idEvento
          );


        if (
          !evento
        ) {

          throw new Error(
            "No fue posible recuperar el evento."
          );

        }


        const notificacion =
          firebaseEnviarNotificacionEvento_(
            evento,
            "⏰ Evento en 1 hora",
            "evento_recordatorio_1h"
          );


        /*
           Marcamos la firma después del intento.
           Esto evita duplicar avisos si el trigger vuelve a
           ejecutarse dentro de la misma ventana de 10 minutos.
        */
        propiedades.setProperty(
          clave,
          firma
        );


        if (
          notificacion &&
          (
            notificacion.ok ||
            Number(
              notificacion.enviados ||
              0
            ) > 0
          )
        ) {

          enviados++;

        } else {

          errores.push({
            idEvento:
              idEvento,
            error:
              notificacion &&
              notificacion.error
                ? notificacion.error
                : "La notificación no pudo enviarse."
          });

        }


        console.log(
          "Recordatorio 1h procesado:",
          idEvento,
          Math.round(
            minutosRestantes
          ) +
          " min",
          JSON.stringify(
            notificacion
          )
        );


      } catch(error) {

        /*
           También marcamos la firma en error para priorizar
           no duplicar notificaciones a dispositivos que sí
           pudieron recibirlas antes de una falla parcial.
        */
        propiedades.setProperty(
          clave,
          firma
        );


        errores.push({
          idEvento:
            idEvento,
          error:
            String(
              error.message ||
              error
            )
        });


        console.error(
          "Error procesando recordatorio 1h:",
          idEvento,
          error
        );

      }

    }
  );


  const resultado = {
    ok:
      errores.length === 0,
    fechaRevision:
      ahora.toISOString(),
    zonaHoraria:
      zonaHoraria,
    candidatos:
      candidatos,
    enviados:
      enviados,
    omitidos:
      omitidos,
    errores:
      errores
  };


  console.log(
    "Resumen recordatorios AppCorus:",
    JSON.stringify(
      resultado
    )
  );


  return resultado;

}


// ======================================================
// CREAR / RECREAR EL TRIGGER
// Ejecutar UNA sola vez manualmente desde Apps Script
// después de publicar esta actualización.
// ======================================================

function configurarTriggerRecordatoriosAppCorus() {

  const funcion =
    "procesarRecordatoriosEventosAppCorus";


  const triggers =
    ScriptApp.getProjectTriggers();


  triggers
    .filter(
      trigger =>
        trigger.getHandlerFunction() ===
        funcion
    )
    .forEach(
      trigger =>
        ScriptApp.deleteTrigger(
          trigger
        )
    );


  const nuevoTrigger =
    ScriptApp
      .newTrigger(
        funcion
      )
      .timeBased()
      .everyMinutes(
        5
      )
      .create();


  const resultado = {
    ok:
      true,
    funcion:
      funcion,
    frecuenciaMinutos:
      5,
    triggerId:
      nuevoTrigger.getUniqueId()
  };


  console.log(
    "Trigger de recordatorios configurado:",
    JSON.stringify(
      resultado
    )
  );


  return resultado;

}


function eliminarTriggerRecordatoriosAppCorus() {

  const funcion =
    "procesarRecordatoriosEventosAppCorus";


  const triggers =
    ScriptApp.getProjectTriggers();


  let eliminados =
    0;


  triggers
    .filter(
      trigger =>
        trigger.getHandlerFunction() ===
        funcion
    )
    .forEach(
      trigger => {

        ScriptApp.deleteTrigger(
          trigger
        );


        eliminados++;

      }
    );


  return {
    ok:
      true,
    eliminados:
      eliminados
  };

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

// APPCORUS V3.8.0.6 - Coordinador General con Cantoral + UX administración.


// ======================================================
// APPCORUS V3.8.1.1 - EDITAR / ELIMINAR CANTORAL APP
// ======================================================

function apiV3811BuscarCantoCantoralFisico_(
  hoja,
  codigo
) {

  const clave =
    String(
      codigo || ""
    )
    .trim()
    .toUpperCase();


  if (
    !hoja ||
    !clave ||
    hoja.getLastRow() < 2
  ) {

    return null;

  }


  const ultimaColumna =
    Math.max(
      hoja.getLastColumn(),
      1
    );


  const valores =
    hoja
      .getRange(
        1,
        1,
        hoja.getLastRow(),
        ultimaColumna
      )
      .getValues();


  const encabezados =
    valores[0]
      .map(
        valor =>
          String(
            valor || ""
          )
          .trim()
          .toLowerCase()
      );


  const indiceCodigo =
    encabezados.indexOf(
      "codigo"
    );


  if (
    indiceCodigo < 0
  ) {

    return null;

  }


  for (
    let i = 1;
    i < valores.length;
    i++
  ) {

    if (
      String(
        valores[i][indiceCodigo] || ""
      )
      .trim()
      .toUpperCase() ===
      clave
    ) {

      const fila = {};

      encabezados.forEach(
        (encabezado, indice) => {

          fila[encabezado] =
            valores[i][indice];

        }
      );


      return {
        numeroFila:
          i + 1,
        encabezados:
          encabezados,
        fila:
          fila
      };

    }

  }


  return null;

}


function apiV3811PuedeGestionarCantoCantoral_(
  fila,
  usuario
) {

  if (
    !fila ||
    !usuario
  ) {

    return false;

  }


  if (
    apiV38EsSuper_(
      usuario
    )
  ) {

    return true;

  }


  const alcance =
    String(
      fila.alcance || ""
    )
    .trim()
    .toUpperCase();


  if (
    apiV38EsGeneral_(
      usuario
    )
  ) {

    return alcance ===
      "GLOBAL";

  }


  return (
    alcance === "CORO" &&
    String(
      fila.id_coro || ""
    )
    .trim()
    .toUpperCase() ===
    String(
      usuario.idCoro || ""
    )
    .trim()
    .toUpperCase()
  );

}


function apiV3811SetCantoral_(
  hoja,
  registro,
  nombreColumna,
  valor
) {

  const indice =
    registro.encabezados.indexOf(
      String(
        nombreColumna || ""
      )
      .toLowerCase()
    );


  if (
    indice >= 0
  ) {

    hoja
      .getRange(
        registro.numeroFila,
        indice + 1
      )
      .setValue(
        valor
      );

  }

}


function apiV3811ValidarDatosCanto_(
  canto,
  permitirLetraVacia
) {

  const datos = {

    codigo:
      String(
        canto.codigo || ""
      )
      .trim()
      .toUpperCase(),

    titulo:
      String(
        canto.titulo || ""
      )
      .trim(),

    tiempos:
      apiV3829ListaMultipleCantoral_(
        canto.tiempos || canto.tiempo || ""
      ),

    momentos:
      apiV3829ListaMultipleCantoral_(
        canto.momentos || canto.momento || ""
      ),

    clasificacion:
      String(
        canto.clasificacion ||
        "Ninguna"
      )
      .trim() ||
      "Ninguna",

    letra:
      String(
        canto.letra || ""
      )
      .trim(),

    urlVideo:
      apiV2NormalizarYoutubeCantoral_(
        canto.urlVideo || ""
      )

  };

  datos.tiempo =
    apiV3829SerializarMultipleCantoral_(datos.tiempos);

  datos.momento =
    apiV3829SerializarMultipleCantoral_(datos.momentos);


  if (
    !datos.codigo
  ) {

    return {
      ok:
        false,
      error:
        "No se recibió el código del canto."
    };

  }


  if (
    !datos.titulo
  ) {

    return {
      ok:
        false,
      error:
        "Escribe el título del canto."
    };

  }


  if (
    !datos.tiempos.length
  ) {

    return {
      ok:
        false,
      error:
        "Agrega al menos un tiempo litúrgico."
    };

  }


  if (
    !datos.momentos.length
  ) {

    return {
      ok:
        false,
      error:
        "Agrega al menos un momento de la misa."
    };

  }


  if (
    !permitirLetraVacia &&
    !datos.letra
  ) {

    return {
      ok:
        false,
      error:
        "Pega la letra y los acordes del canto."
    };

  }


  return {
    ok:
      true,
    datos:
      datos
  };

}


function apiV3811EditarCantoCantoralAdmin_(
  canto,
  usuario
) {

  const validacion =
    apiV3811ValidarDatosCanto_(
      canto || {},
      false
    );


  if (
    !validacion.ok
  ) {

    return validacion;

  }


  const datos =
    validacion.datos;


  const lock =
    LockService.getScriptLock();


  lock.waitLock(
    10000
  );


  try {

    const db =
      obtenerBaseDatos();


    const hoja =
      apiV2ObtenerHojaCantoralApp_(
        db,
        false
      );


    if (
      !hoja
    ) {

      return {
        ok:
          false,
        error:
          "No existe el catálogo editable del Cantoral."
      };

    }


    const registro =
      apiV3811BuscarCantoCantoralFisico_(
        hoja,
        datos.codigo
      );


    if (
      !registro ||
      !apiV2EsActivo(
        registro.fila.activo
      )
    ) {

      return {
        ok:
          false,
        error:
          "El canto no existe o ya no está activo."
      };

    }


    if (
      !apiV3811PuedeGestionarCantoCantoral_(
        registro.fila,
        usuario
      )
    ) {

      return {
        ok:
          false,
        error:
          "No tienes permisos para editar este canto."
      };

    }


    apiV3811SetCantoral_(
      hoja,
      registro,
      "titulo",
      datos.titulo
    );

    apiV3811SetCantoral_(
      hoja,
      registro,
      "tiempo_liturgico",
      datos.tiempo
    );

    apiV3811SetCantoral_(
      hoja,
      registro,
      "momento_misa",
      datos.momento
    );

    apiV3811SetCantoral_(
      hoja,
      registro,
      "clasificacion",
      datos.clasificacion
    );

    apiV3811SetCantoral_(
      hoja,
      registro,
      "letra_acordes",
      datos.letra
    );

    apiV3811SetCantoral_(
      hoja,
      registro,
      "url_video",
      datos.urlVideo
    );


    SpreadsheetApp.flush();


    return {
      ok:
        true,
      codigo:
        datos.codigo,
      canto:
        datos
    };

  } finally {

    lock.releaseLock();

  }

}


function apiV3811EliminarCantoCantoralAdmin_(
  codigo,
  usuario
) {

  const clave =
    String(
      codigo || ""
    )
    .trim()
    .toUpperCase();


  if (
    !clave
  ) {

    return {
      ok:
        false,
      error:
        "No se recibió el código del canto."
    };

  }


  const lock =
    LockService.getScriptLock();


  lock.waitLock(
    10000
  );


  try {

    const db =
      obtenerBaseDatos();


    const hoja =
      apiV2ObtenerHojaCantoralApp_(
        db,
        false
      );


    if (
      !hoja
    ) {

      return {
        ok:
          false,
        error:
          "No existe el catálogo editable del Cantoral."
      };

    }


    const registro =
      apiV3811BuscarCantoCantoralFisico_(
        hoja,
        clave
      );


    if (
      !registro ||
      !apiV2EsActivo(
        registro.fila.activo
      )
    ) {

      return {
        ok:
          false,
        error:
          "El canto no existe o ya fue eliminado."
      };

    }


    if (
      !apiV3811PuedeGestionarCantoCantoral_(
        registro.fila,
        usuario
      )
    ) {

      return {
        ok:
          false,
        error:
          "No tienes permisos para eliminar este canto."
      };

    }


    apiV3811SetCantoral_(
      hoja,
      registro,
      "activo",
      false
    );


    SpreadsheetApp.flush();


    return {
      ok:
        true,
      codigo:
        clave,
      eliminado:
        true
    };

  } finally {

    lock.releaseLock();

  }

}


// ======================================================
// APPCORUS V3.8.1.3 - CANTOS HISTÓRICOS EDITABLES
// ======================================================

function apiV3813EsCodigoHistoricoCantoral_(
  codigo
) {

  const coincidencia =
    String(
      codigo || ""
    )
    .trim()
    .toUpperCase()
    .match(
      /^C(\d{3})$/
    );


  if (
    !coincidencia
  ) {

    return false;

  }


  const numero =
    Number(
      coincidencia[1]
    );


  return (
    numero >= 1 &&
    numero <= 165
  );

}


function apiV3813ObtenerAlcanceHistorico_(
  usuario,
  alcanceSolicitado,
  idCoroSolicitado
) {

  if (
    !usuario ||
    !apiV38EsAdmin_(
      usuario
    )
  ) {

    return {
      ok:
        false,
      error:
        "No tienes permisos para administrar el Cantoral."
    };

  }


  const esSuper =
    apiV38EsSuper_(
      usuario
    );


  const esGeneral =
    apiV38EsGeneral_(
      usuario
    );


  const alcancePedido =
    String(
      alcanceSolicitado || ""
    )
    .trim()
    .toUpperCase();


  const idCoroPedido =
    String(
      idCoroSolicitado || ""
    )
    .trim()
    .toUpperCase();


  if (
    esSuper &&
    alcancePedido === "CORO" &&
    /^COR\d{6}$/.test(
      idCoroPedido
    )
  ) {

    return {
      ok:
        true,
      alcance:
        "CORO",
      idCoro:
        idCoroPedido
    };

  }


  if (
    esGeneral
  ) {

    return {
      ok:
        true,
      alcance:
        "GLOBAL",
      idCoro:
        ""
    };

  }


  const idCoroUsuario =
    String(
      usuario.idCoro || ""
    )
    .trim()
    .toUpperCase();


  if (
    !/^COR\d{6}$/.test(
      idCoroUsuario
    )
  ) {

    return {
      ok:
        false,
      error:
        "No fue posible identificar el coro del coordinador."
    };

  }


  return {
    ok:
      true,
    alcance:
      "CORO",
    idCoro:
      idCoroUsuario
  };

}


function apiV3813BuscarSobrescrituraCantoral_(
  hoja,
  codigo,
  alcance,
  idCoro
) {

  if (
    !hoja ||
    hoja.getLastRow() < 2
  ) {

    return null;

  }


  const ultimaColumna =
    Math.max(
      hoja.getLastColumn(),
      1
    );


  const valores =
    hoja
      .getRange(
        1,
        1,
        hoja.getLastRow(),
        ultimaColumna
      )
      .getValues();


  const encabezados =
    valores[0]
      .map(
        valor =>
          String(
            valor || ""
          )
          .trim()
          .toLowerCase()
      );


  const indiceCodigo =
    encabezados.indexOf(
      "codigo"
    );

  const indiceAlcance =
    encabezados.indexOf(
      "alcance"
    );

  const indiceCoro =
    encabezados.indexOf(
      "id_coro"
    );


  if (
    indiceCodigo < 0 ||
    indiceAlcance < 0 ||
    indiceCoro < 0
  ) {

    return null;

  }


  const codigoBuscado =
    String(
      codigo || ""
    )
    .trim()
    .toUpperCase();

  const alcanceBuscado =
    String(
      alcance || ""
    )
    .trim()
    .toUpperCase();

  const coroBuscado =
    String(
      idCoro || ""
    )
    .trim()
    .toUpperCase();


  for (
    let i = 1;
    i < valores.length;
    i++
  ) {

    const codigoFila =
      String(
        valores[i][indiceCodigo] || ""
      )
      .trim()
      .toUpperCase();

    const alcanceFila =
      String(
        valores[i][indiceAlcance] || ""
      )
      .trim()
      .toUpperCase();

    const coroFila =
      String(
        valores[i][indiceCoro] || ""
      )
      .trim()
      .toUpperCase();


    if (
      codigoFila === codigoBuscado &&
      alcanceFila === alcanceBuscado &&
      coroFila === coroBuscado
    ) {

      const fila = {};

      encabezados.forEach(
        (encabezado, indice) => {

          fila[encabezado] =
            valores[i][indice];

        }
      );


      return {
        numeroFila:
          i + 1,
        encabezados:
          encabezados,
        fila:
          fila
      };

    }

  }


  return null;

}


function apiV3813GuardarCantoHistoricoCantoral_(
  canto,
  usuario,
  alcanceSolicitado,
  idCoroSolicitado
) {

  const validacion =
    apiV3811ValidarDatosCanto_(
      canto || {},
      true
    );


  if (
    !validacion.ok
  ) {

    return validacion;

  }


  const datos =
    validacion.datos;


  if (
    !apiV3813EsCodigoHistoricoCantoral_(
      datos.codigo
    )
  ) {

    return {
      ok:
        false,
      error:
        "Este código no pertenece al cantoral histórico C001-C165."
    };

  }


  const objetivo =
    apiV3813ObtenerAlcanceHistorico_(
      usuario,
      alcanceSolicitado,
      idCoroSolicitado
    );


  if (
    !objetivo.ok
  ) {

    return objetivo;

  }


  const lock =
    LockService.getScriptLock();


  lock.waitLock(
    10000
  );


  try {

    const db =
      obtenerBaseDatos();


    const hoja =
      apiV2ObtenerHojaCantoralApp_(
        db,
        true
      );


    const registro =
      apiV3813BuscarSobrescrituraCantoral_(
        hoja,
        datos.codigo,
        objetivo.alcance,
        objetivo.idCoro
      );


    if (
      registro
    ) {

      apiV3811SetCantoral_(hoja, registro, "titulo", datos.titulo);
      apiV3811SetCantoral_(hoja, registro, "tiempo_liturgico", datos.tiempo);
      apiV3811SetCantoral_(hoja, registro, "momento_misa", datos.momento);
      apiV3811SetCantoral_(hoja, registro, "clasificacion", datos.clasificacion);
      apiV3811SetCantoral_(hoja, registro, "letra_acordes", datos.letra);
      apiV3811SetCantoral_(hoja, registro, "url_video", datos.urlVideo);
      apiV3811SetCantoral_(hoja, registro, "activo", true);

    } else {

      const fecha =
        Utilities.formatDate(
          new Date(),
          Session.getScriptTimeZone(),
          "yyyy-MM-dd HH:mm:ss"
        );


      hoja.appendRow([
        datos.codigo,
        datos.titulo,
        datos.tiempo,
        datos.momento,
        datos.clasificacion,
        datos.letra,
        datos.urlVideo,
        objetivo.alcance,
        objetivo.idCoro,
        true,
        fecha,
        String(
          usuario.email ||
          usuario.nombre ||
          ""
        )
        .trim()
      ]);

    }


    SpreadsheetApp.flush();


    return {
      ok:
        true,
      codigo:
        datos.codigo,
      alcance:
        objetivo.alcance,
      idCoro:
        objetivo.idCoro,
      historico:
        true,
      canto:
        datos
    };

  } finally {

    lock.releaseLock();

  }

}


function apiV3813RestaurarCantoHistoricoCantoral_(
  codigo,
  usuario,
  alcanceSolicitado,
  idCoroSolicitado
) {

  const clave =
    String(
      codigo || ""
    )
    .trim()
    .toUpperCase();


  if (
    !apiV3813EsCodigoHistoricoCantoral_(
      clave
    )
  ) {

    return {
      ok:
        false,
      error:
        "Este código no pertenece al cantoral histórico."
    };

  }


  const objetivo =
    apiV3813ObtenerAlcanceHistorico_(
      usuario,
      alcanceSolicitado,
      idCoroSolicitado
    );


  if (
    !objetivo.ok
  ) {

    return objetivo;

  }


  const lock =
    LockService.getScriptLock();


  lock.waitLock(
    10000
  );


  try {

    const db =
      obtenerBaseDatos();


    const hoja =
      apiV2ObtenerHojaCantoralApp_(
        db,
        false
      );


    if (
      !hoja
    ) {

      return {
        ok:
          true,
        codigo:
          clave,
        restaurado:
          true
      };

    }


    const registro =
      apiV3813BuscarSobrescrituraCantoral_(
        hoja,
        clave,
        objetivo.alcance,
        objetivo.idCoro
      );


    if (
      registro
    ) {

      apiV3811SetCantoral_(
        hoja,
        registro,
        "activo",
        false
      );

      SpreadsheetApp.flush();

    }


    return {
      ok:
        true,
      codigo:
        clave,
      restaurado:
        true,
      alcance:
        objetivo.alcance,
      idCoro:
        objetivo.idCoro
    };

  } finally {

    lock.releaseLock();

  }

}


// APPCORUS V3.8.1.3 - Gestión del Cantoral e históricos activa.



// ======================================================
// APPCORUS V3.8.1.5 - IDENTIDAD DEL CANTORAL POR CORO
// ======================================================
// Solución definitiva sin Google Drive.
// El logo se almacena optimizado como Data URL en la
// propia hoja Coros. Esto evita permisos adicionales,
// carpetas externas y enlaces rotos.
// ======================================================

function apiV3814AsegurarColumnasIdentidadCantoral_(
  hoja
) {

  const requeridas = [
    "cantoral_logo_data_url",
    "cantoral_color",
    "cantoral_nombre"
  ];


  let ultimaColumna =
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
      .getDisplayValues()[0]
      .map(
        valor =>
          String(
            valor || ""
          )
          .trim()
          .toLowerCase()
      );


  requeridas.forEach(
    nombre => {

      if (
        encabezados.includes(
          nombre
        )
      ) {

        return;

      }


      ultimaColumna++;


      hoja
        .getRange(
          1,
          ultimaColumna
        )
        .setValue(
          nombre
        );


      encabezados.push(
        nombre
      );

    }
  );


  return encabezados;

}


function apiV3814BuscarCoroIdentidad_(
  hoja,
  idCoro
) {

  const clave =
    String(
      idCoro || ""
    )
    .trim()
    .toUpperCase();


  if (
    !/^COR\d{6}$/.test(
      clave
    ) ||
    hoja.getLastRow() < 2
  ) {

    return null;

  }


  const encabezados =
    apiV3814AsegurarColumnasIdentidadCantoral_(
      hoja
    );


  const indiceId =
    encabezados.indexOf(
      "id_coro"
    );


  if (
    indiceId < 0
  ) {

    return null;

  }


  const valores =
    hoja
      .getRange(
        2,
        1,
        hoja.getLastRow() - 1,
        Math.max(
          hoja.getLastColumn(),
          encabezados.length
        )
      )
      .getValues();


  for (
    let indice = 0;
    indice < valores.length;
    indice++
  ) {

    if (
      String(
        valores[indice][indiceId] || ""
      )
      .trim()
      .toUpperCase() ===
      clave
    ) {

      const fila = {};


      encabezados.forEach(
        (encabezado, columna) => {

          fila[encabezado] =
            valores[indice][columna];

        }
      );


      return {
        numeroFila:
          indice + 2,
        encabezados:
          encabezados,
        fila:
          fila
      };

    }

  }


  return null;

}


function apiV3814ColorCantoral_(
  valor
) {

  const color =
    String(
      valor || ""
    )
    .trim()
    .toUpperCase();


  return /^#[0-9A-F]{6}$/.test(
    color
  )
    ? color
    : "#1976D2";

}


function apiV3815LogoDataUrlSeguro_(
  valor
) {

  const dataUrl =
    String(
      valor || ""
    )
    .trim();


  if (!dataUrl) {

    return "";

  }


  if (
    dataUrl.length > 45000
  ) {

    return "";

  }


  if (
    !/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(
      dataUrl
    )
  ) {

    return "";

  }


  return dataUrl;

}


function apiV3814ObtenerIdentidadCantoral_(
  idCoro
) {

  const clave =
    String(
      idCoro || ""
    )
    .trim()
    .toUpperCase();


  if (
    !/^COR\d{6}$/.test(
      clave
    )
  ) {

    return {
      ok:
        false,
      error:
        "Selecciona un coro válido."
    };

  }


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


  const registro =
    apiV3814BuscarCoroIdentidad_(
      hoja,
      clave
    );


  if (!registro) {

    return {
      ok:
        false,
      error:
        "El coro no existe."
    };

  }


  const nombre =
    String(
      registro.fila.nombre_coro ||
      ""
    )
    .trim();


  const nombreCantoral =
    String(
      registro.fila.cantoral_nombre ||
      ""
    )
    .trim() ||
    (
      "Cantoral " +
      (
        nombre ||
        "AppCorus"
      )
    );


  const logoDataUrl =
    apiV3815LogoDataUrlSeguro_(
      registro.fila.cantoral_logo_data_url ||
      ""
    );


  const color =
    apiV3814ColorCantoral_(
      registro.fila.cantoral_color ||
      "#1976D2"
    );


  return {
    ok:
      true,
    idCoro:
      clave,
    nombreCoro:
      nombre,
    nombreCantoral:
      nombreCantoral,
    color:
      color,
    logoDataUrl:
      logoDataUrl,
    personalizado:
      Boolean(
        logoDataUrl ||
        String(
          registro.fila.cantoral_color ||
          ""
        )
        .trim() ||
        String(
          registro.fila.cantoral_nombre ||
          ""
        )
        .trim()
      )
  };

}


function apiV3814PuedeEditarIdentidadCantoral_(
  usuario,
  idCoro
) {

  if (
    !usuario
  ) {

    return false;

  }


  if (
    apiV38EsSuper_(
      usuario
    )
  ) {

    return true;

  }


  return (
    String(
      usuario.idCoro || ""
    )
    .trim()
    .toUpperCase() ===
    String(
      idCoro || ""
    )
    .trim()
    .toUpperCase()
  );

}


function apiV3814GuardarIdentidadCantoral_(
  entrada,
  usuario
) {

  const datos =
    entrada || {};


  const idCoro =
    String(
      datos.idCoro ||
      usuario.idCoro ||
      ""
    )
    .trim()
    .toUpperCase();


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


  if (
    !apiV3814PuedeEditarIdentidadCantoral_(
      usuario,
      idCoro
    )
  ) {

    return {
      ok:
        false,
      error:
        "No tienes permiso para modificar la identidad de este coro."
    };

  }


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


  const registro =
    apiV3814BuscarCoroIdentidad_(
      hoja,
      idCoro
    );


  if (!registro) {

    return {
      ok:
        false,
      error:
        "El coro no existe."
    };

  }


  const color =
    apiV3814ColorCantoral_(
      datos.color ||
      "#1976D2"
    );


  const nombreCantoral =
    String(
      datos.nombreCantoral ||
      ""
    )
    .trim()
    .replace(
      /\s+/g,
      " "
    );


  if (
    nombreCantoral.length < 3 ||
    nombreCantoral.length > 80
  ) {

    return {
      ok:
        false,
      error:
        "El nombre del cantoral debe tener entre 3 y 80 caracteres."
    };

  }


  const indiceColor =
    registro.encabezados.indexOf(
      "cantoral_color"
    );


  const indiceLogo =
    registro.encabezados.indexOf(
      "cantoral_logo_data_url"
    );


  const indiceNombre =
    registro.encabezados.indexOf(
      "cantoral_nombre"
    );


  let logoDataUrl =
    apiV3815LogoDataUrlSeguro_(
      registro.fila.cantoral_logo_data_url ||
      ""
    );


  if (
    datos.quitarLogo ===
    true
  ) {

    logoDataUrl =
      "";

  } else if (
    String(
      datos.logoDataUrl ||
      ""
    )
    .trim()
  ) {

    const candidato =
      apiV3815LogoDataUrlSeguro_(
        datos.logoDataUrl
      );


    if (!candidato) {

      return {
        ok:
          false,
        error:
          "La imagen no pudo guardarse. Selecciona nuevamente el logo; AppCorus lo optimizará automáticamente."
      };

    }


    logoDataUrl =
      candidato;

  }


  if (
    indiceColor >= 0
  ) {

    hoja
      .getRange(
        registro.numeroFila,
        indiceColor + 1
      )
      .setValue(
        color
      );

  }


  if (
    indiceLogo >= 0
  ) {

    hoja
      .getRange(
        registro.numeroFila,
        indiceLogo + 1
      )
      .setNumberFormat(
        "@"
      )
      .setValue(
        logoDataUrl
      );

  }


  if (
    indiceNombre >= 0
  ) {

    hoja
      .getRange(
        registro.numeroFila,
        indiceNombre + 1
      )
      .setValue(
        nombreCantoral
      );

  }


  SpreadsheetApp.flush();


  return apiV3814ObtenerIdentidadCantoral_(
    idCoro
  );

}


// APPCORUS V3.8.1.5 - Identidad del Cantoral sin Drive activa.



// ======================================================
// APPCORUS V3.8.1.6 - CONFIGURACIÓN DEL CORO
// ======================================================
// Se agrega el nombre editable del Cantoral a la identidad
// persistente del coro. El frontend organiza esta identidad
// en un módulo visible de Configuración del coro.
// ======================================================

// ======================================================
// APPCORUS V3.8.2.1 - TESORERÍA
// Cuotas semanales, ingresos, gastos, movimientos y bitácora.
// ======================================================

let APPCORUS_TESORERIA_ESTRUCTURA_OK = false;

const APPCORUS_TESORERIA = {
  HOJAS: {
    CONFIG: "Tesoreria_Config",
    TARIFAS: "Tesoreria_Tarifas",
    PAGOS: "Tesoreria_Pagos",
    APLICACIONES: "Tesoreria_Aplicaciones",
    EXENCIONES: "Tesoreria_Exenciones",
    MOVIMIENTOS: "Tesoreria_Movimientos",
    BITACORA: "Tesoreria_Bitacora"
  },
  HEADERS: {
    CONFIG: ["id_coro","activo","cuota_actual","dia_cobro","fecha_inicio","saldo_inicial","tipo_cuota","tesorero_id_usuario","tesorero_nombre","general_autorizado","exentos_ids","demo_cargado","fecha_actualizacion","usuario_actualizacion"],
    TARIFAS: ["id_tarifa","id_coro","fecha_inicio_vigencia","importe","tipo_cuota","creado_por","fecha_creacion"],
    PAGOS: ["id_pago","id_coro","id_miembro","fecha_pago","importe","estado","observaciones","idempotency_key","usuario_id","usuario_nombre","fecha_creacion","cancelado_por","fecha_cancelacion","motivo_cancelacion","corregido_desde"],
    APLICACIONES: ["id_aplicacion","id_pago","id_coro","id_miembro","semana","importe","fecha_creacion"],
    EXENCIONES: ["id_exencion","id_coro","id_miembro","semana","motivo","estado","usuario_id","usuario_nombre","fecha_creacion"],
    MOVIMIENTOS: ["id_movimiento","id_coro","fecha","tipo","categoria","concepto","observaciones","entrada","salida","referencia_id","estado","motivo_cancelacion","comprobante_url","usuario_id","usuario_nombre","fecha_registro"],
    BITACORA: ["id_bitacora","id_coro","fecha_hora","accion","entidad","id_entidad","detalle_anterior","detalle_nuevo","usuario_id","usuario_nombre"]
  }
};

function apiTesoreriaZona_() {
  try { return obtenerBaseDatos().getSpreadsheetTimeZone() || Session.getScriptTimeZone() || "America/Mexico_City"; }
  catch(error) { return Session.getScriptTimeZone() || "America/Mexico_City"; }
}

function apiTesoreriaFechaClave_(valor) {
  if (valor instanceof Date && !isNaN(valor.getTime())) return Utilities.formatDate(valor, apiTesoreriaZona_(), "yyyy-MM-dd");
  const texto = String(valor || "").trim();
  if (!texto) return "";
  const iso = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return iso[1] + "-" + iso[2] + "-" + iso[3];
  const lat = texto.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
  if (lat) return lat[3] + "-" + String(lat[2]).padStart(2,"0") + "-" + String(lat[1]).padStart(2,"0");
  const d = new Date(texto);
  return isNaN(d.getTime()) ? "" : Utilities.formatDate(d, apiTesoreriaZona_(), "yyyy-MM-dd");
}

function apiTesoreriaDate_(clave) {
  const m = String(clave || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2])-1, Number(m[3]), 12, 0, 0, 0);
}

function apiTesoreriaHoy_() { return apiTesoreriaFechaClave_(new Date()); }

function apiTesoreriaNumero_(v) {
  const n = Number(String(v == null ? "" : v).replace(/[^0-9.-]/g,""));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

function apiTesoreriaEsTrue_(v) {
  if (v === true) return true;
  const n = apiV2Normalizar(v || "");
  return ["true","1","si","sí","activo","x"].includes(n);
}

function apiTesoreriaAsegurarHoja_(nombre, headers) {
  const db = obtenerBaseDatos();
  let hoja = db.getSheetByName(nombre);
  if (!hoja) {
    hoja = db.insertSheet(nombre);
    hoja.getRange(1,1,1,headers.length).setValues([headers]);
    hoja.setFrozenRows(1);
    hoja.getRange(1,1,1,headers.length).setFontWeight("bold");
    return hoja;
  }
  const last = Math.max(hoja.getLastColumn(), 1);
  const actuales = hoja.getRange(1,1,1,last).getDisplayValues()[0].map(v => String(v||"").trim().toLowerCase());
  headers.forEach(h => {
    if (!actuales.includes(h)) {
      hoja.getRange(1, hoja.getLastColumn()+1).setValue(h);
      actuales.push(h);
    }
  });
  return hoja;
}

function apiTesoreriaAsegurarEstructura_() {
  if (APPCORUS_TESORERIA_ESTRUCTURA_OK) return;
  Object.keys(APPCORUS_TESORERIA.HOJAS).forEach(k => {
    apiTesoreriaAsegurarHoja_(APPCORUS_TESORERIA.HOJAS[k], APPCORUS_TESORERIA.HEADERS[k]);
  });
  // Las bajas del padrón detienen la generación de cuotas sin borrar historial.
  const hojaMiembros = apiV38AsegurarHojaMiembros_();
  const headers = hojaMiembros.getRange(1,1,1,Math.max(1,hojaMiembros.getLastColumn())).getDisplayValues()[0].map(v => String(v||"").trim().toLowerCase());
  if (!headers.includes("fecha_baja")) { hojaMiembros.getRange(1,hojaMiembros.getLastColumn()+1).setValue("fecha_baja"); headers.push("fecha_baja"); }
  if (!headers.includes("fecha_reactivacion")) { hojaMiembros.getRange(1,hojaMiembros.getLastColumn()+1).setValue("fecha_reactivacion"); headers.push("fecha_reactivacion"); }
  // Migración segura: integrantes ya inactivos dejan de generar cuotas desde la primera activación de Tesorería.
  const colActivo = headers.indexOf("activo") + 1;
  const colBaja = headers.indexOf("fecha_baja") + 1;
  if (hojaMiembros.getLastRow() >= 2 && colActivo && colBaja) {
    const valores = hojaMiembros.getRange(2,1,hojaMiembros.getLastRow()-1,hojaMiembros.getLastColumn()).getValues();
    valores.forEach((fila,i) => {
      const activo = fila[colActivo-1];
      const baja = fila[colBaja-1];
      if (!apiV2EsActivo(activo) && !baja) hojaMiembros.getRange(i+2,colBaja).setValue(new Date());
    });
  }
  APPCORUS_TESORERIA_ESTRUCTURA_OK = true;
}

function apiTesoreriaLeer_(claveHoja) {
  apiTesoreriaAsegurarEstructura_();
  return apiV2LeerTabla(obtenerBaseDatos(), APPCORUS_TESORERIA.HOJAS[claveHoja]);
}

function apiTesoreriaAppend_(claveHoja, valores) {
  const hoja = apiTesoreriaAsegurarHoja_(APPCORUS_TESORERIA.HOJAS[claveHoja], APPCORUS_TESORERIA.HEADERS[claveHoja]);
  const headers = hoja.getRange(1,1,1,hoja.getLastColumn()).getDisplayValues()[0].map(v => String(v||"").trim().toLowerCase());
  const fila = headers.map(h => Object.prototype.hasOwnProperty.call(valores,h) ? valores[h] : "");
  hoja.appendRow(fila);
  return hoja.getLastRow();
}

function apiTesoreriaActualizarFila_(claveHoja, fila, valores) {
  const hoja = apiTesoreriaAsegurarHoja_(APPCORUS_TESORERIA.HOJAS[claveHoja], APPCORUS_TESORERIA.HEADERS[claveHoja]);
  const headers = hoja.getRange(1,1,1,hoja.getLastColumn()).getDisplayValues()[0].map(v => String(v||"").trim().toLowerCase());
  headers.forEach((h,i) => {
    if (Object.prototype.hasOwnProperty.call(valores,h)) hoja.getRange(fila,i+1).setValue(valores[h]);
  });
}

function apiTesoreriaId_(prefijo) {
  return String(prefijo || "TES") + Utilities.getUuid().replace(/-/g,"").slice(0,14).toUpperCase();
}

function apiTesoreriaConfig_(idCoro) {
  const fila = apiTesoreriaLeer_("CONFIG").find(r => String(r.id_coro||"").trim().toUpperCase() === String(idCoro||"").trim().toUpperCase());
  const defaultStart = apiTesoreriaHoy_();
  if (!fila) return {
    existe:false,
    idCoro:String(idCoro||"").trim().toUpperCase(), activo:false, cuotaActual:50, diaCobro:0,
    fechaInicio:defaultStart, saldoInicial:0, tipoCuota:"OBLIGATORIA", tesoreroIdUsuario:"", tesoreroNombre:"",
    generalAutorizado:false, exentosIds:[], demoCargado:false
  };
  return {
    existe:true,
    idCoro:String(fila.id_coro||"").trim().toUpperCase(),
    activo:apiTesoreriaEsTrue_(fila.activo),
    cuotaActual:apiTesoreriaNumero_(fila.cuota_actual),
    diaCobro:Math.min(6,Math.max(0,Number(fila.dia_cobro)||0)),
    fechaInicio:apiTesoreriaFechaClave_(fila.fecha_inicio) || defaultStart,
    saldoInicial:apiTesoreriaNumero_(fila.saldo_inicial),
    tipoCuota:String(fila.tipo_cuota||"OBLIGATORIA").trim().toUpperCase() === "VOLUNTARIA" ? "VOLUNTARIA" : "OBLIGATORIA",
    tesoreroIdUsuario:String(fila.tesorero_id_usuario||"").trim(),
    tesoreroNombre:String(fila.tesorero_nombre||"").trim(),
    generalAutorizado:apiTesoreriaEsTrue_(fila.general_autorizado),
    exentosIds:String(fila.exentos_ids||"").split("|").map(s=>s.trim()).filter(Boolean),
    demoCargado:apiTesoreriaEsTrue_(fila.demo_cargado)
  };
}

function apiTesoreriaGuardarConfigFila_(config, usuario) {
  const hoja = apiTesoreriaAsegurarHoja_(APPCORUS_TESORERIA.HOJAS.CONFIG, APPCORUS_TESORERIA.HEADERS.CONFIG);
  const filas = apiTesoreriaLeer_("CONFIG");
  const existente = filas.find(r => String(r.id_coro||"").trim().toUpperCase() === config.idCoro);
  const valores = {
    id_coro:config.idCoro, activo:!!config.activo, cuota_actual:config.cuotaActual, dia_cobro:config.diaCobro,
    fecha_inicio:config.fechaInicio, saldo_inicial:config.saldoInicial, tipo_cuota:config.tipoCuota, tesorero_id_usuario:config.tesoreroIdUsuario,
    tesorero_nombre:config.tesoreroNombre, general_autorizado:!!config.generalAutorizado,
    exentos_ids:(config.exentosIds||[]).join("|"), demo_cargado:!!config.demoCargado,
    fecha_actualizacion:new Date(), usuario_actualizacion:String(usuario.email||usuario.idUsuario||"")
  };
  if (existente) apiTesoreriaActualizarFila_("CONFIG", filas.indexOf(existente)+2, valores);
  else apiTesoreriaAppend_("CONFIG", valores);
}

function apiTesoreriaEsTesoreroRol_(usuario) {
  const perfil = String(usuario && usuario.perfil || "").trim().toUpperCase();
  if (perfil === "TESORERO") return true;
  return apiV2Normalizar(usuario && usuario.rol || "") === "tesorero";
}

function apiTesoreriaContexto_(token, idCoroSolicitado, modo) {
  const sesion = apiV38ValidarToken_(token);
  if (!sesion.ok) return sesion;
  const u = sesion.usuario;
  if (String(u.perfil||"").toUpperCase() === "MIEMBRO") {
    return {ok:false,error:"Tesorería requiere un acceso individual con Google. La clave compartida del coro no identifica de forma segura a una persona."};
  }
  const superadmin = apiV38EsSuper_(u);
  const general = apiV38EsGeneral_(u);
  const tesoreroRol = apiTesoreriaEsTesoreroRol_(u);
  let idCoro = superadmin || general
    ? String(idCoroSolicitado || u.idCoro || "").trim().toUpperCase()
    : String(u.idCoro || "").trim().toUpperCase();
  if (!/^COR\d{6}$/.test(idCoro) || !apiV38NombreCoro_(idCoro)) return {ok:false,error:"No fue posible determinar el coro para Tesorería."};
  const config = apiTesoreriaConfig_(idCoro);
  const coordinadorCoro = String(u.perfil||"").toUpperCase() === "COORDINADOR" && String(u.idCoro||"").trim().toUpperCase() === idCoro;
  const esResponsable = String(config.tesoreroIdUsuario||"") && String(config.tesoreroIdUsuario) === String(u.idUsuario||"");
  const puedeConsultar = superadmin || coordinadorCoro || tesoreroRol || esResponsable || (general && config.generalAutorizado);
  const puedeRegistrar = superadmin || coordinadorCoro || tesoreroRol || esResponsable;
  const puedeConfigurar = superadmin || coordinadorCoro;
  if (!puedeConsultar) return {ok:false,error:"Tu cuenta no tiene autorización para consultar la Tesorería de este coro."};
  if (modo === "REGISTRAR" && !puedeRegistrar) return {ok:false,error:"Solo Coordinación, Tesorería o Superadministración pueden registrar movimientos."};
  if (modo === "CONFIGURAR" && !puedeConfigurar) return {ok:false,error:"Solo el Coordinador del coro o el Superadministrador pueden modificar la configuración de Tesorería."};
  return {ok:true,usuario:u,idCoro:idCoro,nombreCoro:apiV38NombreCoro_(idCoro),config:config,permisos:{consultar:puedeConsultar,registrar:puedeRegistrar,configurar:puedeConfigurar,superadmin:superadmin,general:general}};
}

function apiTesoreriaTarifaEn_(idCoro, fechaClave, config, tarifas) {
  const candidatas = (tarifas || apiTesoreriaLeer_("TARIFAS"))
    .filter(t => String(t.id_coro||"").trim().toUpperCase() === idCoro && (apiTesoreriaFechaClave_(t.fecha_inicio_vigencia) || "9999-12-31") <= fechaClave)
    .sort((a,b) => (apiTesoreriaFechaClave_(a.fecha_inicio_vigencia)||"").localeCompare(apiTesoreriaFechaClave_(b.fecha_inicio_vigencia)||""));
  if (!candidatas.length) return {importe:config.cuotaActual,tipo:config.tipoCuota};
  const t = candidatas[candidatas.length-1];
  return {importe:apiTesoreriaNumero_(t.importe),tipo:String(t.tipo_cuota||config.tipoCuota).toUpperCase() === "VOLUNTARIA" ? "VOLUNTARIA" : "OBLIGATORIA"};
}

function apiTesoreriaPrimerCobro_(fechaInicio, diaCobro) {
  const d = apiTesoreriaDate_(fechaInicio) || new Date();
  while (d.getDay() !== Number(diaCobro)) d.setDate(d.getDate()+1);
  return apiTesoreriaFechaClave_(d);
}

function apiTesoreriaSemanas_(inicio, fin, diaCobro) {
  const primera = apiTesoreriaDate_(apiTesoreriaPrimerCobro_(inicio,diaCobro));
  const limite = apiTesoreriaDate_(fin);
  const out = [];
  if (!primera || !limite || primera > limite) return out;
  for (let d = new Date(primera); d <= limite; d.setDate(d.getDate()+7)) out.push(apiTesoreriaFechaClave_(d));
  return out;
}

function apiTesoreriaDatosCoro_(idCoro) {
  apiTesoreriaAsegurarEstructura_();
  const config = apiTesoreriaConfig_(idCoro);
  const miembros = apiV38LeerMiembros_().filter(m => String(m.id_coro||"").trim().toUpperCase() === idCoro);
  const tarifas = apiTesoreriaLeer_("TARIFAS").filter(r => String(r.id_coro||"").trim().toUpperCase() === idCoro);
  const pagos = apiTesoreriaLeer_("PAGOS").filter(r => String(r.id_coro||"").trim().toUpperCase() === idCoro);
  const pagosActivos = new Set(pagos.filter(p => String(p.estado||"ACTIVO").trim().toUpperCase() !== "CANCELADO").map(p => String(p.id_pago||"")));
  const aplicaciones = apiTesoreriaLeer_("APLICACIONES").filter(r => String(r.id_coro||"").trim().toUpperCase() === idCoro && pagosActivos.has(String(r.id_pago||"")));
  const exenciones = apiTesoreriaLeer_("EXENCIONES").filter(r => String(r.id_coro||"").trim().toUpperCase() === idCoro && String(r.estado||"ACTIVO").trim().toUpperCase() !== "CANCELADO");
  const movimientos = apiTesoreriaLeer_("MOVIMIENTOS").filter(r => String(r.id_coro||"").trim().toUpperCase() === idCoro && String(r.estado||"ACTIVO").trim().toUpperCase() !== "CANCELADO");
  return {config,miembros,tarifas,pagos,aplicaciones,exenciones,movimientos};
}

function apiTesoreriaEstadoMiembro_(m, datos, horizonteFuturo) {
  const c = datos.config;
  const id = String(m.id_miembro||"").trim();
  const alta = apiTesoreriaFechaClave_(m.fecha_alta) || c.fechaInicio;
  const inicio = alta > c.fechaInicio ? alta : c.fechaInicio;
  const hoy = apiTesoreriaHoy_();
  let fin = hoy;
  const baja = apiTesoreriaFechaClave_(m.fecha_baja);
  const reactivacion = apiTesoreriaFechaClave_(m.fecha_reactivacion);
  const activo = apiV2EsActivo(m.activo);
  if (!activo && baja && baja < fin) fin = baja;
  if (activo && horizonteFuturo) {
    const d = apiTesoreriaDate_(hoy); d.setDate(d.getDate() + Number(horizonteFuturo||0)*7); fin = apiTesoreriaFechaClave_(d);
  }
  const globalExento = c.exentosIds.includes(id);
  const exenciones = new Set(datos.exenciones.filter(e => String(e.id_miembro||"") === id).map(e => apiTesoreriaFechaClave_(e.semana)));
  const aplicaciones = {};
  datos.aplicaciones.filter(a => String(a.id_miembro||"") === id).forEach(a => {
    const s = apiTesoreriaFechaClave_(a.semana); aplicaciones[s] = (aplicaciones[s]||0) + apiTesoreriaNumero_(a.importe);
  });
  const obligaciones = apiTesoreriaSemanas_(inicio,fin,c.diaCobro)
    .filter(semana => !(activo && baja && reactivacion && reactivacion > baja && semana >= baja && semana < reactivacion))
    .map(semana => {
    const tarifa = apiTesoreriaTarifaEn_(datos.config.idCoro,semana,c,datos.tarifas);
    const exento = globalExento || exenciones.has(semana);
    const importe = exento ? 0 : tarifa.importe;
    const aplicado = Math.min(importe, aplicaciones[semana]||0);
    const saldo = Math.max(0, Math.round((importe-aplicado)*100)/100);
    let estado = exento ? "EXENTO" : (saldo <= 0.0001 ? "PAGADO" : (aplicado > 0 ? "PARCIAL" : "PENDIENTE"));
    const futuro = semana > hoy;
    if (futuro && estado === "PAGADO") estado = "ADELANTADO";
    else if (futuro && estado === "PENDIENTE") estado = "FUTURA";
    return {semana,importe,aplicado,saldo,estado,futuro,tipoCuota:tarifa.tipo};
  });
  const pasadas = obligaciones.filter(o => o.semana <= hoy);
  const futuras = obligaciones.filter(o => o.semana > hoy);
  const saldoObligatorio = pasadas.filter(o => o.tipoCuota === "OBLIGATORIA").reduce((s,o)=>s+o.saldo,0);
  const pendientes = pasadas.filter(o => o.saldo > 0 && o.estado !== "EXENTO").length;
  const vencidas = pasadas.filter(o => o.saldo > 0 && o.tipoCuota === "OBLIGATORIA" && o.semana < hoy).length;
  const pagadas = obligaciones.filter(o => ["PAGADO","ADELANTADO"].includes(o.estado)).length;
  const adelantadas = futuras.filter(o => o.aplicado > 0).length;
  const totalAportado = datos.pagos.filter(p => String(p.id_miembro||"")===id && String(p.estado||"ACTIVO").toUpperCase()!=="CANCELADO").reduce((s,p)=>s+apiTesoreriaNumero_(p.importe),0);
  return {idMiembro:id,nombre:String(m.nombre||""),funcion:String(m.funcion||""),activo:activo,fechaBaja:baja,totalAportado:Math.round(totalAportado*100)/100,saldoPendiente:Math.round(saldoObligatorio*100)/100,pendientes,vencidas,pagadas,adelantadas,obligaciones};
}

function apiTesoreriaSaldo_(movimientos) {
  return Math.round((movimientos||[]).reduce((s,m)=>s+apiTesoreriaNumero_(m.entrada)-apiTesoreriaNumero_(m.salida),0)*100)/100;
}

function apiTesoreriaIndicadores_(datos, estados) {
  const hoy = apiTesoreriaDate_(apiTesoreriaHoy_());
  const inicioMes = new Date(hoy.getFullYear(),hoy.getMonth(),1,12);
  const finMes = new Date(hoy.getFullYear(),hoy.getMonth()+1,0,12);
  const mesIni = apiTesoreriaFechaClave_(inicioMes), mesFin = apiTesoreriaFechaClave_(finMes);
  const inicioSemana = new Date(hoy); inicioSemana.setDate(hoy.getDate() - ((hoy.getDay()+6)%7));
  const finSemana = new Date(inicioSemana); finSemana.setDate(inicioSemana.getDate()+6);
  const semIni = apiTesoreriaFechaClave_(inicioSemana), semFin = apiTesoreriaFechaClave_(finSemana);
  const cuotasSemana = datos.pagos.filter(p => {
    const f=apiTesoreriaFechaClave_(p.fecha_pago);
    return String(p.estado||"ACTIVO").toUpperCase()!=="CANCELADO" && f>=semIni && f<=semFin;
  }).reduce((s,p)=>s+apiTesoreriaNumero_(p.importe),0);
  const movimientosMes = datos.movimientos.filter(m => { const f=apiTesoreriaFechaClave_(m.fecha); return f>=mesIni && f<=mesFin; });
  return {
    disponible:apiTesoreriaSaldo_(datos.movimientos),
    cuotasSemana:Math.round(cuotasSemana*100)/100,
    cuotasPendientes:estados.reduce((s,e)=>s+e.pendientes,0),
    montoPendiente:Math.round(estados.reduce((s,e)=>s+e.saldoPendiente,0)*100)/100,
    ingresosMes:Math.round(movimientosMes.reduce((s,m)=>s+apiTesoreriaNumero_(m.entrada),0)*100)/100,
    gastosMes:Math.round(movimientosMes.reduce((s,m)=>s+apiTesoreriaNumero_(m.salida),0)*100)/100,
    semanaActual:semIni
  };
}

function apiTesoreriaCatalogoUsuarios_(idCoro) {
  const usuarios = apiV2LeerTabla(obtenerBaseDatos(), APPCORUS_CONFIG.HOJAS.USUARIOS_ADMIN);
  return usuarios.filter(u => apiV2EsActivo(u.activo) && String(u.id_coro||"").trim().toUpperCase()===idCoro).map(u=>({
    idUsuario:String(u.id_usuario||""),nombre:String(u.nombre||u.email||""),email:String(u.email||""),rol:String(u.rol||"")
  }));
}

function apiTesoreriaPanel_(token,idCoroSolicitado) {
  const ctx = apiTesoreriaContexto_(token,idCoroSolicitado,"CONSULTAR");
  if (!ctx.ok) return ctx;
  const datos = apiTesoreriaDatosCoro_(ctx.idCoro);
  const estados = datos.miembros.map(m => apiTesoreriaEstadoMiembro_(m,datos,0)).sort((a,b)=>a.nombre.localeCompare(b.nombre,"es",{sensitivity:"base"}));
  return {ok:true,idCoro:ctx.idCoro,nombreCoro:ctx.nombreCoro,config:datos.config,permisos:ctx.permisos,indicadores:apiTesoreriaIndicadores_(datos,estados),integrantes:estados,usuariosTesoreria:ctx.permisos.configurar?apiTesoreriaCatalogoUsuarios_(ctx.idCoro):[],usuario:ctx.usuario};
}

function apiTesoreriaEstadoCuenta_(token,idCoroSolicitado,idMiembro) {
  const ctx = apiTesoreriaContexto_(token,idCoroSolicitado,"CONSULTAR"); if(!ctx.ok)return ctx;
  const datos=apiTesoreriaDatosCoro_(ctx.idCoro); const m=datos.miembros.find(x=>String(x.id_miembro||"")===String(idMiembro||""));
  if(!m)return {ok:false,error:"No se encontró el integrante."};
  const estado=apiTesoreriaEstadoMiembro_(m,datos,12);
  const pagos=datos.pagos.filter(p=>String(p.id_miembro||"")===String(idMiembro||"")).map(p=>({idPago:String(p.id_pago||""),fecha:apiTesoreriaFechaClave_(p.fecha_pago),importe:apiTesoreriaNumero_(p.importe),estado:String(p.estado||"ACTIVO"),observaciones:String(p.observaciones||""),usuario:String(p.usuario_nombre||"")})).sort((a,b)=>b.fecha.localeCompare(a.fecha));
  return {ok:true,estado,pagos,permisos:ctx.permisos};
}

function apiTesoreriaBitacora_(ctx,accion,entidad,idEntidad,anterior,nuevo) {
  apiTesoreriaAppend_("BITACORA",{id_bitacora:apiTesoreriaId_("BIT"),id_coro:ctx.idCoro,fecha_hora:new Date(),accion,entidad,id_entidad:idEntidad,detalle_anterior:JSON.stringify(anterior||{}),detalle_nuevo:JSON.stringify(nuevo||{}),usuario_id:String(ctx.usuario.idUsuario||ctx.usuario.email||""),usuario_nombre:String(ctx.usuario.nombre||ctx.usuario.email||"")});
}

function apiTesoreriaGuardarMovimiento_(ctx,d) {
  const id=apiTesoreriaId_("MOV");
  apiTesoreriaAppend_("MOVIMIENTOS",{id_movimiento:id,id_coro:ctx.idCoro,fecha:d.fecha||apiTesoreriaHoy_(),tipo:d.tipo||"OTRO",categoria:d.categoria||"",concepto:d.concepto||"",observaciones:d.observaciones||"",entrada:apiTesoreriaNumero_(d.entrada),salida:apiTesoreriaNumero_(d.salida),referencia_id:d.referenciaId||"",estado:"ACTIVO",comprobante_url:d.comprobanteUrl||"",usuario_id:String(ctx.usuario.idUsuario||ctx.usuario.email||""),usuario_nombre:String(ctx.usuario.nombre||ctx.usuario.email||""),fecha_registro:new Date()});
  return id;
}

function apiTesoreriaGuardarComprobante_(dataUrl,idCoro) {
  const texto=String(dataUrl||""); if(!texto)return "";
  const m=texto.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/i); if(!m)throw new Error("El comprobante debe ser una imagen JPG, PNG o WEBP.");
  const bytes=Utilities.base64Decode(m[2]); if(bytes.length>1500000)throw new Error("El comprobante no debe superar 1.5 MB.");
  const folders=DriveApp.getFoldersByName("AppCorus_Tesoreria_Comprobantes"); const folder=folders.hasNext()?folders.next():DriveApp.createFolder("AppCorus_Tesoreria_Comprobantes");
  const ext=m[1].toLowerCase().includes("png")?"png":(m[1].toLowerCase().includes("webp")?"webp":"jpg");
  const file=folder.createFile(Utilities.newBlob(bytes,m[1],idCoro+"_"+Date.now()+"."+ext)); return file.getUrl();
}

function apiTesoreriaRegistrarPago_(token,idCoroSolicitado,entrada) {
  const ctx=apiTesoreriaContexto_(token,idCoroSolicitado,"REGISTRAR"); if(!ctx.ok)return ctx;
  const d=entrada||{}; const idMiembro=String(d.idMiembro||"").trim(); const importe=apiTesoreriaNumero_(d.importe); const fecha=apiTesoreriaFechaClave_(d.fecha)||apiTesoreriaHoy_();
  if(!idMiembro)return {ok:false,error:"Selecciona un integrante."}; if(importe<=0)return {ok:false,error:"El importe debe ser mayor a cero."};
  const lock=LockService.getDocumentLock(); lock.waitLock(15000);
  try {
    const datos=apiTesoreriaDatosCoro_(ctx.idCoro); const m=datos.miembros.find(x=>String(x.id_miembro||"")===idMiembro); if(!m)return {ok:false,error:"No se encontró el integrante."};
    const key=String(d.idempotencyKey||"").trim(); if(key){const dup=datos.pagos.find(p=>String(p.idempotency_key||"")===key); if(dup)return {ok:true,duplicadoEvitado:true,idPago:String(dup.id_pago||""),mensaje:"Este pago ya había sido registrado."};}
    const estado=apiTesoreriaEstadoMiembro_(m,datos,104); const pendientes=estado.obligaciones.filter(o=>o.saldo>0 && o.estado!=="EXENTO").sort((a,b)=>a.semana.localeCompare(b.semana));
    if(!pendientes.length)return {ok:false,error:"Este integrante no tiene semanas disponibles para aplicar el pago."};
    const idPago=apiTesoreriaId_("PAG");
    apiTesoreriaAppend_("PAGOS",{id_pago:idPago,id_coro:ctx.idCoro,id_miembro:idMiembro,fecha_pago:fecha,importe,estado:"ACTIVO",observaciones:String(d.observaciones||""),idempotency_key:key,usuario_id:String(ctx.usuario.idUsuario||ctx.usuario.email||""),usuario_nombre:String(ctx.usuario.nombre||ctx.usuario.email||""),fecha_creacion:new Date(),corregido_desde:String(d.corregidoDesde||"")});
    let restante=importe, aplicadoTotal=0;
    for(const o of pendientes){ if(restante<=0.0001)break; const x=Math.min(restante,o.saldo); apiTesoreriaAppend_("APLICACIONES",{id_aplicacion:apiTesoreriaId_("APL"),id_pago:idPago,id_coro:ctx.idCoro,id_miembro:idMiembro,semana:o.semana,importe:x,fecha_creacion:new Date()}); restante=Math.round((restante-x)*100)/100; aplicadoTotal+=x; }
    if(restante>0.0001){ // seguridad: no dejar dinero sin semana asignada
      apiTesoreriaActualizarFila_("PAGOS", apiTesoreriaLeer_("PAGOS").findIndex(p=>String(p.id_pago||"")===idPago)+2,{estado:"CANCELADO",motivo_cancelacion:"No fue posible aplicar todo el importe."});
      return {ok:false,error:"El importe supera las semanas que pueden pagarse por adelantado. Reduce el monto."};
    }
    const idMov=apiTesoreriaGuardarMovimiento_(ctx,{fecha,tipo:"CUOTA",categoria:"Cuota semanal",concepto:"Cuota · "+String(m.nombre||"Integrante"),entrada:importe,referenciaId:idPago});
    apiTesoreriaBitacora_(ctx,"REGISTRAR_PAGO","PAGO",idPago,{}, {idMiembro,importe,fecha,idMovimiento:idMov});
    return {ok:true,idPago,importe,mensaje:"Pago registrado correctamente."};
  } finally { lock.releaseLock(); }
}

function apiTesoreriaExentar_(token,idCoroSolicitado,entrada) {
  const ctx=apiTesoreriaContexto_(token,idCoroSolicitado,"REGISTRAR"); if(!ctx.ok)return ctx;
  const d=entrada||{}; const idMiembro=String(d.idMiembro||"").trim(); const semana=apiTesoreriaFechaClave_(d.semana); const motivo=String(d.motivo||"").trim();
  if(!idMiembro||!semana||motivo.length<3)return {ok:false,error:"Selecciona integrante, semana y escribe el motivo de la exención."};
  const ex=apiTesoreriaLeer_("EXENCIONES").find(e=>String(e.id_coro||"").toUpperCase()===ctx.idCoro&&String(e.id_miembro||"")===idMiembro&&apiTesoreriaFechaClave_(e.semana)===semana&&String(e.estado||"ACTIVO").toUpperCase()!=="CANCELADO");
  if(ex)return {ok:false,error:"Esa semana ya está exenta."};
  const id=apiTesoreriaId_("EXE"); apiTesoreriaAppend_("EXENCIONES",{id_exencion:id,id_coro:ctx.idCoro,id_miembro:idMiembro,semana,motivo,estado:"ACTIVO",usuario_id:String(ctx.usuario.idUsuario||ctx.usuario.email||""),usuario_nombre:String(ctx.usuario.nombre||ctx.usuario.email||""),fecha_creacion:new Date()});
  apiTesoreriaBitacora_(ctx,"EXENTAR_CUOTA","EXENCION",id,{},d); return {ok:true,idExencion:id};
}

function apiTesoreriaCorregirPago_(token,idCoroSolicitado,entrada) {
  const ctx=apiTesoreriaContexto_(token,idCoroSolicitado,"REGISTRAR"); if(!ctx.ok)return ctx;
  const d=entrada||{}; const idPago=String(d.idPago||"").trim(); const motivo=String(d.motivo||"").trim(); if(!idPago||motivo.length<3)return {ok:false,error:"Indica el pago y el motivo de la corrección."};
  const lock=LockService.getDocumentLock(); lock.waitLock(15000);
  try {
    const pagos=apiTesoreriaLeer_("PAGOS"); const pago=pagos.find(p=>String(p.id_pago||"")===idPago&&String(p.id_coro||"").trim().toUpperCase()===ctx.idCoro); if(!pago)return {ok:false,error:"No se encontró el pago."}; if(String(pago.estado||"ACTIVO").toUpperCase()==="CANCELADO")return {ok:false,error:"Ese pago ya fue cancelado o corregido."};
    apiTesoreriaActualizarFila_("PAGOS",pagos.indexOf(pago)+2,{estado:"CANCELADO",cancelado_por:String(ctx.usuario.idUsuario||ctx.usuario.email||""),fecha_cancelacion:new Date(),motivo_cancelacion:motivo});
    apiTesoreriaGuardarMovimiento_(ctx,{fecha:apiTesoreriaHoy_(),tipo:"AJUSTE",categoria:"Corrección de cuota",concepto:"Cancelación de pago "+idPago,salida:apiTesoreriaNumero_(pago.importe),referenciaId:idPago});
    apiTesoreriaBitacora_(ctx,"CANCELAR_PAGO","PAGO",idPago,pago,{estado:"CANCELADO",motivo});
    const nuevoImporte=apiTesoreriaNumero_(d.nuevoImporte);
    if(nuevoImporte>0){
      // El lock es reentrante a nivel de ejecución, pero registrarPago pide lock otra vez; liberamos y reusamos lógica después.
      lock.releaseLock();
      const nuevo=apiTesoreriaRegistrarPago_(token,ctx.idCoro,{idMiembro:String(pago.id_miembro||""),importe:nuevoImporte,fecha:apiTesoreriaFechaClave_(d.nuevaFecha)||apiTesoreriaHoy_(),observaciones:"Corrección de "+idPago+". "+String(d.observaciones||""),idempotencyKey:String(d.idempotencyKey||""),corregidoDesde:idPago});
      return {ok:nuevo.ok,cancelado:idPago,nuevoPago:nuevo};
    }
    return {ok:true,cancelado:idPago};
  } finally { try{lock.releaseLock();}catch(error){} }
}

function apiTesoreriaRegistrarMovimiento_(token,idCoroSolicitado,entrada) {
  const ctx=apiTesoreriaContexto_(token,idCoroSolicitado,"REGISTRAR"); if(!ctx.ok)return ctx;
  const d=entrada||{}; const naturaleza=String(d.naturaleza||"").toUpperCase(); const importe=apiTesoreriaNumero_(d.importe); const concepto=String(d.concepto||"").trim(); const fecha=apiTesoreriaFechaClave_(d.fecha)||apiTesoreriaHoy_();
  if(!["INGRESO","GASTO"].includes(naturaleza)||importe<=0||concepto.length<2)return {ok:false,error:"Completa tipo, concepto e importe."};
  const datos=apiTesoreriaDatosCoro_(ctx.idCoro); const saldo=apiTesoreriaSaldo_(datos.movimientos);
  if(naturaleza==="GASTO"&&importe>saldo&&!d.confirmarSaldoInsuficiente)return {ok:false,requiereConfirmacion:true,error:"Este gasto supera el dinero disponible del coro.",saldoDisponible:saldo};
  let comprobante=""; if(d.comprobanteDataUrl) comprobante=apiTesoreriaGuardarComprobante_(d.comprobanteDataUrl,ctx.idCoro);
  const categoria=String(d.categoria||"Otros").trim(); const id=apiTesoreriaGuardarMovimiento_(ctx,{fecha,tipo:naturaleza,categoria,concepto,observaciones:String(d.observaciones||""),entrada:naturaleza==="INGRESO"?importe:0,salida:naturaleza==="GASTO"?importe:0,comprobanteUrl:comprobante});
  apiTesoreriaBitacora_(ctx,"REGISTRAR_"+naturaleza,"MOVIMIENTO",id,{}, {fecha,categoria,concepto,importe}); return {ok:true,idMovimiento:id,saldoAnterior:saldo,saldoNuevo:Math.round((saldo+(naturaleza==="INGRESO"?importe:-importe))*100)/100};
}

function apiTesoreriaMovimientos_(token,idCoroSolicitado,filtros) {
  const ctx=apiTesoreriaContexto_(token,idCoroSolicitado,"CONSULTAR"); if(!ctx.ok)return ctx;
  const f=filtros||{};
  let desde=apiTesoreriaFechaClave_(f.desde), hasta=apiTesoreriaFechaClave_(f.hasta);
  const filas=apiTesoreriaLeer_("MOVIMIENTOS").filter(r=>String(r.id_coro||"").trim().toUpperCase()===ctx.idCoro);
  let todos=filas.map(m=>({
    idMovimiento:String(m.id_movimiento||""),
    fecha:apiTesoreriaFechaClave_(m.fecha),
    tipo:String(m.tipo||""),
    categoria:String(m.categoria||""),
    concepto:String(m.concepto||""),
    observaciones:String(m.observaciones||""),
    entrada:apiTesoreriaNumero_(m.entrada),
    salida:apiTesoreriaNumero_(m.salida),
    referenciaId:String(m.referencia_id||""),
    estado:String(m.estado||"ACTIVO").trim().toUpperCase(),
    motivoCancelacion:String(m.motivo_cancelacion||""),
    comprobanteUrl:String(m.comprobante_url||""),
    usuario:String(m.usuario_nombre||"")
  })).sort((a,b)=>a.fecha.localeCompare(b.fecha)||a.idMovimiento.localeCompare(b.idMovimiento));

  let saldo=0;
  const conSaldo=todos.map(m=>{
    if(m.estado!=="CANCELADO") saldo=Math.round((saldo+m.entrada-m.salida)*100)/100;
    return Object.assign({},m,{saldo});
  });
  let movs=conSaldo;
  if(desde)movs=movs.filter(m=>m.fecha>=desde);
  if(hasta)movs=movs.filter(m=>m.fecha<=hasta);
  const activos=filas.filter(m=>String(m.estado||"ACTIVO").trim().toUpperCase()!=="CANCELADO");
  return {ok:true,movimientos:movs.reverse(),saldoActual:apiTesoreriaSaldo_(activos),permisos:ctx.permisos};
}

function apiTesoreriaGuardarConfiguracion_(token,idCoroSolicitado,entrada) {
  const ctx=apiTesoreriaContexto_(token,idCoroSolicitado,"CONFIGURAR"); if(!ctx.ok)return ctx; const d=entrada||{};
  const anterior=apiTesoreriaConfig_(ctx.idCoro); const cuota=apiTesoreriaNumero_(d.cuotaActual); if(cuota<0)return {ok:false,error:"La cuota no puede ser negativa."};
  const fechaInicio=apiTesoreriaFechaClave_(d.fechaInicio)||anterior.fechaInicio||apiTesoreriaHoy_(); const idTes=String(d.tesoreroIdUsuario||"").trim(); let nomTes="";
  if(idTes){const u=apiTesoreriaCatalogoUsuarios_(ctx.idCoro).find(x=>x.idUsuario===idTes); if(!u)return {ok:false,error:"El tesorero seleccionado no pertenece a este coro o no está activo."}; nomTes=u.nombre;}
  const saldoInicial=apiTesoreriaNumero_(d.saldoInicial);
  const nuevo={idCoro:ctx.idCoro,activo:!!d.activo,cuotaActual:cuota,diaCobro:Math.min(6,Math.max(0,Number(d.diaCobro)||0)),fechaInicio,saldoInicial:saldoInicial,tipoCuota:String(d.tipoCuota||"OBLIGATORIA").toUpperCase()==="VOLUNTARIA"?"VOLUNTARIA":"OBLIGATORIA",tesoreroIdUsuario:idTes,tesoreroNombre:nomTes,generalAutorizado:!!d.generalAutorizado,exentosIds:Array.isArray(d.exentosIds)?d.exentosIds.map(String):[],demoCargado:anterior.demoCargado};
  const lock=LockService.getDocumentLock(); lock.waitLock(15000);
  try {
    apiTesoreriaGuardarConfigFila_(nuevo,ctx.usuario);
    const cambioTarifa = !anterior.existe || anterior.cuotaActual!==nuevo.cuotaActual || anterior.tipoCuota!==nuevo.tipoCuota;
    if(cambioTarifa){apiTesoreriaAppend_("TARIFAS",{id_tarifa:apiTesoreriaId_("TAR"),id_coro:ctx.idCoro,fecha_inicio_vigencia:anterior.existe?apiTesoreriaHoy_():nuevo.fechaInicio,importe:nuevo.cuotaActual,tipo_cuota:nuevo.tipoCuota,creado_por:String(ctx.usuario.email||ctx.usuario.idUsuario||""),fecha_creacion:new Date()});}
    const diferenciaSaldo=Math.round((nuevo.saldoInicial-(anterior.saldoInicial||0))*100)/100;
    if(Math.abs(diferenciaSaldo)>0.0001){apiTesoreriaGuardarMovimiento_(ctx,{fecha:apiTesoreriaHoy_(),tipo:anterior.saldoInicial?"AJUSTE_SALDO_INICIAL":"SALDO_INICIAL",categoria:"Saldo inicial",concepto:anterior.saldoInicial?"Ajuste de saldo inicial":"Saldo inicial del coro",entrada:diferenciaSaldo>0?diferenciaSaldo:0,salida:diferenciaSaldo<0?Math.abs(diferenciaSaldo):0});}
    apiTesoreriaBitacora_(ctx,"GUARDAR_CONFIGURACION","CONFIG",ctx.idCoro,anterior,nuevo); return {ok:true,config:nuevo,mensaje:"Configuración guardada. Las cuotas anteriores conservan su importe histórico."};
  } finally { lock.releaseLock(); }
}

function apiTesoreriaResumenTexto_(panel) {
  const i=panel.indicadores; return ["AppCorus · Tesorería","Coro: "+panel.nombreCoro,"Fecha: "+apiTesoreriaHoy_(),"","Dinero disponible: $"+i.disponible.toFixed(2),"Cuotas recaudadas esta semana: $"+i.cuotasSemana.toFixed(2),"Cuotas pendientes: "+i.cuotasPendientes,"Ingresos del mes: $"+i.ingresosMes.toFixed(2),"Gastos del mes: $"+i.gastosMes.toFixed(2)].join("\n");
}

function apiTesoreriaGenerarPdf_(token,idCoroSolicitado,filtros) {
  const panel=apiTesoreriaPanel_(token,idCoroSolicitado); if(!panel.ok)return panel; const mov=apiTesoreriaMovimientos_(token,idCoroSolicitado,filtros||{}); if(!mov.ok)return mov;
  const doc=DocumentApp.create("AppCorus_Tesoreria_"+panel.idCoro+"_"+Date.now()); const body=doc.getBody(); body.appendParagraph("AppCorus · Tesorería").setHeading(DocumentApp.ParagraphHeading.HEADING1); body.appendParagraph(panel.nombreCoro); body.appendParagraph("Resumen generado el "+apiTesoreriaHoy_());
  const i=panel.indicadores; body.appendTable([["Dinero disponible","$"+i.disponible.toFixed(2)],["Cuotas esta semana","$"+i.cuotasSemana.toFixed(2)],["Cuotas pendientes",String(i.cuotasPendientes)],["Ingresos del mes","$"+i.ingresosMes.toFixed(2)],["Gastos del mes","$"+i.gastosMes.toFixed(2)]]);
  body.appendParagraph("Movimientos").setHeading(DocumentApp.ParagraphHeading.HEADING2); const rows=[["Fecha","Concepto","Entrada","Salida","Usuario"]]; mov.movimientos.slice().reverse().forEach(m=>rows.push([m.fecha,m.concepto,m.entrada?"$"+m.entrada.toFixed(2):"",m.salida?"$"+m.salida.toFixed(2):"",m.usuario])); body.appendTable(rows); doc.saveAndClose();
  const file=DriveApp.getFileById(doc.getId()); const pdf=file.getAs(MimeType.PDF).setName("AppCorus_Tesoreria_"+panel.idCoro+"_"+apiTesoreriaHoy_()+".pdf"); const b64=Utilities.base64Encode(pdf.getBytes()); file.setTrashed(true); return {ok:true,nombre:pdf.getName(),base64:b64,mimeType:"application/pdf"};
}

function apiTesoreriaCargarDemo_(token,idCoroSolicitado) {
  const ctx=apiTesoreriaContexto_(token,idCoroSolicitado,"CONFIGURAR"); if(!ctx.ok)return ctx; let config=apiTesoreriaConfig_(ctx.idCoro); if(config.demoCargado)return {ok:false,error:"Los datos de prueba ya fueron cargados para este coro."};
  const lock=LockService.getDocumentLock(); lock.waitLock(15000);
  try {
    let miembros=apiV38LeerMiembros_().filter(m=>String(m.id_coro||"").trim().toUpperCase()===ctx.idCoro && apiV2EsActivo(m.activo));
    if(miembros.length<3){
      const nombres=["Ana · Demo Tesorería","Carlos · Demo Tesorería","María · Demo Tesorería"]; for(const nombre of nombres){ if(miembros.length>=3)break; const r=apiV38CrearMiembro_(token,{idCoro:ctx.idCoro,nombre,funcion:"Integrante",observaciones:"Registro de prueba para Tesorería"}); if(r.ok)miembros=apiV38LeerMiembros_().filter(m=>String(m.id_coro||"").trim().toUpperCase()===ctx.idCoro && apiV2EsActivo(m.activo)); }
    }
    const d=new Date(); d.setDate(d.getDate()-28); config.activo=true; config.cuotaActual=config.cuotaActual||50; config.saldoInicial=300; config.fechaInicio=apiTesoreriaFechaClave_(d); config.tipoCuota="OBLIGATORIA"; config.demoCargado=true; apiTesoreriaGuardarConfigFila_(config,ctx.usuario);
    apiTesoreriaAppend_("TARIFAS",{id_tarifa:apiTesoreriaId_("TAR"),id_coro:ctx.idCoro,fecha_inicio_vigencia:config.fechaInicio,importe:config.cuotaActual,tipo_cuota:config.tipoCuota,creado_por:"DEMO",fecha_creacion:new Date()});
    apiTesoreriaGuardarMovimiento_(ctx,{fecha:config.fechaInicio,tipo:"SALDO_INICIAL",categoria:"Saldo inicial",concepto:"Saldo inicial de prueba",entrada:300});
    apiTesoreriaGuardarMovimiento_(ctx,{fecha:apiTesoreriaHoy_(),tipo:"INGRESO",categoria:"Donación",concepto:"Donación de prueba",entrada:200});
    apiTesoreriaGuardarMovimiento_(ctx,{fecha:apiTesoreriaHoy_(),tipo:"GASTO",categoria:"Material musical",concepto:"Copias de partituras · prueba",salida:80});
    // Pagos de prueba sin llamar a registrarPago para no anidar locks.
    const datos=apiTesoreriaDatosCoro_(ctx.idCoro); const activos=miembros.slice(0,3);
    activos.forEach((m,idx)=>{
      const estado=apiTesoreriaEstadoMiembro_(m,datos,4); const pend=estado.obligaciones.filter(o=>o.saldo>0).slice(0,idx===0?2:1); if(!pend.length)return; const importe=idx===2?Math.round(pend[0].importe/2*100)/100:pend.reduce((s,o)=>s+o.importe,0); const id=apiTesoreriaId_("PAG"); apiTesoreriaAppend_("PAGOS",{id_pago:id,id_coro:ctx.idCoro,id_miembro:String(m.id_miembro||""),fecha_pago:apiTesoreriaHoy_(),importe,estado:"ACTIVO",observaciones:"Pago de prueba",idempotency_key:"DEMO-"+idx+"-"+ctx.idCoro,usuario_id:"DEMO",usuario_nombre:"Datos de prueba",fecha_creacion:new Date()}); let restante=importe; for(const o of pend){if(restante<=0)break;const x=Math.min(restante,o.importe);apiTesoreriaAppend_("APLICACIONES",{id_aplicacion:apiTesoreriaId_("APL"),id_pago:id,id_coro:ctx.idCoro,id_miembro:String(m.id_miembro||""),semana:o.semana,importe:x,fecha_creacion:new Date()});restante-=x;} apiTesoreriaGuardarMovimiento_(ctx,{fecha:apiTesoreriaHoy_(),tipo:"CUOTA",categoria:"Cuota semanal",concepto:"Cuota de prueba · "+String(m.nombre||""),entrada:importe,referenciaId:id});
    });
    apiTesoreriaBitacora_(ctx,"CARGAR_DATOS_PRUEBA","TESORERIA",ctx.idCoro,{}, {miembros:activos.length}); return {ok:true,mensaje:"Datos de prueba cargados correctamente."};
  } finally { lock.releaseLock(); }
}


// ======================================================
// APPCORUS V3.8.2.1 · COMPATIBILIDAD TESORERÍA FRONTEND
// Mantiene también las acciones V3.8.1.7.
// ======================================================
function apiTesoreriaV3821EstadoUI_(o) {
  const estado=String(o.estado||"").toUpperCase();
  const mapa={PAGADO:"PAGADA",ADELANTADO:"ADELANTADA",PENDIENTE:"PENDIENTE",PARCIAL:"PARCIAL",FUTURA:"FUTURA",EXENTO:"EXENTA"};
  return Object.assign({},o,{estado:mapa[estado]||estado,exenta:estado==="EXENTO"});
}

function apiTesoreriaV3821MiembroUI_(estado) {
  const obligaciones=(estado.obligaciones||[]).map(apiTesoreriaV3821EstadoUI_);
  return {
    idMiembro:estado.idMiembro,
    nombre:estado.nombre,
    funcion:estado.funcion,
    activo:estado.activo,
    totalAportado:estado.totalAportado,
    pendiente:estado.saldoPendiente,
    saldoPendiente:estado.saldoPendiente,
    vencidas:estado.vencidas,
    adelantadas:estado.adelantadas,
    pagadas:estado.pagadas,
    pendientes:estado.pendientes,
    opcionesCobro:obligaciones.filter(o=>o.saldo>0&&!o.exenta),
    obligaciones:obligaciones
  };
}

function apiTesoreriaV3821ConfigUI_(config,usuarios) {
  const c=config||{};
  const u=(usuarios||[]).find(x=>String(x.idUsuario||"")===String(c.tesoreroIdUsuario||""));
  const dia=Number(c.diaCobro)||0;
  return {
    idCoro:c.idCoro||"",
    activo:!!c.activo,
    cuotaSemanal:apiTesoreriaNumero_(c.cuotaActual),
    diaCobro:dia===0?7:dia,
    fechaInicio:c.fechaInicio||apiTesoreriaHoy_(),
    saldoInicial:apiTesoreriaNumero_(c.saldoInicial),
    cuotaObligatoria:String(c.tipoCuota||"OBLIGATORIA").toUpperCase()!=="VOLUNTARIA",
    tesoreroEmail:u?String(u.email||""):"",
    autorizaGeneral:!!c.generalAutorizado,
    exentosPermanentes:Array.isArray(c.exentosIds)?c.exentosIds:[]
  };
}

function apiTesoreriaV3821MovimientoUI_(m) {
  const entrada=apiTesoreriaNumero_(m.entrada), salida=apiTesoreriaNumero_(m.salida);
  const esEntrada=entrada>=salida;
  return {
    idMovimiento:m.idMovimiento,
    fecha:m.fecha,
    tipo:esEntrada?"ENTRADA":"SALIDA",
    categoria:String(m.tipo||"").toUpperCase()==="CUOTA"?"CUOTA":String(m.categoria||""),
    concepto:m.concepto,
    observaciones:m.observaciones,
    importe:esEntrada?entrada:salida,
    saldo:m.saldo,
    idReferencia:m.referenciaId,
    estado:m.estado||"ACTIVO",
    motivoCancelacion:m.motivoCancelacion||"",
    comprobanteUrl:m.comprobanteUrl||"",
    usuario:m.usuario||""
  };
}

function apiTesoreriaV3821Panel_(token,idCoroSolicitado) {
  const ctx=apiTesoreriaContexto_(token,idCoroSolicitado,"CONSULTAR"); if(!ctx.ok)return ctx;
  const datos=apiTesoreriaDatosCoro_(ctx.idCoro);
  const estados=datos.miembros.map(m=>apiTesoreriaEstadoMiembro_(m,datos,12)).sort((a,b)=>a.nombre.localeCompare(b.nombre,"es",{sensitivity:"base"}));
  const usuarios=ctx.permisos.configurar?apiTesoreriaCatalogoUsuarios_(ctx.idCoro):[];
  const indicadores=apiTesoreriaIndicadores_(datos,estados);
  const hist=apiTesoreriaMovimientos_(token,ctx.idCoro,{}); if(!hist.ok)return hist;
  let coros=[{idCoro:ctx.idCoro,nombreCoro:ctx.nombreCoro}];
  if(ctx.permisos.superadmin||ctx.permisos.general){
    try { const pub=apiV2ListarCorosPublicos(); if(pub&&Array.isArray(pub.coros)&&pub.coros.length) coros=pub.coros; } catch(error) {}
  }
  const pendientesPersonas=estados.filter(e=>e.saldoPendiente>0).length;
  return {
    ok:true,
    idCoro:ctx.idCoro,
    nombreCoro:ctx.nombreCoro,
    moduloActivo:!!datos.config.activo,
    config:apiTesoreriaV3821ConfigUI_(datos.config,usuarios),
    permisos:{consultar:ctx.permisos.consultar,operar:ctx.permisos.registrar,configurar:ctx.permisos.configurar,cargarPruebas:ctx.permisos.configurar},
    indicadores:{
      saldoDisponible:indicadores.disponible,
      recaudadoSemana:indicadores.cuotasSemana,
      pendiente:indicadores.montoPendiente,
      pendientesPersonas:pendientesPersonas,
      ingresosMes:indicadores.ingresosMes,
      gastosMes:indicadores.gastosMes
    },
    miembros:estados.map(apiTesoreriaV3821MiembroUI_),
    usuariosFinancieros:usuarios,
    corosDisponibles:coros,
    movimientos:(hist.movimientos||[]).map(apiTesoreriaV3821MovimientoUI_),
    tieneMovimientos:(hist.movimientos||[]).length>0,
    usuario:ctx.usuario
  };
}

function apiTesoreriaV3821EstadoCuenta_(token,idCoro,idMiembro) {
  const base=apiTesoreriaEstadoCuenta_(token,idCoro,idMiembro); if(!base.ok)return base;
  const e=base.estado||{};
  const semanas=(e.obligaciones||[]).map(apiTesoreriaV3821EstadoUI_);
  return {
    ok:true,
    miembro:{idMiembro:e.idMiembro,nombre:e.nombre,funcion:e.funcion,activo:e.activo},
    resumen:{totalAportado:e.totalAportado,saldoPendiente:e.saldoPendiente,semanasPagadas:e.pagadas,semanasPendientes:e.pendientes,semanasAdelantadas:e.adelantadas},
    semanas:semanas,
    pagos:base.pagos||[],
    permisos:base.permisos||{}
  };
}

function apiTesoreriaV3821RegistrarPago_(token,idCoro,entrada) {
  const ctx=apiTesoreriaContexto_(token,idCoro,"REGISTRAR"); if(!ctx.ok)return ctx;
  const d=entrada||{}, idMiembro=String(d.idMiembro||"").trim();
  const aplicaciones=Array.isArray(d.aplicaciones)?d.aplicaciones:[];
  if(!idMiembro||!aplicaciones.length)return {ok:false,error:"Selecciona integrante y al menos una semana."};
  const datos=apiTesoreriaDatosCoro_(ctx.idCoro);
  const miembro=datos.miembros.find(x=>String(x.id_miembro||"")===idMiembro); if(!miembro)return {ok:false,error:"No se encontró el integrante."};
  const key=String(d.claveIdempotencia||d.idempotencyKey||"").trim();
  if(key){const dup=datos.pagos.find(p=>String(p.idempotency_key||"")===key);if(dup)return {ok:true,duplicadoEvitado:true,idPago:String(dup.id_pago||""),mensaje:"Este pago ya había sido registrado."};}
  const estado=apiTesoreriaEstadoMiembro_(miembro,datos,104);
  const mapa={}; (estado.obligaciones||[]).forEach(o=>mapa[o.semana]=o);
  let total=0; const validadas=[];
  for(const a of aplicaciones){
    const semana=apiTesoreriaFechaClave_(a.semana), imp=apiTesoreriaNumero_(a.importe), o=mapa[semana];
    if(!o||o.estado==="EXENTO"||o.saldo<=0)return {ok:false,error:"La semana "+semana+" ya no está disponible para cobro."};
    if(imp<=0||imp-o.saldo>0.001)return {ok:false,error:"El importe de "+semana+" excede el saldo de esa semana."};
    total+=imp; validadas.push({semana,importe:imp});
  }
  total=Math.round(total*100)/100; if(total<=0)return {ok:false,error:"El importe debe ser mayor a cero."};
  const fecha=apiTesoreriaFechaClave_(d.fechaPago||d.fecha)||apiTesoreriaHoy_();
  const lock=LockService.getDocumentLock(); lock.waitLock(15000);
  try {
    const idPago=apiTesoreriaId_("PAG");
    apiTesoreriaAppend_("PAGOS",{id_pago:idPago,id_coro:ctx.idCoro,id_miembro:idMiembro,fecha_pago:fecha,importe:total,estado:"ACTIVO",observaciones:String(d.observaciones||""),idempotency_key:key,usuario_id:String(ctx.usuario.idUsuario||ctx.usuario.email||""),usuario_nombre:String(ctx.usuario.nombre||ctx.usuario.email||""),fecha_creacion:new Date(),corregido_desde:""});
    validadas.forEach(a=>apiTesoreriaAppend_("APLICACIONES",{id_aplicacion:apiTesoreriaId_("APL"),id_pago:idPago,id_coro:ctx.idCoro,id_miembro:idMiembro,semana:a.semana,importe:a.importe,fecha_creacion:new Date()}));
    const idMov=apiTesoreriaGuardarMovimiento_(ctx,{fecha,tipo:"CUOTA",categoria:"Cuota semanal",concepto:"Cuota · "+String(miembro.nombre||"Integrante"),entrada:total,referenciaId:idPago});
    apiTesoreriaBitacora_(ctx,"REGISTRAR_PAGO","PAGO",idPago,{}, {idMiembro,importe:total,fecha,idMovimiento:idMov,aplicaciones:validadas});
    return {ok:true,idPago,importe:total,mensaje:"Pago registrado correctamente."};
  } finally { lock.releaseLock(); }
}

function apiTesoreriaV3821RegistrarMovimiento_(token,idCoro,entrada) {
  const d=entrada||{};
  return apiTesoreriaRegistrarMovimiento_(token,idCoro,{
    naturaleza:String(d.tipo||d.naturaleza||"").toUpperCase()==="ENTRADA"?"INGRESO":(String(d.tipo||d.naturaleza||"").toUpperCase()==="SALIDA"?"GASTO":String(d.naturaleza||"").toUpperCase()),
    importe:d.importe, concepto:d.concepto, categoria:d.categoria, fecha:d.fecha, observaciones:d.observaciones,
    comprobanteDataUrl:d.comprobante&&d.comprobante.dataUrl?d.comprobante.dataUrl:d.comprobanteDataUrl,
    confirmarSaldoInsuficiente:!!d.confirmarSaldoInsuficiente
  });
}

function apiTesoreriaV3821GuardarConfig_(token,idCoro,entrada) {
  const d=entrada||{};
  const usuarios=apiTesoreriaCatalogoUsuarios_(String(idCoro||"").trim().toUpperCase());
  const tes=(usuarios||[]).find(u=>String(u.email||"").toLowerCase()===String(d.tesoreroEmail||"").toLowerCase());
  const diaUi=Math.min(7,Math.max(1,Number(d.diaCobro)||1));
  return apiTesoreriaGuardarConfiguracion_(token,idCoro,{
    activo:!!d.activo,
    cuotaActual:apiTesoreriaNumero_(d.cuotaSemanal),
    diaCobro:diaUi===7?0:diaUi,
    fechaInicio:d.fechaInicio,
    saldoInicial:d.saldoInicial,
    tipoCuota:d.cuotaObligatoria===false?"VOLUNTARIA":"OBLIGATORIA",
    tesoreroIdUsuario:tes?tes.idUsuario:"",
    generalAutorizado:!!d.autorizaGeneral,
    exentosIds:Array.isArray(d.exentosPermanentes)?d.exentosPermanentes:[]
  });
}

function apiTesoreriaV3821CancelarMovimiento_(token,idCoro,idMovimiento,motivo) {
  const ctx=apiTesoreriaContexto_(token,idCoro,"REGISTRAR"); if(!ctx.ok)return ctx;
  const id=String(idMovimiento||"").trim(), razon=String(motivo||"").trim();
  if(!id||razon.length<3)return {ok:false,error:"Indica el movimiento y el motivo de cancelación."};
  const filas=apiTesoreriaLeer_("MOVIMIENTOS");
  const mov=filas.find(m=>String(m.id_movimiento||"")===id&&String(m.id_coro||"").trim().toUpperCase()===ctx.idCoro);
  if(!mov)return {ok:false,error:"No se encontró el movimiento."};
  if(String(mov.estado||"ACTIVO").toUpperCase()==="CANCELADO")return {ok:false,error:"Ese movimiento ya está cancelado."};
  if(String(mov.tipo||"").toUpperCase()==="CUOTA")return {ok:false,error:"Los pagos de cuota deben corregirse desde la opción de pago."};
  apiTesoreriaActualizarFila_("MOVIMIENTOS",filas.indexOf(mov)+2,{estado:"CANCELADO",motivo_cancelacion:razon});
  apiTesoreriaBitacora_(ctx,"CANCELAR_MOVIMIENTO","MOVIMIENTO",id,mov,{estado:"CANCELADO",motivo:razon});
  return {ok:true,idMovimiento:id,mensaje:"Movimiento cancelado; el historial se conserva."};
}

function apiTesoreriaV3821Procesar_(accion,datos) {
  const token=datos.sessionToken||datos.credential||"", idCoro=datos.idCoro||"";
  if(accion==="tesoreriaObtener")return apiTesoreriaV3821Panel_(token,idCoro);
  if(accion==="tesoreriaEstadoCuenta")return apiTesoreriaV3821EstadoCuenta_(token,idCoro,datos.idMiembro||"");
  if(accion==="tesoreriaRegistrarPago")return apiTesoreriaV3821RegistrarPago_(token,idCoro,datos.pago||{});
  if(accion==="tesoreriaExentarSemana")return apiTesoreriaExentar_(token,idCoro,{idMiembro:datos.idMiembro||"",semana:datos.semana||"",motivo:datos.motivo||""});
  if(accion==="tesoreriaRegistrarMovimiento")return apiTesoreriaV3821RegistrarMovimiento_(token,idCoro,datos.movimiento||{});
  if(accion==="tesoreriaCancelarPago")return apiTesoreriaCorregirPago_(token,idCoro,{idPago:datos.idPago||"",motivo:datos.motivo||""});
  if(accion==="tesoreriaCancelarMovimiento")return apiTesoreriaV3821CancelarMovimiento_(token,idCoro,datos.idMovimiento||"",datos.motivo||"");
  if(accion==="tesoreriaGuardarConfig")return apiTesoreriaV3821GuardarConfig_(token,idCoro,datos.config||{});
  if(accion==="tesoreriaCargarDatosPrueba")return apiTesoreriaCargarDemo_(token,idCoro);
  return null;
}

function apiTesoreriaProcesarAccion_(accion,datos) {
  const compat=apiTesoreriaV3821Procesar_(accion,datos||{});
  if(compat!==null)return compat;

  const token=datos.sessionToken||datos.credential||"", idCoro=datos.idCoro||"";
  if(accion==="tesoreriaObtenerPanel")return apiTesoreriaPanel_(token,idCoro);
  if(accion==="tesoreriaEstadoCuenta")return apiTesoreriaEstadoCuenta_(token,idCoro,datos.idMiembro||"");
  if(accion==="tesoreriaRegistrarPago")return apiTesoreriaRegistrarPago_(token,idCoro,datos.pago||{});
  if(accion==="tesoreriaExentarCuota")return apiTesoreriaExentar_(token,idCoro,datos.exencion||{});
  if(accion==="tesoreriaCorregirPago")return apiTesoreriaCorregirPago_(token,idCoro,datos.correccion||{});
  if(accion==="tesoreriaRegistrarMovimiento")return apiTesoreriaRegistrarMovimiento_(token,idCoro,datos.movimiento||{});
  if(accion==="tesoreriaObtenerMovimientos")return apiTesoreriaMovimientos_(token,idCoro,datos.filtros||{});
  if(accion==="tesoreriaGuardarConfiguracion")return apiTesoreriaGuardarConfiguracion_(token,idCoro,datos.config||{});
  if(accion==="tesoreriaGenerarPdf")return apiTesoreriaGenerarPdf_(token,idCoro,datos.filtros||{});
  if(accion==="tesoreriaCargarDatosPrueba")return apiTesoreriaCargarDemo_(token,idCoro);
  return {ok:false,error:"Acción de Tesorería no reconocida."};
}

function apiTesoreriaEsAccion_(accion) { return /^tesoreria[A-Z]/.test(String(accion||"")); }

