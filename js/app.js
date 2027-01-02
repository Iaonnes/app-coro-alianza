// ======================================================
// APPCORUS V3.2
// OPTIMIZACIÓN DE CARGA
// ======================================================

// ======================================================
// CONFIGURACIÓN
// ======================================================

const URL_API =
"https://script.google.com/macros/s/AKfycbx7IkTSR91bHhRS0OL_48OUBM7GNkvBkgZY5casEGFqYUN2vM2W6ylUlYiR-LLxF112/exec";


// ======================================================
// RED SEGURA
// Ninguna llamada crítica debe dejar AppCorus esperando
// indefinidamente si la red, proxy o backend no responde.
// ======================================================
async function appCorusFetchConTimeout(url, opciones = {}, milisegundos = 12000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), milisegundos);

    try {
        return await fetch(url, {
            ...opciones,
            signal: controller.signal
        });
    } finally {
        clearTimeout(timer);
    }
}

function appCorusPromesaConTimeout(promesa, milisegundos = 4000, valorTimeout = null) {
    return Promise.race([
        Promise.resolve(promesa),
        new Promise(resolve => setTimeout(() => resolve(valorTimeout), milisegundos))
    ]);
}


const appCorusScriptsExternos = new Map();

function appCorusCargarScriptExterno(id, src, milisegundos = 8000) {
    if (appCorusScriptsExternos.has(id)) {
        return appCorusScriptsExternos.get(id);
    }

    const promesa = new Promise(resolve => {
        let script = document.getElementById(id);
        let terminado = false;

        const finalizar = valor => {
            if (terminado) return;
            terminado = true;
            resolve(Boolean(valor));
        };

        const timer = setTimeout(
            () => finalizar(false),
            milisegundos
        );

        const listo = () => {
            clearTimeout(timer);
            finalizar(true);
        };

        const fallo = () => {
            clearTimeout(timer);
            finalizar(false);
        };

        if (script) {
            if (script.dataset.appcorusLoaded === "1") {
                listo();
                return;
            }
            script.addEventListener("load", listo, { once: true });
            script.addEventListener("error", fallo, { once: true });
            return;
        }

        script = document.createElement("script");
        script.id = id;
        script.src = src;
        script.async = true;
        script.addEventListener("load", () => {
            script.dataset.appcorusLoaded = "1";
            listo();
        }, { once: true });
        script.addEventListener("error", fallo, { once: true });
        document.head.appendChild(script);
    });

    appCorusScriptsExternos.set(id, promesa);
    return promesa;
}

// ======================================================
// APPCORUS V3.8.0.2 - COMPATIBILIDAD iPHONE / iPAD
// ======================================================
const APPCORUS_IOS_RETORNO_LOGIN = "appcorus_ios_retorno_login";
const APPCORUS_IOS_RECORDAR_LOGIN = "appcorus_ios_recordar_login";
const APPCORUS_IOS_ERROR_LOGIN = "appcorus_ios_error_login";
const APPCORUS_IOS_CORO_LOGIN = "appcorus_ios_coro_login";

function appCorusEsIOS() {
    const ua = String(navigator.userAgent || "");
    return /iPad|iPhone|iPod/i.test(ua) ||
        (navigator.platform === "MacIntel" && Number(navigator.maxTouchPoints || 0) > 1);
}

function appCorusEsWebAppInstalada() {
    return Boolean(
        window.matchMedia?.("(display-mode: standalone)")?.matches ||
        window.navigator.standalone === true
    );
}

function appCorusV3802GuardarRetornoIOS() {
    try {
        const actual = new URL(window.location.href);
        actual.searchParams.delete("ios_google_code");
        actual.searchParams.delete("ios_google_error");
        sessionStorage.setItem(
            APPCORUS_IOS_RETORNO_LOGIN,
            actual.pathname + actual.search + actual.hash
        );
        const recordar = document.getElementById("appCorusV38RecordarGoogle")?.checked ?? true;
        const idCoro = document.getElementById("appCorusV38GoogleCoro")?.value || "";
        sessionStorage.setItem(APPCORUS_IOS_RECORDAR_LOGIN, recordar ? "1" : "0");
        if (idCoro) sessionStorage.setItem(APPCORUS_IOS_CORO_LOGIN, idCoro);
    } catch(error) {
        console.warn("No fue posible guardar el retorno de Google en iOS:", error);
    }
}

function appCorusV3802RestaurarUrlIOS() {
    const guardada = sessionStorage.getItem(APPCORUS_IOS_RETORNO_LOGIN) || "";
    sessionStorage.removeItem(APPCORUS_IOS_RETORNO_LOGIN);
    try {
        if (guardada) {
            const destino = new URL(guardada, window.location.origin);
            if (destino.origin === window.location.origin) {
                window.history.replaceState({}, "", destino.pathname + destino.search + destino.hash);
                return;
            }
        }
        const actual = new URL(window.location.href);
        actual.searchParams.delete("ios_google_code");
        actual.searchParams.delete("ios_google_error");
        window.history.replaceState({}, "", actual.toString());
    } catch(error) {}
}

async function appCorusV3802ProcesarRetornoGoogleIOS() {
    const parametros = new URL(window.location.href).searchParams;
    const codigo = String(parametros.get("ios_google_code") || "").trim();
    if (!codigo) return false;

    const recordar = sessionStorage.getItem(APPCORUS_IOS_RECORDAR_LOGIN) !== "0";
    const idCoro = sessionStorage.getItem(APPCORUS_IOS_CORO_LOGIN) || "";
    sessionStorage.removeItem(APPCORUS_IOS_RECORDAR_LOGIN);
    sessionStorage.removeItem(APPCORUS_IOS_CORO_LOGIN);

    try {
        const respuesta = await appCorusFetchConTimeout(URL_API, {
            method: "POST",
            cache: "no-store",
            body: JSON.stringify({
                accion: "canjearLoginGoogleIOS",
                codigo,
                recordar,
                idCoro
            })
        }, 12000);
        const data = await respuesta.json();
        if (!data.ok) throw new Error(data.error || "No fue posible completar el acceso con Google.");

        appCorusV38GuardarSesion(data, recordar);
        appCorusV38SincronizarGlobals();
        appCorusV3802RestaurarUrlIOS();
        return true;
    } catch(error) {
        sessionStorage.setItem(
            APPCORUS_IOS_ERROR_LOGIN,
            error.message || "No fue posible iniciar sesión con Google en este iPhone."
        );
        appCorusV3802RestaurarUrlIOS();
        return false;
    }
}

function appCorusV3802MostrarGuiaIOS() {
    document.getElementById("appCorusV3802GuiaIOS")?.remove();
    const modal = document.createElement("div");
    modal.id = "appCorusV3802GuiaIOS";
    modal.className = "appcorus-ios-modal";
    modal.innerHTML = `
      <div class="appcorus-ios-card" role="dialog" aria-modal="true" aria-labelledby="appCorusIosTitulo">
        <button type="button" class="appcorus-ios-cerrar" aria-label="Cerrar">×</button>
        <div class="appcorus-ios-icono">📱</div>
        <h2 id="appCorusIosTitulo">Instalar AppCorus en iPhone</h2>
        <ol>
          <li>Abre AppCorus en <strong>Safari</strong>.</li>
          <li>Toca <strong>Compartir</strong> (el cuadro con flecha hacia arriba).</li>
          <li>Elige <strong>Agregar a Inicio</strong>.</li>
          <li>Deja activado <strong>Abrir como app web</strong> si aparece.</li>
          <li>Toca <strong>Agregar</strong> y después abre AppCorus desde el ícono de tu pantalla.</li>
        </ol>
        <div class="appcorus-ios-nota">Para recibir notificaciones en iPhone, activa las notificaciones desde AppCorus después de instalarla en Inicio.</div>
        <button type="button" class="appcorus-v38-primary appcorus-ios-entendido">Entendido</button>
      </div>`;
    document.body.appendChild(modal);
    const cerrar = () => modal.remove();
    modal.querySelector(".appcorus-ios-cerrar")?.addEventListener("click", cerrar);
    modal.querySelector(".appcorus-ios-entendido")?.addEventListener("click", cerrar);
    modal.addEventListener("click", e => { if (e.target === modal) cerrar(); });
}

function appCorusV3802PrepararUIIOSLogin() {
    if (!appCorusEsIOS()) return;

    const tarjeta = document.querySelector(".appcorus-v38-login-card");
    if (tarjeta && !appCorusEsWebAppInstalada() && !tarjeta.querySelector(".appcorus-ios-install-top")) {
        const aviso = document.createElement("div");
        aviso.className = "appcorus-ios-install-top";
        aviso.innerHTML = `<span>📱 Puedes instalar AppCorus en este iPhone.</span><button type="button">Ver pasos</button>`;
        tarjeta.querySelector(".appcorus-v38-login-brand")?.insertAdjacentElement("afterend", aviso);
        aviso.querySelector("button")?.addEventListener("click", appCorusV3802MostrarGuiaIOS);
    }

    const panel = document.getElementById("appCorusV38TabGoogle");
    if (!panel || panel.querySelector(".appcorus-ios-login-info")) return;
    const info = document.createElement("div");
    info.className = "appcorus-ios-login-info";
    info.innerHTML = `
      <strong>🍎 Acceso desde iPhone/iPad</strong>
      <span>Al tocar “Continuar con Google” saldrás un momento a la pantalla segura de Google y volverás automáticamente a AppCorus.</span>
      ${!appCorusEsWebAppInstalada() ? `<button type="button" id="appCorusV3802InstalarIOS">Cómo instalar AppCorus</button>` : ""}
    `;
    panel.insertBefore(info, document.getElementById("appCorusV38GoogleButton"));
    document.getElementById("appCorusV3802InstalarIOS")?.addEventListener("click", appCorusV3802MostrarGuiaIOS);
}

function appCorusV3802MostrarErrorPendienteIOS() {
    const texto = sessionStorage.getItem(APPCORUS_IOS_ERROR_LOGIN);
    if (!texto) return;
    sessionStorage.removeItem(APPCORUS_IOS_ERROR_LOGIN);

    document.querySelectorAll("[data-v38-tab]").forEach(b =>
        b.classList.toggle("activo", b.dataset.v38Tab === "google")
    );
    const miembro = document.getElementById("appCorusV38TabMiembro");
    const googlePanel = document.getElementById("appCorusV38TabGoogle");
    if (miembro) miembro.hidden = true;
    if (googlePanel) googlePanel.hidden = false;
    setTimeout(appCorusV38RenderGoogleLogin, 0);

    const e = document.getElementById("appCorusAccesoError");
    if (e) {
        e.textContent = texto;
        e.hidden = false;
    }
}


// ======================================================
// MULTI-CORO
// ======================================================

const CORO_PREDETERMINADO =
    "COR000001";



// ======================================================
// APPCORUS V3.8.0.0 - SESIÓN ÚNICA
// ======================================================
const APPCORUS_V38_SESION_LOCAL = "appcorus_v38_sesion_local";
const APPCORUS_V38_SESION_TEMP = "appcorus_v38_sesion_temp";
let appCorusUsuarioActual = null;
let appCorus3949Contexto = null;

function appCorusV38LeerSesion() {
    const leer = storage => {
        try {
            const raw = storage.getItem(storage === localStorage ? APPCORUS_V38_SESION_LOCAL : APPCORUS_V38_SESION_TEMP);
            if (!raw) return null;
            const s = JSON.parse(raw);
            if (!s?.sessionToken || !s?.usuario || !s?.expiraEn || Number(s.expiraEn) <= Date.now()) return null;
            return s;
        } catch(error) { return null; }
    };
    return leer(localStorage) || leer(sessionStorage);
}

function appCorusV38GuardarSesion(resultado, recordar = false) {
    const sesion = {
        sessionToken: resultado.sessionToken,
        expiraEn: Number(resultado.expiraEn || 0),
        usuario: resultado.usuario || {},
        idCoroActual: String(resultado.idCoroActual || resultado.usuario?.idCoro || obtenerIdCoroActual?.() || CORO_PREDETERMINADO).trim().toUpperCase(),
        recordar: !!recordar
    };
    localStorage.removeItem(APPCORUS_V38_SESION_LOCAL);
    sessionStorage.removeItem(APPCORUS_V38_SESION_TEMP);
    (recordar ? localStorage : sessionStorage).setItem(recordar ? APPCORUS_V38_SESION_LOCAL : APPCORUS_V38_SESION_TEMP, JSON.stringify(sesion));
    appCorusUsuarioActual = sesion.usuario;
    return sesion;
}

function appCorusV38GuardarSesionActualizada(sesion) {
    if (!sesion) return;
    const key = sesion.recordar ? APPCORUS_V38_SESION_LOCAL : APPCORUS_V38_SESION_TEMP;
    const storage = sesion.recordar ? localStorage : sessionStorage;
    storage.setItem(key, JSON.stringify(sesion));
}

// ======================================================
// V3.8.2.6 - UN SOLO CORO ACTIVO PARA TODA APPCORUS
// ======================================================
async function appCorusV38CambiarCoroActivo(idCoroNuevo, opciones = {}) {
    const sesion = appCorusV38LeerSesion();
    if (!sesion) throw new Error("Tu sesión no está disponible.");

    const esSuper = typeof appCorusV3801EsSuper === "function"
        ? appCorusV3801EsSuper(sesion.usuario)
        : String(sesion.usuario?.perfil || "").trim().toUpperCase() === "SUPERADMIN";

    if (!esSuper) {
        throw new Error("Solo el Superadministrador puede cambiar el coro activo.");
    }

    const idCoro = String(idCoroNuevo || "").trim().toUpperCase();
    if (!/^COR\d{6}$/.test(idCoro)) {
        throw new Error("Selecciona un coro válido.");
    }

    let coros = appCorusLeerCorosDisponiblesGuardados();
    let coro = coros.find(item => item.idCoro === idCoro) || null;
    if (!coro) {
        coros = await obtenerCorosDisponibles();
        coro = coros.find(item => item.idCoro === idCoro) || null;
    }
    if (!coro) {
        throw new Error("El coro seleccionado no está disponible.");
    }

    appCorus3949Contexto = null;
    window.PlanCoro?.limpiar();
    sesion.idCoroActual = idCoro;
    sesion.usuario = {
        ...(sesion.usuario || {}),
        idCoro,
        nombreCoro: coro.nombreCoro
    };
    appCorusV38GuardarSesionActualizada(sesion);
    appCorusV38SincronizarGlobals();

    const url = new URL(window.location.href);
    url.searchParams.set("coro", idCoro);
    window.history.replaceState({}, "", url.toString());

    invalidarDatosApp();
    if (typeof invalidarDatosAdminEsquemas === "function") invalidarDatosAdminEsquemas();

    // Evita que Administración/Tesorería conserven visualmente el coro anterior.
    actualizarIdentidadCoro({ meta: { nombreCoro: coro.nombreCoro } });

    if (opciones.recargar !== false) {
        appCorusInicializada = false;
        appCorusInicializando = false;
        await inicializarAppCorus();
    }

    return { idCoro, nombreCoro: coro.nombreCoro };
}

window.appCorusV38CambiarCoroActivo = appCorusV38CambiarCoroActivo;

function appCorusV38CerrarSesion() {
    window.PlanCoro?.limpiar();
    appCorus3949Contexto = null;
    localStorage.removeItem(APPCORUS_V38_SESION_LOCAL);
    sessionStorage.removeItem(APPCORUS_V38_SESION_TEMP);
    sessionStorage.removeItem("appcorus_acceso_coro_sesion");
    appCorusUsuarioActual = null;
    adminUsuario = null;
    adminCredential = null;
    invalidarDatosApp();
    invalidarDatosAdminEsquemas?.();
    const url = new URL(window.location.href);
    url.searchParams.delete("coro");
    window.location.href = url.toString();
}

function appCorusV38EsAdmin(usuario = appCorusUsuarioActual) {
    const perfil = String(usuario?.perfil || "").trim().toUpperCase();
    if (["COORDINADOR","COORDINADOR_GENERAL","SUPERADMIN"].includes(perfil)) return true;
    const rol = String(usuario?.rol || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return ["coordinador","administrador de coro","coordinador de coro","administrador general","coordinador general","superadministrador","super administrador","superadmin"].includes(rol);
}

function appCorusV38SincronizarGlobals() {
    const sesion = appCorusV38LeerSesion();
    appCorusUsuarioActual = sesion?.usuario || null;
    if (sesion && appCorusV38EsAdmin(sesion.usuario)) {
        adminUsuario = sesion.usuario;
        adminCredential = sesion.sessionToken;
    } else {
        adminUsuario = null;
        adminCredential = null;
    }
    return sesion;
}

const APPCORUS_ACCESO_CORO_STORAGE =
    "appcorus_acceso_coro_sesion";


function obtenerAccesoCoroGuardado() {
    const sesion = appCorusV38LeerSesion();
    if (!sesion) return null;
    const idCoro = String(sesion.idCoroActual || sesion.usuario?.idCoro || CORO_PREDETERMINADO).trim().toUpperCase();
    return { idCoro, clave:"", sessionToken:sesion.sessionToken, usuario:sesion.usuario, tipo:"SESION_V38" };
}


function guardarAccesoCoro(
    idCoro,
    clave
) {

    const acceso = {

        idCoro:
            String(
                idCoro ||
                ""
            )
            .trim()
            .toUpperCase(),

        clave:
            String(
                clave ||
                ""
            )
            .trim()

    };


    sessionStorage.setItem(
        APPCORUS_ACCESO_CORO_STORAGE,
        JSON.stringify(
            acceso
        )
    );

}


function limpiarAccesoCoro() {
    window.PlanCoro?.limpiar();
    localStorage.removeItem(APPCORUS_V38_SESION_LOCAL);
    sessionStorage.removeItem(APPCORUS_V38_SESION_TEMP);
    sessionStorage.removeItem(APPCORUS_ACCESO_CORO_STORAGE);
    appCorusUsuarioActual = null;
    adminUsuario = null;
    adminCredential = null;
    invalidarDatosApp();
}


function obtenerIdCoroActual() {

    const acceso =
        obtenerAccesoCoroGuardado();


    const parametros =
        new URLSearchParams(
            window.location.search
        );


    const idCoro =
        String(
            (
                acceso &&
                acceso.idCoro
            ) ||
            parametros.get("coro") ||
            CORO_PREDETERMINADO
        )
        .trim()
        .toUpperCase();


    /*
       Evita enviar valores arbitrarios a la API.
       El formato actual de AppCorus es COR + 6 dígitos.
    */
    if (
        !/^COR\d{6}$/.test(
            idCoro
        )
    ) {

        return CORO_PREDETERMINADO;

    }


    return idCoro;

}


function obtenerUrlListaCoros() {

    const url =
        new URL(
            URL_API
        );


    url.searchParams.set(
        "accion",
        "listarCoros"
    );


    url.searchParams.set(
        "_",
        String(
            Date.now()
        )
    );


    return url.toString();

}


const APPCORUS_COROS_CACHE_STORAGE = "appcorus_coros_disponibles_v3821";
const APPCORUS_COROS_TIMEOUT_MS = 10000;

function appCorusNormalizarCoros(lista) {
    if (!Array.isArray(lista)) return [];
    return lista
        .map(coro => ({
            idCoro: String(coro?.idCoro || "").trim().toUpperCase(),
            nombreCoro: String(coro?.nombreCoro || "").trim()
        }))
        .filter(coro => /^COR\d{6}$/.test(coro.idCoro) && coro.nombreCoro);
}

function appCorusGuardarCorosDisponibles(coros) {
    try {
        const normalizados = appCorusNormalizarCoros(coros);
        if (!normalizados.length) return;
        localStorage.setItem(
            APPCORUS_COROS_CACHE_STORAGE,
            JSON.stringify({ fecha: Date.now(), coros: normalizados })
        );
    } catch(error) {
        console.warn("AppCorus: no fue posible guardar el catálogo de coros.", error);
    }
}

function appCorusLeerCorosDisponiblesGuardados() {
    try {
        const raw = localStorage.getItem(APPCORUS_COROS_CACHE_STORAGE);
        if (!raw) return [];
        return appCorusNormalizarCoros(JSON.parse(raw)?.coros);
    } catch(error) {
        return [];
    }
}

async function obtenerCorosDisponibles() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), APPCORUS_COROS_TIMEOUT_MS);

    try {
        const respuesta = await fetch(
            obtenerUrlListaCoros(),
            { cache: "no-store", signal: controller.signal }
        );

        if (!respuesta.ok) {
            throw new Error("No fue posible cargar los coros (HTTP " + respuesta.status + ").");
        }

        const resultado = await respuesta.json();
        if (!resultado?.ok) {
            throw new Error(resultado?.error || "No fue posible cargar los coros.");
        }

        const coros = appCorusNormalizarCoros(resultado.coros);
        if (!coros.length) {
            throw new Error("El servidor no devolvió coros disponibles.");
        }

        appCorusGuardarCorosDisponibles(coros);
        window.APPCORUS_COROS_MODO_RESPALDO = false;
        return coros;
    } catch(error) {
        const guardados = appCorusLeerCorosDisponiblesGuardados();
        if (guardados.length) {
            console.warn("AppCorus: se usa el último catálogo de coros guardado.", error);
            window.APPCORUS_COROS_MODO_RESPALDO = true;
            return guardados;
        }

        console.error("AppCorus: no fue posible consultar el catálogo de coros.", error);
        window.APPCORUS_COROS_MODO_RESPALDO = true;

        // Respaldo mínimo conocido. Evita que la pantalla quede congelada.
        return [{ idCoro: CORO_PREDETERMINADO, nombreCoro: "Nueva Alianza con Cristo" }];
    } finally {
        clearTimeout(timeout);
    }
}



function esAdministradorGeneral(
    usuario
) {

    const perfil = String(usuario && usuario.perfil || "").trim().toUpperCase();
    if (perfil === "COORDINADOR_GENERAL" || perfil === "SUPERADMIN") return true;

    const rol = String(
        usuario &&
        usuario.rol ||
        ""
    )
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(
        /[\u0300-\u036f]/g,
        ""
    );

    return rol === "administrador general" || rol === "coordinador general" ||
           rol === "superadministrador" || rol === "super administrador" || rol === "superadmin";

}


function sincronizarCoroAdministrador(
    usuario
) {

    if (
        esAdministradorGeneral(
            usuario
        )
    ) {

        /*
           El Administrador General administra únicamente GLOBAL.
           No cambiamos el coro público que esté abierto.
        */
        invalidarDatosApp();

        return;

    }


    const idCoro =
        String(
            usuario &&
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

        return;

    }


    const urlActual =
        new URL(
            window.location.href
        );


    const coroEnUrl =
        String(
            urlActual.searchParams.get(
                "coro"
            ) ||
            ""
        )
        .trim()
        .toUpperCase();


    if (
        coroEnUrl !==
        idCoro
    ) {

        urlActual.searchParams.set(
            "coro",
            idCoro
        );


        window.history.replaceState(
            {},
            "",
            urlActual.toString()
        );

    }


    /*
       Los datos públicos pudieron haberse cargado antes
       con otro coro. Se invalida el caché para que
       Administración consulte el coro autorizado.
    */
    invalidarDatosApp();

}


const GOOGLE_CLIENT_ID =
"765205397306-q1qna5aj3j5ifk62j28us4lqrgjk7ig8.apps.googleusercontent.com";

// ======================================================
// VERSIÓN DE APPCORUS
// ======================================================

const APPCORUS_VERSION = Object.freeze({
    major: 3,
    minor: 9,
    patch: 6,
    build: 1
});

function obtenerVersionAppCorus() {

    // La revisión cargada por boot.js es la fuente técnica principal.
    // Así la interfaz y el detector de actualizaciones no pueden quedar
    // desfasados aunque una constante histórica de app.js se olvide.
    const revisionBoot =
        String(window.APPCORUS_REVISION || "").trim();

    if (revisionBoot) {
        return revisionBoot.toUpperCase().startsWith("V")
            ? revisionBoot.toUpperCase()
            : "V" + revisionBoot;
    }

    return (
        "V" +
        APPCORUS_VERSION.major +
        "." +
        APPCORUS_VERSION.minor +
        "." +
        APPCORUS_VERSION.patch +
        "." +
        APPCORUS_VERSION.build
    );
}

function mostrarVersionAppCorus() {

    const elemento =
        document.getElementById(
            "appVersion"
        );

    if (!elemento) {
        return;
    }

    elemento.innerHTML = `
        <strong>AppCorus</strong>
        <span>${obtenerVersionAppCorus()}</span>
    `;

}

// ======================================================
// IDENTIDAD VISUAL DEL CORO
// ======================================================

function actualizarIdentidadCoro(
    data
) {

    const meta =
        data &&
        data.meta
            ? data.meta
            : {};


    const nombreCoro =
        String(
            meta.nombreCoro ||
            ""
        )
        .trim();


    if (!nombreCoro) {

        return;

    }


    const tituloVisible =
        /^coro\s/i.test(
            nombreCoro
        )
            ? nombreCoro
            : "Coro " + nombreCoro;


    const tituloHeader =
        document.querySelector(
            ".header-identidad h1"
        );


    if (tituloHeader) {

        tituloHeader.textContent =
            tituloVisible;

    }


    document.title =
        `${tituloVisible} · AppCorus`;


    asegurarBotonCambiarCoro();

}


// ======================================================
// IDENTIDAD VISUAL DE ADMINISTRACIÓN
// ======================================================

function appCorusV38NombreCoroActivo(usuario = null) {
    const sesion = typeof appCorusV38LeerSesion === "function" ? appCorusV38LeerSesion() : null;
    const idCoro = String(sesion?.idCoroActual || usuario?.idCoro || "").trim().toUpperCase();

    const nombreCache = String(appDataCache?.meta?.nombreCoro || "").trim();
    if (nombreCache) return nombreCache;

    try {
        const coros = appCorusLeerCorosDisponiblesGuardados();
        const coro = coros.find(item => String(item.idCoro || "").trim().toUpperCase() === idCoro);
        if (coro?.nombreCoro) return String(coro.nombreCoro).trim();
    } catch(error) {}

    return String(usuario?.nombreCoro || "").trim();
}

function actualizarIdentidadAdministrador(usuario) {
    if (!usuario) return;

    // V3.8.2.6: Administración ya no fuerza Reina de los Mártires para perfiles globales.
    // Siempre muestra el mismo coro activo que Inicio, Tesorería y el selector de sesión.
    const nombreCoro = appCorusV38NombreCoroActivo(usuario);
    if (!nombreCoro) return;

    const tituloVisible = /^coro\s/i.test(nombreCoro)
        ? nombreCoro
        : "Coro " + nombreCoro;

    const tituloHeader = document.querySelector(".header-identidad h1");
    if (tituloHeader) tituloHeader.textContent = tituloVisible;

    document.title = `${tituloVisible} · AppCorus`;
    asegurarBotonCambiarCoro();
}


let googleLoginInicializado = false;
let googleIdentityInicializada = false;
let googleLoginContexto = "admin";

let nuevoCoroCredential = "";
let nuevoCoroGooglePerfil = null;


// ======================================================
// CACHÉ DE DATOS DE LA APP
// ======================================================
//
// Antes:
// Inicio     → fetch
// Esquemas   → fetch
// Cantos     → fetch
// Calendario → fetch
//
// Ahora:
//              1 fetch
//                 ↓
//             appDataCache
//           ↙   ↓   ↓   ↘
//     Inicio Esquemas Cantos Calendario
//
// ======================================================

let appDataCache = null;

let appDataPromise = null;

let appDataGeneracion = 0;


// ======================================================
// OBTENER DATOS
// ======================================================

async function obtenerDatosApp(forzar = false) {
    if (!forzar && appDataCache) return appDataCache;
    if (!forzar && appDataPromise) return appDataPromise;
    const sesion = appCorusV38LeerSesion();
    if (!sesion) {
        const error = new Error("Inicia sesión para continuar.");
        error.codigo = "ACCESO_CORO";
        throw error;
    }
    const generacion = ++appDataGeneracion;
    const idCoro = String(sesion.idCoroActual || sesion.usuario?.idCoro || CORO_PREDETERMINADO).trim().toUpperCase();
    const consulta = appCorusFetchConTimeout(URL_API, {
        method:"POST", cache:"no-store",
        body:JSON.stringify({ accion:"obtenerDatosCoro", sessionToken:sesion.sessionToken, idCoro })
    }, 15000).then(async respuesta => {
        if (!respuesta.ok) throw new Error("Error HTTP " + respuesta.status);
        const data = await respuesta.json();
        if (data.meta?.ok === false) {
            const error = new Error(data.meta.error || "La API devolvió un error.");
            error.codigo = data.meta.codigo || "";
            throw error;
        }
        if (data.sesion?.idCoroActual && data.sesion.idCoroActual !== sesion.idCoroActual) {
            sesion.idCoroActual = data.sesion.idCoroActual;
            appCorusV38GuardarSesionActualizada(sesion);
        }
        return data;
    });
    appDataPromise = consulta;
    try {
        const data = await consulta;
        if (generacion === appDataGeneracion) {
            appDataCache = data;
            window.PlanCoro?.conectar(data);
        }
        return data;
    } finally {
        if (appDataPromise === consulta) appDataPromise = null;
    }
}


// ======================================================
// INVALIDAR CACHÉ
// ======================================================

function invalidarDatosApp() {

    appDataCache =
        null;


    appDataGeneracion++;

}


// ======================================================
// RECARGAR DATOS DESDE GOOGLE
// ======================================================

async function refrescarDatosApp() {

    invalidarDatosApp();


    const data =
        await obtenerDatosApp(
            true
        );


    actualizarIdentidadCoro(
        data
    );


    return data;

}


// ======================================================
// SESIÓN ADMINISTRATIVA
// ======================================================

let adminCredential =
    null;


let adminUsuario =
    null;

// Restaurar la sesión única antes de usar Administración.
appCorusV38SincronizarGlobals();


// ======================================================
// ABRIR ADMINISTRACIÓN
// ======================================================

function abrirAccesoAdministracion() {
    appCorus3949Contexto = null;
    mostrarSeccion("administracion");
    appCorusV38SincronizarGlobals();
    const seccion = document.getElementById("administracion");
    if (adminUsuario && adminCredential) {
        mostrarPanelAdministracion(adminUsuario);
        return;
    }
    if (seccion) {
        seccion.innerHTML = `
            <div class="admin-panel appcorus-v38-sin-permiso">
                <div class="admin-usuario"><span class="admin-avatar">👤</span><div>
                    <h2>${escaparHtml(appCorusUsuarioActual?.nombre || "Integrante")}</h2>
                    <p>${escaparHtml(appCorusUsuarioActual?.rol || "Integrante")}</p>
                    <small>Tu sesión está activa, pero este rol no tiene permisos de administración.</small>
                </div></div>
                <button class="admin-btn-cancelar" type="button" onclick="mostrarSeccion('inicio')">← Volver a Inicio</button>
            </div>`;
    }
}


// ======================================================
// GOOGLE IDENTITY COMPARTIDA
// Administración + alta inicial de coordinador
// ======================================================

function asegurarGoogleIdentityInicializada() {

    if (
        window.location.protocol ===
        "file:"
    ) {

        return false;

    }


    if (
        googleIdentityInicializada
    ) {

        return true;

    }


    if (
        typeof google === "undefined" ||
        !google.accounts ||
        !google.accounts.id
    ) {

        return false;

    }


    const configuracionGoogle = {

        client_id:
            GOOGLE_CLIENT_ID

    };


    if (appCorusEsIOS()) {

        configuracionGoogle.ux_mode =
            "redirect";

        // Google exige redirect en iOS por ITP. Apps Script recibe
        // temporalmente la credencial y devuelve un código de un solo uso.
        configuracionGoogle.login_uri =
            URL_API;

    } else {

        configuracionGoogle.callback =
            manejarRespuestaGoogleCompartida;

    }


    google.accounts.id.initialize(
        configuracionGoogle
    );


    googleIdentityInicializada =
        true;


    return true;

}


function manejarRespuestaGoogleCompartida(respuestaGoogle) {
    const contexto = googleLoginContexto;
    googleLoginContexto = "admin";
    if (contexto === "crearCoro") {
        manejarIdentidadGoogleNuevoCoro(respuestaGoogle);
        return;
    }
    if (contexto === "sesionV38") {
        appCorusV38ManejarLoginGoogle(respuestaGoogle);
        return;
    }
    manejarLoginGoogle(respuestaGoogle);
}


async function manejarIdentidadGoogleNuevoCoro(
    respuestaGoogle
) {

    const estado =
        document.getElementById(
            "appCorusNuevoCoroGoogleEstado"
        );


    nuevoCoroCredential =
        "";

    nuevoCoroGooglePerfil =
        null;


    if (
        !respuestaGoogle ||
        !respuestaGoogle.credential
    ) {

        if (estado) {

            estado.textContent =
                "No fue posible obtener tu cuenta de Google.";

            estado.style.color =
                "#c62828";

        }


        return;

    }


    if (estado) {

        estado.textContent =
            "Validando cuenta de Google...";

        estado.style.color =
            "#756969";

    }


    try {

        const respuesta =
            await fetch(
                URL_API,
                {
                    method:
                        "POST",

                    body:
                        JSON.stringify({

                            accion:
                                "validarCreadorCoro",

                            credential:
                                respuestaGoogle.credential

                        })
                }
            );


        const resultado =
            await respuesta.json();


        if (
            !resultado.ok
        ) {

            throw new Error(
                resultado.error ||
                "No fue posible validar la cuenta de Google."
            );

        }


        nuevoCoroCredential =
            respuestaGoogle.credential;


        nuevoCoroGooglePerfil = {

            email:
                resultado.email ||
                "",

            nombre:
                resultado.nombre ||
                ""

        };


        if (estado) {

            estado.textContent =
                "✓ Coordinador: " +
                (
                    resultado.nombre ||
                    resultado.email ||
                    "Cuenta Google validada"
                );

            estado.style.color =
                "#2e7d32";

        }


    } catch(error) {

        nuevoCoroCredential =
            "";

        nuevoCoroGooglePerfil =
            null;


        if (estado) {

            estado.textContent =
                error.message ||
                "No fue posible validar la cuenta de Google.";

            estado.style.color =
                "#c62828";

        }

    }

}


function inicializarGoogleNuevoCoro() {

    const contenedor =
        document.getElementById(
            "appCorusNuevoCoroGoogleButton"
        );


    const estado =
        document.getElementById(
            "appCorusNuevoCoroGoogleEstado"
        );


    if (
        !contenedor
    ) {

        return;

    }


    if (
        !asegurarGoogleIdentityInicializada()
    ) {

        if (estado) {

            estado.textContent =
                "Cargando acceso con Google...";

        }


        setTimeout(
            () => {

                const formulario =
                    document.getElementById(
                        "appCorusCrearCoroFormulario"
                    );


                if (
                    formulario &&
                    formulario.style.display !==
                        "none"
                ) {

                    inicializarGoogleNuevoCoro();

                }

            },
            500
        );


        return;

    }


    if (
        contenedor.dataset.renderizado ===
        "1"
    ) {

        return;

    }


    google.accounts.id.renderButton(

        contenedor,

        {

            theme:
                "outline",

            size:
                "large",

            shape:
                "pill",

            text:
                "continue_with",

            width:
                280,

            click_listener:
                () => {

                    googleLoginContexto =
                        "crearCoro";

                }

        }

    );


    contenedor.dataset.renderizado =
        "1";

}


// ======================================================
// GOOGLE LOGIN
// ======================================================

function inicializarGoogleLogin() {

    if (
        window.location.protocol ===
        "file:"
    ) {

        const contenedor =
            document.getElementById(
                "googleLoginButton"
            );


        const mensaje =
            document.getElementById(
                "adminMensaje"
            );


        if (contenedor) {

            contenedor.innerHTML =
                "";

        }


        if (mensaje) {

            mensaje.innerHTML = `

                <div class="admin-validando">

                    🔐 El acceso administrativo está
                    disponible en la versión publicada
                    de AppCorus.

                </div>

            `;

        }


        return;

    }


    if (
        googleLoginInicializado
    ) {

        return;

    }


    if (
        !asegurarGoogleIdentityInicializada()
    ) {

        console.log(
            "Google Identity todavía no está disponible."
        );


        setTimeout(
            inicializarGoogleLogin,
            500
        );


        return;

    }


    const contenedor =
        document.getElementById(
            "googleLoginButton"
        );


    if (
        !contenedor
    ) {

        return;

    }


    google.accounts.id.renderButton(

        contenedor,

        {

            theme:
                "outline",

            size:
                "large",

            shape:
                "pill",

            text:
                "continue_with",

            width:
                280,

            click_listener:
                () => {

                    googleLoginContexto =
                        "admin";

                }

        }

    );


    googleLoginInicializado =
        true;

}


// ======================================================
// PROCESAR LOGIN GOOGLE
// ======================================================

async function manejarLoginGoogle(respuestaGoogle) {
    return appCorusV38ManejarLoginGoogle(respuestaGoogle);
}


// ======================================================
// PANEL ADMINISTRACIÓN
// ======================================================

function mostrarPanelAdministracion(
    usuario
) {

    actualizarIdentidadAdministrador(
        usuario
    );


    const seccion =
        document.getElementById(
            "administracion"
        );


    if (
        !seccion
    ) {

        return;

    }


    seccion.innerHTML = `

        <div class="admin-panel">


            <div class="admin-usuario">

                <span class="admin-avatar">
                    👤
                </span>


                <div>

                    <h2>
                        Hola, ${escaparHtml(usuario.nombre)}
                    </h2>

                    <p>
                        ${escaparHtml(usuario.rol)}
                    </p>

                    <small>
                        ${escaparHtml(usuario.nombreCoro)}
                    </small>

                </div>

            </div>


            <div class="admin-opciones">


                <button
                    id="btnAdminMiembrosV38"
                    class="admin-card"
                    type="button">
                    <span class="admin-card-icono">👥</span>
                    <div><strong>Miembros y acceso</strong><small>Padrón del coro y clave de consulta</small></div>
                    <span>›</span>
                </button>





            </div>

        </div>

    `;

}

// ======================================================
// ADMINISTRACIÓN - EVENTOS
// ======================================================

async function abrirAdminEventos(
    datosPrecargados = null
) {

    actualizarIdentidadAdministrador(
        adminUsuario
    );


    if (
        !adminUsuario ||
        !adminCredential
    ) {

        abrirAccesoAdministracion();


        return;

    }


    const seccion =
        document.getElementById(
            "administracion"
        );


    if (
        !seccion
    ) {

        return;

    }


    seccion.innerHTML = `

        <div class="admin-eventos">


            <div class="admin-eventos-cabecera">

                <div>

                    <button
                        id="btnVolverAdmin"
                        class="admin-volver"
                        type="button">

                        ${appCorus3949EtiquetaLista("ensayos")}

                    </button>


                    <h2>
                        📅 Actividades
                    </h2>


                    <p>

                        ${
                            esAdministradorGeneral(
                                adminUsuario
                            )
                                ? "Administra los eventos globales de AppCorus."
                                : `Administra las actividades de ${
                                    escaparHtml(
                                        adminUsuario.nombreCoro ||
                                        "tu coro"
                                    )
                                }.`
                        }

                    </p>

                </div>


                <div class="admin-acciones-cabecera">

                    <button
                        id="btnNuevaActividad"
                        class="admin-nuevo-evento"
                        type="button">

                        + Nueva actividad

                    </button>

                    <button
                        id="btnNuevoEvento"
                        class="admin-nuevo-evento admin-nuevo-evento-secundario"
                        type="button">

                        Evento independiente

                    </button>

                </div>

            </div>


            <div
                id="adminListaEventos"
                class="admin-lista-eventos">

                <div class="admin-validando">

                    Cargando eventos...

                </div>

            </div>


        </div>

    `;


    document
        .getElementById(
            "btnVolverAdmin"
        )
        ?.addEventListener(

            "click",

            () => {

                appCorus3949VolverLista("ensayos");

            }

        );


    document
        .getElementById(
            "btnNuevaActividad"
        )
        ?.addEventListener(

            "click",

            () =>
                abrirFormularioNuevaActividad()

        );


    document
        .getElementById(
            "btnNuevoEvento"
        )
        ?.addEventListener(

            "click",

            () =>
                abrirFormularioNuevoEvento()

        );


    try {

        // ======================================
        // AQUÍ YA NO HACEMOS FETCH NUEVO
        // SI LOS DATOS ESTÁN EN CACHÉ
        // ======================================

        const datosRecibidos =
            datosPrecargados ||
            null;


        const esGeneral =
            esAdministradorGeneral(
                adminUsuario
            );

        const esSuper =
            typeof appCorusV3801EsSuper === "function" &&
            appCorusV3801EsSuper(adminUsuario);


        const cacheCorrespondeAlAdmin =
            esGeneral
                ? Boolean(
                    datosRecibidos &&
                    datosRecibidos.meta
                )
                : (
                    datosRecibidos &&
                    datosRecibidos.meta &&
                    String(
                        datosRecibidos.meta.idCoro ||
                        ""
                    )
                    .trim()
                    .toUpperCase() ===
                    String(
                        adminUsuario.idCoro ||
                        ""
                    )
                    .trim()
                    .toUpperCase()
                );


        if (
            datosRecibidos &&
            !cacheCorrespondeAlAdmin
        ) {

            sincronizarCoroAdministrador(
                adminUsuario
            );

        }


        const data =
            cacheCorrespondeAlAdmin
                ? datosRecibidos
                : await obtenerDatosApp(
                    true
                );


        const eventosTodos =
            Array.isArray(
                data.eventos
            )

                ? [...data.eventos]

                : [];


        const eventos =
            eventosTodos.filter(
                evento => {

                    const alcance =
                        String(
                            evento.alcance ||
                            ""
                        )
                        .trim()
                        .toUpperCase();


                    const idCoroEvento =
                        String(
                            evento.idCoro ||
                            ""
                        )
                        .trim()
                        .toUpperCase();


                    if (esSuper) {
                        return true;
                    }

                    if (esGeneral) {

                        return (
                            alcance ===
                            "GLOBAL"
                        );

                    }


                    return (
                        alcance ===
                            "CORO"
                        &&
                        idCoroEvento ===
                            String(
                                adminUsuario.idCoro ||
                                ""
                            )
                            .trim()
                            .toUpperCase()
                    );

                }
            );


        eventos.sort(

            (a, b) =>

                obtenerFechaHoraAdmin(a) -

                obtenerFechaHoraAdmin(b)

        );


        renderizarAdminEventos(
            eventos
        );


    } catch(error) {

        console.error(
            "Error cargando eventos:",
            error
        );


        const lista =
            document.getElementById(
                "adminListaEventos"
            );


        if (lista) {

            lista.innerHTML = `

                <div class="admin-error">

                    No fue posible cargar los eventos.

                </div>

            `;

        }

    }

}


// ======================================================
// RENDER EVENTOS ADMIN
// ======================================================

function renderizarAdminEventos(
    eventos
) {

    const contenedor =
        document.getElementById(
            "adminListaEventos"
        );


    if (
        !contenedor
    ) {

        return;

    }


    if (
        !eventos.length
    ) {

        contenedor.innerHTML = `

            <div class="admin-eventos-vacio">

                <div class="admin-eventos-vacio-icono">
                    📅
                </div>

                <h3>
                    No hay eventos registrados
                </h3>

                <p>
                    Crea el primer evento desde
                    “Nuevo evento”.
                </p>

            </div>

        `;


        return;

    }


    const ahora =
        new Date();


    const proximos =
        eventos.filter(

            evento =>
                obtenerFechaHoraAdmin(
                    evento
                ) >= ahora

        );


    const anteriores =
        eventos.filter(

            evento =>
                obtenerFechaHoraAdmin(
                    evento
                ) < ahora

        );


    let html =
        "";


    if (
        proximos.length
    ) {

        html += `

            <div class="admin-eventos-grupo">

                <h3 class="admin-eventos-subtitulo">

                    Próximos eventos

                </h3>


                ${
                    proximos
                        .map(
                            evento =>
                                crearTarjetaAdminEvento(
                                    evento
                                )
                        )
                        .join("")
                }

            </div>

        `;

    }


    if (
        anteriores.length
    ) {

        html += `

            <details class="admin-eventos-anteriores">

                <summary>

                    Ver eventos anteriores
                    (${anteriores.length})

                </summary>


                <div
                    class="
                        admin-eventos-grupo
                        admin-eventos-grupo-anteriores
                    ">

                    ${
                        anteriores
                            .slice()
                            .reverse()
                            .map(
                                evento =>
                                    crearTarjetaAdminEvento(
                                        evento,
                                        true
                                    )
                            )
                            .join("")
                    }

                </div>

            </details>

        `;

    }


    contenedor.innerHTML =
        html;

}


// ======================================================
// TARJETA EVENTO ADMIN
// ======================================================

function crearTarjetaAdminEvento(
    evento,
    esAnterior = false
) {

    const estilo =
        obtenerEstiloEvento(
            evento.tipo
        );


    const fecha =
        obtenerFechaAdmin(
            evento
        );


    const idEvento =
        escaparHtml(
            evento.idEvento || ""
        );


    const tipo =
        escaparHtml(
            evento.tipo ||
            "Evento"
        );


    const titulo =
        escaparHtml(
            evento.titulo ||
            evento.tipo ||
            "Evento"
        );


    const hora =
        escaparHtml(

            String(
                evento.hora ||
                ""
            )
            .substring(
                0,
                5
            )

        );


    const lugar =
        escaparHtml(
            evento.lugar ||
            ""
        );


    return `

        <article
            class="
                admin-evento-card
                ${estilo.clase}
                ${
                    esAnterior
                        ? "admin-evento-anterior"
                        : ""
                }
            ">


            <div class="admin-evento-fecha">

                <strong>
                    ${fecha.dia}
                </strong>

                <span>
                    ${fecha.mes}
                </span>

            </div>


            <div class="admin-evento-info">

                <div class="admin-evento-tipo">

                    ${estilo.icono}
                    ${tipo}

                </div>


                <h3>
                    ${titulo}
                </h3>


                <div class="admin-evento-meta">

                    ${
                        hora
                            ? `
                                <span>
                                    🕒 ${hora}
                                </span>
                            `
                            : ""
                    }


                    ${
                        lugar
                            ? `
                                <span>
                                    📍 ${lugar}
                                </span>
                            `
                            : ""
                    }

                    ${evento.tiempoLiturgico ? `
                        <span>🎨 ${escaparHtml(evento.tiempoLiturgico)}</span>
                    ` : ""}

                    ${String(evento.alcance || "").toUpperCase() === "GLOBAL" && appCorusNombreCoroAsignadoEvento(evento) ? `
                        <span>🎶 ${escaparHtml(appCorusNombreCoroAsignadoEvento(evento))}</span>
                    ` : ""}

                </div>

            </div>


            <div class="admin-evento-acciones">


                <button
                    class="admin-evento-editar"
                    type="button"
                    onclick="editarEventoAdmin('${idEvento}')">

                    Editar

                </button>


                <button
                    class="admin-evento-eliminar"
                    type="button"
                    onclick="eliminarEventoAdmin('${idEvento}')">

                    Eliminar

                </button>


            </div>

        </article>

    `;

}


// ======================================================
// FECHA/HORA ADMIN
// ======================================================

function obtenerFechaHoraAdmin(
    evento
) {

    const fechaISO =
        String(
            evento.fechaISO ||
            ""
        )
        .trim();


    const hora =
        String(
            evento.hora ||
            "00:00"
        )
        .substring(
            0,
            5
        );


    if (
        fechaISO
    ) {

        const fecha =
            new Date(

                `${fechaISO}T${
                    hora ||
                    "00:00"
                }:00`

            );


        if (
            !isNaN(
                fecha.getTime()
            )
        ) {

            return fecha;

        }

    }


    return new Date(
        9999,
        0,
        1
    );

}


// ======================================================
// FECHA ADMIN
// ======================================================

function obtenerFechaAdmin(
    evento
) {

    const fecha =
        obtenerFechaHoraAdmin(
            evento
        );


    const meses = [

        "ENE",
        "FEB",
        "MAR",
        "ABR",
        "MAY",
        "JUN",
        "JUL",
        "AGO",
        "SEP",
        "OCT",
        "NOV",
        "DIC"

    ];


    if (
        fecha.getFullYear() ===
        9999
    ) {

        return {

            dia:
                "--",

            mes:
                "---"

        };

    }


    return {

        dia:
            String(
                fecha.getDate()
            )
            .padStart(
                2,
                "0"
            ),

        mes:
            meses[
                fecha.getMonth()
            ]

    };

}


// ======================================================
// ESCAPAR HTML
// ======================================================

function escaparHtml(
    valor
) {

    return String(
        valor ?? ""
    )

        .replaceAll(
            "&",
            "&amp;"
        )

        .replaceAll(
            "<",
            "&lt;"
        )

        .replaceAll(
            ">",
            "&gt;"
        )

        .replaceAll(
            '"',
            "&quot;"
        )

        .replaceAll(
            "'",
            "&#039;"
        );

}




// ======================================================
// APPCORUS V3.7.9.8 - CALENDARIO LITÚRGICO
// ======================================================

// V3.9.4.5 · Catálogos de captura. Se conservan los valores del servidor.
function appCorusClaveCatalogo(valor) {
    return String(valor ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/\s+/g," ");
}
function appCorusTiempoClave(valor) {
    const k = appCorusClaveCatalogo(valor).replace(/^tiempo liturgico\s*[:·-]?\s*/,"").replace(/^tiempo (?:de )?/,"").replace(/\s*\/\s*/g," / ");
    const aliases = {
        "ordinario":"ordinario","adviento":"adviento","navidad":"navidad","cuaresma":"cuaresma",
        "semana santa":"semana santa / triduo","triduo":"semana santa / triduo","triduo pascual":"semana santa / triduo","semana santa / triduo":"semana santa / triduo",
        "pascual":"pascua","pascua":"pascua","pentecostes":"pentecostes","espiritu santo / pentecostes":"pentecostes",
        "fiestas marianas / devocion":"fiestas marianas","mariano":"fiestas marianas","fiestas marianas":"fiestas marianas",
        "todos los tiempos":"todo el ano","todos los tiempos liturgicos":"todo el ano","todo el ano":"todo el ano","sin tiempo liturgico especifico":"sin tiempo especifico",
        "todos los tiempos liturgico":"todo el ano","todo el ano excepto cuaresma":"todo el ano","todo el ano, excepto cuaresma":"todo el ano","espiritu santo":"pentecostes","gaudete":"gaudete / laetare","laetare":"gaudete / laetare","gaudete / laetare":"gaudete / laetare"
    };
    return aliases[k] || k;
}
function appCorusMomentoClave(valor) {
    const k = appCorusClaveCatalogo(valor).replace(/^momento(?: de la misa)?\s*[:·-]\s*/,"").replace(/\s*\/\s*/g," / ");
    // V3.9.5.6: el catálogo histórico usa también "Post-Comunion".
    // Normalizar únicamente para comparar/ordenar; conservar el valor de origen.
    const poscomunion=k.replace(/\b(?:post|pos)[\s\-‐‑‒–—−]*comunion\b/g,"postcomunion");
    if(/^(?:postcomunion|accion de gracias \/ postcomunion|postcomunion \/ accion de gracias)$/.test(poscomunion))return "accion de gracias";
    const aliases = {
        "kyrie":"senor ten piedad","senor":"senor ten piedad","acto penitencial":"senor ten piedad",
        "salmo":"salmo responsorial","aleluya":"aleluya / aclamacion","aclamacion":"aleluya / aclamacion","aclamacion al evangelio":"aleluya / aclamacion",
        "cordero":"cordero de dios","postcomunion":"accion de gracias","post comunion":"accion de gracias",
        "villancico":"villancicos","marianos":"mariano","adoracion eucaristica":"adoracion","ofertorio (presentacion de dones)":"ofertorio","presentacion de dones":"ofertorio","aclamacion antes del evangelio":"aleluya / aclamacion","accion de gracias / poscomunion":"accion de gracias","poscomunion":"accion de gracias","accion de gracias / postcomunion":"accion de gracias","cantos adicionales":"canto adicional"
    };
    return aliases[k] || (/^canto adicional \d+$/.test(k) ? "canto adicional" : k);
}
const APPCORUS_ORDEN_TIEMPOS_3945 = ["Adviento","Navidad","Cuaresma","Semana Santa / Triduo","Pascua","Espíritu Santo / Pentecostés","Tiempo Ordinario","Cristo Rey","Fiestas marianas","Gaudete / Laetare","Celebraciones especiales","Según la celebración","Todo el año","Sin tiempo específico","No aplica"];
const APPCORUS_ORDEN_MOMENTOS_3945 = ["Entrada","Aspersión de agua","Señor ten piedad","Gloria","Salmo responsorial","Aleluya / Aclamación","Ofertorio","Santo","Padre nuestro","Cordero de Dios","Comunión","Acción de gracias","Salida","Canto adicional","Otro / No aplica","Adoración","Alabanza","Mariano","Espíritu Santo","Cristo Rey","Devocional","Celebración especial","Villancicos"];
function appCorusCatalogoOrdenado(valores, tipo = "", preferidos = []) {
    const clave = tipo === "tiempo" ? appCorusTiempoClave : tipo === "momento" ? appCorusMomentoClave : appCorusClaveCatalogo;
    const orden = tipo === "tiempo" ? APPCORUS_ORDEN_TIEMPOS_3945 : tipo === "momento" ? APPCORUS_ORDEN_MOMENTOS_3945 : [];
    const rank = v => {const i=orden.findIndex(x=>clave(x)===clave(v));return i<0?orden.length:i;};
    const prefer = new Set((Array.isArray(preferidos)?preferidos:[preferidos]).map(v=>String(v??"").trim()));
    const unicos = new Map();
    for(const valor of [...(Array.isArray(valores)?valores:[]),...prefer]){
        const v=String(valor??"").trim(), k=clave(v);
        if(!k)continue;
        if(!unicos.has(k)||prefer.has(v))unicos.set(k,v);
    }
    return [...unicos.values()].sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b,"es",{sensitivity:"base",numeric:true}));
}
function appCorusTiempoEtiqueta(valor) {
    const k=appCorusTiempoClave(valor);
    return APPCORUS_ORDEN_TIEMPOS_3945.find(v=>appCorusTiempoClave(v)===k)||String(valor||"").trim();
}
function appCorusMomentoEtiqueta(valor) {
    const k=appCorusMomentoClave(valor);
    return APPCORUS_ORDEN_MOMENTOS_3945.find(v=>appCorusMomentoClave(v)===k)||String(valor||"").trim();
}
function appCorusFechaCapturaISO(valor, hoy=new Date()) {
    const v=String(valor||"").trim();
    const a=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    if(a){const f=new Date(+a[1],+a[2]-1,+a[3],12);if(f.getFullYear()===+a[1]&&f.getMonth()===+a[2]-1&&f.getDate()===+a[3])return v;}
    return [hoy.getFullYear(),String(hoy.getMonth()+1).padStart(2,"0"),String(hoy.getDate()).padStart(2,"0")].join("-");
}
// V3.9.5.0: los catálogos históricos y los nuevos pueden contener
// arreglos, JSON o etiquetas múltiples delimitadas. No perder ninguna categoría.
const APPCORUS_ETIQUETAS_3950 = {
    tiempo:new Set(APPCORUS_ORDEN_TIEMPOS_3945.map(appCorusTiempoClave)),
    momento:new Set(APPCORUS_ORDEN_MOMENTOS_3945.map(appCorusMomentoClave))
};
function appCorusValoresCanto(valor, tipo = "") {
    const clave = tipo === "tiempo" ? appCorusTiempoClave : appCorusMomentoClave;
    const conocidas = APPCORUS_ETIQUETAS_3950[tipo==="tiempo"?"tiempo":"momento"];
    const leer = v => {
        if (Array.isArray(v)) return v.flatMap(leer);
        const t = String(v ?? "").trim();
        if (!t) return [];
        if (t.startsWith("[")) {
            try { const j = JSON.parse(t); if (Array.isArray(j)) return j.flatMap(leer); } catch (_) {}
        }
        // Las aclaraciones negativas no se convierten en categorías.
        const limpio = t.replace(/^(?:tambi[eé]n|momento)\s*:\s*/i,"").replace(/(?:[,;·]\s*|\s+)excepto\b.*$/i,"").trim();
        if (conocidas.has(clave(limpio))) return [limpio];
        const partes = limpio.split(/\s*(?:\||;|,|·)\s*/).filter(Boolean);
        if (partes.length > 1) return partes.flatMap(leer);
        // Preservar etiquetas canónicas con barra (Semana Santa / Triduo,
        // Aleluya / Aclamación). Dividir sólo si todas las partes son etiquetas.
        const barra = limpio.split(/\s*\/\s*/).filter(Boolean);
        if (barra.length > 1 && barra.every(x => conocidas.has(clave(x)))) return barra.flatMap(leer);
        return limpio ? [limpio] : [];
    };
    return appCorusCatalogoOrdenado(leer(valor).map(tipo==="tiempo"?appCorusTiempoEtiqueta:appCorusMomentoEtiqueta),tipo);
}
function appCorusMetaSeleccionCanto(canto) {
    const combinar=(multiple,simple,tipo)=>{
        const valores=appCorusValoresCanto(multiple,tipo);
        const clave=tipo==="tiempo"?appCorusTiempoClave:appCorusMomentoClave;
        const conocidas=APPCORUS_ETIQUETAS_3950[tipo==="tiempo"?"tiempo":"momento"];
        // Completar etiquetas canónicas que también lleguen en la columna simple,
        // pero no volver a clasificar textos descriptivos de registros históricos.
        const extra=appCorusValoresCanto(simple,tipo);
        return appCorusCatalogoOrdenado([...valores,...(valores.length?extra.filter(x=>conocidas.has(clave(x))):extra)],tipo);
    };
    const tiempos=combinar(canto?.tiempos,canto?.tiempo,"tiempo");
    const momentos=combinar(canto?.momentos,canto?.momento||canto?.uso,"momento");
    const categorias=appCorusValoresCanto(canto?.clasificacion,"momento").filter(v=>appCorusClaveCatalogo(v)!=="ninguna");
    return {tiempos,momentos,categorias,categoria:categorias.join(" · ")};
}
function appCorusCoincideTiempoCanto(canto, tiempo, meta=appCorusMetaSeleccionCanto(canto)) {
    const k=appCorusTiempoClave(tiempo);
    return !k||meta.tiempos.some(v=>appCorusTiempoClave(v)===k);
}
function appCorusCoincideMomentoCanto(canto, momento, meta=appCorusMetaSeleccionCanto(canto)) {
    const k=appCorusMomentoClave(momento);
    return !k||[...meta.momentos,...meta.categorias].some(v=>appCorusMomentoClave(v)===k);
}
function appCorusTiempoGeneral3950(canto, tiempo, meta=appCorusMetaSeleccionCanto(canto)) {
    const k=appCorusTiempoClave(tiempo);
    if (!k) return false;
    const claves=meta.tiempos.map(appCorusTiempoClave);
    const texto=appCorusClaveCatalogo([canto.tiempo,...(Array.isArray(canto.tiempos)?canto.tiempos:[]),canto.restriccionTiempo].join(" "));
    // No presentar una excepción explícita como recomendación de ese tiempo.
    if (texto.includes("excepto") && texto.split("excepto").slice(1).join(" ").includes(k)) return false;
    return claves.includes("todo el ano")||claves.includes("segun la celebracion")||claves.includes("sin tiempo especifico");
}
function appCorusCatalogoCantos3950(cantos,tipo,base=[]) {
    return appCorusCatalogoOrdenado([...base,...(cantos||[]).flatMap(c=>{
        const m=appCorusMetaSeleccionCanto(c);
        return tipo==="tiempo"?m.tiempos:[...m.momentos,...m.categorias];
    })],tipo);
}
function appCorusTipoOrdinario3945(momento) {
    const k=appCorusMomentoClave(momento);
    return {"senor ten piedad":"senor","aleluya / aclamacion":"aleluya","santo":"santo","cordero de dios":"cordero"}[k]||"";
}
function appCorusCantoOrdinario3945(canto,momento,meta=appCorusMetaSeleccionCanto(canto)) {
    const tipo=appCorusTipoOrdinario3945(momento);
    if(!tipo)return false;
    if(appCorusCoincideMomentoCanto(canto,momento,meta))return true;
    const t=appCorusClaveCatalogo(canto?.titulo);
    return ({senor:/\b(senor ten piedad|ten piedad|kyrie)\b/,aleluya:/\baleluya\b/,santo:/^santo\b/,cordero:/\bcordero de dios\b/})[tipo].test(t);
}
function appCorusBuscarCantos3945(cantos,{tiempo="",momento="",consulta="",todos=false,alternativas=true}={}) {
    const q=appCorusClaveCatalogo(consulta), vistos=new Set(), prioritarios=[], generales=[], otros=[], fuera=[];
    for(const canto of cantos||[]){
        const codigo=String(canto.codigo||canto.titulo||"").trim().toUpperCase();
        if(!codigo||vistos.has(codigo))continue;vistos.add(codigo);
        const meta=appCorusMetaSeleccionCanto(canto);
        const normal=appCorusClaveCatalogo([canto.codigo,canto.titulo,canto.uso,canto.tiempo,...meta.tiempos,...meta.momentos,...meta.categorias].join(" "));
        if(q&&!q.split(/\s+/).every(p=>normal.includes(p))&&!(appCorusTipoOrdinario3945(q)&&appCorusCantoOrdinario3945(canto,q,meta)))continue;
        if(todos){prioritarios.push(canto);continue;}
        const cm=appCorusCoincideMomentoCanto(canto,momento,meta)||appCorusCantoOrdinario3945(canto,momento,meta);
        const ct=appCorusCoincideTiempoCanto(canto,tiempo,meta);
        if(cm&&ct)prioritarios.push(canto);
        else if(cm&&tiempo&&appCorusTiempoGeneral3950(canto,tiempo,meta))generales.push(canto);
        else if(cm&&tiempo&&((momento&&alternativas)||appCorusCantoOrdinario3945(canto,momento,meta)))otros.push(canto);
        // La búsqueda escrita no está limitada por los filtros sugeridos.
        else if(q)fuera.push(canto);
    }
    const ordenar=(a,b)=>String(a.titulo||"").localeCompare(String(b.titulo||""),"es",{sensitivity:"base",numeric:true});
    [prioritarios,generales,otros,fuera].forEach(x=>x.sort(ordenar));
    return {exactos:[...prioritarios,...generales],prioritarios,generales,otros,fuera};
}

// V3.9.4.6: un momento de catálogo, tantos detalles como canciones.
// La numeración de la interfaz no se envía como momento al servidor.
function appCorusNumeroCantoAdicional(valor) {
    const m=/^canto adicional(?:\s+([1-9]\d*))?$/i.exec(String(valor||"").trim());
    return m?Number(m[1]||1):0;
}
function appCorusOrdenarExtras3946(detalles) {
    const extras=(Array.isArray(detalles)?detalles:[]).filter(d=>appCorusNumeroCantoAdicional(d.momento));
    if(extras.every(d=>Number.isFinite(Number(d.orden))&&Number(d.orden)>0)){
        return extras.sort((a,b)=>Number(a.orden)-Number(b.orden));
    }
    // Los registros de la versión anterior llevan el número en el momento.
    // Si ya son canónicos y el backend no entrega orden, respetar el array.
    if(extras.every(d=>/^canto adicional\s+\d+$/i.test(String(d.momento).trim()))){
        return extras.sort((a,b)=>appCorusNumeroCantoAdicional(a.momento)-appCorusNumeroCantoAdicional(b.momento));
    }
    return extras;
}
// V3.9.5.6: aplicar la secuencia final de la misa incluso a registros
// históricos cuyos números de orden lleguen invertidos. No borrar, renombrar
// ni reordenar los demás momentos; los adicionales permanecen al final.
function appCorusOrdenarRepertorio3956(detalles) {
    const normales=[],extras=[];
    for(const d of Array.isArray(detalles)?detalles:[]){
        if(appCorusNumeroCantoAdicional(d?.momento))extras.push(d);
        else normales.push(d);
    }
    const final=["comunion","accion de gracias","salida"];
    const posiciones=[],cantos=[];
    normales.forEach((d,i)=>{
        const rango=final.indexOf(appCorusMomentoClave(d?.momento));
        if(rango>=0){posiciones.push(i);cantos.push({d,rango,i});}
    });
    // Orden estable entre momentos equivalentes: mantiene ambos cantos si
    // un esquema antiguo tiene más de un Post-Comunión/Acción de gracias.
    cantos.sort((a,b)=>a.rango-b.rango||a.i-b.i);
    posiciones.forEach((p,i)=>{normales[p]=cantos[i].d;});
    return [...normales,...extras];
}
function appCorusNumerarDetalles3945(detalles){
    const normales=[],extras=[];
    for(const d of detalles||[]){
        if(appCorusNumeroCantoAdicional(d.momento)){
            if(String(d.canto||"").trim())extras.push({...d,momento:"Canto adicional"});
        }else normales.push(d);
    }
    // El orden de los detalles es independiente del nombre del momento.
    return appCorusOrdenarRepertorio3956([...normales,...extras]).map((d,i)=>({...d,orden:i+1}));
}
async function appCorusVerificarCatalogoExtras3946(detalles){
    if(!detalles.some(d=>appCorusNumeroCantoAdicional(d.momento)))return;
    const datos=await obtenerDatosAdminEsquemas(true);
    if(!Array.isArray(datos?.catalogos?.momentosMisa)||!datos.catalogos.momentosMisa.some(v=>appCorusClaveCatalogo(v)==="canto adicional")){
        throw new Error("Falta habilitar Canto adicional en el catálogo MOMENTO_MISA. Ejecuta habilitarCantoAdicionalAppCorus en Apps Script y vuelve a guardar.");
    }
}
function appCorusMomentosEsquema3945(valores,detalles=[]) {
    const existentes=detalles.map(d=>String(d.momento||"").trim()).filter(v=>v&&!appCorusNumeroCantoAdicional(v));
    const base=appCorusCatalogoOrdenado((Array.isArray(valores)?valores:[]).filter(v=>!appCorusNumeroCantoAdicional(v)),"momento",existentes);
    // Si un esquema antiguo tiene dos variantes con cantos distintos, conservar
    // ambas en edición; nunca eliminar un detalle guardado solo por deduplicar.
    for(const v of existentes)if(!base.some(x=>appCorusClaveCatalogo(x)===appCorusClaveCatalogo(v)))base.push(v);
    return base.sort((a,b)=>{
        const idx=v=>{const n=APPCORUS_ORDEN_MOMENTOS_3945.findIndex(x=>appCorusMomentoClave(x)===appCorusMomentoClave(v));return n<0?999:n;};
        return idx(a)-idx(b)||a.localeCompare(b,"es");
    });
}
function appCorusExtrasMarkup3945() {
    return `<section class="ac3945-extra"><div class="ac3945-extra-head"><div><h4>Cantos adicionales <small>Opcional</small></h4><p>Villancicos, marianos, adoración o repertorio libre.</p></div></div><div class="ac3945-extra-list"></div><button type="button" class="ac3945-extra-add">＋ Agregar canto adicional</button></section>`;
}
function appCorusExtraClases3945(form) {
    if(form.id==="formNuevaActividadUX")return {fila:"appcorus-actividad-momento",canto:"appcorus-actividad-canto-input",nota:"appcorus-actividad-canto-obs"};
    if(form.id==="formEditarEsquema")return {fila:"admin-esquema-momento",canto:"editar-esquema-canto-input",nota:"editar-esquema-canto-observaciones"};
    return {fila:"admin-esquema-momento",canto:"esquema-canto-input",nota:"esquema-canto-observaciones"};
}
function appCorusExtraNumerar3945(form) {
    const lista=form.querySelector(".ac3945-extra-list");if(!lista)return;
    [...lista.children].forEach((fila,i)=>{
        const momento="Canto adicional";
        fila.dataset.momento=momento;
        fila.querySelector(".ac3945-extra-name").textContent=momento+" "+(i+1);
        fila.querySelectorAll("input").forEach(x=>x.dataset.momento=momento);
        fila.querySelector("[data-extra-up]").disabled=i===0;
        fila.querySelector("[data-extra-down]").disabled=i===lista.children.length-1;
    });
    const btn=form.querySelector(".ac3945-extra-add");if(btn)btn.disabled=lista.children.length>=50;
    if(form.id==="formNuevaActividadUX")appCorusActividadActualizarUX();
}
function appCorusExtraFila3945(form,detalle={}) {
    const lista=form.querySelector(".ac3945-extra-list");
    if(!lista||lista.children.length>=50)return null;
    const c=appCorusExtraClases3945(form),fila=document.createElement("div");
    fila.className=c.fila+" ac3945-extra-row";
    fila.dataset.extraCanto="1";
    fila.innerHTML=`<div class="ac3945-extra-row-head"><strong class="ac3945-extra-name">Canto adicional</strong><div><button type="button" data-extra-up aria-label="Subir canto">↑</button><button type="button" data-extra-down aria-label="Bajar canto">↓</button><button type="button" data-extra-remove aria-label="Quitar canto">×</button></div></div><input type="text" class="${c.canto}" readonly aria-label="Canto adicional" placeholder="Toca Elegir canto"><input type="text" class="${c.nota}" maxlength="200" placeholder="Nota opcional" aria-label="Nota del canto adicional">`;
    const input=fila.querySelector("."+c.canto);
    input.value=String(detalle.canto||"");input.dataset.cantoActual=input.value;input.dataset.idArchivoActual=String(detalle.idArchivo||detalle.id_archivo||"");
    fila.querySelector("."+c.nota).value=String(detalle.observaciones||"");
    fila.querySelector("[data-extra-up]").addEventListener("click",()=>{if(fila.previousElementSibling)lista.insertBefore(fila,fila.previousElementSibling);appCorusExtraNumerar3945(form);});
    fila.querySelector("[data-extra-down]").addEventListener("click",()=>{if(fila.nextElementSibling)lista.insertBefore(fila.nextElementSibling,fila);appCorusExtraNumerar3945(form);});
    fila.querySelector("[data-extra-remove]").addEventListener("click",()=>{fila.remove();appCorusExtraNumerar3945(form);});
    input.addEventListener("change",()=>{if(form.id==="formNuevaActividadUX")appCorusActividadActualizarUX();});
    lista.appendChild(fila);appCorusExtraNumerar3945(form);
    return input;
}
function appCorusExtrasInicializar3945(form,detalles=[]) {
    if(!form)return;
    const btn=form.querySelector(".ac3945-extra-add");if(!btn||btn.dataset.bound==="1")return;
    form.querySelector(".ac3945-extra-list").dataset.hadExtras=detalles.some(d=>appCorusNumeroCantoAdicional(d.momento))?"1":"0";
    btn.dataset.bound="1";btn.addEventListener("click",()=>{
        const input=appCorusExtraFila3945(form);
        // Abrir directamente el mismo selector, sin obligar a pulsar dos veces.
        if(input&&typeof window.appCorusElegirCanto3945==="function")window.appCorusElegirCanto3945(input);
    });
    appCorusOrdenarExtras3946(detalles).forEach(d=>appCorusExtraFila3945(form,d));
}
function appCorusConfirmarExtras3945(datosAdmin,resultado,detalles,idEvento,descripcion,idEsquema="") {
    const esperados=detalles.filter(d=>appCorusNumeroCantoAdicional(d.momento));
    // V3.9.4.7: el servidor comprueba directamente Esquema Detalle.
    const confirmacion=resultado?.confirmacionCantosAdicionales;
    if(confirmacion){
        const actuales=Array.isArray(confirmacion.detalles)?confirmacion.detalles:[];
        return confirmacion.confirmado===true&&actuales.length===esperados.length&&esperados.every((d,i)=>{
            const r=actuales[i];
            return r&&String(r.canto||"").trim()===String(d.canto||"").trim()&&
                String(r.idArchivo||"").trim()===String(d.idArchivo||"").trim()&&
                String(r.observaciones||"").trim()===String(d.observaciones||"").trim();
        });
    }
    const lista=datosAdmin?.esquemas||[];
    const id=String(idEsquema||resultado?.idEsquema||resultado?.id_esquema||"");
    const encontrados=id?lista.filter(e=>String(e.idEsquema||e.id_esquema||"")===id):lista.filter(e=>
        String(e.celebracion?.idEvento||e.celebracion?.evento?.idEvento||e.celebracion?.evento?.id_evento||e.celebracion?.id_evento||e.idEventoCelebracion||e.idEvento||"")===String(idEvento)&&
        appCorusClaveCatalogo(e.descripcion)===appCorusClaveCatalogo(descripcion));
    if(encontrados.length!==1)return false;
    const actuales=appCorusOrdenarExtras3946(encontrados[0].detalles||[]);
    return actuales.length===esperados.length&&esperados.every((d,i)=>{
        const r=actuales[i];
        return r&&appCorusNumeroCantoAdicional(r.momento)&&
            String(r.canto||"").trim()===String(d.canto||"").trim()&&
            String(r.idArchivo||r.id_archivo||"").trim()===String(d.idArchivo||"").trim();
    });
}
function appCorusMensajeExtras3947(resultado,detalles,ok) {
    const total=detalles.filter(d=>appCorusNumeroCantoAdicional(d.momento)).length;
    if(ok)return total? " · "+total+" canto"+(total===1?"":"s")+" adicional"+(total===1?"":"es")+" guardado"+(total===1?"":"s")+".":"";
    const c=resultado?.confirmacionCantosAdicionales;
    if(c&&Number.isInteger(c.guardados))return "El esquema se guardó. Se verificaron "+c.guardados+" de "+total+" cantos adicionales. Abre el mismo esquema y revisa el repertorio.";
    return "El esquema se guardó, pero no se pudo verificar el repertorio adicional. Abre el mismo esquema y revisa sus cantos; no crees otro.";
}
function appCorusTiempoFormulario3945(input) {
    const form=input?.closest("form");
    if(!form)return "";
    if(form.id==="formNuevaActividadUX"){const t=appCorusTiempoEtiqueta(form.querySelector("#actividadTiempoLiturgico")?.value);return t==="No aplica"?"":t;}
    const el=form.querySelector("#nuevoEsquemaCelebracion,#editarEsquemaCelebracion");
    if(!el?.value)return "";
    const op=el.options[el.selectedIndex];
    const id=String(el.value);
    const eventos=[...(typeof adminEsquemasCache!=="undefined"?adminEsquemasCache?.eventos||[]:[]),...(typeof appDataCache!=="undefined"?appDataCache?.eventos||[]:[])];
    const candidatos=eventos.filter(e=>String(e.idEvento||e.id_evento||"")===id);
    const explicito=[op?.dataset?.tiempo,...candidatos.map(e=>e.tiempoLiturgico||e.tiempo_liturgico)].find(v=>String(v||"").trim());
    if(explicito){const t=appCorusTiempoEtiqueta(explicito);return t==="No aplica"?"":t;}
    for(const e of candidatos){const t=appCorusTiempoLiturgicoEvento({...e,titulo:e.titulo||e.descripcion});if(t)return appCorusTiempoEtiqueta(t);}
    return "";
}

const APPCORUS_TIEMPOS_LITURGICOS_EVENTO = [
    { valor: "Adviento", etiqueta: "Adviento", color: "Morado" },
    { valor: "Navidad", etiqueta: "Navidad", color: "Blanco" },
    { valor: "Cuaresma", etiqueta: "Cuaresma", color: "Morado" },
    { valor: "Pascua", etiqueta: "Pascua", color: "Blanco" },
    { valor: "Pentecostés", etiqueta: "Pentecostés", color: "Rojo" },
    { valor: "Tiempo Ordinario", etiqueta: "Tiempo Ordinario", color: "Verde" },
    { valor: "Gaudete / Laetare", etiqueta: "Gaudete / Laetare", color: "Rosa" },
    { valor: "No aplica", etiqueta: "No aplica / evento no litúrgico", color: "Neutro" }
];


function appCorusOpcionesTiempoLiturgicoEvento(seleccionado = "") {
    const actual=String(seleccionado||"").trim();
    const valores=appCorusCatalogoOrdenado(APPCORUS_TIEMPOS_LITURGICOS_EVENTO.map(t=>t.valor),"tiempo",[actual]);
    return '<option value="">Selecciona el tiempo litúrgico</option>'+valores.map(v=>{
        const item=APPCORUS_TIEMPOS_LITURGICOS_EVENTO.find(t=>appCorusTiempoClave(t.valor)===appCorusTiempoClave(v));
        return '<option value="'+escaparHtml(v)+'" '+(v===actual?"selected":"")+'>'+escaparHtml(item?item.etiqueta+" · "+item.color:v)+'</option>';
    }).join("");
}

function appCorusOpcionesCoroAsignadoEvento(coros = [], seleccionado = "UNIVERSAL") {
    const actual = String(seleccionado || "UNIVERSAL").trim().toUpperCase();
    const vistos = new Set(["UNIVERSAL"]);
    const opciones = (Array.isArray(coros) ? [...coros] : []).sort((a,b)=>String(a.nombreCoro||a.idCoro).localeCompare(String(b.nombreCoro||b.idCoro),"es",{sensitivity:"base"}))
        .map(coro => {
            const id = String(coro.idCoro || "").trim().toUpperCase();
            const nombre = String(coro.nombreCoro || id).trim();
            if (!id || vistos.has(id)) return "";
            vistos.add(id);
            return `<option value="${escaparHtml(id)}" ${id === actual ? "selected" : ""}>${escaparHtml(nombre)}</option>`;
        })
        .filter(Boolean)
        .join("");

    return `
        <option value="UNIVERSAL" ${actual === "UNIVERSAL" ? "selected" : ""}>Universal · todos los coros</option>
        ${opciones}
    `;
}

function appCorusTiempoLiturgicoEvento(evento) {
    const explicito = String(evento?.tiempoLiturgico || "").trim();
    if (explicito) return explicito;

    const texto = normalizarTextoEsquema(
        `${evento?.titulo || ""} ${evento?.tipo || ""} ${evento?.referencia || ""}`
    );

    if (texto.includes("adviento")) return "Adviento";
    if (texto.includes("cuaresma")) return "Cuaresma";
    if (texto.includes("navidad")) return "Navidad";
    if (texto.includes("pentecost")) return "Pentecostés";
    if (texto.includes("pascua") || texto.includes("pascual")) return "Pascua";
    if (texto.includes("ordinario")) return "Tiempo Ordinario";
    if (texto.includes("gaudete") || texto.includes("laetare")) return "Gaudete / Laetare";
    return "";
}

function appCorusClaseLiturgicaEvento(evento) {
    if (appCorusCalendarioEsEnsayo(evento)) return "lit-ensayo";

    const tiempo = normalizarTextoEsquema(appCorusTiempoLiturgicoEvento(evento));

    if (tiempo.includes("ordinario")) return "lit-verde";
    if (tiempo.includes("adviento") || tiempo.includes("cuaresma")) return "lit-morado";
    if (tiempo.includes("navidad") || tiempo.includes("pascua")) return "lit-blanco";
    if (tiempo.includes("pentecost")) return "lit-rojo";
    if (tiempo.includes("gaudete") || tiempo.includes("laetare")) return "lit-rosa";
    return "lit-neutro";
}

function appCorusNombreCoroAsignadoEvento(evento) {
    const nombre = String(evento?.nombreCoroAsignado || "").trim();
    if (nombre) return nombre;

    const id = String(evento?.coroAsignado || "").trim().toUpperCase();
    return id === "UNIVERSAL" ? "Universal" : id;
}


// ======================================================
// APPCORUS UX - NUEVA ACTIVIDAD INTEGRADA
// Celebración + ensayos + esquema en un mismo flujo.
// Esta versión se prueba primero en local.
// ======================================================

let appCorusActividadDatos = null;
let appCorusActividadArchivos = null;
let appCorusActividadEnsayoSecuencia = 0;

// Catálogos de respaldo para desarrollo/local.
// El backend sigue teniendo prioridad cuando devuelve valores.
const APPCORUS_ACTIVIDAD_CATALOGOS_RESPALDO = {
    tiposEvento: [
        "Misa Dominical",
        "Evento Especial",
        "Presentación"
    ],
    lugares: [
        "Parroquia Reina de los Mártires",
        "Casa de Martita",
        "Casa de Juan",
        "Casa Jany"
    ],
    momentosMisa: [
        "Entrada",
        "Kyrie",
        "Gloria",
        "Salmo",
        "Aleluya",
        "Ofertorio",
        "Santo",
        "Cordero",
        "Comunión",
        "PostComunión",
        "Salida"
    ]
};

function appCorusEsEntornoDesarrolloUX() {
    const host = String(window.location.hostname || "").toLowerCase();
    return (
        window.location.protocol === "file:" ||
        host === "localhost" ||
        host === "127.0.0.1"
    );
}

function appCorusCatalogoConRespaldoUX(valorBackend, respaldo = [], permitirFueraDesarrollo = false) {
    const valores = Array.isArray(valorBackend)
        ? valorBackend.map(item => String(item || "").trim()).filter(Boolean)
        : [];

    if (valores.length) return valores;

    // En producción no inventamos opciones que el backend después pueda rechazar.
    // Los valores de respaldo son únicamente para prototipos/local, salvo que
    // explícitamente se permita fuera de desarrollo (p. ej. momentos visuales).
    if (permitirFueraDesarrollo || appCorusEsEntornoDesarrolloUX()) {
        return respaldo.slice();
    }

    return [];
}

async function abrirFormularioNuevaActividad(fechaInicial = "") {
    if (!appCorus3949EsAdmin()) { alert("Tu sesión no tiene permisos de edición."); return; }
    const rutaCaptura = appCorus3949Contexto;

    if (!adminUsuario || !adminCredential) {
        abrirAccesoAdministracion();
        return;
    }

    const seccion = document.getElementById("administracion");
    if (!seccion) return;

    seccion.innerHTML = `
        <div class="admin-formulario-evento appcorus-actividad-pantalla">
            <button id="btnVolverActividades" class="admin-volver" type="button">${appCorus3949EtiquetaVolver("ensayos", "← Actividades")}</button>

            <div class="admin-formulario-encabezado">
                <div class="admin-formulario-icono">🗓️</div>
                <div>
                    <h2>Nueva actividad</h2>
                    <p>${
                        esAdministradorGeneral(adminUsuario)
                            ? "Actividad general · visible para todos los coros"
                            : escaparHtml(adminUsuario.nombreCoro || "")
                    }</p>
                </div>
            </div>

            <div id="appCorusActividadContenido">
                <div class="admin-validando">Preparando actividad...</div>
            </div>
        </div>
    `;

    document.getElementById("btnVolverActividades")?.addEventListener("click", () => appCorus3949Cancelar("ensayos"));

    try {
        // Nueva actividad necesita dos catálogos distintos:
        // - Eventos / acceso del coro: tipos de evento + lugares.
        // - Administración de esquemas: tipos de esquema + momentos.
        // No debemos usar el endpoint de Esquemas para Tipo/Lugar porque
        // ese endpoint no expone esos grupos del catálogo.
        const [datosEsquemas, datosCoro, archivos, corosDisponibles] = await Promise.all([
            obtenerDatosAdminEsquemas(),
            obtenerDatosApp(),
            v35ObtenerArchivosCantos().catch(() => ({ ok:true, archivos:[] })),
            esAdministradorGeneral(adminUsuario)
                ? obtenerCorosDisponibles().catch(() => [])
                : Promise.resolve([])
        ]);

        const catalogosEsquemas = datosEsquemas?.catalogos || {};
        const catalogosEventos = datosCoro?.catalogos || {};

        const datos = {
            ...datosEsquemas,
            catalogos: {
                ...catalogosEsquemas,
                tiposEvento: Array.isArray(catalogosEventos.tiposEvento)
                    ? catalogosEventos.tiposEvento
                    : [],
                lugares: Array.isArray(catalogosEventos.lugares)
                    ? catalogosEventos.lugares
                    : []
            }
        };

        if (rutaCaptura && !appCorus3949Vigente(rutaCaptura)) return;
        appCorusActividadDatos = datos;
        appCorusActividadArchivos = archivos;
        renderizarFormularioNuevaActividadUX(datos, archivos, corosDisponibles, fechaInicial);

    } catch(error) {
        console.error("Error cargando Nueva actividad:", error);
        const contenido = document.getElementById("appCorusActividadContenido");
        if (contenido) {
            contenido.innerHTML = `<div class="admin-error">${escaparHtml(error.message || "No fue posible cargar la actividad.")}</div>`;
        }
    }
}

function renderizarFormularioNuevaActividadUX(datos, archivos, corosDisponibles = [], fechaInicial = "") {

    const contenido = document.getElementById("appCorusActividadContenido");
    if (!contenido) return;

    const catalogos = datos && datos.catalogos || {};

    const tiposEvento = appCorusCatalogoOrdenado(appCorusCatalogoConRespaldoUX(
        catalogos.tiposEvento,
        APPCORUS_ACTIVIDAD_CATALOGOS_RESPALDO.tiposEvento
    )).filter(tipo => !normalizarTextoEsquema(tipo).includes("ensayo"));

    const lugares = appCorusCatalogoOrdenado(appCorusCatalogoConRespaldoUX(
        catalogos.lugares,
        APPCORUS_ACTIVIDAD_CATALOGOS_RESPALDO.lugares
    ));

    const tiposEsquema = appCorusCatalogoOrdenado(catalogos.tiposEsquema);

    const momentos = appCorusMomentosEsquema3945(appCorusCatalogoConRespaldoUX(
        catalogos.momentosMisa,
        APPCORUS_ACTIVIDAD_CATALOGOS_RESPALDO.momentosMisa,
        true
    ));

    const opcionesTipo = tiposEvento.map(tipo => `<option value="${escaparHtml(tipo)}">${escaparHtml(tipo)}</option>`).join("");
    const opcionesLugar = lugares.map(lugar => `<option value="${escaparHtml(lugar)}">${escaparHtml(lugar)}</option>`).join("");
    const opcionesTipoEsquema = tiposEsquema.map(tipo => `<option value="${escaparHtml(tipo)}">${escaparHtml(tipo)}</option>`).join("");

    const catalogoTiposDisponible = tiposEvento.length > 0;
    const catalogoLugaresDisponible = lugares.length > 0;
    const opcionesTiempoLiturgico = appCorusOpcionesTiempoLiturgicoEvento();
    const opcionesCoroAsignado = appCorusOpcionesCoroAsignadoEvento(corosDisponibles);
    const esAdminGeneralActividad = esAdministradorGeneral(adminUsuario);

    const camposMomentos = momentos.map(momento => `
        <div class="appcorus-actividad-momento" data-momento="${escaparHtml(momento)}">
            <div class="appcorus-actividad-momento-nombre">${escaparHtml(momento)}</div>
            <input class="appcorus-actividad-canto-input" type="text" data-momento="${escaparHtml(momento)}" data-id-archivo-actual="" readonly aria-readonly="true" placeholder="Toca Elegir canto">
            <input class="appcorus-actividad-canto-obs" type="text" maxlength="200" placeholder="Nota opcional">
        </div>
    `).join("");

    contenido.innerHTML = `
        <form id="formNuevaActividadUX" class="admin-evento-form appcorus-actividad-form">

            <nav class="appcorus-proceso" data-appcorus-proceso aria-label="Progreso de la actividad">
                <button type="button" class="appcorus-proceso-paso activo" data-target="actividadPaso1">
                    <span>1</span><div><strong>Celebración</strong><small>Evento principal</small></div>
                </button>
                <button type="button" class="appcorus-proceso-paso" data-target="actividadPaso2">
                    <span>2</span><div><strong>Ensayos</strong><small>Preparación</small></div>
                </button>
                <button type="button" class="appcorus-proceso-paso" data-target="actividadPaso3">
                    <span>3</span><div><strong>Esquema</strong><small>Repertorio</small></div>
                </button>
                <button type="button" class="appcorus-proceso-paso" data-target="actividadPaso4">
                    <span>4</span><div><strong>Revisar</strong><small>Crear</small></div>
                </button>
            </nav>

            <section id="actividadPaso1" class="appcorus-proceso-seccion appcorus-actividad-bloque" data-proceso-paso="1">
                <div class="appcorus-actividad-titulo-bloque">
                    <div><span>⛪</span><div><h3>Celebración</h3><p>Es el evento principal de esta actividad.</p></div></div>
                    <span class="appcorus-actividad-etiqueta">Obligatorio</span>
                </div>

                <div class="admin-form-fila">
                    <div class="admin-form-campo">
                        <label for="actividadFecha">Fecha *</label>
                        <input id="actividadFecha" type="date" required>
                    </div>
                    <div class="admin-form-campo">
                        <label for="actividadHora">Hora *</label>
                        <input id="actividadHora" type="time" required>
                    </div>
                </div>

                <div class="admin-form-campo">
                    <label for="actividadTipo">Tipo *</label>
                    <select id="actividadTipo" required>
                        <option value="">${catalogoTiposDisponible ? "Selecciona un tipo" : "No se pudo cargar el catálogo de tipos"}</option>
                        ${opcionesTipo}
                    </select>
                    ${!catalogoTiposDisponible ? `
                        <div class="appcorus-catalogo-aviso" role="alert">
                            <strong>No se cargaron los tipos de celebración.</strong>
                            <span>Recarga la pantalla antes de continuar. AppCorus no mostrará opciones inventadas en producción.</span>
                        </div>
                    ` : ""}
                </div>

                <div class="admin-form-fila">
                    <div class="admin-form-campo">
                        <label for="actividadTiempoLiturgico">Tiempo litúrgico / color *</label>
                        <select id="actividadTiempoLiturgico" required>
                            ${opcionesTiempoLiturgico}
                        </select>
                        <small class="appcorus-ayuda-campo">Define el color de la celebración en el calendario.</small>
                    </div>

                    ${esAdminGeneralActividad ? `
                        <div class="admin-form-campo">
                            <label for="actividadCoroAsignado">Coro asignado *</label>
                            <select id="actividadCoroAsignado" required>
                                ${opcionesCoroAsignado}
                            </select>
                            <small class="appcorus-ayuda-campo">Todos los coros verán el evento. Esto solo indica quién canta o atiende la misa.</small>
                        </div>
                    ` : ""}
                </div>

                <div class="admin-form-campo">
                    <label for="actividadDescripcion">Nombre o descripción *</label>
                    <input id="actividadDescripcion" type="text" maxlength="150" placeholder="Ej. Misa dominical" required>
                </div>

                <div class="admin-form-campo">
                    <label for="actividadLugar">Lugar *</label>
                    <select id="actividadLugar" required>
                        <option value="">${catalogoLugaresDisponible ? "Selecciona un lugar" : "No se pudo cargar el catálogo de lugares"}</option>
                        ${opcionesLugar}
                    </select>
                    ${!catalogoLugaresDisponible ? `
                        <div class="appcorus-catalogo-aviso" role="alert">
                            <strong>No se cargaron las ubicaciones válidas.</strong>
                            <span>Recarga la pantalla. Si continúa igual, revisa el catálogo de ubicaciones antes de crear la actividad.</span>
                        </div>
                    ` : ""}
                </div>

                <div class="admin-form-campo">
                    <label for="actividadReferencia">Notas <small>Opcional</small></label>
                    <input id="actividadReferencia" type="text" maxlength="200" placeholder="Indicaciones o información adicional">
                </div>
            </section>

            <section id="actividadPaso2" class="appcorus-proceso-seccion appcorus-actividad-bloque" data-proceso-paso="2">
                <div class="appcorus-actividad-titulo-bloque">
                    <div><span>🎼</span><div><h3>Ensayos de preparación</h3><p>Agrega ninguno, uno o varios ensayos relacionados.</p></div></div>
                    <span class="appcorus-actividad-etiqueta">Opcional</span>
                </div>

                <div class="appcorus-actividad-opciones">
                    <label class="appcorus-actividad-opcion">
                        <input type="radio" name="actividadEnsayosModo" id="actividadSinEnsayos" value="no">
                        <span><strong>Sin ensayo</strong><small>Solo crear la celebración.</small></span>
                    </label>
                    <label class="appcorus-actividad-opcion">
                        <input type="radio" name="actividadEnsayosModo" id="actividadConEnsayos" value="si" checked>
                        <span><strong>Con ensayo(s)</strong><small>Quedarán dentro de la misma actividad.</small></span>
                    </label>
                </div>

                <div id="actividadZonaEnsayos" class="appcorus-actividad-subzona">
                    <div id="actividadListaEnsayos"></div>
                    <button id="btnActividadAgregarEnsayo" class="appcorus-actividad-btn-secundario" type="button">+ Agregar otro ensayo</button>
                    <div id="actividadAdvertenciaFecha" class="appcorus-actividad-advertencia" hidden>⚠️ Hay un ensayo programado después de la celebración.</div>
                </div>
            </section>

            <section id="actividadPaso3" class="appcorus-proceso-seccion appcorus-actividad-bloque" data-proceso-paso="3">
                <div class="appcorus-actividad-titulo-bloque">
                    <div><span>🎵</span><div><h3>Esquema</h3><p>El evento ya queda asociado automáticamente; no tendrás que seleccionarlo otra vez.</p></div></div>
                    <span class="appcorus-actividad-etiqueta">Integrado</span>
                </div>

                <div class="appcorus-actividad-opciones">
                    <label class="appcorus-actividad-opcion">
                        <input type="radio" name="actividadEsquemaModo" id="actividadEsquemaAhora" value="ahora" checked>
                        <span><strong>Preparar ahora</strong><small>Crear el esquema junto con la actividad.</small></span>
                    </label>
                    <label class="appcorus-actividad-opcion">
                        <input type="radio" name="actividadEsquemaModo" id="actividadEsquemaDespues" value="despues">
                        <span><strong>Prepararlo después</strong><small>La actividad quedará lista y el esquema pendiente.</small></span>
                    </label>
                </div>

                <div id="actividadBloqueEsquema" class="appcorus-actividad-esquema-box">
                    <div class="admin-form-fila">
                        <div class="admin-form-campo">
                            <label for="actividadTipoEsquema">Tipo de esquema *</label>
                            <select id="actividadTipoEsquema" required>
                                <option value="">Selecciona un tipo</option>
                                ${opcionesTipoEsquema}
                            </select>
                        </div>
                        <div class="admin-form-campo">
                            <label for="actividadDescripcionEsquema">Descripción *</label>
                            <input id="actividadDescripcionEsquema" type="text" maxlength="200" placeholder="Ej. Esquema Misa Dominical" required>
                        </div>
                    </div>

                    <div class="admin-form-campo">
                        <label for="actividadObservacionesEsquema">Observaciones <small>Opcional</small></label>
                        <input id="actividadObservacionesEsquema" type="text" maxlength="500" placeholder="Tonalidades o indicaciones para músicos">
                    </div>

                    <div class="appcorus-actividad-cantos-cabecera">
                        <strong>Cantos por momento</strong>
                        <small>${Array.isArray(archivos && archivos.archivos) ? archivos.archivos.length : 0} archivo(s) disponibles</small>
                    </div>
                    <details class="ac3945-mass-moments" open><summary>Momentos de la misa (opcional)</summary><div class="appcorus-actividad-momentos">${camposMomentos}</div></details>
                    ${appCorusExtrasMarkup3945()}
                </div>
            </section>

            <section id="actividadPaso4" class="appcorus-proceso-seccion appcorus-actividad-bloque" data-proceso-paso="4">
                <div class="appcorus-actividad-titulo-bloque">
                    <div><span>✓</span><div><h3>Revisión</h3><p>Comprueba qué va a crear AppCorus antes de guardar.</p></div></div>
                </div>

                <div class="appcorus-actividad-resumen">
                    <div class="appcorus-actividad-resumen-principal">
                        <strong id="actividadResumenTitulo">⛪ Celebración</strong>
                        <span id="actividadResumenFecha">📅 —</span>
                        <span id="actividadResumenLugar">📍 —</span>
                        <span id="actividadResumenLiturgia">🎨 —</span>
                        ${esAdminGeneralActividad ? `<span id="actividadResumenCoro">🎶 Coro asignado: Universal</span>` : ""}
                    </div>
                    <div class="appcorus-actividad-resumen-seccion">
                        <strong>🎼 Ensayos</strong>
                        <div id="actividadResumenEnsayos">Sin ensayos.</div>
                    </div>
                    <div class="appcorus-actividad-resumen-seccion appcorus-actividad-resumen-esquema">
                        <strong>🎵 Esquema</strong>
                        <div id="actividadResumenEsquema">Pendiente.</div>
                    </div>
                </div>

                <div id="actividadMensaje"></div>

                <div class="admin-form-acciones appcorus-actividad-acciones-finales">
                    <button id="btnCancelarNuevaActividad" type="button" class="admin-btn-cancelar">Cancelar</button>
                    <button id="btnGuardarNuevaActividad" type="submit" class="admin-btn-guardar">Crear actividad</button>
                </div>
            </section>

        </form>
    `;

    const selectTipoActividad = document.getElementById("actividadTipo");
    if (selectTipoActividad && !selectTipoActividad.value) {
        const misaDominical = Array.from(selectTipoActividad.options).find(
            opcion => normalizarTextoEsquema(opcion.value) === "misa dominical"
        );
        if (misaDominical) {
            selectTipoActividad.value = misaDominical.value;
        }
    }

    appCorusActividadEnsayoSecuencia = 0;
    appCorusActividadAgregarEnsayoUX(lugares);

    const fechaInput = document.getElementById("actividadFecha");
    if (fechaInput) fechaInput.value = appCorusFechaCapturaISO(fechaInicial);
    appCorusExtrasInicializar3945(document.getElementById("formNuevaActividadUX"));

    document.getElementById("btnActividadAgregarEnsayo")?.addEventListener("click", () => appCorusActividadAgregarEnsayoUX(appCorusCatalogoOrdenado(appCorusActividadDatos?.catalogos?.lugares || lugares)));
    document.getElementById("btnCancelarNuevaActividad")?.addEventListener("click", () => appCorus3949Cancelar("ensayos"));
    document.getElementById("formNuevaActividadUX")?.addEventListener("submit", event => {
        event.preventDefault();
        guardarNuevaActividadUX();
    });

    document.querySelectorAll('#formNuevaActividadUX input, #formNuevaActividadUX select, #formNuevaActividadUX textarea').forEach(control => {
        control.addEventListener("input", appCorusActividadActualizarUX);
        control.addEventListener("change", appCorusActividadActualizarUX);
    });

    document.getElementById("actividadDescripcion")?.addEventListener("input", () => {
        const esquema = document.getElementById("actividadDescripcionEsquema");
        if (esquema && !esquema.dataset.usuarioEdito) {
            esquema.value = "Esquema " + (document.getElementById("actividadDescripcion")?.value || "");
        }
        appCorusActividadActualizarUX();
    });
    document.getElementById("actividadDescripcionEsquema")?.addEventListener("input", event => {
        event.currentTarget.dataset.usuarioEdito = "1";
    });

    window.PlanCoro?.precargar(fechaInput);
    appCorusActividadActualizarUX();
}

function appCorusActividadAgregarEnsayoUX(lugares = []) {
    const lista = document.getElementById("actividadListaEnsayos");
    if (!lista) return;

    appCorusActividadEnsayoSecuencia++;
    const id = appCorusActividadEnsayoSecuencia;
    const opcionesLugar = appCorusCatalogoOrdenado(lugares).map(lugar => `<option value="${escaparHtml(lugar)}">${escaparHtml(lugar)}</option>`).join("");

    const card = document.createElement("div");
    card.className = "appcorus-actividad-ensayo-card";
    card.dataset.ensayoId = String(id);
    card.innerHTML = `
        <div class="appcorus-actividad-ensayo-cabecera">
            <strong>Ensayo</strong>
            <button type="button" class="appcorus-actividad-quitar">Quitar</button>
        </div>
        <div class="admin-form-fila">
            <div class="admin-form-campo">
                <label>Fecha *</label>
                <input class="actividad-ensayo-fecha" type="date" required>
            </div>
            <div class="admin-form-campo">
                <label>Hora *</label>
                <input class="actividad-ensayo-hora" type="time" value="19:00" required>
            </div>
        </div>
        <div class="admin-form-campo">
            <label>Lugar *</label>
            <select class="actividad-ensayo-lugar" required>
                <option value="">Selecciona un lugar</option>
                ${opcionesLugar}
            </select>
        </div>
        <div class="admin-form-campo">
            <label>Descripción <small>Opcional</small></label>
            <input class="actividad-ensayo-descripcion" type="text" maxlength="150" placeholder="Ej. Ensayo general de repertorio">
        </div>
    `;

    lista.appendChild(card);
    appCorusActividadRenumerarEnsayosUX();

    card.querySelector(".appcorus-actividad-quitar")?.addEventListener("click", () => {
        card.remove();
        appCorusActividadRenumerarEnsayosUX();
        appCorusActividadActualizarUX();
    });

    card.querySelectorAll("input,select").forEach(control => {
        control.addEventListener("input", appCorusActividadActualizarUX);
        control.addEventListener("change", appCorusActividadActualizarUX);
    });
}

function appCorusActividadRenumerarEnsayosUX() {
    document.querySelectorAll(".appcorus-actividad-ensayo-card").forEach((card, indice) => {
        const titulo = card.querySelector(".appcorus-actividad-ensayo-cabecera strong");
        if (titulo) titulo.textContent = `Ensayo ${indice + 1}`;
    });
}

function appCorusActividadEnsayosUX() {
    return Array.from(document.querySelectorAll(".appcorus-actividad-ensayo-card")).map(card => ({
        fecha: card.querySelector(".actividad-ensayo-fecha")?.value || "",
        hora: card.querySelector(".actividad-ensayo-hora")?.value || "",
        lugar: card.querySelector(".actividad-ensayo-lugar")?.value || "",
        descripcion: card.querySelector(".actividad-ensayo-descripcion")?.value.trim() || "",
        referencia: "Ensayo ligado a actividad",
        activo: true
    }));
}

function appCorusActividadDetallesEsquemaUX() {
    const detalles = [];
    document.querySelectorAll(".appcorus-actividad-momento").forEach(fila => {
        const input = fila.querySelector(".appcorus-actividad-canto-input");
        const canto = String(input?.value || input?.dataset?.cantoActual || "").trim();
        if (!canto) return;
        detalles.push({
            momento: fila.dataset.momento || "",
            canto,
            observaciones: fila.querySelector(".appcorus-actividad-canto-obs")?.value.trim() || "",
            idArchivo: String(input?.dataset?.idArchivoActual || "").trim()
        });
    });
    return appCorusNumerarDetalles3945(detalles);
}

function appCorusActividadEsquemaAhoraUX() {
    return !!document.getElementById("actividadEsquemaAhora")?.checked;
}

function appCorusActividadFormularioValidoUX() {
    const base = !!(
        document.getElementById("actividadFecha")?.value &&
        document.getElementById("actividadHora")?.value &&
        document.getElementById("actividadTipo")?.value &&
        document.getElementById("actividadTiempoLiturgico")?.value &&
        document.getElementById("actividadDescripcion")?.value.trim() &&
        document.getElementById("actividadLugar")?.value &&
        (
            !esAdministradorGeneral(adminUsuario) ||
            document.getElementById("actividadCoroAsignado")?.value
        )
    );

    const conEnsayos = !!document.getElementById("actividadConEnsayos")?.checked;
    const ensayos = conEnsayos ? appCorusActividadEnsayosUX() : [];
    const ensayosOk = !conEnsayos || (ensayos.length > 0 && ensayos.every(item => item.fecha && item.hora && item.lugar));

    const esquemaOk = !appCorusActividadEsquemaAhoraUX() || !!(
        document.getElementById("actividadTipoEsquema")?.value &&
        document.getElementById("actividadDescripcionEsquema")?.value.trim()
    );

    return base && ensayosOk && esquemaOk;
}

function appCorusActividadActualizarUX() {
    const zonaEnsayos = document.getElementById("actividadZonaEnsayos");
    const conEnsayos = !!document.getElementById("actividadConEnsayos")?.checked;
    if (zonaEnsayos) zonaEnsayos.style.display = conEnsayos ? "block" : "none";

    const bloqueEsquema = document.getElementById("actividadBloqueEsquema");
    if (bloqueEsquema) bloqueEsquema.style.display = appCorusActividadEsquemaAhoraUX() ? "block" : "none";

    const descripcion = document.getElementById("actividadDescripcion")?.value.trim() || document.getElementById("actividadTipo")?.value || "Celebración";
    const fecha = document.getElementById("actividadFecha")?.value || "";
    const hora = document.getElementById("actividadHora")?.value || "";
    const lugar = document.getElementById("actividadLugar")?.value || "";
    const tiempoLiturgico = document.getElementById("actividadTiempoLiturgico")?.value || "";
    const coroAsignadoSelect = document.getElementById("actividadCoroAsignado");
    const coroAsignadoNombre = coroAsignadoSelect
        ? String(coroAsignadoSelect.options[coroAsignadoSelect.selectedIndex]?.textContent || "Universal").trim()
        : "";

    const titulo = document.getElementById("actividadResumenTitulo");
    const resumenFecha = document.getElementById("actividadResumenFecha");
    const resumenLugar = document.getElementById("actividadResumenLugar");
    const resumenLiturgia = document.getElementById("actividadResumenLiturgia");
    const resumenCoro = document.getElementById("actividadResumenCoro");
    if (titulo) titulo.textContent = "⛪ " + descripcion;
    if (resumenFecha) resumenFecha.textContent = `📅 ${appCorusFechaVisualUX(fecha)}${hora ? " · " + hora : ""}`;
    if (resumenLugar) resumenLugar.textContent = "📍 " + (lugar || "Por definir");
    if (resumenLiturgia) resumenLiturgia.textContent = "🎨 " + (tiempoLiturgico || "Sin especificar");
    if (resumenCoro) resumenCoro.textContent = "🎶 Coro asignado: " + (coroAsignadoNombre || "Universal");

    const ensayos = conEnsayos ? appCorusActividadEnsayosUX() : [];
    const resumenEnsayos = document.getElementById("actividadResumenEnsayos");
    if (resumenEnsayos) {
        resumenEnsayos.innerHTML = ensayos.length
            ? ensayos.map((item, indice) => `<div>Ensayo ${indice+1}: ${escaparHtml(appCorusFechaVisualUX(item.fecha))}${item.hora ? " · " + escaparHtml(item.hora) : ""}${item.lugar ? " · " + escaparHtml(item.lugar) : ""}</div>`).join("")
            : "Sin ensayos asociados.";
    }

    const resumenEsquema = document.getElementById("actividadResumenEsquema");
    if (resumenEsquema) {
        resumenEsquema.textContent = appCorusActividadEsquemaAhoraUX()
            ? `${document.getElementById("actividadDescripcionEsquema")?.value.trim() || "Esquema"} · ${appCorusActividadDetallesEsquemaUX().length} canto(s) seleccionado(s)`
            : "Pendiente. Podrás prepararlo después desde la actividad.";
    }

    const advertencia = document.getElementById("actividadAdvertenciaFecha");
    if (advertencia) {
        advertencia.hidden = !ensayos.some(item => item.fecha && fecha && item.fecha > fecha);
    }

    const boton = document.getElementById("btnGuardarNuevaActividad");
    if (boton && !boton.dataset.guardando) {
        // UX: nunca dejamos el botón gris sin explicar el motivo.
        // El usuario puede intentar crear y AppCorus le indica exactamente qué falta.
        boton.disabled = boton.dataset.actividadCreada==="1";
    }

    const tipoEsquemaControl = document.getElementById("actividadTipoEsquema");
    const descripcionEsquemaControl = document.getElementById("actividadDescripcionEsquema");
    const esquemaActivo = appCorusActividadEsquemaAhoraUX();
    if (tipoEsquemaControl) tipoEsquemaControl.required = esquemaActivo;
    if (descripcionEsquemaControl) descripcionEsquemaControl.required = esquemaActivo;

    document.querySelectorAll(".appcorus-actividad-ensayo-card").forEach(card => {
        card.querySelectorAll(".actividad-ensayo-fecha,.actividad-ensayo-hora,.actividad-ensayo-lugar").forEach(control => {
            control.required = conEnsayos;
        });
    });
}

function appCorusFechaVisualUX(fecha) {
    if (!fecha) return "—";
    const partes = String(fecha).split("-");
    if (partes.length !== 3) return fecha;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

async function guardarNuevaActividadUX() {
    if (!appCorus3949EsAdmin()) { alert("Tu sesión no tiene permiso para guardar cambios."); return; }
    const contextoCaptura = appCorus3949Contexto;
    if (contextoCaptura && !appCorus3949Vigente(contextoCaptura)) return;

    if (!appCorusActividadFormularioValidoUX()) {
        const formulario = document.getElementById("formNuevaActividadUX");
        if (formulario && typeof appCorusUXValidarFormularioIntuitivo === "function") {
            appCorusUXValidarFormularioIntuitivo(formulario, true);
        } else {
            const mensaje = document.getElementById("actividadMensaje");
            if (mensaje) mensaje.innerHTML = `<div class="admin-error">Faltan datos obligatorios. Revisa los campos marcados.</div>`;
        }
        return;
    }

    const boton = document.getElementById("btnGuardarNuevaActividad");
    const mensaje = document.getElementById("actividadMensaje");
    if(boton?.dataset.actividadCreada==="1")return;
    if (boton) {
        boton.dataset.guardando = "1";
        boton.disabled = true;
        boton.textContent = "Creando actividad...";
    }
    if (mensaje) mensaje.innerHTML = `<div class="admin-validando">Creando celebración y ensayos...</div>`;

    let actividadCreada = null;

    try {
        const detallesPrevios=appCorusActividadEsquemaAhoraUX()?appCorusActividadDetallesEsquemaUX():[];
        await appCorusVerificarCatalogoExtras3946(detallesPrevios);
        const conEnsayos = !!document.getElementById("actividadConEnsayos")?.checked;
        const actividad = {
            modo: "CELEBRACION",
            coroAsignado: esAdministradorGeneral(adminUsuario)
                ? (document.getElementById("actividadCoroAsignado")?.value || "UNIVERSAL")
                : String(adminUsuario?.idCoro || "").trim(),
            celebracion: {
                fecha: document.getElementById("actividadFecha")?.value || "",
                hora: document.getElementById("actividadHora")?.value || "",
                tipo: document.getElementById("actividadTipo")?.value || "",
                tiempoLiturgico: document.getElementById("actividadTiempoLiturgico")?.value || "",
                descripcion: document.getElementById("actividadDescripcion")?.value.trim() || "",
                lugar: document.getElementById("actividadLugar")?.value || "",
                referencia: document.getElementById("actividadReferencia")?.value.trim() || "",
                activo: true
            },
            ensayos: conEnsayos ? appCorusActividadEnsayosUX() : []
        };

        const respuestaActividad = await fetch(URL_API, {
            method: "POST",
            body: JSON.stringify({
                accion: "crearActividad",
                credential: adminCredential,
                actividad
            })
        });
        actividadCreada = await respuestaActividad.json();
        if (!actividadCreada.ok) throw new Error(actividadCreada.error || "No fue posible crear la actividad.");
        if(boton)boton.dataset.actividadCreada="1";

        let esquemaCreado = null;
        if (appCorusActividadEsquemaAhoraUX()) {
            if (mensaje) mensaje.innerHTML = `<div class="admin-validando">Actividad creada. Guardando esquema...</div>`;
            const respuestaEsquema = await fetch(URL_API, {
                method: "POST",
                body: JSON.stringify({
                    accion: "crearEsquema",
                    credential: adminCredential,
                    esquema: {
                        tipoEsquema: document.getElementById("actividadTipoEsquema")?.value || "",
                        descripcion: document.getElementById("actividadDescripcionEsquema")?.value.trim() || "",
                        observaciones: document.getElementById("actividadObservacionesEsquema")?.value.trim() || "",
                        idEventoCelebracion: actividadCreada.idEventoCelebracion || "",
                        idsEventosEnsayo: actividadCreada.idsEnsayos || [],
                        detalles: detallesPrevios
                    }
                })
            });
            esquemaCreado = await respuestaEsquema.json();
            if (!esquemaCreado.ok) throw new Error(esquemaCreado.error || "La actividad se creó, pero no fue posible crear el esquema.");
            const detallesGuardados=detallesPrevios;
            if(detallesGuardados.some(d=>appCorusNumeroCantoAdicional(d.momento))){
                try {
                    const reales=esquemaCreado.confirmacionCantosAdicionales?null:await obtenerDatosAdminEsquemas(true);
                    esquemaCreado.extrasNoConfirmados=!appCorusConfirmarExtras3945(reales,esquemaCreado,detallesGuardados,actividadCreada.idEventoCelebracion,document.getElementById("actividadDescripcionEsquema")?.value.trim());
                } catch(_) {esquemaCreado.extrasNoConfirmados=true;}
            }
        }

        invalidarDatosApp();
        invalidarDatosAdminEsquemas();

        if (esquemaCreado?.extrasNoConfirmados) {
            if(mensaje)mensaje.innerHTML='<div class="admin-error">Actividad guardada. '+appCorusMensajeExtras3947(esquemaCreado,detallesPrevios,false)+'</div>';
            if(boton){boton.textContent="Actividad creada";boton.disabled=true;}
            return;
        }
        if (mensaje) {
            mensaje.innerHTML = `<div class="admin-exito">✅ Actividad creada correctamente.${esquemaCreado ? " El esquema quedó asociado automáticamente."+appCorusMensajeExtras3947(esquemaCreado,detallesPrevios,true) : " El esquema quedó pendiente."}</div>`;
        }
        if (boton) boton.textContent = "Actividad creada ✓";

        if (await appCorus3949Finalizar(contextoCaptura, {fecha:actividad.celebracion.fecha, mensaje:"Actividad creada correctamente."+(esquemaCreado ? " Esquema asociado." : " Esquema pendiente.")})) return;
        setTimeout(() => abrirAdminEventos(), 900);

    } catch(error) {
        console.error("Error creando actividad integrada:", error);

        const textoError = error.message || "No fue posible crear la actividad.";
        const errorContextual = await appCorusActividadManejarErrorBackendUX(textoError);

        if (!errorContextual && mensaje) {
            mensaje.innerHTML = `<div class="admin-error">${escaparHtml(textoError)}${actividadCreada && actividadCreada.ok ? "<br><small>La celebración sí alcanzó a guardarse. Revisa Eventos antes de volver a intentar.</small>" : ""}</div>`;
        }
        if (boton) {
            boton.textContent = actividadCreada?.ok?"Actividad creada":"Crear actividad";
            boton.disabled = !!actividadCreada?.ok;
        }
    } finally {
        if (boton) delete boton.dataset.guardando;
        appCorusActividadActualizarUX();
    }
}


// ======================================================
// NUEVO EVENTO
// ======================================================

async function abrirFormularioNuevoEvento(
    datosPrecargados = null
) {
    if (!appCorus3949EsAdmin()) { alert("Tu sesión no tiene permisos de edición."); return; }

    if (
        !adminUsuario ||
        !adminCredential
    ) {

        abrirAccesoAdministracion();


        return;

    }


    const seccion =
        document.getElementById(
            "administracion"
        );


    if (
        !seccion
    ) {

        return;

    }


    seccion.innerHTML = `

        <div class="admin-formulario-evento">

            <button
                id="btnVolverEventos"
                class="admin-volver"
                type="button">

                ${appCorus3949EtiquetaVolver("ensayos", "← Eventos")}

            </button>


            <div class="admin-formulario-encabezado">

                <div class="admin-formulario-icono">
                    📅
                </div>

                <div>

                    <h2>
                        Nuevo evento
                    </h2>

                    <p>
                        ${
                            esAdministradorGeneral(
                                adminUsuario
                            )
                                ? "Evento global · visible para todos los coros"
                                : escaparHtml(
                                    adminUsuario.nombreCoro ||
                                    ""
                                )
                        }
                    </p>

                </div>

            </div>


            <div id="adminFormularioContenido">

                <div class="admin-validando">

                    Cargando formulario...

                </div>

            </div>

        </div>

    `;


    document
        .getElementById(
            "btnVolverEventos"
        )
        ?.addEventListener(

            "click",

            () =>
                appCorus3949Cancelar("ensayos")

        );


    try {

        // ======================================
        // USA LOS MISMOS DATOS DEL FETCH INICIAL
        // ======================================

        const data =
            datosPrecargados ||
            await obtenerDatosApp();


        const catalogos =
            data.catalogos ||
            {};


        const tiposEvento =
            appCorusCatalogoOrdenado(catalogos.tiposEvento);


        const lugares =
            appCorusCatalogoOrdenado(catalogos.lugares);


        if (
            tiposEvento.length ===
            0
        ) {

            throw new Error(
                "No existen tipos de evento en el catálogo."
            );

        }


        const corosDisponibles =
            esAdministradorGeneral(adminUsuario)
                ? await obtenerCorosDisponibles().catch(() => [])
                : [];

        renderizarFormularioNuevoEvento(
            tiposEvento,
            lugares,
            corosDisponibles
        );


    } catch(error) {

        console.error(
            "Error cargando formulario:",
            error
        );


        const contenido =
            document.getElementById(
                "adminFormularioContenido"
            );


        if (contenido) {

            contenido.innerHTML = `

                <div class="admin-error">

                    No fue posible cargar los catálogos.

                </div>

            `;

        }

    }

}


// ======================================================
// RENDER NUEVO EVENTO
// ======================================================

function renderizarFormularioNuevoEvento(
    tiposEvento,
    lugares,
    corosDisponibles = []
) {

    const contenido =
        document.getElementById(
            "adminFormularioContenido"
        );


    if (
        !contenido
    ) {

        return;

    }


    const opcionesTipo =
        tiposEvento
            .map(
                tipo => `

                    <option
                        value="${escaparHtml(tipo)}">

                        ${escaparHtml(tipo)}

                    </option>

                `
            )
            .join("");


    const opcionesLugar =
        lugares
            .map(
                lugar => `

                    <option
                        value="${escaparHtml(lugar)}">

                        ${escaparHtml(lugar)}

                    </option>

                `
            )
            .join("");


    const opcionesTiempoLiturgico =
        appCorusOpcionesTiempoLiturgicoEvento();

    const opcionesCoroAsignado =
        appCorusOpcionesCoroAsignadoEvento(
            corosDisponibles
        );

    const esAdminGeneralEvento =
        esAdministradorGeneral(
            adminUsuario
        );


    contenido.innerHTML = `

        <form
            id="formNuevoEvento"
            class="admin-evento-form">

            <nav class="appcorus-proceso" data-appcorus-proceso aria-label="Progreso del evento">
                <button type="button" class="appcorus-proceso-paso activo" data-target="eventoPaso1">
                    <span>1</span><div><strong>Cuándo</strong><small>Fecha, hora y tipo</small></div>
                </button>
                <button type="button" class="appcorus-proceso-paso" data-target="eventoPaso2">
                    <span>2</span><div><strong>Detalles</strong><small>Descripción y lugar</small></div>
                </button>
                <button type="button" class="appcorus-proceso-paso" data-target="eventoPaso3">
                    <span>3</span><div><strong>Revisar</strong><small>Guardar</small></div>
                </button>
            </nav>

            <section id="eventoPaso1" class="appcorus-proceso-seccion" data-proceso-paso="1">

            <div class="admin-form-fila">


                <div class="admin-form-campo">

                    <label for="eventoFecha">
                        Fecha *
                    </label>

                    <input
                        type="date"
                        id="eventoFecha"
                        required>

                </div>


                <div class="admin-form-campo">

                    <label for="eventoHora">
                        Hora *
                    </label>

                    <input
                        type="time"
                        id="eventoHora"
                        required>

                </div>


            </div>


            <div class="admin-form-campo">

                <label for="eventoTipo">
                    Tipo de evento *
                </label>


                <select
                    id="eventoTipo"
                    required>

                    <option value="">
                        Selecciona un tipo
                    </option>

                    ${opcionesTipo}

                </select>

            </div>

            <div class="admin-form-fila">
                <div class="admin-form-campo">
                    <label for="eventoTiempoLiturgico">Tiempo litúrgico / color *</label>
                    <select id="eventoTiempoLiturgico" required>
                        ${opcionesTiempoLiturgico}
                    </select>
                </div>

                ${esAdminGeneralEvento ? `
                    <div class="admin-form-campo">
                        <label for="eventoCoroAsignado">Coro asignado *</label>
                        <select id="eventoCoroAsignado" required>
                            ${opcionesCoroAsignado}
                        </select>
                        <small class="appcorus-ayuda-campo">El evento seguirá siendo visible para todos los coros.</small>
                    </div>
                ` : ""}
            </div>


            </section>

            <section id="eventoPaso2" class="appcorus-proceso-seccion" data-proceso-paso="2">

            <div class="admin-form-campo">

                <label for="eventoDescripcion">
                    Descripción *
                </label>

                <input
                    type="text"
                    id="eventoDescripcion"
                    maxlength="150"
                    placeholder="Ej. Ensayo Coro Nueva Alianza"
                    required>

            </div>


            <div class="admin-form-campo">

                <label for="eventoLugar">
                    Lugar
                </label>


                <select id="eventoLugar">

                    <option value="">
                        Sin lugar / Por definir
                    </option>

                    ${opcionesLugar}

                    <option value="__NUEVO_LUGAR__">
                        ➕ Agregar nueva ubicación...
                    </option>

                </select>


                <div
                    id="contenedorNuevoLugar"
                    class="admin-nuevo-lugar-box"
                    style="display:none;">


                    <label for="nuevoLugarNombre">

                        Nueva ubicación

                    </label>


                    <div class="admin-nuevo-lugar-fila">

                        <input
                            type="text"
                            id="nuevoLugarNombre"
                            maxlength="120"
                            placeholder="Ej. Casa de Juan">


                        <button
                            type="button"
                            id="btnAgregarNuevoLugar"
                            class="admin-btn-agregar-lugar">

                            Agregar ubicación

                        </button>

                    </div>


                    <small>

                        La ubicación quedará disponible
                        para futuros eventos.

                    </small>


                    <div id="mensajeNuevoLugar">
                    </div>

                </div>

            </div>


            <div class="admin-form-campo">

                <label for="eventoReferencia">
                    Notas / referencia
                </label>

                <input
                    type="text"
                    id="eventoReferencia"
                    maxlength="200"
                    placeholder="Información adicional opcional">

            </div>


            <label class="admin-form-activo">

                <div>

                    <strong>
                        Evento activo
                    </strong>

                    <small>
                        Se mostrará en AppCorus
                    </small>

                </div>


                <input
                    type="checkbox"
                    id="eventoActivo"
                    checked>

            </label>


            </section>

            <section id="eventoPaso3" class="appcorus-proceso-seccion" data-proceso-paso="3">

            <div id="adminFormMensaje">
            </div>


            <div class="admin-form-acciones">


                <button
                    type="button"
                    id="btnCancelarEvento"
                    class="admin-btn-cancelar">

                    Cancelar

                </button>


                <button
                    type="submit"
                    id="btnGuardarEvento"
                    class="admin-btn-guardar">

                    Guardar evento

                </button>


            </div>

            </section>

        </form>

    `;


    document
        .getElementById(
            "formNuevoEvento"
        )
        ?.addEventListener(

            "submit",

            evento => {

                evento.preventDefault();

                guardarNuevoEvento();

            }

        );


    document
        .getElementById(
            "btnCancelarEvento"
        )
        ?.addEventListener(

            "click",

            () =>
                appCorus3949Cancelar("ensayos")

        );


    const selectLugar =
        document.getElementById(
            "eventoLugar"
        );


    const contenedorNuevoLugar =
        document.getElementById(
            "contenedorNuevoLugar"
        );


    selectLugar
        ?.addEventListener(

            "change",

            () => {

                if (
                    selectLugar.value ===
                    "__NUEVO_LUGAR__"
                ) {

                    contenedorNuevoLugar
                        .style
                        .display =
                            "block";


                    setTimeout(
                        () =>
                            document
                                .getElementById(
                                    "nuevoLugarNombre"
                                )
                                ?.focus(),
                        50
                    );

                } else {

                    contenedorNuevoLugar
                        .style
                        .display =
                            "none";

                }

            }

        );


    document
        .getElementById(
            "btnAgregarNuevoLugar"
        )
        ?.addEventListener(

            "click",

            guardarNuevaUbicacion

        );

}


// ======================================================
// GUARDAR NUEVA UBICACIÓN
// ======================================================

async function guardarNuevaUbicacion() {

    if (
        !adminCredential
    ) {

        abrirAccesoAdministracion();


        return;

    }


    const input =
        document.getElementById(
            "nuevoLugarNombre"
        );


    const boton =
        document.getElementById(
            "btnAgregarNuevoLugar"
        );


    const mensaje =
        document.getElementById(
            "mensajeNuevoLugar"
        );


    const select =
        document.getElementById(
            "eventoLugar"
        );


    const contenedor =
        document.getElementById(
            "contenedorNuevoLugar"
        );


    const lugar =
        input
            ?.value
            .trim();


    if (
        !lugar
    ) {

        mensaje.innerHTML = `

            <div class="admin-error">

                Escribe el nombre de la ubicación.

            </div>

        `;


        input?.focus();


        return;

    }


    boton.disabled =
        true;


    boton.textContent =
        "Agregando...";


    mensaje.innerHTML = `

        <div class="admin-validando">

            Guardando ubicación...

        </div>

    `;


    try {

        const respuesta =
            await fetch(

                URL_API,

                {

                    method:
                        "POST",

                    body:
                        JSON.stringify({

                            accion:
                                "crearLugar",

                            credential:
                                adminCredential,

                            lugar:
                                lugar

                        })

                }

            );


        const resultado =
            await respuesta.json();


        if (
            !resultado.ok
        ) {

            throw new Error(
                resultado.error ||
                "No fue posible agregar la ubicación."
            );

        }


        const nombreLugar =
            String(
                resultado.lugar ||
                lugar
            )
            .trim();


        let opcion =
            Array
                .from(
                    select.options
                )
                .find(
                    item =>
                        item.value ===
                        nombreLugar
                );


        if (
            !opcion
        ) {

            opcion =
                document.createElement(
                    "option"
                );


            opcion.value =
                nombreLugar;


            opcion.textContent =
                nombreLugar;


            const opcionNueva =
                Array
                    .from(
                        select.options
                    )
                    .find(
                        item =>
                            item.value ===
                            "__NUEVO_LUGAR__"
                    );


            select.insertBefore(
                opcion,
                opcionNueva ||
                null
            );

        }


        select.value =
            nombreLugar;


        contenedor.style.display =
            "none";


        input.value =
            "";


        mensaje.innerHTML =
            "";


        // ======================================
        // ACTUALIZAMOS EL CACHÉ LOCAL
        // SIN VOLVER A CONSULTAR GOOGLE
        // ======================================

        if (
            appDataCache &&
            appDataCache.catalogos
        ) {

            if (
                !Array.isArray(
                    appDataCache
                        .catalogos
                        .lugares
                )
            ) {

                appDataCache
                    .catalogos
                    .lugares =
                        [];

            }


            if (
                !appDataCache
                    .catalogos
                    .lugares
                    .includes(
                        nombreLugar
                    )
            ) {

                appDataCache
                    .catalogos
                    .lugares
                    .push(
                        nombreLugar
                    );

            }

        }


        mostrarMensajeFormulario(

            resultado.existente

                ? "La ubicación ya existía y fue seleccionada."

                : "Ubicación agregada correctamente.",

            "exito"

        );


    } catch(error) {

        console.error(
            "Error agregando ubicación:",
            error
        );


        mensaje.innerHTML = `

            <div class="admin-error">

                ${
                    escaparHtml(
                        error.message
                    )
                }

            </div>

        `;


    } finally {

        boton.disabled =
            false;


        boton.textContent =
            "Agregar ubicación";

    }

}


// ======================================================
// GUARDAR EVENTO
// ======================================================

async function guardarNuevoEvento() {
    if (!appCorus3949EsAdmin()) { alert("Tu sesión no tiene permiso para guardar cambios."); return; }
    const contextoCaptura = appCorus3949Contexto;
    if (contextoCaptura && !appCorus3949Vigente(contextoCaptura)) return;


    const fecha =
        document
            .getElementById(
                "eventoFecha"
            )
            ?.value;


    const hora =
        document
            .getElementById(
                "eventoHora"
            )
            ?.value;


    const tipo =
        document
            .getElementById(
                "eventoTipo"
            )
            ?.value
            .trim();


    const descripcion =
        document
            .getElementById(
                "eventoDescripcion"
            )
            ?.value
            .trim();


    const lugar =
        document
            .getElementById(
                "eventoLugar"
            )
            ?.value
            .trim();


    const referencia =
        document
            .getElementById(
                "eventoReferencia"
            )
            ?.value
            .trim();


    const tiempoLiturgico =
        document
            .getElementById(
                "eventoTiempoLiturgico"
            )
            ?.value || "";


    const coroAsignado =
        esAdministradorGeneral(adminUsuario)
            ? (document.getElementById("eventoCoroAsignado")?.value || "UNIVERSAL")
            : String(adminUsuario?.idCoro || "").trim();


    const activo =
        document
            .getElementById(
                "eventoActivo"
            )
            ?.checked;


    const boton =
        document.getElementById(
            "btnGuardarEvento"
        );


    if (
        !fecha
    ) {

        mostrarMensajeFormulario(
            "Selecciona la fecha.",
            "error"
        );


        return;

    }


    if (
        !hora
    ) {

        mostrarMensajeFormulario(
            "Selecciona la hora.",
            "error"
        );


        return;

    }


    if (
        !tipo
    ) {

        mostrarMensajeFormulario(
            "Selecciona el tipo de evento.",
            "error"
        );


        return;

    }


    if (
        !tiempoLiturgico
    ) {

        mostrarMensajeFormulario(
            "Selecciona el tiempo litúrgico o No aplica.",
            "error"
        );

        return;

    }


    if (
        !descripcion
    ) {

        mostrarMensajeFormulario(
            "Escribe la descripción del evento.",
            "error"
        );


        return;

    }


    if (
        lugar ===
        "__NUEVO_LUGAR__"
    ) {

        mostrarMensajeFormulario(
            "Primero agrega la nueva ubicación.",
            "error"
        );


        return;

    }


    boton.disabled =
        true;


    boton.textContent =
        "Guardando...";


    mostrarMensajeFormulario(
        "Guardando evento...",
        "validando"
    );


    try {

        const respuesta =
            await fetch(

                URL_API,

                {

                    method:
                        "POST",

                    body:
                        JSON.stringify({

                            accion:
                                "crearEvento",

                            credential:
                                adminCredential,

                            evento: {

                                fecha,
                                hora,
                                tipo,
                                tiempoLiturgico,
                                coroAsignado,
                                descripcion,
                                lugar,
                                referencia,
                                activo

                            }

                        })

                }

            );


        const resultado =
            await respuesta.json();


        if (
            !resultado.ok
        ) {

            throw new Error(
                resultado.error ||
                "No fue posible guardar el evento."
            );

        }


        // ======================================
        // INVALIDAR CACHÉ ADMIN DE ESQUEMAS
        // El evento puede aparecer en sus tarjetas/selects
        // ======================================

        invalidarDatosAdminEsquemas();


        // ======================================
        // UNA SOLA RECARGA DESDE LA API
        // ======================================

        const data =
            await refrescarDatosApp();


        // ======================================
        // RENDERIZAMOS TODO DESDE EL MISMO JSON
        // SIN MÁS FETCH
        // ======================================

        cargarInicio(
            data
        );


        cargarCalendario(
            data
        );


        cargarEsquemas(
            data
        );


        if (await appCorus3949Finalizar(contextoCaptura, {data,fecha,mensaje:"Evento creado correctamente."})) return;
        await abrirAdminEventos(
            data
        );


        const pantalla =
            document.querySelector(
                ".admin-eventos"
            );


        if (
            pantalla
        ) {

            pantalla.insertAdjacentHTML(

                "afterbegin",

                `

                    <div class="admin-exito">

                        ✅ Evento creado correctamente.

                        ${
                            resultado.idEvento
                                ? `
                                    <small>
                                        ${
                                            escaparHtml(
                                                resultado.idEvento
                                            )
                                        }
                                    </small>
                                `
                                : ""
                        }

                    </div>

                `

            );

        }



        if(resultado.idEvento && !normalizarTextoEsquema(tipo).includes("ensayo") && pantalla){
            const btn=document.createElement("button");
            btn.type="button";btn.className="ac3945-extra-add";btn.textContent="＋ Agregar cantos al evento";
            pantalla.querySelector(".admin-exito")?.appendChild(btn);
            btn.addEventListener("click",async()=>{
                await appCorusCalendarioCrearEsquema(String(resultado.idEvento));
                const grupo=document.querySelector("#formNuevoEsquema .ac3945-mass-moments");
                if(grupo&&!normalizarTextoEsquema(tipo).includes("misa"))grupo.open=false;
            });
        }

    } catch(error) {

        console.error(
            "Error guardando evento:",
            error
        );


        mostrarMensajeFormulario(

            error.message ||
            "No fue posible guardar el evento.",

            "error"

        );


        boton.disabled =
            false;


        boton.textContent =
            "Guardar evento";

    }

}


// ======================================================
// MENSAJES FORMULARIO
// ======================================================

function mostrarMensajeFormulario(
    texto,
    tipo = "exito"
) {

    const mensaje =
        document.getElementById(
            "adminFormMensaje"
        );


    if (
        !mensaje
    ) {

        return;

    }


    let clase =
        "admin-exito";


    if (
        tipo === "error"
    ) {

        clase =
            "admin-error";

        appCorusUXAplicarErrorBackendFormulario(
            document.getElementById("formNuevoEvento"),
            texto,
            true
        );

    }


    if (
        tipo === "validando"
    ) {

        clase =
            "admin-validando";

    }


    mensaje.innerHTML = `

        <div class="${clase}">

            ${escaparHtml(texto)}

        </div>

    `;

}


// ======================================================
// EDITAR EVENTO
// APPCORUS V3.3
// ======================================================

async function editarEventoAdmin(
    idEvento
) {
    if (!appCorus3949EsAdmin()) { alert("Tu sesión no tiene permisos de edición."); return; }
    const rutaCaptura = appCorus3949Contexto;

    if (
        !adminUsuario ||
        !adminCredential
    ) {

        abrirAccesoAdministracion();

        return;

    }


    try {

        const data =
            await obtenerDatosApp();


        const eventos =
            Array.isArray(
                data.eventos
            )
                ? data.eventos
                : [];


        const evento =
            eventos.find(
                item =>
                    String(
                        item.idEvento
                    ) ===
                    String(
                        idEvento
                    )
            );


        if (!evento) {

            alert(
                "No fue posible encontrar el evento."
            );

            return;

        }


        const corosDisponibles =
            esAdministradorGeneral(adminUsuario)
                ? await obtenerCorosDisponibles().catch(() => [])
                : [];

        if (rutaCaptura && !appCorus3949Vigente(rutaCaptura)) return;
        abrirFormularioEditarEvento(
            evento,
            { ...data, corosDisponibles }
        );


    } catch(error) {

        console.error(
            "Error buscando evento:",
            error
        );


        alert(
            "No fue posible cargar el evento."
        );

    }

}

// ======================================================
// ELIMINAR / DESACTIVAR EVENTO
// APPCORUS V3.3
// ======================================================

async function eliminarEventoAdmin(
    idEvento
) {

    if (
        !adminUsuario ||
        !adminCredential
    ) {

        abrirAccesoAdministracion();

        return;

    }


    try {

        // ==========================================
        // OBTENER EVENTO DESDE CACHÉ
        // ==========================================

        const data =
            await obtenerDatosApp();


        const eventos =
            Array.isArray(
                data.eventos
            )
                ? data.eventos
                : [];


        const evento =
            eventos.find(
                item =>
                    String(
                        item.idEvento
                    ) ===
                    String(
                        idEvento
                    )
            );


        if (!evento) {

            alert(
                "No fue posible encontrar el evento."
            );

            return;

        }


        // ==========================================
        // CONFIRMACIÓN
        // ==========================================

        const confirmar =
            window.confirm(

                `¿Eliminar el evento?\n\n` +

                `${evento.titulo || evento.tipo}\n` +

                `${evento.fecha || ""} · ${evento.hora || ""}\n\n` +

                `El evento dejará de mostrarse en AppCorus.`

            );


        if (!confirmar) {

            return;

        }


        // ==========================================
        // DESACTIVAR MEDIANTE editarEvento
        // ==========================================

        const respuesta =
            await fetch(

                URL_API,

                {

                    method:
                        "POST",

                    body:
                        JSON.stringify({

                            accion:
                                "editarEvento",

                            credential:
                                adminCredential,

                            evento: {

                                idEvento:
                                    evento.idEvento,

                                fecha:
                                    evento.fechaISO,

                                hora:
                                    String(
                                        evento.hora ||
                                        ""
                                    ).substring(
                                        0,
                                        5
                                    ),

                                tipo:
                                    evento.tipo,

                                descripcion:
                                    evento.titulo ||
                                    evento.tipo,

                                lugar:
                                    evento.lugar ||
                                    "",

                                referencia:
                                    evento.referencia ||
                                    "",

                                activo:
                                    false

                            }

                        })

                }

            );


        const resultado =
            await respuesta.json();


        if (!resultado.ok) {

            throw new Error(

                resultado.error ||
                "No fue posible eliminar el evento."

            );

        }


        // ==========================================
        // INVALIDAR CACHÉ ADMIN DE ESQUEMAS
        // El evento puede estar relacionado a un esquema
        // ==========================================

        invalidarDatosAdminEsquemas();


        // ==========================================
        // UNA SOLA RECARGA DE DATOS
        // ==========================================

        const datosActualizados =
            await refrescarDatosApp();


        // ==========================================
        // ACTUALIZAR APP
        // ==========================================

        renderizarInicio(
            datosActualizados
        );


        renderizarCalendario(
            datosActualizados
        );


        renderizarEsquemas(
            datosActualizados
        );


        await abrirAdminEventos(
            datosActualizados
        );


        // ==========================================
        // MENSAJE
        // ==========================================

        const pantalla =
            document.querySelector(
                ".admin-eventos"
            );


        if (pantalla) {

            pantalla.insertAdjacentHTML(

                "afterbegin",

                `

                    <div class="admin-exito">

                        ✅ Evento eliminado correctamente.

                    </div>

                `

            );

        }


    } catch(error) {

        console.error(
            "Error eliminando evento:",
            error
        );


        alert(

            error.message ||
            "No fue posible eliminar el evento."

        );

    }

}


// ======================================================
// FORMULARIO EDITAR EVENTO
// ======================================================

function abrirFormularioEditarEvento(
    evento,
    data
) {

    const seccion =
        document.getElementById(
            "administracion"
        );


    if (!seccion) {

        return;

    }


    const catalogos =
        data.catalogos ||
        {};


    const tiposEvento =
        appCorusCatalogoOrdenado(catalogos.tiposEvento, "", [evento.tipo]);


    const lugares =
        appCorusCatalogoOrdenado(catalogos.lugares, "", [evento.lugar]);


    const opcionesTipo =
        tiposEvento
            .map(
                tipo => {

                    const seleccionado =
                        tipo === evento.tipo
                            ? "selected"
                            : "";


                    return `

                        <option
                            value="${escaparHtml(tipo)}"
                            ${seleccionado}>

                            ${escaparHtml(tipo)}

                        </option>

                    `;

                }
            )
            .join("");


    const opcionesLugar =
        lugares
            .map(
                lugar => {

                    const seleccionado =
                        lugar === evento.lugar
                            ? "selected"
                            : "";


                    return `

                        <option
                            value="${escaparHtml(lugar)}"
                            ${seleccionado}>

                            ${escaparHtml(lugar)}

                        </option>

                    `;

                }
            )
            .join("");


    const opcionesTiempoLiturgico =
        appCorusOpcionesTiempoLiturgicoEvento(
            evento.tiempoLiturgico || ""
        );

    const opcionesCoroAsignado =
        appCorusOpcionesCoroAsignadoEvento(
            data.corosDisponibles || [],
            evento.coroAsignado || "UNIVERSAL"
        );

    const esAdminGeneralEvento =
        esAdministradorGeneral(
            adminUsuario
        );


    seccion.innerHTML = `

        <div class="admin-formulario-evento">


            <button
                id="btnVolverEventosEditar"
                class="admin-volver"
                type="button">

                ${appCorus3949EtiquetaVolver("ensayos", "← Eventos")}

            </button>


            <div class="admin-formulario-encabezado">

                <div class="admin-formulario-icono">
                    ✏️
                </div>


                <div>

                    <h2>
                        Editar evento
                    </h2>

                    <p>
                        ${escaparHtml(evento.idEvento)}
                    </p>

                </div>

            </div>


            <form
                id="formEditarEvento"
                class="admin-evento-form">


                <!-- FECHA Y HORA -->

                <div class="admin-form-fila">


                    <div class="admin-form-campo">

                        <label for="editarEventoFecha">
                            Fecha *
                        </label>

                        <input
                            type="date"
                            id="editarEventoFecha"
                            value="${escaparHtml(evento.fechaISO)}"
                            required>

                    </div>


                    <div class="admin-form-campo">

                        <label for="editarEventoHora">
                            Hora *
                        </label>

                        <input
                            type="time"
                            id="editarEventoHora"
                            value="${escaparHtml(
                                String(
                                    evento.hora || ""
                                ).substring(
                                    0,
                                    5
                                )
                            )}"
                            required>

                    </div>


                </div>


                <!-- TIPO -->

                <div class="admin-form-campo">

                    <label for="editarEventoTipo">
                        Tipo de evento *
                    </label>

                    <select
                        id="editarEventoTipo"
                        required>

                        ${opcionesTipo}

                    </select>

                </div>


                <div class="admin-form-fila">
                    <div class="admin-form-campo">
                        <label for="editarEventoTiempoLiturgico">Tiempo litúrgico / color *</label>
                        <select id="editarEventoTiempoLiturgico" required>
                            ${opcionesTiempoLiturgico}
                        </select>
                    </div>

                    ${esAdminGeneralEvento ? `
                        <div class="admin-form-campo">
                            <label for="editarEventoCoroAsignado">Coro asignado *</label>
                            <select id="editarEventoCoroAsignado" required>
                                ${opcionesCoroAsignado}
                            </select>
                            <small class="appcorus-ayuda-campo">Todos los coros seguirán viendo este evento global.</small>
                        </div>
                    ` : ""}
                </div>

                <!-- DESCRIPCIÓN -->

                <div class="admin-form-campo">

                    <label for="editarEventoDescripcion">
                        Descripción *
                    </label>

                    <input
                        type="text"
                        id="editarEventoDescripcion"
                        maxlength="150"
                        value="${escaparHtml(
                            evento.titulo ||
                            ""
                        )}"
                        required>

                </div>


                <!-- LUGAR -->

                <div class="admin-form-campo">

                    <label for="editarEventoLugar">
                        Lugar
                    </label>

                    <select id="editarEventoLugar">

                        <option
                            value=""
                            ${
                                !evento.lugar
                                    ? "selected"
                                    : ""
                            }>

                            Sin lugar / Por definir

                        </option>

                        ${opcionesLugar}

                        <option value="__NUEVO_LUGAR__">
                            ➕ Agregar nueva ubicación...
                        </option>

                    </select>


                    <div
                        id="contenedorNuevoLugarEditar"
                        class="admin-nuevo-lugar-box"
                        style="display:none;">


                        <label for="nuevoLugarNombreEditar">

                            Nueva ubicación

                        </label>


                        <div class="admin-nuevo-lugar-fila">

                            <input
                                type="text"
                                id="nuevoLugarNombreEditar"
                                maxlength="120"
                                placeholder="Ej. Casa de Juan">


                            <button
                                type="button"
                                id="btnAgregarNuevoLugarEditar"
                                class="admin-btn-agregar-lugar">

                                Agregar ubicación

                            </button>

                        </div>


                        <small>

                            La ubicación quedará disponible
                            para futuros eventos.

                        </small>


                        <div id="mensajeNuevoLugarEditar">
                        </div>


                    </div>

                </div>


                <!-- REFERENCIA -->

                <div class="admin-form-campo">

                    <label for="editarEventoReferencia">
                        Notas / referencia
                    </label>

                    <input
                        type="text"
                        id="editarEventoReferencia"
                        maxlength="200"
                        value="${escaparHtml(
                            evento.referencia ||
                            ""
                        )}"
                        placeholder="Información adicional opcional">

                </div>


                <!-- ACTIVO -->

                <label class="admin-form-activo">

                    <div>

                        <strong>
                            Evento activo
                        </strong>

                        <small>
                            Se mostrará en AppCorus
                        </small>

                    </div>

                    <input
                        type="checkbox"
                        id="editarEventoActivo"
                        checked>

                </label>


                <div id="adminEditarMensaje">
                </div>


                <!-- ACCIONES -->

                <div class="admin-form-acciones">

                    <button
                        type="button"
                        id="btnCancelarEdicion"
                        class="admin-btn-cancelar">

                        Cancelar

                    </button>


                    <button
                        type="submit"
                        id="btnGuardarCambiosEvento"
                        class="admin-btn-guardar">

                        Guardar cambios

                    </button>

                </div>


            </form>


        </div>

    `;


    // ==================================================
    // VOLVER
    // ==================================================

    document
        .getElementById(
            "btnVolverEventosEditar"
        )
        ?.addEventListener(

            "click",

            () =>
                appCorus3949Cancelar("ensayos")

        );


    document
        .getElementById(
            "btnCancelarEdicion"
        )
        ?.addEventListener(

            "click",

            () =>
                appCorus3949Cancelar("ensayos")

        );


    // ==================================================
    // GUARDAR
    // ==================================================

    document
        .getElementById(
            "formEditarEvento"
        )
        ?.addEventListener(

            "submit",

            event => {

                event.preventDefault();


                guardarCambiosEvento(
                    evento.idEvento
                );

            }

        );


    // ==================================================
    // NUEVA UBICACIÓN EN EDICIÓN
    // ==================================================

    const selectLugar =
        document.getElementById(
            "editarEventoLugar"
        );


    const contenedorNuevoLugar =
        document.getElementById(
            "contenedorNuevoLugarEditar"
        );


    selectLugar
        ?.addEventListener(

            "change",

            () => {

                if (
                    selectLugar.value ===
                    "__NUEVO_LUGAR__"
                ) {

                    contenedorNuevoLugar
                        .style
                        .display =
                            "block";


                    setTimeout(
                        () =>
                            document
                                .getElementById(
                                    "nuevoLugarNombreEditar"
                                )
                                ?.focus(),
                        50
                    );


                } else {

                    contenedorNuevoLugar
                        .style
                        .display =
                            "none";

                }

            }

        );


    document
        .getElementById(
            "btnAgregarNuevoLugarEditar"
        )
        ?.addEventListener(

            "click",

            guardarNuevaUbicacionEdicion

        );

}


// ======================================================
// AGREGAR UBICACIÓN DESDE EDICIÓN
// ======================================================

async function guardarNuevaUbicacionEdicion() {

    const input =
        document.getElementById(
            "nuevoLugarNombreEditar"
        );


    const boton =
        document.getElementById(
            "btnAgregarNuevoLugarEditar"
        );


    const mensaje =
        document.getElementById(
            "mensajeNuevoLugarEditar"
        );


    const select =
        document.getElementById(
            "editarEventoLugar"
        );


    const contenedor =
        document.getElementById(
            "contenedorNuevoLugarEditar"
        );


    const lugar =
        input
            ?.value
            .trim();


    if (!lugar) {

        mensaje.innerHTML = `

            <div class="admin-error">

                Escribe el nombre de la ubicación.

            </div>

        `;


        input?.focus();

        return;

    }


    boton.disabled =
        true;


    boton.textContent =
        "Agregando...";


    mensaje.innerHTML = `

        <div class="admin-validando">

            Guardando ubicación...

        </div>

    `;


    try {

        const respuesta =
            await fetch(

                URL_API,

                {

                    method:
                        "POST",

                    body:
                        JSON.stringify({

                            accion:
                                "crearLugar",

                            credential:
                                adminCredential,

                            lugar:
                                lugar

                        })

                }

            );


        const resultado =
            await respuesta.json();


        if (!resultado.ok) {

            throw new Error(
                resultado.error ||
                "No fue posible agregar la ubicación."
            );

        }


        const nombreLugar =
            String(
                resultado.lugar ||
                lugar
            )
            .trim();


        let opcion =
            Array
                .from(
                    select.options
                )
                .find(
                    item =>
                        item.value ===
                        nombreLugar
                );


        if (!opcion) {

            opcion =
                document.createElement(
                    "option"
                );


            opcion.value =
                nombreLugar;


            opcion.textContent =
                nombreLugar;


            const opcionNueva =
                Array
                    .from(
                        select.options
                    )
                    .find(
                        item =>
                            item.value ===
                            "__NUEVO_LUGAR__"
                    );


            select.insertBefore(
                opcion,
                opcionNueva ||
                null
            );

        }


        select.value =
            nombreLugar;


        contenedor.style.display =
            "none";


        input.value =
            "";


        mensaje.innerHTML =
            "";


        // Actualizar caché local
        if (
            appDataCache &&
            appDataCache.catalogos
        ) {

            if (
                !appDataCache
                    .catalogos
                    .lugares
                    .includes(
                        nombreLugar
                    )
            ) {

                appDataCache
                    .catalogos
                    .lugares
                    .push(
                        nombreLugar
                    );

            }

        }


    } catch(error) {

        console.error(
            "Error agregando ubicación:",
            error
        );


        mensaje.innerHTML = `

            <div class="admin-error">

                ${escaparHtml(error.message)}

            </div>

        `;


    } finally {

        boton.disabled =
            false;


        boton.textContent =
            "Agregar ubicación";

    }

}


// ======================================================
// GUARDAR CAMBIOS EVENTO
// ======================================================

async function guardarCambiosEvento(
    idEvento
) {
    if (!appCorus3949EsAdmin()) { alert("Tu sesión no tiene permiso para guardar cambios."); return; }
    const contextoCaptura = appCorus3949Contexto;
    if (contextoCaptura && !appCorus3949Vigente(contextoCaptura)) return;


    const fecha =
        document
            .getElementById(
                "editarEventoFecha"
            )
            ?.value;


    const hora =
        document
            .getElementById(
                "editarEventoHora"
            )
            ?.value;


    const tipo =
        document
            .getElementById(
                "editarEventoTipo"
            )
            ?.value
            .trim();


    const descripcion =
        document
            .getElementById(
                "editarEventoDescripcion"
            )
            ?.value
            .trim();


    const lugar =
        document
            .getElementById(
                "editarEventoLugar"
            )
            ?.value
            .trim();


    const referencia =
        document
            .getElementById(
                "editarEventoReferencia"
            )
            ?.value
            .trim();


    const tiempoLiturgico =
        document
            .getElementById(
                "editarEventoTiempoLiturgico"
            )
            ?.value || "";


    const coroAsignado =
        esAdministradorGeneral(adminUsuario)
            ? (document.getElementById("editarEventoCoroAsignado")?.value || "UNIVERSAL")
            : String(adminUsuario?.idCoro || "").trim();


    const activo =
        document
            .getElementById(
                "editarEventoActivo"
            )
            ?.checked;


    const boton =
        document.getElementById(
            "btnGuardarCambiosEvento"
        );


    const mensaje =
        document.getElementById(
            "adminEditarMensaje"
        );


    if (
        !fecha ||
        !hora ||
        !tipo ||
        !tiempoLiturgico ||
        !descripcion
    ) {

        mensaje.innerHTML = `

            <div class="admin-error">

                Completa los campos obligatorios.

            </div>

        `;


        return;

    }


    if (
        lugar ===
        "__NUEVO_LUGAR__"
    ) {

        mensaje.innerHTML = `

            <div class="admin-error">

                Primero agrega la nueva ubicación.

            </div>

        `;


        return;

    }


    boton.disabled =
        true;


    boton.textContent =
        "Guardando...";


    mensaje.innerHTML = `

        <div class="admin-validando">

            Guardando cambios...

        </div>

    `;


    try {

        const respuesta =
            await fetch(

                URL_API,

                {

                    method:
                        "POST",

                    body:
                        JSON.stringify({

                            accion:
                                "editarEvento",

                            credential:
                                adminCredential,

                            evento: {

                                idEvento:
                                    idEvento,

                                fecha:
                                    fecha,

                                hora:
                                    hora,

                                tipo:
                                    tipo,

                                tiempoLiturgico:
                                    tiempoLiturgico,

                                coroAsignado:
                                    coroAsignado,

                                descripcion:
                                    descripcion,

                                lugar:
                                    lugar,

                                referencia:
                                    referencia,

                                activo:
                                    activo

                            }

                        })

                }

            );


        const resultado =
            await respuesta.json();


        if (!resultado.ok) {

            throw new Error(

                resultado.error ||
                "No fue posible actualizar el evento."

            );

        }


        // ==========================================
        // INVALIDAR CACHÉ ADMIN DE ESQUEMAS
        // Si cambian fecha/hora/lugar/descripción del evento,
        // sus tarjetas deben reconstruirse con datos frescos.
        // ==========================================

        invalidarDatosAdminEsquemas();


        // ==========================================
        // UNA SOLA RECARGA
        // ==========================================

        const data =
            await refrescarDatosApp();


        renderizarInicio(
            data
        );


        renderizarCalendario(
            data
        );


        renderizarEsquemas(
            data
        );


        if (await appCorus3949Finalizar(contextoCaptura, {data,fecha,mensaje:"Evento actualizado correctamente."})) return;
        await abrirAdminEventos(
            data
        );


        const pantalla =
            document.querySelector(
                ".admin-eventos"
            );


        if (pantalla) {

            pantalla.insertAdjacentHTML(

                "afterbegin",

                `

                    <div class="admin-exito">

                        ✅ Evento actualizado correctamente.

                        <small>
                            ${escaparHtml(idEvento)}
                        </small>

                    </div>

                `

            );

        }


    } catch(error) {

        console.error(
            "Error editando evento:",
            error
        );


        const textoError =
            error.message ||
            "No fue posible actualizar el evento.";

        const errorContextual =
            appCorusUXAplicarErrorBackendFormulario(
                document.getElementById("formEditarEvento"),
                textoError,
                true
            );

        mensaje.innerHTML = `

            <div class="admin-error">

                ${
                    escaparHtml(
                        errorContextual
                            ? "Revisa el campo marcado. AppCorus te llevó al dato que debes corregir."
                            : textoError
                    )
                }

            </div>

        `;


        boton.disabled =
            false;


        boton.textContent =
            "Guardar cambios";

    }

}

// ======================================================
// ADMINISTRACIÓN ESQUEMAS
// ======================================================

// ======================================================
// ADMINISTRACIÓN - ESQUEMAS
// APPCORUS V3.4
// ======================================================
//
// Esta pantalla usa su propio caché administrativo.
//
// Primera entrada:
//      1 POST a Apps Script
//
// Entradas posteriores:
//      0 POST mientras los datos sigan vigentes.
//
// ======================================================

let adminEsquemasCache = null;
let adminEsquemasPromise = null;


// ======================================================
// OBTENER DATOS ADMIN ESQUEMAS
// ======================================================

async function obtenerDatosAdminEsquemas(
    forzar = false
) {

    if (
        !adminUsuario ||
        !adminCredential
    ) {

        throw new Error(
            "La sesión de administración no está disponible."
        );

    }


    // Ya están en memoria
    if (
        !forzar &&
        adminEsquemasCache
    ) {

        return adminEsquemasCache;

    }


    // Ya hay una petición corriendo
    if (
        !forzar &&
        adminEsquemasPromise
    ) {

        return adminEsquemasPromise;

    }


    const consulta =
        appCorusFetchConTimeout(
            URL_API,
            {
                method:
                    "POST",
                cache:
                    "no-store",

                body:
                    JSON.stringify({

                        accion:
                            "obtenerEsquemasAdmin",

                        credential:
                            adminCredential

                    })
            },
            15000
        )
        .then(
            async respuesta => {

                if (
                    !respuesta.ok
                ) {

                    throw new Error(
                        "Error HTTP " +
                        respuesta.status
                    );

                }


                const resultado =
                    await respuesta.json();


                if (
                    !resultado.ok
                ) {

                    throw new Error(
                        resultado.error ||
                        "No fue posible cargar los esquemas."
                    );

                }


                return resultado;

            }
        );


    adminEsquemasPromise =
        consulta;


    try {

        const resultado =
            await consulta;


        adminEsquemasCache =
            resultado;


        return resultado;


    } finally {

        if (
            adminEsquemasPromise ===
            consulta
        ) {

            adminEsquemasPromise =
                null;

        }

    }

}


// ======================================================
// INVALIDAR CACHÉ ADMIN ESQUEMAS
// ======================================================

function invalidarDatosAdminEsquemas() {

    adminEsquemasCache =
        null;

    adminEsquemasPromise =
        null;

}


// ======================================================
// ABRIR ADMINISTRACIÓN DE ESQUEMAS
// ======================================================

async function abrirAdminEsquemas(
    datosPrecargados = null
) {

    actualizarIdentidadAdministrador(
        adminUsuario
    );


    if (
        !adminUsuario ||
        !adminCredential
    ) {

        abrirAccesoAdministracion();

        return;

    }


    const seccion =
        document.getElementById(
            "administracion"
        );


    if (!seccion) {

        return;

    }


    // ==================================================
    // ESTRUCTURA DE LA PANTALLA
    // ==================================================

    seccion.innerHTML = `

        <div class="admin-eventos admin-esquemas">

            <div class="admin-eventos-cabecera">

                <div>

                    <button
                        id="btnVolverAdminEsquemas"
                        class="admin-volver"
                        type="button">

                        ${appCorus3949EtiquetaLista("esquemas")}

                    </button>


                    <h2>
                        📖 Esquemas
                    </h2>


                    <p>

                        ${
                            esAdministradorGeneral(
                                adminUsuario
                            )
                                ? "Administra los esquemas globales de AppCorus."
                                : `Administra los esquemas de ${
                                    escaparHtml(
                                        adminUsuario.nombreCoro ||
                                        "tu coro"
                                    )
                                }.`
                        }

                    </p>

                </div>


                <button class="admin-nuevo-evento" type="button" onclick="mostrarSeccion('ensayos')">Ir a Calendario</button>

            </div>


            <div
                id="adminListaEsquemas"
                class="admin-lista-eventos">

                <div class="admin-validando">

                    Cargando esquemas...

                </div>

            </div>

        </div>

    `;


    // ==================================================
    // VOLVER
    // ==================================================

    document
        .getElementById(
            "btnVolverAdminEsquemas"
        )
        ?.addEventListener(
            "click",
            () => {

                appCorus3949VolverLista("esquemas");

            }
        );


    // ==================================================
    // NUEVO ESQUEMA
    // ==================================================

    document
        .getElementById(
            "btnNuevoEsquema"
        )
        ?.addEventListener(
            "click",
            () => {

                abrirFormularioNuevoEsquema();

            }
        );


    // ==================================================
    // OBTENER DATOS
    // ==================================================

    try {

        const datos =
            datosPrecargados ||
            await obtenerDatosAdminEsquemas();


        renderizarAdminEsquemas(
            datos.esquemas || []
        );


    } catch(error) {

        console.error(
            "Error cargando administración de esquemas:",
            error
        );


        const lista =
            document.getElementById(
                "adminListaEsquemas"
            );


        if (lista) {

            lista.innerHTML = `

                <div class="admin-error">

                    No fue posible cargar los esquemas.

                    <br>

                    <small>
                        ${escaparHtml(
                            error.message || ""
                        )}
                    </small>

                </div>

            `;

        }

    }

}


// ======================================================
// RENDERIZAR LISTA DE ESQUEMAS
// ======================================================

function renderizarAdminEsquemas(
    esquemas
) {

    const contenedor =
        document.getElementById(
            "adminListaEsquemas"
        );


    if (!contenedor) {

        return;

    }


    const lista =
        Array.isArray(
            esquemas
        )
            ? [...esquemas]
            : [];


    if (
        lista.length === 0
    ) {

        contenedor.innerHTML = `

            <div class="admin-sin-eventos">

                <div class="admin-sin-eventos-icono">
                    📖
                </div>

                <strong>
                    No hay esquemas
                </strong>

                <p>
                    Crea el primer esquema del coro.
                </p>

            </div>

        `;

        return;

    }


    // ==================================================
    // ORDENAR POR EVENTO PRINCIPAL
    // ==================================================

    lista.sort(
        (
            a,
            b
        ) => {

            const fechaA =
                obtenerFechaPrincipalEsquema(
                    a
                );


            const fechaB =
                obtenerFechaPrincipalEsquema(
                    b
                );


            return (
                fechaA -
                fechaB
            );

        }
    );


    contenedor.innerHTML =
        lista
            .map(
                esquema =>
                    crearTarjetaAdminEsquema(
                        esquema
                    )
            )
            .join("");

}


// ======================================================
// CREAR TARJETA DE ESQUEMA
// ======================================================

function crearTarjetaAdminEsquema(
    esquema
) {

    const idEsquema =
        escaparHtml(
            esquema.idEsquema || ""
        );


    const tipo =
        escaparHtml(
            esquema.tipoEsquema ||
            "Sin tipo"
        );


    const descripcion =
        escaparHtml(
            esquema.descripcion ||
            "Sin descripción"
        );


    const totalCantos =
        Number(
            esquema.totalCantos ||
            (
                Array.isArray(
                    esquema.detalles
                )
                    ? esquema.detalles.length
                    : 0
            )
        );


    // ==================================================
    // EVENTO PRINCIPAL
    // ==================================================

    const relacionPrincipal =
        obtenerRelacionPrincipalEsquema(
            esquema
        );


    const evento =
        relacionPrincipal
            ?.evento ||
        null;


    const fecha =
        evento
            ? obtenerFechaVisualEsquema(
                evento.fecha
            )
            : {
                dia:
                    "--",

                mes:
                    "---"
            };


    const uso =
        relacionPrincipal
            ? escaparHtml(
                relacionPrincipal.uso ||
                ""
            )
            : "Sin evento";


    const hora =
        evento &&
        evento.hora
            ? escaparHtml(
                String(
                    evento.hora
                ).substring(
                    0,
                    5
                )
            )
            : "";


    const lugar =
        evento &&
        evento.lugar
            ? escaparHtml(
                evento.lugar
            )
            : "";


    const descripcionEvento =
        evento &&
        evento.descripcion
            ? escaparHtml(
                evento.descripcion
            )
            : "";


    const estadoEvento =
        evento &&
        evento.activo === false
            ? `
                <span class="admin-esquema-historico">
                    Evento histórico
                </span>
            `
            : "";


    // ==================================================
    // ENSAYOS
    // ==================================================

    const totalEnsayos =
        Array.isArray(
            esquema.ensayos
        )
            ? esquema.ensayos.length
            : 0;


    return `

        <article
            class="admin-evento-card admin-esquema-card">

            <div class="admin-evento-fecha">

                <strong>
                    ${fecha.dia}
                </strong>

                <span>
                    ${fecha.mes}
                </span>

            </div>


            <div class="admin-evento-info">

                <span class="admin-evento-tipo">

                    📖 ${tipo}

                </span>


                <h3>
                    ${descripcion}
                </h3>


                ${
                    relacionPrincipal
                        ? `

                            <div class="admin-evento-meta">

                                <span>
                                    ${uso}
                                </span>

                                ${
                                    hora
                                        ? `
                                            <span>
                                                🕒 ${hora}
                                            </span>
                                        `
                                        : ""
                                }

                                ${
                                    lugar
                                        ? `
                                            <span>
                                                📍 ${lugar}
                                            </span>
                                        `
                                        : ""
                                }

                            </div>

                        `
                        : `

                            <div class="admin-evento-meta">

                                <span>
                                    ⚠️ Sin evento relacionado
                                </span>

                            </div>

                        `
                }


                ${
                    descripcionEvento
                        ? `

                            <small class="admin-esquema-evento">

                                ${descripcionEvento}

                            </small>

                        `
                        : ""
                }


                ${estadoEvento}


                <div class="admin-esquema-resumen">

                    <span>
                        🎵 ${totalCantos}
                        ${
                            totalCantos === 1
                                ? "canto"
                                : "cantos"
                        }
                    </span>


                    ${
                        totalEnsayos > 0
                            ? `

                                <span>
                                    🎤 ${totalEnsayos}
                                    ${
                                        totalEnsayos === 1
                                            ? "ensayo"
                                            : "ensayos"
                                    }
                                </span>

                            `
                            : ""
                    }

                </div>

            </div>


            <div class="admin-evento-acciones">

                <button
                    class="admin-evento-editar"
                    type="button"
                    onclick="editarEsquemaAdmin('${idEsquema}')">

                    Editar

                </button>


                <button
                    class="admin-evento-eliminar"
                    type="button"
                    onclick="eliminarEsquemaAdmin('${idEsquema}')">

                    Eliminar

                </button>

            </div>

        </article>

    `;

}


// ======================================================
// OBTENER RELACIÓN PRINCIPAL
// ======================================================

function obtenerRelacionPrincipalEsquema(
    esquema
) {

    // Primero celebración

    if (
        esquema.celebracion &&
        esquema.celebracion.evento
    ) {

        return esquema.celebracion;

    }


    // Si aún no tiene celebración,
    // mostrar el primer ensayo.

    if (
        Array.isArray(
            esquema.ensayos
        ) &&
        esquema.ensayos.length > 0
    ) {

        return esquema.ensayos[0];

    }


    // Cualquier otra relación

    if (
        Array.isArray(
            esquema.relaciones
        ) &&
        esquema.relaciones.length > 0
    ) {

        return esquema.relaciones[0];

    }


    return null;

}


// ======================================================
// FECHA PRINCIPAL PARA ORDENAR
// ======================================================

function obtenerFechaPrincipalEsquema(
    esquema
) {

    const relacion =
        obtenerRelacionPrincipalEsquema(
            esquema
        );


    const fechaISO =
        relacion
            ?.evento
            ?.fecha;


    const hora =
        relacion
            ?.evento
            ?.hora ||
        "00:00";


    if (!fechaISO) {

        return new Date(
            9999,
            0,
            1
        );

    }


    const fecha =
        new Date(
            `${fechaISO}T${String(
                hora
            ).substring(
                0,
                5
            )}:00`
        );


    if (
        isNaN(
            fecha.getTime()
        )
    ) {

        return new Date(
            9999,
            0,
            1
        );

    }


    return fecha;

}


// ======================================================
// FECHA VISUAL
// ======================================================

function obtenerFechaVisualEsquema(
    fechaISO
) {

    const meses = [

        "ENE",
        "FEB",
        "MAR",
        "ABR",
        "MAY",
        "JUN",
        "JUL",
        "AGO",
        "SEP",
        "OCT",
        "NOV",
        "DIC"

    ];


    if (!fechaISO) {

        return {

            dia:
                "--",

            mes:
                "---"

        };

    }


    const partes =
        String(
            fechaISO
        )
        .split("-");


    if (
        partes.length !== 3
    ) {

        return {

            dia:
                "--",

            mes:
                "---"

        };

    }


    const mes =
        Number(
            partes[1]
        ) - 1;


    return {

        dia:
            String(
                partes[2]
            )
            .padStart(
                2,
                "0"
            ),

        mes:
            meses[mes] ||
            "---"

    };

}


// ======================================================
// NUEVO ESQUEMA
// ======================================================
//
// El formulario real será el siguiente paso.
// Dejamos la función creada para que el botón
// nunca genere un error.
//
// ======================================================

// ======================================================
// NUEVO ESQUEMA
// APPCORUS V3.4
// ======================================================

async function abrirFormularioNuevoEsquema() {
    if (!appCorus3949EsAdmin()) { alert("Tu sesión no tiene permisos de edición."); return; }
    const rutaCaptura = appCorus3949Contexto;

    if (
        !adminUsuario ||
        !adminCredential
    ) {

        abrirAccesoAdministracion();

        return;

    }


    const seccion =
        document.getElementById(
            "administracion"
        );


    if (!seccion) {

        return;

    }


    // ==================================================
    // CARGANDO
    // ==================================================

    seccion.innerHTML = `

        <div class="admin-formulario-evento">

            <button
                id="btnVolverEsquemas"
                class="admin-volver"
                type="button">

                ${appCorus3949EtiquetaVolver("esquemas", "← Esquemas")}

            </button>


            <div class="admin-formulario-encabezado">

                <div class="admin-formulario-icono">
                    📖
                </div>


                <div>

                    <h2>
                        Nuevo esquema
                    </h2>

                    <p>
                        ${
                            escaparHtml(
                                adminUsuario.nombreCoro ||
                                ""
                            )
                        }
                    </p>

                </div>

            </div>


            <div id="adminFormularioEsquema">

                <div class="admin-validando">
                    Cargando formulario...
                </div>

            </div>

        </div>

    `;


    document
        .getElementById(
            "btnVolverEsquemas"
        )
        ?.addEventListener(
            "click",
            () =>
                appCorus3949Cancelar("esquemas")
        );


    try {

        // ==================================================
        // USA EL CACHÉ DE ADMINISTRACIÓN
        // ==================================================

        const datos =
            await obtenerDatosAdminEsquemas();


        if (rutaCaptura && !appCorus3949Vigente(rutaCaptura)) return;
        renderizarFormularioNuevoEsquema(
            datos
        );


    } catch(error) {

        console.error(
            "Error cargando formulario de esquema:",
            error
        );


        const contenido =
            document.getElementById(
                "adminFormularioEsquema"
            );


        if (contenido) {

            contenido.innerHTML = `

                <div class="admin-error">

                    No fue posible cargar el formulario.

                    <br>

                    <small>
                        ${escaparHtml(
                            error.message || ""
                        )}
                    </small>

                </div>

            `;

        }

    }

}


// ======================================================
// RENDER FORMULARIO NUEVO ESQUEMA
// ======================================================

function renderizarFormularioNuevoEsquema(
    datos
) {

    const contenido =
        document.getElementById(
            "adminFormularioEsquema"
        );


    if (!contenido) {

        return;

    }


    const catalogos =
        datos.catalogos || {};


    const tiposEsquema =
        appCorusCatalogoOrdenado(catalogos.tiposEsquema, "");


    const momentos =
        appCorusMomentosEsquema3945(catalogos.momentosMisa);


    const eventos =
        Array.isArray(
            datos.eventos
        )
            ? datos.eventos
            : [];


    // ==================================================
    // CELEBRACIONES
    // No mostramos ensayos dentro de Nuevo esquema.
    // ==================================================

    const eventosCelebracion =
        eventos.filter(
            evento =>
                !normalizarTextoEsquema(
                    evento.tipo
                )
                .includes(
                    "ensayo"
                )
        );


    // ==================================================
    // TIPOS
    // ==================================================

    const opcionesTipo =
        tiposEsquema
            .map(
                tipo => `

                    <option
                        value="${escaparHtml(tipo)}">

                        ${escaparHtml(tipo)}

                    </option>

                `
            )
            .join("");


    // ==================================================
    // CELEBRACIONES
    // ==================================================

    const opcionesCelebracion =
        eventosCelebracion
            .map(
                evento => `

                    <option
                        value="${escaparHtml(
                            evento.idEvento
                        )}" data-tiempo="${escaparHtml(evento.tiempoLiturgico||evento.tiempo_liturgico||appCorusTiempoLiturgicoEvento({...evento,titulo:evento.titulo||evento.descripcion})||"")}">

                        ${escaparHtml(
                            obtenerTextoEventoEsquema(
                                evento
                            )
                        )}

                    </option>

                `
            )
            .join("");


    // ==================================================
    // MOMENTOS
    // ==================================================

    const camposMomentos =
        momentos
            .map(
                (
                    momento,
                    indice
                ) => `

                    <div class="admin-esquema-momento">

                        <div class="admin-esquema-momento-titulo">

                            <span class="admin-esquema-numero">
                                ${indice + 1}
                            </span>

                            <strong>
                                ${escaparHtml(momento)}
                            </strong>

                        </div>


                        <div class="admin-form-campo">

                            <label>
                                Canto
                            </label>

                            <input
                                type="text"
                                class="esquema-canto-input"
                                data-momento="${escaparHtml(momento)}"
                                maxlength="200"
                                placeholder="Nombre del canto">

                        </div>


                        <div class="admin-form-campo">

                            <label>
                                Observaciones
                            </label>

                            <input
                                type="text"
                                class="esquema-canto-observaciones"
                                data-momento="${escaparHtml(momento)}"
                                maxlength="200"
                                placeholder="Opcional">

                        </div>

                    </div>

                `
            )
            .join("");


    // ==================================================
    // FORMULARIO
    // ==================================================

    contenido.innerHTML = `

        <form
            id="formNuevoEsquema"
            class="admin-evento-form">

            <nav class="appcorus-proceso" data-appcorus-proceso aria-label="Progreso del esquema">
                <button type="button" class="appcorus-proceso-paso activo" data-target="nuevoEsquemaPaso1">
                    <span>1</span><div><strong>Información</strong><small>Tipo y descripción</small></div>
                </button>
                <button type="button" class="appcorus-proceso-paso" data-target="nuevoEsquemaPaso2">
                    <span>2</span><div><strong>Celebración</strong><small>Evento asociado</small></div>
                </button>
                <button type="button" class="appcorus-proceso-paso" data-target="nuevoEsquemaPaso3">
                    <span>3</span><div><strong>Cantos</strong><small>Repertorio</small></div>
                </button>
                <button type="button" class="appcorus-proceso-paso" data-target="nuevoEsquemaPaso4">
                    <span>4</span><div><strong>Revisar</strong><small>Guardar</small></div>
                </button>
            </nav>

            <div id="nuevoEsquemaPaso1" class="admin-esquema-seccion appcorus-proceso-seccion" data-proceso-paso="1">

                <h3>
                    📖 Información general
                </h3>


                <div class="admin-form-campo">

                    <label for="nuevoEsquemaTipo">
                        Tipo de esquema *
                    </label>

                    <select
                        id="nuevoEsquemaTipo"
                        required>

                        <option value="">
                            Selecciona...
                        </option>

                        ${opcionesTipo}

                    </select>

                </div>


                <div class="admin-form-campo">

                    <label for="nuevoEsquemaDescripcion">
                        Descripción *
                    </label>

                    <input
                        type="text"
                        id="nuevoEsquemaDescripcion"
                        maxlength="200"
                        required
                        placeholder="Ej. Misa dominical 20 de septiembre">

                </div>


                <div class="admin-form-campo">

                    <label for="nuevoEsquemaObservaciones">
                        Observaciones
                    </label>

                    <textarea
                        id="nuevoEsquemaObservaciones"
                        rows="3"
                        maxlength="500"
                        placeholder="Información adicional opcional"></textarea>

                </div>

            </div>


            <div id="nuevoEsquemaPaso2" class="admin-esquema-seccion appcorus-proceso-seccion" data-proceso-paso="2">

                <h3>
                    ⛪ Celebración
                </h3>

                <p class="admin-esquema-ayuda">
                    Selecciona el evento donde se utilizará este esquema.
                </p>


                <div class="admin-form-campo">

                    <label for="nuevoEsquemaCelebracion">
                        Evento
                    </label>

                    <select
                        id="nuevoEsquemaCelebracion"
                        required>

                        <option value="">
                            Selecciona un evento
                        </option>

                        ${opcionesCelebracion}

                    </select>

                </div>

            </div>


            <div id="nuevoEsquemaPaso3" class="admin-esquema-seccion appcorus-proceso-seccion" data-proceso-paso="3">

                <h3>
                    🎵 Cantos
                </h3>

                <p class="admin-esquema-ayuda">
                    Deja vacío cualquier momento que no se utilice.
                </p>


                <details class="ac3945-mass-moments" open><summary>Momentos de la misa (opcional)</summary><div class="admin-esquema-momentos">${camposMomentos}</div></details>
                ${appCorusExtrasMarkup3945()}

            </div>


            <section id="nuevoEsquemaPaso4" class="appcorus-proceso-seccion appcorus-revision-final" data-proceso-paso="4">

            <div id="adminNuevoEsquemaMensaje">
            </div>


            <div class="admin-form-acciones">

                <button
                    id="btnCancelarNuevoEsquema"
                    type="button"
                    class="admin-btn-cancelar">

                    Cancelar

                </button>


                <button
                    id="btnGuardarNuevoEsquema"
                    type="submit"
                    class="admin-btn-guardar">

                    Guardar esquema

                </button>

            </div>

            </section>

        </form>

    `;


    // ==================================================
    // CANCELAR
    // ==================================================

    appCorusExtrasInicializar3945(document.getElementById("formNuevoEsquema"));

    document
        .getElementById(
            "btnCancelarNuevoEsquema"
        )
        ?.addEventListener(
            "click",
            () =>
                appCorus3949Cancelar("esquemas", datos)
        );


    // ==================================================
    // GUARDAR
    // ==================================================

    document
        .getElementById(
            "formNuevoEsquema"
        )
        ?.addEventListener(
            "submit",
            event => {

                event.preventDefault();

                guardarNuevoEsquema();

            }
        );

}


// ======================================================
// GUARDAR NUEVO ESQUEMA
// ======================================================

async function guardarNuevoEsquema() {

    const tipoEsquema =
        document
            .getElementById(
                "nuevoEsquemaTipo"
            )
            ?.value
            .trim();


    const descripcion =
        document
            .getElementById(
                "nuevoEsquemaDescripcion"
            )
            ?.value
            .trim();


    const observaciones =
        document
            .getElementById(
                "nuevoEsquemaObservaciones"
            )
            ?.value
            .trim() ||
        "";


    const idEventoCelebracion =
        document
            .getElementById(
                "nuevoEsquemaCelebracion"
            )
            ?.value
            .trim() ||
        "";


    const boton =
        document.getElementById(
            "btnGuardarNuevoEsquema"
        );


    const mensaje =
        document.getElementById(
            "adminNuevoEsquemaMensaje"
        );


    // ==================================================
    // VALIDACIONES
    // ==================================================

    if (!tipoEsquema) {

        mostrarMensajeNuevoEsquema(
            "Selecciona el tipo de esquema.",
            "error"
        );

        return;

    }


    if (!descripcion) {

        mostrarMensajeNuevoEsquema(
            "Escribe la descripción del esquema.",
            "error"
        );

        return;

    }


    // ==================================================
    // CANTOS
    // ==================================================

    const detalles =
        [];


    document
        .querySelectorAll(
            ".esquema-canto-input"
        )
        .forEach(
            input => {

                const canto =
                    input.value.trim();


                if (!canto) {

                    return;

                }


                const momento =
                    input.dataset.momento ||
                    "";


                const observacionesInput =
                    Array
                        .from(
                            document.querySelectorAll(
                                ".esquema-canto-observaciones"
                            )
                        )
                        .find(
                            elemento =>
                                elemento.dataset.momento ===
                                momento
                        );


                detalles.push({

                    momento:
                        momento,

                    canto:
                        canto,

                    observaciones:
                        observacionesInput
                            ?.value
                            .trim() ||
                        ""

                });

            }
        );


    // ==================================================
    // BLOQUEAR BOTÓN
    // ==================================================

    boton.disabled =
        true;


    boton.textContent =
        "Guardando...";


    mostrarMensajeNuevoEsquema(
        "Guardando esquema...",
        "validando"
    );


    try {

        // ==================================================
        // UN SOLO POST
        // ==================================================

        const respuesta =
            await fetch(
                URL_API,
                {
                    method:
                        "POST",

                    body:
                        JSON.stringify({

                            accion:
                                "crearEsquema",

                            credential:
                                adminCredential,

                            esquema: {

                                tipoEsquema:
                                    tipoEsquema,

                                descripcion:
                                    descripcion,

                                observaciones:
                                    observaciones,

                                idEventoCelebracion:
                                    idEventoCelebracion,

                                // Los ensayos no se gestionan desde este formulario.
                                // Se envía vacío para conservar compatibilidad con el backend.
                                idsEventosEnsayo:
                                    [],

                                detalles:
                                    detalles

                            }

                        })
                }
            );


        const resultado =
            await respuesta.json();


        if (
            !resultado.ok
        ) {

            throw new Error(
                resultado.error ||
                "No fue posible crear el esquema."
            );

        }


        // ==================================================
        // INVALIDAR CACHÉS
        // ==================================================

        invalidarDatosAdminEsquemas();

        invalidarDatosApp();


        // ==================================================
        // RECARGAR SOLO ADMIN ESQUEMAS
        // ==================================================

        const datosActualizados =
            await obtenerDatosAdminEsquemas(
                true
            );


        await abrirAdminEsquemas(
            datosActualizados
        );


        const pantalla =
            document.querySelector(
                ".admin-esquemas"
            );


        if (pantalla) {

            pantalla.insertAdjacentHTML(
                "afterbegin",
                `

                    <div class="admin-exito">

                        ✅ Esquema creado correctamente.

                    </div>

                `
            );

        }


    } catch(error) {

        console.error(
            "Error creando esquema:",
            error
        );


        mostrarMensajeNuevoEsquema(

            error.message ||
            "No fue posible crear el esquema.",

            "error"

        );


        boton.disabled =
            false;


        boton.textContent =
            "Guardar esquema";

    }

}


// ======================================================
// MENSAJES NUEVO ESQUEMA
// ======================================================

function mostrarMensajeNuevoEsquema(
    texto,
    tipo = "exito"
) {

    const mensaje =
        document.getElementById(
            "adminNuevoEsquemaMensaje"
        );


    if (!mensaje) {

        return;

    }


    let clase =
        "admin-exito";


    if (
        tipo === "error"
    ) {

        clase =
            "admin-error";

        appCorusUXAplicarErrorBackendFormulario(
            document.getElementById("formNuevoEsquema"),
            texto,
            true
        );

    }


    if (
        tipo === "validando"
    ) {

        clase =
            "admin-validando";

    }


    mensaje.innerHTML = `

        <div class="${clase}">

            ${escaparHtml(texto)}

        </div>

    `;

}


// ======================================================
// TEXTO DE EVENTO EN SELECT
// ======================================================

function obtenerTextoEventoEsquema(
    evento
) {

    const fecha =
        obtenerFechaVisualEsquema(
            evento.fecha
        );


    const hora =
        String(
            evento.hora ||
            ""
        )
        .substring(
            0,
            5
        );


    const descripcion =
        evento.descripcion ||
        evento.tipo ||
        "Evento";


    return (

        fecha.dia +
        " " +
        fecha.mes +

        (
            hora
                ? " · " + hora
                : ""
        ) +

        " · " +

        descripcion

    );

}


// ======================================================
// NORMALIZAR TEXTO
// ======================================================

function normalizarTextoEsquema(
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
    );

}

// ======================================================
// EDITAR ESQUEMA
// APPCORUS V3.4
// ======================================================

async function editarEsquemaAdmin(
    idEsquema
) {
    if (!appCorus3949EsAdmin()) { alert("Tu sesión no tiene permisos de edición."); return; }
    const rutaCaptura = appCorus3949Contexto;

    if (
        !adminUsuario ||
        !adminCredential
    ) {

        abrirAccesoAdministracion();

        return;

    }


    try {

        const datos =
            await obtenerDatosAdminEsquemas();


        const esquemas =
            Array.isArray(
                datos.esquemas
            )
                ? datos.esquemas
                : [];


        const esquema =
            esquemas.find(
                item =>
                    String(
                        item.idEsquema || ""
                    ) ===
                    String(
                        idEsquema || ""
                    )
            );


        if (!esquema) {

            alert(
                "No fue posible encontrar el esquema."
            );

            return;

        }


        if (rutaCaptura && !appCorus3949Vigente(rutaCaptura)) return;
        abrirFormularioEditarEsquema(
            esquema,
            datos
        );


    } catch(error) {

        console.error(
            "Error buscando esquema:",
            error
        );


        alert(
            error.message ||
            "No fue posible cargar el esquema."
        );

    }

}


// ======================================================
// FORMULARIO EDITAR ESQUEMA
// ======================================================

function abrirFormularioEditarEsquema(
    esquema,
    datos
) {

    const seccion =
        document.getElementById(
            "administracion"
        );


    if (!seccion) {

        return;

    }


    const catalogos =
        datos.catalogos || {};


    const tiposEsquema =
        appCorusCatalogoOrdenado(catalogos.tiposEsquema, "", [esquema.tipoEsquema]);


    const momentos =
        appCorusMomentosEsquema3945(catalogos.momentosMisa, Array.isArray(esquema.detalles)?esquema.detalles:[]);


    const eventosActivos =
        Array.isArray(
            datos.eventos
        )
            ? datos.eventos
            : [];


    const eventosCelebracion =
        eventosActivos.filter(
            evento =>
                !normalizarTextoEsquema(
                    evento.tipo
                ).includes(
                    "ensayo"
                )
        );


    const celebracionActual =
        esquema.celebracion ||
        null;


    const eventoActual =
        celebracionActual
            ?.evento ||
        null;


    const idEventoActual =
        String(
            celebracionActual
                ?.idEvento ||
            eventoActual
                ?.idEvento ||
            esquema.idEvento ||
            esquema.idEventoCelebracion ||
            ""
        );


    // Si el esquema está ligado a un evento histórico,
    // lo agregamos al select para poder conservarlo.
    const eventosSelect =
        [...eventosCelebracion];


    if (
        eventoActual &&
        idEventoActual &&
        !eventosSelect.some(
            evento =>
                String(
                    evento.idEvento || ""
                ) ===
                idEventoActual
        )
    ) {

        eventosSelect.unshift({
            ...eventoActual,
            esHistorico:
                true
        });

    }


    const opcionesTipo =
        tiposEsquema
            .map(
                tipo => {

                    const seleccionado =
                        String(tipo) ===
                        String(
                            esquema.tipoEsquema || ""
                        )
                            ? "selected"
                            : "";


                    return `

                        <option
                            value="${escaparHtml(tipo)}"
                            ${seleccionado}>

                            ${escaparHtml(tipo)}

                        </option>

                    `;

                }
            )
            .join("");


    if(idEventoActual&&!eventosSelect.some(e=>String(e.idEvento||"")===idEventoActual)){
        eventosSelect.unshift({idEvento:idEventoActual,titulo:"Actividad vinculada",descripcion:"Actividad vinculada (histórica)",fechaISO:esquema.fechaISO||esquema.fecha||"",hora:esquema.hora||""});
    }

    const opcionesCelebracion =
        eventosSelect
            .map(
                evento => {

                    const idEvento =
                        String(
                            evento.idEvento || ""
                        );


                    const seleccionado =
                        idEvento ===
                        idEventoActual
                            ? "selected"
                            : "";


                    const historico =
                        evento.esHistorico ||
                        evento.activo === false
                            ? " · histórico"
                            : "";


                    return `

                        <option
                            value="${escaparHtml(idEvento)}" data-tiempo="${escaparHtml(evento.tiempoLiturgico||evento.tiempo_liturgico||appCorusTiempoLiturgicoEvento({...evento,titulo:evento.titulo||evento.descripcion})||"")}"
                            ${seleccionado}>

                            ${escaparHtml(
                                obtenerTextoEventoEsquema(
                                    evento
                                ) +
                                historico
                            )}

                        </option>

                    `;

                }
            )
            .join("");


    const detalles =
        Array.isArray(
            esquema.detalles
        )
            ? esquema.detalles
            : [];


    const detallePorMomento = {};


    detalles.forEach(
        detalle => {

            const clave =
                normalizarTextoEsquema(
                    detalle.momento
                );


            if (
                clave &&
                !detallePorMomento[clave]
            ) {

                detallePorMomento[clave] =
                    detalle;

            }

        }
    );


    const camposMomentos =
        momentos
            .map(
                (
                    momento,
                    indice
                ) => {

                    const detalle =
                        detallePorMomento[
                            normalizarTextoEsquema(
                                momento
                            )
                        ] ||
                        {};


                    return `

                        <div class="admin-esquema-momento">

                            <div class="admin-esquema-momento-titulo">

                                <span class="admin-esquema-numero">
                                    ${indice + 1}
                                </span>

                                <strong>
                                    ${escaparHtml(momento)}
                                </strong>

                            </div>


                            <div class="admin-form-campo">

                                <label>
                                    Canto
                                </label>

                                <input
                                    type="text"
                                    class="editar-esquema-canto-input"
                                    data-momento="${escaparHtml(momento)}"
                                    maxlength="200"
                                    value="${escaparHtml(
                                        detalle.canto ||
                                        ""
                                    )}"
                                    placeholder="Nombre del canto">

                            </div>


                            <div class="admin-form-campo">

                                <label>
                                    Observaciones
                                </label>

                                <input
                                    type="text"
                                    class="editar-esquema-canto-observaciones"
                                    data-momento="${escaparHtml(momento)}"
                                    maxlength="200"
                                    value="${escaparHtml(
                                        detalle.observaciones ||
                                        ""
                                    )}"
                                    placeholder="Opcional">

                            </div>

                        </div>

                    `;

                }
            )
            .join("");


    seccion.innerHTML = `

        <div class="admin-formulario-evento">

            <button
                id="btnVolverEsquemasEditar"
                class="admin-volver"
                type="button">

                ${appCorus3949EtiquetaVolver("esquemas", "← Esquemas")}

            </button>


            <div class="admin-formulario-encabezado">

                <div class="admin-formulario-icono">
                    ✏️
                </div>


                <div>

                    <h2>
                        Editar esquema
                    </h2>

                    <p>
                        ${escaparHtml(
                            esquema.idEsquema ||
                            ""
                        )}
                    </p>

                </div>

            </div>


            <form
                id="formEditarEsquema"
                class="admin-evento-form">

                <nav class="appcorus-proceso" data-appcorus-proceso aria-label="Progreso de edición">
                    <button type="button" class="appcorus-proceso-paso activo" data-target="editarEsquemaPaso1">
                        <span>1</span><div><strong>Información</strong><small>Datos generales</small></div>
                    </button>
                    <button type="button" class="appcorus-proceso-paso" data-target="editarEsquemaPaso2">
                        <span>2</span><div><strong>Celebración</strong><small>Evento asociado</small></div>
                    </button>
                    <button type="button" class="appcorus-proceso-paso" data-target="editarEsquemaPaso3">
                        <span>3</span><div><strong>Cantos</strong><small>Repertorio</small></div>
                    </button>
                    <button type="button" class="appcorus-proceso-paso" data-target="editarEsquemaPaso4">
                        <span>4</span><div><strong>Revisar</strong><small>Guardar</small></div>
                    </button>
                </nav>

                <div id="editarEsquemaPaso1" class="admin-esquema-seccion appcorus-proceso-seccion" data-proceso-paso="1">

                    <h3>
                        📖 Información general
                    </h3>


                    <div class="admin-form-campo">

                        <label for="editarEsquemaTipo">
                            Tipo de esquema *
                        </label>

                        <select
                            id="editarEsquemaTipo"
                            required>

                            ${opcionesTipo}

                        </select>

                    </div>


                    <div class="admin-form-campo">

                        <label for="editarEsquemaDescripcion">
                            Descripción *
                        </label>

                        <input
                            type="text"
                            id="editarEsquemaDescripcion"
                            maxlength="200"
                            value="${escaparHtml(
                                esquema.descripcion ||
                                ""
                            )}"
                            required>

                    </div>


                    <div class="admin-form-campo">

                        <label for="editarEsquemaObservaciones">
                            Observaciones
                        </label>

                        <textarea
                            id="editarEsquemaObservaciones"
                            rows="3"
                            maxlength="500"
                            placeholder="Información adicional opcional">${escaparHtml(
                                esquema.observaciones ||
                                ""
                            )}</textarea>

                    </div>

                </div>


                <div id="editarEsquemaPaso2" class="admin-esquema-seccion appcorus-proceso-seccion" data-proceso-paso="2">

                    <h3>
                        ⛪ Celebración
                    </h3>

                    <p class="admin-esquema-ayuda">
                        ${idEventoActual?"El esquema conserva su actividad vinculada. Edita sus datos desde Calendario.":"Selecciona la actividad correspondiente al esquema histórico."}
                    </p>


                    <div class="admin-form-campo">

                        <label for="editarEsquemaCelebracion">
                            Evento
                        </label>

                        <select
                            id="editarEsquemaCelebracion"
                            data-evento-vinculado="${escaparHtml(idEventoActual)}"
                            ${idEventoActual?"disabled":""}
                            required>

                            <option value="">
                                Selecciona un evento
                            </option>

                            ${opcionesCelebracion}

                        </select>

                    </div>

                </div>


                <div id="editarEsquemaPaso3" class="admin-esquema-seccion appcorus-proceso-seccion" data-proceso-paso="3">

                    <h3>
                        🎵 Cantos
                    </h3>

                    <p class="admin-esquema-ayuda">
                        Puedes cambiar, agregar o quitar cantos.
                    </p>


                    <details class="ac3945-mass-moments" open><summary>Momentos de la misa (opcional)</summary><div class="admin-esquema-momentos">${camposMomentos}</div></details>
                ${appCorusExtrasMarkup3945()}

                </div>


                <section id="editarEsquemaPaso4" class="appcorus-proceso-seccion appcorus-revision-final" data-proceso-paso="4">

                <div id="adminEditarEsquemaMensaje">
                </div>


                <div class="admin-form-acciones">

                    <button
                        id="btnCancelarEditarEsquema"
                        type="button"
                        class="admin-btn-cancelar">

                        Cancelar

                    </button>


                    <button
                        id="btnGuardarCambiosEsquema"
                        type="submit"
                        class="admin-btn-guardar">

                        Guardar cambios

                    </button>

                </div>

                </section>

            </form>

        </div>

    `;


    appCorusExtrasInicializar3945(document.getElementById("formEditarEsquema"), detalles);

    document
        .getElementById(
            "btnVolverEsquemasEditar"
        )
        ?.addEventListener(
            "click",
            () =>
                appCorus3949Cancelar("esquemas", datos)
        );


    document
        .getElementById(
            "btnCancelarEditarEsquema"
        )
        ?.addEventListener(
            "click",
            () =>
                appCorus3949Cancelar("esquemas", datos)
        );


    document
        .getElementById(
            "formEditarEsquema"
        )
        ?.addEventListener(
            "submit",
            event => {

                event.preventDefault();

                guardarCambiosEsquema(
                    esquema.idEsquema
                );

            }
        );

}


// ======================================================
// GUARDAR CAMBIOS ESQUEMA
// ======================================================

async function guardarCambiosEsquema(
    idEsquema
) {

    const tipoEsquema =
        document
            .getElementById(
                "editarEsquemaTipo"
            )
            ?.value
            .trim();


    const descripcion =
        document
            .getElementById(
                "editarEsquemaDescripcion"
            )
            ?.value
            .trim();


    const observaciones =
        document
            .getElementById(
                "editarEsquemaObservaciones"
            )
            ?.value
            .trim() ||
        "";


    const idEventoCelebracion =
        document
            .getElementById(
                "editarEsquemaCelebracion"
            )
            ?.value
            .trim() ||
        "";


    const boton =
        document.getElementById(
            "btnGuardarCambiosEsquema"
        );


    const mensaje =
        document.getElementById(
            "adminEditarEsquemaMensaje"
        );


    if (!tipoEsquema) {

        mostrarMensajeEditarEsquema(
            "Selecciona el tipo de esquema.",
            "error"
        );

        return;

    }


    if (!descripcion) {

        mostrarMensajeEditarEsquema(
            "Escribe la descripción del esquema.",
            "error"
        );

        return;

    }


    const detalles = [];


    document
        .querySelectorAll(
            ".editar-esquema-canto-input"
        )
        .forEach(
            input => {

                const canto =
                    input.value.trim();


                if (!canto) {

                    return;

                }


                const momento =
                    input.dataset.momento ||
                    "";


                const observacionesInput =
                    Array
                        .from(
                            document.querySelectorAll(
                                ".editar-esquema-canto-observaciones"
                            )
                        )
                        .find(
                            elemento =>
                                elemento.dataset.momento ===
                                momento
                        );


                detalles.push({
                    momento,
                    canto,
                    observaciones:
                        observacionesInput
                            ?.value
                            .trim() ||
                        ""
                });

            }
        );


    boton.disabled =
        true;


    boton.textContent =
        "Guardando...";


    mostrarMensajeEditarEsquema(
        "Guardando cambios...",
        "validando"
    );


    try {

        const respuesta =
            await fetch(
                URL_API,
                {
                    method:
                        "POST",

                    body:
                        JSON.stringify({
                            accion:
                                "editarEsquema",
                            credential:
                                adminCredential,
                            esquema: {
                                idEsquema,
                                tipoEsquema,
                                descripcion,
                                observaciones,
                                idEventoCelebracion,
                                detalles
                            }
                        })
                }
            );


        const resultado =
            await respuesta.json();


        if (!resultado.ok) {

            throw new Error(
                resultado.error ||
                "No fue posible actualizar el esquema."
            );

        }


        // Los dos cachés quedan obsoletos.
        invalidarDatosAdminEsquemas();
        invalidarDatosApp();


        // Refrescamos la parte pública en paralelo para
        // que al tocar Esquemas en la barra ya esté actualizada.
        const promesaPublica =
            obtenerDatosApp(
                true
            )
            .then(
                data => {
                    renderizarInicio(data);
                    renderizarEsquemas(data);
                    renderizarCantos(data);
                    renderizarCalendario(data);
                    return data;
                }
            )
            .catch(
                error => {
                    console.warn(
                        "No fue posible refrescar la vista pública:",
                        error
                    );
                    return null;
                }
            );


        const datosActualizados =
            await obtenerDatosAdminEsquemas(
                true
            );


        await abrirAdminEsquemas(
            datosActualizados
        );


        const pantalla =
            document.querySelector(
                ".admin-esquemas"
            );


        if (pantalla) {

            pantalla.insertAdjacentHTML(
                "afterbegin",
                `
                    <div class="admin-exito">
                        ✅ Esquema actualizado correctamente.
                    </div>
                `
            );

        }


        // No bloquea la vuelta a Administración.
        promesaPublica.then(
            () => {}
        );


    } catch(error) {

        console.error(
            "Error editando esquema:",
            error
        );


        mostrarMensajeEditarEsquema(
            error.message ||
            "No fue posible actualizar el esquema.",
            "error"
        );


        boton.disabled =
            false;


        boton.textContent =
            "Guardar cambios";

    }

}


// ======================================================
// MENSAJES EDITAR ESQUEMA
// ======================================================

function mostrarMensajeEditarEsquema(
    texto,
    tipo = "exito"
) {

    const mensaje =
        document.getElementById(
            "adminEditarEsquemaMensaje"
        );


    if (!mensaje) {

        return;

    }


    let clase =
        "admin-exito";


    if (
        tipo === "error"
    ) {

        clase =
            "admin-error";

        appCorusUXAplicarErrorBackendFormulario(
            document.getElementById("formEditarEsquema"),
            texto,
            true
        );

    }


    if (
        tipo === "validando"
    ) {

        clase =
            "admin-validando";

    }


    mensaje.innerHTML = `
        <div class="${clase}">
            ${escaparHtml(texto)}
        </div>
    `;

}


// ======================================================
// ELIMINAR ESQUEMA
// ======================================================

async function eliminarEsquemaAdmin(
    idEsquema
) {

    if (
        !adminUsuario ||
        !adminCredential
    ) {

        abrirAccesoAdministracion();

        return;

    }


    try {

        const datos =
            await obtenerDatosAdminEsquemas();


        const esquema =
            (
                Array.isArray(
                    datos.esquemas
                )
                    ? datos.esquemas
                    : []
            )
            .find(
                item =>
                    String(
                        item.idEsquema || ""
                    ) ===
                    String(
                        idEsquema || ""
                    )
            );


        if (!esquema) {

            alert(
                "No fue posible encontrar el esquema."
            );

            return;

        }


        const evento =
            esquema.celebracion
                ?.evento ||
            null;


        const detalleEvento =
            evento
                ? "\n" +
                  obtenerTextoEventoEsquema(
                      evento
                  )
                : "";


        const confirmar =
            window.confirm(
                "¿Eliminar este esquema?\n\n" +
                String(
                    esquema.descripcion ||
                    esquema.tipoEsquema ||
                    idEsquema
                ) +
                detalleEvento +
                "\n\nDejará de mostrarse en AppCorus."
            );


        if (!confirmar) {

            return;

        }


        const respuesta =
            await fetch(
                URL_API,
                {
                    method:
                        "POST",

                    body:
                        JSON.stringify({
                            accion:
                                "eliminarEsquema",
                            credential:
                                adminCredential,
                            idEsquema:
                                idEsquema
                        })
                }
            );


        const resultado =
            await respuesta.json();


        if (!resultado.ok) {

            throw new Error(
                resultado.error ||
                "No fue posible eliminar el esquema."
            );

        }


        invalidarDatosAdminEsquemas();
        invalidarDatosApp();


        const promesaPublica =
            obtenerDatosApp(
                true
            )
            .then(
                data => {
                    renderizarInicio(data);
                    renderizarEsquemas(data);
                    renderizarCantos(data);
                    renderizarCalendario(data);
                    return data;
                }
            )
            .catch(
                error => {
                    console.warn(
                        "No fue posible refrescar la vista pública:",
                        error
                    );
                    return null;
                }
            );


        const datosActualizados =
            await obtenerDatosAdminEsquemas(
                true
            );


        await abrirAdminEsquemas(
            datosActualizados
        );


        const pantalla =
            document.querySelector(
                ".admin-esquemas"
            );


        if (pantalla) {

            pantalla.insertAdjacentHTML(
                "afterbegin",
                `
                    <div class="admin-exito">
                        ✅ Esquema eliminado correctamente.
                    </div>
                `
            );

        }


        promesaPublica.then(
            () => {}
        );


    } catch(error) {

        console.error(
            "Error eliminando esquema:",
            error
        );


        alert(
            error.message ||
            "No fue posible eliminar el esquema."
        );

    }

}


// ======================================================
// NAVEGACIÓN PRINCIPAL
// ======================================================

function mostrarSeccion(id) {
    if (id !== "administracion") appCorus3949Contexto = null;
    const idNavegacion = id === "administracion" && appCorus3949Contexto ? appCorus3949Contexto.origen : id;

    /*
       Al salir de Administración restauramos la identidad
       del coro público seleccionado en la URL.
    */
    if (
        id !== "administracion" &&
        appDataCache
    ) {

        actualizarIdentidadCoro(
            appDataCache
        );

    }


    // ==================================================
    // APAGAR AFINADOR AL SALIR DE SU SECCIÓN
    // ==================================================

    if (
        id !== "afinador" &&
        typeof detenerAfinador === "function"
    ) {

        detenerAfinador();

    }
    // ==========================================
    // CAMBIAR SECCIÓN VISIBLE
    // ==========================================

    document
        .querySelectorAll(
            ".seccion"
        )
        .forEach(
            seccion => {

                seccion.classList.remove(
                    "activa"
                );

            }
        );


    const seccionDestino =
        document.getElementById(
            id
        );


    if (seccionDestino) {

        seccionDestino
            .classList
            .add(
                "activa"
            );

    }


    // ==========================================
    // ACTUALIZAR NAVEGACIÓN INFERIOR
    // ==========================================

    const botonesNav =
        document.querySelectorAll(
            ".bottom-nav .nav-item"
        );


    botonesNav.forEach(
        boton => {

            boton.classList.remove(
                "activo"
            );

        }
    );


    const botonActivo =
        document.querySelector(
            `.bottom-nav .nav-item[data-seccion="${idNavegacion}"]`
        );


    if (botonActivo) {

        botonActivo
            .classList
            .add(
                "activo"
            );

    }


    // ==================================================
    // UX GLOBAL: contexto, accesibilidad y posición
    // ==================================================

    botonesNav.forEach(
        boton => {

            if (
                boton ===
                botonActivo
            ) {

                boton.setAttribute(
                    "aria-current",
                    "page"
                );

            } else {

                boton.removeAttribute(
                    "aria-current"
                );

            }

        }
    );


    const nombresSeccion = {
        inicio: "Inicio",
        esquemas: "Esquemas",
        afinador: "Afinador",
        ensayos: "Calendario",
        cantos: "Biblioteca",
        administracion: "Administración"
    };


    const nombreSeccion =
        id === "administracion" && appCorus3949Contexto?.editor === "cantoral"
            ? "Cantoral"
            : nombresSeccion[idNavegacion] || "AppCorus";


    document.title =
        nombreSeccion === "Inicio"
            ? "AppCorus"
            : nombreSeccion + " · AppCorus";


    const estadoAccesible =
        document.getElementById(
            "appCorusA11yStatus"
        );


    if (estadoAccesible) {

        estadoAccesible.textContent =
            "Sección " +
            nombreSeccion;

    }


    // Al cambiar de sección empezamos siempre desde arriba.
    // En formularios internos no interviene este comportamiento.
    if (
        seccionDestino &&
        !window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } else {

        window.scrollTo(
            0,
            0
        );

    }

}
// ======================================================
// INICIO
// ======================================================

async function cargarInicio(
    datosPrecargados = null
) {

    try {

        const data =
            datosPrecargados ||
            await obtenerDatosApp();


        renderizarInicio(
            data
        );


    } catch(error) {

        console.error(
            "Error inicio:",
            error
        );

    }

}


// ======================================================
// RENDER INICIO
// ======================================================

function renderizarInicio(
    data
) {

    const contenedor =
        document.getElementById(
            "inicioEventos"
        );


    if (
        !contenedor
    ) {

        return;

    }


    contenedor.innerHTML =
        "";


    const ahora =
        new Date();


    const eventos =
        Array.isArray(
            data.eventos
        )

            ? data.eventos

            : [];


    const eventosProximos =
        eventos

            .map(
                evento => {

                    const hora =
                        evento.hora

                            ? evento.hora.substring(
                                0,
                                5
                            )

                            : "00:00";


                    const fechaHora =
                        new Date(

                            `${evento.fechaISO}T${hora}:00`

                        );


                    return {

                        ...evento,

                        fechaHora

                    };

                }
            )

            .filter(
                evento =>
                    evento.fechaHora >=
                    ahora
            )

            .sort(
                (a, b) =>
                    a.fechaHora -
                    b.fechaHora
            )

            .slice(
                0,
                4
            );


    if (
        eventosProximos.length ===
        0
    ) {

        contenedor.innerHTML = `

            <div class="inicio-sin-eventos">

                <div class="inicio-sin-eventos-icono">
                    📅
                </div>

                <h2>
                    No hay eventos próximos
                </h2>

                <p>
                    Cuando agregues un nuevo evento
                    aparecerá aquí.
                </p>

            </div>

        `;


        return;

    }


    const principal =
        eventosProximos[0];


    const estiloPrincipal =
        obtenerEstiloEvento(
            principal.tipo
        );


    const fechaPrincipal =
        formatearFechaInicio(
            principal.fechaHora
        );


    const faltante =
        obtenerTextoFaltante(
            principal.fechaHora
        );


    let html = `

        <div class="inicio-encabezado">

            <p class="inicio-fecha-hoy">
                ${formatearFechaHoy()}
            </p>

            <h2>
                Próximo evento
            </h2>

        </div>


        <div
            class="
                evento-destacado
                ${estiloPrincipal.clase}
            ">

            <div class="evento-destacado-superior">

                <span class="evento-tipo-badge">

                    ${estiloPrincipal.icono}

                    ${escaparHtml(principal.tipo)}

                </span>

                <span class="evento-faltante">
                    ${faltante}
                </span>

            </div>


            <div class="evento-destacado-contenido">

                <div class="evento-fecha-grande">

                    <span class="evento-dia-semana">
                        ${fechaPrincipal.diaSemana}
                    </span>

                    <strong>
                        ${fechaPrincipal.dia}
                    </strong>

                    <span class="evento-mes">
                        ${fechaPrincipal.mes}
                    </span>

                </div>


                <div class="evento-info-principal">

                    <h3>

                        ${
                            escaparHtml(
                                principal.titulo ||
                                principal.tipo
                            )
                        }

                    </h3>

                    <p>
                        🕒 ${escaparHtml(principal.hora)}
                    </p>

                    ${
                        principal.lugar
                            ? `
                                <p>
                                    📍 ${
                                        escaparHtml(
                                            principal.lugar
                                        )
                                    }
                                </p>
                            `
                            : ""
                    }

                </div>

            </div>

        </div>

    `;


    const siguientes =
        eventosProximos.slice(
            1
        );


    if (
        siguientes.length
    ) {

        html += `

            <div class="inicio-proximamente">

                <h3>
                    Próximamente
                </h3>

                <div class="lista-proximos-eventos">

        `;


        siguientes.forEach(
            evento => {

                const estilo =
                    obtenerEstiloEvento(
                        evento.tipo
                    );


                const fecha =
                    formatearFechaCompacta(
                        evento.fechaHora
                    );


                html += `

                    <div
                        class="
                            evento-proximo
                            ${estilo.clase}
                        ">

                        <div class="evento-proximo-fecha">

                            <strong>
                                ${fecha.dia}
                            </strong>

                            <span>
                                ${fecha.mes}
                            </span>

                        </div>


                        <div class="evento-proximo-info">

                            <strong>

                                ${estilo.icono}

                                ${
                                    escaparHtml(
                                        evento.tipo
                                    )
                                }

                            </strong>

                            <span>

                                ${
                                    escaparHtml(
                                        evento.titulo ||
                                        ""
                                    )
                                }

                            </span>

                            <small>

                                🕒 ${
                                    escaparHtml(
                                        evento.hora
                                    )
                                }

                                ${
                                    evento.lugar
                                        ? ` · 📍 ${
                                            escaparHtml(
                                                evento.lugar
                                            )
                                        }`
                                        : ""
                                }

                            </small>

                        </div>

                    </div>

                `;

            }
        );


        html += `

                </div>

            </div>

        `;

    }


    html += `

        <div class="inicio-acciones">

            <button
                class="btn-ver-calendario"
                onclick="mostrarSeccion('ensayos')">

                📅 Ver calendario completo

            </button>

        </div>

    `;


    contenedor.innerHTML =
        html;

}


// ======================================================
// ESTILO EVENTO
// ======================================================

function obtenerEstiloEvento(
    tipo
) {

    const texto =
        String(
            tipo || ""
        )
        .toLowerCase();


    if (
        texto.includes(
            "ensayo"
        )
    ) {

        return {

            icono:
                "🎼",

            clase:
                "evento-ensayo"

        };

    }


    if (
        texto.includes(
            "misa"
        )
    ) {

        return {

            icono:
                "⛪",

            clase:
                "evento-misa"

        };

    }


    if (
        texto.includes(
            "present"
        )
    ) {

        return {

            icono:
                "🎤",

            clase:
                "evento-presentacion"

        };

    }


    if (
        texto.includes(
            "evento"
        )
    ) {

        return {

            icono:
                "✨",

            clase:
                "evento-especial"

        };

    }


    return {

        icono:
            "📌",

        clase:
            "evento-otro"

    };

}


// ======================================================
// FORMATEAR FECHA INICIO
// ======================================================

function formatearFechaInicio(
    fecha
) {

    const dias = [

        "DOM",
        "LUN",
        "MAR",
        "MIÉ",
        "JUE",
        "VIE",
        "SÁB"

    ];


    const meses = [

        "ENERO",
        "FEBRERO",
        "MARZO",
        "ABRIL",
        "MAYO",
        "JUNIO",
        "JULIO",
        "AGOSTO",
        "SEPTIEMBRE",
        "OCTUBRE",
        "NOVIEMBRE",
        "DICIEMBRE"

    ];


    return {

        diaSemana:
            dias[
                fecha.getDay()
            ],

        dia:
            String(
                fecha.getDate()
            )
            .padStart(
                2,
                "0"
            ),

        mes:
            meses[
                fecha.getMonth()
            ]

    };

}


// ======================================================
// FECHA COMPACTA
// ======================================================

function formatearFechaCompacta(
    fecha
) {

    const meses = [

        "ENE",
        "FEB",
        "MAR",
        "ABR",
        "MAY",
        "JUN",
        "JUL",
        "AGO",
        "SEP",
        "OCT",
        "NOV",
        "DIC"

    ];


    return {

        dia:
            fecha.getDate(),

        mes:
            meses[
                fecha.getMonth()
            ]

    };

}


// ======================================================
// FECHA HOY
// ======================================================

function formatearFechaHoy() {

    return new Date()
        .toLocaleDateString(

            "es-MX",

            {

                weekday:
                    "long",

                day:
                    "numeric",

                month:
                    "long"

            }

        );

}


// ======================================================
// TEXTO FALTANTE
// ======================================================

function obtenerTextoFaltante(
    fechaEvento
) {

    const hoy =
        new Date();


    hoy.setHours(
        0,
        0,
        0,
        0
    );


    const evento =
        new Date(
            fechaEvento
        );


    evento.setHours(
        0,
        0,
        0,
        0
    );


    const diferencia =
        Math.round(

            (
                evento -
                hoy
            )

            /

            86400000

        );


    if (
        diferencia === 0
    ) {

        return "Hoy";

    }


    if (
        diferencia === 1
    ) {

        return "Mañana";

    }


    return `Faltan ${diferencia} días`;

}


// ======================================================
// ESQUEMAS
// ======================================================

let indiceEsquema =
    0;


let fechasDisponibles =
    [];


async function cargarEsquemas(
    datosPrecargados = null
) {

    try {

        const data =
            datosPrecargados ||
            await obtenerDatosApp();


        renderizarEsquemas(
            data
        );


    } catch(error) {

        console.error(
            "Error esquemas:",
            error
        );

    }

}


// ======================================================
// RENDER ESQUEMAS
// ======================================================

function renderizarEsquemas(
    data
) {

    const contenedor =
        document.getElementById(
            "listaEsquemas"
        );


    if (
        !contenedor
    ) {

        return;

    }


    contenedor.innerHTML =
        "";


    const esquemas =
        Array.isArray(
            data.esquemas
        )
            ? data.esquemas
            : [];


    if (
        !esquemas.length
    ) {

        contenedor.innerHTML = `

            <div class="card">
                No hay esquemas disponibles.
            </div>

        `;


        return;

    }


    fechasDisponibles =
        [];


    esquemas.forEach(
        item => {

            const clave =
                `${item.fecha}-${item.hora}-${item.descripcion}`;


            if (
                !fechasDisponibles
                    .some(
                        f =>
                            f.clave ===
                            clave
                    )
            ) {

                fechasDisponibles.push({

                    clave,
                    fecha:
                        item.fecha,

                    hora:
                        item.hora,

                    descripcion:
                        item.descripcion

                });

            }

        }
    );


    if (
        indiceEsquema >
        fechasDisponibles.length - 1
    ) {

        indiceEsquema =
            fechasDisponibles.length - 1;

    }


    if (
        indiceEsquema < 0
    ) {

        indiceEsquema =
            0;

    }


    const actual =
        fechasDisponibles[
            indiceEsquema
        ];


    contenedor.innerHTML = `

        <div class="navegacion-esquema">

            <button
                onclick="cambiarEsquema(-1)"
                ${
                    indiceEsquema === 0
                        ? "disabled"
                        : ""
                }>

                ◀

            </button>


            <div class="titulo-esquema">

                <h2>
                    📅 Esquema del ${actual.fecha}
                </h2>

                <p>
                    🕒 ${actual.hora}
                </p>

            </div>


            <button
                onclick="cambiarEsquema(1)"
                ${
                    indiceEsquema ===
                    fechasDisponibles.length - 1
                        ? "disabled"
                        : ""
                }>

                ▶

            </button>

        </div>


        <p class="descripcion-esquema">
            ${escaparHtml(actual.descripcion)}
        </p>


        <div
            class="card"
            id="cardEsquema">
        </div>

    `;


    const card =
        document.getElementById(
            "cardEsquema"
        );


    esquemas
        .filter(
            item =>

                item.fecha ===
                    actual.fecha

                &&

                item.hora ===
                    actual.hora

                &&

                item.descripcion ===
                    actual.descripcion
        )
        .forEach(
            item => {

                card.innerHTML += `

                    <div class="linea-canto">

                        <span class="momento">

                            ${
                                escaparHtml(
                                    item.momento
                                )
                            } :

                        </span>

                        <span class="canto">

                            ${
                                item.canto &&
                                item.canto.trim() !== ""

                                    ? `<span class="appcorus-canto-lit-icon" aria-hidden="true">♫</span> ${
                                        escaparHtml(
                                            item.canto
                                        )
                                    }`

                                    : `
                                        <span class="canto-vacio">
                                            Pendiente
                                        </span>
                                    `
                            }

                        </span>

                    </div>

                `;

            }
        );

}


// ======================================================
// CAMBIAR ESQUEMA
// ======================================================

function cambiarEsquema(
    direccion
) {

    indiceEsquema +=
        direccion;


    if (
        indiceEsquema < 0
    ) {

        indiceEsquema =
            0;

    }


    if (
        indiceEsquema >
        fechasDisponibles.length - 1
    ) {

        indiceEsquema =
            fechasDisponibles.length - 1;

    }


    // No hay fetch.
    renderizarEsquemas(
        appDataCache
    );

}


// ======================================================
// CANTOS
// ======================================================

async function cargarCantos(
    datosPrecargados = null
) {

    try {

        const data =
            datosPrecargados ||
            await obtenerDatosApp();


        renderizarCantos(
            data
        );


    } catch(error) {

        console.error(
            "Error cantos:",
            error
        );

    }

}


// ======================================================
// RENDER CANTOS
// ======================================================

function renderizarCantos(
    data
) {

    const lista =
        document.getElementById(
            "listaCantos"
        );


    if (
        !lista
    ) {

        return;

    }


    const cantos =
        Array.isArray(
            data.cantos
        )
            ? data.cantos
            : [];


    lista.innerHTML =
        "";


    if (
        !cantos.length
    ) {

        lista.innerHTML = `

            <li class="cantos-vacio">

                🎵 No hay categorías disponibles

            </li>

        `;


        return;

    }


    cantos.forEach(
        categoria => {

            lista.innerHTML += `

                <li class="canto-categoria">

                    <a
                        href="${
                            escaparHtml(
                                categoria.url
                            )
                        }"
                        target="_blank"
                        rel="noopener noreferrer">


                        <div class="canto-categoria-icono">
                            🎵
                        </div>


                        <div class="canto-categoria-info">

                            <strong>

                                ${
                                    escaparHtml(
                                        categoria.categoria
                                    )
                                }

                            </strong>

                            <span>
                                Abrir carpeta de cantos
                            </span>

                        </div>


                        <div class="canto-categoria-flecha">
                            ›
                        </div>

                    </a>

                </li>

            `;

        }
    );

}


// ======================================================
// CALENDARIO
// ======================================================

let mesActual =
    0;


let añoActual =
    0;


let eventosCalendario =
    [];


let mesesDisponibles =
    [];


async function cargarCalendario(
    datosPrecargados = null
) {

    try {

        const data =
            datosPrecargados ||
            await obtenerDatosApp();


        renderizarCalendario(
            data
        );


    } catch(error) {

        console.error(
            "Error calendario:",
            error
        );

    }

}


// ======================================================
// RENDER CALENDARIO
// ======================================================

function renderizarCalendario(
    data
) {

    eventosCalendario =
        Array.isArray(
            data.eventos
        )
            ? data.eventos
            : [];


    const calendario =
        document.getElementById(
            "calendarioEventos"
        );


    const detalle =
        document.getElementById(
            "detalleFecha"
        );


    if (
        !calendario ||
        !detalle
    ) {

        return;

    }


    calendario.innerHTML =
        "";


    detalle.innerHTML =
        "";


    const meses = [

        "Enero",
        "Febrero",
        "Marzo",
        "Abril",
        "Mayo",
        "Junio",
        "Julio",
        "Agosto",
        "Septiembre",
        "Octubre",
        "Noviembre",
        "Diciembre"

    ];


    mesesDisponibles =
        [];


    eventosCalendario.forEach(
        evento => {

            if (
                !evento.fechaISO
            ) {

                return;

            }


            const partes =
                evento.fechaISO
                    .split(
                        "-"
                    );


            const anio =
                Number(
                    partes[0]
                );


            const mes =
                Number(
                    partes[1]
                ) - 1;


            const clave =
                `${mes}-${anio}`;


            if (
                !mesesDisponibles.some(
                    item =>
                        item.clave ===
                        clave
                )
            ) {

                mesesDisponibles.push({

                    clave,
                    mes,
                    año:
                        anio

                });

            }

        }
    );


    mesesDisponibles.sort(
        (a, b) =>

            a.año !== b.año
                ? a.año - b.año
                : a.mes - b.mes
    );


    if (
        !mesesDisponibles.length
    ) {

        return;

    }


    const existe =
        mesesDisponibles.some(
            item =>

                item.mes ===
                    mesActual

                &&

                item.año ===
                    añoActual
        );


    if (
        !existe
    ) {

        mesActual =
            mesesDisponibles[0].mes;


        añoActual =
            mesesDisponibles[0].año;

    }


    const primerDia =
        new Date(
            añoActual,
            mesActual,
            1
        )
        .getDay();


    const diasMes =
        new Date(
            añoActual,
            mesActual + 1,
            0
        )
        .getDate();


    calendario.innerHTML = `

        <div class="calendario-panel">

            <div class="cabecera-calendario">

                <button onclick="mesAnterior()">
                    ◀
                </button>


                <div class="titulo-calendario-principal">

                    <h2 class="titulo-calendario">
                        📅 Calendario
                    </h2>

                    <p class="subtitulo-calendario">

                        ${meses[mesActual]}
                        ${añoActual}

                    </p>

                </div>


                <button onclick="mesSiguiente()">
                    ▶
                </button>

            </div>


            <div class="calendar-grid">

                <div class="calendar-weekday">L</div>
                <div class="calendar-weekday">M</div>
                <div class="calendar-weekday">M</div>
                <div class="calendar-weekday">J</div>
                <div class="calendar-weekday">V</div>
                <div class="calendar-weekday">S</div>
                <div class="calendar-weekday">D</div>

            </div>

        </div>

    `;


    const grid =
        calendario.querySelector(
            ".calendar-grid"
        );


    const offset =
        primerDia === 0
            ? 6
            : primerDia - 1;


    for (
        let i = 0;
        i < offset;
        i++
    ) {

        grid.innerHTML += `

            <div class="calendar-empty">
            </div>

        `;

    }


    for (
        let dia = 1;
        dia <= diasMes;
        dia++
    ) {

        const eventosDia =
            obtenerEventosDia(
                dia
            );


        const color =
            eventosDia.length

                ? obtenerClaseCalendario(
                    eventosDia[0].tipo
                )

                : "";


        grid.innerHTML += `

            <div
                class="
                    calendar-day
                    ${color}
                    ${
                        eventosDia.length
                            ? "has-event"
                            : ""
                    }
                "
                data-day="${dia}"
                onclick="mostrarEventosDia(${dia})">

                ${dia}

            </div>

        `;

    }

}


// ======================================================
// EVENTOS DE UN DÍA
// ======================================================

function obtenerEventosDia(
    dia
) {

    return eventosCalendario.filter(
        evento => {

            if (
                !evento.fechaISO
            ) {

                return false;

            }


            const partes =
                evento.fechaISO
                    .split(
                        "-"
                    );


            return (

                Number(
                    partes[2]
                ) === dia

                &&

                Number(
                    partes[1]
                ) - 1 === mesActual

                &&

                Number(
                    partes[0]
                ) === añoActual

            );

        }
    );

}


// ======================================================
// MOSTRAR EVENTOS DÍA
// ======================================================

function mostrarEventosDia(
    dia
) {

    document
        .querySelectorAll(
            ".calendar-day"
        )
        .forEach(
            elemento => {

                elemento.classList.remove(
                    "selected"
                );

            }
        );


    document
        .querySelector(
            `.calendar-day[data-day="${dia}"]`
        )
        ?.classList
        .add(
            "selected"
        );


    const detalle =
        document.getElementById(
            "detalleFecha"
        );


    const lista =
        obtenerEventosDia(
            dia
        );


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


    detalle.innerHTML = `

        <div class="card card-dia-seleccionado">

            <h2>

                📅 ${dia} de
                ${meses[mesActual]}

            </h2>

            <p>
                ${lista.length}
                evento(s) programado(s)
            </p>

        </div>

    `;


    lista.forEach(
        evento => {

            const estilo =
                obtenerEstiloCalendario(
                    evento.tipo
                );


            detalle.innerHTML += `

                <div class="card card-evento-calendario">

                    <div
                        class="
                            tipo-chip
                            ${estilo.clase}
                        ">

                        ${estilo.etiqueta}

                    </div>


                    <div class="evento-contenido">

                        <h3>

                            ${
                                escaparHtml(
                                    evento.titulo
                                )
                            }

                        </h3>

                        <p>

                            ⏰ ${
                                escaparHtml(
                                    evento.hora
                                )
                            }

                        </p>

                        <p>

                            📍 ${
                                evento.lugar

                                    ? escaparHtml(
                                        evento.lugar
                                    )

                                    : "Sin ubicación"
                            }

                        </p>

                    </div>

                </div>

            `;

        }
    );

}


// ======================================================
// CLASE CALENDARIO
// ======================================================

function obtenerClaseCalendario(
    tipo
) {

    const texto =
        String(
            tipo || ""
        )
        .toLowerCase();


    if (
        texto.includes(
            "misa"
        )
    ) {

        return "calendar-misa";

    }


    if (
        texto.includes(
            "ensayo"
        )
    ) {

        return "calendar-ensayo";

    }


    if (
        texto.includes(
            "present"
        )
    ) {

        return "calendar-presentacion";

    }


    if (
        texto.includes(
            "evento"
        )
    ) {

        return "calendar-evento";

    }


    return "";

}


// ======================================================
// CHIP CALENDARIO
// ======================================================

function obtenerEstiloCalendario(
    tipo
) {

    const texto =
        String(
            tipo || ""
        )
        .toLowerCase();


    if (
        texto.includes(
            "misa"
        )
    ) {

        return {

            clase:
                "tipo-misa-chip",

            etiqueta:
                "🟡 Misa"

        };

    }


    if (
        texto.includes(
            "ensayo"
        )
    ) {

        return {

            clase:
                "tipo-ensayo-chip",

            etiqueta:
                "🔵 Ensayo"

        };

    }


    if (
        texto.includes(
            "present"
        )
    ) {

        return {

            clase:
                "tipo-presentacion-chip",

            etiqueta:
                "🟣 Presentación"

        };

    }


    return {

        clase:
            "tipo-evento-chip",

        etiqueta:
            "🟢 Evento"

    };

}


// ======================================================
// MES ANTERIOR
// ======================================================

function mesAnterior() {

    const indice =
        mesesDisponibles
            .findIndex(
                item =>

                    item.mes ===
                        mesActual

                    &&

                    item.año ===
                        añoActual
            );


    if (
        indice > 0
    ) {

        mesActual =
            mesesDisponibles[
                indice - 1
            ].mes;


        añoActual =
            mesesDisponibles[
                indice - 1
            ].año;


        // No hay fetch.
        renderizarCalendario(
            appDataCache
        );

    }

}


// ======================================================
// MES SIGUIENTE
// ======================================================

function mesSiguiente() {

    const indice =
        mesesDisponibles
            .findIndex(
                item =>

                    item.mes ===
                        mesActual

                    &&

                    item.año ===
                        añoActual
            );


    if (
        indice >= 0 &&
        indice <
        mesesDisponibles.length - 1
    ) {

        mesActual =
            mesesDisponibles[
                indice + 1
            ].mes;


        añoActual =
            mesesDisponibles[
                indice + 1
            ].año;


        // No hay fetch.
        renderizarCalendario(
            appDataCache
        );

    }

}


// ======================================================
// FILTRO CANTOS
// ======================================================

function filtrarCantos() {

    const texto =
        document
            .getElementById(
                "buscarCanto"
            )
            ?.value
            .toLowerCase() ||
        "";


    document
        .querySelectorAll(
            "#listaCantos li"
        )
        .forEach(
            item => {

                item.style.display =
                    item.textContent
                        .toLowerCase()
                        .includes(
                            texto
                        )

                        ? ""

                        : "none";

            }
        );

}


// ======================================================
// ACCESO SIMPLE A COROS
// ======================================================

function escaparAccesoCoro(
    valor
) {

    return String(
        valor == null
            ? ""
            : valor
    )
    .replace(
        /&/g,
        "&amp;"
    )
    .replace(
        /</g,
        "&lt;"
    )
    .replace(
        />/g,
        "&gt;"
    )
    .replace(
        /"/g,
        "&quot;"
    )
    .replace(
        /'/g,
        "&#039;"
    );

}


function cerrarPantallaAccesoCoro() {

    document
        .getElementById(
            "appCorusAccesoCoro"
        )
        ?.remove();

}


function mostrarErrorAccesoCoro(
    mensaje
) {

    const elemento =
        document.getElementById(
            "appCorusAccesoError"
        );


    if (!elemento) {

        return;

    }


    elemento.textContent =
        String(
            mensaje ||
            ""
        );


    elemento.style.display =
        mensaje
            ? "block"
            : "none";

}


async function mostrarPantallaAccesoCoro() {
    if (document.getElementById("appCorusAccesoCoro")) return;

    const overlay = document.createElement("div");
    overlay.id = "appCorusAccesoCoro";
    overlay.className = "appcorus-v38-login-overlay";
    overlay.innerHTML = `
      <div class="appcorus-v38-login-card appcorus-v3819-login-card">
        <div class="appcorus-v38-login-brand">
          <img src="assets/logoAppCorusSimbolo.png" alt="AppCorus">
          <h1>AppCorus</h1>
          <p>Elige cómo quieres entrar.</p>
        </div>

        <div id="appCorusAccesoError" class="appcorus-v38-login-error" hidden></div>

        <div class="appcorus-v38-tabs appcorus-v3819-tabs" role="tablist" aria-label="Tipo de acceso">
          <button type="button" class="activo" data-v38-tab="miembro">Integrante</button>
          <button type="button" data-v38-tab="google">Coordinador / Tesorero</button>
        </div>

        <section id="appCorusV38TabMiembro" class="appcorus-v38-tabpanel appcorus-v3819-login-panel">
          <div class="appcorus-v3819-step-head"><span>1</span><div><strong>Selecciona tu coro</strong><small>Elige el coro al que perteneces.</small></div></div>
          <label class="appcorus-v3819-field">
            <span>Coro</span>
            <select id="appCorusAccesoSelect"><option value="COR000001">Nueva Alianza con Cristo</option></select>
          </label>
          <div id="appCorusCorosEstado" class="appcorus-v3823-estado appcorus-v3823-estado-info" role="status" aria-live="polite">Catálogo local disponible. Consultando servidor…</div>

          <div class="appcorus-v3819-step-head"><span>2</span><div><strong>Escribe la clave</strong><small>Usa la clave que te dio tu Coordinador.</small></div></div>
          <label class="appcorus-v3819-field">
            <span>Clave del coro</span>
            <input id="appCorusAccesoClave" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password" placeholder="4 a 6 dígitos">
          </label>

          <label class="appcorus-v38-recordar"><input id="appCorusV38Recordar" type="checkbox" checked> Recordar mi acceso en este dispositivo</label>
          <button id="appCorusAccesoEntrar" class="appcorus-v38-primary appcorus-v3819-main-action" type="button">Entrar a AppCorus</button>
        </section>

        <section id="appCorusV38TabGoogle" class="appcorus-v38-tabpanel appcorus-v3819-login-panel" hidden>
          <div class="appcorus-v3819-simple-note">
            <strong>Acceso de Coordinación y Tesorería</strong>
            <span>También se usa para el acceso de Tesorería. AppCorus abrirá únicamente lo que tengas autorizado.</span>
          </div>

          <div class="appcorus-v3819-step-head"><span>1</span><div><strong>Selecciona tu coro</strong><small>Debes elegirlo antes de continuar con Google.</small></div></div>
          <label class="appcorus-v3819-field">
            <span>Coro</span>
            <select id="appCorusV38GoogleCoro"><option value="COR000001">Nueva Alianza con Cristo</option></select>
          </label>
          <div id="appCorusCorosEstadoGoogle" class="appcorus-v3823-estado appcorus-v3823-estado-info" role="status" aria-live="polite">Catálogo local disponible. Consultando servidor…</div>

          <div class="appcorus-v3819-step-head"><span>2</span><div><strong>Confirma tu cuenta</strong><small>Usa la cuenta de Google que fue registrada para este coro.</small></div></div>
          <div id="appCorusV38GoogleHelp" class="appcorus-v3819-google-help">Selecciona un coro para continuar.</div>
          <div id="appCorusV38GoogleButton" class="appcorus-v38-google-button"></div>
          <label class="appcorus-v38-recordar"><input id="appCorusV38RecordarGoogle" type="checkbox" checked> Mantener mi sesión iniciada</label>
        </section>
      </div>`;
    document.body.appendChild(overlay);

    const mostrarError = texto => {
      const e = document.getElementById("appCorusAccesoError");
      if (!e) return;
      e.textContent = texto || "";
      e.hidden = !texto;
    };

    const mostrarEstadoCoros = (texto, tipo = "info") => {
      ["appCorusCorosEstado", "appCorusCorosEstadoGoogle"].forEach(id => {
        const e = document.getElementById(id);
        if (!e) return;
        e.textContent = texto || "";
        e.className = `appcorus-v3823-estado appcorus-v3823-estado-${tipo}`;
      });
    };

    const aplicarCoros = (coros, seleccionarUnico = false) => {
      const lista = appCorusNormalizarCoros(coros);
      if (!lista.length) return false;
      const opciones = (lista.length === 1 && seleccionarUnico)
        ? lista.map(c => `<option value="${escaparHtml(c.idCoro)}" selected>${escaparHtml(c.nombreCoro)}</option>`).join("")
        : `<option value="">Selecciona tu coro</option>` + lista.map(c => `<option value="${escaparHtml(c.idCoro)}">${escaparHtml(c.nombreCoro)}</option>`).join("");
      const selectMiembro = document.getElementById("appCorusAccesoSelect");
      const selectGoogle = document.getElementById("appCorusV38GoogleCoro");
      if (selectMiembro) selectMiembro.innerHTML = opciones;
      if (selectGoogle) selectGoogle.innerHTML = opciones;
      return true;
    };

    // V3.8.2.4: el login queda interactivo ANTES de consultar el backend.
    // Nunca se bloquean botones/eventos esperando listarCoros.
    const corosInicialesGuardados = appCorusLeerCorosDisponiblesGuardados();
    const corosIniciales = corosInicialesGuardados.length
      ? corosInicialesGuardados
      : [{ idCoro: CORO_PREDETERMINADO, nombreCoro: "Nueva Alianza con Cristo" }];
    aplicarCoros(corosIniciales, corosIniciales.length === 1);

    try {
      appCorusV3802PrepararUIIOSLogin();
    } catch(error) {
      console.warn("AppCorus: la preparación de UI iOS no pudo completarse.", error);
    }
    try {
      appCorusV3802MostrarErrorPendienteIOS();
    } catch(error) {
      console.warn("AppCorus: no fue posible restaurar el estado de login iOS.", error);
    }

    document.querySelectorAll("[data-v38-tab]").forEach(b => b.addEventListener("click", () => {
      document.querySelectorAll("[data-v38-tab]").forEach(x => x.classList.toggle("activo", x === b));
      const miembro = b.dataset.v38Tab === "miembro";
      document.getElementById("appCorusV38TabMiembro").hidden = !miembro;
      document.getElementById("appCorusV38TabGoogle").hidden = miembro;
      if (!miembro) appCorusV38RenderGoogleLogin();
      mostrarError("");
    }));

    document.getElementById("appCorusV38GoogleCoro")?.addEventListener("change", () => {
      const contenedor = document.getElementById("appCorusV38GoogleButton");
      if (contenedor) {
        contenedor.dataset.renderizado = "";
        contenedor.innerHTML = "";
      }
      appCorusV38RenderGoogleLogin();
      mostrarError("");
      if (appCorusEsIOS()) appCorusV3802GuardarRetornoIOS();
    });

    const entrarMiembro = async () => {
      const boton = document.getElementById("appCorusAccesoEntrar");
      const idCoro = document.getElementById("appCorusAccesoSelect")?.value || "";
      const clave = document.getElementById("appCorusAccesoClave")?.value || "";
      const recordar = document.getElementById("appCorusV38Recordar")?.checked ?? true;
      if (!idCoro) return mostrarError("Selecciona tu coro.");
      if (!clave) return mostrarError("Escribe la clave que te proporcionó tu Coordinador.");

      boton.disabled = true;
      boton.textContent = "Entrando…";
      mostrarError("");

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      try {
        const r = await fetch(URL_API, {
          method: "POST",
          body: JSON.stringify({accion:"iniciarSesionCoro", idCoro, clave, recordar}),
          signal: controller.signal,
          cache: "no-store"
        });
        const data = await r.json();
        if (!data.ok) throw new Error(data.error || "No fue posible entrar al coro.");
        await appCorusV38CompletarLogin(data, recordar);
      } catch(error) {
        const mensaje = error?.name === "AbortError"
          ? "No fue posible contactar el servidor de AppCorus en 12 segundos. Si estás en una red corporativa, prueba desde otra red o dispositivo."
          : (error.message || "No fue posible entrar al coro.");
        mostrarError(mensaje);
        boton.disabled = false;
        boton.textContent = "Entrar a AppCorus";
      } finally {
        clearTimeout(timeout);
      }
    };

    document.getElementById("appCorusAccesoEntrar")?.addEventListener("click", entrarMiembro);
    document.getElementById("appCorusAccesoClave")?.addEventListener("keydown", e => { if (e.key === "Enter") entrarMiembro(); });

    // Carga del catálogo real EN SEGUNDO PLANO. Nunca bloquea el login.
    void (async () => {
      try {
        const coros = await obtenerCorosDisponibles();
        aplicarCoros(coros, coros.length === 1);
        if (window.APPCORUS_COROS_MODO_RESPALDO) {
          mostrarEstadoCoros("Servidor no disponible: usando catálogo de respaldo.", "warn");
        } else {
          mostrarEstadoCoros(`${coros.length} coro${coros.length === 1 ? "" : "s"} disponible${coros.length === 1 ? "" : "s"}.`, "ok");
        }
      } catch(error) {
        mostrarEstadoCoros("No fue posible consultar el servidor. Puedes usar el catálogo de respaldo.", "warn");
      }
    })();
}

function asegurarBotonCambiarCoro() {
    const header = document.querySelector(".app-header, header.app-header");
    const contenido = document.querySelector(".header-contenido");
    if (!header || !contenido) return;

    let fila = document.getElementById("appCorusHeaderSesionFila");
    if (!fila) {
        fila = document.createElement("div");
        fila.id = "appCorusHeaderSesionFila";
        fila.className = "appcorus-header-sesion-fila";
        contenido.insertAdjacentElement("afterend", fila);
    }

    let boton = document.getElementById("btnCambiarCoroAppCorus");
    if (!boton) {
        boton = document.createElement("button");
        boton.id = "btnCambiarCoroAppCorus";
        boton.type = "button";
        boton.className = "appcorus-v38-sesion-btn appcorus-header-sesion-boton";
    }

    if (boton.parentElement !== fila) {
        fila.appendChild(boton);
    }

    const sesion = appCorusV38LeerSesion();
    if (!sesion) {
        boton.hidden = true;
        fila.hidden = true;
        return;
    }

    fila.hidden = false;
    boton.hidden = false;
    const esSuper = appCorusV3801EsSuper(sesion?.usuario);

    if (esSuper) {
        boton.textContent = "⇄ Cambiar coro";
        boton.title = "Cambiar el coro que estás administrando";
        boton.onclick = () => appCorusV38AbrirPanelSesion();
        return;
    }

    boton.textContent = "↪ Cerrar sesión";
    boton.title = "Cerrar sesión de AppCorus";
    boton.onclick = () => appCorusV38CerrarSesion();
}


// ======================================================
// CARGA INICIAL ROBUSTA Y OPTIMIZADA
// APPCORUS V3.4
// ======================================================
//
// app.js puede ser cargado dinámicamente por boot.js.
// Si DOMContentLoaded ya ocurrió, el listener antiguo nunca
// se ejecutaba y la pantalla de Inicio quedaba vacía.
//
// Esta versión funciona en ambos casos:
// 1) app.js carga antes de DOMContentLoaded.
// 2) app.js carga después de DOMContentLoaded.
//
// Inicio se renderiza primero. Las demás secciones se
// preparan después usando el mismo JSON, sin otro fetch.
// ======================================================

let appCorusInicializando = false;
let appCorusInicializada = false;

async function inicializarAppCorus() {

    if (new URL(window.location.href).searchParams.get("ios_google_code")) {
        const procesadoIOS = await appCorusV3802ProcesarRetornoGoogleIOS();
        if (procesadoIOS) {
            // La sesión ya quedó guardada; continúa la carga normal.
        }
    }

    if (
        appCorusInicializando ||
        appCorusInicializada
    ) {
        return;
    }

    appCorusInicializando = true;


    if (
        !obtenerAccesoCoroGuardado()
    ) {

        await mostrarPantallaAccesoCoro();

        appCorusInicializando =
            false;

        return;

    }


    const contenedorInicio =
        document.getElementById(
            "inicioEventos"
        );

    if (
        contenedorInicio &&
        !contenedorInicio.innerHTML.trim()
    ) {
        contenedorInicio.innerHTML = `
            <div class="inicio-sin-eventos">
                <div class="inicio-sin-eventos-icono">⏳</div>
                <h2>Cargando próximos eventos...</h2>
            </div>
        `;
    }

    try {

        // Una sola consulta para toda la app.
        const data =
            await obtenerDatosApp();


        // Actualiza el nombre visible según el coro cargado.
        actualizarIdentidadCoro(
            data
        );


        // Prioridad absoluta: Inicio.
        renderizarInicio(
            data
        );

        appCorusInicializada = true;
        
        //Mostrar version de la App
        mostrarVersionAppCorus();

        // El resto se prepara después sin otro fetch.
        const prepararSeccionesSecundarias =
            () => {

                renderizarEsquemas(
                    data
                );

                renderizarCantos(
                    data
                );

                renderizarCalendario(
                    data
                );

            };

        if (
            "requestIdleCallback" in window
        ) {

            window.requestIdleCallback(
                prepararSeccionesSecundarias,
                { timeout: 1000 }
            );

        } else {

            setTimeout(
                prepararSeccionesSecundarias,
                0
            );

        }

        console.log(
            "✅ AppCorus: Inicio cargado correctamente."
        );

    } catch(error) {

        console.error(
            "Error cargando AppCorus:",
            error
        );


        if (
            error &&
            error.codigo ===
                "ACCESO_CORO"
        ) {

            limpiarAccesoCoro();

            cerrarPantallaAccesoCoro();

            await mostrarPantallaAccesoCoro();

            return;

        }


        if (contenedorInicio) {

            contenedorInicio.innerHTML = `
                <div class="inicio-sin-eventos">
                    <div class="inicio-sin-eventos-icono">⚠️</div>
                    <h2>No fue posible cargar los eventos</h2>
                    <p>Revisa tu conexión e inténtalo nuevamente.</p>
                    <button
                        type="button"
                        onclick="reintentarCargaInicioAppCorus()">
                        Reintentar
                    </button>
                </div>
            `;

        }

    } finally {

        appCorusInicializando = false;

    }
}

async function reintentarCargaInicioAppCorus() {

    appCorusInicializada = false;
    invalidarDatosApp();
    await inicializarAppCorus();

}

// ======================================================
// ARRANQUE COMPATIBLE CON BOOT.JS
// ======================================================

if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        inicializarAppCorus,
        { once: true }
    );

} else {

    // boot.js cargó app.js después de DOMContentLoaded.
    inicializarAppCorus();

}
// ======================================================
// APPCORUS V3.5 - CANTOS DIRECTOS + RENDIMIENTO
// PEGAR AL FINAL DE js/app.js
// ======================================================

let v35ArchivosCantosCache = null;
let v35ArchivosCantosPromise = null;
let v35ArchivosCantosCacheHora = 0;

const V35_ARCHIVOS_CANTOS_TTL =
    15 * 60 * 1000;


let v35EsquemasAgrupadosFuente =
    null;

let v35EsquemasAgrupadosCache =
    [];


// ======================================================
// OBTENER CANTOS DE DRIVE
// ======================================================

async function v35ObtenerArchivosCantos(
    forzar = false
) {

    if (
        !adminUsuario ||
        !adminCredential
    ) {

        throw new Error(
            "La sesión de administración no está disponible."
        );

    }


    const cacheVigente =
        v35ArchivosCantosCache &&
        (
            Date.now() -
            v35ArchivosCantosCacheHora
        ) <
        V35_ARCHIVOS_CANTOS_TTL;


    if (
        !forzar &&
        cacheVigente
    ) {

        return v35ArchivosCantosCache;

    }


    if (
        !forzar &&
        v35ArchivosCantosPromise
    ) {

        return v35ArchivosCantosPromise;

    }


    const consulta =
        appCorusFetchConTimeout(
            URL_API,
            {
                method:
                    "POST",
                cache:
                    "no-store",

                body:
                    JSON.stringify({

                        accion:
                            "obtenerArchivosCantos",

                        credential:
                            adminCredential,

                        forzar:
                            forzar

                    })
            },
            15000
        )
        .then(
            async respuesta => {

                if (!respuesta.ok) {

                    throw new Error(
                        "Error HTTP " +
                        respuesta.status
                    );

                }


                const resultado =
                    await respuesta.json();


                if (!resultado.ok) {

                    throw new Error(
                        resultado.error ||
                        "No fue posible cargar los cantos."
                    );

                }


                return resultado;

            }
        );


    v35ArchivosCantosPromise =
        consulta;


    try {

        const resultado =
            await consulta;


        v35ArchivosCantosCache =
            resultado;

        v35ArchivosCantosCacheHora =
            Date.now();


        return resultado;


    } finally {

        if (
            v35ArchivosCantosPromise ===
            consulta
        ) {

            v35ArchivosCantosPromise =
                null;

        }

    }

}


// ======================================================
// PRECARGAR CANTOS EN SEGUNDO PLANO
// ======================================================

function v35PrecalentarArchivosCantos() {

    v35ObtenerArchivosCantos()
        .catch(
            error => {

                console.warn(
                    "No fue posible precargar el catálogo de cantos:",
                    error
                );

            }
        );

}


// ======================================================
// FILTRAR CANTOS POR MOMENTO
// ======================================================

function v35ArchivosPorMomento(
    datosArchivos,
    momento
) {

    const clave =
        normalizarTextoEsquema(
            momento
        );


    const archivos =
        Array.isArray(
            datosArchivos &&
            datosArchivos.archivos
        )
            ? datosArchivos.archivos
            : [];


    return archivos.filter(
        archivo =>
            normalizarTextoEsquema(
                archivo.momento
            ) ===
            clave
    );

}


// ======================================================
// OPCIONES DEL SELECT
// ======================================================

function v35OpcionesCanto(
    momento,
    datosArchivos,
    idSeleccionado = "",
    cantoActual = ""
) {

    const archivos =
        v35ArchivosPorMomento(
            datosArchivos,
            momento
        );


    const idActual =
        String(
            idSeleccionado ||
            ""
        ).trim();


    const nombreActual =
        String(
            cantoActual ||
            ""
        ).trim();


    const opciones = [

        `
            <option value="">
                Sin canto
            </option>
        `

    ];


    let existeActual =
        false;


    archivos.forEach(
        archivo => {

            const idArchivo =
                String(
                    archivo.idArchivo ||
                    ""
                ).trim();


            const seleccionado =
                idArchivo &&
                idArchivo ===
                idActual;


            if (seleccionado) {

                existeActual =
                    true;

            }


            opciones.push(

                `
                    <option

                        value="${escaparHtml(
                            idArchivo
                        )}"

                        data-nombre="${escaparHtml(
                            archivo.nombre ||
                            ""
                        )}"

                        ${
                            seleccionado
                                ? "selected"
                                : ""
                        }>

                        ${escaparHtml(
                            archivo.nombre ||
                            "Canto"
                        )}

                    </option>
                `

            );

        }
    );


    // Compatibilidad con cantos antiguos.
    if (
        nombreActual &&
        !existeActual
    ) {

        opciones.push(

            `
                <option

                    value="__legacy__"

                    data-nombre="${escaparHtml(
                        nombreActual
                    )}"

                    selected>

                    ${escaparHtml(
                        nombreActual
                    )}

                    ·

                    ${
                        idActual
                            ? "archivo actual"
                            : "sin enlace"
                    }

                </option>
            `

        );

    }


       if (
        !archivos.length &&
        !nombreActual
    ) {

        opciones.push(

            `
                <option
                    value=""
                    disabled>

                    No hay cantos disponibles para
                    ${escaparHtml(momento)}

                </option>
            `

        );

    }


    return opciones.join("");

}


// ======================================================
// CAMBIAR INPUT POR SELECT
// ======================================================

function v35CrearSelectDesdeInput(

    input,
    datosArchivos,
    idArchivoActual = "",
    cantoActual = ""

) {

    // V3.8.4.3: los cantos ya no se capturan con listas desplegables.
    // Conservamos el input y el selector inteligente trabaja sobre él.
    if (!input) return;
    input.dataset.idArchivoActual = String(idArchivoActual || input.dataset.idArchivoActual || "");
    input.dataset.cantoActual = String(cantoActual || input.value || input.dataset.cantoActual || "");
    input.readOnly = true;
    input.setAttribute("aria-readonly", "true");
    input.placeholder = "Toca Elegir canto";
}


// ======================================================
// CONVERTIR FORMULARIO NUEVO
// ======================================================

async function v35ConvertirFormularioNuevo() {

    const inputs =
        Array.from(

            document.querySelectorAll(
                ".esquema-canto-input"
            )

        );


    if (!inputs.length) {

        return;

    }


    const datosArchivos =
        await v35ObtenerArchivosCantos();


    inputs.forEach(
        input => {

            if (
                !document.body.contains(
                    input
                )
            ) {

                return;

            }


            v35CrearSelectDesdeInput(
                input,
                datosArchivos
            );

        }
    );

}


// ======================================================
// CONVERTIR FORMULARIO EDITAR
// ======================================================

async function v35ConvertirFormularioEditar(
    idEsquema
) {

    const inputs =
        Array.from(

            document.querySelectorAll(
                ".editar-esquema-canto-input"
            )

        );


    if (!inputs.length) {

        return;

    }


    const resultados =
        await Promise.all([

            v35ObtenerArchivosCantos(),

            obtenerDatosAdminEsquemas()

        ]);


    const datosArchivos =
        resultados[0];

    const datosAdmin =
        resultados[1];


    const esquema =
        (
            datosAdmin.esquemas ||
            []
        )
        .find(

            item =>
                String(
                    item.idEsquema
                ) ===
                String(
                    idEsquema
                )

        );


    const detalles =
        Array.isArray(
            esquema &&
            esquema.detalles
        )
            ? esquema.detalles
            : [];


    inputs.forEach(
        input => {

            if (appCorusNumeroCantoAdicional(input.dataset.momento)) return;
            if (
                !document.body.contains(
                    input
                )
            ) {

                return;

            }


            const momento =
                input.dataset.momento ||
                "";


            const detalle =
                detalles.find(

                    item =>

                        normalizarTextoEsquema(
                            item.momento
                        )

                        ===

                        normalizarTextoEsquema(
                            momento
                        )

                ) ||
                {};


            v35CrearSelectDesdeInput(

                input,
                datosArchivos,

                detalle.idArchivo ||
                "",

                detalle.canto ||
                input.value ||
                ""

            );

        }
    );

}


// ======================================================
// ADMIN ESQUEMAS
// PRECARGAR CANTOS SIN BLOQUEAR
// ======================================================

const v35AbrirAdminEsquemasOriginal =
    abrirAdminEsquemas;


abrirAdminEsquemas =
    async function(
        datosPrecargados = null
    ) {

        const resultado =
            await v35AbrirAdminEsquemasOriginal(
                datosPrecargados
            );


        v35PrecalentarArchivosCantos();


        return resultado;

    };


// ======================================================
// NUEVO ESQUEMA
// ======================================================

const v35AbrirNuevoOriginal =
    abrirFormularioNuevoEsquema;


abrirFormularioNuevoEsquema =
    async function() {

        const resultado =
            await v35AbrirNuevoOriginal();


        try {

            await v35ConvertirFormularioNuevo();

        } catch(error) {

            console.error(
                "Error cargando cantos en Nuevo esquema:",
                error
            );


            mostrarMensajeNuevoEsquema(

                "No fue posible cargar los cantos de Drive.",

                "error"

            );

        }


        return resultado;

    };


// ======================================================
// EDITAR ESQUEMA
// ======================================================

const v35EditarEsquemaOriginal =
    editarEsquemaAdmin;


editarEsquemaAdmin =
    async function(
        idEsquema
    ) {

        const resultado =
            await v35EditarEsquemaOriginal(
                idEsquema
            );


        try {

            await v35ConvertirFormularioEditar(
                idEsquema
            );

        } catch(error) {

            console.error(
                "Error cargando cantos en Editar esquema:",
                error
            );


            mostrarMensajeEditarEsquema(

                "No fue posible cargar los cantos de Drive.",

                "error"

            );

        }


        return resultado;

    };


// ======================================================
// GUARDAR NUEVO ESQUEMA
// ======================================================

guardarNuevoEsquema =
    async function() {
    if (!appCorus3949EsAdmin()) { alert("Tu sesión no tiene permiso para guardar cambios."); return; }
    const contextoCaptura = appCorus3949Contexto;
    if (contextoCaptura && !appCorus3949Vigente(contextoCaptura)) return;


        const tipoEsquema =
            document
                .getElementById(
                    "nuevoEsquemaTipo"
                )
                ?.value
                .trim();


        const descripcion =
            document
                .getElementById(
                    "nuevoEsquemaDescripcion"
                )
                ?.value
                .trim();


        const observaciones =
            document
                .getElementById(
                    "nuevoEsquemaObservaciones"
                )
                ?.value
                .trim() ||
            "";


        const idEventoCelebracion =
            document
                .getElementById(
                    "nuevoEsquemaCelebracion"
                )
                ?.value
                .trim() ||
            "";


        const boton =
            document.getElementById(
                "btnGuardarNuevoEsquema"
            );


        if (!tipoEsquema) {

            mostrarMensajeNuevoEsquema(

                "Selecciona el tipo de esquema.",

                "error"

            );

            return;

        }


        if (!descripcion) {

            mostrarMensajeNuevoEsquema(

                "Escribe la descripción del esquema.",

                "error"

            );

            return;

        }


        let detalles =
            [];


        document
            .querySelectorAll(
                ".esquema-canto-input"
            )
            .forEach(input => {
                const canto = String(input.value || input.dataset.cantoActual || "").trim();
                if (!canto) return;

                const idArchivo = String(input.dataset.idArchivoActual || "").trim();
                const momento = input.dataset.momento || "";
                const contenedor = input.closest(".admin-esquema-momento");
                const observacionesInput = contenedor?.querySelector(".esquema-canto-observaciones");

                detalles.push({
                    momento,
                    canto,
                    observaciones: observacionesInput?.value.trim() || "",
                    idArchivo
                });
            });
        detalles = appCorusNumerarDetalles3945(detalles);

        if (boton) {

            boton.disabled =
                true;

            boton.textContent =
                "Guardando...";

        }


        mostrarMensajeNuevoEsquema(

            "Guardando esquema...",

            "validando"

        );


        try {
            await appCorusVerificarCatalogoExtras3946(detalles);

            const respuesta =
                await fetch(

                    URL_API,

                    {

                        method:
                            "POST",

                        body:
                            JSON.stringify({

                                accion:
                                    "crearEsquema",

                                credential:
                                    adminCredential,

                                esquema: {

                                    tipoEsquema:
                                        tipoEsquema,

                                    descripcion:
                                        descripcion,

                                    observaciones:
                                        observaciones,

                                    idEventoCelebracion:
                                        idEventoCelebracion,

                                    idsEventosEnsayo:
                                        [],

                                    detalles:
                                        detalles

                                }

                            })

                    }

                );


            const resultado =
                await respuesta.json();


            if (!resultado.ok) {

                throw new Error(

                    resultado.error ||

                    "No fue posible crear el esquema."

                );

            }


            invalidarDatosAdminEsquemas();

            invalidarDatosApp();


            const promesaPublica =
                obtenerDatosApp(
                    true
                )
                .then(

                    data => {

                        renderizarInicio(
                            data
                        );

                        renderizarEsquemas(
                            data
                        );

                        renderizarCantos(
                            data
                        );

                        renderizarCalendario(
                            data
                        );


                        return data;

                    }

                )
                .catch(

                    error => {

                        console.warn(

                            "No fue posible precargar la parte pública:",

                            error

                        );


                        return null;

                    }

                );


            const datosAdmin =
                await obtenerDatosAdminEsquemas(true).catch(error => {
                    console.warn("No fue posible confirmar el esquema desde el catálogo:", error);
                    return null;
                });

            const extrasNoConfirmados = detalles.some(d=>appCorusNumeroCantoAdicional(d.momento)) && !appCorusConfirmarExtras3945(datosAdmin,resultado,detalles,idEventoCelebracion,descripcion);
            if (await appCorus3949Finalizar(contextoCaptura, {
                data:contextoCaptura?.modo === "directo" ? await promesaPublica : null,
                idEsquema:resultado.idEsquema || resultado.id_esquema || "", idEvento:idEventoCelebracion,
                mensaje:extrasNoConfirmados ? appCorusMensajeExtras3947(resultado,detalles,false) : "Esquema creado correctamente."+appCorusMensajeExtras3947(resultado,detalles,true),
                error:extrasNoConfirmados
            })) return;
            await abrirAdminEsquemas(
                datosAdmin
            );


            void promesaPublica;


            const pantalla =
                document.querySelector(
                    ".admin-esquemas"
                );


            if (pantalla) {

                pantalla.insertAdjacentHTML(

                    "afterbegin",

                    `

                        <div class="${extrasNoConfirmados?"admin-error":"admin-exito"}">

                            ${extrasNoConfirmados?appCorusMensajeExtras3947(resultado,detalles,false):"✅ Esquema creado correctamente."+appCorusMensajeExtras3947(resultado,detalles,true)}

                        </div>

                    `

                );

            }


        } catch(error) {

            console.error(
                "Error creando esquema:",
                error
            );


            mostrarMensajeNuevoEsquema(

                error.message ||

                "No fue posible crear el esquema.",

                "error"

            );


            if (boton) {

                boton.disabled =
                    false;

                boton.textContent =
                    "Guardar esquema";

            }

        }

    };


// ======================================================
// GUARDAR CAMBIOS DE ESQUEMA
// ======================================================

guardarCambiosEsquema =
    async function(
        idEsquema
    ) {
    if (!appCorus3949EsAdmin()) { alert("Tu sesión no tiene permiso para guardar cambios."); return; }
    const contextoCaptura = appCorus3949Contexto;
    if (contextoCaptura && !appCorus3949Vigente(contextoCaptura)) return;


        const tipoEsquema =
            document
                .getElementById(
                    "editarEsquemaTipo"
                )
                ?.value
                .trim();


        const descripcion =
            document
                .getElementById(
                    "editarEsquemaDescripcion"
                )
                ?.value
                .trim();


        const observaciones =
            document
                .getElementById(
                    "editarEsquemaObservaciones"
                )
                ?.value
                .trim() ||
            "";


        const idEventoCelebracion =
            document.getElementById("editarEsquemaCelebracion")?.dataset.eventoVinculado ||
            document
                .getElementById(
                    "editarEsquemaCelebracion"
                )
                ?.value
                .trim() ||
            "";


        const boton =
            document.getElementById(
                "btnGuardarCambiosEsquema"
            );


        if (!tipoEsquema) {

            mostrarMensajeEditarEsquema(

                "Selecciona el tipo de esquema.",

                "error"

            );

            return;

        }


        if (!descripcion) {

            mostrarMensajeEditarEsquema(

                "Escribe la descripción del esquema.",

                "error"

            );

            return;

        }


        let detalles =
            [];


        document
            .querySelectorAll(
                ".editar-esquema-canto-input"
            )
            .forEach(input => {
                const canto = String(input.value || input.dataset.cantoActual || "").trim();
                if (!canto) return;

                const idArchivo = String(input.dataset.idArchivoActual || "").trim();
                const momento = input.dataset.momento || "";
                const contenedor = input.closest(".admin-esquema-momento");
                const observacionesInput = contenedor?.querySelector(".editar-esquema-canto-observaciones");

                detalles.push({
                    momento,
                    canto,
                    observaciones: observacionesInput?.value.trim() || "",
                    idArchivo
                });
            });
        detalles = appCorusNumerarDetalles3945(detalles);

        if (boton) {

            boton.disabled =
                true;

            boton.textContent =
                "Guardando...";

        }


        mostrarMensajeEditarEsquema(

            "Guardando cambios...",

            "validando"

        );


        try {
            await appCorusVerificarCatalogoExtras3946(detalles);

            const respuesta =
                await fetch(

                    URL_API,

                    {

                        method:
                            "POST",

                        body:
                            JSON.stringify({

                                accion:
                                    "editarEsquema",

                                credential:
                                    adminCredential,

                                esquema: {

                                    idEsquema:
                                        idEsquema,

                                    tipoEsquema:
                                        tipoEsquema,

                                    descripcion:
                                        descripcion,

                                    observaciones:
                                        observaciones,

                                    idEventoCelebracion:
                                        idEventoCelebracion,

                                    detalles:
                                        detalles

                                }

                            })

                    }

                );


            const resultado =
                await respuesta.json();


            if (!resultado.ok) {

                throw new Error(

                    resultado.error ||

                    "No fue posible actualizar el esquema."

                );

            }


            invalidarDatosAdminEsquemas();

            invalidarDatosApp();


            const promesaPublica =
                obtenerDatosApp(
                    true
                )
                .then(

                    data => {

                        renderizarInicio(
                            data
                        );

                        renderizarEsquemas(
                            data
                        );

                        renderizarCantos(
                            data
                        );

                        renderizarCalendario(
                            data
                        );


                        return data;

                    }

                )
                .catch(

                    error => {

                        console.warn(

                            "No fue posible precargar la parte pública:",

                            error

                        );


                        return null;

                    }

                );


            const datosAdmin =
                await obtenerDatosAdminEsquemas(true).catch(error => {
                    console.warn("No fue posible confirmar el esquema desde el catálogo:", error);
                    return null;
                });

            const extrasNoConfirmados = (detalles.some(d=>appCorusNumeroCantoAdicional(d.momento))||document.querySelector(".ac3945-extra-list")?.dataset.hadExtras==="1") && !appCorusConfirmarExtras3945(datosAdmin,resultado,detalles,idEventoCelebracion,descripcion,idEsquema);
            if (await appCorus3949Finalizar(contextoCaptura, {
                data:contextoCaptura?.modo === "directo" ? await promesaPublica : null,
                idEsquema:idEsquema, idEvento:idEventoCelebracion,
                mensaje:extrasNoConfirmados ? appCorusMensajeExtras3947(resultado,detalles,false) : "Esquema actualizado correctamente."+appCorusMensajeExtras3947(resultado,detalles,true),
                error:extrasNoConfirmados
            })) return;
            await abrirAdminEsquemas(
                datosAdmin
            );


            void promesaPublica;


            const pantalla =
                document.querySelector(
                    ".admin-esquemas"
                );


            if (pantalla) {

                pantalla.insertAdjacentHTML(

                    "afterbegin",

                    `

                        <div class="${extrasNoConfirmados?"admin-error":"admin-exito"}">

                            ${extrasNoConfirmados?appCorusMensajeExtras3947(resultado,detalles,false):"✅ Esquema actualizado correctamente."+appCorusMensajeExtras3947(resultado,detalles,true)}

                        </div>

                    `

                );

            }


        } catch(error) {

            console.error(

                "Error actualizando esquema:",

                error

            );


            mostrarMensajeEditarEsquema(

                error.message ||

                "No fue posible actualizar el esquema.",

                "error"

            );


            if (boton) {

                boton.disabled =
                    false;

                boton.textContent =
                    "Guardar cambios";

            }

        }

    };


// ======================================================
// ESQUEMAS PÚBLICOS
// SELECCIÓN AUTOMÁTICA DEL ESQUEMA MÁS PRÓXIMO
// ======================================================

function obtenerFechaHoraEsquemaPublico(
    esquema
) {

    const fechaISO =
        String(
            esquema &&
            esquema.fechaISO ||
            ""
        )
        .trim();


    const hora =
        String(
            esquema &&
            esquema.hora ||
            "00:00"
        )
        .substring(
            0,
            5
        );


    if (!fechaISO) {

        return null;

    }


    const fechaHora =
        new Date(
            `${fechaISO}T${hora || "00:00"}:00`
        );


    if (
        isNaN(
            fechaHora.getTime()
        )
    ) {

        return null;

    }


    return fechaHora;

}


function obtenerIndiceEsquemaMasProximo(
    grupos
) {

    if (
        !Array.isArray(grupos) ||
        !grupos.length
    ) {

        return 0;

    }


    const ahora =
        new Date();


    const indiceFuturo =
        grupos.findIndex(
            grupo => {

                const fechaHora =
                    obtenerFechaHoraEsquemaPublico(
                        grupo
                    );


                return (
                    fechaHora &&
                    fechaHora >= ahora
                );

            }
        );


    if (
        indiceFuturo >= 0
    ) {

        return indiceFuturo;

    }


    // Si ya no hay esquemas futuros, mostramos
    // el último esquema válido en lugar del más antiguo.
    for (
        let i = grupos.length - 1;
        i >= 0;
        i--
    ) {

        if (
            obtenerFechaHoraEsquemaPublico(
                grupos[i]
            )
        ) {

            return i;

        }

    }


    return 0;

}


// ======================================================
// ESQUEMAS PÚBLICOS
// AGRUPADOS EN MEMORIA + CANTO CLICABLE
// ======================================================

renderizarEsquemas =
    function(
        data
    ) {

        const contenedor =
            document.getElementById(
                "listaEsquemas"
            );


        if (!contenedor) {

            return;

        }


        const esquemas =
            Array.isArray(
                data &&
                data.esquemas
            )
                ? data.esquemas
                : [];


        if (!esquemas.length) {

            v35EsquemasAgrupadosFuente =
                data;

            v35EsquemasAgrupadosCache =
                [];

            fechasDisponibles =
                [];


            contenedor.innerHTML = `

                <div class="card">

                    No hay esquemas disponibles.

                </div>
                ${appCorus3949AccionesEsquema(null,data)}

            `;


            return;

        }


        if (
            v35EsquemasAgrupadosFuente !==
            data
        ) {

            const mapa =
                new Map();


            esquemas.forEach(

                item => {

                    const clave =
                        appCorus3949ClaveGrupo(item);


                    if (
                        !mapa.has(
                            clave
                        )
                    ) {

                        mapa.set(

                            clave,

                            {

                                clave:
                                    clave,

                                fecha:
                                    item.fecha,

                                fechaISO:
                                    item.fechaISO ||
                                    "",

                                hora:
                                    item.hora,

                                descripcion:
                                    item.descripcion,

                                items:
                                    []

                            }

                        );

                    }


                    mapa
                        .get(
                            clave
                        )
                        .items
                        .push(
                            item
                        );

                }

            );


            v35EsquemasAgrupadosFuente =
                data;


            v35EsquemasAgrupadosCache =
                Array.from(
                    mapa.values()
                )
                .map(grupo=>({...grupo,items:appCorusOrdenarRepertorio3956(grupo.items)}))
                .sort(
                    (a, b) => {

                        const fechaA =
                            obtenerFechaHoraEsquemaPublico(
                                a
                            );


                        const fechaB =
                            obtenerFechaHoraEsquemaPublico(
                                b
                            );


                        if (
                            fechaA &&
                            fechaB
                        ) {

                            return (
                                fechaA.getTime() -
                                fechaB.getTime()
                            );

                        }


                        if (fechaA) {

                            return -1;

                        }


                        if (fechaB) {

                            return 1;

                        }


                        return 0;

                    }
                );


            // Cada vez que llega una versión nueva de los datos,
            // iniciamos en el esquema futuro más cercano a hoy.
            // Las flechas siguen funcionando porque al navegar
            // renderizamos usando la misma fuente en memoria.
            indiceEsquema =
                obtenerIndiceEsquemaMasProximo(
                    v35EsquemasAgrupadosCache
                );


            fechasDisponibles =
                v35EsquemasAgrupadosCache
                    .map(

                        grupo => ({

                            clave:
                                grupo.clave,

                            fecha:
                                grupo.fecha,

                            fechaISO:
                                grupo.fechaISO,

                            hora:
                                grupo.hora,

                            descripcion:
                                grupo.descripcion

                        })

                    );

        }


        if (
            indiceEsquema >
            v35EsquemasAgrupadosCache.length -
            1
        ) {

            indiceEsquema =
                v35EsquemasAgrupadosCache.length -
                1;

        }


        if (
            indiceEsquema <
            0
        ) {

            indiceEsquema =
                0;

        }


        const grupoActual =
            v35EsquemasAgrupadosCache[
                indiceEsquema
            ];


        if (!grupoActual) {

            return;

        }


        const filas =
            grupoActual.items
                .map(

                    item => {

                        const idArchivo =
                            String(
                                item.idArchivo ||
                                ""
                            )
                            .trim();


                        const canto =

                            item.canto &&
                            item.canto.trim() !== ""

                                ? `<span class="appcorus-canto-lit-icon" aria-hidden="true">♫</span> ${
                                    escaparHtml(
                                        item.canto
                                    )
                                }${
                                    idArchivo

                                        ? ` <span aria-hidden="true">
                                            ›
                                           </span>`

                                        : ""
                                }`

                                : `

                                    <span class="canto-vacio">

                                        Pendiente

                                    </span>

                                `;


                        const contenido = `

                            <span class="momento">

                                ${
                                    escaparHtml(
                                        item.momento
                                    )
                                } :

                            </span>


                            <span class="canto">

                                ${canto}

                            </span>

                        `;


                        if (idArchivo) {

                            const url =
                                "https://drive.google.com/open?id=" +
                                encodeURIComponent(
                                    idArchivo
                                );


                            return `

                                <a

                                    class="linea-canto"

                                    href="${escaparHtml(
                                        url
                                    )}"

                                    target="_blank"

                                    rel="noopener noreferrer"

                                    style="
                                        text-decoration:none;
                                        color:inherit;
                                        cursor:pointer;
                                    ">

                                    ${contenido}

                                </a>

                            `;

                        }


                        return `

                            <div class="linea-canto">

                                ${contenido}

                            </div>

                        `;

                    }

                )
                .join("");


        contenedor.innerHTML = `

            <div class="navegacion-esquema">

                <button

                    onclick="cambiarEsquema(-1)"

                    ${
                        indiceEsquema ===
                        0

                            ? "disabled"

                            : ""
                    }>

                    ◀

                </button>


                <div class="titulo-esquema">

                    <h2>

                        📅 Esquema del
                        ${grupoActual.fecha}

                    </h2>

                    <p>

                        🕒
                        ${grupoActual.hora}

                    </p>

                </div>


                <button

                    onclick="cambiarEsquema(1)"

                    ${
                        indiceEsquema ===
                        v35EsquemasAgrupadosCache.length -
                        1

                            ? "disabled"

                            : ""
                    }>

                    ▶

                </button>

            </div>


            <p class="descripcion-esquema">

                ${escaparHtml(
                    grupoActual.descripcion
                )}

            </p>


            ${appCorus3949AccionesEsquema(grupoActual,data)}

            <div
                class="card"
                id="cardEsquema">

                ${filas}

            </div>

        `;

    };


// ======================================================
// CANTOS
// UNA SOLA ESCRITURA AL DOM
// ======================================================

renderizarCantos =
    function(
        data
    ) {

        const lista =
            document.getElementById(
                "listaCantos"
            );


        if (!lista) {

            return;

        }


        const cantos =
            Array.isArray(
                data &&
                data.cantos
            )
                ? data.cantos
                : [];


        if (!cantos.length) {

            lista.innerHTML = `

                <li class="cantos-vacio">

                    🎵 No hay categorías disponibles

                </li>

            `;


            return;

        }


        lista.innerHTML =
            cantos
                .map(

                    categoria => `

                        <li class="canto-categoria">

                            <a

                                href="${escaparHtml(
                                    categoria.url
                                )}"

                                target="_blank"

                                rel="noopener noreferrer">


                                <div class="canto-categoria-icono">

                                    🎵

                                </div>


                                <div class="canto-categoria-info">

                                    <strong>

                                        ${escaparHtml(
                                            categoria.categoria
                                        )}

                                    </strong>

                                    <span>

                                        Abrir carpeta de cantos

                                    </span>

                                </div>


                                <div class="canto-categoria-flecha">

                                    ›

                                </div>

                            </a>

                        </li>

                    `

                )
                .join("");

    };


console.log(
    "✅ AppCorus V3.5 - Cantos directos y rendimiento cargado"
);

// ======================================================
// APPCORUS V3.5 - ACTUALIZACIÓN INTELIGENTE DE CANTOS
// ======================================================
//
// Objetivo:
// 1) Mostrar de inmediato el catálogo que ya está en caché.
// 2) Consultar Drive en segundo plano al entrar a Crear/Editar.
// 3) Actualizar los selects sin borrar lo que el usuario eligió.
// 4) Permitir una actualización manual con un solo botón.
//
// El backend ya soporta "forzar: true", por lo que esta lectura
// evita el caché antiguo del servidor cuando necesitamos datos frescos.
// ======================================================

let v35UltimaActualizacionForzadaCantos = 0;
let v35RefrescoCantosEnCurso = null;

const V35_INTERVALO_REFRESCO_FONDO =
    5 * 60 * 1000;


// ======================================================
// ESTILOS DEL CONTROL DE ACTUALIZACIÓN
// Se inyectan desde JS para no obligar a modificar style.css.
// ======================================================

function v35InyectarEstilosActualizacionCantos() {

    if (
        document.getElementById(
            "v35EstilosActualizarCantos"
        )
    ) {

        return;

    }


    const estilo =
        document.createElement(
            "style"
        );


    estilo.id =
        "v35EstilosActualizarCantos";


    estilo.textContent = `

        .v35-cantos-toolbar {
            display:flex;
            align-items:center;
            justify-content:space-between;
            gap:12px;
            flex-wrap:wrap;
            margin:10px 0 14px;
            padding:10px 12px;
            border:1px solid #EADADA;
            border-radius:12px;
            background:#FFFDF5;
        }

        .v35-cantos-estado {
            flex:1 1 180px;
            min-width:0;
            color:#756969;
            font-size:.82rem;
            line-height:1.35;
        }

        .v35-cantos-estado.ok {
            color:#26734d;
        }

        .v35-cantos-estado.error {
            color:#b42318;
        }

        .v35-cantos-estado.cargando {
            color:#A90000;
        }

        .v35-btn-actualizar-cantos {
            appearance:none;
            border:1px solid #D8B44A;
            border-radius:999px;
            background:#ffffff;
            color:#A90000;
            min-height:38px;
            padding:8px 14px;
            font:inherit;
            font-size:.84rem;
            font-weight:700;
            cursor:pointer;
            box-shadow:0 3px 10px rgba(169,0,0,.08);
            transition:
                background-color .18s ease,
                border-color .18s ease,
                transform .18s ease,
                opacity .18s ease;
        }

        .v35-btn-actualizar-cantos:hover:not(:disabled) {
            background:#FFF4F4;
            border-color:#F0D77C;
            transform:translateY(-1px);
        }

        .v35-btn-actualizar-cantos:active:not(:disabled) {
            transform:translateY(0);
        }

        .v35-btn-actualizar-cantos:disabled {
            cursor:wait;
            opacity:.65;
        }

        @media (max-width:600px) {

            .v35-cantos-toolbar {
                align-items:stretch;
            }

            .v35-btn-actualizar-cantos {
                width:100%;
            }

        }

    `;


    document.head.appendChild(
        estilo
    );

}


// ======================================================
// BUSCAR LA SECCIÓN "CANTOS" DEL FORMULARIO ACTUAL
// ======================================================

function v35ObtenerSeccionCantosFormulario() {

    return Array
        .from(
            document.querySelectorAll(
                ".admin-esquema-seccion"
            )
        )
        .find(
            seccion => {

                const titulo =
                    seccion.querySelector(
                        "h3"
                    );


                return (
                    titulo &&
                    normalizarTextoEsquema(
                        titulo.textContent
                    )
                    .includes(
                        "cantos"
                    )
                );

            }
        ) ||
        null;

}


// ======================================================
// ESTADO VISUAL
// ======================================================

function v35MostrarEstadoActualizacionCantos(
    texto,
    tipo = ""
) {

    const estado =
        document.getElementById(
            "v35EstadoCantos"
        );


    if (!estado) {

        return;

    }


    estado.className =
        "v35-cantos-estado" +
        (
            tipo
                ? " " + tipo
                : ""
        );


    estado.textContent =
        texto || "";

}


// ======================================================
// INSERTAR BOTÓN "ACTUALIZAR CANTOS"
// ======================================================

function v35InsertarControlActualizarCantos() {

    v35InyectarEstilosActualizacionCantos();


    const seccion =
        v35ObtenerSeccionCantosFormulario();


    if (!seccion) {

        return;

    }


    if (
        seccion.querySelector(
            "#v35ToolbarCantos"
        )
    ) {

        return;

    }


    const ayuda =
        seccion.querySelector(
            ".admin-esquema-ayuda"
        );


    const toolbar =
        document.createElement(
            "div"
        );


    toolbar.id =
        "v35ToolbarCantos";

    toolbar.className =
        "v35-cantos-toolbar";


    toolbar.innerHTML = `

        <span
            id="v35EstadoCantos"
            class="v35-cantos-estado">

            Catálogo de cantos listo.

        </span>

        <button
            id="btnV35ActualizarCantos"
            class="v35-btn-actualizar-cantos"
            type="button">

            ↻ Actualizar cantos

        </button>

    `;


    if (ayuda) {

        ayuda.insertAdjacentElement(
            "afterend",
            toolbar
        );

    } else {

        seccion.prepend(
            toolbar
        );

    }


    document
        .getElementById(
            "btnV35ActualizarCantos"
        )
        ?.addEventListener(
            "click",
            () => {

                v35RefrescarCantosDrive(
                    true
                );

            }
        );

}


// ======================================================
// OBTENER NOMBRE DEL CANTO SELECCIONADO
// ======================================================

function v35ObtenerNombreSeleccionado(
    select
) {

    if (!select) {

        return "";

    }


    const opcion =
        select.options[
            select.selectedIndex
        ] ||
        null;


    if (!opcion) {

        return (
            select.dataset.cantoActual ||
            ""
        );

    }


    return String(
        opcion.dataset.nombre ||
        (
            select.value
                ? opcion.textContent
                : ""
        ) ||
        select.dataset.cantoActual ||
        ""
    )
    .replace(
        /\s+·\s+(archivo actual|sin enlace)\s*$/i,
        ""
    )
    .trim();

}


// ======================================================
// ACTUALIZAR SELECTS SIN PERDER LO ELEGIDO
// ======================================================

function v35ActualizarSelectsConCatalogo(
    datosArchivos
) {

    const selects =
        document.querySelectorAll(

            ".esquema-canto-select, " +
            ".editar-esquema-canto-select"

        );


    selects.forEach(
        select => {

            const momento =
                select.dataset.momento ||
                "";


            let idActual =
                String(
                    select.value ||
                    ""
                ).trim();


            // Si es una opción legacy, el ID real está
            // guardado en el dataset.
            if (
                idActual ===
                "__legacy__"
            ) {

                idActual =
                    String(
                        select.dataset.idArchivoActual ||
                        ""
                    ).trim();

            }


            const nombreActual =
                v35ObtenerNombreSeleccionado(
                    select
                );


            select.innerHTML =
                v35OpcionesCanto(

                    momento,
                    datosArchivos,
                    idActual,
                    nombreActual

                );


            if (
                idActual &&
                Array
                    .from(
                        select.options
                    )
                    .some(
                        opcion =>
                            opcion.value ===
                            idActual
                    )
            ) {

                select.value =
                    idActual;

            }


            select.dataset.idArchivoActual =
                idActual;

            select.dataset.cantoActual =
                nombreActual;

        }
    );

}


// ======================================================
// REFRESCAR DRIVE
//
// forzar = true:
//   ignora caché del navegador y pide al backend una
//   lectura fresca de las carpetas de Google Drive.
// ======================================================

async function v35RefrescarCantosDrive(
    forzar = true
) {

    if (
        v35RefrescoCantosEnCurso
    ) {

        return v35RefrescoCantosEnCurso;

    }


    const boton =
        document.getElementById(
            "btnV35ActualizarCantos"
        );


    if (boton) {

        boton.disabled =
            true;

        boton.textContent =
            "Actualizando...";

    }


    v35MostrarEstadoActualizacionCantos(
        "Revisando las carpetas de Google Drive...",
        "cargando"
    );


    const consulta =
        (async () => {

            try {

                const datosArchivos =
                    await v35ObtenerArchivosCantos(
                        forzar
                    );


                // El usuario pudo cambiar de pantalla mientras
                // Drive respondía. Sólo tocamos el formulario
                // si todavía existen selects de cantos.
                if (
                    document.querySelector(
                        ".esquema-canto-select, " +
                        ".editar-esquema-canto-select"
                    )
                ) {

                    v35ActualizarSelectsConCatalogo(
                        datosArchivos
                    );

                }


                v35UltimaActualizacionForzadaCantos =
                    Date.now();


                const total =
                    Number(
                        datosArchivos.totalArchivos ||
                        (
                            Array.isArray(
                                datosArchivos.archivos
                            )
                                ? datosArchivos.archivos.length
                                : 0
                        )
                    );


                v35MostrarEstadoActualizacionCantos(

                    total
                        ? (
                            "✓ " +
                            total +
                            " cantos disponibles."
                        )
                        : "✓ Catálogo actualizado.",

                    "ok"

                );


                return datosArchivos;


            } catch(error) {

                console.error(
                    "Error actualizando cantos de Drive:",
                    error
                );


                v35MostrarEstadoActualizacionCantos(

                    "No fue posible actualizar los cantos. " +
                    "Puedes intentarlo nuevamente.",

                    "error"

                );


                throw error;


            } finally {

                const botonActual =
                    document.getElementById(
                        "btnV35ActualizarCantos"
                    );


                if (botonActual) {

                    botonActual.disabled =
                        false;

                    botonActual.textContent =
                        "↻ Actualizar cantos";

                }

            }

        })();


    v35RefrescoCantosEnCurso =
        consulta;


    try {

        return await consulta;

    } finally {

        if (
            v35RefrescoCantosEnCurso ===
            consulta
        ) {

            v35RefrescoCantosEnCurso =
                null;

        }

    }

}


// ======================================================
// PREPARAR FORMULARIO
//
// El usuario ve primero el catálogo en caché.
// Después hacemos una comprobación fresca en segundo plano.
// Sólo se fuerza una vez cada 5 minutos durante la sesión;
// el botón permite forzarla cuando se necesite.
// ======================================================

function v35PrepararActualizacionCantosFormulario() {

    v35InsertarControlActualizarCantos();


    const totalActual =
        Number(
            v35ArchivosCantosCache &&
            (
                v35ArchivosCantosCache.totalArchivos ||
                (
                    Array.isArray(
                        v35ArchivosCantosCache.archivos
                    )
                        ? v35ArchivosCantosCache.archivos.length
                        : 0
                )
            )
        );


    if (totalActual) {

        v35MostrarEstadoActualizacionCantos(

            totalActual +
            " cantos cargados. Verificando cambios...",

            "cargando"

        );

    }


    const requiereRefresco =
        !v35UltimaActualizacionForzadaCantos ||
        (
            Date.now() -
            v35UltimaActualizacionForzadaCantos
        ) >
        V35_INTERVALO_REFRESCO_FONDO;


    if (!requiereRefresco) {

        v35MostrarEstadoActualizacionCantos(

            totalActual
                ? (
                    "✓ " +
                    totalActual +
                    " cantos disponibles."
                )
                : "✓ Catálogo actualizado.",

            "ok"

        );


        return;

    }


    // Dejamos que el formulario termine de pintar primero.
    setTimeout(
        () => {

            v35RefrescarCantosDrive(
                true
            )
            .catch(
                () => {}
            );

        },
        0
    );

}


// ======================================================
// EXTENDER NUEVO ESQUEMA
// ======================================================

const v35AbrirNuevoConActualizacion =
    abrirFormularioNuevoEsquema;


abrirFormularioNuevoEsquema =
    async function() {

        const resultado =
            await v35AbrirNuevoConActualizacion();


        v35PrepararActualizacionCantosFormulario();


        return resultado;

    };


// ======================================================
// EXTENDER EDITAR ESQUEMA
// ======================================================

const v35EditarConActualizacion =
    editarEsquemaAdmin;


editarEsquemaAdmin =
    async function(
        idEsquema
    ) {

        const resultado =
            await v35EditarConActualizacion(
                idEsquema
            );


        v35PrepararActualizacionCantosFormulario();


        return resultado;

    };


console.log(
    "✅ AppCorus V3.5 - actualización inteligente de cantos activa"
);



// ======================================================
// APPCORUS V3.6 - ETAPA 1
// ESTADOS DE EVENTOS: PROGRAMADO / CANCELADO / ELIMINADO
// ======================================================
//
// Esta etapa prepara la base para las notificaciones:
//
// - Programado: participa como próximo evento.
// - Cancelado: permanece visible en Calendario y Administración,
//              pero ya no participa como próximo evento.
// - Eliminado: se desactiva y deja de mostrarse.
//
// Las notificaciones push todavía NO se envían en esta etapa.
// El endpoint "cancelarEvento" queda listo para conectarlo a FCM.
// ======================================================


// ======================================================
// NORMALIZAR ESTADO DE EVENTO
// ======================================================

function v36ObtenerEstadoEvento(
    evento
) {

    const valor =
        String(
            evento &&
            evento.estado ||
            "Programado"
        )
        .trim()
        .toLowerCase()
        .normalize(
            "NFD"
        )
        .replace(
            /[\u0300-\u036f]/g,
            ""
        );


    if (
        valor ===
        "cancelado"
    ) {

        return "Cancelado";

    }


    if (
        valor ===
        "eliminado"
    ) {

        return "Eliminado";

    }


    return "Programado";

}


function v36EventoEstaCancelado(
    evento
) {

    return (
        v36ObtenerEstadoEvento(
            evento
        ) ===
        "Cancelado"
    );

}


// ======================================================
// ESTILOS VISUALES DE ESTADO
// ======================================================

function v36InyectarEstilosEventos() {

    if (
        document.getElementById(
            "v36EstilosEventos"
        )
    ) {

        return;

    }


    const estilo =
        document.createElement(
            "style"
        );


    estilo.id =
        "v36EstilosEventos";


    estilo.textContent = `

        .admin-evento-card.v36-evento-cancelado {
            opacity: .82;
            border-left: 4px solid #d92d20;
        }

        .v36-evento-estado {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            width: fit-content;
            margin-top: 7px;
            padding: 4px 9px;
            border-radius: 999px;
            font-size: .72rem;
            font-weight: 800;
            letter-spacing: .03em;
        }

        .v36-evento-estado.cancelado {
            background: #fff1f0;
            color: #b42318;
            border: 1px solid #f3b7b1;
        }

        .admin-evento-acciones {
            flex-wrap: wrap;
            gap: 7px;
        }

        .admin-evento-cancelar,
        .admin-evento-restaurar {
            border: 0;
            border-radius: 10px;
            padding: 8px 11px;
            font: inherit;
            font-size: .78rem;
            font-weight: 700;
            cursor: pointer;
        }

        .admin-evento-cancelar {
            background: #fff4e8;
            color: #9a4c00;
        }

        .admin-evento-restaurar {
            background: #ecfdf3;
            color: #067647;
        }

        .v36-calendar-day-cancelado {
            outline: 2px solid rgba(217, 45, 32, .55);
            outline-offset: -3px;
        }

        .card-evento-calendario.v36-evento-cancelado {
            opacity: .82;
            border-left: 4px solid #d92d20;
        }

        .v36-cancelado-chip {
            display: inline-flex;
            align-items: center;
            width: fit-content;
            margin: 0 0 8px;
            padding: 5px 9px;
            border-radius: 999px;
            background: #fff1f0;
            color: #b42318;
            border: 1px solid #f3b7b1;
            font-size: .72rem;
            font-weight: 800;
        }

        @media (max-width: 600px) {

            .admin-evento-acciones button {
                flex: 1 1 auto;
            }

        }

    `;


    document.head.appendChild(
        estilo
    );

}


// ======================================================
// INICIO
//
// Los cancelados NO pueden convertirse en el próximo evento.
// ======================================================

const v36RenderizarInicioBase =
    renderizarInicio;


renderizarInicio =
    function(
        data
    ) {

        const datos =
            data || {};


        const eventos =
            Array.isArray(
                datos.eventos
            )

                ? datos.eventos.filter(
                    evento =>
                        !v36EventoEstaCancelado(
                            evento
                        )
                )

                : [];


        return v36RenderizarInicioBase({

            ...datos,
            eventos

        });

    };


// ======================================================
// ADMINISTRACIÓN - LISTADO DE EVENTOS
// ======================================================

renderizarAdminEventos =
    function(
        eventos
    ) {

        v36InyectarEstilosEventos();


        const contenedor =
            document.getElementById(
                "adminListaEventos"
            );


        if (!contenedor) {

            return;

        }


        const lista =
            Array.isArray(
                eventos
            )

                ? eventos

                : [];


        if (!lista.length) {

            contenedor.innerHTML = `

                <div class="admin-eventos-vacio">

                    <div class="admin-eventos-vacio-icono">
                        📅
                    </div>

                    <h3>
                        No hay eventos registrados
                    </h3>

                    <p>
                        Crea el primer evento desde
                        “Nuevo evento”.
                    </p>

                </div>

            `;

            return;

        }


        const ahora =
            new Date();


        const programados =
            lista.filter(
                evento =>
                    !v36EventoEstaCancelado(
                        evento
                    )
            );


        const cancelados =
            lista.filter(
                evento =>
                    v36EventoEstaCancelado(
                        evento
                    )
            );


        const proximos =
            programados.filter(
                evento =>
                    obtenerFechaHoraAdmin(
                        evento
                    ) >=
                    ahora
            );


        const anteriores =
            programados.filter(
                evento =>
                    obtenerFechaHoraAdmin(
                        evento
                    ) <
                    ahora
            );


        let html =
            "";


        if (
            proximos.length
        ) {

            html += `

                <div class="admin-eventos-grupo">

                    <h3 class="admin-eventos-subtitulo">
                        Próximos eventos
                    </h3>

                    ${
                        proximos
                            .map(
                                evento =>
                                    crearTarjetaAdminEvento(
                                        evento
                                    )
                            )
                            .join("")
                    }

                </div>

            `;

        }


        if (
            cancelados.length
        ) {

            html += `

                <details
                    class="admin-eventos-anteriores"
                    open>

                    <summary>
                        Eventos cancelados
                        (${cancelados.length})
                    </summary>

                    <div
                        class="
                            admin-eventos-grupo
                            admin-eventos-grupo-anteriores
                        ">

                        ${
                            cancelados
                                .map(
                                    evento =>
                                        crearTarjetaAdminEvento(
                                            evento,
                                            obtenerFechaHoraAdmin(
                                                evento
                                            ) <
                                            ahora
                                        )
                                )
                                .join("")
                        }

                    </div>

                </details>

            `;

        }


        if (
            anteriores.length
        ) {

            html += `

                <details class="admin-eventos-anteriores">

                    <summary>
                        Ver eventos anteriores
                        (${anteriores.length})
                    </summary>

                    <div
                        class="
                            admin-eventos-grupo
                            admin-eventos-grupo-anteriores
                        ">

                        ${
                            anteriores
                                .slice()
                                .reverse()
                                .map(
                                    evento =>
                                        crearTarjetaAdminEvento(
                                            evento,
                                            true
                                        )
                                )
                                .join("")
                        }

                    </div>

                </details>

            `;

        }


        if (!html) {

            html = `

                <div class="admin-eventos-vacio">

                    <h3>
                        No hay eventos programados
                    </h3>

                </div>

            `;

        }


        contenedor.innerHTML =
            html;

    };


// ======================================================
// TARJETA ADMIN DE EVENTO
// ======================================================

crearTarjetaAdminEvento =
    function(
        evento,
        esAnterior = false
    ) {

        const estilo =
            obtenerEstiloEvento(
                evento.tipo
            );


        const fecha =
            obtenerFechaAdmin(
                evento
            );


        const cancelado =
            v36EventoEstaCancelado(
                evento
            );


        const idEvento =
            escaparHtml(
                evento.idEvento ||
                ""
            );


        const tipo =
            escaparHtml(
                evento.tipo ||
                "Evento"
            );


        const titulo =
            escaparHtml(
                evento.titulo ||
                evento.tipo ||
                "Evento"
            );


        const hora =
            escaparHtml(

                String(
                    evento.hora ||
                    ""
                )
                .substring(
                    0,
                    5
                )

            );


        const lugar =
            escaparHtml(
                evento.lugar ||
                ""
            );


        const botonesEstado =
            cancelado

                ? `

                    <button
                        class="admin-evento-restaurar"
                        type="button"
                        onclick="restaurarEventoAdmin('${idEvento}')">

                        Restaurar

                    </button>

                `

                : `

                    <button
                        class="admin-evento-cancelar"
                        type="button"
                        onclick="cancelarEventoAdmin('${idEvento}')">

                        Cancelar

                    </button>

                `;


        return `

            <article
                class="
                    admin-evento-card
                    ${estilo.clase}
                    ${
                        esAnterior
                            ? "admin-evento-anterior"
                            : ""
                    }
                    ${
                        cancelado
                            ? "v36-evento-cancelado"
                            : ""
                    }
                ">


                <div class="admin-evento-fecha">

                    <strong>
                        ${fecha.dia}
                    </strong>

                    <span>
                        ${fecha.mes}
                    </span>

                </div>


                <div class="admin-evento-info">

                    <div class="admin-evento-tipo">

                        ${estilo.icono}
                        ${tipo}

                    </div>


                    <h3>
                        ${titulo}
                    </h3>


                    ${
                        cancelado
                            ? `

                                <span
                                    class="
                                        v36-evento-estado
                                        cancelado
                                    ">

                                    🚫 Cancelado

                                </span>

                            `
                            : ""
                    }


                    <div class="admin-evento-meta">

                        ${
                            hora
                                ? `

                                    <span>
                                        🕒 ${hora}
                                    </span>

                                `
                                : ""
                        }

                        ${
                            lugar
                                ? `

                                    <span>
                                        📍 ${lugar}
                                    </span>

                                `
                                : ""
                        }

                    </div>

                </div>


                <div class="admin-evento-acciones">

                    <button
                        class="admin-evento-editar"
                        type="button"
                        onclick="editarEventoAdmin('${idEvento}')">

                        Editar

                    </button>


                    ${botonesEstado}


                    <button
                        class="admin-evento-eliminar"
                        type="button"
                        onclick="eliminarEventoAdmin('${idEvento}')">

                        Eliminar

                    </button>

                </div>

            </article>

        `;

    };


// ======================================================
// ACCIÓN DE ESTADO DE EVENTO
// ======================================================

async function v36CambiarEstadoEventoAdmin(
    idEvento,
    accion,
    tituloConfirmacion,
    textoConfirmacion,
    mensajeExito
) {

    if (
        !adminUsuario ||
        !adminCredential
    ) {

        abrirAccesoAdministracion();

        return;

    }


    try {

        const data =
            await obtenerDatosApp();


        const eventos =
            Array.isArray(
                data.eventos
            )

                ? data.eventos

                : [];


        const evento =
            eventos.find(
                item =>
                    String(
                        item.idEvento ||
                        ""
                    ) ===
                    String(
                        idEvento ||
                        ""
                    )
            );


        if (!evento) {

            alert(
                "No fue posible encontrar el evento."
            );

            return;

        }


        const confirmar =
            window.confirm(

                `${tituloConfirmacion}\n\n` +

                `${evento.titulo || evento.tipo}\n` +

                `${evento.fecha || ""} · ${evento.hora || ""}\n\n` +

                textoConfirmacion

            );


        if (!confirmar) {

            return;

        }


        const respuesta =
            await fetch(

                URL_API,

                {

                    method:
                        "POST",

                    body:
                        JSON.stringify({

                            accion,
                            credential:
                                adminCredential,
                            idEvento:
                                evento.idEvento

                        })

                }

            );


        const resultado =
            await respuesta.json();


        if (!resultado.ok) {

            throw new Error(

                resultado.error ||
                "No fue posible actualizar el evento."

            );

        }


        invalidarDatosAdminEsquemas();


        const datosActualizados =
            await refrescarDatosApp();


        renderizarInicio(
            datosActualizados
        );


        renderizarCalendario(
            datosActualizados
        );


        renderizarEsquemas(
            datosActualizados
        );


        await abrirAdminEventos(
            datosActualizados
        );


        const pantalla =
            document.querySelector(
                ".admin-eventos"
            );


        if (pantalla) {

            pantalla.insertAdjacentHTML(

                "afterbegin",

                `

                    <div class="admin-exito">

                        ${escaparHtml(
                            mensajeExito
                        )}

                    </div>

                `

            );

        }


    } catch(error) {

        console.error(
            "Error cambiando estado del evento:",
            error
        );


        alert(

            error.message ||
            "No fue posible actualizar el evento."

        );

    }

}


// ======================================================
// CANCELAR EVENTO
//
// Más adelante esta acción será la que dispare la
// notificación inmediata a los dispositivos suscritos.
// ======================================================

async function cancelarEventoAdmin(
    idEvento
) {

    return v36CambiarEstadoEventoAdmin(

        idEvento,

        "cancelarEvento",

        "¿Cancelar el evento?",

        "El evento permanecerá visible como CANCELADO. " +
        "Cuando activemos las notificaciones, esta acción " +
        "enviará el aviso inmediatamente.",

        "🚫 Evento cancelado correctamente."

    );

}


// ======================================================
// RESTAURAR EVENTO
// ======================================================

async function restaurarEventoAdmin(
    idEvento
) {

    return v36CambiarEstadoEventoAdmin(

        idEvento,

        "restaurarEvento",

        "¿Restaurar el evento?",

        "Volverá a considerarse un evento programado.",

        "✅ Evento restaurado correctamente."

    );

}


// ======================================================
// ELIMINAR EVENTO
//
// Eliminar NO equivale a cancelar y NO generará
// notificación push.
// ======================================================

eliminarEventoAdmin =
    async function(
        idEvento
    ) {

        return v36CambiarEstadoEventoAdmin(

            idEvento,

            "eliminarEvento",

            "¿Eliminar el evento?",

            "El evento dejará de mostrarse en AppCorus. " +
            "Eliminar no enviará ninguna notificación.",

            "✅ Evento eliminado correctamente."

        );

    };


// ======================================================
// CALENDARIO
//
// Los cancelados permanecen visibles para que exista
// historial, pero se distinguen claramente.
// ======================================================

const v36RenderizarCalendarioBase =
    renderizarCalendario;


renderizarCalendario =
    function(
        data
    ) {

        v36InyectarEstilosEventos();


        const resultado =
            v36RenderizarCalendarioBase(
                data
            );


        document
            .querySelectorAll(
                ".calendar-day.has-event"
            )
            .forEach(
                elemento => {

                    const dia =
                        Number(
                            elemento.dataset.day
                        );


                    const eventosDia =
                        obtenerEventosDia(
                            dia
                        );


                    if (
                        eventosDia.length &&
                        eventosDia.every(
                            evento =>
                                v36EventoEstaCancelado(
                                    evento
                                )
                        )
                    ) {

                        elemento.classList.add(
                            "v36-calendar-day-cancelado"
                        );

                    }

                }
            );


        return resultado;

    };


// ======================================================
// DETALLE DEL DÍA EN CALENDARIO
// ======================================================

mostrarEventosDia =
    function(
        dia
    ) {

        document
            .querySelectorAll(
                ".calendar-day"
            )
            .forEach(
                elemento => {

                    elemento.classList.remove(
                        "selected"
                    );

                }
            );


        document
            .querySelector(
                `.calendar-day[data-day="${dia}"]`
            )
            ?.classList
            .add(
                "selected"
            );


        const detalle =
            document.getElementById(
                "detalleFecha"
            );


        if (!detalle) {

            return;

        }


        const lista =
            obtenerEventosDia(
                dia
            );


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


        const cancelados =
            lista.filter(
                evento =>
                    v36EventoEstaCancelado(
                        evento
                    )
            )
            .length;


        const programados =
            lista.length -
            cancelados;


        detalle.innerHTML = `

            <div class="card card-dia-seleccionado">

                <h2>

                    📅 ${dia} de
                    ${meses[mesActual]}

                </h2>

                <p>

                    ${programados}
                    programado(s)

                    ${
                        cancelados
                            ? ` · ${cancelados} cancelado(s)`
                            : ""
                    }

                </p>

            </div>

        `;


        lista.forEach(
            evento => {

                const estilo =
                    obtenerEstiloCalendario(
                        evento.tipo
                    );


                const cancelado =
                    v36EventoEstaCancelado(
                        evento
                    );


                detalle.innerHTML += `

                    <div
                        class="
                            card
                            card-evento-calendario
                            ${
                                cancelado
                                    ? "v36-evento-cancelado"
                                    : ""
                            }
                        ">

                        <div
                            class="
                                tipo-chip
                                ${estilo.clase}
                            ">

                            ${estilo.etiqueta}

                        </div>


                        <div class="evento-contenido">

                            ${
                                cancelado
                                    ? `

                                        <div class="v36-cancelado-chip">
                                            🚫 EVENTO CANCELADO
                                        </div>

                                    `
                                    : ""
                            }


                            <h3>

                                ${
                                    escaparHtml(
                                        evento.titulo ||
                                        evento.tipo ||
                                        "Evento"
                                    )
                                }

                            </h3>


                            <p>

                                ⏰ ${
                                    escaparHtml(
                                        evento.hora
                                    )
                                }

                            </p>


                            <p>

                                📍 ${
                                    evento.lugar

                                        ? escaparHtml(
                                            evento.lugar
                                        )

                                        : "Sin ubicación"
                                }

                            </p>

                        </div>

                    </div>

                `;

            }
        );

    };


// ======================================================
// FORMULARIOS
//
// "activo" queda como campo interno. El usuario administra
// los estados mediante Cancelar / Restaurar / Eliminar.
// ======================================================

const v36RenderizarFormularioNuevoEventoBase =
    renderizarFormularioNuevoEvento;


renderizarFormularioNuevoEvento =
    function(
        tiposEvento,
        lugares
    ) {

        const resultado =
            v36RenderizarFormularioNuevoEventoBase(
                tiposEvento,
                lugares
            );


        document
            .getElementById(
                "eventoActivo"
            )
            ?.closest(
                ".admin-form-activo"
            )
            ?.remove();


        return resultado;

    };


const v36AbrirFormularioEditarEventoBase =
    abrirFormularioEditarEvento;


abrirFormularioEditarEvento =
    function(
        evento,
        data
    ) {

        const resultado =
            v36AbrirFormularioEditarEventoBase(
                evento,
                data
            );


        document
            .getElementById(
                "editarEventoActivo"
            )
            ?.closest(
                ".admin-form-activo"
            )
            ?.remove();


        return resultado;

    };


console.log(
    "✅ AppCorus V3.6 etapa 1 - estados de eventos activos"
);

// ======================================================
// APPCORUS V3.6 - FIREBASE CLOUD MESSAGING
// NOTIFICACIONES PUSH + REGISTRO DE DISPOSITIVO
// ======================================================

const APPCORUS_FIREBASE_CONFIG = {

    apiKey:
        "AIzaSyCI6KNesshXevS2bUHKwGyUnUB8pDjJ3cY",

    authDomain:
        "appcorus-42c1c.firebaseapp.com",

    projectId:
        "appcorus-42c1c",

    storageBucket:
        "appcorus-42c1c.firebasestorage.app",

    messagingSenderId:
        "925195621904",

    appId:
        "1:925195621904:web:19999aa2d52c188c5a5c95"

};


const APPCORUS_VAPID_PUBLIC_KEY =
    "BNVa9lqWGbYhvQgO-RZdWwNJd_nrdK_yXvSn0MtBr0UVbNrrocHWpNdvFbr-1l4VHMJK0sgkEvYX9rg5IFniHao";


let appCorusFirebaseApp =
    null;

let appCorusFirebaseMessaging =
    null;

let appCorusFirebaseServiceWorker =
    null;

let appCorusFirebaseInicializando =
    null;

let appCorusFirebaseForegroundListenerRegistrado =
    false;


// ======================================================
// RECIBIR PUSH CUANDO APPCORUS ESTÁ ABIERTA
// ======================================================
//
// FCM no muestra automáticamente una notificación del
// sistema cuando la página está en primer plano.
// Este listener recibe el mensaje y utiliza el Service
// Worker para mostrarlo como una notificación real.
// ======================================================

function registrarRecepcionPushPrimerPlanoAppCorus() {

    if (
        !appCorusFirebaseMessaging ||
        appCorusFirebaseForegroundListenerRegistrado
    ) {

        return;

    }


    appCorusFirebaseForegroundListenerRegistrado =
        true;


    appCorusFirebaseMessaging.onMessage(

        async payload => {

            console.log(
                "🔔 Push recibido con AppCorus abierta:",
                payload
            );


            try {

                if (
                    !("Notification" in window) ||
                    Notification.permission !==
                        "granted"
                ) {

                    return;

                }


                const titulo =
                    payload?.notification?.title ||
                    payload?.data?.title ||
                    "AppCorus";


                const cuerpo =
                    payload?.notification?.body ||
                    payload?.data?.body ||
                    "Tienes una nueva notificación.";


                const registro =
                    appCorusFirebaseServiceWorker ||
                    await navigator.serviceWorker.ready;


                const idEvento =
                    String(
                        payload?.data?.idEvento ||
                        ""
                    )
                    .trim();


                const tipo =
                    String(
                        payload?.data?.tipo ||
                        "push"
                    )
                    .trim();


                await registro.showNotification(

                    titulo,

                    {

                        body:
                            cuerpo,

                        icon:
                            "https://iaonnes.github.io/app-coro-alianza/assets/app-icon-192.png",

                        badge:
                            "https://iaonnes.github.io/app-coro-alianza/assets/app-icon-192.png",

                        tag:
                            idEvento
                                ? `appcorus-${tipo}-${idEvento}`
                                : `appcorus-${tipo}`,

                        data:
                            {

                                url:
                                    "https://iaonnes.github.io/app-coro-alianza/",

                                tipo:
                                    tipo,

                                idEvento:
                                    idEvento

                            }

                    }

                );


                console.log(
                    "✅ Notificación mostrada con AppCorus abierta"
                );


            } catch(error) {

                console.error(
                    "❌ Error mostrando push en primer plano:",
                    error
                );

            }

        }

    );

}


// ======================================================
// REGISTRAR TOKEN PUSH EN BACKEND
// ======================================================

async function registrarTokenPushEnBackend(token) {
    const tokenLimpio = String(token || "").trim();
    const sesion = appCorusV38LeerSesion();
    if (!tokenLimpio || !sesion) return false;
    try {
        const respuesta = await fetch(URL_API,{method:"POST",body:JSON.stringify({
            accion:"registrarDispositivoPush", token:tokenLimpio, sessionToken:sesion.sessionToken,
            idCoro:String(sesion.idCoroActual || sesion.usuario?.idCoro || "")
        })});
        const resultado = await respuesta.json();
        if (!resultado.ok) throw new Error(resultado.error || "No fue posible registrar el dispositivo.");
        console.log("✅ Dispositivo push registrado", resultado.idDispositivo || "");
        return true;
    } catch(error) { console.error("Error registrando push:", error); return false; }
}


// ======================================================
// OBTENER TOKEN FCM
// ======================================================

async function obtenerTokenPushAppCorus() {

    if (
        !appCorusFirebaseMessaging
    ) {

        return "";

    }


    const registro =
        appCorusFirebaseServiceWorker ||
        await navigator.serviceWorker.ready;


    const token =
        await appCorusFirebaseMessaging.getToken({

            vapidKey:
                APPCORUS_VAPID_PUBLIC_KEY,

            serviceWorkerRegistration:
                registro

        });


    return String(
        token || ""
    )
    .trim();

}


// ======================================================
// SINCRONIZAR TOKEN YA AUTORIZADO
// ======================================================

async function sincronizarTokenPushAppCorus() {

    if (
        !("Notification" in window) ||
        Notification.permission !==
            "granted"
    ) {

        return false;

    }


    try {

        const token =
            await obtenerTokenPushAppCorus();


        if (
            !token
        ) {

            return false;

        }


        localStorage.setItem(
            "appcorus_fcm_token",
            token
        );


        return await registrarTokenPushEnBackend(
            token
        );


    } catch(error) {

        console.warn(
            "No fue posible sincronizar automáticamente el token push:",
            error
        );


        return false;

    }

}


// ======================================================
// INICIALIZAR FIREBASE
// ======================================================

async function inicializarFirebaseAppCorus() {

    if (
        appCorusFirebaseInicializando
    ) {

        return appCorusFirebaseInicializando;

    }


    const inicializacion =
        (
            async () => {

                try {

                    // Firebase es opcional para el arranque. Se carga aquí
                    // en segundo plano y nunca antes de boot.js.
                    if (typeof firebase === "undefined") {
                        await appCorusCargarScriptExterno(
                            "appCorusFirebaseAppSdk",
                            "https://www.gstatic.com/firebasejs/12.18.0/firebase-app-compat.js",
                            8000
                        );
                    }

                    if (
                        typeof firebase ===
                        "undefined"
                    ) {

                        console.warn(
                            "Firebase SDK no está disponible; AppCorus continúa sin notificaciones."
                        );

                        return false;

                    }

                    if (typeof firebase.messaging !== "function") {
                        await appCorusCargarScriptExterno(
                            "appCorusFirebaseMessagingSdk",
                            "https://www.gstatic.com/firebasejs/12.18.0/firebase-messaging-compat.js",
                            8000
                        );
                    }

                    if (typeof firebase.messaging !== "function") {
                        console.warn(
                            "Firebase Messaging no está disponible; AppCorus continúa sin notificaciones."
                        );
                        return false;
                    }


                    if (
                        !firebase.apps.length
                    ) {

                        appCorusFirebaseApp =
                            firebase.initializeApp(
                                APPCORUS_FIREBASE_CONFIG
                            );

                    } else {

                        appCorusFirebaseApp =
                            firebase.app();

                    }


                    appCorusFirebaseMessaging =
                        firebase.messaging();


                    if (
                        "serviceWorker" in navigator
                    ) {

                        appCorusFirebaseServiceWorker =
                            await navigator.serviceWorker.register(
                                "./firebase-messaging-sw.js",
                                {
                                    updateViaCache:
                                        "none"
                                }
                            );


                        // El navegador revisa el Service Worker en segundo plano.
                        // No forzamos update() durante el arranque: una actualización
                        // del SW nunca debe bloquear el uso normal de AppCorus.


                        console.log(
                            "✅ Service Worker AppCorus registrado",
                            appCorusFirebaseServiceWorker.scope
                        );

                    }


                    console.log(
                        "✅ Firebase Messaging inicializado en AppCorus"
                    );


                    // Recibir mensajes también cuando AppCorus
                    // está abierta en primer plano.
                    registrarRecepcionPushPrimerPlanoAppCorus();


                    // Si el usuario ya había autorizado notificaciones,
                    // renovamos / sincronizamos el token en segundo plano.
                    if (
                        "Notification" in window &&
                        Notification.permission ===
                            "granted"
                    ) {

                        sincronizarTokenPushAppCorus()
                            .then(
                                () =>
                                    actualizarEstadoNotificacionesAppCorus()
                            )
                            .catch(
                                () => {}
                            );

                    }


                    return true;


                } catch(error) {

                    console.error(
                        "❌ Error inicializando Firebase:",
                        error
                    );


                    return false;

                }

            }
        )();


    appCorusFirebaseInicializando =
        inicializacion;


    try {

        return await inicializacion;

    } finally {

        appCorusFirebaseInicializando =
            null;

    }

}


// ======================================================
// MOSTRAR CONTROL DE NOTIFICACIONES
// ======================================================

function mostrarControlNotificacionesAppCorus() {

    if (
        document.getElementById(
            "appCorusNotificaciones"
        )
    ) {

        actualizarEstadoNotificacionesAppCorus();

        return;

    }


    const inicioEventos =
        document.getElementById(
            "inicioEventos"
        );


    if (
        !inicioEventos
    ) {

        return;

    }


    const panel =
        document.createElement(
            "div"
        );


    panel.id =
        "appCorusNotificaciones";


    panel.style.cssText = `
        margin: 16px 20px;
        padding: 16px;
        border: 1px solid #d9e7f7;
        border-radius: 16px;
        background: #ffffff;
        box-shadow: 0 4px 14px rgba(0,0,0,.05);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        flex-wrap: wrap;
    `;


    panel.innerHTML = `

        <div style="
            flex:1;
            min-width:200px;
        ">

            <strong style="
                display:block;
                color:#A90000;
                margin-bottom:4px;
            ">
                🔔 Notificaciones AppCorus
            </strong>

            <span
                id="appCorusEstadoNotificaciones"
                style="
                    font-size:.88rem;
                    color:#65758b;
                ">

                Recibe avisos de tus próximos eventos.

            </span>

        </div>


        <button
            id="btnActivarNotificacionesAppCorus"
            type="button"
            style="
                border:none;
                border-radius:999px;
                background:#D70000;
                color:#ffffff;
                padding:10px 16px;
                font-weight:700;
                cursor:pointer;
            ">

            🔔 Activar notificaciones

        </button>

    `;


    inicioEventos.insertAdjacentElement(
        "beforebegin",
        panel
    );


    document
        .getElementById(
            "btnActivarNotificacionesAppCorus"
        )
        ?.addEventListener(
            "click",
            activarNotificacionesAppCorus
        );


    actualizarEstadoNotificacionesAppCorus();

}


// ======================================================
// ESTADO VISUAL
// ======================================================

function actualizarEstadoNotificacionesAppCorus() {

    const estado =
        document.getElementById(
            "appCorusEstadoNotificaciones"
        );


    const boton =
        document.getElementById(
            "btnActivarNotificacionesAppCorus"
        );


    if (
        !estado ||
        !boton
    ) {

        return;

    }


    boton.disabled =
        false;

    boton.style.background =
        "#D70000";


    if (
        !("Notification" in window) ||
        !("serviceWorker" in navigator)
    ) {

        estado.textContent =
            "Este navegador no admite notificaciones push.";

        boton.textContent =
            "No disponible";

        boton.disabled =
            true;

        boton.style.background =
            "#8b949e";

        return;

    }


    if (
        Notification.permission ===
        "denied"
    ) {

        estado.textContent =
            "Las notificaciones están bloqueadas en este navegador.";

        boton.textContent =
            "Notificaciones bloqueadas";

        boton.disabled =
            true;

        boton.style.background =
            "#8b949e";

        return;

    }


    const tokenGuardado =
        String(
            localStorage.getItem(
                "appcorus_fcm_token"
            ) ||
            ""
        )
        .trim();


    if (
        Notification.permission ===
            "granted" &&
        tokenGuardado
    ) {

        estado.textContent =
            "✓ Notificaciones activadas en este dispositivo.";

        boton.textContent =
            "✓ Activadas";

        boton.disabled =
            true;

        boton.style.background =
            "#2e7d32";

        return;

    }


    if (
        Notification.permission ===
        "granted"
    ) {

        estado.textContent =
            "Permiso concedido. Falta completar el registro del dispositivo.";

        boton.textContent =
            "🔔 Completar activación";

        return;

    }


    estado.textContent =
        "Recibe avisos de tus próximos eventos.";

    boton.textContent =
        "🔔 Activar notificaciones";

}


// ======================================================
// ACTIVAR NOTIFICACIONES
// ======================================================

async function activarNotificacionesAppCorus() {

    const boton =
        document.getElementById(
            "btnActivarNotificacionesAppCorus"
        );


    const estado =
        document.getElementById(
            "appCorusEstadoNotificaciones"
        );


    try {

        if (appCorusEsIOS() && !appCorusEsWebAppInstalada()) {
            appCorusV3802MostrarGuiaIOS();
            throw new Error(
                "En iPhone, instala AppCorus en la pantalla de inicio antes de activar notificaciones."
            );
        }

        if (
            !("Notification" in window) ||
            !("serviceWorker" in navigator)
        ) {

            throw new Error(
                "Este dispositivo no admite notificaciones push."
            );

        }


        if (
            boton
        ) {

            boton.disabled =
                true;

            boton.textContent =
                "Activando...";

        }


        if (
            estado
        ) {

            estado.textContent =
                "Registrando este dispositivo...";

        }


        const firebaseOk =
            await inicializarFirebaseAppCorus();


        if (
            !firebaseOk
        ) {

            throw new Error(
                "Firebase no pudo inicializarse."
            );

        }


        let permiso =
            Notification.permission;


        if (
            permiso ===
            "default"
        ) {

            permiso =
                await Notification.requestPermission();

        }


        if (
            permiso !==
            "granted"
        ) {

            actualizarEstadoNotificacionesAppCorus();

            return;

        }


        const token =
            await obtenerTokenPushAppCorus();


        if (
            !token
        ) {

            throw new Error(
                "Firebase no devolvió un token de notificaciones."
            );

        }


        localStorage.setItem(
            "appcorus_fcm_token",
            token
        );


        const registrado =
            await registrarTokenPushEnBackend(
                token
            );


        if (
            !registrado
        ) {

            throw new Error(
                "El token se creó, pero no pudo registrarse en AppCorus."
            );

        }


        console.log(
            "✅ Token FCM AppCorus:",
            token
        );


        actualizarEstadoNotificacionesAppCorus();


    } catch(error) {

        console.error(
            "❌ Error activando notificaciones AppCorus:",
            error
        );


        if (
            estado
        ) {

            estado.textContent =
                error.message ||
                "No fue posible activar las notificaciones.";

        }


        if (
            boton
        ) {

            boton.disabled =
                false;

            boton.textContent =
                "🔔 Intentar nuevamente";

        }

    }

}


// ======================================================
// ARRANQUE FIREBASE / CONTROL PUSH
// ======================================================

inicializarFirebaseAppCorus()
    .catch(
        () => {}
    );


if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        mostrarControlNotificacionesAppCorus,
        {
            once: true
        }
    );

} else {

    mostrarControlNotificacionesAppCorus();

}


console.log(
    "✅ AppCorus V3.6 - Firebase Push listo (foreground + background)"
);



// ======================================================
// APPCORUS UX - BARRA DE PROCESO REUTILIZABLE
// Se activa solo en ventanas con varias etapas.
// ======================================================

function appCorusActualizarOffsetStickyUX() {
    const header = document.querySelector(".app-header, header.app-header");
    const alturaHeader = header ? Math.ceil(header.getBoundingClientRect().height) : 0;
    document.documentElement.style.setProperty(
        "--appcorus-header-sticky-offset",
        `${alturaHeader}px`
    );
    return alturaHeader;
}

function appCorusInicializarProcesosUX(raiz = document) {
    raiz.querySelectorAll?.("[data-appcorus-proceso]").forEach(barra => {
        if (barra.dataset.appcorusInicializado === "1") return;
        barra.dataset.appcorusInicializado = "1";

        const botones = Array.from(barra.querySelectorAll(".appcorus-proceso-paso[data-target]"));
        const contenedor = barra.closest("form, .admin-formulario-evento, #appCorusCrearCoroFormulario") || document;

        botones.forEach(boton => {
            boton.addEventListener("click", () => {
                const objetivo = document.getElementById(boton.dataset.target || "");
                if (!objetivo) return;
                const alturaHeader = appCorusActualizarOffsetStickyUX();
                const altura = alturaHeader + barra.offsetHeight + 20;
                const y = objetivo.getBoundingClientRect().top + window.scrollY - altura;
                window.scrollTo({ top: Math.max(0,y), behavior:"smooth" });
            });
        });

        let pendiente = false;
        const actualizar = () => {
            if (pendiente) return;
            pendiente = true;
            requestAnimationFrame(() => {
                const alturaHeader = appCorusActualizarOffsetStickyUX();
                const altura = alturaHeader + barra.offsetHeight + 28;
                const secciones = Array.from(contenedor.querySelectorAll(".appcorus-proceso-seccion[data-proceso-paso]"))
                    .filter(item => item.offsetParent !== null);
                let actual = secciones.length ? Number(secciones[0].dataset.procesoPaso || 1) : 1;

                secciones.forEach(seccion => {
                    if (seccion.getBoundingClientRect().top <= altura) {
                        actual = Number(seccion.dataset.procesoPaso || actual);
                    }
                });

                botones.forEach((boton, indice) => {
                    const numero = indice + 1;
                    boton.classList.toggle("activo", numero === actual);
                    boton.classList.toggle("completo", numero < actual);
                });
                pendiente = false;
            });
        };

        window.addEventListener("scroll", actualizar, { passive:true });
        window.addEventListener("resize", actualizar);
        actualizar();
    });
}

function appCorusInstalarProcesosUX() {
    appCorusActualizarOffsetStickyUX();
    appCorusInicializarProcesosUX(document);

    if (window.appCorusObservadorProcesosUX) return;
    window.appCorusObservadorProcesosUX = new MutationObserver(cambios => {
        cambios.forEach(cambio => {
            cambio.addedNodes.forEach(nodo => {
                if (nodo.nodeType === 1) {
                    if (nodo.matches?.("[data-appcorus-proceso]")) {
                        appCorusInicializarProcesosUX(nodo.parentElement || document);
                    } else if (nodo.querySelector?.("[data-appcorus-proceso]")) {
                        appCorusInicializarProcesosUX(nodo);
                    }
                }
            });
        });
    });

    window.appCorusObservadorProcesosUX.observe(document.body, { childList:true, subtree:true });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", appCorusInstalarProcesosUX, { once:true });
} else {
    appCorusInstalarProcesosUX();
}


// ======================================================
// APPCORUS UX2.3 - VALIDACIÓN INTUITIVA GLOBAL
// Regla: nunca bloquear sin explicar. Señala exactamente
// qué falta, muestra resumen y lleva al primer pendiente.
// ======================================================

function appCorusUXTextoCampo(control) {
    if (!control) return "este campo";

    let label = null;
    if (control.id) {
        label = document.querySelector(`label[for="${CSS.escape(control.id)}"]`);
    }
    if (!label) {
        label = control.closest(".admin-form-campo, .appcorus-campo, .appcorus-actividad-opcion")?.querySelector("label");
    }
    if (!label) {
        const contenedor = control.closest(".admin-form-campo, .appcorus-campo");
        label = contenedor?.querySelector("label") || null;
    }

    const texto = String(label?.textContent || control.getAttribute("aria-label") || control.name || "este campo")
        .replace(/\*/g, "")
        .replace(/Obligatorio/gi, "")
        .replace(/Opcional/gi, "")
        .replace(/\s+/g, " ")
        .trim();

    return texto || "este campo";
}

function appCorusUXCampoVacio(control) {
    if (!control || control.disabled) return false;

    if (control.type === "checkbox") return control.required && !control.checked;

    if (control.type === "radio") {
        if (!control.required) return false;
        const form = control.form || document;
        const grupo = form.querySelectorAll(`input[type="radio"][name="${CSS.escape(control.name || "")}"]`);
        return !Array.from(grupo).some(item => item.checked);
    }

    return String(control.value || "").trim() === "";
}

function appCorusUXMensajeCampo(control) {
    const nombre = appCorusUXTextoCampo(control);
    if (control.tagName === "SELECT") return `Selecciona ${nombre.toLowerCase()}.`;
    if (control.type === "date") return "Selecciona la fecha.";
    if (control.type === "time") return "Selecciona la hora.";
    return `Completa ${nombre.toLowerCase()}.`;
}

function appCorusUXContenedorCampo(control) {
    return control?.closest(
        ".admin-form-campo, .appcorus-campo, .appcorus-actividad-ensayo-card .admin-form-campo"
    ) || control?.parentElement || null;
}

function appCorusUXLimpiarErrorCampo(control) {
    if (!control) return;
    const contenedor = appCorusUXContenedorCampo(control);
    control.removeAttribute("aria-invalid");
    control.classList.remove("appcorus-control-error");
    contenedor?.classList.remove("appcorus-campo-con-error");
    contenedor?.querySelector(":scope > .appcorus-campo-error")?.remove();
}

function appCorusUXMarcarErrorCampo(control, mensajePersonalizado = "") {
    if (!control) return;
    const contenedor = appCorusUXContenedorCampo(control);
    const mensaje = mensajePersonalizado || appCorusUXMensajeCampo(control);

    control.setAttribute("aria-invalid", "true");
    control.classList.add("appcorus-control-error");
    contenedor?.classList.add("appcorus-campo-con-error");

    let error = contenedor?.querySelector(":scope > .appcorus-campo-error");
    if (!error && contenedor) {
        error = document.createElement("div");
        error.className = "appcorus-campo-error";
        error.setAttribute("role", "alert");
        contenedor.appendChild(error);
    }
    if (error) error.textContent = `⚠ ${mensaje}`;
}

function appCorusUXAgregarMarcaObligatorio(control) {
    if (!control || !control.required) return;

    let label = null;
    if (control.id) label = document.querySelector(`label[for="${CSS.escape(control.id)}"]`);
    if (!label) label = appCorusUXContenedorCampo(control)?.querySelector("label") || null;
    if (!label || label.querySelector(".appcorus-obligatorio-chip")) return;

    // El chip es más claro que depender únicamente de un asterisco.
    const chip = document.createElement("span");
    chip.className = "appcorus-obligatorio-chip";
    chip.textContent = "Obligatorio";
    label.appendChild(chip);
    control.setAttribute("aria-required", "true");
}

function appCorusUXPrepararFormulario(formulario) {
    if (!formulario) return;

    formulario.setAttribute("novalidate", "novalidate");

    // Compatibilidad con formularios antiguos que indican obligatoriedad con *.
    formulario.querySelectorAll("label").forEach(label => {
        if (!label.textContent.includes("*")) return;
        let control = null;
        const forId = label.getAttribute("for");
        if (forId) control = document.getElementById(forId);
        if (!control) control = label.closest(".admin-form-campo")?.querySelector("input,select,textarea") || null;
        if (control) {
            // Los campos de cada ensayo son obligatorios SOLO cuando
            // el usuario eligió "Con ensayo(s)". No inferir required
            // desde el asterisco del label porque esta función se ejecuta
            // también al validar el formulario y reactivaría esos campos
            // después de elegir "Sin ensayo".
            const esCampoEnsayoCondicional = control.matches(
                ".actividad-ensayo-fecha, .actividad-ensayo-hora, .actividad-ensayo-lugar"
            );
            if (!esCampoEnsayoCondicional) control.required = true;
        }
    });

    const obligatorios = Array.from(formulario.querySelectorAll("input[required],select[required],textarea[required]"));
    obligatorios.forEach(control => {
        appCorusUXAgregarMarcaObligatorio(control);
        if (control.dataset.appcorusValidacionListener === "1") return;
        control.dataset.appcorusValidacionListener = "1";
        ["input","change"].forEach(tipo => control.addEventListener(tipo, () => {
            if (!appCorusUXCampoVacio(control)) appCorusUXLimpiarErrorCampo(control);
            appCorusUXActualizarResumenErrores(formulario, false);
        }));
    });

    if (obligatorios.length && !formulario.querySelector(".appcorus-ayuda-obligatorios")) {
        const ayuda = document.createElement("div");
        ayuda.className = "appcorus-ayuda-obligatorios";
        ayuda.innerHTML = `<span>ℹ️</span><div><strong>Completa los datos obligatorios.</strong><small>Si falta alguno, AppCorus te indicará exactamente cuál antes de guardar.</small></div>`;

        const proceso = formulario.querySelector(":scope > [data-appcorus-proceso]");
        if (proceso) proceso.insertAdjacentElement("afterend", ayuda);
        else formulario.prepend(ayuda);
    }

    if (!formulario.querySelector(".appcorus-resumen-errores")) {
        const resumen = document.createElement("div");
        resumen.className = "appcorus-resumen-errores";
        resumen.hidden = true;
        resumen.setAttribute("role", "alert");
        const ayuda = formulario.querySelector(".appcorus-ayuda-obligatorios");
        if (ayuda) ayuda.insertAdjacentElement("afterend", resumen);
        else formulario.prepend(resumen);
    }
}

function appCorusUXCamposInvalidos(formulario) {
    if (!formulario) return [];
    const vistos = new Set();
    return Array.from(formulario.querySelectorAll("input[required],select[required],textarea[required]"))
        .filter(control => {
            if (control.disabled) return false;
            if (control.type === "radio") {
                const clave = `radio:${control.name}`;
                if (vistos.has(clave)) return false;
                vistos.add(clave);
            }
            return appCorusUXCampoVacio(control);
        });
}

function appCorusUXActualizarPasosConErrores(formulario, invalidos) {
    formulario?.querySelectorAll(".appcorus-proceso-paso").forEach(paso => paso.classList.remove("con-error"));
    (invalidos || []).forEach(control => {
        const seccion = control.closest(".appcorus-proceso-seccion[data-proceso-paso]");
        const numero = Number(seccion?.dataset.procesoPaso || 0);
        if (numero > 0) {
            formulario?.querySelector(`.appcorus-proceso-paso:nth-child(${numero})`)?.classList.add("con-error");
        }
    });
}

function appCorusUXActualizarResumenErrores(formulario, mostrar = true) {
    if (!formulario) return [];
    appCorusUXPrepararFormulario(formulario);

    const invalidos = appCorusUXCamposInvalidos(formulario);
    const resumen = formulario.querySelector(".appcorus-resumen-errores");
    appCorusUXActualizarPasosConErrores(formulario, invalidos);

    if (!resumen) return invalidos;

    if (!invalidos.length) {
        resumen.hidden = true;
        resumen.innerHTML = "";
        return invalidos;
    }

    if (!mostrar) return invalidos;

    const etiquetas = invalidos.map((control, indice) => {
        if (!control.id) control.id = `appcorusCampoPendiente${Date.now()}_${indice}`;
        return `<button type="button" class="appcorus-error-enlace" data-control-id="${escaparHtml(control.id)}">${escaparHtml(appCorusUXTextoCampo(control))}</button>`;
    });

    resumen.innerHTML = `
        <div class="appcorus-resumen-errores-icono">!</div>
        <div>
            <strong>Faltan ${invalidos.length} ${invalidos.length === 1 ? "dato obligatorio" : "datos obligatorios"}.</strong>
            <p>Completa ${invalidos.length === 1 ? "este campo" : "estos campos"} para continuar:</p>
            <div class="appcorus-resumen-errores-lista">${etiquetas.join("")}</div>
        </div>
    `;
    resumen.hidden = false;

    resumen.querySelectorAll(".appcorus-error-enlace").forEach(boton => {
        boton.addEventListener("click", () => {
            const control = document.getElementById(boton.dataset.controlId || "");
            if (!control) return;
            control.scrollIntoView({ behavior:"smooth", block:"center" });
            setTimeout(() => control.focus({ preventScroll:true }), 350);
        });
    });

    return invalidos;
}

function appCorusUXValidarFormularioIntuitivo(formulario, mover = true) {
    if (!formulario) return true;
    appCorusUXPrepararFormulario(formulario);

    const invalidos = appCorusUXActualizarResumenErrores(formulario, true);
    formulario.querySelectorAll(".appcorus-control-error").forEach(control => appCorusUXLimpiarErrorCampo(control));
    invalidos.forEach(appCorusUXMarcarErrorCampo);

    if (!invalidos.length) return true;

    if (mover) {
        const primero = invalidos[0];
        primero.scrollIntoView({ behavior:"smooth", block:"center" });
        setTimeout(() => primero.focus({ preventScroll:true }), 400);
    }
    return false;
}


function appCorusUXMensajeBackendAmigable(mensaje) {
    const texto = String(mensaje || "").trim();
    const normalizado = normalizarTextoEsquema(texto);

    if (normalizado.includes("ubicacion seleccionada no existe") || normalizado.includes("lugar") && normalizado.includes("catalogo")) {
        return "Este lugar ya no está registrado como una ubicación válida. Abre la lista y selecciona uno de los lugares disponibles.";
    }
    if (normalizado.includes("tipo de evento") && normalizado.includes("catalogo")) {
        return "Este tipo de celebración ya no está disponible. Abre la lista y selecciona un tipo vigente.";
    }
    if (normalizado.includes("fecha") && normalizado.includes("valida")) {
        return "La fecha capturada no es válida. Selecciona nuevamente la fecha.";
    }
    if (normalizado.includes("hora") && normalizado.includes("valida")) {
        return "La hora capturada no es válida. Selecciona nuevamente la hora.";
    }
    if (normalizado.includes("descripcion")) {
        return "Revisa la descripción. Es un dato necesario para continuar.";
    }
    if (normalizado.includes("tipo de esquema")) {
        return "Revisa el tipo de esquema y selecciona una opción disponible.";
    }
    if (normalizado.includes("evento") && normalizado.includes("esquema")) {
        return "Revisa la celebración asociada al esquema y selecciona un evento disponible.";
    }
    return texto || "Revisa este dato antes de continuar.";
}

function appCorusUXControlBackendPorFormulario(formulario, mensaje) {
    if (!formulario) return null;

    const texto = String(mensaje || "").trim();
    const normalizado = normalizarTextoEsquema(texto);
    const idFormulario = formulario.id || "";

    // Nueva actividad: además distinguimos Celebración y Ensayo N.
    if (idFormulario === "formNuevaActividadUX") {
        const coincidenciaEnsayo = texto.match(/^Ensayo\s+(\d+)\s*:/i);
        if (coincidenciaEnsayo) {
            const indice = Math.max(0, Number(coincidenciaEnsayo[1]) - 1);
            const tarjeta = document.querySelectorAll(".appcorus-actividad-ensayo-card")[indice] || null;
            if (tarjeta) {
                if (normalizado.includes("ubicacion") || normalizado.includes("lugar")) return tarjeta.querySelector(".actividad-ensayo-lugar");
                if (normalizado.includes("fecha")) return tarjeta.querySelector(".actividad-ensayo-fecha");
                if (normalizado.includes("hora")) return tarjeta.querySelector(".actividad-ensayo-hora");
                if (normalizado.includes("descripcion")) return tarjeta.querySelector(".actividad-ensayo-descripcion");
            }
        }

        if (normalizado.includes("tipo de esquema")) return document.getElementById("actividadTipoEsquema");
        if (normalizado.includes("esquema") && normalizado.includes("descripcion")) return document.getElementById("actividadDescripcionEsquema");
        if (normalizado.includes("ubicacion") || normalizado.includes("lugar")) return document.getElementById("actividadLugar");
        if (normalizado.includes("tipo de evento") || normalizado.includes("tipo de actividad")) return document.getElementById("actividadTipo");
        if (normalizado.includes("fecha")) return document.getElementById("actividadFecha");
        if (normalizado.includes("hora")) return document.getElementById("actividadHora");
        if (normalizado.includes("descripcion")) return document.getElementById("actividadDescripcion");
    }

    const mapas = {
        formNuevoEvento: {
            lugar:"eventoLugar", tipo:"eventoTipo", fecha:"eventoFecha", hora:"eventoHora", descripcion:"eventoDescripcion"
        },
        formEditarEvento: {
            lugar:"editarEventoLugar", tipo:"editarEventoTipo", fecha:"editarEventoFecha", hora:"editarEventoHora", descripcion:"editarEventoDescripcion"
        },
        formNuevoEsquema: {
            tipo:"nuevoEsquemaTipo", descripcion:"nuevoEsquemaDescripcion", evento:"nuevoEsquemaCelebracion"
        },
        formEditarEsquema: {
            tipo:"editarEsquemaTipo", descripcion:"editarEsquemaDescripcion", evento:"editarEsquemaCelebracion"
        }
    };

    const mapa = mapas[idFormulario];
    if (!mapa) return null;

    if ((normalizado.includes("ubicacion") || normalizado.includes("lugar")) && mapa.lugar) return document.getElementById(mapa.lugar);
    if (normalizado.includes("tipo") && mapa.tipo) return document.getElementById(mapa.tipo);
    if (normalizado.includes("fecha") && mapa.fecha) return document.getElementById(mapa.fecha);
    if (normalizado.includes("hora") && mapa.hora) return document.getElementById(mapa.hora);
    if (normalizado.includes("descripcion") && mapa.descripcion) return document.getElementById(mapa.descripcion);
    if ((normalizado.includes("evento") || normalizado.includes("celebracion")) && mapa.evento) return document.getElementById(mapa.evento);

    return null;
}

function appCorusUXAplicarErrorBackendFormulario(formulario, mensaje, mover = true) {
    if (!formulario) return false;
    const control = appCorusUXControlBackendPorFormulario(formulario, mensaje);
    if (!control) return false;

    const mensajeAmigable = appCorusUXMensajeBackendAmigable(mensaje);
    appCorusUXLimpiarErrorCampo(control);
    appCorusUXMarcarErrorCampo(control, mensajeAmigable);

    formulario.querySelectorAll(".appcorus-proceso-paso").forEach(paso => paso.classList.remove("con-error"));
    const seccion = control.closest(".appcorus-proceso-seccion[data-proceso-paso]");
    const numero = Number(seccion?.dataset.procesoPaso || 0);
    if (numero > 0) {
        formulario.querySelector(`.appcorus-proceso-paso:nth-child(${numero})`)?.classList.add("con-error");
    }

    if (mover) {
        control.scrollIntoView({ behavior:"smooth", block:"center" });
        setTimeout(() => control.focus({ preventScroll:true }), 350);
    }

    return true;
}

async function appCorusActividadRefrescarCatalogosRealesUX() {
    try {
        const [datosEsquemas, datosCoro] = await Promise.all([
            obtenerDatosAdminEsquemas(true),
            obtenerDatosApp(true)
        ]);

        const catalogosEsquemas = datosEsquemas?.catalogos || {};
        const catalogosEventos = datosCoro?.catalogos || {};

        const datos = {
            ...datosEsquemas,
            catalogos: {
                ...catalogosEsquemas,
                tiposEvento: Array.isArray(catalogosEventos.tiposEvento)
                    ? catalogosEventos.tiposEvento
                    : [],
                lugares: Array.isArray(catalogosEventos.lugares)
                    ? catalogosEventos.lugares
                    : []
            }
        };

        appCorusActividadDatos = datos;
        const catalogos = datos.catalogos || {};
        const tipos = appCorusCatalogoOrdenado(catalogos.tiposEvento).filter(x=>!normalizarTextoEsquema(x).includes("ensayo"));
        const lugares = appCorusCatalogoOrdenado(catalogos.lugares);

        const repoblar = (select, valores, placeholder) => {
            if (!select) return;
            const anterior = String(select.value || "").trim();
            select.innerHTML = `<option value="">${escaparHtml(placeholder)}</option>` +
                valores.map(valor => `<option value="${escaparHtml(valor)}">${escaparHtml(valor)}</option>`).join("");
            select.value = valores.find(v=>appCorusClaveCatalogo(v)===appCorusClaveCatalogo(anterior)) || "";
        };

        repoblar(document.getElementById("actividadTipo"), tipos, tipos.length ? "Selecciona un tipo" : "No hay tipos disponibles");
        repoblar(document.getElementById("actividadLugar"), lugares, lugares.length ? "Selecciona un lugar" : "No hay lugares disponibles");
        document.querySelectorAll(".actividad-ensayo-lugar").forEach(select => {
            repoblar(select, lugares, lugares.length ? "Selecciona un lugar" : "No hay lugares disponibles");
        });

        appCorusActividadActualizarUX();
        return { tipos, lugares };
    } catch(error) {
        console.warn("No fue posible refrescar catálogos de Actividad:", error);
        return { tipos:[], lugares:[] };
    }
}

async function appCorusActividadManejarErrorBackendUX(mensaje) {
    const formulario = document.getElementById("formNuevaActividadUX");
    if (!formulario) return false;

    const normalizado = normalizarTextoEsquema(mensaje);
    if (normalizado.includes("catalogo") || normalizado.includes("ubicacion seleccionada no existe") || normalizado.includes("tipo de evento no existe")) {
        await appCorusActividadRefrescarCatalogosRealesUX();
    }

    const manejado = appCorusUXAplicarErrorBackendFormulario(formulario, mensaje, true);
    if (!manejado) return false;

    const control = appCorusUXControlBackendPorFormulario(formulario, mensaje);
    const etiqueta = control ? appCorusUXTextoCampo(control) : "dato indicado";
    const contenedor = document.getElementById("actividadMensaje");
    if (contenedor) {
        contenedor.innerHTML = `
            <div class="appcorus-error-backend-contextual" role="alert">
                <strong>Revisa ${escaparHtml(etiqueta)}.</strong>
                <span>${escaparHtml(appCorusUXMensajeBackendAmigable(mensaje))}</span>
                <small>AppCorus te llevó al campo que debes corregir.</small>
            </div>
        `;
    }
    return true;
}

function appCorusUXPrepararCamposStandalone() {
    const configuracion = [
        { id:"appCorusAccesoSelect", obligatorio:true },
        { id:"appCorusAccesoClave", obligatorio:true },
        { id:"appCorusNuevoCoroNombre", obligatorio:true },
        { id:"appCorusNuevoCoroClave", obligatorio:true }
    ];

    configuracion.forEach(item => {
        const control = document.getElementById(item.id);
        if (!control) return;

        if (item.obligatorio) {
            control.required = true;
        }

        appCorusUXAgregarMarcaObligatorio(control);

        if (control.dataset.appcorusStandaloneListener === "1") {
            return;
        }

        control.dataset.appcorusStandaloneListener = "1";

        ["input", "change"].forEach(tipo => {
            control.addEventListener(tipo, () => {
                if (!appCorusUXCampoVacio(control)) {
                    appCorusUXLimpiarErrorCampo(control);
                }
            });
        });
    });
}

function appCorusUXValidarStandalone(ids) {
    const controles = ids.map(id => document.getElementById(id)).filter(Boolean);
    let primero = null;
    controles.forEach(control => {
        appCorusUXLimpiarErrorCampo(control);
        if (appCorusUXCampoVacio(control)) {
            appCorusUXMarcarErrorCampo(control);
            if (!primero) primero = control;
        }
    });
    if (primero) {
        primero.scrollIntoView({ behavior:"smooth", block:"center" });
        setTimeout(() => primero.focus({ preventScroll:true }), 350);
        return false;
    }
    return true;
}

// Captura temprana para que todos los formularios compartan la misma UX.
document.addEventListener("submit", event => {
    const formulario = event.target instanceof HTMLFormElement ? event.target : null;
    if (!formulario) return;
    if (!appCorusUXValidarFormularioIntuitivo(formulario, true)) {
        event.preventDefault();
        event.stopImmediatePropagation();
    }
}, true);

// Los dos flujos que históricamente no usan <form> también reciben validación inline.
document.addEventListener("click", event => {
    const boton = event.target.closest?.("#appCorusAccesoEntrar, #appCorusCrearCoro");
    if (!boton) return;

    if (boton.id === "appCorusAccesoEntrar") {
        if (!appCorusUXValidarStandalone(["appCorusAccesoSelect","appCorusAccesoClave"])) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    }

    if (boton.id === "appCorusCrearCoro") {
        if (!appCorusUXValidarStandalone(["appCorusNuevoCoroNombre","appCorusNuevoCoroClave"])) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    }
}, true);

function appCorusUXEscanearValidaciones(raiz = document) {
    raiz.querySelectorAll?.("form").forEach(appCorusUXPrepararFormulario);
    appCorusUXPrepararCamposStandalone();
}

const appCorusUXObserverValidacion = new MutationObserver(cambios => {
    let revisar = false;
    cambios.forEach(cambio => {
        if (cambio.addedNodes?.length) revisar = true;
    });
    if (revisar) appCorusUXEscanearValidaciones(document);
});

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
        appCorusUXEscanearValidaciones(document);
        appCorusUXObserverValidacion.observe(document.body, { childList:true, subtree:true });
    }, { once:true });
} else {
    appCorusUXEscanearValidaciones(document);
    appCorusUXObserverValidacion.observe(document.body, { childList:true, subtree:true });
}

console.log("✅ AppCorus UX2.6 - hotfix acceso a coros activo");


// ======================================================
// APPCORUS V3.7.8
// CALENDARIO OPERATIVO + BIBLIOTECA MUSICAL
// ======================================================

let appCorusCalendarioDiaSeleccionado = null;
let appCorusCalendarioInicioEnHoyRealizado = false;

function appCorusCalendarioFechaISO(dia) {
    return `${String(añoActual).padStart(4, "0")}-${String(mesActual + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

/** Permisos del calendario: solo perfiles administrativos con sesion vigente.
 * No usar las variables globales de administracion como prueba de rol.
 * La misma comprobacion protege el renderizado y las acciones del calendario.
 */
function appCorusCalendarioEsAdmin() {
    return appCorus3949EsAdmin();
}

function appCorusCalendarioEsEnsayo(evento) {
    return String(evento && evento.tipo || "").toLowerCase().includes("ensayo") ||
        String(evento && evento.rolEvento || "").toUpperCase() === "ENSAYO";
}

function appCorusCalendarioEventoCelebracionRelacionado(evento) {
    if (!evento) return null;
    const idActividad = String(evento.idActividad || "").trim();
    if (!idActividad) return null;
    return eventosCalendario.find(item =>
        String(item.idActividad || "").trim() === idActividad &&
        String(item.rolEvento || "").trim().toUpperCase() === "CELEBRACION"
    ) || null;
}

function appCorusCalendarioEsquemaParaEvento(evento) {
    const esquemas = Array.isArray(appDataCache && appDataCache.esquemas)
        ? appDataCache.esquemas
        : [];
    if (!evento || !esquemas.length) return null;

    const idEvento = String(evento.idEvento || "").trim();
    let esquema = esquemas.find(item => String(item.idEvento || "").trim() === idEvento) || null;
    if (esquema) return esquema;

    const celebracion = appCorusCalendarioEventoCelebracionRelacionado(evento);
    if (!celebracion) return null;

    return esquemas.find(item =>
        String(item.idEvento || "").trim() === String(celebracion.idEvento || "").trim()
    ) || null;
}

function appCorusCalendarioIndiceEsquema(idEvento, idEsquema = "") {
    const grupos = v35EsquemasAgrupadosCache || [];
    return grupos.findIndex(grupo => grupo.items.some(i =>
        String(i.idEvento || "").trim() === String(idEvento || "").trim() &&
        (!idEsquema || appCorus3949IdEsquema(i) === String(idEsquema))
    ));
}

function appCorusCalendarioAbrirEsquema(idEvento) {
    const evento = (appDataCache?.eventos || eventosCalendario).find(item => String(item.idEvento || "") === String(idEvento || ""));
    const esquema = appCorusCalendarioEsquemaParaEvento(evento);
    if (!esquema) return;
    if (window.PlanCoro?.cerrarParaVer() === false) return;
    mostrarSeccion("esquemas");
    renderizarEsquemas(appDataCache);
    const indice = appCorusCalendarioIndiceEsquema(esquema.idEvento,appCorus3949IdEsquema(esquema));
    if (indice >= 0) indiceEsquema = indice;
    renderizarEsquemas(appDataCache);
    document.getElementById("listaEsquemas")?.scrollIntoView({behavior:"smooth",block:"start"});
}

async function appCorusCalendarioNuevaActividad(fechaISO = "") {
    const fecha = appCorusFechaCapturaISO(fechaISO || appCorusCalendarioDiaSeleccionado);
    const ctx = appCorus3949AbrirContexto("ensayos","ensayos","directo");
    if (!ctx) return;
    ctx.fecha = fecha;
    await abrirFormularioNuevaActividad(fecha);
}

async function appCorusCalendarioEditarEvento(idEvento) {
    const evento = eventosCalendario.find(e=>String(e.idEvento||"")===String(idEvento||""));
    if (!appCorus3949PuedeEditarRegistro(evento)) { alert("No tienes permiso para editar esta actividad."); return; }
    const ctx = appCorus3949AbrirContexto("ensayos","ensayos","directo",{idEvento});
    if (!ctx) return;
    await editarEventoAdmin(idEvento);
    if (appCorus3949Vigente(ctx) && !document.getElementById("formEditarEvento")) {
        await appCorus3949Regresar(ctx,{mensaje:"No fue posible abrir la actividad.",error:true});
    }
}

async function appCorusCalendarioEditarEsquema(idEsquema,idEvento = "") {
    // La edición se inicia en Esquemas, a partir del esquema vinculado.
    return appCorusCalendarioAbrirEsquema(idEvento);
}

async function appCorusCalendarioCrearEsquema(idEvento) {
    const evento = eventosCalendario.find(e=>String(e.idEvento||"")===String(idEvento||""));
    if (!appCorus3949PuedeEditarRegistro(evento)) { alert("No tienes permiso para crear el esquema de esta actividad."); return; }
    return appCorus3949AbrirEsquema("ensayos","",idEvento);
}

renderizarCalendario = function(data) {
    eventosCalendario = Array.isArray(data && data.eventos) ? data.eventos : [];

    const calendario = document.getElementById("calendarioEventos");
    const detalle = document.getElementById("detalleFecha");
    if (!calendario || !detalle) return;

    const hoy = new Date();

    // Al entrar por primera vez al calendario, AppCorus se posiciona
    // automáticamente en la fecha actual y muestra el detalle de hoy.
    // Después de esa primera apertura, respetamos la navegación del usuario.
    if (!appCorusCalendarioInicioEnHoyRealizado) {
        mesActual = hoy.getMonth();
        añoActual = hoy.getFullYear();
        appCorusCalendarioDiaSeleccionado =
            `${String(añoActual).padStart(4, "0")}-${String(mesActual + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
        appCorusCalendarioInicioEnHoyRealizado = true;
    } else if (!añoActual || añoActual < 2000) {
        mesActual = hoy.getMonth();
        añoActual = hoy.getFullYear();
    }

    const meses = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    const primerDia = new Date(añoActual, mesActual, 1).getDay();
    const diasMes = new Date(añoActual, mesActual + 1, 0).getDate();
    const esAdmin = appCorusCalendarioEsAdmin();

    calendario.innerHTML = `
        <div class="calendario-panel appcorus-calendario-v378">
            <div class="cabecera-calendario">
                <button class="appcorus-calendario-nav" type="button" onclick="mesAnterior()" aria-label="Mes anterior">◀</button>

                <div class="titulo-calendario-principal">
                    <h2 class="titulo-calendario">📅 Calendario</h2>
                    <p class="subtitulo-calendario">${meses[mesActual]} ${añoActual}</p>
                </div>

                <button class="appcorus-calendario-nav" type="button" onclick="mesSiguiente()" aria-label="Mes siguiente">▶</button>
            </div>

            ${esAdmin ? `
                <div class="appcorus-calendario-adminbar ac3949-calendario-acciones">
                    <button type="button" id="appCorusCalendarioCrearSeleccion" onclick="appCorusCalendarioNuevaActividad()">＋ Nueva actividad</button>
                    <details class="ac3949-opciones"><summary>Más opciones</summary><div class="ac3949-opciones-lista">
                        <button type="button" data-ac3949-accion="nuevo-evento">Evento independiente</button>
                        <button type="button" data-ac3949-accion="lista-eventos">Todas las actividades</button>
                    </div></details>
                </div>
            ` : ""}

            <div class="appcorus-liturgia-leyenda" aria-label="Colores litúrgicos">
                <span class="lit-verde"><i></i>Ordinario</span>
                <span class="lit-morado"><i></i>Adviento / Cuaresma</span>
                <span class="lit-blanco"><i></i>Navidad / Pascua</span>
                <span class="lit-rojo"><i></i>Pentecostés</span>
                <span class="lit-ensayo"><i></i>Ensayo</span>
            </div>

            <div class="calendar-grid">
                <div class="calendar-weekday">L</div>
                <div class="calendar-weekday">M</div>
                <div class="calendar-weekday">M</div>
                <div class="calendar-weekday">J</div>
                <div class="calendar-weekday">V</div>
                <div class="calendar-weekday">S</div>
                <div class="calendar-weekday">D</div>
            </div>
        </div>
    `;

    const grid = calendario.querySelector(".calendar-grid");
    const offset = primerDia === 0 ? 6 : primerDia - 1;

    for (let i = 0; i < offset; i++) {
        grid.insertAdjacentHTML("beforeend", `<div class="calendar-empty"></div>`);
    }

    for (let dia = 1; dia <= diasMes; dia++) {
        const eventosDia = obtenerEventosDia(dia);
        const esHoy = dia === hoy.getDate() && mesActual === hoy.getMonth() && añoActual === hoy.getFullYear();
        const seleccionado = appCorusCalendarioDiaSeleccionado === appCorusCalendarioFechaISO(dia);
        const previews = eventosDia.slice(0, 2).map(evento => {
            const texto = escaparHtml(evento.titulo || evento.tipo || "Evento");
            const clase = appCorusClaseLiturgicaEvento(evento);
            return `<span class="appcorus-calendario-mini ${clase}" title="${texto}">${texto}</span>`;
        }).join("");
        const extra = eventosDia.length > 2
            ? `<span class="appcorus-calendario-mas">+${eventosDia.length - 2}</span>`
            : "";

        grid.insertAdjacentHTML("beforeend", `
            <button
                type="button"
                class="calendar-day ${eventosDia.length ? "has-event" : ""} ${esHoy ? "hoy" : ""} ${seleccionado ? "selected" : ""}"
                data-day="${dia}"
                onclick="mostrarEventosDia(${dia})">
                <span class="appcorus-calendario-numero">${dia}</span>
                <span class="appcorus-calendario-eventos">${previews}${extra}</span>
            </button>
        `);
    }

    if (appCorusCalendarioDiaSeleccionado) {
        const [anioSel, mesSel, diaSel] = appCorusCalendarioDiaSeleccionado.split("-").map(Number);
        if (anioSel === añoActual && mesSel === mesActual + 1) {
            mostrarEventosDia(diaSel, true);
        } else {
            detalle.innerHTML = "";
        }
    } else {
        detalle.innerHTML = `
            <div class="appcorus-calendario-ayuda">
                <strong>Selecciona un día.</strong>
                <span>Verás sus eventos y, cuando tengan un esquema relacionado, podrás abrirlo directamente.</span>
            </div>
        `;
    }
};

mostrarEventosDia = function(dia, conservarSeleccion = false) {
    document.querySelectorAll(".calendar-day").forEach(el => el.classList.remove("selected"));
    document.querySelector(`.calendar-day[data-day="${dia}"]`)?.classList.add("selected");

    const detalle = document.getElementById("detalleFecha");
    if (!detalle) return;

    const lista = obtenerEventosDia(dia);
    const fechaISO = appCorusCalendarioFechaISO(dia);
    appCorusCalendarioDiaSeleccionado = fechaISO;

    const fecha = new Date(añoActual, mesActual, dia);
    const crear=document.getElementById("appCorusCalendarioCrearSeleccion");
    if(crear)crear.textContent="＋ Nueva actividad · "+fecha.toLocaleDateString("es-MX",{day:"numeric",month:"short"});
    const fechaVisible = fecha.toLocaleDateString("es-MX", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    });

    detalle.innerHTML = `
        <div class="appcorus-dia-cabecera">
            <div>
                <h2>${escaparHtml(fechaVisible.charAt(0).toUpperCase() + fechaVisible.slice(1))}</h2>
                <p>${lista.length ? `${lista.length} actividad${lista.length === 1 ? "" : "es"}` : "Sin actividades programadas"}</p>
            </div>
            ${appCorusCalendarioEsAdmin() ? `
                <button type="button" onclick="appCorusCalendarioNuevaActividad('${fechaISO}')">＋ Agregar actividad</button>
            ` : ""}
        </div>
        <div class="appcorus-calendario-lista"></div>
    `;

    window.PlanCoro?.detalle(detalle,fechaISO);
    const contenedor = detalle.querySelector(".appcorus-calendario-lista");
    if (!lista.length) {
        contenedor.innerHTML = `<div class="appcorus-calendario-vacio">No hay eventos en esta fecha.</div>`;
        return;
    }

    lista.forEach(evento => {
        const esquema = appCorusCalendarioEsquemaParaEvento(evento);
        const esEnsayo = appCorusCalendarioEsEnsayo(evento);
        const relacionado = esEnsayo ? appCorusCalendarioEventoCelebracionRelacionado(evento) : null;
        const puedeAbrir = Boolean(esquema);
        const titulo = escaparHtml(evento.titulo || evento.tipo || "Evento");
        const tipo = escaparHtml(evento.tipo || (esEnsayo ? "Ensayo" : "Evento"));
        const lugar = evento.lugar ? escaparHtml(evento.lugar) : "Sin ubicación";
        const alcance = String(evento.alcance || "").toUpperCase() === "GLOBAL" ? " · Global" : "";
        const claseLiturgica = appCorusClaseLiturgicaEvento(evento);
        const tiempoLiturgico = appCorusTiempoLiturgicoEvento(evento);
        const coroAsignado = appCorusNombreCoroAsignadoEvento(evento);

        const puedeEditarEvento = appCorus3949PuedeEditarRegistro(evento);
        const accionesAdmin = puedeEditarEvento ? `
            <div class="appcorus-calendario-adminacciones" onclick="event.stopPropagation()">
                ${puedeEditarEvento ? `<button type="button" onclick="appCorusCalendarioEditarEvento('${escaparHtml(evento.idEvento || "")}')">Editar actividad</button>` : ""}
                ${!esquema && !esEnsayo && puedeEditarEvento
                        ? `<button type="button" onclick="appCorusCalendarioCrearEsquema('${escaparHtml(evento.idEvento || "")}')">Agregar cantos a la actividad</button>`
                        : ""}
            </div>
        ` : "";

        contenedor.insertAdjacentHTML("beforeend", `
            <article
                class="appcorus-calendario-evento ${claseLiturgica} ${puedeAbrir ? "con-esquema" : ""}"
                ${puedeAbrir ? `role="button" tabindex="0" onclick="appCorusCalendarioAbrirEsquema('${escaparHtml(evento.idEvento || "")}')" onkeydown="if(event.target===event.currentTarget&&(event.key==='Enter'||event.key===' ')){event.preventDefault();appCorusCalendarioAbrirEsquema('${escaparHtml(evento.idEvento || "")}')}"` : ""}>
                <div class="appcorus-calendario-evento-hora">${escaparHtml(evento.hora || "—")}</div>
                <div class="appcorus-calendario-evento-contenido">
                    <div class="appcorus-calendario-evento-tipo">${esEnsayo ? "🎤" : "📅"} ${tipo}${alcance}</div>
                    <h3>${titulo}</h3>
                    ${!esEnsayo && tiempoLiturgico ? `<div class="appcorus-liturgia-chip ${claseLiturgica}">● ${escaparHtml(tiempoLiturgico)}</div>` : ""}
                    <p>📍 ${lugar}</p>
                    ${String(evento.alcance || "").toUpperCase() === "GLOBAL" && coroAsignado ? `<p class="appcorus-coro-asignado">🎶 Coro asignado: ${escaparHtml(coroAsignado)}</p>` : ""}
                    ${relacionado ? `<p class="appcorus-calendario-relacion">Preparación de: ${escaparHtml(relacionado.titulo || "Celebración")}</p>` : ""}
                    ${puedeAbrir ? `<div class="appcorus-calendario-ir-esquema">🎼 Ver esquema <span>→</span></div>` : ""}
                    ${accionesAdmin}
                </div>
            </article>
        `);
    });
};

mesAnterior = function() {
    mesActual--;
    if (mesActual < 0) {
        mesActual = 11;
        añoActual--;
    }
    appCorusCalendarioDiaSeleccionado = null;
    renderizarCalendario(appDataCache || { eventos: [] });
};

mesSiguiente = function() {
    mesActual++;
    if (mesActual > 11) {
        mesActual = 0;
        añoActual++;
    }
    appCorusCalendarioDiaSeleccionado = null;
    renderizarCalendario(appDataCache || { eventos: [] });
};

// ======================================================
// BIBLIOTECA MUSICAL
// ======================================================

const APPCORUS_BIBLIOTECA_ACORDES = {
    guitarra: {
        afinacion: "E · A · D · G · B · E",
        mayor: {
            "Do": [null, 3, 2, 0, 1, 0], "Re": [null, null, 0, 2, 3, 2],
            "Mi": [0, 2, 2, 1, 0, 0], "Fa": [1, 3, 3, 2, 1, 1],
            "Sol": [3, 2, 0, 0, 0, 3], "La": [null, 0, 2, 2, 2, 0],
            "Si": [null, 2, 4, 4, 4, 2]
        },
        menor: {
            "Do": [null, 3, 5, 5, 4, 3], "Re": [null, null, 0, 2, 3, 1],
            "Mi": [0, 2, 2, 0, 0, 0], "Fa": [1, 3, 3, 1, 1, 1],
            "Sol": [3, 5, 5, 3, 3, 3], "La": [null, 0, 2, 2, 1, 0],
            "Si": [null, 2, 4, 4, 3, 2]
        }
    },
    mandolina: {
        afinacion: "G · D · A · E",
        mayor: {
            "Do": [0, 2, 3, 0], "Re": [2, 0, 0, 2], "Mi": [1, 2, 2, 0],
            "Fa": [2, 3, 0, 1], "Sol": [0, 0, 2, 3], "La": [2, 2, 4, 0],
            "Si": [4, 4, 6, 2]
        },
        menor: {
            "Do": [0, 1, 3, 3], "Re": [2, 0, 0, 1], "Mi": [0, 2, 2, 0],
            "Fa": [1, 3, 3, 1], "Sol": [0, 0, 1, 3], "La": [2, 2, 3, 0],
            "Si": [4, 4, 5, 2]
        }
    }
};

const APPCORUS_NOTAS_CROMATICAS = ["Do", "Do♯", "Re", "Re♯", "Mi", "Fa", "Fa♯", "Sol", "Sol♯", "La", "La♯", "Si"];
const APPCORUS_ESCALA_INTERVALOS = {
    mayor: [0, 2, 4, 5, 7, 9, 11],
    menor: [0, 2, 3, 5, 7, 8, 10]
};

function appCorusBibliotecaMostrar(panel) {
    const modo = ["cantos","teoria","herramientas"].includes(panel) ? panel : "inicio";
    const home = document.getElementById("ac3920LibraryHome");
    const crumb = document.getElementById("ac3920LibraryBreadcrumb");
    const title = document.getElementById("ac3920LibraryAreaTitle");
    const cantos = document.getElementById("bibliotecaPanelCantos");
    const teoria = document.getElementById("bibliotecaPanelTeoria");
    const esFormacion = modo === "teoria" || modo === "herramientas";
    window.appCorusBibliotecaModo = modo;
    const cabecera=document.querySelector("#cantos .ac3920-library-header");
    if(cabecera)cabecera.hidden=modo!=="inicio";
    if(document.getElementById("cantos")?.classList.contains("activa"))document.title=({cantos:"Cantoral",teoria:"Formación musical",herramientas:"Herramientas musicales"})[modo]||"Biblioteca musical";
    if (home) home.hidden = modo !== "inicio";
    if (crumb) crumb.hidden = modo === "inicio";
    if (title) title.textContent = ({cantos:"Cantoral",teoria:"Formación musical",herramientas:"Herramientas musicales"})[modo] || "";
    if (cantos) { cantos.hidden = modo !== "cantos"; cantos.classList.toggle("activo", modo === "cantos"); }
    if (teoria) { teoria.hidden = !esFormacion; teoria.classList.toggle("activo", esFormacion); }
    if (esFormacion) appCorusBibliotecaRenderHerramientas();
    else if (typeof window.appCorusLibraryStopTraining === "function") window.appCorusLibraryStopTraining();
    // Al volver a la portada, ocultar el visor y restaurar el índice con sus filtros.
    if (modo === "inicio") {
        const visor = document.getElementById("cantoralVisor");
        if (visor && !visor.hidden && typeof appCorusCantoralCerrar === "function") appCorusCantoralCerrar();
    }
}

function appCorusBibliotecaNombreAcorde(nota, calidad) {
    return calidad === "menor" ? `${nota} menor` : `${nota} mayor`;
}


const APPCORUS_DIAGRAMAS_GUITARRA = {
    "C":   {p:[null,3,2,0,1,0]},
    "Cm":  {p:[null,3,5,5,4,3], b:{f:3,desde:5,hasta:1}},
    "D":   {p:[null,null,0,2,3,2]},
    "Dm":  {p:[null,null,0,2,3,1]},
    "E":   {p:[0,2,2,1,0,0]},
    "Em":  {p:[0,2,2,0,0,0]},
    "F":   {p:[1,3,3,2,1,1], b:{f:1,desde:6,hasta:1}},
    "Fm":  {p:[1,3,3,1,1,1], b:{f:1,desde:6,hasta:1}},
    "G":   {p:[3,2,0,0,0,3]},
    "Gm":  {p:[3,5,5,3,3,3], b:{f:3,desde:6,hasta:1}},
    "A":   {p:[null,0,2,2,2,0]},
    "Am":  {p:[null,0,2,2,1,0]},
    "B":   {p:[null,2,4,4,4,2], b:{f:2,desde:5,hasta:1}},
    "Bm":  {p:[null,2,4,4,3,2], b:{f:2,desde:5,hasta:1}},
    "Bb":  {p:[null,1,3,3,3,1], b:{f:1,desde:5,hasta:1}},
    "Bbm": {p:[null,1,3,3,2,1], b:{f:1,desde:5,hasta:1}},
    "F#":  {p:[2,4,4,3,2,2], b:{f:2,desde:6,hasta:1}},
    "F#m": {p:[2,4,4,2,2,2], b:{f:2,desde:6,hasta:1}},
    "C#":  {p:[null,4,6,6,6,4], b:{f:4,desde:5,hasta:1}},
    "C#m": {p:[null,4,6,6,5,4], b:{f:4,desde:5,hasta:1}},
    "G#":  {p:[4,6,6,5,4,4], b:{f:4,desde:6,hasta:1}},
    "G#m": {p:[4,6,6,4,4,4], b:{f:4,desde:6,hasta:1}},
    "Ab":  {p:[4,6,6,5,4,4], b:{f:4,desde:6,hasta:1}},
    "Abm": {p:[4,6,6,4,4,4], b:{f:4,desde:6,hasta:1}},
    "Eb":  {p:[null,6,8,8,8,6], b:{f:6,desde:5,hasta:1}},
    "Ebm": {p:[null,6,8,8,7,6], b:{f:6,desde:5,hasta:1}},
    "Db":  {p:[null,4,6,6,6,4], b:{f:4,desde:5,hasta:1}},
    "Dbm": {p:[null,4,6,6,5,4], b:{f:4,desde:5,hasta:1}},
    "C7":  {p:[null,3,2,3,1,0]},
    "D7":  {p:[null,null,0,2,1,2]},
    "E7":  {p:[0,2,0,1,0,0]},
    "F7":  {p:[1,3,1,2,1,1], b:{f:1,desde:6,hasta:1}},
    "G7":  {p:[3,2,0,0,0,1]},
    "A7":  {p:[null,0,2,0,2,0]},
    "B7":  {p:[null,2,1,2,0,2]},
    "F#7": {p:[2,4,2,3,2,2], b:{f:2,desde:6,hasta:1}},
    "C#7": {p:[null,4,6,4,6,4], b:{f:4,desde:5,hasta:1}},
    "G#7": {p:[4,6,4,5,4,4], b:{f:4,desde:6,hasta:1}},
    "Bb7": {p:[null,1,3,1,3,1], b:{f:1,desde:5,hasta:1}},
    "Eb7": {p:[null,6,8,6,8,6], b:{f:6,desde:5,hasta:1}},
    "Ab7": {p:[4,6,4,5,4,4], b:{f:4,desde:6,hasta:1}}
};

function appCorusNormalizarAcorde(acorde) {
    return String(acorde || "")
        .replaceAll("♯", "#")
        .replaceAll("♭", "b")
        .trim();
}

function appCorusAcordeDesdeSeleccion(nota, calidad) {
    const mapa = {Do:"C",Re:"D",Mi:"E",Fa:"F",Sol:"G",La:"A",Si:"B"};
    const base = mapa[nota] || appCorusNormalizarAcorde(nota);
    return calidad === "menor" ? base + "m" : base;
}

function appCorusNombreAcordeEspanol(acorde) {
    const a=appCorusNormalizarAcorde(acorde);
    const m=a.match(/^([A-G](?:#|b)?)(m?)(7?)$/);
    if(!m) return a;
    const notas={C:"Do","C#":"Do#",Db:"Reb",D:"Re","D#":"Re#",Eb:"Mib",E:"Mi",F:"Fa","F#":"Fa#",Gb:"Solb",G:"Sol","G#":"Sol#",Ab:"Lab",A:"La","A#":"La#",Bb:"Sib",B:"Si"};
    return (notas[m[1]]||m[1])+(m[2]?"m":"")+(m[3]||"");
}

function appCorusPitchClass(nombre) {
    const n = appCorusNormalizarAcorde(nombre).replace(/m?7$/,"").replace(/m$/,"");
    const pcs = {C:0,"C#":1,Db:1,D:2,"D#":3,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,"G#":8,Ab:8,A:9,"A#":10,Bb:10,B:11};
    return pcs[n];
}

function appCorusVoicingMandolina(acorde) {
    const chord = appCorusNormalizarAcorde(acorde);
    const minor = /m(?:7)?$/.test(chord);
    const seventh = /7$/.test(chord);
    const root = appCorusPitchClass(chord);
    if (root == null) return null;
    const chordTones=[root,(root+(minor?3:4))%12,(root+7)%12];
    if(seventh) chordTones.push((root+10)%12);
    const tones = new Set(chordTones);
    // Afinación G-D-A-E, de 4.ª (arriba) a 1.ª (abajo).
    const open = [7,2,9,4];
    const opts = open.map(pc => Array.from({length:8},(_,f)=>f).filter(f=>tones.has((pc+f)%12)));
    let best=null, bestScore=1e9;
    for (const a of opts[0]) for (const b of opts[1]) for (const c of opts[2]) for (const d of opts[3]) {
        const p=[a,b,c,d];
        const sounded=new Set(p.map((f,i)=>(open[i]+f)%12));
        if (!sounded.has(root) || ![...tones].every(t=>sounded.has(t))) continue;
        const fretted=p.filter(f=>f>0);
        const span=fretted.length?Math.max(...fretted)-Math.min(...fretted):0;
        const score=span*8+Math.max(...p)*1.4+p.reduce((s,f)=>s+f,0)*.25;
        if(score<bestScore){best=p;bestScore=score}
    }
    if(!best) return null;
    let barre=null;
    for(let f=1;f<=7;f++){
        const inds=best.map((v,i)=>v===f?i:-1).filter(i=>i>=0);
        if(inds.length>=3 && Math.max(...inds)-Math.min(...inds)+1===inds.length){
            barre={f,desde:4-Math.min(...inds),hasta:4-Math.max(...inds)};
            break;
        }
    }
    return {p:best,b:barre};
}

function appCorusDiagramaAcordeNombre(instrumento, acorde, compacto=false) {
    const nombre = appCorusNormalizarAcorde(acorde);
    const datos = instrumento === "mandolina"
        ? appCorusVoicingMandolina(nombre)
        : APPCORUS_DIAGRAMAS_GUITARRA[nombre];

    if (!datos) {
        return `<div class="biblioteca-sin-diagrama">Acorde ${escaparHtml(nombre)} pendiente en el diccionario.</div>`;
    }

    const posiciones = datos.p;
    const cuerdas = posiciones.length;
    const guitarra = instrumento !== "mandolina";
    const etiquetas = guitarra
        ? [{n:"6ª",nota:"E"},{n:"5ª",nota:"A"},{n:"4ª",nota:"D"},{n:"3ª",nota:"G"},{n:"2ª",nota:"B"},{n:"1ª",nota:"E"}]
        : [{n:"4ª",nota:"G"},{n:"3ª",nota:"D"},{n:"2ª",nota:"A"},{n:"1ª",nota:"E"}];

    // Lectura solicitada: arriba la cuerda más grave y abajo la 1.ª.
    const width = compacto ? 300 : 430;
    const height = compacto ? (cuerdas===6?205:170) : (cuerdas===6?285:235);
    const left = compacto ? 68 : 86;
    const right = compacto ? 16 : 24;
    const top = compacto ? 36 : 48;
    const bottom = compacto ? 28 : 36;
    const usefulW = width-left-right;
    const usefulH = height-top-bottom;
    const stringGap = cuerdas>1 ? usefulH/(cuerdas-1) : usefulH;
    const fretted = posiciones.filter(v => typeof v === "number" && v > 0);
    const minFret = fretted.length ? Math.min(...fretted) : 1;
    const maxFret = fretted.length ? Math.max(...fretted) : 1;
    const baseFret = maxFret <= 5 ? 1 : Math.max(1, minFret);
    const fretsVisible = Math.max(5, Math.min(6, maxFret - baseFret + 2));
    const fretGap = usefulW/fretsVisible;

    let svg=`<svg class="biblioteca-acorde-svg biblioteca-acorde-horizontal ${compacto?"compacto":""}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Diagrama del acorde ${escaparHtml(nombre)}. Primera cuerda abajo y ${guitarra?"sexta":"cuarta"} arriba.">`;

    // Trastes verticales. Para acordes altos se muestra el número real de traste.
    for(let f=0; f<=fretsVisible; f++){
        const x=left+f*fretGap;
        const esCejuela = baseFret===1 && f===0;
        svg+=`<line x1="${x}" y1="${top}" x2="${x}" y2="${top+usefulH}" class="biblioteca-fret ${esCejuela?"cejuela":""}"/>`;
        if(f<fretsVisible) svg+=`<text x="${x+fretGap/2}" y="${top-14}" text-anchor="middle" class="biblioteca-fret-num">${baseFret+f}</text>`;
    }

    posiciones.forEach((pos,i)=>{
        const y=top+i*stringGap;
        const info=etiquetas[i];
        svg+=`<line x1="${left}" y1="${y}" x2="${left+usefulW}" y2="${y}" class="biblioteca-string"/>`;
        svg+=`<text x="${left-12}" y="${y+4}" text-anchor="end" class="biblioteca-string-label">${info.n} ${info.nota}</text>`;
        if(pos===null){
            svg+=`<text x="${left-2}" y="${y+5}" text-anchor="end" class="biblioteca-openmute">×</text>`;
        }else if(pos===0){
            svg+=`<text x="${left-2}" y="${y+5}" text-anchor="end" class="biblioteca-openmute open">○</text>`;
        }else if(!(datos.b && pos===datos.b.f && (cuerdas-i)<=datos.b.desde && (cuerdas-i)>=datos.b.hasta)){
            const x=left+((pos-baseFret)+.5)*fretGap;
            svg+=`<circle cx="${x}" cy="${y}" r="${compacto?8:10}" class="biblioteca-finger"/>`;
        }
    });

    // Cejilla: barra vertical que cruza físicamente las cuerdas cubiertas.
    if(datos.b){
        const x=left+((datos.b.f-baseFret)+.5)*fretGap;
        const indexFrom=cuerdas-datos.b.desde;
        const indexTo=cuerdas-datos.b.hasta;
        const y1=top+Math.min(indexFrom,indexTo)*stringGap;
        const y2=top+Math.max(indexFrom,indexTo)*stringGap;
        svg+=`<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" class="biblioteca-barre"/>`;
        svg+=`<text x="${x+10}" y="${Math.min(y1,y2)-7}" class="biblioteca-barre-label">cejilla ${datos.b.f}</text>`;
    }

    svg+=`</svg>`;
    return `<div class="biblioteca-diagrama ${compacto?"compacto":""}">
        <div class="biblioteca-diagrama-titulo"><strong>${escaparHtml(appCorusNombreAcordeEspanol(nombre))}</strong><small>${guitarra?"6.ª arriba · 1.ª abajo":"4.ª arriba · 1.ª abajo"}</small></div>
        ${svg}
    </div>`;
}

function appCorusBibliotecaDiagramaAcorde(instrumento, nota, calidad) {
    return appCorusDiagramaAcordeNombre(instrumento, appCorusAcordeDesdeSeleccion(nota, calidad), false);
}

function appCorusBibliotecaNotasEscala(tonica, calidad) {
    const indice = APPCORUS_NOTAS_CROMATICAS.indexOf(tonica);
    if (indice < 0) return [];
    return APPCORUS_ESCALA_INTERVALOS[calidad].map(intervalo => APPCORUS_NOTAS_CROMATICAS[(indice + intervalo) % 12]);
}

function appCorusBibliotecaRenderResultado() {
    const instrumento = document.getElementById("bibliotecaInstrumento")?.value || "guitarra";
    const modo = document.getElementById("bibliotecaModo")?.value || "acorde";
    const nota = document.getElementById("bibliotecaNota")?.value || "Do";
    const calidad = document.getElementById("bibliotecaCalidad")?.value || "mayor";
    const resultado = document.getElementById("bibliotecaResultado");
    if (!resultado) return;

    const datosInstrumento = APPCORUS_BIBLIOTECA_ACORDES[instrumento];
    if (modo === "escala") {
        const notas = appCorusBibliotecaNotasEscala(nota, calidad);
        resultado.innerHTML = `
            <div class="biblioteca-resultado-cabecera">
                <div><span>Escala</span><h3>${escaparHtml(nota)} ${calidad === "menor" ? "menor" : "mayor"}</h3></div>
                <small>${instrumento === "mandolina" ? "Mandolina" : "Guitarra"} · afinación ${datosInstrumento.afinacion}</small>
            </div>
            <div class="biblioteca-notas-escala">${notas.map((n, i) => `<span class="${i === 0 ? "tonica" : ""}">${escaparHtml(n)}</span>`).join("")}</div>
            <p class="biblioteca-ayuda-teoria">Estas son las notas de la escala. El diagrama completo sobre el diapasón lo añadiremos en la siguiente ampliación del diccionario.</p>
        `;
        return;
    }

    resultado.innerHTML = `
        <div class="biblioteca-resultado-cabecera">
            <div><span>Acorde</span><h3>${escaparHtml(appCorusBibliotecaNombreAcorde(nota, calidad))}</h3></div>
            <small>${instrumento === "mandolina" ? "Mandolina" : "Guitarra"} · afinación ${datosInstrumento.afinacion}</small>
        </div>
        ${appCorusBibliotecaDiagramaAcorde(instrumento, nota, calidad)}
    `;
}

function appCorusBibliotecaRenderHerramientas() {
    const contenedor = document.getElementById("bibliotecaMusicalHerramientas");
    if (!contenedor) return;
    if (contenedor.dataset.inicializado === "1") {
        appCorusBibliotecaRenderResultado();
        return;
    }

    contenedor.dataset.inicializado = "1";
    contenedor.innerHTML = `
        <div class="biblioteca-herramientas-cabecera">
            <div>
                <h3>Diccionario musical</h3>
                <p>Consulta posiciones básicas de acordes y las notas de las escalas más usadas.</p>
            </div>
        </div>

        <div class="biblioteca-controles">
            <label>Instrumento
                <select id="bibliotecaInstrumento">
                    <option value="guitarra">Guitarra</option>
                    <option value="mandolina">Mandolina</option>
                </select>
            </label>
            <label>Consultar
                <select id="bibliotecaModo">
                    <option value="acorde">Acorde</option>
                    <option value="escala">Escala</option>
                </select>
            </label>
            <label>Nota
                <select id="bibliotecaNota">
                    ${["Do","Re","Mi","Fa","Sol","La","Si"].map(n => `<option value="${n}">${n}</option>`).join("")}
                </select>
            </label>
            <label>Tipo
                <select id="bibliotecaCalidad">
                    <option value="mayor">Mayor</option>
                    <option value="menor">Menor</option>
                </select>
            </label>
        </div>

        <div id="bibliotecaResultado" class="biblioteca-resultado"></div>
    `;

    ["bibliotecaInstrumento", "bibliotecaModo", "bibliotecaNota", "bibliotecaCalidad"].forEach(id => {
        document.getElementById(id)?.addEventListener("change", appCorusBibliotecaRenderResultado);
    });
    appCorusBibliotecaRenderResultado();
}

const appCorusV378RenderizarCantosBase = renderizarCantos;
renderizarCantos = function(data) {
    appCorusV378RenderizarCantosBase(data);
    const nav = document.querySelector('.bottom-nav .nav-item[data-seccion="cantos"] span');
    if (nav) nav.textContent = "Biblioteca";
};

// Corrige el nombre de sección para accesibilidad/UX sin alterar el id histórico "cantos".
try {
    const navBiblioteca = document.querySelector('.bottom-nav .nav-item[data-seccion="cantos"]');
    if (navBiblioteca) navBiblioteca.setAttribute("aria-label", "Biblioteca");
} catch(error) {}

console.log("✅ AppCorus V3.7.8 - Calendario operativo y Biblioteca musical activos");


// ======================================================
// APPCORUS V3.7.9 - CANTORAL PRACTICO + ESCALAS VISUALES
// ======================================================

const APPCORUS_CANTORAL_PDF =
    "./assets/cantoral/Cantoral_Nueva_Alianza.pdf";

const APPCORUS_CANTORAL = [{"codigo":"C156","titulo":"A ti, virgencita","pagina":1,"paginaPdf":11,"tiempo":"Fiestas marianas / devoción","uso":"Mariano","momentos":["Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C152","titulo":"Aclama al Señor, tierra entera","pagina":3,"paginaPdf":13,"tiempo":"Cristo Rey / Tiempo Ordinario","uso":"Cristo Rey","momentos":["Cristo Rey"],"tiempos":["Cristo Rey","Tiempo Ordinario"]},{"codigo":"C099","titulo":"Ahí nacerá Jesús","pagina":4,"paginaPdf":14,"tiempo":"Navidad / Adviento","uso":"Comunión","momentos":["Comunión"],"tiempos":["Adviento","Navidad"]},{"codigo":"C159","titulo":"Alégrate María","pagina":5,"paginaPdf":15,"tiempo":"Fiestas marianas / devoción","uso":"Mariano","momentos":["Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C024","titulo":"Alegre la mañana (Pascua)","pagina":6,"paginaPdf":16,"tiempo":"Pascua / Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Pascua","Tiempo Ordinario"]},{"codigo":"C068","titulo":"Alegres vamos a tu altar (Ofertorio)","pagina":7,"paginaPdf":17,"tiempo":"Tiempo Ordinario","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C102","titulo":"Alegría de esperar (Adviento)","pagina":8,"paginaPdf":18,"tiempo":"Adviento","uso":"Comunión","momentos":["Comunión"],"tiempos":["Adviento"]},{"codigo":"C052","titulo":"Aleluya círculo Sol","pagina":9,"paginaPdf":19,"tiempo":"Todo el año, excepto Cuaresma","uso":"Aclamación antes del Evangelio","momentos":["Aleluya / Aclamación"],"tiempos":["Todo el año"]},{"codigo":"C049","titulo":"Aleluya IA Villalobos 2","pagina":9,"paginaPdf":19,"tiempo":"Todo el año, excepto Cuaresma","uso":"Aclamación antes del Evangelio","momentos":["Aleluya / Aclamación"],"tiempos":["Todo el año"]},{"codigo":"C048","titulo":"Aleluya Jesed","pagina":9,"paginaPdf":19,"tiempo":"Todo el año, excepto Cuaresma","uso":"Aclamación antes del Evangelio","momentos":["Aleluya / Aclamación"],"tiempos":["Todo el año"]},{"codigo":"C050","titulo":"Aleluya Mari Frances","pagina":9,"paginaPdf":19,"tiempo":"Todo el año, excepto Cuaresma","uso":"Aclamación antes del Evangelio","momentos":["Aleluya / Aclamación"],"tiempos":["Todo el año"]},{"codigo":"C054","titulo":"Aleluya Visión","pagina":9,"paginaPdf":19,"tiempo":"Todo el año, excepto Cuaresma","uso":"Aclamación antes del Evangelio","momentos":["Aleluya / Aclamación"],"tiempos":["Todo el año"]},{"codigo":"C140","titulo":"Alrededor de tu mesa","pagina":10,"paginaPdf":20,"tiempo":"Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C006","titulo":"Amor de los Amores","pagina":11,"paginaPdf":21,"tiempo":"Tiempo Ordinario","uso":"Comunión · También: Adoración","momentos":["Comunión","Adoración"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C112","titulo":"Angeles bajando Padre Abba","pagina":12,"paginaPdf":22,"tiempo":"Tiempo Ordinario","uso":"Acción de gracias / poscomunión · También: Adoración","momentos":["Acción de gracias","Adoración"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C127","titulo":"Ante tu presencia (Manuel Diaz)","pagina":13,"paginaPdf":23,"tiempo":"Tiempo Ordinario","uso":"Acción de gracias / poscomunión · También: Adoración","momentos":["Acción de gracias","Adoración"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C003","titulo":"Aquí estamos señor","pagina":14,"paginaPdf":24,"tiempo":"Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C114","titulo":"Aquí estoy (XV Años)","pagina":15,"paginaPdf":25,"tiempo":"Celebración de XV años","uso":"Acción de gracias / poscomunión","momentos":["Acción de gracias"],"tiempos":["Celebraciones especiales"]},{"codigo":"C094","titulo":"BANQUETE CELESTIAL","pagina":16,"paginaPdf":26,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C130","titulo":"Bendito pan Padre Shego","pagina":17,"paginaPdf":27,"tiempo":"Sin tiempo litúrgico específico","uso":"Adoración eucarística","momentos":["Adoración"],"tiempos":["Sin tiempo específico"]},{"codigo":"C060","titulo":"Bendito seas Señor (Adviento)","pagina":18,"paginaPdf":28,"tiempo":"Adviento / Tiempo Ordinario","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Adviento","Tiempo Ordinario"]},{"codigo":"C064","titulo":"Bendito seas señor (Jimena Muñoz)","pagina":19,"paginaPdf":29,"tiempo":"Tiempo Ordinario","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C065","titulo":"Bendito seas señor (Juan / Emilio Bravo)","pagina":20,"paginaPdf":30,"tiempo":"Tiempo Ordinario","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C104","titulo":"Cada vez que te recibo señor","pagina":21,"paginaPdf":31,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C023","titulo":"Caminaré (cuaresma)","pagina":22,"paginaPdf":32,"tiempo":"Cuaresma / Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Cuaresma","Tiempo Ordinario"]},{"codigo":"C010","titulo":"Cantale a Jesús (Entrada)","pagina":23,"paginaPdf":33,"tiempo":"Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C014","titulo":"CANTANDO LA ALEGRÍA DE VIVIR (entrada pascua)","pagina":24,"paginaPdf":34,"tiempo":"Pascua / Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Pascua","Tiempo Ordinario"]},{"codigo":"C045","titulo":"Cantemos la grandeza del Señor","pagina":25,"paginaPdf":35,"tiempo":"Según la celebración","uso":"Salmo responsorial","momentos":["Salmo responsorial"],"tiempos":["Según la celebración"]},{"codigo":"C055","titulo":"Canto de Aleluya","pagina":9,"paginaPdf":19,"tiempo":"Todo el año, excepto Cuaresma","uso":"Aclamación antes del Evangelio","momentos":["Aleluya / Aclamación"],"tiempos":["Todo el año"]},{"codigo":"C085","titulo":"Cordero de Dios","pagina":26,"paginaPdf":36,"tiempo":"Todos los tiempos litúrgicos","uso":"Cordero de dios","momentos":["Cordero de Dios"],"tiempos":["Todos los tiempos"]},{"codigo":"C138","titulo":"Cordero de Dios (A. Mejía)","pagina":27,"paginaPdf":37,"tiempo":"Todos los tiempos litúrgicos","uso":"Cordero de Dios","momentos":["Cordero de Dios"],"tiempos":["Todos los tiempos"]},{"codigo":"C081","titulo":"Cordero de Dios Tres Voces","pagina":28,"paginaPdf":38,"tiempo":"Todos los tiempos litúrgicos","uso":"Cordero de dios","momentos":["Cordero de Dios"],"tiempos":["Todos los tiempos"]},{"codigo":"C084","titulo":"Cordero Guadalupano","pagina":29,"paginaPdf":39,"tiempo":"Todos los tiempos litúrgicos","uso":"Cordero de dios","momentos":["Cordero de Dios"],"tiempos":["Todos los tiempos"]},{"codigo":"C083","titulo":"Cordero Manuel (Facio)","pagina":30,"paginaPdf":40,"tiempo":"Todos los tiempos litúrgicos","uso":"Cordero de dios","momentos":["Cordero de Dios"],"tiempos":["Todos los tiempos"]},{"codigo":"C082","titulo":"Cordero SIm Mi","pagina":31,"paginaPdf":41,"tiempo":"Todos los tiempos litúrgicos","uso":"Cordero de dios","momentos":["Cordero de Dios"],"tiempos":["Todos los tiempos"]},{"codigo":"C025","titulo":"Cuanto gozo (Canto de entrada)","pagina":32,"paginaPdf":42,"tiempo":"Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C153","titulo":"Del cielo bajó","pagina":33,"paginaPdf":43,"tiempo":"Fiestas marianas / devoción","uso":"Mariano","momentos":["Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C009","titulo":"Den al señor sus alabanzas","pagina":34,"paginaPdf":44,"tiempo":"Tiempo Ordinario","uso":"Entrada · También: Alabanza","momentos":["Entrada","Alabanza"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C134","titulo":"Derrama","pagina":35,"paginaPdf":45,"tiempo":"Pentecostés / celebraciones al Espíritu Santo","uso":"Espíritu Santo","momentos":["Espíritu Santo"],"tiempos":["Espíritu Santo / Pentecostés"]},{"codigo":"C150","titulo":"Derrama mi agua","pagina":36,"paginaPdf":46,"tiempo":"Según la celebración","uso":"Aspersión de agua","momentos":["Aspersión de agua"],"tiempos":["Según la celebración"]},{"codigo":"C148","titulo":"Derramaré sobre vosotros","pagina":37,"paginaPdf":47,"tiempo":"Según la celebración","uso":"Aspersión de agua","momentos":["Aspersión de agua"],"tiempos":["Según la celebración"]},{"codigo":"C143","titulo":"Dichoso el que teme al Señor","pagina":25,"paginaPdf":35,"tiempo":"Según la celebración","uso":"Salmo responsorial","momentos":["Salmo responsorial"],"tiempos":["Según la celebración"]},{"codigo":"C146","titulo":"Digno de alabanza","pagina":38,"paginaPdf":48,"tiempo":"Sin tiempo litúrgico específico","uso":"Alabanza","momentos":["Alabanza"],"tiempos":["Sin tiempo específico"]},{"codigo":"C126","titulo":"Dios está aqui","pagina":39,"paginaPdf":49,"tiempo":"Sin tiempo litúrgico específico","uso":"Adoración eucarística","momentos":["Adoración"],"tiempos":["Sin tiempo específico"]},{"codigo":"C155","titulo":"Dios te salve María","pagina":40,"paginaPdf":50,"tiempo":"Fiestas marianas / devoción","uso":"Mariano","momentos":["Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C007","titulo":"Dios trino de amor (Entrada)","pagina":41,"paginaPdf":51,"tiempo":"Santísima Trinidad / Tiempo Ordinario","uso":"Entrada · También: Alabanza","momentos":["Entrada","Alabanza"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C124","titulo":"El cielo canta alegria Aleluya (salida)","pagina":42,"paginaPdf":52,"tiempo":"Pascua / Tiempo Ordinario","uso":"Salida","momentos":["Salida"],"tiempos":["Pascua","Tiempo Ordinario"]},{"codigo":"C107","titulo":"El pan sabroso","pagina":43,"paginaPdf":53,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C047","titulo":"El Señor es compasivo y misericordioso","pagina":25,"paginaPdf":35,"tiempo":"Según la celebración","uso":"Salmo responsorial","momentos":["Salmo responsorial"],"tiempos":["Según la celebración"]},{"codigo":"C098","titulo":"El Señor nos dejó su amor","pagina":44,"paginaPdf":54,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C101","titulo":"En el Adviento","pagina":45,"paginaPdf":55,"tiempo":"Adviento","uso":"Comunión","momentos":["Comunión"],"tiempos":["Adviento"]},{"codigo":"C067","titulo":"En tu altar Señor","pagina":46,"paginaPdf":56,"tiempo":"Tiempo Ordinario","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C058","titulo":"En tus manos (Cuaresma Coro Santa maria niña)","pagina":47,"paginaPdf":57,"tiempo":"Cuaresma","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Cuaresma"]},{"codigo":"C154","titulo":"En una vistosa nube","pagina":48,"paginaPdf":58,"tiempo":"Fiestas marianas / devoción","uso":"Mariano","momentos":["Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C139","titulo":"Eres Jesús Eucaristía","pagina":50,"paginaPdf":60,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C133","titulo":"Espíritu de Dios llena mi vida","pagina":51,"paginaPdf":61,"tiempo":"Pentecostés / celebraciones al Espíritu Santo","uso":"Espíritu Santo","momentos":["Espíritu Santo"],"tiempos":["Espíritu Santo / Pentecostés"]},{"codigo":"C111","titulo":"Estás aquí","pagina":52,"paginaPdf":62,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C123","titulo":"Este es el día que hizo el señor","pagina":53,"paginaPdf":63,"tiempo":"Tiempo Ordinario","uso":"Salida","momentos":["Salida"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C103","titulo":"Eucaristia milagro de amor","pagina":54,"paginaPdf":64,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C043","titulo":"Gloria (Coro Sinaí Jesús Peralta","pagina":55,"paginaPdf":65,"tiempo":"Según rúbricas; no domingos de Adviento/Cuaresma","uso":"Gloria","momentos":["Gloria"],"tiempos":["Según la celebración"]},{"codigo":"C041","titulo":"Gloria (Emmanuel Roqué)","pagina":56,"paginaPdf":66,"tiempo":"Según rúbricas; no domingos de Adviento/Cuaresma","uso":"Gloria","momentos":["Gloria"],"tiempos":["Según la celebración"]},{"codigo":"C036","titulo":"Gloria a Dios Congreso eucaristico 2000","pagina":57,"paginaPdf":67,"tiempo":"Según rúbricas; no domingos de Adviento/Cuaresma","uso":"Gloria","momentos":["Gloria"],"tiempos":["Según la celebración"]},{"codigo":"C042","titulo":"Gloria Alturas (Adaptación JA)","pagina":58,"paginaPdf":68,"tiempo":"Según rúbricas; no domingos de Adviento/Cuaresma","uso":"Gloria","momentos":["Gloria"],"tiempos":["Según la celebración"]},{"codigo":"C037","titulo":"Gloria Beto Cervantes","pagina":59,"paginaPdf":69,"tiempo":"Según rúbricas; no domingos de Adviento/Cuaresma","uso":"Gloria","momentos":["Gloria"],"tiempos":["Según la celebración"]},{"codigo":"C039","titulo":"Gloria JA","pagina":60,"paginaPdf":70,"tiempo":"Según rúbricas; no domingos de Adviento/Cuaresma","uso":"Gloria","momentos":["Gloria"],"tiempos":["Según la celebración"]},{"codigo":"C040","titulo":"Gloria JA Ritmico","pagina":61,"paginaPdf":71,"tiempo":"Según rúbricas; no domingos de Adviento/Cuaresma","uso":"Gloria","momentos":["Gloria"],"tiempos":["Según la celebración"]},{"codigo":"C038","titulo":"Gloria Mejia","pagina":62,"paginaPdf":72,"tiempo":"Según rúbricas; no domingos de Adviento/Cuaresma","uso":"Gloria","momentos":["Gloria"],"tiempos":["Según la celebración"]},{"codigo":"C119","titulo":"Gracias te doy Señor (XV años de vida)","pagina":63,"paginaPdf":73,"tiempo":"Celebración de XV años","uso":"Salida","momentos":["Salida"],"tiempos":["Celebraciones especiales"]},{"codigo":"C004","titulo":"Ha vencido el cordero (Pascua, Rey de reyes)","pagina":64,"paginaPdf":74,"tiempo":"Pascua","uso":"Entrada","momentos":["Entrada"],"tiempos":["Pascua"]},{"codigo":"C022","titulo":"Hacia A ti morada santa (Cuaresma)","pagina":65,"paginaPdf":75,"tiempo":"Cuaresma / Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Cuaresma","Tiempo Ordinario"]},{"codigo":"C059","titulo":"Hemos entregado","pagina":66,"paginaPdf":76,"tiempo":"Tiempo Ordinario","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C118","titulo":"Hoy en oración","pagina":67,"paginaPdf":77,"tiempo":"Tiempo Ordinario","uso":"Salida","momentos":["Salida"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C002","titulo":"Hoy estamos de fiesta (XV Años )","pagina":68,"paginaPdf":78,"tiempo":"Celebración de XV años","uso":"Entrada","momentos":["Entrada"],"tiempos":["Celebraciones especiales"]},{"codigo":"C057","titulo":"Hoy te traigo señor (XV años)","pagina":69,"paginaPdf":79,"tiempo":"Celebración de XV años","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Celebraciones especiales"]},{"codigo":"C016","titulo":"Iglesia Peregrina","pagina":70,"paginaPdf":80,"tiempo":"Pascua / Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Pascua","Tiempo Ordinario"]},{"codigo":"C109","titulo":"In persona Christi Jesed","pagina":71,"paginaPdf":81,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C096","titulo":"Jesús Amigo","pagina":72,"paginaPdf":82,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C106","titulo":"Jesús está vivo (Pascua)","pagina":73,"paginaPdf":83,"tiempo":"Pascua / Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Pascua","Tiempo Ordinario"]},{"codigo":"C087","titulo":"Jesús Eucaristía","pagina":74,"paginaPdf":84,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C161","titulo":"Junto a ti María","pagina":75,"paginaPdf":85,"tiempo":"Fiestas marianas / devoción","uso":"Mariano","momentos":["Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C113","titulo":"Junto mis manos en oracion","pagina":76,"paginaPdf":86,"tiempo":"Tiempo Ordinario","uso":"Acción de gracias / poscomunión","momentos":["Acción de gracias"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C001","titulo":"Juntos cantando la alegría","pagina":77,"paginaPdf":87,"tiempo":"Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C017","titulo":"Juntos como hermanos (Cuaresma)","pagina":78,"paginaPdf":88,"tiempo":"Cuaresma / Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Cuaresma","Tiempo Ordinario"]},{"codigo":"C066","titulo":"Juntos nos acercamos","pagina":79,"paginaPdf":89,"tiempo":"Tiempo Ordinario","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C157","titulo":"La Elegida","pagina":80,"paginaPdf":90,"tiempo":"Fiestas marianas / devoción","uso":"Mariano","momentos":["Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C018","titulo":"La misa es una fiesta","pagina":81,"paginaPdf":91,"tiempo":"Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C088","titulo":"La samaritana Cuaresma","pagina":82,"paginaPdf":92,"tiempo":"Cuaresma","uso":"Comunión","momentos":["Comunión"],"tiempos":["Cuaresma"]},{"codigo":"C105","titulo":"La última cena ( Pbro. Erick Preciado Santana)","pagina":83,"paginaPdf":93,"tiempo":"Jueves Santo / Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Semana Santa / Triduo","Tiempo Ordinario"]},{"codigo":"C046","titulo":"La viña del Señor es la casa de Israel","pagina":25,"paginaPdf":35,"tiempo":"Según la celebración","uso":"Salmo responsorial","momentos":["Salmo responsorial"],"tiempos":["Según la celebración"]},{"codigo":"C011","titulo":"La virgen sueña caminos (Adviento)","pagina":84,"paginaPdf":94,"tiempo":"Adviento","uso":"Entrada · También: Mariano","momentos":["Entrada","Mariano"],"tiempos":["Adviento"]},{"codigo":"C158","titulo":"Madre eres ternura","pagina":85,"paginaPdf":95,"tiempo":"Fiestas marianas / devoción","uso":"Mariano","momentos":["Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C162","titulo":"María mírame","pagina":86,"paginaPdf":96,"tiempo":"Fiestas marianas / devoción","uso":"Mariano","momentos":["Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C120","titulo":"Maria Reina de los mártires, Maria","pagina":87,"paginaPdf":97,"tiempo":"Fiestas marianas","uso":"Salida · También: Mariano","momentos":["Salida","Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C164","titulo":"María, madre de amor","pagina":88,"paginaPdf":98,"tiempo":"Fiestas marianas / devoción","uso":"Mariano","momentos":["Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C163","titulo":"María, música de Dios","pagina":89,"paginaPdf":99,"tiempo":"Fiestas marianas / devoción","uso":"Mariano","momentos":["Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C160","titulo":"Más blanca que la nieve","pagina":90,"paginaPdf":100,"tiempo":"Fiestas marianas / devoción","uso":"Mariano","momentos":["Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C129","titulo":"Me has seducido señor","pagina":91,"paginaPdf":101,"tiempo":"Sin tiempo litúrgico específico","uso":"Adoración y oración","momentos":["Adoración"],"tiempos":["Sin tiempo específico"]},{"codigo":"C051","titulo":"Mi canto","pagina":9,"paginaPdf":19,"tiempo":"Todo el año, excepto Cuaresma","uso":"Aclamación antes del Evangelio","momentos":["Aleluya / Aclamación"],"tiempos":["Todo el año"]},{"codigo":"C132","titulo":"Mi señor mi Dios","pagina":92,"paginaPdf":102,"tiempo":"Sin tiempo litúrgico específico","uso":"Alabanza","momentos":["Alabanza"],"tiempos":["Sin tiempo específico"]},{"codigo":"C095","titulo":"Milagro de amor","pagina":93,"paginaPdf":103,"tiempo":"Tiempo Ordinario","uso":"Comunión · También: Adoración","momentos":["Comunión","Adoración"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C165","titulo":"Niña","pagina":94,"paginaPdf":104,"tiempo":"Fiestas marianas / devoción","uso":"Mariano","momentos":["Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C093","titulo":"No puedo creer","pagina":95,"paginaPdf":105,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C056","titulo":"Ofrendas de amor","pagina":96,"paginaPdf":106,"tiempo":"Tiempo Ordinario","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C090","titulo":"Oh señor delante de ti (Carmelo Endorzain)","pagina":97,"paginaPdf":107,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C145","titulo":"Pacto de esperanza","pagina":98,"paginaPdf":108,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C147","titulo":"Padre nuestro","pagina":99,"paginaPdf":109,"tiempo":"Todos los tiempos litúrgicos","uso":"Padre nuestro","momentos":["Padre nuestro"],"tiempos":["Todos los tiempos"]},{"codigo":"C070","titulo":"Padre recibe (ofertorio Cuaresma)","pagina":100,"paginaPdf":110,"tiempo":"Cuaresma","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Cuaresma"]},{"codigo":"C062","titulo":"Para ti señor (Adaptación JA)","pagina":101,"paginaPdf":111,"tiempo":"Tiempo Ordinario","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C110","titulo":"Pase lo que pase","pagina":102,"paginaPdf":112,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C021","titulo":"Pueblo de Reyes","pagina":103,"paginaPdf":113,"tiempo":"Tiempo Ordinario","uso":"Entrada · También: Alabanza","momentos":["Entrada","Alabanza"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C015","titulo":"Que Alegria es venir (Entrada)","pagina":105,"paginaPdf":115,"tiempo":"Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C117","titulo":"Quédate aquí señor (acción de gracias)","pagina":106,"paginaPdf":116,"tiempo":"Tiempo Ordinario","uso":"Acción de gracias / poscomunión","momentos":["Acción de gracias"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C144","titulo":"Quiero estar, Señor, en tu presencia","pagina":107,"paginaPdf":117,"tiempo":"Tiempo Ordinario","uso":"Ofertorio","momentos":["Ofertorio"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C116","titulo":"Quiero ser un vaso nuevo","pagina":108,"paginaPdf":118,"tiempo":"Tiempo Ordinario","uso":"Acción de gracias / poscomunión","momentos":["Acción de gracias"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C013","titulo":"REUNIDOS EN EL NOMBRE DEL SEÑOR","pagina":109,"paginaPdf":119,"tiempo":"Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C080","titulo":"Santo (Coro Ebanezer)","pagina":110,"paginaPdf":120,"tiempo":"Todos los tiempos litúrgicos","uso":"Santo","momentos":["Santo"],"tiempos":["Todos los tiempos"]},{"codigo":"C137","titulo":"Santo (Santa María Niña, adaptación)","pagina":111,"paginaPdf":121,"tiempo":"Todos los tiempos litúrgicos","uso":"Santo","momentos":["Santo"],"tiempos":["Todos los tiempos"]},{"codigo":"C074","titulo":"Santo Alfonso Luna","pagina":112,"paginaPdf":122,"tiempo":"Todos los tiempos litúrgicos","uso":"Santo","momentos":["Santo"],"tiempos":["Todos los tiempos"]},{"codigo":"C071","titulo":"Santo Cesario Gabarain (Génesis)","pagina":113,"paginaPdf":123,"tiempo":"Todos los tiempos litúrgicos","uso":"Santo","momentos":["Santo"],"tiempos":["Todos los tiempos"]},{"codigo":"C078","titulo":"Santo Cristobal fones","pagina":114,"paginaPdf":124,"tiempo":"Todos los tiempos litúrgicos","uso":"Santo","momentos":["Santo"],"tiempos":["Todos los tiempos"]},{"codigo":"C076","titulo":"Santo FJA","pagina":115,"paginaPdf":125,"tiempo":"Todos los tiempos litúrgicos","uso":"Santo","momentos":["Santo"],"tiempos":["Todos los tiempos"]},{"codigo":"C077","titulo":"Santo Grosso","pagina":116,"paginaPdf":126,"tiempo":"Todos los tiempos litúrgicos","uso":"Santo","momentos":["Santo"],"tiempos":["Todos los tiempos"]},{"codigo":"C072","titulo":"Santo Jesús Peralta","pagina":117,"paginaPdf":127,"tiempo":"Todos los tiempos litúrgicos","uso":"Santo","momentos":["Santo"],"tiempos":["Todos los tiempos"]},{"codigo":"C073","titulo":"Santo popular 2","pagina":118,"paginaPdf":128,"tiempo":"Todos los tiempos litúrgicos","uso":"Santo","momentos":["Santo"],"tiempos":["Todos los tiempos"]},{"codigo":"C075","titulo":"Santo popular círculo Do","pagina":119,"paginaPdf":129,"tiempo":"Todos los tiempos litúrgicos","uso":"Santo","momentos":["Santo"],"tiempos":["Todos los tiempos"]},{"codigo":"C128","titulo":"Se mi farol (MSP)","pagina":120,"paginaPdf":130,"tiempo":"Sin tiempo litúrgico específico","uso":"Adoración y oración","momentos":["Adoración"],"tiempos":["Sin tiempo específico"]},{"codigo":"C028","titulo":"Señor ten Piedad (Coro Ebenezer)","pagina":121,"paginaPdf":131,"tiempo":"Todos los tiempos litúrgicos","uso":"Señor, ten piedad (Kyrie)","momentos":["Señor ten piedad"],"tiempos":["Todos los tiempos"]},{"codigo":"C141","titulo":"Señor ten piedad (Fernando Leiva)","pagina":122,"paginaPdf":132,"tiempo":"Todos los tiempos litúrgicos","uso":"Señor ten piedad","momentos":["Señor ten piedad"],"tiempos":["Todos los tiempos"]},{"codigo":"C031","titulo":"Señor ten piedad (Francisco Leyva)","pagina":123,"paginaPdf":133,"tiempo":"Todos los tiempos litúrgicos","uso":"Señor, ten piedad (Kyrie)","momentos":["Señor ten piedad"],"tiempos":["Todos los tiempos"]},{"codigo":"C142","titulo":"Señor ten piedad (Mary Frances)","pagina":124,"paginaPdf":134,"tiempo":"Todos los tiempos litúrgicos","uso":"Señor ten piedad","momentos":["Señor ten piedad"],"tiempos":["Todos los tiempos"]},{"codigo":"C136","titulo":"Señor ten piedad (Santa María Niña, adaptación)","pagina":125,"paginaPdf":135,"tiempo":"Todos los tiempos litúrgicos","uso":"Señor ten piedad","momentos":["Señor ten piedad"],"tiempos":["Todos los tiempos"]},{"codigo":"C029","titulo":"Señor ten piedad (Tan tan tan)","pagina":126,"paginaPdf":136,"tiempo":"Todos los tiempos litúrgicos","uso":"Señor, ten piedad (Kyrie)","momentos":["Señor ten piedad"],"tiempos":["Todos los tiempos"]},{"codigo":"C034","titulo":"Señor ten piedad 1 Re","pagina":127,"paginaPdf":137,"tiempo":"Todos los tiempos litúrgicos","uso":"Señor, ten piedad (Kyrie)","momentos":["Señor ten piedad"],"tiempos":["Todos los tiempos"]},{"codigo":"C032","titulo":"Señor Ten piedad Cristobal Fones","pagina":128,"paginaPdf":138,"tiempo":"Todos los tiempos litúrgicos","uso":"Señor, ten piedad (Kyrie)","momentos":["Señor ten piedad"],"tiempos":["Todos los tiempos"]},{"codigo":"C030","titulo":"Señor ten piedad popular","pagina":129,"paginaPdf":139,"tiempo":"Todos los tiempos litúrgicos","uso":"Señor, ten piedad (Kyrie)","momentos":["Señor ten piedad"],"tiempos":["Todos los tiempos"]},{"codigo":"C027","titulo":"SEÑOR TEN PIEDAD REM","pagina":130,"paginaPdf":140,"tiempo":"Todos los tiempos litúrgicos","uso":"Señor, ten piedad (Kyrie)","momentos":["Señor ten piedad"],"tiempos":["Todos los tiempos"]},{"codigo":"C026","titulo":"Señor tres voces (amigos de jesús)","pagina":131,"paginaPdf":141,"tiempo":"Todos los tiempos litúrgicos","uso":"Señor, ten piedad (Kyrie)","momentos":["Señor ten piedad"],"tiempos":["Todos los tiempos"]},{"codigo":"C035","titulo":"Señor tres voces (Popeye)","pagina":132,"paginaPdf":142,"tiempo":"Todos los tiempos litúrgicos","uso":"Señor, ten piedad (Kyrie)","momentos":["Señor ten piedad"],"tiempos":["Todos los tiempos"]},{"codigo":"C097","titulo":"SEÑOR, TÚ ERES MI AMOR","pagina":133,"paginaPdf":143,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C125","titulo":"Serenata Virgen de Talpa (presentación)","pagina":134,"paginaPdf":144,"tiempo":"Fiestas marianas / devoción","uso":"Mariano","momentos":["Mariano"],"tiempos":["Fiestas marianas"]},{"codigo":"C108","titulo":"Sois la semilla (Canto específico)","pagina":135,"paginaPdf":145,"tiempo":"Tiempo Ordinario","uso":"Salida","momentos":["Salida"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C020","titulo":"Somos un pueblo que camina (Adviento)","pagina":136,"paginaPdf":146,"tiempo":"Adviento / Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Adviento","Tiempo Ordinario"]},{"codigo":"C091","titulo":"Su rostro en el pan","pagina":137,"paginaPdf":147,"tiempo":"Tiempo Ordinario","uso":"Comunión · También: Adoración","momentos":["Comunión","Adoración"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C121","titulo":"Te den gracias todos los pueblos","pagina":138,"paginaPdf":148,"tiempo":"Tiempo Ordinario","uso":"Salida","momentos":["Salida"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C122","titulo":"Te doy gracias Jesús","pagina":139,"paginaPdf":149,"tiempo":"Tiempo Ordinario","uso":"Salida","momentos":["Salida"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C069","titulo":"TE OFRECEMOS PADRE ETERNO Ofertorio Cuaresma","pagina":140,"paginaPdf":150,"tiempo":"Cuaresma","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Cuaresma"]},{"codigo":"C063","titulo":"Te presentamos Padre","pagina":141,"paginaPdf":151,"tiempo":"Tiempo Ordinario","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C079","titulo":"Te presentamos señor (Ofertorio: Ordinario, Navidad y Pascual)","pagina":142,"paginaPdf":152,"tiempo":"Tiempo Ordinario / Navidad / Pascua","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Navidad","Pascua","Tiempo Ordinario"]},{"codigo":"C086","titulo":"Te recibo hoy","pagina":143,"paginaPdf":153,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C089","titulo":"Temblando de amor","pagina":144,"paginaPdf":154,"tiempo":"Tiempo Ordinario","uso":"Comunión","momentos":["Comunión"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C033","titulo":"Ten piedad 10 Miguel Manzano","pagina":145,"paginaPdf":155,"tiempo":"Todos los tiempos litúrgicos","uso":"Señor, ten piedad (Kyrie)","momentos":["Señor ten piedad"],"tiempos":["Todos los tiempos"]},{"codigo":"C005","titulo":"Toda la tierra (Adviento)","pagina":146,"paginaPdf":156,"tiempo":"Adviento","uso":"Entrada","momentos":["Entrada"],"tiempos":["Adviento"]},{"codigo":"C053","titulo":"Tortugas Ninja","pagina":9,"paginaPdf":19,"tiempo":"Todo el año, excepto Cuaresma","uso":"Aclamación antes del Evangelio","momentos":["Aleluya / Aclamación"],"tiempos":["Todo el año"]},{"codigo":"C044","titulo":"Tú eres, Señor, mi refugio","pagina":25,"paginaPdf":35,"tiempo":"Según la celebración","uso":"Salmo responsorial","momentos":["Salmo responsorial"],"tiempos":["Según la celebración"]},{"codigo":"C115","titulo":"Tus huellas (XV años)","pagina":147,"paginaPdf":157,"tiempo":"Celebración de XV años","uso":"Acción de gracias / poscomunión","momentos":["Acción de gracias"],"tiempos":["Celebraciones especiales"]},{"codigo":"C135","titulo":"Un pueblo que camina por el mundo (Adviento)","pagina":148,"paginaPdf":158,"tiempo":"Adviento","uso":"Entrada","momentos":["Entrada"],"tiempos":["Adviento"]},{"codigo":"C151","titulo":"Un solo Señor, una sola fe","pagina":149,"paginaPdf":159,"tiempo":"Según la celebración","uso":"Aspersión de agua","momentos":["Aspersión de agua"],"tiempos":["Según la celebración"]},{"codigo":"C012","titulo":"Ven a la fiesta","pagina":150,"paginaPdf":160,"tiempo":"Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C061","titulo":"Ven al altar (Adviento)","pagina":151,"paginaPdf":161,"tiempo":"Adviento","uso":"Ofertorio (presentación de dones)","momentos":["Ofertorio"],"tiempos":["Adviento"]},{"codigo":"C100","titulo":"Ven Jesús ven Emmanuel (Adviento)","pagina":152,"paginaPdf":162,"tiempo":"Adviento","uso":"Comunión","momentos":["Comunión"],"tiempos":["Adviento"]},{"codigo":"C008","titulo":"Ven señor no tardes más (Adviento)","pagina":153,"paginaPdf":163,"tiempo":"Adviento","uso":"Entrada","momentos":["Entrada"],"tiempos":["Adviento"]},{"codigo":"C019","titulo":"Vienen con alegría","pagina":154,"paginaPdf":164,"tiempo":"Tiempo Ordinario","uso":"Entrada","momentos":["Entrada"],"tiempos":["Tiempo Ordinario"]},{"codigo":"C131","titulo":"Vuelve a casa","pagina":155,"paginaPdf":165,"tiempo":"Cuaresma (devocional) / otros momentos","uso":"Alabanza / canto devocional","momentos":["Alabanza"],"tiempos":["Cuaresma"]},{"codigo":"C149","titulo":"Yo soy el agua viva","pagina":156,"paginaPdf":166,"tiempo":"Según la celebración","uso":"Aspersión de agua","momentos":["Aspersión de agua"],"tiempos":["Según la celebración"]}];

const APPCORUS_CANTORAL_MOMENTOS = [
    "Entrada",
    "Señor ten piedad",
    "Gloria",
    "Salmo responsorial",
    "Aleluya / Aclamación",
    "Aspersión de agua",
    "Ofertorio",
    "Santo",
    "Padre nuestro",
    "Cordero de Dios",
    "Comunión",
    "Acción de gracias",
    "Salida",
    "Canto adicional",
    "Adoración",
    "Alabanza",
    "Mariano",
    "Espíritu Santo",
    "Cristo Rey",
    "Devocional",
    "Celebración especial",
    "Villancicos",
    "Otro / No aplica"
];

const APPCORUS_CANTORAL_TIEMPOS = APPCORUS_ORDEN_TIEMPOS_3945.filter(v=>!["No aplica","Gaudete / Laetare"].includes(v));

let appCorusCantoralModoTodos = false;

function appCorusCantoralNormalizar(texto) {
    return String(texto || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function appCorusCantoralInicializar() {
    for(const [id,tipo,base,placeholder] of [
        ["cantoralMomento","momento",APPCORUS_CANTORAL_MOMENTOS,"Todos los momentos"],
        ["cantoralTiempo","tiempo",APPCORUS_CANTORAL_TIEMPOS,"Cualquier tiempo"]
    ]){
        const control=document.getElementById(id);
        if(!control)continue;
        const clave=tipo==="tiempo"?appCorusTiempoClave:appCorusMomentoClave;
        const actual=control.value;
        const valores=appCorusCatalogoCantos3950(APPCORUS_CANTORAL,tipo,base);
        const firma=JSON.stringify(valores);
        if(control.dataset.catalogo3950!==firma){
            control.innerHTML=`<option value="">${placeholder}</option>`+valores.map(v=>`<option value="${escaparHtml(v)}">${escaparHtml(v)}</option>`).join("");
            control.dataset.catalogo3950=firma;
            control.dataset.inicializado="1";
            control.value=valores.find(v=>clave(v)===clave(actual))||"";
        }
    }
    appCorusCantoralAplicarFiltros();
}

function appCorusCantoralCambioFiltro(tipo) {
    const momento = document.getElementById("cantoralMomento");
    const tiempo = document.getElementById("cantoralTiempo");

    appCorusCantoralModoTodos = false;

    if (tipo === "momento" && momento?.value && tiempo) tiempo.value = "";
    if (tipo === "tiempo" && tiempo?.value && momento) momento.value = "";

    appCorusCantoralAplicarFiltros();
}

function appCorusCantoralMostrarTodos() {
    const momento = document.getElementById("cantoralMomento");
    const tiempo = document.getElementById("cantoralTiempo");
    const buscar = document.getElementById("cantoralBuscar");

    if (momento) momento.value = "";
    if (tiempo) tiempo.value = "";
    if (buscar) buscar.value = "";

    appCorusCantoralModoTodos = true;
    appCorusCantoralAplicarFiltros();
}

function appCorusCantoralLimpiar() {
    const momento = document.getElementById("cantoralMomento");
    const tiempo = document.getElementById("cantoralTiempo");
    const buscar = document.getElementById("cantoralBuscar");

    if (momento) momento.value = "";
    if (tiempo) tiempo.value = "";
    if (buscar) buscar.value = "";

    appCorusCantoralModoTodos = false;
    appCorusCantoralAplicarFiltros();
}

function appCorusCantoralAplicarFiltros() {
    const contenedor = document.getElementById("cantoralIndice");
    const resumen = document.getElementById("cantoralResumen");
    const btnLimpiar = document.getElementById("cantoralBtnLimpiar");

    if (!contenedor || !resumen) return;

    const busqueda = appCorusCantoralNormalizar(
        document.getElementById("cantoralBuscar")?.value
    );
    const momento = document.getElementById("cantoralMomento")?.value || "";
    const tiempo = document.getElementById("cantoralTiempo")?.value || "";

    const hayFiltro = Boolean(
        busqueda ||
        momento ||
        tiempo ||
        appCorusCantoralModoTodos
    );

    if (btnLimpiar) btnLimpiar.hidden = !hayFiltro;

    if (!hayFiltro) {
        contenedor.innerHTML = "";
        resumen.textContent =
            "Elige una opción para encontrar rápidamente el canto que necesitas.";
        return;
    }

    const lista = APPCORUS_CANTORAL.filter(canto => {
        if (busqueda) {
            const texto = appCorusCantoralNormalizar(
                `${canto.codigo} ${canto.titulo} ${canto.uso} ${canto.tiempo}`
            );

            if (!texto.includes(busqueda)) return false;
        }

        if (
            momento &&
            !canto.momentos.includes(momento)
        ) {
            return false;
        }

        if (
            tiempo &&
            !canto.tiempos.includes(tiempo)
        ) {
            return false;
        }

        return true;
    });

    let contexto = "Índice A–Z";

    if (momento) {
        contexto = momento;
    }
    else if (tiempo) {
        contexto = tiempo;
    }
    else if (busqueda) {
        contexto =
            `Resultados para “${document.getElementById("cantoralBuscar")?.value || ""}”`;
    }

    resumen.innerHTML = `
        <strong>${escaparHtml(contexto)}</strong>
        <span>
            ${lista.length}
            canto${lista.length === 1 ? "" : "s"}
        </span>
    `;

    if (!lista.length) {
        contenedor.innerHTML = `
            <div class="cantoral-vacio">
                <div>🎵</div>
                <strong>No encontré cantos con esa selección.</strong>
                <span>
                    Prueba otro momento, tiempo litúrgico o nombre.
                </span>
            </div>
        `;

        return;
    }

    appCorusCantoralRenderLista(
        lista,
        Boolean(
            appCorusCantoralModoTodos &&
            !busqueda
        )
    );
}

function appCorusCantoralInicial(titulo) {
    const limpio =
        appCorusCantoralNormalizar(titulo)
            .replace(/^[^a-z0-9]+/i, "");

    return (
        limpio.charAt(0) ||
        "#"
    ).toUpperCase();
}

function appCorusCantoralRenderLista(
    lista,
    agruparAZ = false
) {
    const contenedor =
        document.getElementById(
            "cantoralIndice"
        );

    if (!contenedor) return;

    let html = "";
    let letraActual = "";

    lista.forEach(canto => {

        if (agruparAZ) {
            const letra =
                appCorusCantoralInicial(
                    canto.titulo
                );

            if (letra !== letraActual) {
                letraActual = letra;

                html += `
                    <div class="cantoral-letra">
                        ${escaparHtml(letra)}
                    </div>
                `;
            }
        }

        html += `
            <button
                type="button"
                class="cantoral-canto"
                onclick="appCorusCantoralAbrir('${escaparHtml(canto.codigo)}')">

                <span class="cantoral-codigo">
                    ${escaparHtml(canto.codigo)}
                </span>

                <span class="cantoral-canto-info">
                    <strong>
                        ${escaparHtml(canto.titulo)}
                    </strong>

                    <small>
                        ${escaparHtml(canto.uso)}
                    </small>
                </span>

                <span class="cantoral-ver">
                    Ver canto ›
                </span>

            </button>
        `;
    });

    contenedor.innerHTML = html;
}

function appCorusCantoralAbrir(codigo) {
    const canto =
        APPCORUS_CANTORAL.find(
            item =>
                item.codigo ===
                codigo
        );

    if (!canto) return;

    const panel =
        document.getElementById(
            "cantoralPanelIndice"
        );

    const visor =
        document.getElementById(
            "cantoralVisor"
        );

    if (
        !panel ||
        !visor
    ) {
        return;
    }

    const url =
        `${APPCORUS_CANTORAL_PDF}` +
        `#page=${canto.paginaPdf}` +
        `&view=FitH`;

    visor.innerHTML = `
        <div class="cantoral-visor-cabecera">

            <button
                type="button"
                class="cantoral-volver"
                onclick="appCorusCantoralCerrar()">
                ← Volver al índice
            </button>

            <div>
                <span>
                    ${escaparHtml(canto.codigo)}
                    · pág. ${canto.pagina}
                </span>

                <h3>
                    ${escaparHtml(canto.titulo)}
                </h3>

                <p>
                    ${escaparHtml(canto.uso)}
                    ·
                    ${escaparHtml(canto.tiempo)}
                </p>
            </div>

            <a
                class="cantoral-pantalla-completa"
                href="${url}"
                target="_blank"
                rel="noopener noreferrer">
                Abrir completo ↗
            </a>

        </div>

        <div class="cantoral-pdf-contenedor">

            <iframe
                class="cantoral-pdf"
                src="${url}"
                title="${escaparHtml(canto.titulo)}"
                loading="lazy">
            </iframe>

            <div class="cantoral-pdf-ayuda">
                Si tu teléfono no muestra el canto aquí,
                usa <strong>Abrir completo</strong>.
            </div>

        </div>
    `;

    panel.hidden = true;
    visor.hidden = false;

    visor.scrollIntoView({
        behavior:
            "smooth",
        block:
            "start"
    });
}

function appCorusCantoralCerrar() {
    const panel =
        document.getElementById(
            "cantoralPanelIndice"
        );

    const visor =
        document.getElementById(
            "cantoralVisor"
        );

    if (visor) {
        visor.hidden = true;
        visor.innerHTML = "";
    }

    if (panel) {
        panel.hidden = false;

        panel.scrollIntoView({
            behavior:
                "smooth",
            block:
                "start"
        });
    }
}


// ======================================================
// ESCALAS - DIAGRAMA REAL SOBRE EL MASTIL
// ======================================================

const APPCORUS_ESCALA_AFINACIONES = {

    guitarra: {
        nombre:
            "Guitarra",

        afinacion:
            "Mi · La · Re · Sol · Si · Mi",

        cuerdas: [
            { nombre:"Mi", semitono:4 },
            { nombre:"La", semitono:9 },
            { nombre:"Re", semitono:2 },
            { nombre:"Sol", semitono:7 },
            { nombre:"Si", semitono:11 },
            { nombre:"Mi", semitono:4 }
        ]
    },

    mandolina: {
        nombre:
            "Mandolina",

        afinacion:
            "Sol · Re · La · Mi",

        cuerdas: [
            { nombre:"Sol", semitono:7 },
            { nombre:"Re", semitono:2 },
            { nombre:"La", semitono:9 },
            { nombre:"Mi", semitono:4 }
        ]
    }

};

function appCorusBibliotecaDiagramaEscala(
    instrumento,
    tonica,
    calidad
) {
    const datos =
        APPCORUS_ESCALA_AFINACIONES[
            instrumento
        ];

    if (!datos) {
        return "";
    }

    const tonicaIndice =
        APPCORUS_NOTAS_CROMATICAS
            .indexOf(
                tonica
            );

    if (
        tonicaIndice <
        0
    ) {
        return "";
    }

    const intervalos =
        APPCORUS_ESCALA_INTERVALOS[
            calidad
        ] ||
        APPCORUS_ESCALA_INTERVALOS
            .mayor;

    const escala =
        new Set(
            intervalos.map(
                intervalo =>
                    (
                        tonicaIndice +
                        intervalo
                    ) %
                    12
            )
        );

    const trastes =
        12;

    const ancho =
        930;

    const margenIzq =
        68;

    const margenDer =
        22;

    const margenTop =
        42;

    const pasoTraste =
        (
            ancho -
            margenIzq -
            margenDer
        ) /
        trastes;

    const pasoCuerda =
        54;

    const alto =
        margenTop +
        (
            (
                datos.cuerdas.length -
                1
            ) *
            pasoCuerda
        ) +
        54;

    const xNut =
        margenIzq;

    let svg = `
        <svg
            class="biblioteca-escala-svg"
            viewBox="0 0 ${ancho} ${alto}"
            role="img"
            aria-label="Escala de ${escaparHtml(tonica)} ${calidad} en ${escaparHtml(datos.nombre)}">
    `;

    svg += `
        <text
            x="28"
            y="26"
            class="biblioteca-escala-traste-num">
            0
        </text>
    `;

    for (
        let fret = 1;
        fret <= trastes;
        fret++
    ) {
        const x =
            xNut +
            (
                (
                    fret -
                    0.5
                ) *
                pasoTraste
            );

        svg += `
            <text
                x="${x}"
                y="26"
                text-anchor="middle"
                class="biblioteca-escala-traste-num">
                ${fret}
            </text>
        `;
    }

    svg += `
        <line
            x1="${xNut}"
            y1="${margenTop - 16}"
            x2="${xNut}"
            y2="${alto - 30}"
            class="biblioteca-escala-nut"/>
    `;

    for (
        let fret = 1;
        fret <= trastes;
        fret++
    ) {
        const x =
            xNut +
            (
                fret *
                pasoTraste
            );

        svg += `
            <line
                x1="${x}"
                y1="${margenTop - 16}"
                x2="${x}"
                y2="${alto - 30}"
                class="biblioteca-escala-fret"/>
        `;
    }

    datos.cuerdas.forEach(
        (
            cuerda,
            indiceCuerda
        ) => {

            const y =
                margenTop +
                (
                    indiceCuerda *
                    pasoCuerda
                );

            svg += `
                <text
                    x="8"
                    y="${y + 5}"
                    class="biblioteca-escala-cuerda-label">
                    ${cuerda.nombre}
                </text>
            `;

            svg += `
                <line
                    x1="45"
                    y1="${y}"
                    x2="${ancho - margenDer}"
                    y2="${y}"
                    class="biblioteca-escala-string"/>
            `;

            for (
                let fret = 0;
                fret <= trastes;
                fret++
            ) {
                const semitono =
                    (
                        cuerda.semitono +
                        fret
                    ) %
                    12;

                if (
                    !escala.has(
                        semitono
                    )
                ) {
                    continue;
                }

                const x =
                    fret === 0

                        ? xNut - 24

                        : xNut +
                          (
                            (
                                fret -
                                0.5
                            ) *
                            pasoTraste
                          );

                const esTonica =
                    semitono ===
                    tonicaIndice;

                const nota =
                    APPCORUS_NOTAS_CROMATICAS[
                        semitono
                    ];

                svg += `
                    <circle
                        cx="${x}"
                        cy="${y}"
                        r="15"
                        class="biblioteca-escala-nota ${esTonica ? "tonica" : ""}"/>

                    <text
                        x="${x}"
                        y="${y + 4}"
                        text-anchor="middle"
                        class="biblioteca-escala-nota-texto">
                        ${escaparHtml(nota)}
                    </text>
                `;
            }
        }
    );

    svg += `
        </svg>
    `;

    return `
        <div class="biblioteca-escala-leyenda">

            <span>
                <i class="tonica"></i>
                Tónica
            </span>

            <span>
                <i></i>
                Nota de la escala
            </span>

        </div>

        <div class="biblioteca-escala-scroll">
            ${svg}
        </div>

        <p class="biblioteca-escala-desliza">
            En pantalla pequeña puedes deslizar
            el diagrama hacia los lados.
        </p>
    `;
}

appCorusBibliotecaRenderResultado =
    function() {

        const instrumento =
            document.getElementById(
                "bibliotecaInstrumento"
            )?.value ||
            "guitarra";

        const modo =
            document.getElementById(
                "bibliotecaModo"
            )?.value ||
            "acorde";

        const nota =
            document.getElementById(
                "bibliotecaNota"
            )?.value ||
            "Do";

        const calidad =
            document.getElementById(
                "bibliotecaCalidad"
            )?.value ||
            "mayor";

        const resultado =
            document.getElementById(
                "bibliotecaResultado"
            );

        if (!resultado) {
            return;
        }

        const datosInstrumento =
            APPCORUS_BIBLIOTECA_ACORDES[
                instrumento
            ];

        if (
            modo ===
            "escala"
        ) {

            const notas =
                appCorusBibliotecaNotasEscala(
                    nota,
                    calidad
                );

            const afinacion =
                APPCORUS_ESCALA_AFINACIONES[
                    instrumento
                ]?.afinacion ||
                datosInstrumento?.afinacion ||
                "";

            resultado.innerHTML = `
                <div class="biblioteca-resultado-cabecera">

                    <div>
                        <span>
                            Escala
                        </span>

                        <h3>
                            ${escaparHtml(nota)}
                            ${calidad === "menor" ? "menor" : "mayor"}
                        </h3>
                    </div>

                    <small>
                        ${instrumento === "mandolina" ? "Mandolina" : "Guitarra"}
                        · afinación
                        ${escaparHtml(afinacion)}
                    </small>

                </div>

                <div class="biblioteca-notas-escala">

                    ${notas.map(
                        (
                            n,
                            i
                        ) =>
                            `
                                <span
                                    class="${i === 0 ? "tonica" : ""}">
                                    ${escaparHtml(n)}
                                </span>
                            `
                    ).join("")}

                </div>

                ${
                    appCorusBibliotecaDiagramaEscala(
                        instrumento,
                        nota,
                        calidad
                    )
                }
            `;

            return;
        }

        resultado.innerHTML = `
            <div class="biblioteca-resultado-cabecera">

                <div>
                    <span>
                        Acorde
                    </span>

                    <h3>
                        ${
                            escaparHtml(
                                appCorusBibliotecaNombreAcorde(
                                    nota,
                                    calidad
                                )
                            )
                        }
                    </h3>
                </div>

                <small>
                    ${instrumento === "mandolina" ? "Mandolina" : "Guitarra"}
                    · afinación
                    ${datosInstrumento.afinacion}
                </small>

            </div>

            ${
                appCorusBibliotecaDiagramaAcorde(
                    instrumento,
                    nota,
                    calidad
                )
            }
        `;
    };


// Sustituye la lista de carpetas por el índice práctico.
// Los datos existentes de Drive siguen intactos en backend.
renderizarCantos =
    function(data) {

        const nav =
            document.querySelector(
                '.bottom-nav .nav-item[data-seccion="cantos"] span'
            );

        if (nav) {
            nav.textContent =
                "Biblioteca";
        }

        const navBiblioteca =
            document.querySelector(
                '.bottom-nav .nav-item[data-seccion="cantos"]'
            );

        if (navBiblioteca) {
            navBiblioteca.setAttribute(
                "aria-label",
                "Biblioteca"
            );
        }

        appCorusCantoralInicializar();
    };

console.log(
    "✅ AppCorus V3.7.9 - Cantoral práctico y escalas visuales activos"
);



// ======================================================
// APPCORUS V3.7.9.1 - CANTORAL MOVIL + FILTROS COMBINADOS
// ======================================================

let appCorusCantoralPdfDocumento = null;
let appCorusCantoralRenderToken = 0;
let appCorusCantoralCodigoActual = "";
let appCorusCantoralResizeTimer = null;

// Los dos selectores permanecen activos.
// Momento + Tiempo + texto de búsqueda se combinan con lógica Y.
appCorusCantoralCambioFiltro = function() {
    appCorusCantoralModoTodos = false;
    appCorusCantoralAplicarFiltros();
};

appCorusCantoralAplicarFiltros = function() {
    const contenedor = document.getElementById("cantoralIndice");
    const resumen = document.getElementById("cantoralResumen");
    const btnLimpiar = document.getElementById("cantoralBtnLimpiar");

    if (!contenedor || !resumen) return;

    const campoBuscar = document.getElementById("cantoralBuscar");
    const busquedaVisible = String(campoBuscar?.value || "").trim();
    const busqueda = appCorusCantoralNormalizar(busquedaVisible);
    const momento = document.getElementById("cantoralMomento")?.value || "";
    const tiempo = document.getElementById("cantoralTiempo")?.value || "";

    const hayFiltro = Boolean(
        busqueda ||
        momento ||
        tiempo ||
        appCorusCantoralModoTodos
    );

    if (btnLimpiar) btnLimpiar.hidden = !hayFiltro;

    if (!hayFiltro) {
        contenedor.innerHTML = "";
        resumen.textContent =
            "Elige un momento, un tiempo litúrgico o escribe el nombre del canto.";
        return;
    }

    const grupos=appCorusBuscarCantos3945(APPCORUS_CANTORAL,{tiempo,momento,consulta:busquedaVisible,alternativas:true});
    const lista=[...grupos.exactos,...grupos.otros,...grupos.fuera];
    const encabezados=new Map();
    if(grupos.generales.length||grupos.otros.length||grupos.fuera.length){
        for(const [items,etiqueta] of [[grupos.prioritarios,"Coincidencias con tus filtros"],[grupos.generales,"Uso general · revisar celebración"],[grupos.otros,"Mismo momento · otros tiempos"],[grupos.fuera,"Otros resultados de tu búsqueda"]]){
            if(items.length)encabezados.set(items[0],etiqueta);
        }
    }

    const partesContexto = [];

    if (tiempo) partesContexto.push(tiempo);
    if (momento) partesContexto.push(momento);
    if (busquedaVisible) partesContexto.push(`“${busquedaVisible}”`);

    const contexto =
        partesContexto.length
            ? partesContexto.join(" · ")
            : "Índice A–Z";

    resumen.innerHTML = `
        <strong>${escaparHtml(contexto)}</strong>
        <span>
            ${lista.length}
            canto${lista.length === 1 ? "" : "s"}
        </span>
    `;

    if (!lista.length) {
        contenedor.innerHTML = `
            <div class="cantoral-vacio">
                <div>🎵</div>
                <strong>No encontré cantos con esos filtros.</strong>
                <span>
                    Cambia uno de los filtros o usa “Limpiar selección”.
                </span>
            </div>
        `;
        return;
    }

    appCorusCantoralRenderLista(
        lista,
        Boolean(
            appCorusCantoralModoTodos &&
            !busqueda &&
            !momento &&
            !tiempo
        ),
        encabezados
    );
};

function appCorusCantoralObtenerPaginas(canto) {
    const inicio = Number(canto?.paginaPdf || 1);

    const siguientes = Array.from(
        new Set(
            APPCORUS_CANTORAL
                .map(item => Number(item.paginaPdf || 0))
                .filter(pagina => pagina > inicio)
        )
    ).sort((a, b) => a - b);

    let fin = siguientes.length
        ? siguientes[0] - 1
        : inicio;

    // Protección: un canto normal no debería arrastrar muchas páginas
    // si en el futuro queda un hueco en el índice.
    fin = Math.max(inicio, Math.min(fin, inicio + 3));

    const paginas = [];
    for (let pagina = inicio; pagina <= fin; pagina += 1) {
        paginas.push(pagina);
    }

    return paginas;
}

async function appCorusCantoralObtenerPdf() {
    if (appCorusCantoralPdfDocumento) {
        return appCorusCantoralPdfDocumento;
    }

    if (!window.pdfjsLib) {
        await appCorusCargarScriptExterno(
            "appCorusPdfJs",
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
            8000
        );
    }

    if (!window.pdfjsLib) {
        throw new Error(
            "No se pudo cargar el visor de cantos. Revisa tu conexión e inténtalo nuevamente."
        );
    }

    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

    appCorusCantoralPdfDocumento = await window.pdfjsLib
        .getDocument(APPCORUS_CANTORAL_PDF)
        .promise;

    return appCorusCantoralPdfDocumento;
}

async function appCorusCantoralRenderizarPagina(pdf, numeroPagina, contenedor, token, indice) {
    if (token !== appCorusCantoralRenderToken) return;

    const pagina = await pdf.getPage(numeroPagina);
    if (token !== appCorusCantoralRenderToken) return;

    const viewportBase = pagina.getViewport({ scale: 1 });
    const anchoContenedor = Math.max(280, contenedor.clientWidth || 320);
    const anchoObjetivo = Math.min(anchoContenedor, 900);
    const escalaCss = anchoObjetivo / viewportBase.width;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const viewportRender = pagina.getViewport({ scale: escalaCss * dpr });

    const tarjeta = document.createElement("div");
    tarjeta.className = "cantoral-pagina";

    if (indice > 0) {
        const continuacion = document.createElement("div");
        continuacion.className = "cantoral-continuacion";
        continuacion.textContent = "Continuación";
        tarjeta.appendChild(continuacion);
    }

    const canvas = document.createElement("canvas");
    canvas.className = "cantoral-canvas";
    canvas.width = Math.floor(viewportRender.width);
    canvas.height = Math.floor(viewportRender.height);
    canvas.style.width = `${Math.floor(viewportBase.width * escalaCss)}px`;
    canvas.style.height = `${Math.floor(viewportBase.height * escalaCss)}px`;
    canvas.setAttribute("aria-label", `Página ${numeroPagina} del canto`);

    tarjeta.appendChild(canvas);
    contenedor.appendChild(tarjeta);

    const contexto = canvas.getContext("2d", { alpha: false });
    contexto.save();
    contexto.fillStyle = "#ffffff";
    contexto.fillRect(0, 0, canvas.width, canvas.height);
    contexto.restore();

    await pagina.render({
        canvasContext: contexto,
        viewport: viewportRender
    }).promise;
}

async function appCorusCantoralRenderizarCanto(canto) {
    const contenedor = document.getElementById("cantoralPaginas");
    const estado = document.getElementById("cantoralRenderEstado");

    if (!contenedor) return;

    const token = ++appCorusCantoralRenderToken;
    contenedor.innerHTML = "";

    if (estado) {
        estado.hidden = false;
        estado.textContent = "Cargando canto…";
    }

    try {
        const pdf = await appCorusCantoralObtenerPdf();
        if (token !== appCorusCantoralRenderToken) return;

        const paginas = appCorusCantoralObtenerPaginas(canto)
            .filter(numero => numero >= 1 && numero <= pdf.numPages);

        for (let i = 0; i < paginas.length; i += 1) {
            await appCorusCantoralRenderizarPagina(
                pdf,
                paginas[i],
                contenedor,
                token,
                i
            );
        }

        if (estado && token === appCorusCantoralRenderToken) {
            estado.hidden = true;
        }
    }
    catch(error) {
        console.error("Error mostrando canto del cantoral:", error);

        if (token !== appCorusCantoralRenderToken) return;

        if (estado) {
            estado.hidden = false;
            estado.innerHTML = `
                <strong>No pude mostrar el canto dentro de AppCorus.</strong>
                <span>Usa “Abrir PDF original” como alternativa.</span>
            `;
        }
    }
}

appCorusCantoralAbrir = function(codigo) {
    const canto = APPCORUS_CANTORAL.find(item => item.codigo === codigo);
    if (!canto) return;
    if (window.appCorusBibliotecaModo !== "cantos") appCorusBibliotecaMostrar("cantos");

    const panel = document.getElementById("cantoralPanelIndice");
    const visor = document.getElementById("cantoralVisor");
    if (!panel || !visor) return;

    appCorusCantoralCodigoActual = canto.codigo;

    const urlOriginal =
        `${APPCORUS_CANTORAL_PDF}#page=${canto.paginaPdf}&view=FitH`;

    visor.innerHTML = `
        <div class="cantoral-visor-cabecera cantoral-visor-cabecera-movil">
            <button
                type="button"
                class="cantoral-volver"
                onclick="appCorusCantoralCerrar()">
                ← Volver al Cantoral
            </button>

            <div class="cantoral-titulo-canto">
                <span>${escaparHtml(canto.codigo)} · pág. ${canto.pagina}</span>
                <h3>${escaparHtml(canto.titulo)}</h3>
                <p>${escaparHtml(canto.uso)} · ${escaparHtml(canto.tiempo)}</p>
            </div>

            <a
                class="cantoral-pdf-original"
                href="${urlOriginal}"
                target="_blank"
                rel="noopener noreferrer">
                PDF original ↗
            </a>
        </div>

        <div class="cantoral-lector">
            <div id="cantoralRenderEstado" class="cantoral-render-estado" role="status">
                Cargando canto…
            </div>
            <div id="cantoralPaginas" class="cantoral-paginas"></div>
            <div class="cantoral-zoom-ayuda">
                En el celular puedes ampliar con dos dedos si necesitas ver un acorde con más detalle.
            </div>
        </div>
    `;

    panel.hidden = true;
    visor.hidden = false;

    visor.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    requestAnimationFrame(() => {
        appCorusCantoralRenderizarCanto(canto);
    });
};

const appCorusCantoralCerrarV379 = appCorusCantoralCerrar;
appCorusCantoralCerrar = function() {
    ++appCorusCantoralRenderToken;
    appCorusCantoralCodigoActual = "";
    appCorusCantoralCerrarV379();
};

// Si el usuario gira el teléfono, vuelve a ajustar el canto al ancho disponible.
window.addEventListener("resize", () => {
    if (!appCorusCantoralCodigoActual) return;

    clearTimeout(appCorusCantoralResizeTimer);
    appCorusCantoralResizeTimer = setTimeout(() => {
        const canto = APPCORUS_CANTORAL.find(
            item => item.codigo === appCorusCantoralCodigoActual
        );

        if (canto && !document.getElementById("cantoralVisor")?.hidden) {
            appCorusCantoralRenderizarCanto(canto);
        }
    }, 220);
});

console.log(
    "✅ AppCorus V3.7.9.1 - visor móvil y filtros combinados activos"
);




// ======================================================
// APPCORUS V3.7.9.6 - CANTORAL ADMIN + YOUTUBE + COMPARTIR
// ======================================================

const APPCORUS_CANTORAL_VIDEOS_BASE = {
    "C102": "https://youtu.be/LSrha5PGNlo",
    "C049": "https://youtu.be/IYrzdPCkNk0",
    "C048": "https://youtu.be/jigIXJpweA",
    "C050": "https://youtu.be/UX1dj3UXgY",
    "C112": "https://youtu.be/e1UFw4CKEU",
    "C127": "https://youtu.be/_joArKSQFDM",
    "C003": "https://youtu.be/5VK4W4zJQxM",
    "C114": "https://youtu.be/aG9_x63rkEQ",
    "C094": "https://youtu.be/y6jcePMfWA",
    "C064": "https://youtu.be/3geo6ARwNu4",
    "C065": "https://youtu.be/I0FaMzyv4jg",
    "C104": "https://youtu.be/YXIsVuHhXxg",
    "C014": "https://youtu.be/70df2Ac7TSU",
    "C081": "https://youtu.be/W8_dYvxjv2k",
    "C153": "https://youtu.be/CTlcot6e_sE",
    "C134": "https://youtu.be/F1PmrdqWuk",
    "C148": "https://youtu.be/BblltF24Iw8",
    "C146": "https://youtu.be/SrztFpgd0cg",
    "C126": "https://youtu.be/rjXj7ZpiRPY",
    "C007": "https://youtu.be/ZKZTacb9zM",
    "C098": "https://youtu.be/8WJcInpwZrY",
    "C101": "https://youtu.be/emX3bLM6Ds",
    "C067": "https://youtu.be/LXOmkDMvuVo",
    "C058": "https://youtu.be/KcdY51tly5c",
    "C154": "https://youtu.be/kiBhx4VEUVw",
    "C133": "https://youtu.be/RKiz3t3LRkE",
    "C041": "https://youtu.be/fI6zWrJGA2w",
    "C036": "https://youtu.be/cKP0r4VabLs",
    "C037": "https://youtu.be/3d9JsmAxFgk",
    "C004": "https://youtu.be/I82G8PM000A",
    "C002": "https://youtu.be/cI1z2ndELHg",
    "C057": "https://youtu.be/fxqHsGKTbCY",
    "C087": "https://youtu.be/knxHurtO93U",
    "C113": "https://youtu.be/P_AyYFBXFNY",
    "C001": "https://youtu.be/_ELL2sQAw7E",
    "C088": "https://youtu.be/34xEO4t24og",
    "C011": "https://youtu.be/iUzcphKReC4",
    "C093": "https://youtu.be/qkx19hAXR40",
    "C147": "https://youtu.be/bDvABph9cVk",
    "C117": "https://youtu.be/MvmTbiF5lgo",
    "C144": "https://youtu.be/49Z0tqi50HU",
    "C116": "https://youtu.be/fcdEMSlru4U",
    "C013": "https://youtu.be/285jBq0Urc",
    "C071": "https://youtu.be/CstvT5B5GOM",
    "C078": "https://youtu.be/0XCcDEwaI_g",
    "C077": "https://youtu.be/SV8bdsZUJMM",
    "C072": "https://youtu.be/DnBIwj97Ymk",
    "C073": "https://youtu.be/5pBxMVdCBAI",
    "C141": "https://youtu.be/dfm_iFmMwmQ",
    "C031": "https://youtu.be/RWaxDFeY6og",
    "C027": "https://youtu.be/064bfTAfcvg",
    "C026": "https://youtu.be/oc6jKo2HMKA",
    "C097": "https://youtu.be/AW0B4bvTTwY",
    "C121": "https://youtu.be/9pZmwkurqJk",
    "C086": "https://youtu.be/eosY833i1Mc",
    "C115": "https://youtu.be/W7Fcbf9sbcg",
    "C135": "https://youtu.be/gp3V6uZ5Wk4",
    "C151": "https://youtu.be/QYhPtEWak9s",
    "C012": "https://youtu.be/u4eeTcDJQYc",
    "C061": "https://youtu.be/nMX5D_EbfJE",
    "C100": "https://youtu.be/emX3bLM6Ds",
    "C149": "https://youtu.be/z3KDrsVh6IY"
};

const APPCORUS_CANTORAL_MOMENTOS_ALTA = [
    "Entrada",
    "Señor ten piedad",
    "Gloria",
    "Salmo responsorial",
    "Aleluya / Aclamación",
    "Aspersión de agua",
    "Ofertorio",
    "Santo",
    "Padre nuestro",
    "Cordero de Dios",
    "Comunión",
    "Acción de gracias",
    "Salida",
    "Canto adicional",
    "Otro / No aplica"
];

const APPCORUS_CANTORAL_CLASIFICACIONES = [
    "Ninguna",
    "Alabanza",
    "Adoración",
    "Mariano",
    "Espíritu Santo",
    "Cristo Rey",
    "Devocional",
    "Celebración especial",
    "Villancicos"
];

let appCorusCantoralDinamicos = new Set();
let appCorusCantoralDeepLinkAtendido = "";

function appCorusCantoralEnriquecerBase() {
    APPCORUS_CANTORAL.forEach(canto => {
        if (!canto.origen) canto.origen = "pdf";
        if (!canto.urlVideo && APPCORUS_CANTORAL_VIDEOS_BASE[canto.codigo]) {
            canto.urlVideo = APPCORUS_CANTORAL_VIDEOS_BASE[canto.codigo];
        }
    });
}

function appCorusCantoralIntegrarDinamicos(data) {
    const lista = Array.isArray(data?.cantoral) ? data.cantoral : [];

    lista.forEach(item => {
        const codigo = String(item.codigo || "").trim().toUpperCase();
        if (!codigo) return;

        const existente = APPCORUS_CANTORAL.find(x => x.codigo === codigo);
        const clasificacion = String(item.clasificacion || "").trim();
        const momento = String(item.momento || "").trim();
        const tiempo = String(item.tiempo || "").trim();
        const momentos = [momento];
        if (clasificacion && clasificacion !== "Ninguna" && !momentos.includes(clasificacion)) {
            momentos.push(clasificacion);
        }

        const normalizado = {
            codigo,
            titulo: String(item.titulo || "").trim(),
            pagina: "App",
            paginaPdf: 0,
            tiempo,
            uso: clasificacion && clasificacion !== "Ninguna"
                ? `${momento} · ${clasificacion}`
                : momento,
            momentos: momentos.filter(Boolean),
            tiempos: tiempo ? [tiempo] : [],
            clasificacion,
            letra: String(item.letra || ""),
            urlVideo: String(item.urlVideo || ""),
            audio: item.audio && typeof item.audio.nombre === "string" ? item.audio : null,
            alcance: String(item.alcance || ""),
            idCoro: String(item.idCoro || ""),
            origen: "app"
        };

        if (existente) Object.assign(existente, normalizado);
        else APPCORUS_CANTORAL.push(normalizado);
        appCorusCantoralDinamicos.add(codigo);
    });

    APPCORUS_CANTORAL.sort((a,b) =>
        String(a.titulo || "").localeCompare(String(b.titulo || ""), "es", { sensitivity:"base" })
    );
}

function appCorusCantoralEsAdminActivo() {
    return Boolean(adminUsuario && adminCredential);
}

function appCorusCantoralBotonAdmin() {
    if (!appCorusCantoralEsAdminActivo()) return;
    const panel = document.getElementById("cantoralPanelIndice");
    if (!panel || document.getElementById("appCorusCantoralAgregar")) return;

    const boton = document.createElement("button");
    boton.id = "appCorusCantoralAgregar";
    boton.type = "button";
    boton.className = "cantoral-btn-agregar";
    boton.innerHTML = "＋ Agregar canto";
    boton.addEventListener("click", abrirAdminCantoral);
    panel.insertBefore(boton, panel.firstChild);
}

function appCorusCantoralUrlCompartir(canto) {
    // Enlace profundo limpio: NO arrastra el coro del remitente.
    // La persona receptora abrirá el canto con su propio acceso de AppCorus.
    const url = new URL(window.location.origin + window.location.pathname);
    url.search = "";
    url.hash = "";
    url.searchParams.set("canto", canto.codigo);
    return url.toString();
}

async function appCorusCantoralCompartir(codigo) {
    const canto = APPCORUS_CANTORAL.find(x => x.codigo === codigo);
    if (!canto) return;

    const url = appCorusCantoralUrlCompartir(canto);
    const datos = {
        title: `${canto.codigo} · ${canto.titulo}`,
        text: `Canto del Cantoral AppCorus: ${canto.titulo}`,
        url
    };

    try {
        if (navigator.share) {
            await navigator.share(datos);
            return;
        }
        await navigator.clipboard.writeText(url);
        alert("Enlace del canto copiado. Ya puedes compartirlo.");
    } catch(error) {
        if (error?.name !== "AbortError") {
            console.warn("No fue posible compartir el canto:", error);
        }
    }
}

function appCorusCantoralImprimir(codigo) {
    const canto = APPCORUS_CANTORAL.find(x => x.codigo === codigo);
    if (!canto) return;

    const ventana = window.open("", "_blank");
    if (!ventana) {
        alert("Permite ventanas emergentes para imprimir el canto.");
        return;
    }

    let contenido = "";

    if (canto.origen === "app") {
        contenido = `<pre class="letra">${escaparHtml(canto.letra || "")}</pre>`;
    } else {
        const canvases = Array.from(document.querySelectorAll("#cantoralPaginas canvas"));
        contenido = canvases.length
            ? canvases.map(canvas => `<img src="${canvas.toDataURL("image/png")}" alt="${escaparHtml(canto.titulo)}">`).join("")
            : `<p>Abre el canto antes de imprimir para preparar su hoja.</p>`;
    }

    ventana.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${escaparHtml(canto.codigo)} · ${escaparHtml(canto.titulo)}</title><style>body{font-family:Arial,sans-serif;margin:0;padding:18px;color:#111}header{margin-bottom:14px}h1{font-size:20px;margin:3px 0}p{margin:3px 0;color:#555}img{display:block;max-width:100%;width:100%;height:auto;page-break-after:always}img:last-child{page-break-after:auto}.letra{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre;font-size:var(--print-size,14px);line-height:1.55;tab-size:4;font-variant-ligatures:none}@media print{body{padding:0}header{margin:0 0 10mm}}</style></head><body><header><small>${escaparHtml(canto.codigo)}</small><h1>${escaparHtml(canto.titulo)}</h1><p>${escaparHtml(canto.uso || "")} · ${escaparHtml(canto.tiempo || "")}</p></header>${contenido}<script>window.onload=()=>setTimeout(()=>window.print(),250);<\/script></body></html>`);
    ventana.document.close();
}

function appCorusCantoralAbrirVideo(codigo) {
    const canto = APPCORUS_CANTORAL.find(x => x.codigo === codigo);
    if (!canto?.urlVideo) return;
    window.open(canto.urlVideo, "_blank", "noopener,noreferrer");
}

function appCorusCantoralActualizarUrl(codigo) {
    const url = new URL(window.location.href);
    if (codigo) url.searchParams.set("canto", codigo);
    else url.searchParams.delete("canto");
    window.history.replaceState({}, "", url.toString());
}

function appCorusCantoralAbrirDeepLink(intento = 0) {
    const codigo = String(
        new URL(window.location.href).searchParams.get("canto") || ""
    ).trim().toUpperCase();

    if (!codigo) return;

    // No damos por atendido el enlace hasta que el visor del canto
    // realmente esté abierto. Así funciona aunque la app todavía
    // esté terminando de cargar el coro o el cantoral dinámico.
    if (
        codigo === appCorusCantoralDeepLinkAtendido &&
        appCorusCantoralCodigoActual === codigo &&
        document.getElementById("cantoralVisor")?.hidden === false
    ) {
        return;
    }

    const canto = APPCORUS_CANTORAL.find(x => x.codigo === codigo);

    if (!canto) {
        if (intento < 24) {
            setTimeout(() => appCorusCantoralAbrirDeepLink(intento + 1), 250);
        }
        return;
    }

    mostrarSeccion("cantos");

    const abrir = () => {
        const panel = document.getElementById("cantoralPanelIndice");
        const visor = document.getElementById("cantoralVisor");

        if (!panel || !visor) {
            if (intento < 24) {
                setTimeout(() => appCorusCantoralAbrirDeepLink(intento + 1), 200);
            }
            return;
        }

        appCorusCantoralAbrir(codigo);

        if (appCorusCantoralCodigoActual === codigo) {
            appCorusCantoralDeepLinkAtendido = codigo;
        } else if (intento < 24) {
            setTimeout(() => appCorusCantoralAbrirDeepLink(intento + 1), 200);
        }
    };

    requestAnimationFrame(() => setTimeout(abrir, 40));
}

const appCorusRenderizarCantosV3795 = renderizarCantos;
renderizarCantos = function(data) {
    appCorusCantoralEnriquecerBase();
    appCorusCantoralIntegrarDinamicos(data);
    appCorusRenderizarCantosV3795(data);
    appCorusCantoralBotonAdmin();
    setTimeout(appCorusCantoralAbrirDeepLink, 120);
};

const appCorusCantoralAbrirV3795 = appCorusCantoralAbrir;
appCorusCantoralAbrir = function(codigo) {
    const canto = APPCORUS_CANTORAL.find(item => item.codigo === codigo);
    if (!canto) return;
    if (window.appCorusBibliotecaModo !== "cantos") appCorusBibliotecaMostrar("cantos");

    const panel = document.getElementById("cantoralPanelIndice");
    const visor = document.getElementById("cantoralVisor");
    if (!panel || !visor) return;

    appCorusCantoralCodigoActual = canto.codigo;
    appCorusCantoralActualizarUrl(canto.codigo);

    const acciones = `
        <div class="cantoral-acciones-canto">
            ${canto.urlVideo ? `<button type="button" class="cantoral-accion-video" onclick="appCorusCantoralAbrirVideo('${escaparHtml(canto.codigo)}')">▶ Ver video</button>` : ""}
            <button type="button" onclick="appCorusCantoralCompartir('${escaparHtml(canto.codigo)}')">🔗 Compartir</button>
            <button type="button" onclick="appCorusCantoralImprimir('${escaparHtml(canto.codigo)}')">🖨️ Imprimir</button>
        </div>
    `;

    if (canto.origen === "app") {
        visor.innerHTML = `
            <div class="cantoral-visor-cabecera cantoral-visor-cabecera-movil">
                <button type="button" class="cantoral-volver" onclick="appCorusCantoralCerrar()">← Volver al Cantoral</button>
                <div class="cantoral-titulo-canto">
                    <span>${escaparHtml(canto.codigo)} · Cantoral AppCorus</span>
                    <h3>${escaparHtml(canto.titulo)}</h3>
                    <p>${escaparHtml(canto.uso)} · ${escaparHtml(canto.tiempo)}</p>
                </div>
            </div>
            ${acciones}
            <article class="cantoral-hoja-app">
                <pre>${escaparHtml(canto.letra || "")}</pre>
            </article>
        `;
        panel.hidden = true;
        visor.hidden = false;
        visor.scrollIntoView({ behavior:"smooth", block:"start" });
        return;
    }

    const urlOriginal = `${APPCORUS_CANTORAL_PDF}#page=${canto.paginaPdf}&view=FitH`;
    visor.innerHTML = `
        <div class="cantoral-visor-cabecera cantoral-visor-cabecera-movil">
            <button type="button" class="cantoral-volver" onclick="appCorusCantoralCerrar()">← Volver al Cantoral</button>
            <div class="cantoral-titulo-canto">
                <span>${escaparHtml(canto.codigo)} · pág. ${canto.pagina}</span>
                <h3>${escaparHtml(canto.titulo)}</h3>
                <p>${escaparHtml(canto.uso)} · ${escaparHtml(canto.tiempo)}</p>
            </div>
            <a class="cantoral-pdf-original" href="${urlOriginal}" target="_blank" rel="noopener noreferrer">PDF original ↗</a>
        </div>
        ${acciones}
        <div class="cantoral-lector">
            <div id="cantoralRenderEstado" class="cantoral-render-estado" role="status">Cargando canto…</div>
            <div id="cantoralPaginas" class="cantoral-paginas"></div>
            <div class="cantoral-zoom-ayuda">En el celular puedes ampliar con dos dedos si necesitas ver un acorde con más detalle.</div>
        </div>
    `;
    panel.hidden = true;
    visor.hidden = false;
    visor.scrollIntoView({ behavior:"smooth", block:"start" });
    requestAnimationFrame(() => appCorusCantoralRenderizarCanto(canto));
};

const appCorusCantoralCerrarV3796 = appCorusCantoralCerrar;
appCorusCantoralCerrar = function() {
    appCorusCantoralActualizarUrl("");
    appCorusCantoralDeepLinkAtendido = "";
    appCorusCantoralCerrarV3796();
};

function appCorusCantoralOpciones(valores, seleccionado = "") {
    const tiempo = valores === APPCORUS_CANTORAL_TIEMPOS;
    const momento = valores === APPCORUS_CANTORAL_MOMENTOS_ALTA;
    const actual = tiempo ? appCorusTiempoEtiqueta(seleccionado) : momento ? appCorusMomentoEtiqueta(seleccionado) : seleccionado;
    const opciones = tiempo || momento ? appCorusCatalogoOrdenado(valores, tiempo?"tiempo":"momento",[actual]) : valores === APPCORUS_CANTORAL_CLASIFICACIONES ? ["Ninguna",...appCorusCatalogoOrdenado(valores.filter(v=>v!=="Ninguna"),"",actual&&actual!=="Ninguna"?[actual]:[])] : valores;
    return opciones.map(valor => `<option value="${escaparHtml(valor)}" ${valor === actual ? "selected" : ""}>${escaparHtml(valor)}</option>`).join("");
}

function appCorusCantoralYoutubeValido(url) {
    if (!url) return true;
    try {
        const u = new URL(url);
        return /(^|\.)youtube\.com$/i.test(u.hostname) || /(^|\.)youtu\.be$/i.test(u.hostname);
    } catch(error) {
        return false;
    }
}

async function abrirAdminCantoral() {
    if (!adminUsuario || !adminCredential) {
        abrirAccesoAdministracion();
        return;
    }

    mostrarSeccion("administracion");
    const seccion = document.getElementById("administracion");
    if (!seccion) return;

    const general = esAdministradorGeneral(adminUsuario);
    const destino = general ? "Cantoral General · visible para todos los coros" : `Cantoral de ${adminUsuario.nombreCoro || "tu coro"}`;

    seccion.innerHTML = `
        <div class="admin-eventos admin-cantoral">
            <div class="admin-eventos-cabecera">
                <div>
                    <button id="btnVolverAdminCantoral" class="admin-volver" type="button">← Administración</button>
                    <h2>🎵 Agregar canto</h2>
                    <p>${escaparHtml(destino)}. El código se asigna automáticamente.</p>
                </div>
            </div>

            <form id="formAdminCanto" class="admin-canto-form" novalidate>
                <div class="admin-canto-codigo">
                    <span>Código</span>
                    <strong>Automático</strong>
                    <small>AppCorus tomará el siguiente C### disponible.</small>
                </div>

                <label class="admin-canto-campo">
                    <span>Título <b>Obligatorio</b></span>
                    <input id="adminCantoTitulo" type="text" maxlength="160" autocomplete="off" placeholder="Ej. Pescador de hombres">
                    <small class="admin-canto-error" id="adminCantoTituloError"></small>
                </label>

                <div class="admin-canto-grid">
                    <label class="admin-canto-campo">
                        <span>Tiempo litúrgico <b>Obligatorio</b></span>
                        <select id="adminCantoTiempo">
                            <option value="">Selecciona</option>
                            ${appCorusCantoralOpciones(APPCORUS_CANTORAL_TIEMPOS)}
                        </select>
                        <small class="admin-canto-error" id="adminCantoTiempoError"></small>
                    </label>

                    <label class="admin-canto-campo">
                        <span>Momento de la misa <b>Obligatorio</b></span>
                        <select id="adminCantoMomento">
                            <option value="">Selecciona</option>
                            ${appCorusCantoralOpciones(APPCORUS_CANTORAL_MOMENTOS_ALTA)}
                        </select>
                        <small class="admin-canto-error" id="adminCantoMomentoError"></small>
                    </label>
                </div>

                <label class="admin-canto-campo">
                    <span>También es</span>
                    <select id="adminCantoClasificacion">
                        ${appCorusCantoralOpciones(APPCORUS_CANTORAL_CLASIFICACIONES, "Ninguna")}
                    </select>
                    <small>Úsalo para Alabanza, Adoración, Mariano, Espíritu Santo, etc.</small>
                </label>

                <label class="admin-canto-campo">
                    <span>Letra y acordes <b>Obligatorio</b></span>
                    <textarea id="adminCantoLetra" rows="16" placeholder="Pega aquí la letra y los acordes tal como deben verse..."></textarea>
                    <small class="admin-canto-error" id="adminCantoLetraError"></small>
                </label>

                <label class="admin-canto-campo">
                    <span>Video de YouTube <em>Opcional</em></span>
                    <input id="adminCantoVideo" type="url" inputmode="url" placeholder="https://youtu.be/...">
                    <small class="admin-canto-error" id="adminCantoVideoError"></small>
                </label>

                <div id="adminCantoMensaje" class="admin-canto-mensaje" hidden></div>

                <div class="admin-canto-acciones">
                    <button id="adminCantoCancelar" type="button" class="admin-volver">Cancelar</button>
                    <button id="adminCantoGuardar" type="submit" class="admin-nuevo-evento">Guardar canto</button>
                </div>
            </form>
        </div>
    `;

    document.getElementById("btnVolverAdminCantoral")?.addEventListener("click", () => mostrarPanelAdministracion(adminUsuario));
    document.getElementById("adminCantoCancelar")?.addEventListener("click", () => mostrarPanelAdministracion(adminUsuario));
    document.getElementById("formAdminCanto")?.addEventListener("submit", appCorusCantoralGuardarNuevo);
}

function appCorusCantoralErrorCampo(id, mensaje = "") {
    const campo = document.getElementById(id);
    const error = document.getElementById(id + "Error");
    campo?.classList.toggle("campo-error", Boolean(mensaje));
    if (error) error.textContent = mensaje;
}

async function appCorusCantoralGuardarNuevo(event) {
    event.preventDefault();

    const titulo = String(document.getElementById("adminCantoTitulo")?.value || "").trim();
    const tiempo = String(document.getElementById("adminCantoTiempo")?.value || "").trim();
    const momento = String(document.getElementById("adminCantoMomento")?.value || "").trim();
    const clasificacion = String(document.getElementById("adminCantoClasificacion")?.value || "Ninguna").trim();
    const letra = String(document.getElementById("adminCantoLetra")?.value || "").trim();
    const urlVideo = String(document.getElementById("adminCantoVideo")?.value || "").trim();

    ["adminCantoTitulo","adminCantoTiempo","adminCantoMomento","adminCantoLetra","adminCantoVideo"].forEach(id => appCorusCantoralErrorCampo(id, ""));

    let primero = null;
    if (!titulo) { appCorusCantoralErrorCampo("adminCantoTitulo", "Escribe el título del canto."); primero ||= "adminCantoTitulo"; }
    if (!tiempo) { appCorusCantoralErrorCampo("adminCantoTiempo", "Selecciona el tiempo litúrgico."); primero ||= "adminCantoTiempo"; }
    if (!momento) { appCorusCantoralErrorCampo("adminCantoMomento", "Selecciona el momento de la misa."); primero ||= "adminCantoMomento"; }
    if (!letra) { appCorusCantoralErrorCampo("adminCantoLetra", "Pega la letra y los acordes del canto."); primero ||= "adminCantoLetra"; }
    if (!appCorusCantoralYoutubeValido(urlVideo)) { appCorusCantoralErrorCampo("adminCantoVideo", "Pega un enlace válido de YouTube o déjalo vacío."); primero ||= "adminCantoVideo"; }

    if (primero) {
        document.getElementById(primero)?.focus();
        return;
    }

    const boton = document.getElementById("adminCantoGuardar");
    const mensaje = document.getElementById("adminCantoMensaje");
    if (boton) { boton.disabled = true; boton.textContent = "Guardando..."; }

    try {
        const respuesta = await fetch(URL_API, {
            method:"POST",
            cache:"no-store",
            body:JSON.stringify({
                accion:"crearCantoCantoral",
                credential:adminCredential,
                canto:{ titulo, tiempo, momento, clasificacion, letra, urlVideo }
            })
        });
        const resultado = await respuesta.json();
        if (!resultado.ok) throw new Error(resultado.error || "No fue posible guardar el canto.");

        if (mensaje) {
            mensaje.hidden = false;
            mensaje.className = "admin-canto-mensaje ok";
            mensaje.textContent = `✓ ${resultado.codigo} guardado correctamente.`;
        }

        invalidarDatosApp();
        const data = await obtenerDatosApp(true);
        renderizarCantos(data);
        mostrarSeccion("cantos");
        setTimeout(() => appCorusCantoralAbrir(resultado.codigo), 150);

    } catch(error) {
        console.error("Error guardando canto:", error);
        if (mensaje) {
            mensaje.hidden = false;
            mensaje.className = "admin-canto-mensaje error";
            mensaje.textContent = error.message || "No fue posible guardar el canto.";
        }
    } finally {
        if (boton) { boton.disabled = false; boton.textContent = "Guardar canto"; }
    }
}

console.log("✅ AppCorus V3.7.9.6 - Cantoral administrable + YouTube + compartir/imprimir activo");

// ======================================================
// APPCORUS V3.7.9.5 - ACTUALIZACIÓN PWA INMEDIATA + OFFLINE
// ======================================================

const APPCORUS_ACTUALIZACION = {
    urlVersion: "./version.json",
    intervaloMinimoMs: 60 * 1000,
    versionActual: () => String(obtenerVersionAppCorus?.() || "").trim(),
    revisionActual: () => String(window.APPCORUS_REVISION || "").trim()
};

let appCorusUltimaRevisionActualizacion = 0;
let appCorusVersionRemota = null;
let appCorusActualizando = false;

function appCorusAsegurarUIActualizacion() {

    const version = document.getElementById("appVersion");

    if (
        !version ||
        document.getElementById("appCorusBtnBuscarActualizacion")
    ) {
        return;
    }

    const contenedor = document.createElement("div");
    contenedor.className = "appcorus-actualizacion-wrap";

    const botonBuscar = document.createElement("button");
    botonBuscar.type = "button";
    botonBuscar.id = "appCorusBtnBuscarActualizacion";
    botonBuscar.className = "appcorus-btn-buscar-actualizacion";
    botonBuscar.textContent = "↻ Buscar versión";
    botonBuscar.setAttribute("aria-label", "Buscar una nueva versión de AppCorus");
    botonBuscar.title = "Buscar una nueva versión de AppCorus";
    botonBuscar.dataset.actualizacionDisponible = "false";

    // Se conserva el contenedor de estado por compatibilidad con pantallas
    // anteriores, pero los avisos ya no se presentan como panel flotante.
    const aviso = document.createElement("div");
    aviso.id = "appCorusAvisoActualizacion";
    aviso.className = "appcorus-aviso-actualizacion";
    aviso.hidden = true;
    aviso.setAttribute("role", "status");
    aviso.setAttribute("aria-live", "polite");

    contenedor.appendChild(botonBuscar);
    contenedor.appendChild(aviso);
    version.insertAdjacentElement("afterend", contenedor);

    botonBuscar.addEventListener("click", () => {
        if (botonBuscar.dataset.actualizacionDisponible === "true") {
            appCorusActualizarAhora(false);
            return;
        }
        appCorusBuscarActualizacion(true, true);
    });
}

function appCorusMostrarEstadoActualizacion(texto, tipo = "info") {
    const boton = document.getElementById("appCorusBtnBuscarActualizacion");
    const aviso = document.getElementById("appCorusAvisoActualizacion");
    if (aviso) {
        aviso.hidden = true;
        aviso.textContent = "";
    }
    if (!boton || boton.dataset.actualizacionDisponible === "true") return;

    const mensaje = String(texto || "").trim();
    let etiqueta = "↻ Buscar versión";
    if (/ya tienes la última versión/i.test(mensaje)) etiqueta = "✓ AppCorus al día";
    else if (/sin conexión/i.test(mensaje)) etiqueta = "Sin conexión";
    else if (tipo === "error") etiqueta = "↻ Reintentar";
    else if (/actualizando|preparando/i.test(mensaje)) etiqueta = "Actualizando…";

    boton.textContent = etiqueta;
    boton.title = mensaje || "Estado de actualización";
    boton.setAttribute("aria-label", mensaje || etiqueta);
    boton.dataset.estadoTemporal = "true";

    window.clearTimeout(boton._appCorusRestaurarEstado);
    boton._appCorusRestaurarEstado = window.setTimeout(() => {
        if (!boton.isConnected || boton.dataset.actualizacionDisponible === "true") return;
        boton.textContent = "↻ Buscar versión";
        boton.title = "Buscar una nueva versión de AppCorus";
        boton.setAttribute("aria-label", "Buscar una nueva versión de AppCorus");
        delete boton.dataset.estadoTemporal;
    }, 2600);
}

function appCorusOcultarEstadoActualizacion() {
    const aviso = document.getElementById("appCorusAvisoActualizacion");
    if (aviso) {
        aviso.hidden = true;
        aviso.textContent = "";
    }
}

function appCorusMostrarNuevaVersion(info) {
    const boton = document.getElementById("appCorusBtnBuscarActualizacion");
    if (!boton) return;

    const versionVisible = String(info?.version || "la nueva versión").trim();
    appCorusVersionRemota = info || appCorusVersionRemota;

    // La disponibilidad se comunica en el propio control del encabezado.
    // No se crea una tarjeta fija que cubra el contenido de la aplicación.
    appCorusOcultarEstadoActualizacion();
    window.clearTimeout(boton._appCorusRestaurarEstado);
    boton.dataset.actualizacionDisponible = "true";
    delete boton.dataset.estadoTemporal;
    boton.classList.add("appcorus-actualizacion-disponible");
    boton.textContent = "↻ Actualizar";
    boton.title = `Hay una nueva versión (${versionVisible}). Pulsa para actualizar AppCorus.`;
    boton.setAttribute("aria-label", `Actualizar AppCorus a ${versionVisible}`);
}

function appCorusRestablecerBotonActualizacion() {
    const boton = document.getElementById("appCorusBtnBuscarActualizacion");
    if (!boton || boton.dataset.actualizacionDisponible === "true") return;
    window.clearTimeout(boton._appCorusRestaurarEstado);
    boton.textContent = "↻ Buscar versión";
    boton.title = "Buscar una nueva versión de AppCorus";
    boton.setAttribute("aria-label", "Buscar una nueva versión de AppCorus");
    boton.classList.remove("appcorus-actualizacion-disponible");
    delete boton.dataset.estadoTemporal;
}

async function appCorusLeerVersionPublicada() {
    const url = APPCORUS_ACTUALIZACION.urlVersion + "?t=" + Date.now();

    const respuesta = await appCorusFetchConTimeout(url, {
        cache: "no-store",
        headers: {
            "Cache-Control": "no-cache"
        }
    }, 8000);

    if (!respuesta.ok) {
        throw new Error("No se pudo consultar la versión publicada.");
    }

    return respuesta.json();
}

function appCorusPartesVersion(valor) {
    const texto = String(valor || "")
        .trim()
        .replace(/^V/i, "");

    if (!texto) return null;

    const partes = texto
        .split(".")
        .map(parte => {
            const coincidencia = String(parte).match(/^(\d+)/);
            return coincidencia ? Number(coincidencia[1]) : NaN;
        });

    if (!partes.length || partes.some(numero => !Number.isFinite(numero))) {
        return null;
    }

    while (partes.length < 4) partes.push(0);
    return partes.slice(0, 4);
}

function appCorusCompararVersiones(remota, local) {
    const a = appCorusPartesVersion(remota);
    const b = appCorusPartesVersion(local);

    if (!a || !b) return null;

    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const av = Number(a[i] || 0);
        const bv = Number(b[i] || 0);
        if (av > bv) return 1;
        if (av < bv) return -1;
    }

    return 0;
}

async function appCorusBuscarActualizacion(manual = false, forzar = false) {

    if (appCorusActualizando) return false;

    const ahora = Date.now();

    if (
        !manual &&
        !forzar &&
        ahora - appCorusUltimaRevisionActualizacion <
            APPCORUS_ACTUALIZACION.intervaloMinimoMs
    ) {
        return false;
    }

    appCorusUltimaRevisionActualizacion = ahora;

    const boton = document.getElementById("appCorusBtnBuscarActualizacion");

    if (manual && boton) {
        boton.disabled = true;
        boton.textContent = "Buscando...";
    }

    try {
        // Si estamos offline no se considera error: se conserva la copia local.
        if (navigator.onLine === false) {
            if (manual) {
                appCorusMostrarEstadoActualizacion(
                    "Sin conexión. Estás usando la última versión guardada.",
                    "info"
                );
            }
            return false;
        }

        const info = await appCorusLeerVersionPublicada();
        appCorusVersionRemota = info;

        const versionRemota = String(info?.version || "").trim().toUpperCase();
        const versionActual = APPCORUS_ACTUALIZACION.versionActual().toUpperCase();
        const revisionRemota = String(info?.revision || "").trim();
        const revisionActual = APPCORUS_ACTUALIZACION.revisionActual();

        const comparacionVersion =
            appCorusCompararVersiones(versionRemota, versionActual);

        const comparacionRevision =
            appCorusCompararVersiones(revisionRemota, revisionActual);

        // Solo se ofrece actualizar cuando lo publicado es REALMENTE más nuevo.
        // Una versión igual o anterior jamás debe activar el aviso.
        const hayNuevaVersion = Boolean(
            versionRemota &&
            versionActual &&
            comparacionVersion === 1
        );

        const hayNuevaRevision = Boolean(
            !hayNuevaVersion &&
            comparacionVersion === 0 &&
            revisionRemota &&
            revisionActual &&
            comparacionRevision === 1
        );

        if (hayNuevaVersion || hayNuevaRevision) {
            appCorusMostrarNuevaVersion(info);

            // V3.8.2.4: nunca actualizamos automáticamente al abrir la app.
            // Se informa que existe una versión nueva y el usuario decide cuándo
            // aplicarla. Así una actualización del Service Worker no puede dejar
            // el arranque atrapado en "Actualizando...".
            return true;
        }

        // Ya estamos en la versión publicada: borra marcas de intentos viejos.
        Object.keys(sessionStorage)
            .filter(clave => clave.startsWith("appcorus_actualizacion_auto_") )
            .forEach(clave => sessionStorage.removeItem(clave));

        if (manual) {
            appCorusMostrarEstadoActualizacion(
                "Ya tienes la última versión de AppCorus.",
                "ok"
            );
        } else {
            appCorusOcultarEstadoActualizacion();
        }

        return false;

    } catch(error) {
        console.warn("No fue posible comprobar actualizaciones:", error);

        if (manual) {
            appCorusMostrarEstadoActualizacion(
                "No se pudo revisar la actualización. Se conserva la última versión guardada.",
                "error"
            );
        }

        return false;

    } finally {
        if (manual && boton) {
            boton.disabled = false;
            if (boton.dataset.actualizacionDisponible !== "true" && boton.dataset.estadoTemporal !== "true") {
                appCorusRestablecerBotonActualizacion();
            }
        }
    }
}

async function appCorusLimpiarCachesAntiguos() {
    if (!("caches" in window)) return;

    const nombres = await appCorusPromesaConTimeout(caches.keys(), 3000, []);

    await Promise.all(
        (Array.isArray(nombres) ? nombres : [])
            .filter(nombre => nombre.startsWith("appcorus-shell-"))
            .map(nombre =>
                appCorusPromesaConTimeout(
                    caches.delete(nombre).catch(() => false),
                    2500,
                    false
                )
            )
    );
}

async function appCorusDesregistrarServiceWorkerPropio() {
    if (!("serviceWorker" in navigator)) return;

    const registros = await appCorusPromesaConTimeout(
        navigator.serviceWorker.getRegistrations().catch(() => []),
        3000,
        []
    );

    const rutaApp = new URL("./", window.location.href).pathname;

    await Promise.all(
        (Array.isArray(registros) ? registros : [])
            .filter(registro => {
                try {
                    return new URL(registro.scope).pathname.startsWith(rutaApp);
                } catch(error) {
                    return false;
                }
            })
            .map(registro =>
                appCorusPromesaConTimeout(
                    registro.unregister().catch(() => false),
                    2500,
                    false
                )
            )
    );
}

async function appCorusActualizarAhora(automatico = false) {

    if (appCorusActualizando) return;
    appCorusActualizando = true;

    const botonAhora = document.getElementById("appCorusBtnActualizarAhora");
    const botonBuscar = document.getElementById("appCorusBtnBuscarActualizacion");

    if (botonAhora) {
        botonAhora.disabled = true;
        botonAhora.textContent = "Actualizando...";
    }

    if (botonBuscar) botonBuscar.disabled = true;

    // Preparamos el destino ANTES de tocar Service Worker o caché.
    const origen = new URL(window.location.href);
    const destino = new URL("./index.html", origen);

    ["canto", "coro"].forEach(parametro => {
        const valor = origen.searchParams.get(parametro);
        if (valor) destino.searchParams.set(parametro, valor);
    });

    const revisionDestino = String(
        appCorusVersionRemota?.revision ||
        appCorusVersionRemota?.version ||
        window.APPCORUS_REVISION ||
        "actualizacion"
    ).replace(/^V/i, "");

    destino.searchParams.set(
        "actualizado",
        revisionDestino + "-" + Date.now()
    );

    try {
        appCorusMostrarEstadoActualizacion(
            "Preparando la versión nueva de AppCorus...",
            "info"
        );

        // Reinicio controlado: no intentamos hot-swap del Service Worker.
        // Desregistramos solo el SW de AppCorus, limpiamos solo sus cachés
        // y arrancamos de red. Cada operación tiene límite de tiempo.
        await appCorusDesregistrarServiceWorkerPropio();
        await appCorusLimpiarCachesAntiguos();

        appCorusMostrarEstadoActualizacion(
            "Actualización preparada. Abriendo AppCorus...",
            "info"
        );

    } catch(error) {
        console.warn(
            "La limpieza de actualización no terminó por completo; se continuará con arranque limpio.",
            error
        );
    }

    // La navegación SIEMPRE ocurre aunque la limpieza parcial falle.
    // Esto evita dejar la interfaz atrapada en "Actualizando...".
    setTimeout(() => {
        window.location.replace(destino.toString());
    }, 150);
}

function appCorusInicializarActualizaciones() {

    appCorusAsegurarUIActualizacion();

    // Solo comprobamos si existe una versión nueva.
    // Nunca se aplica automáticamente durante el arranque.
    setTimeout(
        () => appCorusBuscarActualizacion(false, true),
        1200
    );

    window.addEventListener("online", () => {
        appCorusBuscarActualizacion(false, true);
    });

    setInterval(() => {
        if (!document.hidden) {
            appCorusBuscarActualizacion(false, false);
        }
    }, 5 * 60 * 1000);
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        appCorusInicializarActualizaciones,
        { once: true }
    );
} else {
    appCorusInicializarActualizaciones();
}

console.log("✅ AppCorus V3.7.9.5 - PWA actualización inmediata + offline activa");


console.log("✅ AppCorus V3.7.9.7 - calendario inicia en el día de hoy");


// ======================================================
// APPCORUS V3.7.9.9 - ESQUEMA -> CANTORAL
// Misma versión visible. Mejora interna de navegación.
// ======================================================

let appCorusCantoralOrigenEsquema = null;

function appCorusEsquemaNormalizarNombreCanto(texto) {
    return normalizarTextoEsquema(String(texto || ""))
        .replace(/\.(pdf|docx?|txt|rtf|odt)$/i, "")
        .replace(/^c\d{3}\s*[-–—|:._]*\s*/i, "")
        .replace(/[^a-z0-9ñ]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function appCorusEsquemaEncontrarCantoCantoral(nombreCanto, data = null) {
    const texto = String(nombreCanto || "").trim();
    if (!texto) return null;

    try {
        appCorusCantoralEnriquecerBase();
        appCorusCantoralIntegrarDinamicos(data || appDataCache || {});
    } catch(error) {
        console.warn("No fue posible preparar el Cantoral para el esquema:", error);
    }

    const codigoEnTexto = texto.match(/\bC\d{3}\b/i);
    if (codigoEnTexto) {
        const porCodigo = APPCORUS_CANTORAL.find(
            canto => String(canto.codigo || "").toUpperCase() === codigoEnTexto[0].toUpperCase()
        );
        if (porCodigo) return porCodigo;
    }

    const nombre = appCorusEsquemaNormalizarNombreCanto(texto);
    if (!nombre) return null;

    const exactos = APPCORUS_CANTORAL.filter(
        canto => appCorusEsquemaNormalizarNombreCanto(canto.titulo) === nombre
    );
    if (exactos.length === 1) return exactos[0];

    // Algunos archivos antiguos de Drive incluyen palabras extra en el nombre.
    // Solo aceptamos coincidencia parcial cuando es única para no abrir otro canto.
    if (nombre.length >= 8) {
        const parciales = APPCORUS_CANTORAL.filter(canto => {
            const titulo = appCorusEsquemaNormalizarNombreCanto(canto.titulo);
            return titulo.length >= 8 && (titulo.includes(nombre) || nombre.includes(titulo));
        });
        if (parciales.length === 1) return parciales[0];
    }

    return null;
}

function appCorusEsquemaAbrirCanto(nombreCanto, idArchivo = "") {
    const canto = appCorusEsquemaEncontrarCantoCantoral(
        nombreCanto,
        appDataCache || {}
    );

    if (canto) {
        appCorusCantoralOrigenEsquema = {
            indiceEsquema,
            codigo: canto.codigo
        };

        mostrarSeccion("cantos");
        renderizarCantos(appDataCache || {});

        setTimeout(() => {
            appCorusCantoralAbrir(canto.codigo);
        }, 60);

        return;
    }

    const archivo = String(idArchivo || "").trim();
    if (archivo) {
        window.open(
            "https://drive.google.com/open?id=" + encodeURIComponent(archivo),
            "_blank",
            "noopener,noreferrer"
        );
        return;
    }

    alert("Este canto todavía no tiene una hoja vinculada en el Cantoral.");
}

function appCorusEsquemaActivarCantosCantoral(data) {
    const card = document.getElementById("cardEsquema");
    if (!card) return;

    const grupo = Array.isArray(v35EsquemasAgrupadosCache)
        ? v35EsquemasAgrupadosCache[indiceEsquema]
        : null;

    if (!grupo || !Array.isArray(grupo.items)) return;

    try {
        appCorusCantoralEnriquecerBase();
        appCorusCantoralIntegrarDinamicos(data || appDataCache || {});
    } catch(error) {
        console.warn("No fue posible integrar el Cantoral en el esquema:", error);
    }

    const filas = Array.from(card.querySelectorAll(".linea-canto"));

    filas.forEach((fila, indice) => {
        const item = grupo.items[indice];
        if (!item) return;

        const nombreCanto = String(item.canto || "").trim();
        if (!nombreCanto) return;

        const idArchivo = String(item.idArchivo || "").trim();
        const cantoCantoral = appCorusEsquemaEncontrarCantoCantoral(nombreCanto, data);

        if (!cantoCantoral && !idArchivo) return;

        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = `${fila.className} appcorus-esquema-canto-abrir`;
        boton.innerHTML = fila.innerHTML;
        boton.setAttribute(
            "aria-label",
            cantoCantoral
                ? `Ver letra de ${nombreCanto}`
                : `Abrir archivo de ${nombreCanto}`
        );

        const accion = document.createElement("span");
        accion.className = "appcorus-esquema-canto-accion";
        accion.textContent = cantoCantoral ? "📖 Ver letra" : "↗ Abrir archivo";
        boton.appendChild(accion);

        boton.addEventListener("click", () => {
            appCorusEsquemaAbrirCanto(nombreCanto, idArchivo);
        });

        fila.replaceWith(boton);
    });
}

const appCorusRenderizarEsquemasV3799Base = renderizarEsquemas;
renderizarEsquemas = function(data) {
    const resultado = appCorusRenderizarEsquemasV3799Base(data);
    appCorusEsquemaActivarCantosCantoral(data);
    return resultado;
};

function appCorusCantoralVolverAlEsquema() {
    const origen = appCorusCantoralOrigenEsquema;
    appCorusCantoralOrigenEsquema = null;

    appCorusCantoralActualizarUrl("");
    appCorusCantoralDeepLinkAtendido = "";

    if (origen && Number.isInteger(origen.indiceEsquema)) {
        indiceEsquema = origen.indiceEsquema;
    }

    mostrarSeccion("esquemas");
    renderizarEsquemas(appDataCache || { esquemas: [] });

    document.getElementById("listaEsquemas")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

const appCorusCantoralAbrirV3799EsquemaBase = appCorusCantoralAbrir;
appCorusCantoralAbrir = function(codigo) {
    const resultado = appCorusCantoralAbrirV3799EsquemaBase(codigo);

    if (appCorusCantoralOrigenEsquema) {
        const botonVolver = document.querySelector("#cantoralVisor .cantoral-volver");
        if (botonVolver) {
            botonVolver.textContent = "← Volver al esquema";
            botonVolver.removeAttribute("onclick");
            botonVolver.onclick = appCorusCantoralVolverAlEsquema;
        }
    }

    return resultado;
};

console.log("✅ AppCorus V3.7.9.9 - letras del Cantoral accesibles desde Esquemas");

console.log("✅ AppCorus V3.7.9.9 - detector de actualizaciones por versión + revisión técnica activo");


// ======================================================
// APPCORUS V3.8.0.0 - CONTROL DE SESIÓN POR PERFILES
// ======================================================
async function appCorusV38CompletarLogin(resultado, recordar) {
    const sesion = appCorusV38GuardarSesion(resultado, recordar);
    if (appCorusV3801EsSuper(sesion.usuario) && !/^COR\d{6}$/.test(sesion.idCoroActual)) {
        try {
            const coros = await obtenerCorosDisponibles();
            if (coros.length) { sesion.idCoroActual = coros[0].idCoro; appCorusV38GuardarSesionActualizada(sesion); }
        } catch(error) {}
    }
    appCorusV38SincronizarGlobals();
    invalidarDatosApp();
    cerrarPantallaAccesoCoro();
    appCorusInicializada = false;
    appCorusInicializando = false;
    const url = new URL(window.location.href);
    if (sesion.idCoroActual) url.searchParams.set("coro", sesion.idCoroActual);
    window.history.replaceState({}, "", url.toString());
    await inicializarAppCorus();

    const esTesorero = String(sesion.usuario?.perfil || "").trim().toUpperCase() === "TESORERO";
    if (esTesorero) {
        document.body.classList.add("appcorus-tesoreria-only");
        // tesoreria.js se carga después de app.js; si ya está listo abre inmediatamente,
        // y si no, el propio módulo detectará la sesión al terminar de cargar.
        if (typeof window.abrirTesoreria === "function") {
            mostrarSeccion("administracion");
            await window.abrirTesoreria(sesion.idCoroActual);
        }
    } else {
        document.body.classList.remove("appcorus-tesoreria-only");
    }
}

function appCorusV38RenderGoogleLogin() {
    const contenedor = document.getElementById("appCorusV38GoogleButton");
    const ayuda = document.getElementById("appCorusV38GoogleHelp");
    const idCoro = document.getElementById("appCorusV38GoogleCoro")?.value || "";
    if (!contenedor) return;

    if (!idCoro) {
        contenedor.innerHTML = `<button type="button" class="appcorus-v3819-google-disabled" disabled>Continuar con Google</button>`;
        contenedor.dataset.renderizado = "";
        if (ayuda) ayuda.textContent = "Selecciona un coro para continuar.";
        return;
    }

    if (contenedor.dataset.renderizado === "1") return;
    if (!asegurarGoogleIdentityInicializada()) {
        if (ayuda) ayuda.textContent = "Preparando el acceso seguro con Google…";
        setTimeout(appCorusV38RenderGoogleLogin, 400);
        return;
    }

    if (ayuda) ayuda.textContent = "Listo. Continúa con tu cuenta autorizada.";

    if (appCorusEsIOS()) {
        appCorusV3802GuardarRetornoIOS();
        document.getElementById("appCorusV38RecordarGoogle")?.addEventListener(
            "change",
            appCorusV3802GuardarRetornoIOS
        );
    }

    contenedor.innerHTML = "";
    google.accounts.id.renderButton(contenedor, {
        theme:"outline", size:"large", shape:"pill", text:"continue_with", width:300,
        click_listener:() => {
            googleLoginContexto = "sesionV38";
            if (appCorusEsIOS()) appCorusV3802GuardarRetornoIOS();
        }
    });
    contenedor.dataset.renderizado = "1";
}

async function appCorusV38ManejarLoginGoogle(respuestaGoogle) {
    const error = document.getElementById("appCorusAccesoError");
    const mostrar = t => { if(error){ error.textContent=t||""; error.hidden=!t; } };
    const idCoro = document.getElementById("appCorusV38GoogleCoro")?.value || "";
    if (!idCoro) return mostrar("Selecciona tu coro antes de continuar con Google.");
    if (!respuestaGoogle?.credential) return mostrar("No fue posible obtener tu cuenta de Google.");
    try {
        mostrar("");
        const recordar = document.getElementById("appCorusV38RecordarGoogle")?.checked ?? true;
        const r = await appCorusFetchConTimeout(URL_API,{
            method:"POST",
            cache:"no-store",
            body:JSON.stringify({accion:"iniciarSesionGoogle",credential:respuestaGoogle.credential,recordar,idCoro})
        },12000);
        const data = await r.json();
        if (!data.ok) throw new Error(data.error || "Cuenta no autorizada para este coro.");
        await appCorusV38CompletarLogin(data,recordar);
    } catch(e) { mostrar(e.message || "No fue posible iniciar sesión con Google."); }
}

async function appCorusV38AbrirPanelSesion() {
    const sesion = appCorusV38LeerSesion();
    if (!sesion) return appCorusV38CerrarSesion();
    document.getElementById("appCorusV38SesionPanel")?.remove();
    const panel = document.createElement("div");
    panel.id="appCorusV38SesionPanel";
    panel.className="appcorus-v38-session-overlay";
    panel.innerHTML=`<div class="appcorus-v38-session-card">
      <button class="appcorus-v38-session-close" type="button">×</button>
      <div class="appcorus-v38-session-user"><span>👤</span><div><strong>${escaparHtml(sesion.usuario?.nombre || "Usuario")}</strong><small>${escaparHtml(sesion.usuario?.perfil === "MIEMBRO" ? "Miembro · solo consulta" : (sesion.usuario?.perfil === "SUPERADMIN" ? "Superadministrador" : (sesion.usuario?.perfil === "COORDINADOR_GENERAL" ? "Coordinador General" : (sesion.usuario?.perfil === "TESORERO" ? "Tesorero" : "Coordinador de coro"))))}</small></div></div>
      <div id="appCorusV38CoroSelector"></div>
      <button class="appcorus-v38-logout" type="button">Cerrar sesión</button>
    </div>`;
    document.body.appendChild(panel);
    panel.querySelector(".appcorus-v38-session-close")?.addEventListener("click",()=>panel.remove());
    panel.addEventListener("click",e=>{ if(e.target===panel) panel.remove(); });
    panel.querySelector(".appcorus-v38-logout")?.addEventListener("click",appCorusV38CerrarSesion);
    const zona=panel.querySelector("#appCorusV38CoroSelector");
    if (appCorusV3801EsSuper(sesion.usuario)) {
      zona.innerHTML=`<label class="appcorus-v38-session-coro">Coro que estás administrando<select><option>Cargando…</option></select></label>`;
      try {
        const coros=await obtenerCorosDisponibles(); const select=zona.querySelector("select");
        select.innerHTML=coros.map(c=>`<option value="${escaparHtml(c.idCoro)}" ${c.idCoro===sesion.idCoroActual?"selected":""}>${escaparHtml(c.nombreCoro)}</option>`).join("");
        select.addEventListener("change", async () => {
          const anterior = sesion.idCoroActual;
          select.disabled = true;
          try {
            await appCorusV38CambiarCoroActivo(select.value, { recargar:true });
            panel.remove();
          } catch(error) {
            select.value = anterior;
            console.error("No fue posible cambiar el coro activo:", error);
            alert(error.message || "No fue posible cambiar el coro activo.");
          } finally {
            select.disabled = false;
          }
        });
      } catch(e){ zona.textContent="No fue posible cargar los coros."; }
    } else {
      zona.innerHTML=`<div class="appcorus-v38-session-coro-fijo"><span>Coro</span><strong>${escaparHtml(sesion.usuario?.nombreCoro || "")}</strong></div>`;
    }
}

async function abrirAdminMiembrosV38() {
    appCorusV38SincronizarGlobals();
    if (!adminUsuario || !adminCredential || !appCorusV38EsAdmin(adminUsuario)) return abrirAccesoAdministracion();
    const seccion = document.getElementById("administracion");
    if (!seccion) return;

    const general = esAdministradorGeneral(adminUsuario);
    const sesion = appCorusV38LeerSesion();

    seccion.innerHTML = `<div class="admin-eventos appcorus-v38-miembros">
      <div class="admin-eventos-cabecera">
        <div>
          <button class="admin-volver" type="button" id="v38MiembrosVolver">← Administración</button>
          <h2>👥 Miembros y acceso</h2>
          <p>El padrón describe quién pertenece al coro. Los integrantes entran con Coro + clave; no se crea una cuenta por persona.</p>
        </div>
      </div>

      ${general ? `<div class="appcorus-v38-miembros-selector"><label>Coro a administrar<select id="v38MiembrosCoro"><option value="">Cargando…</option></select></label></div>` : ""}

      <div id="v38MiembrosMensaje"></div>
      <div class="appcorus-v38-access-card" id="v38AccesoCard"><div class="admin-validando">Cargando acceso del coro…</div></div>

      <div class="appcorus-v38-member-grid">
        <form id="v38MiembroForm" class="appcorus-v38-user-form" novalidate>
          <h3>Agregar miembro</h3>
          <label>Nombre <span>Obligatorio</span><input id="v38MNombre" required placeholder="Ej. Fernanda"></label>
          <label>Voz, instrumento o función <span>Obligatorio</span>
            <input id="v38MFuncion" required list="v38FuncionesCoro" placeholder="Ej. Mandolina, Voz, Guitarra">
            <datalist id="v38FuncionesCoro">
              <option value="Voz"><option value="Mandolina"><option value="Guitarra"><option value="Bajo"><option value="Teclado"><option value="Percusión"><option value="Director"><option value="Coordinación">
            </datalist>
          </label>
          <label>Notas <small>Opcional</small><input id="v38MObs" maxlength="160" placeholder="Ej. Soprano / voz principal"></label>
          <button class="admin-btn-guardar" type="submit">Agregar miembro</button>
        </form>

        <div>
          <div class="appcorus-v38-member-title"><h3>Miembros del coro</h3><span id="v38MiembrosConteo"></span></div>
          <div class="ac389-member-filters"><input id="ac389MemberSearch" type="search" aria-label="Buscar integrante" placeholder="Buscar nombre o instrumento"><select id="ac389MemberState" aria-label="Estado del integrante"><option value="todos">Todos</option><option value="activos">Activos</option><option value="inactivos">Inactivos</option></select></div><div id="v38MiembrosLista" class="appcorus-v38-user-list"><div class="admin-validando">Cargando miembros…</div></div>
        </div>
      </div>
    </div>`;

    document.getElementById("v38MiembrosVolver")?.addEventListener("click",()=>mostrarPanelAdministracion(adminUsuario));

    const obtenerCoroObjetivo = () => general
      ? (document.getElementById("v38MiembrosCoro")?.value || sesion?.idCoroActual || adminUsuario.idCoro || "")
      : (adminUsuario.idCoro || sesion?.idCoroActual || "");

    if (general) {
      try {
        const coros = await obtenerCorosDisponibles();
        const select = document.getElementById("v38MiembrosCoro");
        const preferido = sesion?.idCoroActual || adminUsuario.idCoro || "";
        select.innerHTML = coros.map(c=>`<option value="${escaparHtml(c.idCoro)}" ${c.idCoro===preferido?"selected":""}>${escaparHtml(c.nombreCoro)}</option>`).join("");
        select.addEventListener("change",()=>cargarMiembros());
      } catch(error) {
        document.getElementById("v38MiembrosMensaje").innerHTML = `<div class="admin-error">${escaparHtml(error.message || "No fue posible cargar los coros.")}</div>`;
      }
    }

    const renderAcceso = acceso => {
      const card = document.getElementById("v38AccesoCard");
      if (!card) return;
      const clave = String(acceso?.clave || "");
      card.innerHTML = `<div class="appcorus-v38-access-info">
          <div><span>Acceso de los integrantes</span><strong>${escaparHtml(acceso?.nombreCoro || "Coro")}</strong><small>Los miembros seleccionan este coro y usan una sola clave compartida.</small></div>
          <div class="appcorus-v38-access-key"><span>Clave actual</span><strong id="v38ClaveVisible">${clave ? "•".repeat(clave.length) : "—"}</strong><button type="button" id="v38MostrarClave">Mostrar</button></div>
        </div>
        <form id="v38ClaveForm" class="appcorus-v38-key-form">
          <label>Nueva clave <input id="v38NuevaClave" type="password" inputmode="numeric" maxlength="6" placeholder="4 a 6 dígitos"></label>
          <button type="submit">Cambiar clave</button>
        </form>`;
      let visible = false;
      document.getElementById("v38MostrarClave")?.addEventListener("click",e=>{
        visible=!visible;
        document.getElementById("v38ClaveVisible").textContent = visible ? clave : (clave ? "•".repeat(clave.length) : "—");
        e.currentTarget.textContent = visible ? "Ocultar" : "Mostrar";
      });
      document.getElementById("v38ClaveForm")?.addEventListener("submit",async e=>{
        e.preventDefault();
        const nueva=document.getElementById("v38NuevaClave")?.value.trim()||"";
        const msg=document.getElementById("v38MiembrosMensaje");
        if(!/^\d{4,6}$/.test(nueva)){msg.innerHTML=`<div class="admin-error">La clave debe tener entre 4 y 6 dígitos.</div>`;return;}
        msg.innerHTML=`<div class="admin-validando">Actualizando clave…</div>`;
        try{
          const r=await fetch(URL_API,{method:"POST",body:JSON.stringify({accion:"actualizarClaveCoro",sessionToken:adminCredential,idCoro:obtenerCoroObjetivo(),nuevaClave:nueva})});
          const d=await r.json(); if(!d.ok) throw new Error(d.error||"No fue posible cambiar la clave.");
          msg.innerHTML=`<div class="admin-exito">✅ Clave actualizada. Compártela únicamente con los integrantes del coro.</div>`;
          renderAcceso(d.accesoCoro);
        }catch(err){msg.innerHTML=`<div class="admin-error">${escaparHtml(err.message||"No fue posible cambiar la clave.")}</div>`;}
      });
    };

    // Filtrado local del padrón: no altera datos ni permisos.
    const filtrarMiembros = () => {
      const plegar=v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
      const q=plegar(document.getElementById("ac389MemberSearch")?.value);
      const estado=document.getElementById("ac389MemberState")?.value;
      document.querySelectorAll("#v38MiembrosLista .appcorus-v38-user-card").forEach(card=>{const activo=!card.classList.contains("inactivo");card.hidden=!(plegar(card.querySelector(".appcorus-v38-member-data")?.textContent).includes(q)&&(estado!=="activos"||activo)&&(estado!=="inactivos"||!activo));});
    };
    document.getElementById("ac389MemberSearch")?.addEventListener("input",filtrarMiembros);
    document.getElementById("ac389MemberState")?.addEventListener("change",filtrarMiembros);
    let cargaMiembros=0;
    const cargarMiembros = async () => {
      const solicitud=++cargaMiembros;
      const coro=obtenerCoroObjetivo();
      const lista=document.getElementById("v38MiembrosLista");
      if(lista) lista.innerHTML=`<div class="admin-validando">Cargando miembros…</div>`;
      try {
        const r=await fetch(URL_API,{method:"POST",body:JSON.stringify({accion:"listarMiembrosCoro",sessionToken:adminCredential,idCoro:coro})});
        const d=await r.json(); if(!d.ok) throw new Error(d.error||"No fue posible cargar los miembros.");
        if(solicitud!==cargaMiembros || coro!==obtenerCoroObjetivo() || !lista?.isConnected)return;
        renderAcceso(d.accesoCoro);
        const activos=d.miembros.filter(m=>m.activo).length;
        const conteo=document.getElementById("v38MiembrosConteo"); if(conteo) conteo.textContent=`${activos} activo${activos===1?"":"s"}`;
        if(!d.miembros.length){lista.innerHTML=`<div class="appcorus-v38-user-empty">Todavía no hay miembros registrados en este coro.</div>`;return;}
        lista.innerHTML=d.miembros.map(m=>`<article class="appcorus-v38-user-card ${m.activo?"":"inactivo"}">
          <div class="appcorus-v38-user-avatar">${escaparHtml(String(m.nombre||"M").charAt(0).toUpperCase())}</div>
          <div class="appcorus-v38-member-data"><strong>${escaparHtml(m.nombre)}</strong><span>${escaparHtml(m.funcion||"Sin función")}</span>${m.observaciones?`<small>${escaparHtml(m.observaciones)}</small>`:""}${!m.activo?`<small>Inactivo</small>`:""}</div>
          <button type="button" class="appcorus-v38-member-state" data-id="${escaparHtml(m.idMiembro)}" data-activo="${m.activo?"0":"1"}">${m.activo?"Dar de baja":"Reactivar"}</button>
        </article>`).join("");
        filtrarMiembros();
        lista.querySelectorAll(".appcorus-v38-member-state").forEach(btn=>btn.addEventListener("click",async()=>{
          const activar=btn.dataset.activo==="1";
          if(coro!==obtenerCoroObjetivo())return;
          if(!activar && !confirm("¿Dar de baja a este integrante del coro?"))return;
          btn.disabled=true;
          try{
            const r2=await fetch(URL_API,{method:"POST",body:JSON.stringify({accion:"cambiarEstadoMiembroCoro",sessionToken:adminCredential,idCoro:coro,idMiembro:btn.dataset.id,activo:activar})});
            const d2=await r2.json(); if(!d2.ok) throw new Error(d2.error||"No fue posible actualizar el miembro.");
            await cargarMiembros();
          }catch(err){document.getElementById("v38MiembrosMensaje").innerHTML=`<div class="admin-error">${escaparHtml(err.message||"No fue posible actualizar el miembro.")}</div>`;}
          finally{btn.disabled=false;}
        }));
      } catch(error) {
        if(solicitud===cargaMiembros && lista?.isConnected) lista.innerHTML=`<div class="admin-error">${escaparHtml(error.message||"No fue posible cargar los miembros.")}</div>`;
      }
    };

    document.getElementById("v38MiembroForm")?.addEventListener("submit",async e=>{
      e.preventDefault();
      const msg=document.getElementById("v38MiembrosMensaje");
      const miembro={
        idCoro:obtenerCoroObjetivo(),
        nombre:document.getElementById("v38MNombre")?.value.trim()||"",
        funcion:document.getElementById("v38MFuncion")?.value.trim()||"",
        observaciones:document.getElementById("v38MObs")?.value.trim()||""
      };
      if(miembro.nombre.length<2 || miembro.funcion.length<2){msg.innerHTML=`<div class="admin-error">Escribe el nombre y la voz, instrumento o función del miembro.</div>`;return;}
      msg.innerHTML=`<div class="admin-validando">Agregando miembro…</div>`;
      try{
        const r=await fetch(URL_API,{method:"POST",body:JSON.stringify({accion:"crearMiembroCoro",sessionToken:adminCredential,miembro})});
        const d=await r.json(); if(!d.ok) throw new Error(d.error||"No fue posible agregar el miembro.");
        msg.innerHTML=`<div class="admin-exito">✅ ${escaparHtml(d.miembro.nombre)} agregado al coro.</div>`;
        e.target.reset();
        await cargarMiembros();
      }catch(err){msg.innerHTML=`<div class="admin-error">${escaparHtml(err.message||"No fue posible agregar el miembro.")}</div>`;}
    });

    await cargarMiembros();
}

document.addEventListener("click", event => {
    const boton = event.target.closest?.("#btnAdminMiembrosV38");
    if (boton) { event.preventDefault(); abrirAdminMiembrosV38(); }
});

// Mantener globals sincronizados cuando la PWA restaura una sesión.
appCorusV38SincronizarGlobals();
console.log("✅ AppCorus V3.8.0.0 - perfiles Miembro / Coordinador / Coordinador General activos");


// ======================================================
// APPCORUS V3.8.0.1 - COROS, COORDINADORES Y SUPERADMIN
// ======================================================
function appCorusV3801EsSuper(usuario = appCorusUsuarioActual) {
    const perfil = String(usuario?.perfil || "").trim().toUpperCase();
    if (perfil === "SUPERADMIN") return true;
    const rol = String(usuario?.rol || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return ["superadministrador","super administrador","superadmin"].includes(rol);
}

function appCorusV3801PuedeEstructura(usuario = appCorusUsuarioActual) {
    return appCorusV3801EsSuper(usuario) || esAdministradorGeneral(usuario);
}

const appCorusV3801MostrarPanelAdministracionBase = mostrarPanelAdministracion;
mostrarPanelAdministracion = function(usuario) {
    appCorusV3801MostrarPanelAdministracionBase(usuario);

    const opciones = document.querySelector("#administracion .admin-opciones");
    const panel = document.querySelector("#administracion .admin-panel");
    if (!opciones || !panel) return;

    const esSuper = appCorusV3801EsSuper(usuario);
    const perfil = String(usuario?.perfil || "").trim().toUpperCase();
    const esGeneral = perfil === "COORDINADOR_GENERAL" || (!esSuper && esAdministradorGeneral(usuario));

    panel.classList.toggle("appcorus-admin-general", esGeneral);
    panel.classList.toggle("appcorus-admin-super", esSuper);

    // El Coordinador General administra contenido global y la estructura,
    // pero no el padrón/clave de los coros. El Cantoral sí es parte de su alcance global.
    if (esGeneral && !esSuper) {
        document.getElementById("btnAdminMiembrosV38")?.remove();
    }

    if (!appCorusV3801PuedeEstructura(usuario) || document.getElementById("btnAdminEstructuraV3801")) return;

    const boton = document.createElement("button");
    boton.id = "btnAdminEstructuraV3801";
    boton.className = "admin-card";
    boton.type = "button";
    boton.innerHTML = `<span class="admin-card-icono">🏛️</span><div><strong>Coros y coordinadores</strong><small>Crear coros y asignar responsables</small></div><span>›</span>`;
    opciones.appendChild(boton);
};

async function abrirAdminEstructuraV3801() {
    appCorusV38SincronizarGlobals();
    if (!adminUsuario || !adminCredential || !appCorusV3801PuedeEstructura(adminUsuario)) return abrirAccesoAdministracion();
    mostrarSeccion("administracion");
    const seccion = document.getElementById("administracion");
    if (!seccion) return;
    const esSuper = appCorusV3801EsSuper(adminUsuario);
    seccion.innerHTML = `<div class="admin-eventos appcorus-v3801-estructura">
      <div class="admin-eventos-cabecera"><div>
        <button class="admin-volver" id="v3801Volver" type="button">← Administración</button>
        <h2>🏛️ Coros y coordinadores</h2>
        <p>${esSuper ? "Superadministración de la estructura completa de AppCorus." : "Crea coros y asigna a cada coordinador su coro correspondiente."}</p>
      </div></div>
      <div id="v3801Mensaje"></div>

      <div class="appcorus-v3805-acciones" aria-label="Acciones de estructura">
        <button id="v3805AbrirCoro" class="appcorus-v3805-accion" type="button"><span>＋</span><div><strong>Crear coro</strong><small>Da de alta un coro y su clave de miembros</small></div></button>
        <button id="v3805AbrirCoord" class="appcorus-v3805-accion" type="button"><span>👤</span><div><strong>Asignar coordinador</strong><small>Registra el correo Google y el coro responsable</small></div></button>
      </div>

      <div class="appcorus-v3801-grid appcorus-v3805-formularios">
        <form id="v3801CoroForm" class="appcorus-v38-user-form appcorus-v3805-formulario" novalidate hidden>
          <div class="appcorus-v3805-form-head"><div><span class="appcorus-v3805-eyebrow">CORO</span><h3>Crear coro</h3><p>Captura solo los datos necesarios. La clave será compartida por los miembros del coro.</p></div><button id="v3805CerrarCoro" type="button" class="appcorus-v3805-cerrar" aria-label="Cerrar formulario">×</button></div>
          <label>Nombre del coro <span>Obligatorio</span><input id="v3801CoroNombre" maxlength="90" placeholder="Ej. Coro San José" required></label>
          <label>Clave de miembros <span>Obligatorio</span><input id="v3801CoroClave" type="password" inputmode="numeric" maxlength="6" placeholder="4 a 6 dígitos" required></label>
          <div class="appcorus-v3805-form-actions"><button class="admin-btn-guardar" type="submit">Crear coro</button><button class="admin-btn-secundario" id="v3805CancelarCoro" type="button">Cancelar</button></div>
        </form>
        <form id="v3801CoordForm" class="appcorus-v38-user-form appcorus-v3805-formulario" novalidate hidden>
          <div class="appcorus-v3805-form-head"><div><span class="appcorus-v3805-eyebrow">COORDINADOR</span><h3>Asignar coordinador</h3><p>El correo debe ser la Cuenta de Google con la que iniciará sesión en AppCorus.</p></div><button id="v3805CerrarCoord" type="button" class="appcorus-v3805-cerrar" aria-label="Cerrar formulario">×</button></div>
          <label>Nombre <span>Obligatorio</span><input id="v3801CoordNombre" maxlength="100" placeholder="Ej. Juan Pérez" required></label>
          <label>Correo de Google <span>Obligatorio</span><input id="v3801CoordEmail" type="email" maxlength="160" placeholder="correo@gmail.com" required></label>
          <label>Coro <span>Obligatorio</span><select id="v3801CoordCoro" required><option value="">Cargando…</option></select></label>
          ${esSuper ? `<label>Perfil <span>Obligatorio</span><select id="v3801CoordRol"><option>Coordinador de coro</option><option>Tesorero</option><option>Coordinador General</option><option>Superadministrador</option></select></label>` : `<input id="v3801CoordRol" type="hidden" value="Coordinador de coro">`}
          <div class="appcorus-v3805-form-actions"><button class="admin-btn-guardar" type="submit">Guardar coordinador</button><button class="admin-btn-secundario" id="v3805CancelarCoord" type="button">Cancelar</button></div>
        </form>
      </div>
      <section class="appcorus-v3801-listado"><div class="appcorus-v38-member-title"><h3>Coros registrados</h3><span id="v3801CoroConteo"></span></div><div id="v3801CorosLista" class="appcorus-v3801-coro-list"></div></section>
      <section class="appcorus-v3801-listado"><div class="appcorus-v38-member-title"><h3>Coordinadores</h3><span id="v3801CoordConteo"></span></div><div id="v3801CoordLista" class="appcorus-v38-user-list"></div></section>
    </div>`;
    document.getElementById("v3801Volver")?.addEventListener("click",()=>mostrarPanelAdministracion(adminUsuario));

    let estructura = {coros:[],coordinadores:[],esSuperadmin:esSuper};
    const mensaje = texto => { const e=document.getElementById("v3801Mensaje"); if(e) e.innerHTML=texto; };
    const nombreCoro = id => estructura.coros.find(c=>c.idCoro===id)?.nombreCoro || id || "Sin coro";

    let coroEditandoId = "";
    let coordinadorEditandoEmail = "";

    const cerrarFormulariosEstructura = (excepto = "") => {
      const formCoro = document.getElementById("v3801CoroForm");
      const formCoord = document.getElementById("v3801CoordForm");
      if (formCoro && excepto !== "coro") formCoro.hidden = true;
      if (formCoord && excepto !== "coord") formCoord.hidden = true;
    };

    const mostrarFormularioCoro = () => {
      cerrarFormulariosEstructura("coro");
      const form = document.getElementById("v3801CoroForm");
      if (form) { form.hidden = false; form.scrollIntoView({behavior:"smooth",block:"start"}); }
    };

    const mostrarFormularioCoordinador = () => {
      cerrarFormulariosEstructura("coord");
      const form = document.getElementById("v3801CoordForm");
      if (form) { form.hidden = false; form.scrollIntoView({behavior:"smooth",block:"start"}); }
    };

    const cancelarEdicionCoro = (cerrar = true) => {
      coroEditandoId = "";
      const form = document.getElementById("v3801CoroForm");
      form?.reset();
      const titulo = form?.querySelector("h3"); if (titulo) titulo.textContent = "Crear coro";
      const boton = form?.querySelector('button[type="submit"]'); if (boton) boton.textContent = "Crear coro";
      const clave = document.getElementById("v3801CoroClave"); if (clave) { clave.required = true; clave.placeholder = "4 a 6 dígitos"; }
      document.getElementById("v3803CancelarCoro")?.remove();
      if (cerrar) form.hidden = true;
    };

    const cancelarEdicionCoordinador = (cerrar = true) => {
      coordinadorEditandoEmail = "";
      const form = document.getElementById("v3801CoordForm");
      form?.reset();
      const titulo = form?.querySelector("h3"); if (titulo) titulo.textContent = "Asignar coordinador";
      const boton = form?.querySelector('button[type="submit"]'); if (boton) boton.textContent = "Guardar coordinador";
      document.getElementById("v3803CancelarCoord")?.remove();
      if (cerrar) form.hidden = true;
    };

    const render = () => {
      const select=document.getElementById("v3801CoordCoro");
      if(select) select.innerHTML=`<option value="">Selecciona un coro</option>`+estructura.coros.filter(c=>c.activo).map(c=>`<option value="${escaparHtml(c.idCoro)}">${escaparHtml(c.nombreCoro)}</option>`).join("");
      const corosLista=document.getElementById("v3801CorosLista");
      if(corosLista) corosLista.innerHTML=estructura.coros.map(c=>`<article class="appcorus-v3801-coro-card ${c.activo?"":"inactivo"}"><div><strong>${escaparHtml(c.nombreCoro)}</strong><span>${escaparHtml(c.idCoro)}</span></div><div class="appcorus-v3803-card-actions"><small>${estructura.coordinadores.filter(u=>u.idCoro===c.idCoro&&u.activo).length} coordinador(es)</small><button type="button" class="appcorus-v38-member-state v3803-edit-coro" data-id="${escaparHtml(c.idCoro)}">Editar</button></div></article>`).join("") || `<div class="appcorus-v38-user-empty">No hay coros registrados.</div>`;
      const cc=document.getElementById("v3801CoroConteo"); if(cc) cc.textContent=`${estructura.coros.filter(c=>c.activo).length} activos`;
      const lista=document.getElementById("v3801CoordLista");
      if(lista) lista.innerHTML=estructura.coordinadores.map(u=>`<article class="appcorus-v38-user-card ${u.activo?"":"inactivo"}"><div class="appcorus-v38-user-avatar">${escaparHtml((u.nombre||u.email||"C").charAt(0).toUpperCase())}</div><div class="appcorus-v38-member-data"><strong>${escaparHtml(u.nombre||u.email)}</strong><span>${escaparHtml(u.rol)} · ${escaparHtml(nombreCoro(u.idCoro))}</span><small>${escaparHtml(u.email)}</small>${!u.activo?`<small>Inactivo</small>`:""}</div><div class="appcorus-v3803-card-actions"><button type="button" class="appcorus-v38-member-state v3803-edit-coord" data-email="${escaparHtml(u.email)}">Editar</button><button type="button" class="appcorus-v38-member-state v3801-coord-state" data-email="${escaparHtml(u.email)}" data-activo="${u.activo?"0":"1"}">${u.activo?"Desactivar":"Reactivar"}</button></div></article>`).join("") || `<div class="appcorus-v38-user-empty">No hay coordinadores registrados.</div>`;
      const co=document.getElementById("v3801CoordConteo"); if(co) co.textContent=`${estructura.coordinadores.filter(u=>u.activo).length} activos`;

      corosLista?.querySelectorAll(".v3803-edit-coro").forEach(btn=>btn.addEventListener("click",()=>{
        const coro = estructura.coros.find(c=>c.idCoro===btn.dataset.id); if(!coro) return;
        coroEditandoId = coro.idCoro;
        document.getElementById("v3801CoroNombre").value = coro.nombreCoro || "";
        const clave = document.getElementById("v3801CoroClave"); clave.value = ""; clave.required = false; clave.placeholder = "Deja vacío para conservar la actual";
        const form = document.getElementById("v3801CoroForm");
        const titulo = form?.querySelector("h3"); if(titulo) titulo.textContent = `Editar coro · ${coro.idCoro}`;
        const boton = form?.querySelector('button[type="submit"]'); if(boton) boton.textContent = "Guardar cambios";
        mostrarFormularioCoro();
      }));

      lista?.querySelectorAll(".v3803-edit-coord").forEach(btn=>btn.addEventListener("click",()=>{
        const u = estructura.coordinadores.find(x=>x.email===btn.dataset.email); if(!u) return;
        coordinadorEditandoEmail = u.email;
        document.getElementById("v3801CoordNombre").value = u.nombre || "";
        document.getElementById("v3801CoordEmail").value = u.email || "";
        document.getElementById("v3801CoordCoro").value = u.idCoro || "";
        const rol = document.getElementById("v3801CoordRol"); if(rol && rol.tagName === "SELECT") rol.value = u.rol || "Coordinador de coro";
        const form = document.getElementById("v3801CoordForm");
        const titulo = form?.querySelector("h3"); if(titulo) titulo.textContent = "Editar coordinador";
        const boton = form?.querySelector('button[type="submit"]'); if(boton) boton.textContent = "Guardar cambios";
        mostrarFormularioCoordinador();
      }));

      lista?.querySelectorAll(".v3801-coord-state").forEach(btn=>btn.addEventListener("click",async()=>{
        try { const r=await fetch(URL_API,{method:"POST",body:JSON.stringify({accion:"cambiarEstadoCoordinadorAdmin",sessionToken:adminCredential,email:btn.dataset.email,activo:btn.dataset.activo==="1"})}); const d=await r.json(); if(!d.ok) throw new Error(d.error||"No fue posible actualizar el coordinador."); await cargar(); }
        catch(e){mensaje(`<div class="admin-error">${escaparHtml(e.message||"No fue posible actualizar el coordinador.")}</div>`);}
      }));
    };

    const cargar = async () => {
      try { const r=await fetch(URL_API,{method:"POST",body:JSON.stringify({accion:"obtenerEstructuraAdmin",sessionToken:adminCredential})}); const d=await r.json(); if(!d.ok) throw new Error(d.error||"No fue posible cargar la estructura."); estructura=d; render(); }
      catch(e){mensaje(`<div class="admin-error">${escaparHtml(e.message||"No fue posible cargar la estructura.")}</div>`);}
    };

    document.getElementById("v3801CoroForm")?.addEventListener("submit",async e=>{
      e.preventDefault(); const nombre=document.getElementById("v3801CoroNombre")?.value.trim()||""; const clave=document.getElementById("v3801CoroClave")?.value.trim()||"";
      if(nombre.length<3) return mensaje(`<div class="admin-error">Escribe el nombre del coro.</div>`);
      if(!coroEditandoId && !/^\d{4,6}$/.test(clave)) return mensaje(`<div class="admin-error">La clave debe tener entre 4 y 6 dígitos.</div>`);
      if(coroEditandoId && clave && !/^\d{4,6}$/.test(clave)) return mensaje(`<div class="admin-error">La nueva clave debe tener entre 4 y 6 dígitos.</div>`);
      mensaje(`<div class="admin-validando">${coroEditandoId?"Guardando cambios…":"Creando coro…"}</div>`);
      try {
        const payload = coroEditandoId ? {accion:"editarCoroAdmin",sessionToken:adminCredential,coro:{idCoro:coroEditandoId,nombreCoro:nombre,clave}} : {accion:"crearCoro",sessionToken:adminCredential,nombreCoro:nombre,clave};
        const r=await fetch(URL_API,{method:"POST",body:JSON.stringify(payload)}); const d=await r.json(); if(!d.ok) throw new Error(d.error||"No fue posible guardar el coro.");
        const nombreGuardado = d.coro?.nombreCoro || nombre; const eraEdicion = !!coroEditandoId; cancelarEdicionCoro(); mensaje(`<div class="admin-exito">✅ ${escaparHtml(nombreGuardado)} ${eraEdicion?"actualizado":"creado"} correctamente.</div>`); await cargar();
      }
      catch(err){mensaje(`<div class="admin-error">${escaparHtml(err.message||"No fue posible guardar el coro.")}</div>`);}
    });

    document.getElementById("v3805AbrirCoro")?.addEventListener("click",()=>{ cancelarEdicionCoro(false); mostrarFormularioCoro(); });
    document.getElementById("v3805AbrirCoord")?.addEventListener("click",()=>{ cancelarEdicionCoordinador(false); mostrarFormularioCoordinador(); });
    document.getElementById("v3805CerrarCoro")?.addEventListener("click",()=>cancelarEdicionCoro(true));
    document.getElementById("v3805CancelarCoro")?.addEventListener("click",()=>cancelarEdicionCoro(true));
    document.getElementById("v3805CerrarCoord")?.addEventListener("click",()=>cancelarEdicionCoordinador(true));
    document.getElementById("v3805CancelarCoord")?.addEventListener("click",()=>cancelarEdicionCoordinador(true));

    document.getElementById("v3801CoordRol")?.addEventListener("change", e => {
      if (e.target.value !== "Coordinador General") return;
      const select = document.getElementById("v3801CoordCoro");
      const global = estructura.coros.find(c => String(c.nombreCoro || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes("reina de los martires"));
      if (select && global) select.value = global.idCoro;
    });

    document.getElementById("v3801CoordForm")?.addEventListener("submit",async e=>{
      e.preventDefault(); const coordinador={nombre:document.getElementById("v3801CoordNombre")?.value.trim()||"",email:document.getElementById("v3801CoordEmail")?.value.trim()||"",idCoro:document.getElementById("v3801CoordCoro")?.value||"",rol:document.getElementById("v3801CoordRol")?.value||"Coordinador de coro",emailOriginal:coordinadorEditandoEmail||""};
      if(coordinador.nombre.length<2||!coordinador.email||!coordinador.idCoro) return mensaje(`<div class="admin-error">Completa nombre, correo de Google y coro.</div>`);
      mensaje(`<div class="admin-validando">Guardando coordinador…</div>`);
      try { const r=await fetch(URL_API,{method:"POST",body:JSON.stringify({accion:"guardarCoordinadorAdmin",sessionToken:adminCredential,coordinador})}); const d=await r.json(); if(!d.ok) throw new Error(d.error||"No fue posible guardar el coordinador."); cancelarEdicionCoordinador(); mensaje(`<div class="admin-exito">✅ Coordinador guardado correctamente.</div>`); await cargar(); }
      catch(err){mensaje(`<div class="admin-error">${escaparHtml(err.message||"No fue posible guardar el coordinador.")}</div>`);}
    });
    await cargar();
}

document.addEventListener("click", event => {
    const boton = event.target.closest?.("#btnAdminEstructuraV3801");
    if (boton && !event.defaultPrevented) { event.preventDefault(); window.abrirAdminEstructuraV3801?.(); }
});

console.log("✅ AppCorus V3.8.0.1 - Perfiles y Miembros + Coros/Coordinadores + Superadmin");


console.log("✅ AppCorus V3.8.0.9 - UX móvil y formularios administrativos");


// ======================================================
// APPCORUS V3.8.0.8 - CANTORAL DINÁMICO SIEMPRE ACTUALIZADO
// ======================================================
// Los cantos creados desde Administración viven en Cantoral_App.
// Antes de integrar la respuesta actual del backend retiramos únicamente
// los cantos dinámicos de la carga anterior para evitar datos obsoletos
// al cambiar de coro o de sesión.
function appCorusCantoralV3808LimpiarDinamicos() {
    for (let indice = APPCORUS_CANTORAL.length - 1; indice >= 0; indice--) {
        if (String(APPCORUS_CANTORAL[indice]?.origen || "").toLowerCase() === "app") {
            APPCORUS_CANTORAL.splice(indice, 1);
        }
    }
    if (appCorusCantoralDinamicos?.clear) {
        appCorusCantoralDinamicos.clear();
    }
}

const appCorusCantoralIntegrarDinamicosV3808Base = appCorusCantoralIntegrarDinamicos;
appCorusCantoralIntegrarDinamicos = function(data) {
    appCorusCantoralV3808LimpiarDinamicos();
    appCorusCantoralIntegrarDinamicosV3808Base(data || {});
};

async function appCorusCantoralV3808RefrescarVista() {
    try {
        // Forzamos una lectura actual del coro para que los cantos recién
        // creados aparezcan aunque la pantalla tenga datos cacheados.
        const data = await obtenerDatosApp(true);
        appCorusCantoralIntegrarDinamicos(data || {});
        appCorusCantoralInicializar();
    } catch (error) {
        console.warn("No fue posible actualizar el Cantoral dinámico:", error);
    }
}

const appCorusMostrarSeccionV3808Base = mostrarSeccion;
mostrarSeccion = function(id) {
    const resultado = appCorusMostrarSeccionV3808Base(id);
    if (id === "cantos") {
        // La primera pintura usa lo ya disponible; después actualizamos
        // silenciosamente con el backend para no bloquear la navegación.
        setTimeout(() => appCorusCantoralV3808RefrescarVista(), 0);
    }
    return resultado;
};

console.log("✅ AppCorus V3.8.0.8 - Cantoral dinámico recarga cantos nuevos y respeta alcance por coro");


console.log("✅ AppCorus V3.8.0.9 - versión sincronizada en frontend y PWA");


// ======================================================
// APPCORUS V3.8.1.0 - CANTOS NUEVOS EN ESQUEMAS
// ======================================================
// El selector de Nuevo/Editar esquema nació usando únicamente
// obtenerArchivosCantos (archivos históricos de Drive). Desde esta
// versión se conserva ese catálogo y se le agregan los cantos actuales
// de Cantoral_App para que C166+ estén disponibles inmediatamente.

const v3810ObtenerArchivosCantosBase = v35ObtenerArchivosCantos;

function v3810NormalizarCantoEsquema(texto) {
    return normalizarTextoEsquema(String(texto || ""))
        .replace(/^c\d{3}\s*[-–—|:._·]*\s*/i, "")
        .replace(/\s+/g, " ")
        .trim();
}

function v3810CantoralVisibleEnCoro(item) {
    const alcance = String(item?.alcance || "GLOBAL").trim().toUpperCase();
    if (alcance !== "CORO") return true;

    const coroCanto = String(item?.idCoro || item?.id_coro || "").trim();
    const coroActual = String(obtenerIdCoroActual?.() || "").trim();

    return Boolean(coroCanto && coroActual && coroCanto === coroActual);
}

function v3810MezclarCantoralEnArchivos(datosArchivos, datosApp) {
    const base = datosArchivos && typeof datosArchivos === "object"
        ? { ...datosArchivos }
        : {};

    const archivos = Array.isArray(datosArchivos?.archivos)
        ? datosArchivos.archivos.map(item => ({ ...item }))
        : [];

    // V3.8.4.3: el selector de esquemas ya no depende de una sola carpeta
    // ni de un solo momento. Integramos el Cantoral ya enriquecido para que
    // un canto con varios momentos aparezca en cada uno de ellos.
    try {
        appCorusCantoralEnriquecerBase?.();
        appCorusCantoralIntegrarDinamicos?.(datosApp || {});
    } catch (error) {
        console.warn("No fue posible enriquecer el Cantoral para el esquema:", error);
    }

    const cantoral = (typeof APPCORUS_CANTORAL !== "undefined" && Array.isArray(APPCORUS_CANTORAL))
        ? APPCORUS_CANTORAL
        : (Array.isArray(datosApp?.cantoral) ? datosApp.cantoral : []);

    const existentes = new Set(
        archivos.map(item => {
            const momento = normalizarTextoEsquema(item?.momento || "");
            const nombre = v3810NormalizarCantoEsquema(item?.nombre || "");
            return `${momento}|${nombre}`;
        })
    );

    const listaValores = valor => {
        const baseValor = Array.isArray(valor)
            ? valor
            : String(valor || "").split(/\s*\|\s*|\s*;\s*/);
        const vistos = new Set();
        return baseValor.map(v => String(v || "").trim()).filter(v => {
            if (!v) return false;
            const clave = normalizarTextoEsquema(v);
            if (vistos.has(clave)) return false;
            vistos.add(clave);
            return true;
        });
    };

    cantoral.forEach(item => {
        if (!v3810CantoralVisibleEnCoro(item)) return;

        const codigo = String(item?.codigo || "").trim().toUpperCase();
        const titulo = String(item?.titulo || "").trim();
        const momentos = listaValores(item?.momentos?.length ? item.momentos : item?.momento);

        if (!codigo || !titulo || !momentos.length) return;

        momentos.forEach(momento => {
            const clave = `${normalizarTextoEsquema(momento)}|${v3810NormalizarCantoEsquema(titulo)}`;
            if (existentes.has(clave)) return;

            archivos.push({
                idArchivo: `cantoral:${codigo}`,
                nombre: titulo,
                momento,
                codigo,
                origen: "cantoral_app"
            });
            existentes.add(clave);
        });
    });

    archivos.sort((a, b) => {
        const momentoA = normalizarTextoEsquema(a?.momento || "");
        const momentoB = normalizarTextoEsquema(b?.momento || "");
        if (momentoA !== momentoB) return momentoA.localeCompare(momentoB, "es");
        return String(a?.nombre || "").localeCompare(String(b?.nombre || ""), "es", { sensitivity: "base" });
    });

    base.archivos = archivos;
    base.totalArchivos = archivos.length;
    return base;
}

v35ObtenerArchivosCantos = async function(forzar = false) {
    const datosArchivos = await v3810ObtenerArchivosCantosBase(forzar);

    try {
        // Siempre se solicita el Cantoral actual al abrir/editar un esquema.
        // Así un canto recién creado aparece sin esperar el TTL de Drive.
        const datosApp = await obtenerDatosApp(true);
        return v3810MezclarCantoralEnArchivos(datosArchivos, datosApp || {});
    } catch (error) {
        console.warn("No fue posible integrar Cantoral_App al selector de esquemas:", error);
        return datosArchivos;
    }
};

console.log("✅ AppCorus V3.8.1.0 - cantos nuevos de Cantoral_App disponibles en Nuevo/Editar esquema");


// ======================================================
// APPCORUS V3.8.1.1 - GESTIÓN COMPLETA DEL CANTORAL
// Editar/eliminar cantos dinámicos + UX de captura + navegación al índice.
// ======================================================

function appCorusCantoralV3811InyectarEstilos() {
    if (document.getElementById("appcorusCantoralV3811Styles")) return;
    const style = document.createElement("style");
    style.id = "appcorusCantoralV3811Styles";
    style.textContent = `
        .appcorus-cantoral-admin-v3811{max-width:980px;margin:0 auto;padding:4px 0 28px}
        .appcorus-cantoral-admin-v3811 .v3811-admin-top{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:18px}
        .appcorus-cantoral-admin-v3811 .v3811-admin-top h2{margin:6px 0 4px;font-size:clamp(1.55rem,3vw,2rem);color:#D70000}
        .appcorus-cantoral-admin-v3811 .v3811-admin-top p{margin:0;color:#756A6D;line-height:1.45}
        .v3811-admin-nav{display:flex;gap:8px;flex-wrap:wrap}
        .v3811-btn{min-height:44px;border-radius:12px;border:1px solid #E4CFCF;background:#fff;color:#D70000;padding:10px 14px;font-weight:700;cursor:pointer}
        .v3811-btn:hover{background:#FFFAFA}.v3811-btn.primary{background:#D70000;color:#fff;border-color:#D70000}.v3811-btn.danger{background:#fff3f3;color:#b42318;border-color:#f6b7b2}
        .v3811-form-card{background:#fff;border:1px solid #EADADA;border-radius:20px;padding:22px;box-shadow:0 12px 30px rgba(38,71,110,.08);margin-bottom:16px}
        .v3811-form-card h3{margin:0 0 4px;color:#D70000;font-size:1.08rem}.v3811-form-card>p{margin:0 0 18px;color:#83767A;font-size:.92rem}
        .v3811-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}.v3811-form-grid.one{grid-template-columns:1fr}
        .v3811-field{display:flex;flex-direction:column;gap:7px}.v3811-field>span{font-weight:750;color:#344054}.v3811-field b{font-size:.72rem;color:#b42318;margin-left:5px}.v3811-field em{font-size:.75rem;color:#756A6D;font-style:normal;margin-left:5px}
        .v3811-field input,.v3811-field select,.v3811-field textarea{width:100%;box-sizing:border-box;border:1px solid #E4CFCF;border-radius:12px;background:#fff;padding:12px 13px;font:inherit;color:#1f2937;outline:none;transition:border-color .15s,box-shadow .15s}
        .v3811-field textarea{min-height:300px;resize:vertical;line-height:1.55;font-family:ui-monospace,SFMono-Regular,Consolas,monospace}
        .v3811-field input:focus,.v3811-field select:focus,.v3811-field textarea:focus{border-color:#D70000;box-shadow:0 0 0 3px rgba(169,0,0,.13)}
        .v3811-field small{color:#756A6D}.v3811-field small.admin-canto-error{color:#b42318;min-height:1em}
        .v3811-code-card{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-radius:14px;background:#FFFAFA;border:1px solid #EADADA}.v3811-code-card span{color:#756A6D}.v3811-code-card strong{color:#D70000;font-size:1.05rem}
        .v3811-form-actions{position:sticky;bottom:74px;z-index:8;display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;padding:13px 0 0;margin-top:18px;background:linear-gradient(to bottom,rgba(255,255,255,0),#fff 24%)}
        .v3811-success{padding:14px 16px;border-radius:14px;background:#ecfdf3;border:1px solid #abefc6;color:#067647;margin:14px 0}.v3811-success strong{display:block;margin-bottom:3px}
        .cantoral-acciones-canto .v3811-btn{min-height:38px;padding:8px 12px}
        .v3811-canto-admin-tools{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 14px}
        @media(max-width:720px){
            .appcorus-cantoral-admin-v3811{padding:0 2px 24px}.appcorus-cantoral-admin-v3811 .v3811-admin-top{flex-direction:column}.v3811-admin-nav{width:100%}.v3811-admin-nav .v3811-btn{flex:1 1 auto}
            .v3811-form-card{padding:16px;border-radius:16px}.v3811-form-grid{grid-template-columns:1fr}.v3811-form-actions{bottom:68px}.v3811-form-actions .v3811-btn{flex:1 1 100%}.v3811-field textarea{min-height:240px}
        }
    `;
    document.head.appendChild(style);
}

function appCorusCantoralV3812ContextoAdmin() {
    // La sesión vigente es la fuente de verdad. Esto evita usar adminUsuario
    // obsoleto después de restaurar sesión o cambiar de contexto como Superadmin.
    const sesion = typeof appCorusV38SincronizarGlobals === "function"
        ? appCorusV38SincronizarGlobals()
        : (typeof appCorusV38LeerSesion === "function" ? appCorusV38LeerSesion() : null);

    const usuario = sesion?.usuario || appCorusUsuarioActual || adminUsuario || null;
    const credential = sesion?.sessionToken || adminCredential || "";

    if (usuario && credential) {
        appCorusUsuarioActual = usuario;
        adminUsuario = usuario;
        adminCredential = credential;
    }

    return { sesion, usuario, credential };
}

function appCorusCantoralV3811EsGeneral(usuario = null) {
    const actual = usuario || appCorusCantoralV3812ContextoAdmin().usuario || {};
    const perfil = String(actual?.perfil || "").trim().toUpperCase();
    if (perfil === "COORDINADOR_GENERAL") return true;
    if (appCorusV3801EsSuper(actual)) return false;
    return esAdministradorGeneral(actual);
}

function appCorusCantoralV3811PuedeGestionar(canto) {
    if (!canto || String(canto.origen || "").toLowerCase() !== "app") return false;

    const { usuario, credential } = appCorusCantoralV3812ContextoAdmin();
    if (!usuario || !credential) return false;

    // Superadministrador: control total sobre cualquier canto dinámico.
    if (appCorusV3801EsSuper(usuario)) return true;

    const alcance = String(canto.alcance || "").trim().toUpperCase();
    const idCoroCanto = String(canto.idCoro || canto.id_coro || "").trim().toUpperCase();
    const idCoroUsuario = String(usuario.idCoro || "").trim().toUpperCase();

    // Coordinador General: administra únicamente el Cantoral GLOBAL.
    if (appCorusCantoralV3811EsGeneral(usuario)) {
        return alcance === "GLOBAL";
    }

    // Coordinador de coro: administra únicamente cantos de su propio coro.
    return alcance === "CORO" && Boolean(idCoroUsuario) && idCoroCanto === idCoroUsuario;
}

async function appCorusCantoralV3811IrIndice() {
    try {
        appCorusCantoralActualizarUrl("");
        appCorusCantoralDeepLinkAtendido = "";
        appCorusCantoralCodigoActual = "";
        invalidarDatosApp();
        const data = await obtenerDatosApp(true);
        mostrarSeccion("cantos");
        appCorusBibliotecaMostrar("cantos");
        renderizarCantos(data || {});
        const panel = document.getElementById("cantoralPanelIndice");
        const visor = document.getElementById("cantoralVisor");
        if (panel) panel.hidden = false;
        if (visor) visor.hidden = true;
        panel?.scrollIntoView({behavior:"smooth",block:"start"});
    } catch(error) {
        console.error("No fue posible volver al índice del Cantoral:", error);
        mostrarSeccion("cantos");
        appCorusBibliotecaMostrar("cantos");
    }
}

function appCorusCantoralV3811Formulario(canto = null) {
    appCorusCantoralV3811InyectarEstilos();
    const modoEditar = Boolean(canto && canto.origen === "app");
    const { usuario } = appCorusCantoralV3812ContextoAdmin();
    const esSuper = appCorusV3801EsSuper(usuario || {});
    const general = appCorusCantoralV3811EsGeneral(usuario);
    const destino = general
        ? "Cantoral General · visible para todos los coros"
        : (esSuper ? "Cantoral · Superadministración" : `Cantoral de ${usuario?.nombreCoro || "tu coro"}`);
    const titulo = modoEditar ? `Editar ${canto.codigo}` : "Agregar canto";
    const codigo = modoEditar ? canto.codigo : "Automático";

    return `
      <div class="admin-eventos admin-cantoral appcorus-cantoral-admin-v3811">
        <div class="v3811-admin-top">
          <div>
            <h2>🎵 ${escaparHtml(titulo)}</h2>
            <p>${escaparHtml(destino)}. ${modoEditar ? "Actualiza únicamente lo necesario." : "El código se asigna automáticamente al guardar."}</p>
          </div>
          <div class="v3811-admin-nav">
            <button id="v3811CantoralIndice" type="button" class="v3811-btn">← Índice</button>
            <button id="adminCantoCancelarTop" type="button" class="v3811-btn">Cancelar</button>
            ${modoEditar ? `<button id="adminCantoEliminarTop" type="button" class="v3811-btn danger">🗑 Eliminar</button>` : ""}
            <button id="adminCantoGuardarTop" form="formAdminCanto" type="submit" class="v3811-btn primary">${modoEditar ? "Guardar cambios" : "Guardar canto"}</button>
            ${modoEditar ? `<button id="v3811CantoralNuevo" type="button" class="v3811-btn">＋ Nuevo canto</button>` : ""}
          </div>
        </div>

        <form id="formAdminCanto" class="v3811-canto-form" data-modo="${modoEditar ? "editar" : "crear"}" data-codigo="${escaparHtml(modoEditar ? canto.codigo : "")}" novalidate>
          <section class="v3811-form-card">
            <h3>1. Identificación</h3><p>Nombre y código del canto.</p>
            <div class="v3811-code-card"><span>Código</span><strong>${escaparHtml(codigo)}</strong></div>
            <div class="v3811-form-grid one" style="margin-top:16px">
              <label class="v3811-field"><span>Título <b>Obligatorio</b></span><input id="adminCantoTitulo" type="text" maxlength="160" autocomplete="off" value="${escaparHtml(canto?.titulo || "")}" placeholder="Ej. Pescador de hombres"><small class="admin-canto-error" id="adminCantoTituloError"></small></label>
            </div>
          </section>

          <section class="v3811-form-card">
            <h3>2. Clasificación</h3><p>Ayuda a encontrar el canto y a mostrarlo en el momento correcto del esquema.</p>
            <div class="v3811-form-grid">
              <label class="v3811-field"><span>Tiempo litúrgico <b>Obligatorio</b></span><select id="adminCantoTiempo"><option value="">Selecciona</option>${appCorusCantoralOpciones(APPCORUS_CANTORAL_TIEMPOS,canto?.tiempo || "")}</select><small class="admin-canto-error" id="adminCantoTiempoError"></small></label>
              <label class="v3811-field"><span>Momento de la misa <b>Obligatorio</b></span><select id="adminCantoMomento"><option value="">Selecciona</option>${appCorusCantoralOpciones(APPCORUS_CANTORAL_MOMENTOS_ALTA,(canto?.momentos || [])[0] || "")}</select><small class="admin-canto-error" id="adminCantoMomentoError"></small></label>
            </div>
            <div class="v3811-form-grid one" style="margin-top:16px">
              <label class="v3811-field"><span>También es <em>Opcional</em></span><select id="adminCantoClasificacion">${appCorusCantoralOpciones(APPCORUS_CANTORAL_CLASIFICACIONES,canto?.clasificacion || "Ninguna")}</select><small>Alabanza, Adoración, Mariano, Espíritu Santo, etc.</small></label>
            </div>
          </section>

          <section class="v3811-form-card">
            <h3>3. Letra y acordes</h3><p>Conserva saltos de línea y acordes tal como deben verse para los músicos.</p>
            <label class="v3811-field"><span>Letra y acordes <b>Obligatorio</b></span><textarea id="adminCantoLetra" placeholder="Pega aquí la letra y los acordes...">${escaparHtml(canto?.letra || "")}</textarea><small class="admin-canto-error" id="adminCantoLetraError"></small></label>
          </section>

          <section class="v3811-form-card">
            <h3>4. Multimedia</h3><p>El video es opcional y puede agregarse después.</p>
            <label class="v3811-field"><span>Video de YouTube <em>Opcional</em></span><input id="adminCantoVideo" type="url" inputmode="url" value="${escaparHtml(canto?.urlVideo || "")}" placeholder="https://youtu.be/..."><small class="admin-canto-error" id="adminCantoVideoError"></small></label>
            <div id="adminCantoMensaje" class="admin-canto-mensaje" hidden></div>
            <div class="v3811-form-actions">
              <button id="adminCantoCancelar" type="button" class="v3811-btn">Cancelar</button>
              ${modoEditar ? `<button id="adminCantoEliminarForm" type="button" class="v3811-btn danger">🗑 Eliminar canto</button>` : ""}
              <button id="adminCantoGuardar" type="submit" class="v3811-btn primary">${modoEditar ? "Guardar cambios" : "Guardar canto"}</button>
            </div>
          </section>
        </form>
      </div>`;
}

// Sustituye el formulario anterior por una captura más clara y permite edición.
abrirAdminCantoral = async function(codigoEditar = "") {
    const contexto = appCorusCantoralV3812ContextoAdmin();
    if (!contexto.usuario || !contexto.credential || !appCorusV38EsAdmin(contexto.usuario)) { abrirAccesoAdministracion(); return; }
    let canto = null;
    const codigo = String(codigoEditar || "").trim().toUpperCase();
    if (codigo) {
        try {
            invalidarDatosApp();
            const data = await obtenerDatosApp(true);
            appCorusCantoralEnriquecerBase();
            appCorusCantoralIntegrarDinamicos(data || {});
            canto = APPCORUS_CANTORAL.find(x => String(x.codigo || "").toUpperCase() === codigo) || null;
        } catch(error) { console.warn("No fue posible refrescar el canto antes de editar:", error); }
        if (!canto || !appCorusCantoralV3811PuedeGestionar(canto)) {
            alert("No tienes permiso para editar este canto.");
            return;
        }
    }

    mostrarSeccion("administracion");
    const seccion = document.getElementById("administracion");
    if (!seccion) return;
    seccion.innerHTML = appCorusCantoralV3811Formulario(canto);
    document.getElementById("v3811CantoralIndice")?.addEventListener("click", appCorusCantoralV3811IrIndice);
    document.getElementById("adminCantoCancelar")?.addEventListener("click", appCorusCantoralV3811IrIndice);
    document.getElementById("adminCantoCancelarTop")?.addEventListener("click", appCorusCantoralV3811IrIndice);
    document.getElementById("v3811CantoralNuevo")?.addEventListener("click", () => abrirAdminCantoral());
    document.getElementById("adminCantoEliminarTop")?.addEventListener("click", () => canto && appCorusCantoralV3811Eliminar(canto.codigo));
    document.getElementById("adminCantoEliminarForm")?.addEventListener("click", () => canto && appCorusCantoralV3811Eliminar(canto.codigo));
    document.getElementById("formAdminCanto")?.addEventListener("submit", appCorusCantoralV3811Guardar);
};

async function appCorusCantoralV3811Guardar(event) {
    event.preventDefault();
    const contexto = appCorusCantoralV3812ContextoAdmin();
    if (!contexto.usuario || !contexto.credential) { abrirAccesoAdministracion(); return; }
    const form = event.currentTarget;
    const modoEditar = form?.dataset?.modo === "editar";
    const codigo = String(form?.dataset?.codigo || "").trim().toUpperCase();
    const titulo = String(document.getElementById("adminCantoTitulo")?.value || "").trim();
    const tiempo = String(document.getElementById("adminCantoTiempo")?.value || "").trim();
    const momento = String(document.getElementById("adminCantoMomento")?.value || "").trim();
    const clasificacion = String(document.getElementById("adminCantoClasificacion")?.value || "Ninguna").trim();
    const letra = String(document.getElementById("adminCantoLetra")?.value || "").trim();
    const urlVideo = String(document.getElementById("adminCantoVideo")?.value || "").trim();
    ["adminCantoTitulo","adminCantoTiempo","adminCantoMomento","adminCantoLetra","adminCantoVideo"].forEach(id => appCorusCantoralErrorCampo(id, ""));
    let primero = null;
    if (!titulo) { appCorusCantoralErrorCampo("adminCantoTitulo","Escribe el título del canto."); primero ||= "adminCantoTitulo"; }
    if (!tiempo) { appCorusCantoralErrorCampo("adminCantoTiempo","Selecciona el tiempo litúrgico."); primero ||= "adminCantoTiempo"; }
    if (!momento) { appCorusCantoralErrorCampo("adminCantoMomento","Selecciona el momento de la misa."); primero ||= "adminCantoMomento"; }
    if (!letra) { appCorusCantoralErrorCampo("adminCantoLetra","Pega la letra y los acordes del canto."); primero ||= "adminCantoLetra"; }
    if (!appCorusCantoralYoutubeValido(urlVideo)) { appCorusCantoralErrorCampo("adminCantoVideo","Pega un enlace válido de YouTube o déjalo vacío."); primero ||= "adminCantoVideo"; }
    if (primero) { document.getElementById(primero)?.focus(); document.getElementById(primero)?.scrollIntoView({behavior:"smooth",block:"center"}); return; }

    const boton = document.getElementById("adminCantoGuardar");
    const mensaje = document.getElementById("adminCantoMensaje");
    if (boton) { boton.disabled = true; boton.textContent = modoEditar ? "Guardando cambios..." : "Guardando..."; }
    try {
        const respuesta = await fetch(URL_API,{method:"POST",cache:"no-store",body:JSON.stringify({
            accion: modoEditar ? "editarCantoCantoral" : "crearCantoCantoral",
            credential:contexto.credential,
            canto:{ codigo, titulo, tiempo, momento, clasificacion, letra, urlVideo }
        })});
        const resultado = await respuesta.json();
        if (!resultado.ok) throw new Error(resultado.error || "No fue posible guardar el canto.");
        const codigoResultado = String(resultado.codigo || codigo || "").trim().toUpperCase();
        if (mensaje) {
            mensaje.hidden = false;
            mensaje.className = "admin-canto-mensaje v3811-success";
            mensaje.innerHTML = `<strong>✓ ${escaparHtml(codigoResultado)} ${modoEditar ? "actualizado" : "guardado"} correctamente.</strong><span>¿Qué quieres hacer ahora?</span><div class="v3811-canto-admin-tools"><button type="button" id="v3811VerGuardado" class="v3811-btn">Ver canto</button><button type="button" id="v3930AgregarAudioGuardado" class="v3811-btn">Gestionar audio</button><button type="button" id="v3811OtroCanto" class="v3811-btn primary">＋ Agregar otro canto</button><button type="button" id="v3811IndiceGuardado" class="v3811-btn">Ver índice</button></div>`;
        }
        invalidarDatosApp();
        await obtenerDatosApp(true);
        document.getElementById("v3811VerGuardado")?.addEventListener("click", async () => {
            await appCorusCantoralV3811IrIndice();
            setTimeout(() => appCorusCantoralAbrir(codigoResultado),120);
        });
        document.getElementById("v3811OtroCanto")?.addEventListener("click", () => abrirAdminCantoral());
        document.getElementById("v3811IndiceGuardado")?.addEventListener("click", appCorusCantoralV3811IrIndice);
    } catch(error) {
        console.error("Error guardando canto:", error);
        if (mensaje) { mensaje.hidden=false; mensaje.className="admin-canto-mensaje error"; mensaje.textContent=error.message || "No fue posible guardar el canto."; }
    } finally {
        if (boton) { boton.disabled=false; boton.textContent=modoEditar ? "Guardar cambios" : "Guardar canto"; }
    }
}

async function appCorusCantoralV3811Eliminar(codigo) {
    const contexto = appCorusCantoralV3812ContextoAdmin();
    if (!contexto.usuario || !contexto.credential) { abrirAccesoAdministracion(); return; }
    const canto = APPCORUS_CANTORAL.find(x => String(x.codigo || "").toUpperCase() === String(codigo || "").toUpperCase());
    if (!canto || !appCorusCantoralV3811PuedeGestionar(canto)) { alert("No tienes permiso para eliminar este canto."); return; }
    if (!window.confirm(`¿Eliminar ${canto.codigo} · ${canto.titulo}?\n\nSe quitará del Cantoral y de los esquemas nuevos. Los esquemas históricos conservarán el nombre del canto.`)) return;
    try {
        const respuesta = await fetch(URL_API,{method:"POST",cache:"no-store",body:JSON.stringify({accion:"eliminarCantoCantoral",credential:contexto.credential,codigo:canto.codigo})});
        const resultado = await respuesta.json();
        if (!resultado.ok) throw new Error(resultado.error || "No fue posible eliminar el canto.");
        invalidarDatosApp();
        await appCorusCantoralV3811IrIndice();
    } catch(error) {
        console.error("Error eliminando canto:", error);
        alert(error.message || "No fue posible eliminar el canto.");
    }
}

// Añade gestión contextual al visor sin tocar los cantos históricos del PDF.
const appCorusCantoralAbrirV3811Base = appCorusCantoralAbrir;
appCorusCantoralAbrir = function(codigo) {
    appCorusCantoralAbrirV3811Base(codigo);
    appCorusCantoralV3811InyectarEstilos();
    const canto = APPCORUS_CANTORAL.find(x => String(x.codigo || "").toUpperCase() === String(codigo || "").toUpperCase());
    const acciones = document.querySelector("#cantoralVisor .cantoral-acciones-canto");
    if (!acciones || !appCorusCantoralEsAdminActivo()) return;

    if (!document.getElementById("v3811NuevoDesdeVisor")) {
        const nuevo = document.createElement("button");
        nuevo.id="v3811NuevoDesdeVisor"; nuevo.type="button"; nuevo.className="v3811-btn primary"; nuevo.textContent="＋ Nuevo canto";
        nuevo.addEventListener("click",()=>abrirAdminCantoral()); acciones.appendChild(nuevo);
    }
    if (appCorusCantoralV3811PuedeGestionar(canto)) {
        const editar=document.createElement("button"); editar.type="button"; editar.className="v3811-btn"; editar.textContent="✏️ Editar"; editar.addEventListener("click",()=>abrirAdminCantoral(canto.codigo)); acciones.appendChild(editar);
        const eliminar=document.createElement("button"); eliminar.type="button"; eliminar.className="v3811-btn danger"; eliminar.textContent="🗑 Eliminar"; eliminar.addEventListener("click",()=>appCorusCantoralV3811Eliminar(canto.codigo)); acciones.appendChild(eliminar);
    }
};

// V3.8.1.3: el estado administrativo del Cantoral usa siempre la sesión vigente.
appCorusCantoralEsAdminActivo = function() {
    const { usuario, credential } = appCorusCantoralV3812ContextoAdmin();
    return Boolean(usuario && credential && appCorus3949EsAdmin());
};

console.log("✅ AppCorus V3.8.1.3 - permisos Cantoral sincronizados para Coordinador, General y Superadmin");


// ======================================================
// APPCORUS V3.8.1.3 - CANTORAL ADMIN + IMPRESIÓN
// ======================================================
// - Los cantos históricos C001-C165 conservan siempre su página del PDF.
// - Coordinadores pueden crear una personalización para su coro.
// - Coordinador General administra la personalización GLOBAL.
// - Superadministrador puede gestionar cualquier personalización visible.
// - Imprimir un canto histórico imprime UNA sola página del PDF.
// - El índice permite abrir el PDF completo para imprimir el cantoral físico.
// ======================================================

const appCorusCantoralHistoricoBaseV3813 = new Map(
    APPCORUS_CANTORAL
        .filter(canto => Number(canto?.paginaPdf || 0) > 0)
        .map(canto => [
            String(canto.codigo || "").trim().toUpperCase(),
            JSON.parse(JSON.stringify(canto))
        ])
);

function appCorusCantoralV3813EsHistorico(canto) {
    const codigo = String(canto?.codigo || canto || "").trim().toUpperCase();
    return appCorusCantoralHistoricoBaseV3813.has(codigo);
}

function appCorusCantoralV3813RestaurarBaseEnMemoria() {
    for (let indice = APPCORUS_CANTORAL.length - 1; indice >= 0; indice -= 1) {
        const canto = APPCORUS_CANTORAL[indice];
        if (String(canto?.origen || "").toLowerCase() === "app") {
            APPCORUS_CANTORAL.splice(indice, 1);
        }
    }

    appCorusCantoralHistoricoBaseV3813.forEach((original, codigo) => {
        const actual = APPCORUS_CANTORAL.find(
            canto => String(canto.codigo || "").trim().toUpperCase() === codigo
        );
        if (actual) {
            Object.keys(actual).forEach(clave => delete actual[clave]);
            Object.assign(actual, JSON.parse(JSON.stringify(original)));
        }
    });

    if (appCorusCantoralDinamicos?.clear) {
        appCorusCantoralDinamicos.clear();
    }
}

appCorusCantoralV3808LimpiarDinamicos = function() {
    appCorusCantoralV3813RestaurarBaseEnMemoria();
};

const appCorusCantoralIntegrarDinamicosV3813Base = appCorusCantoralIntegrarDinamicos;
appCorusCantoralIntegrarDinamicos = function(data) {
    appCorusCantoralIntegrarDinamicosV3813Base(data || {});

    const lista = Array.isArray(data?.cantoral) ? data.cantoral : [];

    lista.forEach(item => {
        const codigo = String(item?.codigo || "").trim().toUpperCase();
        const original = appCorusCantoralHistoricoBaseV3813.get(codigo);
        if (!original) return;

        const canto = APPCORUS_CANTORAL.find(
            actual => String(actual.codigo || "").trim().toUpperCase() === codigo
        );
        if (!canto) return;

        canto.pagina = original.pagina;
        canto.paginaPdf = original.paginaPdf;
        canto.origen = "pdf";
        canto.sobrescrituraCantoral = true;
        canto.alcance = String(item.alcance || "").trim().toUpperCase();
        canto.idCoro = String(item.idCoro || "").trim().toUpperCase();
    });
};

appCorusCantoralV3811PuedeGestionar = function(canto) {
    if (!canto) return false;

    const { usuario, credential } = appCorusCantoralV3812ContextoAdmin();
    if (!usuario || !credential || !appCorus3949EsAdmin()) return false;

    if (appCorusCantoralV3813EsHistorico(canto)) {
        return true;
    }

    // El superadministrador autenticado puede editar cualquier canto del índice,
    // incluso si el origen no está informado. El backend conserva su autorización.
    if (appCorusV3801EsSuper(usuario)) return true;

    if (String(canto.origen || "").toLowerCase() !== "app") return false;

    const alcance = String(canto.alcance || "").trim().toUpperCase();
    const idCoroCanto = String(canto.idCoro || canto.id_coro || "").trim().toUpperCase();
    const idCoroUsuario = String(usuario.idCoro || "").trim().toUpperCase();

    if (appCorusCantoralV3811EsGeneral(usuario)) {
        return alcance === "GLOBAL";
    }

    return alcance === "CORO" && Boolean(idCoroUsuario) && idCoroCanto === idCoroUsuario;
};

function appCorusCantoralV3813PuedeRestaurarHistorico(canto) {
    if (!appCorusCantoralV3813EsHistorico(canto) || !canto?.sobrescrituraCantoral) {
        return false;
    }

    const { usuario } = appCorusCantoralV3812ContextoAdmin();
    if (!usuario || !appCorus3949EsAdmin()) return false;

    const alcance = String(canto.alcance || "").trim().toUpperCase();
    const idCoroCanto = String(canto.idCoro || "").trim().toUpperCase();

    if (appCorusV3801EsSuper(usuario)) {
        return alcance === "GLOBAL" || alcance === "CORO";
    }

    if (appCorusCantoralV3811EsGeneral(usuario)) {
        return alcance === "GLOBAL";
    }

    return alcance === "CORO" &&
        idCoroCanto === String(usuario.idCoro || "").trim().toUpperCase();
}

appCorusCantoralV3811Formulario = function(canto = null) {
    appCorusCantoralV3811InyectarEstilos();

    const modoEditar = Boolean(canto && canto.codigo);
    const esHistorico = modoEditar && appCorusCantoralV3813EsHistorico(canto);
    const puedeRestaurar = esHistorico && appCorusCantoralV3813PuedeRestaurarHistorico(canto);
    const { usuario } = appCorusCantoralV3812ContextoAdmin();
    const esSuper = appCorusV3801EsSuper(usuario || {});
    const general = appCorusCantoralV3811EsGeneral(usuario);

    const destino = esSuper
        ? "Cantoral · Superadministración"
        : general
            ? "Cantoral General · visible para todos los coros"
            : `Cantoral de ${usuario?.nombreCoro || "tu coro"}`;

    const titulo = modoEditar ? `Editar ${canto.codigo}` : "Agregar canto";
    const codigo = modoEditar ? canto.codigo : "Automático";
    const tiempoSeleccionado = (canto?.tiempos || [])[0] || canto?.tiempo || "";
    const momentoSeleccionado = (canto?.momentos || [])[0] || canto?.momento || "";
    const textoEliminar = esHistorico ? "↩ Restaurar original" : "🗑 Eliminar canto";

    return `
      <div class="admin-eventos admin-cantoral appcorus-cantoral-admin-v3811">
        <div class="v3811-admin-top">
          <div>
            <h2>🎵 ${escaparHtml(titulo)}</h2>
            <p>${escaparHtml(destino)}. ${
                esHistorico
                    ? "La hoja original del PDF se conserva; aquí modificas su ficha de AppCorus."
                    : modoEditar
                        ? "Actualiza únicamente lo necesario."
                        : "El código se asigna automáticamente al guardar."
            }</p>
          </div>
          <div class="v3811-admin-nav">
            <button id="v3811CantoralIndice" type="button" class="v3811-btn">← Índice</button>
            <button id="adminCantoCancelarTop" type="button" class="v3811-btn">Cancelar</button>
            ${puedeRestaurar ? `<button id="adminCantoEliminarTop" type="button" class="v3811-btn danger">${textoEliminar}</button>` : ""}
            ${modoEditar && !esHistorico ? `<button id="adminCantoEliminarTop" type="button" class="v3811-btn danger">${textoEliminar}</button>` : ""}
            <button id="adminCantoGuardarTop" form="formAdminCanto" type="submit" class="v3811-btn primary">${modoEditar ? "Guardar cambios" : "Guardar canto"}</button>
            ${modoEditar ? `<button id="v3811CantoralNuevo" type="button" class="v3811-btn">＋ Nuevo canto</button>` : ""}
          </div>
        </div>

        <form
          id="formAdminCanto"
          class="v3811-canto-form"
          data-modo="${modoEditar ? "editar" : "crear"}"
          data-codigo="${escaparHtml(modoEditar ? canto.codigo : "")}"
          data-historico="${esHistorico ? "1" : "0"}"
          data-alcance="${escaparHtml(canto?.alcance || "")}"
          data-id-coro="${escaparHtml(canto?.idCoro || "")}"
          novalidate>

          <section class="v3811-form-card">
            <h3>1. Identificación</h3>
            <p>Nombre y código del canto.</p>
            <div class="v3811-code-card"><span>Código</span><strong>${escaparHtml(codigo)}</strong></div>
            <div class="v3811-form-grid one" style="margin-top:16px">
              <label class="v3811-field">
                <span>Título <b>Obligatorio</b></span>
                <input id="adminCantoTitulo" type="text" maxlength="160" autocomplete="off" value="${escaparHtml(canto?.titulo || "")}" placeholder="Ej. Pescador de hombres">
                <small class="admin-canto-error" id="adminCantoTituloError"></small>
              </label>
            </div>
          </section>

          <section class="v3811-form-card">
            <h3>2. Clasificación</h3>
            <p>Ayuda a encontrar el canto y a mostrarlo en el momento correcto del esquema.</p>
            <div class="v3811-form-grid">
              <label class="v3811-field">
                <span>Tiempo litúrgico <b>Obligatorio</b></span>
                <select id="adminCantoTiempo"><option value="">Selecciona</option>${appCorusCantoralOpciones(APPCORUS_CANTORAL_TIEMPOS,tiempoSeleccionado)}</select>
                <small class="admin-canto-error" id="adminCantoTiempoError"></small>
              </label>
              <label class="v3811-field">
                <span>Momento de la misa <b>Obligatorio</b></span>
                <select id="adminCantoMomento"><option value="">Selecciona</option>${appCorusCantoralOpciones(APPCORUS_CANTORAL_MOMENTOS_ALTA,momentoSeleccionado)}</select>
                <small class="admin-canto-error" id="adminCantoMomentoError"></small>
              </label>
            </div>
            <div class="v3811-form-grid one" style="margin-top:16px">
              <label class="v3811-field">
                <span>También es <em>Opcional</em></span>
                <select id="adminCantoClasificacion">${appCorusCantoralOpciones(APPCORUS_CANTORAL_CLASIFICACIONES,canto?.clasificacion || "Ninguna")}</select>
                <small>Alabanza, Adoración, Mariano, Espíritu Santo, etc.</small>
              </label>
            </div>
          </section>

          <section class="v3811-form-card">
            <h3>3. Letra y acordes</h3>
            <p>${
                esHistorico
                    ? "Opcional para cantos históricos: la hoja visible e impresa seguirá siendo la página original del PDF."
                    : "Conserva saltos de línea y acordes tal como deben verse para los músicos."
            }</p>
            <label class="v3811-field">
              <span>Letra y acordes ${esHistorico ? "<em>Opcional</em>" : "<b>Obligatorio</b>"}</span>
              <textarea id="adminCantoLetra" placeholder="Pega aquí la letra y los acordes...">${escaparHtml(canto?.letra || "")}</textarea>
              <small class="admin-canto-error" id="adminCantoLetraError"></small>
            </label>
          </section>

          <section class="v3811-form-card">
            <h3>4. Multimedia</h3>
            <p>El video es opcional y puede agregarse después.</p>
            <label class="v3811-field">
              <span>Video de YouTube <em>Opcional</em></span>
              <input id="adminCantoVideo" type="url" inputmode="url" value="${escaparHtml(canto?.urlVideo || "")}" placeholder="https://youtu.be/...">
              <small class="admin-canto-error" id="adminCantoVideoError"></small>
            </label>
            <div id="adminCantoMensaje" class="admin-canto-mensaje" hidden></div>
            <div class="v3811-form-actions">
              <button id="adminCantoCancelar" type="button" class="v3811-btn">Cancelar</button>
              ${puedeRestaurar ? `<button id="adminCantoEliminarForm" type="button" class="v3811-btn danger">${textoEliminar}</button>` : ""}
              ${modoEditar && !esHistorico ? `<button id="adminCantoEliminarForm" type="button" class="v3811-btn danger">${textoEliminar}</button>` : ""}
              <button id="adminCantoGuardar" type="submit" class="v3811-btn primary">${modoEditar ? "Guardar cambios" : "Guardar canto"}</button>
            </div>
          </section>
        </form>
      </div>`;
};

abrirAdminCantoral = async function(codigoEditar = "") {
    const contexto = appCorusCantoralV3812ContextoAdmin();

    if (!contexto.usuario || !contexto.credential || !appCorus3949EsAdmin()) {
        abrirAccesoAdministracion();
        return;
    }

    const sesionInicio=appCorusV38LeerSesion();
    let canto = null;
    const codigo = String(codigoEditar || "").trim().toUpperCase();

    if (codigo) {
        try {
            invalidarDatosApp();
            const data = await obtenerDatosApp(true);
            appCorusCantoralEnriquecerBase();
            appCorusCantoralIntegrarDinamicos(data || {});
            canto = APPCORUS_CANTORAL.find(
                item => String(item.codigo || "").trim().toUpperCase() === codigo
            ) || null;
        } catch(error) {
            console.warn("No fue posible refrescar el canto antes de editar:", error);
        }

        if (!canto || !appCorusCantoralV3811PuedeGestionar(canto)) {
            alert("No tienes permiso para editar este canto.");
            return;
        }
    }

    const sesionActual=appCorusV38LeerSesion();
    if(!appCorus3949EsAdmin(sesionActual)||sesionInicio.sessionToken!==sesionActual.sessionToken||appCorus3949Coro(sesionInicio)!==appCorus3949Coro(sesionActual))return;
    if(!appCorus3949AbrirContexto("cantos","cantoral","directo"))return;

    const seccion = document.getElementById("administracion");
    if (!seccion) return;

    seccion.innerHTML = appCorusCantoralV3811Formulario(canto);

    document.getElementById("v3811CantoralIndice")?.addEventListener("click", appCorusCantoralV3811IrIndice);
    document.getElementById("adminCantoCancelar")?.addEventListener("click", appCorusCantoralV3811IrIndice);
    document.getElementById("adminCantoCancelarTop")?.addEventListener("click", appCorusCantoralV3811IrIndice);
    document.getElementById("v3811CantoralNuevo")?.addEventListener("click", () => abrirAdminCantoral());
    document.getElementById("adminCantoEliminarTop")?.addEventListener("click", () => canto && appCorusCantoralV3811Eliminar(canto.codigo));
    document.getElementById("adminCantoEliminarForm")?.addEventListener("click", () => canto && appCorusCantoralV3811Eliminar(canto.codigo));
    document.getElementById("formAdminCanto")?.addEventListener("submit", appCorusCantoralV3811Guardar);
};

appCorusCantoralV3811Guardar = async function(event) {
    event.preventDefault();

    const contexto = appCorusCantoralV3812ContextoAdmin();
    if (!contexto.usuario || !contexto.credential) {
        abrirAccesoAdministracion();
        return;
    }

    const form = event.currentTarget;
    const modoEditar = form?.dataset?.modo === "editar";
    const esHistorico = form?.dataset?.historico === "1";
    const codigo = String(form?.dataset?.codigo || "").trim().toUpperCase();
    const alcanceObjetivo = String(form?.dataset?.alcance || "").trim().toUpperCase();
    const idCoroObjetivo = String(form?.dataset?.idCoro || "").trim().toUpperCase();
    const titulo = String(document.getElementById("adminCantoTitulo")?.value || "").trim();
    const tiempo = String(document.getElementById("adminCantoTiempo")?.value || "").trim();
    const momento = String(document.getElementById("adminCantoMomento")?.value || "").trim();
    const clasificacion = String(document.getElementById("adminCantoClasificacion")?.value || "Ninguna").trim();
    const letra = String(document.getElementById("adminCantoLetra")?.value || "").trim();
    const urlVideo = String(document.getElementById("adminCantoVideo")?.value || "").trim();

    ["adminCantoTitulo","adminCantoTiempo","adminCantoMomento","adminCantoLetra","adminCantoVideo"]
        .forEach(id => appCorusCantoralErrorCampo(id, ""));

    let primero = null;

    if (!titulo) {
        appCorusCantoralErrorCampo("adminCantoTitulo","Escribe el título del canto.");
        primero ||= "adminCantoTitulo";
    }
    if (!tiempo) {
        appCorusCantoralErrorCampo("adminCantoTiempo","Selecciona el tiempo litúrgico.");
        primero ||= "adminCantoTiempo";
    }
    if (!momento) {
        appCorusCantoralErrorCampo("adminCantoMomento","Selecciona el momento de la misa.");
        primero ||= "adminCantoMomento";
    }
    if (!esHistorico && !letra) {
        appCorusCantoralErrorCampo("adminCantoLetra","Pega la letra y los acordes del canto.");
        primero ||= "adminCantoLetra";
    }
    if (!appCorusCantoralYoutubeValido(urlVideo)) {
        appCorusCantoralErrorCampo("adminCantoVideo","Pega un enlace válido de YouTube o déjalo vacío.");
        primero ||= "adminCantoVideo";
    }

    if (primero) {
        document.getElementById(primero)?.focus();
        document.getElementById(primero)?.scrollIntoView({behavior:"smooth",block:"center"});
        return;
    }

    const boton = document.getElementById("adminCantoGuardar");
    const mensaje = document.getElementById("adminCantoMensaje");

    if (boton) {
        boton.disabled = true;
        boton.textContent = modoEditar ? "Guardando cambios..." : "Guardando...";
    }

    try {
        const accion = esHistorico
            ? "guardarCantoHistoricoCantoral"
            : modoEditar
                ? "editarCantoCantoral"
                : "crearCantoCantoral";

        const respuesta = await fetch(
            URL_API,
            {
                method: "POST",
                cache: "no-store",
                body: JSON.stringify({
                    accion,
                    credential: contexto.credential,
                    alcanceObjetivo,
                    idCoroObjetivo,
                    canto: {
                        codigo,
                        titulo,
                        tiempo,
                        momento,
                        clasificacion,
                        letra,
                        urlVideo
                    }
                })
            }
        );

        const resultado = await respuesta.json();
        if (!resultado.ok) {
            throw new Error(resultado.error || "No fue posible guardar el canto.");
        }

        const codigoResultado = String(resultado.codigo || codigo || "").trim().toUpperCase();

        if (mensaje) {
            mensaje.hidden = false;
            mensaje.className = "admin-canto-mensaje v3811-success";
            mensaje.innerHTML = `<strong>✓ ${escaparHtml(codigoResultado)} ${modoEditar ? "actualizado" : "guardado"} correctamente.</strong><span>¿Qué quieres hacer ahora?</span><div class="v3811-canto-admin-tools"><button type="button" id="v3811VerGuardado" class="v3811-btn">Ver canto</button><button type="button" id="v3930AgregarAudioGuardado" class="v3811-btn">Gestionar audio</button><button type="button" id="v3811OtroCanto" class="v3811-btn primary">＋ Agregar otro canto</button><button type="button" id="v3811IndiceGuardado" class="v3811-btn">Ver índice</button></div>`;
        }

        invalidarDatosApp();
        await obtenerDatosApp(true);

        document.getElementById("v3811VerGuardado")?.addEventListener("click", async () => {
            await appCorusCantoralV3811IrIndice();
            setTimeout(() => appCorusCantoralAbrir(codigoResultado), 120);
        });
        document.getElementById("v3811OtroCanto")?.addEventListener("click", () => abrirAdminCantoral());
        document.getElementById("v3811IndiceGuardado")?.addEventListener("click", appCorusCantoralV3811IrIndice);

    } catch(error) {
        console.error("Error guardando canto:", error);
        if (mensaje) {
            mensaje.hidden = false;
            mensaje.className = "admin-canto-mensaje error";
            mensaje.textContent = error.message || "No fue posible guardar el canto.";
        }
    } finally {
        if (boton) {
            boton.disabled = false;
            boton.textContent = modoEditar ? "Guardar cambios" : "Guardar canto";
        }
    }
};

async function appCorusCantoralV3813RestaurarHistorico(canto) {
    const contexto = appCorusCantoralV3812ContextoAdmin();
    if (!contexto.usuario || !contexto.credential || !canto) return;

    const confirmar = window.confirm(
        `¿Restaurar ${canto.codigo} · ${canto.titulo}?\n\n` +
        "Se quitará la personalización de AppCorus y volverá a mostrarse la ficha original del PDF."
    );
    if (!confirmar) return;

    const respuesta = await fetch(
        URL_API,
        {
            method: "POST",
            cache: "no-store",
            body: JSON.stringify({
                accion: "restaurarCantoHistoricoCantoral",
                credential: contexto.credential,
                codigo: canto.codigo,
                alcanceObjetivo: String(canto.alcance || "").trim().toUpperCase(),
                idCoroObjetivo: String(canto.idCoro || "").trim().toUpperCase()
            })
        }
    );

    const resultado = await respuesta.json();
    if (!resultado.ok) {
        throw new Error(resultado.error || "No fue posible restaurar el canto.");
    }

    invalidarDatosApp();
    await appCorusCantoralV3811IrIndice();
};

appCorusCantoralV3811Eliminar = async function(codigo) {
    const contexto = appCorusCantoralV3812ContextoAdmin();
    if (!contexto.usuario || !contexto.credential) {
        abrirAccesoAdministracion();
        return;
    }

    const canto = APPCORUS_CANTORAL.find(
        item => String(item.codigo || "").trim().toUpperCase() === String(codigo || "").trim().toUpperCase()
    );

    if (!canto || !appCorusCantoralV3811PuedeGestionar(canto)) {
        alert("No tienes permiso para gestionar este canto.");
        return;
    }

    if (appCorusCantoralV3813EsHistorico(canto)) {
        try {
            await appCorusCantoralV3813RestaurarHistorico(canto);
        } catch(error) {
            console.error("Error restaurando canto histórico:", error);
            alert(error.message || "No fue posible restaurar el canto.");
        }
        return;
    }

    if (!window.confirm(
        `¿Eliminar ${canto.codigo} · ${canto.titulo}?\n\n` +
        "Se quitará del Cantoral y de los esquemas nuevos. Los esquemas históricos conservarán el nombre del canto."
    )) return;

    try {
        const respuesta = await fetch(
            URL_API,
            {
                method: "POST",
                cache: "no-store",
                body: JSON.stringify({
                    accion: "eliminarCantoCantoral",
                    credential: contexto.credential,
                    codigo: canto.codigo
                })
            }
        );

        const resultado = await respuesta.json();
        if (!resultado.ok) {
            throw new Error(resultado.error || "No fue posible eliminar el canto.");
        }

        invalidarDatosApp();
        await appCorusCantoralV3811IrIndice();

    } catch(error) {
        console.error("Error eliminando canto:", error);
        alert(error.message || "No fue posible eliminar el canto.");
    }
};

appCorusCantoralBotonAdmin = function() {
    if (!appCorusCantoralEsAdminActivo()) return;

    appCorusCantoralV3811InyectarEstilos();

    const acciones = document.querySelector("#cantoralPanelIndice .cantoral-acciones-indice");
    if (!acciones || document.getElementById("appCorusCantoralAgregar")) return;

    const boton = document.createElement("button");
    boton.id = "appCorusCantoralAgregar";
    boton.type = "button";
    boton.className = "cantoral-btn-secundario v3811-btn primary";
    boton.textContent = "＋ Agregar canto";
    boton.addEventListener("click", () => abrirAdminCantoral());
    acciones.appendChild(boton);
};

function appCorusCantoralV3813BotonImpresionCompleta() {
    const acciones = document.querySelector("#cantoralPanelIndice .cantoral-acciones-indice");
    if (!acciones || document.getElementById("appCorusCantoralImprimirCompleto")) return;

    const boton = document.createElement("button");
    boton.id = "appCorusCantoralImprimirCompleto";
    boton.type = "button";
    boton.className = "cantoral-btn-secundario";
    boton.textContent = "🖨️ Imprimir cantoral completo";
    boton.addEventListener("click", appCorusCantoralImprimirCompleto);
    acciones.appendChild(boton);
}

function appCorusCantoralImprimirCompleto() {
    const ventana = window.open(APPCORUS_CANTORAL_PDF, "_blank", "noopener,noreferrer");
    if (!ventana) {
        alert("Permite ventanas emergentes para abrir el cantoral completo.");
    }
}

const appCorusRenderizarCantosV3813Base = renderizarCantos;
renderizarCantos = function(data) {
    const resultado = appCorusRenderizarCantosV3813Base(data);
    appCorusCantoralV3813BotonImpresionCompleta();
    appCorusCantoralBotonAdmin();
    return resultado;
};

appCorusCantoralImprimir = async function(codigo) {
    const canto = APPCORUS_CANTORAL.find(
        item => String(item.codigo || "").trim().toUpperCase() === String(codigo || "").trim().toUpperCase()
    );
    if (!canto) return;

    const ventana = window.open("", "_blank");
    if (!ventana) {
        alert("Permite ventanas emergentes para imprimir el canto.");
        return;
    }

    try {
        if (appCorusCantoralV3813EsHistorico(canto)) {
            ventana.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Preparando ${escaparHtml(canto.codigo)}</title><style>body{font-family:Arial,sans-serif;padding:30px;text-align:center}</style></head><body>Preparando hoja para imprimir…</body></html>`);
            ventana.document.close();

            const pdf = await appCorusCantoralObtenerPdf();
            const pagina = await pdf.getPage(Number(canto.paginaPdf || 1));
            const viewport = pagina.getViewport({scale: 2.2});
            const canvas = document.createElement("canvas");
            canvas.width = Math.floor(viewport.width);
            canvas.height = Math.floor(viewport.height);

            const contexto = canvas.getContext("2d", {alpha:false});
            contexto.fillStyle = "#ffffff";
            contexto.fillRect(0,0,canvas.width,canvas.height);

            await pagina.render({canvasContext:contexto,viewport}).promise;

            const imagen = canvas.toDataURL("image/png");

            ventana.document.open();
            ventana.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${escaparHtml(canto.codigo)} · ${escaparHtml(canto.titulo)}</title><style>@page{margin:7mm}html,body{margin:0;padding:0;background:#fff}body{display:block}img{display:block;width:100%;height:auto;max-height:calc(100vh - 14mm);object-fit:contain;break-inside:avoid;page-break-inside:avoid}</style></head><body><img src="${imagen}" alt="${escaparHtml(canto.titulo)}"><script>window.onload=()=>setTimeout(()=>window.print(),200);<\/script></body></html>`);
            ventana.document.close();
            return;
        }

        const textoImpresion = String(canto.letra || "").replace(/\t/g, "    ");
        const columnas = Math.max(1, ...textoImpresion.split("\n").map(l => l.length));
        const tamanoImpresion = Math.min(14, 680 / (columnas * 0.61));
        const contenido = `<pre class="letra" style="--print-size:${tamanoImpresion}px">${escaparHtml(textoImpresion)}</pre>`;
        ventana.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${escaparHtml(canto.codigo)} · ${escaparHtml(canto.titulo)}</title><style>@page{margin:12mm}body{font-family:Arial,sans-serif;margin:0;color:#111}header{margin-bottom:10mm}h1{font-size:20px;margin:3px 0}p{margin:3px 0;color:#555}.letra{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre;font-size:var(--print-size,14px);line-height:1.55;tab-size:4;font-variant-ligatures:none}</style></head><body><header><small>${escaparHtml(canto.codigo)}</small><h1>${escaparHtml(canto.titulo)}</h1><p>${escaparHtml(canto.uso || "")} · ${escaparHtml(canto.tiempo || "")}</p></header>${contenido}<script>window.onload=()=>setTimeout(()=>window.print(),200);<\/script></body></html>`);
        ventana.document.close();

    } catch(error) {
        console.error("Error preparando impresión del canto:", error);
        ventana.close();
        alert("No fue posible preparar la impresión de este canto.");
    }
};

const appCorusCantoralAbrirV3813Base = appCorusCantoralAbrir;
appCorusCantoralAbrir = function(codigo) {
    appCorusCantoralAbrirV3813Base(codigo);

    const canto = APPCORUS_CANTORAL.find(
        item => String(item.codigo || "").trim().toUpperCase() === String(codigo || "").trim().toUpperCase()
    );
    if (!canto || !appCorusCantoralV3813EsHistorico(canto)) return;

    const acciones = document.querySelector("#cantoralVisor .cantoral-acciones-canto");
    if (!acciones || !appCorusCantoralEsAdminActivo()) return;

    const botones = Array.from(acciones.querySelectorAll("button"));
    const botonEliminar = botones.find(boton => String(boton.textContent || "").includes("Eliminar"));

    if (botonEliminar) {
        if (appCorusCantoralV3813PuedeRestaurarHistorico(canto)) {
            const reemplazo = botonEliminar.cloneNode(true);
            reemplazo.textContent = "↩ Restaurar original";
            reemplazo.addEventListener("click", () => appCorusCantoralV3811Eliminar(canto.codigo));
            botonEliminar.replaceWith(reemplazo);
        } else {
            botonEliminar.remove();
        }
    }
};

console.log("✅ AppCorus V3.8.1.3 - históricos editables, impresión de una hoja y cantoral completo");



// ======================================================
// APPCORUS V3.8.1.5 - IDENTIDAD SIN DRIVE
// ======================================================
// - Identidad visual por coro: imagen y color de énfasis.
// - Por defecto usa la identidad borgoña y dorada de AppCorus.
// - El índice A-Z muestra Editar / Eliminar / Restaurar según permisos.
// - Los históricos recuperan su texto del PDF al abrir la edición.
// - El cantoral completo genera un PDF con portada personalizada,
//   históricos, correcciones históricas y cantos visibles del coro.
// ======================================================

const APPCORUS_CANTORAL_COLOR_DEFAULT_V3814 = "#D70000";
const APPCORUS_CANTORAL_LOGO_DEFAULT_V3814 = "assets/logoAppCorusSimbolo.png";

let appCorusCantoralIdentidadCacheV3814 = new Map();
let appCorusCantoralIdentidadActualV3814 = null;
let appCorusCantoralLogoPendienteV3814 = "";

function appCorusCantoralV3814InyectarEstilos() {

    if (
        document.getElementById(
            "appCorusCantoralEstilosV3814"
        )
    ) {

        return;

    }


    const style =
        document.createElement(
            "style"
        );


    style.id =
        "appCorusCantoralEstilosV3814";


    style.textContent = `
        .v3814-identidad-cantoral{
            --v3814-accent:${APPCORUS_CANTORAL_COLOR_DEFAULT_V3814};
            display:flex;
            align-items:center;
            gap:16px;
            margin:0 0 16px;
            padding:16px 18px;
            border:1px solid #EADADA;
            border-left:6px solid var(--v3814-accent);
            border-radius:18px;
            background:#fff;
            box-shadow:0 8px 24px rgba(169,0,0,.06)
        }
        .v3814-identidad-cantoral img{
            width:74px;
            height:74px;
            object-fit:contain;
            border-radius:14px;
            background:#fff;
            border:1px solid #e3e9ef;
            padding:6px
        }
        .v3814-identidad-cantoral h3{margin:0 0 4px;font-size:20px;color:#A90000}
        .v3814-identidad-cantoral p{margin:0;color:#766B6B;font-size:14px}
        .v3814-canto-row{
            display:grid;
            grid-template-columns:minmax(0,1fr) auto;
            gap:10px;
            align-items:center;
            width:100%;
            margin:0 0 9px;
            padding:0;
            border:1px solid #EADADA;
            border-radius:16px;
            background:#fff;
            overflow:hidden
        }
        .v3814-canto-main{
            min-width:0;
            display:grid;
            grid-template-columns:auto minmax(0,1fr) auto;
            gap:12px;
            align-items:center;
            width:100%;
            padding:15px 16px;
            border:0;
            background:transparent;
            text-align:left;
            cursor:pointer
        }
        .v3814-canto-actions{
            display:flex;
            align-items:center;
            gap:7px;
            padding:9px 12px 9px 0
        }
        .v3814-canto-action{
            min-height:38px;
            padding:8px 11px;
            border:1px solid #cfdbe5;
            border-radius:10px;
            background:#fff;
            color:#D70000;
            font-weight:700;
            cursor:pointer;
            white-space:nowrap
        }
        .v3814-canto-action.danger{color:#a43838;border-color:#e4c4c4;background:#fff8f8}
        .v3814-identidad-form{
            max-width:920px;
            margin:0 auto;
            display:grid;
            gap:18px
        }
        .v3814-identidad-card{
            border:1px solid #EADADA;
            border-radius:20px;
            padding:20px;
            background:#fff
        }
        .v3814-identidad-card h3{margin:0 0 6px;color:#A90000}
        .v3814-identidad-card p{margin:0 0 16px;color:#766B6B;line-height:1.45}
        .v3814-identidad-grid{
            display:grid;
            grid-template-columns:minmax(0,1fr) minmax(240px,.8fr);
            gap:18px
        }
        .v3814-identidad-preview{
            display:grid;
            place-items:center;
            min-height:280px;
            border-radius:18px;
            border:1px dashed #c9d6e0;
            background:#f7fafc;
            padding:20px
        }
        .v3814-portada-preview{
            --v3814-preview:${APPCORUS_CANTORAL_COLOR_DEFAULT_V3814};
            width:min(310px,100%);
            min-height:360px;
            display:flex;
            flex-direction:column;
            align-items:center;
            justify-content:center;
            text-align:center;
            padding:28px;
            border:1px solid #d7e0e8;
            border-top:12px solid var(--v3814-preview);
            border-radius:10px;
            background:#fff;
            box-shadow:0 10px 25px rgba(169,0,0,.08)
        }
        .v3814-portada-preview img{width:145px;height:145px;object-fit:contain;margin-bottom:20px}
        .v3814-portada-preview h2{margin:0 0 8px;color:#A90000;font-size:30px}
        .v3814-portada-preview strong{color:#A90000}
        .v3814-identidad-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
        .v3814-identidad-file{
            display:block;
            width:100%;
            border:1px solid #d6e0e8;
            border-radius:12px;
            padding:12px;
            background:#fff
        }
        .v3814-color-row{display:flex;align-items:center;gap:12px}
        .v3814-color-row input[type=color]{width:64px;height:48px;padding:3px;border:1px solid #ccd8e2;border-radius:12px;background:#fff}
        .v3814-generando{font-weight:700;color:#D70000}
        @media(max-width:720px){
            .v3814-identidad-cantoral{align-items:flex-start}
            .v3814-identidad-cantoral img{width:60px;height:60px}
            .v3814-canto-row{grid-template-columns:1fr}
            .v3814-canto-main{grid-template-columns:auto minmax(0,1fr)}
            .v3814-canto-main .cantoral-ver{display:none}
            .v3814-canto-actions{padding:0 12px 12px;justify-content:flex-end;flex-wrap:wrap}
            .v3814-identidad-grid{grid-template-columns:1fr}
        }
    `;


    document.head.appendChild(
        style
    );

}


function appCorusCantoralV3814IdCoroActual() {

    const sesion =
        appCorusV38LeerSesion?.();


    return String(
        sesion?.idCoroActual ||
        sesion?.usuario?.idCoro ||
        obtenerIdCoroActual?.() ||
        ""
    )
    .trim()
    .toUpperCase();

}


async function appCorusCantoralV3814ObtenerIdentidad(
    forzar = false
) {

    const idCoro =
        appCorusCantoralV3814IdCoroActual();


    if (!idCoro) {

        return {
            ok: true,
            idCoro: "",
            nombreCoro: "AppCorus",
            color: APPCORUS_CANTORAL_COLOR_DEFAULT_V3814,
            logoDataUrl: "",
            personalizado: false
        };

    }


    if (
        !forzar &&
        appCorusCantoralIdentidadCacheV3814.has(
            idCoro
        )
    ) {

        return appCorusCantoralIdentidadCacheV3814.get(
            idCoro
        );

    }


    try {

        const respuesta =
            await fetch(
                URL_API,
                {
                    method: "POST",
                    cache: "no-store",
                    body: JSON.stringify({
                        accion: "obtenerIdentidadCantoral",
                        idCoro: idCoro
                    })
                }
            );


        const resultado =
            await respuesta.json();


        if (!resultado.ok) {

            throw new Error(
                resultado.error ||
                "No fue posible cargar la identidad del Cantoral."
            );

        }


        appCorusCantoralIdentidadCacheV3814.set(
            idCoro,
            resultado
        );


        appCorusCantoralIdentidadActualV3814 =
            resultado;


        return resultado;

    } catch(error) {

        console.warn(
            "No fue posible cargar la identidad del Cantoral:",
            error
        );


        return {
            ok: true,
            idCoro: idCoro,
            nombreCoro: document.querySelector("header h1")?.textContent?.trim() || "AppCorus",
            color: APPCORUS_CANTORAL_COLOR_DEFAULT_V3814,
            logoDataUrl: "",
            personalizado: false
        };

    }

}


async function appCorusCantoralV3814AplicarIdentidad() {

    appCorusCantoralV3814InyectarEstilos();


    const panel =
        document.getElementById(
            "cantoralPanelIndice"
        );


    if (!panel) {

        return;

    }


    const identidad =
        await appCorusCantoralV3814ObtenerIdentidad();


    let bloque =
        document.getElementById(
            "appCorusCantoralIdentidadV3814"
        );


    if (!bloque) {

        bloque =
            document.createElement(
                "div"
            );


        bloque.id =
            "appCorusCantoralIdentidadV3814";


        bloque.className =
            "v3814-identidad-cantoral";


        panel.insertBefore(
            bloque,
            panel.firstChild
        );

    }


    const color =
        /^#[0-9A-F]{6}$/i.test(
            identidad.color || ""
        )
            ? identidad.color
            : APPCORUS_CANTORAL_COLOR_DEFAULT_V3814;


    const logo =
        identidad.logoDataUrl ||
        APPCORUS_CANTORAL_LOGO_DEFAULT_V3814;


    bloque.style.setProperty(
        "--v3814-accent",
        color
    );


    bloque.innerHTML = `
        <img src="${escaparHtml(logo)}" alt="Imagen del coro">
        <div>
            <h3>${escaparHtml(identidad.nombreCoro || "Cantoral AppCorus")}</h3>
            <p>Cantoral del coro · históricos + cantos propios y globales.</p>
        </div>
    `;

}


function appCorusCantoralV3814BotonIdentidad() {

    if (!appCorusCantoralEsAdminActivo()) {

        return;

    }


    const acciones =
        document.querySelector(
            "#cantoralPanelIndice .cantoral-acciones-indice"
        );


    if (
        !acciones ||
        document.getElementById(
            "appCorusCantoralIdentidadBtnV3814"
        )
    ) {

        return;

    }


    const boton =
        document.createElement(
            "button"
        );


    boton.id =
        "appCorusCantoralIdentidadBtnV3814";


    boton.type =
        "button";


    boton.className =
        "cantoral-btn-secundario";


    boton.textContent =
        "🎨 Identidad del cantoral";


    boton.addEventListener(
        "click",
        appCorusCantoralV3814AbrirIdentidad
    );


    acciones.appendChild(
        boton
    );

}


async function appCorusCantoralV3815OptimizarLogo(
    archivo
) {

    const dataUrlOriginal =
        await new Promise(
            (resolve, reject) => {

                const lector =
                    new FileReader();


                lector.onload =
                    () => resolve(
                        String(
                            lector.result ||
                            ""
                        )
                    );


                lector.onerror =
                    reject;


                lector.readAsDataURL(
                    archivo
                );

            }
        );


    const imagen =
        await new Promise(
            (resolve, reject) => {

                const elemento =
                    new Image();


                elemento.onload =
                    () => resolve(
                        elemento
                    );


                elemento.onerror =
                    () => reject(
                        new Error(
                            "No fue posible leer la imagen seleccionada."
                        )
                    );


                elemento.src =
                    dataUrlOriginal;

            }
        );


    const maximoInicial =
        320;


    const proporcion =
        Math.min(
            1,
            maximoInicial /
            Math.max(
                imagen.naturalWidth || imagen.width || 1,
                imagen.naturalHeight || imagen.height || 1
            )
        );


    let ancho =
        Math.max(
            1,
            Math.round(
                (imagen.naturalWidth || imagen.width || 1) *
                proporcion
            )
        );


    let alto =
        Math.max(
            1,
            Math.round(
                (imagen.naturalHeight || imagen.height || 1) *
                proporcion
            )
        );


    const canvas =
        document.createElement(
            "canvas"
        );


    const renderizar =
        (calidad) => {

            canvas.width =
                ancho;

            canvas.height =
                alto;


            const contexto =
                canvas.getContext(
                    "2d",
                    {
                        alpha:
                            false
                    }
                );


            contexto.fillStyle =
                "#FFFFFF";

            contexto.fillRect(
                0,
                0,
                ancho,
                alto
            );


            contexto.drawImage(
                imagen,
                0,
                0,
                ancho,
                alto
            );


            return canvas.toDataURL(
                "image/jpeg",
                calidad
            );

        };


    let calidad =
        0.84;


    let resultado =
        renderizar(
            calidad
        );


    while (
        resultado.length > 42000 &&
        calidad > 0.50
    ) {

        calidad =
            Math.max(
                0.50,
                calidad - 0.08
            );


        resultado =
            renderizar(
                calidad
            );

    }


    while (
        resultado.length > 42000 &&
        ancho > 160 &&
        alto > 160
    ) {

        ancho =
            Math.max(
                160,
                Math.round(
                    ancho * 0.82
                )
            );


        alto =
            Math.max(
                160,
                Math.round(
                    alto * 0.82
                )
            );


        resultado =
            renderizar(
                0.72
            );

    }


    if (
        resultado.length > 42000
    ) {

        throw new Error(
            "No fue posible optimizar la imagen. Prueba con un logo más sencillo o de menor resolución."
        );

    }


    return resultado;

}


async function appCorusCantoralV3814AbrirIdentidad() {

    const contexto =
        appCorusCantoralV3812ContextoAdmin();


    if (
        !contexto.usuario ||
        !contexto.credential ||
        !appCorusV38EsAdmin(
            contexto.usuario
        )
    ) {

        abrirAccesoAdministracion();
        return;

    }


    appCorusCantoralV3814InyectarEstilos();


    const identidad =
        await appCorusCantoralV3814ObtenerIdentidad(
            true
        );


    appCorusCantoralLogoPendienteV3814 =
        identidad.logoDataUrl ||
        "";


    mostrarSeccion(
        "administracion"
    );


    const seccion =
        document.getElementById(
            "administracion"
        );


    if (!seccion) {

        return;

    }


    const color =
        /^#[0-9A-F]{6}$/i.test(
            identidad.color || ""
        )
            ? identidad.color
            : APPCORUS_CANTORAL_COLOR_DEFAULT_V3814;


    const logo =
        identidad.logoDataUrl ||
        APPCORUS_CANTORAL_LOGO_DEFAULT_V3814;


    seccion.innerHTML = `
        <div class="admin-eventos v3814-identidad-form">
            <button id="v3814IdentidadVolver" type="button" class="v3811-btn">← Índice del Cantoral</button>

            <div>
                <h2>🎨 Identidad del Cantoral</h2>
                <p>Personaliza la portada y el color de énfasis de <strong>${escaparHtml(identidad.nombreCoro || "este coro")}</strong>.</p>
            </div>

            <section class="v3814-identidad-card">
                <div class="v3814-identidad-grid">
                    <div>
                        <h3>Imagen del coro</h3>
                        <p>PNG o JPG. AppCorus la optimiza automáticamente y la guarda con el coro. Si no cargas una imagen se utilizará AppCorus.</p>
                        <input id="v3814LogoInput" class="v3814-identidad-file" type="file" accept="image/png,image/jpeg">

                        <h3 style="margin-top:24px">Color de énfasis</h3>
                        <p>Se utilizará en la portada y detalles visuales del cantoral.</p>
                        <div class="v3814-color-row">
                            <input id="v3814ColorInput" type="color" value="${escaparHtml(color)}">
                            <strong id="v3814ColorTexto">${escaparHtml(color.toUpperCase())}</strong>
                        </div>

                        <div class="v3814-identidad-actions">
                            <button id="v3814GuardarIdentidad" type="button" class="v3811-btn primary">Guardar identidad</button>
                            <button id="v3814UsarDefault" type="button" class="v3811-btn">Usar imagen AppCorus</button>
                            <button id="v3814CancelarIdentidad" type="button" class="v3811-btn">Cancelar</button>
                        </div>
                        <div id="v3814IdentidadMensaje" class="admin-canto-mensaje" hidden></div>
                    </div>

                    <div class="v3814-identidad-preview">
                        <div id="v3814PortadaPreview" class="v3814-portada-preview" style="--v3814-preview:${escaparHtml(color)}">
                            <img id="v3814LogoPreview" src="${escaparHtml(logo)}" alt="Vista previa">
                            <h2>CANTORAL</h2>
                            <strong>${escaparHtml(identidad.nombreCoro || "AppCorus")}</strong>
                            <span style="margin-top:6px;color:#83767A">Organiza tus cantos y celebraciones</span>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    `;


    const volver =
        async () => {

            await appCorusCantoralV3811IrIndice();

        };


    document.getElementById("v3814IdentidadVolver")?.addEventListener("click", volver);
    document.getElementById("v3814CancelarIdentidad")?.addEventListener("click", volver);


    const inputColor =
        document.getElementById(
            "v3814ColorInput"
        );


    inputColor?.addEventListener(
        "input",
        () => {

            const valor =
                String(
                    inputColor.value ||
                    APPCORUS_CANTORAL_COLOR_DEFAULT_V3814
                )
                .toUpperCase();


            document.getElementById("v3814ColorTexto").textContent = valor;
            document.getElementById("v3814PortadaPreview")?.style.setProperty("--v3814-preview", valor);

        }
    );


    document.getElementById("v3814LogoInput")?.addEventListener(
        "change",
        async event => {

            const archivo =
                event.target.files?.[0];


            if (!archivo) {

                return;

            }


            if (
                ![
                    "image/png",
                    "image/jpeg"
                ].includes(
                    archivo.type
                )
            ) {

                alert("Selecciona una imagen PNG o JPG.");
                event.target.value = "";
                return;

            }


            if (
                archivo.size >
                2 * 1024 * 1024
            ) {

                alert("La imagen no debe superar 2 MB.");
                event.target.value = "";
                return;

            }


            try {

                appCorusCantoralLogoPendienteV3814 =
                    await appCorusCantoralV3815OptimizarLogo(
                        archivo
                    );

            } catch(error) {

                console.error(
                    "Error optimizando logo del Cantoral:",
                    error
                );


                alert(
                    error.message ||
                    "No fue posible preparar la imagen."
                );


                event.target.value =
                    "";

                return;

            }


            const preview =
                document.getElementById(
                    "v3814LogoPreview"
                );


            if (preview) {

                preview.src =
                    appCorusCantoralLogoPendienteV3814;

            }

        }
    );


    document.getElementById("v3814UsarDefault")?.addEventListener(
        "click",
        () => {

            appCorusCantoralLogoPendienteV3814 =
                "__APPCORUS_DEFAULT__";


            const preview =
                document.getElementById(
                    "v3814LogoPreview"
                );


            if (preview) {

                preview.src =
                    APPCORUS_CANTORAL_LOGO_DEFAULT_V3814;

            }

        }
    );


    document.getElementById("v3814GuardarIdentidad")?.addEventListener(
        "click",
        appCorusCantoralV3814GuardarIdentidad
    );

}


async function appCorusCantoralV3814GuardarIdentidad() {

    const contexto =
        appCorusCantoralV3812ContextoAdmin();


    if (
        !contexto.usuario ||
        !contexto.credential
    ) {

        return;

    }


    const boton =
        document.getElementById(
            "v3814GuardarIdentidad"
        );


    const mensaje =
        document.getElementById(
            "v3814IdentidadMensaje"
        );


    const color =
        String(
            document.getElementById("v3814ColorInput")?.value ||
            APPCORUS_CANTORAL_COLOR_DEFAULT_V3814
        )
        .trim()
        .toUpperCase();


    if (boton) {

        boton.disabled =
            true;

        boton.textContent =
            "Guardando...";

    }


    try {

        const quitarLogo =
            appCorusCantoralLogoPendienteV3814 ===
            "__APPCORUS_DEFAULT__";


        const logoDataUrl =
            quitarLogo
                ? ""
                : appCorusCantoralLogoPendienteV3814;


        const respuesta =
            await fetch(
                URL_API,
                {
                    method: "POST",
                    cache: "no-store",
                    body: JSON.stringify({
                        accion: "guardarIdentidadCantoral",
                        credential: contexto.credential,
                        idCoro: appCorusCantoralV3814IdCoroActual(),
                        color: color,
                        logoDataUrl: logoDataUrl,
                        quitarLogo: quitarLogo
                    })
                }
            );


        const resultado =
            await respuesta.json();


        if (!resultado.ok) {

            throw new Error(
                resultado.error ||
                "No fue posible guardar la identidad del Cantoral."
            );

        }


        appCorusCantoralIdentidadCacheV3814.delete(
            appCorusCantoralV3814IdCoroActual()
        );


        if (mensaje) {

            mensaje.hidden =
                false;

            mensaje.className =
                "admin-canto-mensaje v3811-success";

            mensaje.textContent =
                "✓ Identidad del Cantoral guardada correctamente.";

        }


        setTimeout(
            () => appCorusCantoralV3811IrIndice(),
            500
        );

    } catch(error) {

        console.error(
            "Error guardando identidad del Cantoral:",
            error
        );


        if (mensaje) {

            mensaje.hidden =
                false;

            mensaje.className =
                "admin-canto-mensaje error";

            mensaje.textContent =
                error.message ||
                "No fue posible guardar la identidad del Cantoral.";

        }

    } finally {

        if (boton) {

            boton.disabled =
                false;

            boton.textContent =
                "Guardar identidad";

        }

    }

}


function appCorusCantoralV3814LineaTexto(
    contenido
) {

    return String(
        contenido ||
        ""
    )
    .replace(
        /\s+/g,
        " "
    )
    .trim();

}


async function appCorusCantoralV3814ExtraerTextoHistorico(
    canto
) {

    if (
        !canto ||
        !appCorusCantoralV3813EsHistorico(
            canto
        )
    ) {

        return "";

    }


    const pdf =
        await appCorusCantoralObtenerPdf();


    const paginas =
        appCorusCantoralObtenerPaginas(
            canto
        );


    const bloques = [];


    for (
        const numeroPagina of paginas
    ) {

        const pagina =
            await pdf.getPage(
                numeroPagina
            );


        const contenido =
            await pagina.getTextContent();


        const lineas =
            new Map();


        contenido.items.forEach(
            item => {

                const texto =
                    String(
                        item.str ||
                        ""
                    );


                if (!texto.trim()) {

                    return;

                }


                const x =
                    Number(
                        item.transform?.[4] ||
                        0
                    );


                const y =
                    Math.round(
                        Number(
                            item.transform?.[5] ||
                            0
                        ) /
                        3
                    ) * 3;


                if (
                    !lineas.has(
                        y
                    )
                ) {

                    lineas.set(
                        y,
                        []
                    );

                }


                lineas.get(y).push({
                    x,
                    texto
                });

            }
        );


        const codigo =
            String(
                canto.codigo ||
                ""
            )
            .toUpperCase();


        const tituloNormalizado =
            appCorusCantoralNormalizar(
                canto.titulo ||
                ""
            );


        const textoPagina =
            Array.from(
                lineas.entries()
            )
            .sort(
                (a, b) =>
                    b[0] - a[0]
            )
            .map(
                entrada =>
                    entrada[1]
                        .sort(
                            (a, b) =>
                                a.x - b.x
                        )
                        .map(
                            item =>
                                item.texto
                        )
                        .join(" ")
            )
            .map(
                appCorusCantoralV3814LineaTexto
            )
            .filter(
                linea => {

                    if (!linea) {

                        return false;

                    }


                    const normalizada =
                        appCorusCantoralNormalizar(
                            linea
                        );


                    if (
                        normalizada.startsWith(
                            "cantoral nueva alianza"
                        )
                    ) {

                        return false;

                    }


                    if (
                        normalizada.startsWith(
                            "tiempo liturgico"
                        )
                    ) {

                        return false;

                    }


                    if (
                        normalizada ===
                        appCorusCantoralNormalizar(
                            codigo
                        )
                    ) {

                        return false;

                    }


                    if (
                        tituloNormalizado &&
                        normalizada.includes(
                            tituloNormalizado
                        ) &&
                        normalizada.length <
                            tituloNormalizado.length + 16
                    ) {

                        return false;

                    }


                    return true;

                }
            )
            .join("\n");


        if (textoPagina) {

            bloques.push(
                textoPagina
            );

        }

    }


    return bloques
        .join("\n\n")
        .trim();

}


const appCorusAbrirAdminCantoralV3814Base =
    abrirAdminCantoral;


abrirAdminCantoral = async function(
    codigoEditar = ""
) {

    await appCorusAbrirAdminCantoralV3814Base(
        codigoEditar
    );


    const codigo =
        String(
            codigoEditar ||
            ""
        )
        .trim()
        .toUpperCase();


    if (!codigo) {

        return;

    }


    const canto =
        APPCORUS_CANTORAL.find(
            item =>
                String(
                    item.codigo ||
                    ""
                )
                .trim()
                .toUpperCase() ===
                codigo
        );


    const textarea =
        document.getElementById(
            "adminCantoLetra"
        );


    if (
        !canto ||
        !textarea ||
        !appCorusCantoralV3813EsHistorico(
            canto
        ) ||
        textarea.value.trim()
    ) {

        return;

    }


    const textoOriginal =
        textarea.placeholder;


    textarea.placeholder =
        "Recuperando letra y acordes desde el PDF...";


    textarea.disabled =
        true;


    try {

        const texto =
            await appCorusCantoralV3814ExtraerTextoHistorico(
                canto
            );


        textarea.value =
            texto;


        const seccion =
            textarea.closest(
                ".v3811-form-card"
            );


        const ayuda =
            seccion?.querySelector(
                "p"
            );


        if (ayuda) {

            ayuda.textContent =
                "AppCorus recuperó la letra y acordes del PDF. Corrige únicamente lo necesario y guarda los cambios.";

        }

    } catch(error) {

        console.warn(
            "No fue posible recuperar el texto del PDF:",
            error
        );

    } finally {

        textarea.disabled =
            false;

        textarea.placeholder =
            textoOriginal;

    }

};


appCorusCantoralRenderLista = function(
    lista,
    agruparAZ = false,
    encabezados = new Map()
) {

    appCorusCantoralV3814InyectarEstilos();


    const contenedor =
        document.getElementById(
            "cantoralIndice"
        );


    if (!contenedor) {

        return;

    }


    let html = "";
    let letraActual = "";


    lista.forEach(
        canto => {

            if(encabezados.has(canto)) html += `<h4 class="ac3950-result-group">${escaparHtml(encabezados.get(canto))}</h4>`;
            if (agruparAZ) {

                const letra =
                    appCorusCantoralInicial(
                        canto.titulo
                    );


                if (
                    letra !==
                    letraActual
                ) {

                    letraActual =
                        letra;


                    html += `
                        <div class="cantoral-letra">
                            ${escaparHtml(letra)}
                        </div>
                    `;

                }

            }


            const puedeGestionar =
                appCorusCantoralV3811PuedeGestionar(
                    canto
                );


            const esHistorico =
                appCorusCantoralV3813EsHistorico(
                    canto
                );


            const puedeRestaurar =
                esHistorico &&
                appCorusCantoralV3813PuedeRestaurarHistorico(
                    canto
                );


            let acciones = "";
            if(typeof window.appCorusStudioAbrir==="function" && window.appCorusStudioDisponible?.(canto)){
                acciones += `<button type="button" class="v3814-canto-action ac3941-practice" onclick="event.stopPropagation();appCorusStudioAbrir('${escaparHtml(canto.codigo)}')">Practicar</button>`;
            }
            if(window.appCorusPuedeGestionarAudio?.(canto)){
                acciones += `<button type="button" class="v3814-canto-action ac3941-audio-link" data-audio-shortcut="${escaparHtml(canto.codigo)}" onclick="event.stopPropagation();appCorusGestionarAudio('${escaparHtml(canto.codigo)}')">${canto.audio?"Editar audio":"Agregar audio"}</button>`;
            }
            if (puedeGestionar) {
                acciones += `<button type="button" class="v3814-canto-action" onclick="event.stopPropagation();abrirAdminCantoral('${escaparHtml(canto.codigo)}')">Editar</button>`;
            }
            // Restaurar/eliminar siguen en el editor, no se repiten en cada tarjeta.

            html += `
                <div class="v3814-canto-row">
                    <button
                        type="button"
                        class="v3814-canto-main"
                        onclick="appCorusCantoralAbrir('${escaparHtml(canto.codigo)}')">

                        <span class="cantoral-codigo">
                            ${escaparHtml(canto.codigo)}
                        </span>

                        <span class="cantoral-canto-info">
                            <strong>${escaparHtml(canto.titulo)}</strong>
                            <small>${escaparHtml(canto.uso || canto.momento || "")}</small>
                        </span>

                        <span class="cantoral-ver">
                            Ver canto ›
                        </span>
                    </button>

                    ${acciones ? `<div class="v3814-canto-actions">${acciones}</div>` : ""}
                </div>
            `;

        }
    );


    contenedor.innerHTML =
        html;

};


appCorusCantoralV3813BotonImpresionCompleta = function() {

    const acciones =
        document.querySelector(
            "#cantoralPanelIndice .cantoral-acciones-indice"
        );


    if (
        !acciones ||
        document.getElementById(
            "appCorusCantoralImprimirCompleto"
        )
    ) {

        return;

    }


    const boton =
        document.createElement(
            "button"
        );


    boton.id =
        "appCorusCantoralImprimirCompleto";


    boton.type =
        "button";


    boton.className =
        "cantoral-btn-secundario";


    boton.textContent =
        "🖨️ Generar cantoral completo";


    boton.addEventListener(
        "click",
        appCorusCantoralImprimirCompleto
    );


    acciones.appendChild(
        boton
    );

}


async function appCorusCantoralV3814CargarPdfLib() {

    if (
        window.PDFLib?.PDFDocument
    ) {

        return window.PDFLib;

    }


    await new Promise(
        (resolve, reject) => {

            const existente =
                document.querySelector(
                    'script[data-appcorus-pdflib="1"]'
                );


            if (existente) {

                existente.addEventListener(
                    "load",
                    resolve,
                    { once: true }
                );

                existente.addEventListener(
                    "error",
                    reject,
                    { once: true }
                );

                return;

            }


            const script =
                document.createElement(
                    "script"
                );


            script.src =
                "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";


            script.async =
                true;


            script.dataset.appcorusPdflib =
                "1";


            script.onload =
                resolve;


            script.onerror =
                reject;


            document.head.appendChild(
                script
            );

        }
    );


    if (
        !window.PDFLib?.PDFDocument
    ) {

        throw new Error(
            "No fue posible cargar el generador de PDF."
        );

    }


    return window.PDFLib;

}


function appCorusCantoralV3814RgbHex(
    hex,
    rgb
) {

    const valor =
        /^#[0-9A-F]{6}$/i.test(
            hex || ""
        )
            ? hex.substring(1)
            : APPCORUS_CANTORAL_COLOR_DEFAULT_V3814.substring(1);


    return rgb(
        parseInt(valor.substring(0, 2), 16) / 255,
        parseInt(valor.substring(2, 4), 16) / 255,
        parseInt(valor.substring(4, 6), 16) / 255
    );

}


function appCorusCantoralV3814PartirLinea(
    linea,
    maximo
) {

    const texto =
        String(
            linea ||
            ""
        );


    if (
        texto.length <=
        maximo
    ) {

        return [texto];

    }


    const palabras =
        texto.split(
            /\s+/g
        );


    const resultado = [];
    let actual = "";


    palabras.forEach(
        palabra => {

            const candidato =
                actual
                    ? `${actual} ${palabra}`
                    : palabra;


            if (
                candidato.length >
                maximo &&
                actual
            ) {

                resultado.push(
                    actual
                );

                actual =
                    palabra;

            } else {

                actual =
                    candidato;

            }

        }
    );


    if (actual) {

        resultado.push(
            actual
        );

    }


    return resultado.length
        ? resultado
        : [texto];

}


function appCorusCantoralV3814AgregarCantoPdf(
    documento,
    canto,
    fuentes,
    color,
    PDFLib
) {

    const ancho = 595.28;
    const alto = 841.89;
    const margenX = 48;
    const margenSuperior = 58;
    const margenInferior = 48;
    // Una escala común conserva la relación entre acordes y sílabas.
    const lineasOriginales = String(canto.letra || "").replace(/\r/g, "").split("\n").map(linea => linea.replace(/\t/g, "    "));
    const anchoMaximo = Math.max(1, ...lineasOriginales.map(linea => fuentes.mono.widthOfTextAtSize(linea, 1)));
    const tamano = Math.min(10.5, (ancho - 2 * margenX) / anchoMaximo);
    const interlineado = Math.max(10, tamano * 1.35);


    const crearPagina =
        () => {

            const pagina =
                documento.addPage([
                    ancho,
                    alto
                ]);


            pagina.drawRectangle({
                x: 0,
                y: alto - 16,
                width: ancho,
                height: 16,
                color: color
            });


            pagina.drawText(
                `${canto.codigo || ""} | ${canto.titulo || "Canto"}`,
                {
                    x: margenX,
                    y: alto - margenSuperior,
                    size: 17,
                    font: fuentes.bold,
                    color: PDFLib.rgb(0.08, 0.2, 0.32)
                }
            );


            pagina.drawText(
                `${canto.momento || canto.uso || ""} · ${canto.tiempo || ""}`,
                {
                    x: margenX,
                    y: alto - margenSuperior - 24,
                    size: 9.5,
                    font: fuentes.regular,
                    color: PDFLib.rgb(0.38, 0.45, 0.52)
                }
            );


            return {
                pagina,
                y: alto - margenSuperior - 58
            };

        };


    let estado =
        crearPagina();


    const lineas = lineasOriginales;


    lineas.forEach(
        linea => {

            if (
                estado.y <
                margenInferior
            ) {

                estado =
                    crearPagina();

            }


            estado.pagina.drawText(
                linea || " ",
                {
                    x: margenX,
                    y: estado.y,
                    size: tamano,
                    font: fuentes.mono,
                    color: PDFLib.rgb(0.06, 0.06, 0.06)
                }
            );


            estado.y -=
                interlineado;

        }
    );

}


async function appCorusCantoralV3814LogoBytes(
    identidad
) {

    if (
        identidad?.logoDataUrl &&
        identidad.logoDataUrl.startsWith(
            "data:image/"
        )
    ) {

        const respuesta =
            await fetch(
                identidad.logoDataUrl
            );


        return {
            bytes: await respuesta.arrayBuffer(),
            mime: identidad.logoDataUrl.substring(5, identidad.logoDataUrl.indexOf(";"))
        };

    }


    const respuesta =
        await fetch(
            APPCORUS_CANTORAL_LOGO_DEFAULT_V3814,
            { cache: "no-store" }
        );


    return {
        bytes: await respuesta.arrayBuffer(),
        mime: respuesta.headers.get("content-type") || "image/png"
    };

}


appCorusCantoralImprimirCompleto = async function() {

    const ventana =
        window.open(
            "",
            "_blank"
        );


    if (!ventana) {

        alert(
            "Permite ventanas emergentes para generar el Cantoral completo."
        );

        return;

    }


    ventana.document.write(`
        <!doctype html>
        <html lang="es">
        <head>
            <meta charset="utf-8">
            <title>Generando Cantoral...</title>
            <style>body{font-family:Arial,sans-serif;padding:40px;text-align:center;color:#D70000;background:#f6f9fc}strong{display:block;font-size:22px;margin-bottom:10px}p{color:#766B6B}</style>
        </head>
        <body><strong>Generando Cantoral completo…</strong><p>Integrando históricos y cantos de este coro.</p></body>
        </html>
    `);
    ventana.document.close();


    try {

        const PDFLib =
            await appCorusCantoralV3814CargarPdfLib();


        const identidad =
            await appCorusCantoralV3814ObtenerIdentidad(
                true
            );


        const color =
            appCorusCantoralV3814RgbHex(
                identidad.color,
                PDFLib.rgb
            );


        const baseRespuesta =
            await fetch(
                APPCORUS_CANTORAL_PDF,
                { cache: "no-store" }
            );


        if (!baseRespuesta.ok) {

            throw new Error(
                "No fue posible abrir el PDF histórico del Cantoral."
            );

        }


        const base =
            await PDFLib.PDFDocument.load(
                await baseRespuesta.arrayBuffer()
            );


        const documento =
            await PDFLib.PDFDocument.create();


        documento.setTitle(
            identidad.nombreCantoral ||
            `Cantoral ${identidad.nombreCoro || "AppCorus"}`
        );


        documento.setSubject(
            "Cantoral generado por AppCorus"
        );


        const fuentes = {
            regular: await documento.embedFont(PDFLib.StandardFonts.Helvetica),
            bold: await documento.embedFont(PDFLib.StandardFonts.HelveticaBold),
            mono: await documento.embedFont(PDFLib.StandardFonts.Courier)
        };


        const portada =
            documento.addPage([
                595.28,
                841.89
            ]);


        portada.drawRectangle({
            x: 0,
            y: 0,
            width: 595.28,
            height: 841.89,
            color: PDFLib.rgb(1, 1, 1)
        });


        portada.drawRectangle({
            x: 0,
            y: 811.89,
            width: 595.28,
            height: 30,
            color: color
        });


        try {

            const logo =
                await appCorusCantoralV3814LogoBytes(
                    identidad
                );


            const imagen =
                /jpe?g/i.test(
                    logo.mime
                )
                    ? await documento.embedJpg(logo.bytes)
                    : await documento.embedPng(logo.bytes);


            const escala =
                Math.min(
                    170 / imagen.width,
                    170 / imagen.height
                );


            const dimensiones =
                imagen.scale(
                    escala
                );


            portada.drawImage(
                imagen,
                {
                    x: (595.28 - dimensiones.width) / 2,
                    y: 500,
                    width: dimensiones.width,
                    height: dimensiones.height
                }
            );

        } catch(errorLogo) {

            console.warn(
                "No fue posible colocar el logo en el PDF:",
                errorLogo
            );

        }


        const tituloPortada =
            identidad.nombreCantoral ||
            "CANTORAL";


        const tamanoTituloPortada =
            tituloPortada.length > 32
                ? 22
                : (
                    tituloPortada.length > 24
                        ? 26
                        : (
                            tituloPortada.length > 17
                                ? 30
                                : 34
                        )
                );


        const anchoTituloPortada =
            fuentes.bold.widthOfTextAtSize(
                tituloPortada,
                tamanoTituloPortada
            );


        portada.drawText(
            tituloPortada,
            {
                x: Math.max(
                    40,
                    (595.28 - anchoTituloPortada) / 2
                ),
                y: 430,
                size: tamanoTituloPortada,
                font: fuentes.bold,
                color: PDFLib.rgb(0.08, 0.2, 0.32)
            }
        );


        const nombreCoro =
            identidad.nombreCoro ||
            "AppCorus";


        const anchoNombre =
            fuentes.bold.widthOfTextAtSize(
                nombreCoro,
                18
            );


        portada.drawText(
            nombreCoro,
            {
                x: Math.max(40, (595.28 - anchoNombre) / 2),
                y: 395,
                size: 18,
                font: fuentes.bold,
                color: color
            }
        );


        const subtitulo =
            "Históricos + cantos globales + cantos del coro";


        const anchoSubtitulo =
            fuentes.regular.widthOfTextAtSize(
                subtitulo,
                11
            );


        portada.drawText(
            subtitulo,
            {
                x: Math.max(40, (595.28 - anchoSubtitulo) / 2),
                y: 368,
                size: 11,
                font: fuentes.regular,
                color: PDFLib.rgb(0.4, 0.47, 0.54)
            }
        );


        const sobrescrituras =
            APPCORUS_CANTORAL
                .filter(
                    canto =>
                        appCorusCantoralV3813EsHistorico(canto) &&
                        canto.sobrescrituraCantoral &&
                        String(canto.letra || "").trim()
                );


        const reemplazos =
            new Map();


        sobrescrituras.forEach(
            canto => {

                const paginas =
                    appCorusCantoralObtenerPaginas(
                        canto
                    );


                if (!paginas.length) {

                    return;

                }


                reemplazos.set(
                    paginas[0],
                    {
                        canto,
                        paginas
                    }
                );

            }
        );


        let numeroPagina =
            2;


        while (
            numeroPagina <=
            base.getPageCount()
        ) {

            const reemplazo =
                reemplazos.get(
                    numeroPagina
                );


            if (reemplazo) {

                appCorusCantoralV3814AgregarCantoPdf(
                    documento,
                    reemplazo.canto,
                    fuentes,
                    color,
                    PDFLib
                );


                numeroPagina =
                    Math.max(
                        ...reemplazo.paginas
                    ) + 1;


                continue;

            }


            const [paginaCopiada] =
                await documento.copyPages(
                    base,
                    [numeroPagina - 1]
                );


            documento.addPage(
                paginaCopiada
            );


            numeroPagina++;

        }


        const dinamicos =
            APPCORUS_CANTORAL
                .filter(
                    canto =>
                        !appCorusCantoralV3813EsHistorico(canto) &&
                        String(canto.origen || "").toLowerCase() === "app"
                )
                .sort(
                    (a, b) =>
                        String(a.titulo || "").localeCompare(
                            String(b.titulo || ""),
                            "es",
                            { sensitivity: "base" }
                        )
                );


        if (dinamicos.length) {

            const separador =
                documento.addPage([
                    595.28,
                    841.89
                ]);


            separador.drawRectangle({
                x: 0,
                y: 811.89,
                width: 595.28,
                height: 30,
                color: color
            });


            separador.drawText(
                "Cantos agregados en AppCorus",
                {
                    x: 54,
                    y: 450,
                    size: 25,
                    font: fuentes.bold,
                    color: PDFLib.rgb(0.08, 0.2, 0.32)
                }
            );


            separador.drawText(
                "Incluye cantos globales y los registrados para este coro.",
                {
                    x: 54,
                    y: 418,
                    size: 11,
                    font: fuentes.regular,
                    color: PDFLib.rgb(0.4, 0.47, 0.54)
                }
            );


            dinamicos.forEach(
                canto =>
                    appCorusCantoralV3814AgregarCantoPdf(
                        documento,
                        canto,
                        fuentes,
                        color,
                        PDFLib
                    )
            );

        }


        const bytes =
            await documento.save();


        const blob =
            new Blob(
                [bytes],
                {
                    type: "application/pdf"
                }
            );


        const url =
            URL.createObjectURL(
                blob
            );


        ventana.location.replace(
            url
        );


        setTimeout(
            () => URL.revokeObjectURL(url),
            5 * 60 * 1000
        );

    } catch(error) {

        console.error(
            "Error generando Cantoral completo:",
            error
        );


        ventana.document.open();
        ventana.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Error</title></head><body style="font-family:Arial;padding:30px"><h2>No fue posible generar el Cantoral completo.</h2><p>${escaparHtml(error.message || "Intenta nuevamente.")}</p></body></html>`);
        ventana.document.close();

    }

};


const appCorusRenderizarCantosV3814Base =
    renderizarCantos;


renderizarCantos = function(
    data
) {

    const resultado =
        appCorusRenderizarCantosV3814Base(
            data
        );


    appCorusCantoralV3814BotonIdentidad();


    setTimeout(
        () => appCorusCantoralV3814AplicarIdentidad(),
        0
    );


    return resultado;

};


console.log(
    "✅ AppCorus V3.8.1.5 - identidad del Cantoral sin Drive y almacenamiento definitivo por coro"
);


// ======================================================
// APPCORUS V3.8.1.6 - UX ADMIN + CONFIGURACIÓN DEL CORO
// ======================================================
// - Administración reorganizada por tareas.
// - Configuración del coro visible desde el panel.
// - Nombre del Cantoral editable.
// - Portada con logo centrado y símbolo AppCorus por defecto.
// - Mantiene identidad, color, impresión y permisos previos.
// ======================================================

let appCorusAdminOrigenConfiguracionV3816 =
    "cantoral";


function appCorusV3816InyectarEstilos() {

    if (
        document.getElementById(
            "appCorusEstilosV3816"
        )
    ) {

        return;

    }


    const style =
        document.createElement(
            "style"
        );


    style.id =
        "appCorusEstilosV3816";


    style.textContent = `
        .v3816-admin-intro{
            display:flex;
            justify-content:space-between;
            gap:18px;
            align-items:flex-start;
            margin:0 0 18px;
            padding:18px 20px;
            border:1px solid #dfe8ef;
            border-radius:18px;
            background:linear-gradient(135deg,#FFFDF5,#fff)
        }
        .v3816-admin-intro h3{
            margin:0 0 5px;
            color:#A90000;
            font-size:20px
        }
        .v3816-admin-intro p{
            margin:0;
            color:#766B6B;
            line-height:1.45
        }
        .v3816-admin-sections{
            display:grid;
            gap:18px
        }
        .v3816-admin-section{
            display:grid;
            gap:10px;
            padding:18px;
            border:1px solid #e0e8ef;
            border-radius:20px;
            background:#fff
        }
        .v3816-admin-section-head{
            display:flex;
            align-items:flex-start;
            gap:10px
        }
        .v3816-admin-section-head span{
            width:38px;
            height:38px;
            display:grid;
            place-items:center;
            flex:0 0 auto;
            border-radius:12px;
            background:#FFF9F2;
            font-size:20px
        }
        .v3816-admin-section-head h3{
            margin:0 0 3px;
            color:#A90000;
            font-size:17px
        }
        .v3816-admin-section-head p{
            margin:0;
            color:#71808d;
            font-size:13px;
            line-height:1.4
        }
        .v3816-admin-cards{
            display:grid;
            grid-template-columns:repeat(2,minmax(0,1fr));
            gap:10px
        }
        .v3816-admin-cards .admin-card{
            min-height:92px;
            margin:0;
            border:1px solid #dbe5ed;
            border-radius:16px;
            box-shadow:none;
            background:#fff
        }
        .v3816-admin-cards .admin-card:hover{
            border-color:#D8BFC7;
            box-shadow:0 7px 18px rgba(169,0,0,.08)
        }
        .v3816-config-card{
            border-color:#D8BFC7!important;
            background:linear-gradient(135deg,#f5fbff,#fff)!important
        }
        .v3816-config-grid{
            display:grid;
            grid-template-columns:minmax(0,1fr) minmax(260px,.82fr);
            gap:20px
        }
        .v3816-config-block{
            display:grid;
            gap:18px
        }
        .v3816-config-field{
            display:grid;
            gap:7px
        }
        .v3816-config-field > span{
            font-weight:800;
            color:#493A40
        }
        .v3816-config-field small{
            color:#71808d;
            line-height:1.4
        }
        .v3816-config-input{
            width:100%;
            box-sizing:border-box;
            min-height:48px;
            padding:11px 13px;
            border:1px solid #ccd9e3;
            border-radius:12px;
            background:#fff;
            color:#44353B;
            font:inherit
        }
        .v3816-config-input:focus{
            outline:3px solid rgba(169,0,0,.12);
            border-color:#D70000
        }
        .v3816-logo-box{
            display:grid;
            grid-template-columns:86px minmax(0,1fr);
            gap:14px;
            align-items:center;
            padding:14px;
            border:1px solid #dbe5ed;
            border-radius:16px;
            background:#f9fbfd
        }
        .v3816-logo-box img{
            width:82px;
            height:82px;
            object-fit:contain;
            border-radius:14px;
            border:1px solid #e0e7ec;
            background:#fff;
            padding:5px;
            box-sizing:border-box
        }
        .v3816-logo-box strong{
            display:block;
            color:#48383F;
            margin-bottom:4px
        }
        .v3816-logo-box p{
            margin:0;
            font-size:13px
        }
        .v3814-portada-preview.v3816-preview img{
            width:150px;
            height:150px;
            object-fit:contain;
            margin-bottom:22px
        }
        .v3814-portada-preview.v3816-preview h2{
            max-width:100%;
            overflow-wrap:anywhere;
            font-size:26px;
            line-height:1.12
        }
        .v3816-preview-label{
            margin-top:10px;
            font-size:12px;
            color:#887B7F
        }
        @media(max-width:760px){
            .v3816-admin-cards{grid-template-columns:1fr}
            .v3816-admin-intro{padding:16px}
            .v3816-admin-section{padding:14px}
            .v3816-config-grid{grid-template-columns:1fr}
            .v3816-logo-box{grid-template-columns:72px minmax(0,1fr)}
            .v3816-logo-box img{width:68px;height:68px}
        }
    `;


    document.head.appendChild(
        style
    );

}


function appCorusV3816CrearSeccionAdmin(
    titulo,
    descripcion,
    icono,
    botones
) {

    const validos =
        (botones || [])
            .filter(
                Boolean
            );


    if (!validos.length) {

        return null;

    }


    const seccion =
        document.createElement(
            "section"
        );


    seccion.className =
        "v3816-admin-section";


    seccion.innerHTML = `
        <div class="v3816-admin-section-head">
            <span>${icono}</span>
            <div>
                <h3>${escaparHtml(titulo)}</h3>
                <p>${escaparHtml(descripcion)}</p>
            </div>
        </div>
        <div class="v3816-admin-cards"></div>
    `;


    const zona =
        seccion.querySelector(
            ".v3816-admin-cards"
        );


    validos.forEach(
        boton =>
            zona.appendChild(
                boton
            )
    );


    return seccion;

}


const appCorusMostrarPanelAdministracionV3816Base =
    mostrarPanelAdministracion;


mostrarPanelAdministracion = function(
    usuario
) {

    appCorusV3816InyectarEstilos();


    appCorusMostrarPanelAdministracionV3816Base(
        usuario
    );


    const panel =
        document.querySelector(
            "#administracion .admin-panel"
        );


    const opciones =
        document.querySelector(
            "#administracion .admin-opciones"
        );


    if (
        !panel ||
        !opciones
    ) {

        return;

    }


    const intro =
        document.createElement(
            "div"
        );


    intro.className =
        "v3816-admin-intro";


    intro.innerHTML = `
        <div>
            <h3>Administración</h3>
            <p>Selecciona una herramienta del coro actual. Las opciones dependen de tu perfil.</p>
        </div>
    `;


    panel.insertBefore(
        intro,
        opciones
    );


    const botonConfiguracion =
        document.createElement(
            "button"
        );


    botonConfiguracion.id =
        "btnAdminConfigCoroV3816";


    botonConfiguracion.type =
        "button";


    botonConfiguracion.className =
        "admin-card v3816-config-card";


    botonConfiguracion.innerHTML = `
        <span class="admin-card-icono">🎨</span>
        <div>
            <strong>Configuración del coro</strong>
            <small>Nombre del cantoral, imagen del coro y color de portada</small>
        </div>
        <span>›</span>
    `;


    botonConfiguracion.addEventListener(
        "click",
        () => {

            appCorusAdminOrigenConfiguracionV3816 =
                "administracion";


            appCorusCantoralV3814AbrirIdentidad();

        }
    );


    const miembros =
        document.getElementById(
            "btnAdminMiembrosV38"
        );


    const estructura =
        document.getElementById(
            "btnAdminEstructuraV3801"
        );


    const contenedor =
        document.createElement(
            "div"
        );


    contenedor.className =
        "v3816-admin-sections";


    [
        appCorusV3816CrearSeccionAdmin(
            "Personas y acceso",
            "Miembros y acceso de consulta del coro.",
            "👥",
            [
                miembros
            ]
        ),
        appCorusV3816CrearSeccionAdmin(
            "Configuración",
            "Configura la identidad visual y el nombre del cantoral.",
            "⚙️",
            [
                botonConfiguracion
            ]
        ),
        appCorusV3816CrearSeccionAdmin(
            "Estructura de AppCorus",
            "Alta de coros y asignación de coordinadores.",
            "🏛️",
            [
                estructura
            ]
        )
    ]
    .filter(
        Boolean
    )
    .forEach(
        seccion =>
            contenedor.appendChild(
                seccion
            )
    );


    opciones.replaceWith(
        contenedor
    );
    window.PlanCoro?.administracion(botonConfiguracion);

};


const appCorusCantoralObtenerIdentidadV3816Base =
    appCorusCantoralV3814ObtenerIdentidad;


appCorusCantoralV3814ObtenerIdentidad =
    async function(
        forzar = false
    ) {

        const identidad =
            await appCorusCantoralObtenerIdentidadV3816Base(
                forzar
            );


        identidad.nombreCantoral =
            String(
                identidad.nombreCantoral ||
                ""
            )
            .trim() ||
            `Cantoral ${identidad.nombreCoro || "AppCorus"}`;


        return identidad;

    };


const appCorusCantoralAplicarIdentidadV3816Base =
    appCorusCantoralV3814AplicarIdentidad;


appCorusCantoralV3814AplicarIdentidad =
    async function() {

        const resultado =
            await appCorusCantoralAplicarIdentidadV3816Base();


        const identidad =
            await appCorusCantoralV3814ObtenerIdentidad();


        const bloque =
            document.getElementById(
                "appCorusCantoralIdentidadV3814"
            );


        if (bloque) {

            const titulo =
                bloque.querySelector(
                    "h3"
                );


            if (titulo) {

                titulo.textContent =
                    identidad.nombreCantoral;

            }

        }


        return resultado;

    };


const appCorusCantoralAbrirIdentidadV3816Base =
    appCorusCantoralV3814AbrirIdentidad;


appCorusCantoralV3814AbrirIdentidad =
    async function() {

        appCorusV3816InyectarEstilos();


        const identidad =
            await appCorusCantoralV3814ObtenerIdentidad(
                true
            );


        await appCorusCantoralAbrirIdentidadV3816Base();


        const contenedor =
            document.querySelector(
                "#administracion .v3814-identidad-form"
            );


        if (!contenedor) {

            return;

        }


        const encabezado =
            contenedor.querySelector(
                "h2"
            );


        if (encabezado) {

            encabezado.textContent =
                "⚙️ Configuración del coro";

        }


        const descripcion =
            contenedor.querySelector(
                "h2 + p"
            );


        if (descripcion) {

            descripcion.innerHTML =
                `Configura cómo se presenta <strong>${escaparHtml(identidad.nombreCoro || "este coro")}</strong> dentro del Cantoral.`;

        }


        const grid =
            contenedor.querySelector(
                ".v3814-identidad-grid"
            );


        if (grid) {

            grid.classList.add(
                "v3816-config-grid"
            );

        }


        const izquierda =
            grid?.firstElementChild;


        if (izquierda) {

            izquierda.classList.add(
                "v3816-config-block"
            );


            const campoNombre =
                document.createElement(
                    "label"
                );


            campoNombre.className =
                "v3816-config-field";


            campoNombre.innerHTML = `
                <span>Nombre del cantoral</span>
                <small>Este nombre aparecerá en la portada, el índice y el PDF completo.</small>
                <input
                    id="v3816NombreCantoral"
                    class="v3816-config-input"
                    maxlength="80"
                    value="${escaparHtml(identidad.nombreCantoral)}"
                    placeholder="Ej. Cantoral Nueva Alianza con Cristo">
            `;


            izquierda.insertBefore(
                campoNombre,
                izquierda.firstChild
            );


            const archivo =
                izquierda.querySelector(
                    "#v3814LogoInput"
                );


            if (archivo) {

                const cajaLogo =
                    document.createElement(
                        "div"
                    );


                cajaLogo.className =
                    "v3816-logo-box";


                cajaLogo.innerHTML = `
                    <img
                        id="v3816LogoActual"
                        src="${escaparHtml(identidad.logoDataUrl || APPCORUS_CANTORAL_LOGO_DEFAULT_V3814)}"
                        alt="Logo actual">
                    <div>
                        <strong>Logo del coro</strong>
                        <p>Se mostrará centrado en la portada. Si no cargas uno, AppCorus usa solo su símbolo.</p>
                    </div>
                `;


                archivo.parentNode.insertBefore(
                    cajaLogo,
                    archivo
                );

            }

        }


        const preview =
            document.getElementById(
                "v3814PortadaPreview"
            );


        if (preview) {

            preview.classList.add(
                "v3816-preview"
            );


            const tituloPreview =
                preview.querySelector(
                    "h2"
                );


            if (tituloPreview) {

                tituloPreview.textContent =
                    identidad.nombreCantoral;

            }


            const etiqueta =
                document.createElement(
                    "span"
                );


            etiqueta.className =
                "v3816-preview-label";


            etiqueta.textContent =
                "Vista previa de la portada";


            preview.appendChild(
                etiqueta
            );

        }


        const inputNombre =
            document.getElementById(
                "v3816NombreCantoral"
            );


        inputNombre?.addEventListener(
            "input",
            () => {

                const valor =
                    String(
                        inputNombre.value ||
                        ""
                    )
                    .trim() ||
                    `Cantoral ${identidad.nombreCoro || "AppCorus"}`;


                const titulo =
                    document.querySelector(
                        "#v3814PortadaPreview h2"
                    );


                if (titulo) {

                    titulo.textContent =
                        valor;

                }

            }
        );


        document.getElementById("v3814LogoInput")
            ?.addEventListener(
                "change",
                () => {

                    setTimeout(
                        () => {

                            const actual =
                                document.getElementById(
                                    "v3816LogoActual"
                                );


                            const previewLogo =
                                document.getElementById(
                                    "v3814LogoPreview"
                                );


                            if (
                                actual &&
                                previewLogo
                            ) {

                                actual.src =
                                    previewLogo.src;

                            }

                        },
                        0
                    );

                }
            );


        document.getElementById("v3814UsarDefault")
            ?.addEventListener(
                "click",
                () => {

                    const actual =
                        document.getElementById(
                            "v3816LogoActual"
                        );


                    if (actual) {

                        actual.src =
                            APPCORUS_CANTORAL_LOGO_DEFAULT_V3814;

                    }

                }
            );


        const destino =
            appCorusAdminOrigenConfiguracionV3816 ===
            "administracion"
                ? () => mostrarPanelAdministracion(
                    adminUsuario
                )
                : () => appCorusCantoralV3811IrIndice();


        [
            "v3814IdentidadVolver",
            "v3814CancelarIdentidad"
        ].forEach(
            id => {

                const original =
                    document.getElementById(
                        id
                    );


                if (!original) {

                    return;

                }


                const limpio =
                    original.cloneNode(
                        true
                    );


                original.replaceWith(
                    limpio
                );


                limpio.addEventListener(
                    "click",
                    destino
                );

            }
        );


        const volver =
            document.getElementById(
                "v3814IdentidadVolver"
            );


        if (volver) {

            volver.textContent =
                appCorusAdminOrigenConfiguracionV3816 ===
                "administracion"
                    ? "← Administración"
                    : "← Índice del Cantoral";

        }

    };


appCorusCantoralV3814GuardarIdentidad =
    async function() {

        const contexto =
            appCorusCantoralV3812ContextoAdmin();


        if (
            !contexto.usuario ||
            !contexto.credential
        ) {

            return;

        }


        const boton =
            document.getElementById(
                "v3814GuardarIdentidad"
            );


        const mensaje =
            document.getElementById(
                "v3814IdentidadMensaje"
            );


        const nombreCantoral =
            String(
                document.getElementById("v3816NombreCantoral")?.value ||
                ""
            )
            .trim();


        const color =
            String(
                document.getElementById("v3814ColorInput")?.value ||
                APPCORUS_CANTORAL_COLOR_DEFAULT_V3814
            )
            .trim()
            .toUpperCase();


        if (
            nombreCantoral.length <
            3
        ) {

            if (mensaje) {

                mensaje.hidden =
                    false;

                mensaje.className =
                    "admin-canto-mensaje error";

                mensaje.textContent =
                    "Escribe un nombre para el cantoral.";

            }


            document.getElementById(
                "v3816NombreCantoral"
            )
            ?.focus();


            return;

        }


        if (boton) {

            boton.disabled =
                true;

            boton.textContent =
                "Guardando...";

        }


        try {

            const quitarLogo =
                appCorusCantoralLogoPendienteV3814 ===
                "__APPCORUS_DEFAULT__";


            const logoDataUrl =
                quitarLogo
                    ? ""
                    : appCorusCantoralLogoPendienteV3814;


            const respuesta =
                await fetch(
                    URL_API,
                    {
                        method:
                            "POST",
                        cache:
                            "no-store",
                        body:
                            JSON.stringify({
                                accion:
                                    "guardarIdentidadCantoral",
                                credential:
                                    contexto.credential,
                                idCoro:
                                    appCorusCantoralV3814IdCoroActual(),
                                nombreCantoral:
                                    nombreCantoral,
                                color:
                                    color,
                                logoDataUrl:
                                    logoDataUrl,
                                quitarLogo:
                                    quitarLogo
                            })
                    }
                );


            const resultado =
                await respuesta.json();


            if (!resultado.ok) {

                throw new Error(
                    resultado.error ||
                    "No fue posible guardar la configuración del coro."
                );

            }


            appCorusCantoralIdentidadCacheV3814.delete(
                appCorusCantoralV3814IdCoroActual()
            );


            if (mensaje) {

                mensaje.hidden =
                    false;

                mensaje.className =
                    "admin-canto-mensaje v3811-success";

                mensaje.textContent =
                    "✓ Configuración guardada correctamente.";

            }


            setTimeout(
                () => {

                    if (
                        appCorusAdminOrigenConfiguracionV3816 ===
                        "administracion"
                    ) {

                        mostrarPanelAdministracion(
                            adminUsuario
                        );

                    } else {

                        appCorusCantoralV3811IrIndice();

                    }

                },
                450
            );

        } catch(error) {

            console.error(
                "Error guardando configuración del coro:",
                error
            );


            if (mensaje) {

                mensaje.hidden =
                    false;

                mensaje.className =
                    "admin-canto-mensaje error";

                mensaje.textContent =
                    error.message ||
                    "No fue posible guardar la configuración del coro.";

            }

        } finally {

            if (boton) {

                boton.disabled =
                    false;

                boton.textContent =
                    "Guardar configuración";

            }

        }

    };


const appCorusCantoralBotonIdentidadV3816Base =
    appCorusCantoralV3814BotonIdentidad;


appCorusCantoralV3814BotonIdentidad = function() {
    document.getElementById("appCorusCantoralIdentidadBtnV3814")?.remove();
};


console.log(
    "✅ AppCorus V3.8.1.6 - Administración reorganizada, nombre del Cantoral e identidad visible"
);

// ======================================================
// APPCORUS V3.8.1.8 - USUARIOS Y PERMISOS SIMPLIFICADOS
// Mejora UI/UX sin alterar la operación existente.
// - Miembros del coro permanecen separados de usuarios administrativos.
// - V3.9.1.1: Tesorero vuelve como perfil financiero explícito, con cargo por coro.
// - Alta y edición de coordinadores desde una sola pantalla.
// ======================================================
(function(){
    const VERSION_USUARIOS = "3.8.1.8";

    const normalizar = v => String(v || "").trim();
    const correoNormal = v => normalizar(v).toLowerCase();

    function esSuperActual(){
        return typeof appCorusV3801EsSuper === "function" && appCorusV3801EsSuper(adminUsuario);
    }

    function rolVisible(u){
        const rol = normalizar(u?.rol);
        return /tesorer/i.test(rol) ? "Tesorero" : (rol || "Coordinador de coro");
    }

    function usuarioTieneTesoreria(u){
        return Boolean(u?.tesoreria) || /tesorer/i.test(normalizar(u?.rol));
    }

    function nombreCoro(estructura,id){
        return estructura.coros.find(c=>c.idCoro===id)?.nombreCoro || id || "Sin coro";
    }

    function estadoBadge(activo){
        return activo
            ? `<span class="v3818-badge v3818-badge-ok">Activo</span>`
            : `<span class="v3818-badge v3818-badge-off">Inactivo</span>`;
    }

    function permisoBadge(u){
        return usuarioTieneTesoreria(u)
            ? `<span class="v3818-badge v3818-badge-money">💰 Tesorería</span>`
            : "";
    }

    async function apiUsuarios(accion,payload={}){
        const r = await fetch(URL_API,{
            method:"POST",
            body:JSON.stringify({accion,sessionToken:adminCredential,...payload})
        });
        const d = await r.json();
        if(!d?.ok) throw new Error(d?.error || "No fue posible completar la operación.");
        return d;
    }

    async function abrirAdminUsuariosV3818(){
        appCorusV38SincronizarGlobals?.();
        if(!adminUsuario || !adminCredential || !appCorusV3801PuedeEstructura(adminUsuario)) return abrirAccesoAdministracion();
        mostrarSeccion("administracion");
        const seccion=document.getElementById("administracion");
        if(!seccion)return;
        const esSuper=esSuperActual();

        seccion.innerHTML=`
        <div class="admin-eventos v3818-users-screen">
          <div class="admin-eventos-cabecera v3818-users-head">
            <div>
              <button class="admin-volver" id="v3818UsersVolver" type="button">← Administración</button>
              <h2>👥 Usuarios y permisos</h2>
              <p>Administra quién puede entrar con Google, a qué coro pertenece y qué funciones puede utilizar.</p>
            </div>
            <button id="v3818IrCoros" class="admin-btn-secundario v3818-coro-link" type="button">🎶 Administrar coros</button>
          </div>

          <div id="v3818UsersMensaje"></div>

          <div class="v3818-summary" aria-label="Resumen de usuarios">
            <div><span>Usuarios activos</span><strong id="v3818CountActivos">—</strong></div>
            <div><span>Con Tesorería</span><strong id="v3818CountTes">—</strong></div>
            <div><span>Coros</span><strong id="v3818CountCoros">—</strong></div>
          </div>

          <div class="v3818-toolbar">
            <div class="v3818-search-wrap">
              <span>⌕</span>
              <input id="v3818BuscarUsuario" aria-label="Buscar usuario por nombre o correo" type="search" placeholder="Buscar por nombre o correo" autocomplete="off">
            </div>
            <select id="v3818FiltroCoro" aria-label="Filtrar usuarios por coro" title="Este control solo filtra la lista de usuarios; no cambia el coro activo."><option value="">Filtrar usuarios: todos los coros</option></select>
            <select id="v3818FiltroEstado" aria-label="Filtrar por estado"><option value="ACTIVOS">Activos</option><option value="TODOS">Todos</option><option value="INACTIVOS">Inactivos</option></select>
            <button id="v3818NuevoUsuario" class="admin-btn-guardar v3818-new-user" type="button">＋ Agregar usuario</button>
          </div>

          <div class="v3818-user-layout">
            <section class="v3818-user-list-section">
              <div class="appcorus-v38-member-title"><h3>Personas con acceso administrativo</h3><span id="v3818UsersConteo"></span></div>
              <div id="v3818UsersLista" class="v3818-user-list"><div class="admin-validando">Cargando usuarios…</div></div>
            </section>

            <aside id="v3818Editor" class="v3818-editor" hidden>
              <div class="v3818-editor-head">
                <div><span class="v3818-eyebrow">ACCESO</span><h3 id="v3818EditorTitulo">Agregar usuario</h3><p id="v3818EditorAyuda">Si el correo todavía no existe, AppCorus creará el acceso automáticamente.</p></div>
                <button id="v3818CerrarEditor" class="appcorus-v3805-cerrar" type="button" aria-label="Cerrar">×</button>
              </div>
              <form id="v3818UserForm" class="appcorus-v38-user-form v3818-flat-form" novalidate>
                <label>Nombre <span>Obligatorio</span><input id="v3818Nombre" maxlength="100" placeholder="Ej. María López" required></label>
                <label>Correo de Google <span>Obligatorio</span><input id="v3818Email" type="email" maxlength="160" placeholder="correo@gmail.com" required><small>Usará este correo para iniciar sesión en AppCorus.</small></label>
                <label>Coro <span>Obligatorio</span><select id="v3818Coro" required><option value="">Selecciona un coro</option></select></label>
                ${esSuper ? `<label>Tipo de acceso <span>Obligatorio</span><select id="v3818Rol"><option value="Coordinador de coro">Coordinador de coro</option><option value="Tesorero">Tesorero</option><option value="Coordinador General">Coordinador General</option><option value="Superadministrador">Superadministrador</option></select><small>Para la mayoría de los casos usa “Coordinador de coro”.</small></label>` : `<label>Tipo de acceso <span>Obligatorio</span><select id="v3818Rol"><option value="Coordinador de coro">Coordinador de coro</option><option value="Tesorero">Tesorero</option></select></label>`}
                ${`<label id="v3911CargoWrap" hidden>Cargo de Tesorería <span>Obligatorio</span><select id="v3911Cargo" disabled><option value="TITULAR">Titular</option><option value="SUPLENTE">Suplente</option></select><small>Acceso exclusivo a Tesorería del coro elegido. Para sustituir a otra persona, usa Encargados de Tesorería.</small></label>`}
                ${esSuper ? `<label class="v3818-permission-toggle"><div><strong>Administrar Tesorería</strong><small>Puede cobrar cuotas y registrar ingresos/gastos del coro asignado.</small></div><input id="v3818Tesoreria" type="checkbox" role="switch"></label>` : ""}
                <div class="v3818-form-note">ℹ️ Las cuentas activas de otro coro no pueden reasignarse. Las inactivas se pueden reactivar con confirmación. Para un coordinador activo del mismo coro, usa Encargados de Tesorería.</div>
                <div id="v3912FormError" class="admin-error" role="alert" tabindex="-1" hidden></div>
                <div class="appcorus-v3805-form-actions"><button id="v3818GuardarUsuario" class="admin-btn-guardar" type="submit">Guardar usuario</button><button id="v3818CancelarUsuario" class="admin-btn-secundario" type="button">Cancelar</button></div>
              </form>
            </aside>
          </div>
        </div>`;

        document.getElementById("v3818UsersVolver")?.addEventListener("click",()=>mostrarPanelAdministracion(adminUsuario));
        document.getElementById("v3818IrCoros")?.addEventListener("click",()=>abrirAdminCorosV3818());

        let estructura={coros:[],coordinadores:[]};
        let editando="";

        const msg=html=>{const e=document.getElementById("v3818UsersMensaje");if(e)e.innerHTML=html||"";};
        const editor=document.getElementById("v3818Editor");

        function actualizarTipoAcceso(){
            const esTes=document.getElementById("v3818Rol")?.value==="Tesorero";
            const wrap=document.getElementById("v3911CargoWrap"), cargo=document.getElementById("v3911Cargo");
            if(wrap)wrap.hidden=!esTes;if(cargo)cargo.disabled=!esTes;
            const permiso=document.getElementById("v3818Tesoreria")?.closest("label");if(permiso)permiso.hidden=esTes;
        }
        function errorFormulario(texto=""){
            const aviso=document.getElementById("v3912FormError");if(!aviso)return;
            aviso.textContent=texto;aviso.hidden=!texto;
            if(texto){aviso.focus({preventScroll:true});aviso.scrollIntoView({block:"nearest"});}
        }
        function abrirEditor(usuario=null){
            errorFormulario();
            editando=correoNormal(usuario?.email);
            document.getElementById("v3818EditorTitulo").textContent=usuario?"Editar usuario":"Agregar usuario";
            document.getElementById("v3818EditorAyuda").textContent=usuario?"Actualiza sus datos y permisos. Los cambios se aplican al siguiente inicio de sesión.":"Si el correo todavía no existe, AppCorus creará el acceso automáticamente.";
            document.getElementById("v3818Nombre").value=usuario?.nombre||"";
            document.getElementById("v3818Email").value=usuario?.email||"";
            document.getElementById("v3818Coro").value=usuario?.idCoro||"";
            const rol=document.getElementById("v3818Rol");if(rol)rol.value=rolVisible(usuario);
            const tes=document.getElementById("v3818Tesoreria");if(tes){tes.checked=usuarioTieneTesoreria(usuario);tes.disabled=rol?.value!=="Coordinador de coro";if(tes.disabled)tes.checked=false;}
            const cargo=document.getElementById("v3911Cargo");if(cargo)cargo.value=usuario?.cargoTesoreria==="SUPLENTE"?"SUPLENTE":"TITULAR";
            actualizarTipoAcceso();
            editor.hidden=false;
            editor.scrollIntoView({behavior:"smooth",block:"nearest"});
            setTimeout(()=>document.getElementById("v3818Nombre")?.focus(),50);
        }
        function cerrarEditor(){
            errorFormulario();
            editando="";
            document.getElementById("v3818UserForm")?.reset();
            editor.hidden=true;
        }
        document.getElementById("v3818NuevoUsuario")?.addEventListener("click",()=>abrirEditor());
        document.getElementById("v3818CerrarEditor")?.addEventListener("click",cerrarEditor);
        document.getElementById("v3818CancelarUsuario")?.addEventListener("click",cerrarEditor);

        function cargarSelects(){
            const opciones=estructura.coros.filter(c=>c.activo).map(c=>`<option value="${escaparHtml(c.idCoro)}">${escaparHtml(c.nombreCoro)}</option>`).join("");
            const sel=document.getElementById("v3818Coro");if(sel)sel.innerHTML=`<option value="">Selecciona un coro</option>${opciones}`;
            const filtro=document.getElementById("v3818FiltroCoro");if(filtro)filtro.innerHTML=`<option value="">Filtrar usuarios: todos los coros</option>${opciones}`;
        }

        function render(){
            const q=normalizar(document.getElementById("v3818BuscarUsuario")?.value).toLowerCase();
            const fc=document.getElementById("v3818FiltroCoro")?.value||"";
            const fe=document.getElementById("v3818FiltroEstado")?.value||"ACTIVOS";
            let lista=[...estructura.coordinadores];
            if(q){const plegar=v=>String(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();lista=lista.filter(u=>plegar(`${u.nombre||""} ${u.email||""}`).includes(plegar(q)));}
            if(fc)lista=lista.filter(u=>u.idCoro===fc);
            if(fe==="ACTIVOS")lista=lista.filter(u=>u.activo);
            if(fe==="INACTIVOS")lista=lista.filter(u=>!u.activo);

            const activos=estructura.coordinadores.filter(u=>u.activo).length;
            const tesCount=estructura.coordinadores.filter(u=>u.activo&&usuarioTieneTesoreria(u)).length;
            document.getElementById("v3818CountActivos").textContent=activos;
            document.getElementById("v3818CountTes").textContent=tesCount;
            document.getElementById("v3818CountCoros").textContent=estructura.coros.filter(c=>c.activo).length;
            document.getElementById("v3818UsersConteo").textContent=`${lista.length} mostrado${lista.length===1?"":"s"}`;

            const zona=document.getElementById("v3818UsersLista");
            if(!lista.length){zona.innerHTML=`<div class="appcorus-v38-user-empty"><strong>No hay usuarios con estos filtros.</strong><br><small>Prueba otra búsqueda o agrega un nuevo usuario.</small></div>`;return;}
            zona.innerHTML=lista.map(u=>`
              <article class="v3818-user-row ${u.activo?"":"is-inactive"}">
                <div class="v3818-user-avatar">${escaparHtml((u.nombre||u.email||"U").charAt(0).toUpperCase())}</div>
                <div class="v3818-user-info">
                  <div class="v3818-user-name"><strong>${escaparHtml(u.nombre||u.email)}</strong>${estadoBadge(u.activo)}${permisoBadge(u)}</div>
                  <span>${escaparHtml(rolVisible(u))}${u.cargoTesoreria?` · ${escaparHtml(u.cargoTesoreria==="TITULAR"?"Titular":u.cargoTesoreria==="SUPLENTE"?"Suplente":u.cargoTesoreria==="LEGADO"?"Acceso anterior":"Sin asignación")}`:""} · ${escaparHtml(nombreCoro(estructura,u.idCoro))}</span>
                  <small>${escaparHtml(u.email)}</small>
                </div>
                <div class="v3818-user-actions">
                  <button type="button" data-edit="${escaparHtml(u.email)}">Editar</button>
                  <button type="button" data-state="${escaparHtml(u.email)}" data-active="${u.activo?"0":"1"}">${u.activo?"Desactivar":"Reactivar"}</button>
                </div>
              </article>`).join("");

            zona.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>{
                const u=estructura.coordinadores.find(x=>correoNormal(x.email)===correoNormal(b.dataset.edit));if(u)abrirEditor(u);
            }));
            zona.querySelectorAll("[data-state]").forEach(b=>b.addEventListener("click",async()=>{
                const u=estructura.coordinadores.find(x=>correoNormal(x.email)===correoNormal(b.dataset.state));
                if(!u)return;
                const activar=b.dataset.active==="1";
                if(!activar && !confirm(`¿Desactivar el acceso de ${u.nombre||u.email}?`))return;
                if(activar){abrirEditor(u);return;}
                try{msg(`<div class="admin-validando">Actualizando acceso…</div>`);await apiUsuarios("cambiarEstadoCoordinadorAdmin",{email:u.email,activo:activar});msg(`<div class="admin-exito">✅ Acceso ${activar?"reactivado":"desactivado"}.</div>`);await cargar();}
                catch(e){msg(`<div class="admin-error">${escaparHtml(e.message)}</div>`);}
            }));
        }

        ["v3818BuscarUsuario","v3818FiltroCoro","v3818FiltroEstado"].forEach(id=>{
            document.getElementById(id)?.addEventListener(id==="v3818BuscarUsuario"?"input":"change",render);
        });

        async function cargar(){
            try{
                const d=await apiUsuarios("obtenerEstructuraAdmin");
                estructura=d;
                const filtro=document.getElementById("v3818FiltroCoro");
                const anterior=filtro?.value || "";
                cargarSelects();
                if(filtro) filtro.value=anterior;
                render();
            }catch(e){msg(`<div class="admin-error">${escaparHtml(e.message)}</div>`);}
        }

        document.getElementById("v3818Rol")?.addEventListener("change",e=>{
            actualizarTipoAcceso();
            const tes=document.getElementById("v3818Tesoreria");
            if(tes){
                const coord=e.target.value==="Coordinador de coro";
                tes.disabled=!coord;
                if(!coord)tes.checked=false;
            }
            if(e.target.value==="Coordinador General"){
                const global=estructura.coros.find(c=>String(c.nombreCoro||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").includes("reina de los martires"));
                if(global)document.getElementById("v3818Coro").value=global.idCoro;
            }
        });

        document.getElementById("v3818UserForm")?.addEventListener("submit",async e=>{
            e.preventDefault();
            const coordinador={
                nombre:normalizar(document.getElementById("v3818Nombre")?.value),
                email:correoNormal(document.getElementById("v3818Email")?.value),
                idCoro:document.getElementById("v3818Coro")?.value||"",
                rol:document.getElementById("v3818Rol")?.value||"Coordinador de coro",
                emailOriginal:editando,
                tesoreria:Boolean(document.getElementById("v3818Tesoreria")?.checked),
                cargoTesoreria:document.getElementById("v3911Cargo")?.value||"TITULAR"
            };
            errorFormulario();
            if(coordinador.nombre.length<2||!/^\S+@\S+\.\S+$/.test(coordinador.email)||!coordinador.idCoro){errorFormulario("Completa nombre, correo de Google válido y coro.");return;}
            const previa=estructura.coordinadores.find(u=>correoNormal(u.email)===correoNormal(editando||coordinador.email));
            if(previa&&!previa.activo){
                if(!confirm(`Reactivar ${previa.nombre||previa.email}\nAnterior: ${rolVisible(previa)} · ${nombreCoro(estructura,previa.idCoro)}\nNueva asignación: ${coordinador.rol} · ${nombreCoro(estructura,coordinador.idCoro)}\nSe conserva el ID y se revocan las sesiones anteriores. ¿Continuar?`))return;
                coordinador.confirmarReactivacion=true;
            }else if(previa&&coordinador.rol==="Tesorero"){
                if(previa.idCoro!==coordinador.idCoro){errorFormulario(`Esta cuenta está activa en ${nombreCoro(estructura,previa.idCoro)}. Debe desactivarse antes de reasignarla.`);return;}
                if(rolVisible(previa)!=="Tesorero"){errorFormulario(rolVisible(previa)==="Coordinador de coro"?"Este correo ya es coordinador de este coro. Usa Encargados de Tesorería para asignar el cargo sin cambiar su perfil.":"Este correo ya tiene otro perfil administrativo.");return;}
            }
            const btn=document.getElementById("v3818GuardarUsuario");btn.disabled=true;btn.textContent="Guardando…";
            try{
                const d=await apiUsuarios(coordinador.rol==="Tesorero"?"tesoreriaAltaUsuario":"guardarCoordinadorAdmin",{coordinador,idCoro:coordinador.idCoro});
                cerrarEditor();
                let extra=d.tesoreriaReemplazada?` El responsable anterior de Tesorería fue sustituido.`:"";
                msg(`<div class="admin-exito">✅ Usuario guardado correctamente.${extra}</div>`);
                await cargar();
            }catch(err){errorFormulario(err.message||"No se guardó el usuario. Inténtalo de nuevo.");}
            finally{btn.disabled=false;btn.textContent="Guardar usuario";}
        });

        await cargar();
    }

    async function abrirAdminCorosV3818(){
        appCorusV38SincronizarGlobals?.();
        if(!adminUsuario || !adminCredential || !appCorusV3801PuedeEstructura(adminUsuario))return abrirAccesoAdministracion();
        mostrarSeccion("administracion");
        const seccion=document.getElementById("administracion");if(!seccion)return;
        seccion.innerHTML=`
        <div class="admin-eventos v3818-coros-screen">
          <div class="admin-eventos-cabecera"><div><button class="admin-volver" id="v3818CorosVolver" type="button">← Usuarios y permisos</button><h2>🎶 Coros</h2><p>Alta y configuración básica de los coros disponibles en AppCorus.</p></div><button id="v3818NuevoCoro" class="admin-btn-guardar" type="button">＋ Crear coro</button></div>
          <div id="v3818CorosMensaje"></div>
          <form id="v3818CoroForm" class="appcorus-v38-user-form v3818-coro-form" hidden novalidate>
            <div class="v3818-editor-head"><div><span class="v3818-eyebrow">CORO</span><h3 id="v3818CoroTitulo">Crear coro</h3><p>La clave es la que usarán los integrantes para entrar en modo consulta.</p></div><button id="v3818CerrarCoro" class="appcorus-v3805-cerrar" type="button">×</button></div>
            <label>Nombre del coro <span>Obligatorio</span><input id="v3818CoroNombre" maxlength="90" required></label>
            <label>Clave de miembros <span id="v3818ClaveObligatoria">Obligatorio</span><input id="v3818CoroClave" type="password" inputmode="numeric" maxlength="6" placeholder="4 a 6 dígitos"></label>
            <div class="appcorus-v3805-form-actions"><button class="admin-btn-guardar" type="submit">Guardar coro</button><button id="v3818CancelarCoro" class="admin-btn-secundario" type="button">Cancelar</button></div>
          </form>
          <section class="appcorus-v3801-listado"><div class="appcorus-v38-member-title"><h3>Coros registrados</h3><span id="v3818CorosConteo"></span></div><div id="v3818CorosLista" class="v3818-coro-grid"><div class="admin-validando">Cargando coros…</div></div></section>
        </div>`;
        document.getElementById("v3818CorosVolver")?.addEventListener("click",abrirAdminUsuariosV3818);
        let estructura={coros:[],coordinadores:[]},editando="";
        const msg=html=>{const e=document.getElementById("v3818CorosMensaje");if(e)e.innerHTML=html||"";};
        function cerrar(){editando="";document.getElementById("v3818CoroForm")?.reset();document.getElementById("v3818CoroForm").hidden=true;document.getElementById("v3818CoroTitulo").textContent="Crear coro";document.getElementById("v3818ClaveObligatoria").textContent="Obligatorio";document.getElementById("v3818CoroClave").placeholder="4 a 6 dígitos";}
        function abrir(c=null){editando=c?.idCoro||"";document.getElementById("v3818CoroTitulo").textContent=c?`Editar ${c.nombreCoro}`:"Crear coro";document.getElementById("v3818CoroNombre").value=c?.nombreCoro||"";document.getElementById("v3818CoroClave").value="";document.getElementById("v3818ClaveObligatoria").textContent=c?"Opcional":"Obligatorio";document.getElementById("v3818CoroClave").placeholder=c?"Deja vacío para conservar la actual":"4 a 6 dígitos";document.getElementById("v3818CoroForm").hidden=false;document.getElementById("v3818CoroForm").scrollIntoView({behavior:"smooth",block:"nearest"});}
        document.getElementById("v3818NuevoCoro")?.addEventListener("click",()=>abrir());document.getElementById("v3818CerrarCoro")?.addEventListener("click",cerrar);document.getElementById("v3818CancelarCoro")?.addEventListener("click",cerrar);
        function render(){const z=document.getElementById("v3818CorosLista");document.getElementById("v3818CorosConteo").textContent=`${estructura.coros.filter(c=>c.activo).length} activos`;z.innerHTML=estructura.coros.map(c=>{const n=estructura.coordinadores.filter(u=>u.activo&&u.idCoro===c.idCoro).length;return `<article class="v3818-coro-card ${c.activo?"":"is-inactive"}"><div class="v3818-coro-icon">🎼</div><div><strong>${escaparHtml(c.nombreCoro)}</strong><span>${n} coordinador${n===1?"":"es"}</span><small>${escaparHtml(c.idCoro)}</small></div><button type="button" data-coro="${escaparHtml(c.idCoro)}">Editar</button></article>`;}).join("")||`<div class="appcorus-v38-user-empty">No hay coros registrados.</div>`;z.querySelectorAll("[data-coro]").forEach(b=>b.addEventListener("click",()=>{const c=estructura.coros.find(x=>x.idCoro===b.dataset.coro);if(c)abrir(c);}));}
        async function cargar(){try{estructura=await apiUsuarios("obtenerEstructuraAdmin");render();}catch(e){msg(`<div class="admin-error">${escaparHtml(e.message)}</div>`);}}
        document.getElementById("v3818CoroForm")?.addEventListener("submit",async e=>{e.preventDefault();const nombre=normalizar(document.getElementById("v3818CoroNombre")?.value),clave=normalizar(document.getElementById("v3818CoroClave")?.value);if(nombre.length<3)return msg(`<div class="admin-error">Escribe el nombre del coro.</div>`);if(!editando&&!/^\d{4,6}$/.test(clave))return msg(`<div class="admin-error">La clave debe tener entre 4 y 6 dígitos.</div>`);if(editando&&clave&&!/^\d{4,6}$/.test(clave))return msg(`<div class="admin-error">La nueva clave debe tener entre 4 y 6 dígitos.</div>`);try{msg(`<div class="admin-validando">Guardando coro…</div>`);if(editando)await apiUsuarios("editarCoroAdmin",{coro:{idCoro:editando,nombreCoro:nombre,clave}});else await apiUsuarios("crearCoro",{nombreCoro:nombre,clave});cerrar();msg(`<div class="admin-exito">✅ Coro guardado correctamente.</div>`);await cargar();}catch(err){msg(`<div class="admin-error">${escaparHtml(err.message)}</div>`);}});
        await cargar();
    }

    // Mantiene compatibilidad con cualquier enlace anterior.
    window.abrirAdminUsuariosV3818=abrirAdminUsuariosV3818;
    window.abrirAdminCorosV3818=abrirAdminCorosV3818;
    window.abrirAdminEstructuraV3801=abrirAdminUsuariosV3818;

    // Ajusta la tarjeta existente sin agregar más ruido al panel principal.
    const basePanel=window.mostrarPanelAdministracion;
    if(typeof basePanel==="function" && !basePanel.__v3818Users){
        const nuevo=function(usuario){
            basePanel(usuario);
            setTimeout(()=>{
                const b=document.getElementById("btnAdminEstructuraV3801");
                if(b){
                    b.innerHTML=`<span class="admin-card-icono">🔐</span><div><strong>Usuarios y permisos</strong><small>Coordinadores, accesos y Tesorería</small></div><span>›</span>`;
                    const sec=b.closest(".v3816-admin-section");
                    const h=sec?.querySelector(".v3816-admin-section-head h3");
                    const p=sec?.querySelector(".v3816-admin-section-head p");
                    if(h)h.textContent="Usuarios de AppCorus";
                    if(p)p.textContent="Controla quién administra cada coro y qué funciones tiene habilitadas.";
                }
            },0);
        };
        nuevo.__v3818Users=true;
        window.mostrarPanelAdministracion=nuevo;
    }

    console.log("✅ AppCorus V"+VERSION_USUARIOS+" · Administración de usuarios simplificada");
})();


// ======================================================
// APPCORUS V3.8.2.9 - UI/UX INTEGRAL SOBRE BASE FUNCIONAL V3.8.2.6
// Sin cambios de lógica: la capa visual vive en css/uiux-3828.css.
// - Coordinador: selecciona coro + Google en la misma pantalla.
// - Coordinador del coro puede asignar/revocar al Tesorero.
// - Tesorero usa la misma entrada "Coordinador", pero solo ve Tesorería.
// - Superadministrador conserva acceso completo.
// ======================================================
(function(){
  const VERSION=String(window.APPCORUS_REVISION || "3.8.5.2");
  const baseUsuarios=window.abrirAdminUsuariosV3818;
  const baseEstructura=window.abrirAdminEstructuraV3801;

  const norm=v=>String(v||"").trim();
  const mail=v=>norm(v).toLowerCase();
  const roleNorm=u=>norm(u?.rol).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const perfil=u=>norm(u?.perfil).toUpperCase();
  const esSuper=u=>typeof appCorusV3801EsSuper==="function"&&appCorusV3801EsSuper(u);
  const esGeneral=u=>!esSuper(u)&&typeof esAdministradorGeneral==="function"&&esAdministradorGeneral(u);
  const esTesorero=u=>perfil(u)==="TESORERO"||["tesorero","tesoreria"].includes(roleNorm(u));
  const esCoordinadorLocal=u=>!esSuper(u)&&!esGeneral(u)&&!esTesorero(u)&&(
    perfil(u)==="COORDINADOR"||["coordinador","coordinador de coro","administrador de coro"].includes(roleNorm(u))
  );

  async function api(accion,payload={}){
    const r=await fetch(URL_API,{method:"POST",body:JSON.stringify({accion,sessionToken:adminCredential,...payload})});
    const d=await r.json();
    if(!d?.ok)throw new Error(d?.error||"No fue posible completar la operación.");
    return d;
  }

  async function abrirTesoreroCoordinador(){
    appCorusV38SincronizarGlobals?.();
    if(!adminUsuario||!adminCredential||!esCoordinadorLocal(adminUsuario))return abrirAccesoAdministracion();
    mostrarSeccion("administracion");
    const sec=document.getElementById("administracion");
    if(!sec)return;
    const ses=appCorusV38LeerSesion?.();
    const idCoro=String(ses?.idCoroActual||adminUsuario.idCoro||"").trim().toUpperCase();
    const nombreCoro=adminUsuario.nombreCoro||"Tu coro";

    sec.innerHTML=`
      <div class="admin-eventos v3819-tes-user-screen">
        <div class="admin-eventos-cabecera">
          <div>
            <button class="admin-volver" id="v3819TesVolver" type="button">← Administración</button>
            <h2>🔐 Acceso de Tesorería</h2>
            <p>Asigna a la persona que ayudará a llevar las cuotas y movimientos de <strong>${escaparHtml(nombreCoro)}</strong>.</p>
          </div>
        </div>

        <div class="v3819-access-info">
          <span class="v3819-access-icon">✓</span>
          <div><strong>Tú ya tienes acceso</strong><small>Como Coordinador puedes entrar a Tesorería y supervisar todos sus movimientos.</small></div>
        </div>

        <div id="v3819TesMensaje"></div>

        <section class="v3819-treasurer-card">
          <div class="v3819-treasurer-title">
            <div><span class="v3818-eyebrow">TESORERO</span><h3>Persona encargada</h3><p>Entrará desde <b>Coordinador</b>, seleccionará este coro y continuará con su cuenta de Google.</p></div>
            <button id="v3819AsignarTes" class="admin-btn-guardar" type="button">＋ Asignar tesorero</button>
          </div>
          <div id="v3819TesActual" class="v3819-current-treasurer"><div class="admin-validando">Cargando acceso…</div></div>
        </section>

        <form id="v3819TesForm" class="appcorus-v38-user-form v3819-treasurer-form" hidden novalidate>
          <div class="v3818-editor-head">
            <div><span class="v3818-eyebrow">NUEVO ACCESO</span><h3 id="v3819TesFormTitle">Asignar tesorero</h3><p>No necesitas registrar primero a la persona en Google Sheets.</p></div>
            <button id="v3819TesCerrar" class="appcorus-v3805-cerrar" type="button" aria-label="Cerrar">×</button>
          </div>
          <label>Nombre <span>Obligatorio</span><input id="v3819TesNombre" maxlength="100" placeholder="Ej. María López" required></label>
          <label>Correo de Google <span>Obligatorio</span><input id="v3819TesEmail" type="email" maxlength="160" placeholder="correo@gmail.com" required><small>Debe ser la cuenta de Google que utilizará para entrar.</small></label>
          <div class="v3819-fixed-coro"><span>Coro</span><strong>${escaparHtml(nombreCoro)}</strong><small>El acceso quedará limitado a este coro.</small></div>
          <div class="v3819-permission-explain"><span>💰</span><div><strong>Solo Tesorería</strong><small>Podrá cobrar cuotas, registrar ingresos y gastos, consultar adeudos y reportes. No verá Eventos, Esquemas, Cantoral, Integrantes ni Usuarios.</small></div></div>
          <div class="appcorus-v3805-form-actions"><button id="v3819TesGuardar" class="admin-btn-guardar" type="submit">Dar acceso a Tesorería</button><button id="v3819TesCancelar" class="admin-btn-secundario" type="button">Cancelar</button></div>
        </form>
      </div>`;

    document.getElementById("v3819TesVolver")?.addEventListener("click",()=>mostrarPanelAdministracion(adminUsuario));
    const form=document.getElementById("v3819TesForm");
    const msg=t=>{const e=document.getElementById("v3819TesMensaje");if(e)e.innerHTML=t||"";};
    let actual=null;

    function cerrar(){form.hidden=true;form.reset();actual=null;document.getElementById("v3819TesFormTitle").textContent="Asignar tesorero";}
    function abrir(u=null){actual=u||null;document.getElementById("v3819TesNombre").value=u?.nombre||"";document.getElementById("v3819TesEmail").value=u?.email||"";document.getElementById("v3819TesFormTitle").textContent=u?"Editar acceso de Tesorería":"Asignar tesorero";form.hidden=false;form.scrollIntoView({behavior:"smooth",block:"nearest"});setTimeout(()=>document.getElementById("v3819TesNombre")?.focus(),50);}
    document.getElementById("v3819AsignarTes")?.addEventListener("click",()=>abrir());
    document.getElementById("v3819TesCerrar")?.addEventListener("click",cerrar);
    document.getElementById("v3819TesCancelar")?.addEventListener("click",cerrar);

    async function cargar(){
      try{
        const d=await api("obtenerEstructuraAdmin");
        const lista=Array.isArray(d.coordinadores)?d.coordinadores:[];
        const vigentes=lista.filter(u=>u.activo&&u.idCoro===idCoro&&(/tesorer/i.test(String(u.rol||""))||u.tesoreria));
        const z=document.getElementById("v3819TesActual");
        if(!vigentes.length){
          z.innerHTML=`<div class="v3819-empty-treasurer"><span>💰</span><div><strong>Aún no hay tesorero asignado</strong><small>Puedes usar Tesorería tú mismo o dar acceso a otra persona.</small></div></div>`;
          return;
        }
        const u=vigentes[0];
        z.innerHTML=`<article class="v3819-treasurer-person"><div class="v3819-treasurer-avatar">${escaparHtml(String(u.nombre||"T").charAt(0).toUpperCase())}</div><div class="v3819-treasurer-data"><strong>${escaparHtml(u.nombre||"Tesorero")}</strong><span>${escaparHtml(u.email||"")}</span><small>💰 Solo Tesorería · ${escaparHtml(nombreCoro)}</small></div><div class="v3819-treasurer-actions"><button type="button" data-edit>Editar</button><button type="button" class="danger" data-off>Quitar acceso</button></div></article>`;
        z.querySelector("[data-edit]")?.addEventListener("click",()=>abrir(u));
        z.querySelector("[data-off]")?.addEventListener("click",async()=>{
          if(!confirm(`¿Quitar el acceso de Tesorería a ${u.nombre||u.email}?`))return;
          try{await api("cambiarEstadoCoordinadorAdmin",{email:u.email,activo:false});msg(`<div class="admin-exito">✅ Acceso de Tesorería retirado.</div>`);await cargar();}
          catch(e){msg(`<div class="admin-error">${escaparHtml(e.message)}</div>`);}
        });
      }catch(e){msg(`<div class="admin-error">${escaparHtml(e.message)}</div>`);}
    }

    form?.addEventListener("submit",async e=>{
      e.preventDefault();
      const nombre=norm(document.getElementById("v3819TesNombre")?.value);
      const email=mail(document.getElementById("v3819TesEmail")?.value);
      if(nombre.length<2)return msg(`<div class="admin-error">Escribe el nombre de la persona.</div>`);
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return msg(`<div class="admin-error">Escribe un correo de Google válido.</div>`);
      const btn=document.getElementById("v3819TesGuardar");btn.disabled=true;btn.textContent="Guardando…";
      try{
        const d=await api("guardarCoordinadorAdmin",{coordinador:{nombre,email,idCoro,rol:"Tesorero",emailOriginal:mail(actual?.email),tesoreria:true}});
        cerrar();
        msg(`<div class="admin-exito">✅ ${escaparHtml(nombre)} ya puede entrar a Tesorería con Google.${d.tesoreriaReemplazada?" El acceso anterior fue sustituido.":""}</div>`);
        await cargar();
      }catch(err){msg(`<div class="admin-error">${escaparHtml(err.message)}</div>`);}
      finally{btn.disabled=false;btn.textContent="Dar acceso a Tesorería";}
    });

    await cargar();
  }

  function abrirUsuarios(){
    appCorusV38SincronizarGlobals?.();
    if(esCoordinadorLocal(adminUsuario))return abrirTesoreroCoordinador();
    if(typeof baseUsuarios==="function")return baseUsuarios();
    if(typeof baseEstructura==="function")return baseEstructura();
  }

  window.abrirAdminUsuariosV3819=abrirUsuarios;
  window.abrirAdminUsuariosV3818=abrirUsuarios;
  window.abrirAdminEstructuraV3801=abrirUsuarios;

  // El Coordinador local obtiene una sola entrada adicional: Usuarios y accesos.
  // El Tesorero nunca la recibe; su panel queda limitado a Tesorería.
  const basePanel=window.mostrarPanelAdministracion;
  if(typeof basePanel==="function"&&!basePanel.__v3819TesUsers){
    const wrapped=function(usuario){
      basePanel(usuario);
      setTimeout(()=>{
        if(!esCoordinadorLocal(usuario))return;
        let b=document.getElementById("btnAdminEstructuraV3801");
        if(!b){
          const cont=document.getElementById("btnAdminMiembrosV38")?.closest(".v3816-admin-cards")||document.querySelector("#administracion .v3816-admin-cards")||document.querySelector("#administracion .admin-opciones");
          if(!cont)return;
          b=document.createElement("button");
          b.id="btnAdminEstructuraV3801";b.className="admin-card";b.type="button";
          cont.appendChild(b);
        }
        b.innerHTML=`<span class="admin-card-icono">🔐</span><div><strong>Usuarios y accesos</strong><small>Asignar o cambiar al tesorero</small></div><span>›</span>`;
        b.onclick=e=>{e.preventDefault();e.stopPropagation();if(window.appCorusTesoreria?.abrirEncargados)return window.appCorusTesoreria.abrirEncargados();abrirTesoreroCoordinador();};
      },0);
    };
    wrapped.__v3819TesUsers=true;
    window.mostrarPanelAdministracion=wrapped;
  }

  console.log("✅ AppCorus V"+VERSION+" · Acceso por coro y Tesorero simplificado");
})();

// ======================================================
// APPCORUS V3.8.2.9 · CANTORAL ESCALABLE + SELECTOR INTELIGENTE
// - Varios tiempos litúrgicos por canto
// - Varios momentos por canto
// - Patrón visual: elementos seleccionados + "+ Agregar"
// - En Esquemas: sugerencias por tiempo del evento + momento
// - La búsqueda por nombre siempre consulta TODO el Cantoral
// ======================================================
(function appCorusV3829CantoralEscalable(){
  "use strict";

  const VERSION = String(window.APPCORUS_REVISION || "3.8.6.0");

  const normalizar = texto => String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  function listaMultiple(valor) {
    const base = Array.isArray(valor)
      ? valor
      : String(valor || "").split(/\s*\|\s*|\s*;\s*|\s*,\s*/);
    const vistos = new Set();
    return base.map(v => String(v || "").trim()).filter(v => {
      if (!v) return false;
      const k = normalizar(v);
      if (vistos.has(k)) return false;
      vistos.add(k);
      return true;
    });
  }

  // Compara etiquetas aunque el catálogo y el evento usen variantes de
  // escritura (p. ej. "Tiempo de Adviento" / "Adviento" o etiquetas
  // acompañadas de una aclaración). No mezcla tiempos con momentos.
  function claveEtiqueta(valor) {
    return normalizar(valor)
      .replace(/^(tiempo liturgico|tiempo|momento de la misa|momento)\s*[:·-]?\s*/i, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function coincide(lista, valor) {
    const objetivo = claveEtiqueta(valor);
    if (!objetivo) return true;
    return listaMultiple(lista).some(item => {
      const etiqueta = claveEtiqueta(item);
      return etiqueta === objetivo ||
        (objetivo.length >= 5 && etiqueta.startsWith(objetivo + " ")) ||
        (etiqueta.length >= 5 && objetivo.startsWith(etiqueta + " "));
    });
  }

  // ------------------------------------------------------
  // Los registros dinámicos ahora pueden traer arreglos.
  // Se conserva compatibilidad con los cantos históricos.
  // ------------------------------------------------------
  const integrarBase = window.appCorusCantoralIntegrarDinamicos;
  if (typeof integrarBase === "function") {
    window.appCorusCantoralIntegrarDinamicos = function(data) {
      integrarBase(data || {});
      const lista = Array.isArray(data?.cantoral) ? data.cantoral : [];
      lista.forEach(item => {
        const codigo = String(item.codigo || "").trim().toUpperCase();
        const canto = ((typeof APPCORUS_CANTORAL !== "undefined" ? APPCORUS_CANTORAL : [])).find(x => String(x.codigo || "").trim().toUpperCase() === codigo);
        if (!canto) return;
        const meta = appCorusMetaSeleccionCanto(item);
        const tiempos = meta.tiempos.length?meta.tiempos:appCorusValoresCanto(canto.tiempos,"tiempo");
        const momentos = meta.momentos.length?meta.momentos:appCorusValoresCanto(canto.momentos,"momento");
        canto.tiempos = tiempos;
        canto.momentos = momentos;
        canto.restriccionTiempo = [item.tiempo, ...(Array.isArray(item.tiempos)?item.tiempos:[item.tiempos])].filter(Boolean).join(" | ");
        canto.tiempo = tiempos.join(" | ");
        canto.momento = momentos.join(" | ");
        canto.uso = [momentos.join(" · "), canto.clasificacion && canto.clasificacion !== "Ninguna" ? canto.clasificacion : ""]
          .filter(Boolean).join(" · ");
      });
    };
  }

  // ------------------------------------------------------
  // MODAL GENÉRICO REUTILIZABLE
  // ------------------------------------------------------
  function asegurarModal() {
    let modal = document.getElementById("appCorusV3829Modal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "appCorusV3829Modal";
    modal.className = "v3829-modal-backdrop";
    modal.hidden = true;
    modal.innerHTML = `
      <div class="v3829-modal" role="dialog" aria-modal="true" aria-labelledby="v3829ModalTitulo">
        <div class="v3829-modal-head">
          <div><span class="v3829-eyebrow">APPCORUS</span><h3 id="v3829ModalTitulo"></h3><p id="v3829ModalSubtitulo"></p></div>
          <button type="button" class="v3829-modal-close" data-v3829-close aria-label="Cerrar">×</button>
        </div>
        <div id="v3829ModalBody" class="v3829-modal-body"></div>
      </div>`;
    document.body.appendChild(modal);
    modal.addEventListener("click", e => {
      if (e.target === modal || e.target.closest("[data-v3829-close]")) modal.hidden = true;
    });
    return modal;
  }

  function abrirModal({titulo, subtitulo="", contenido=""}) {
    const modal = asegurarModal();
    modal.querySelector("#v3829ModalTitulo").textContent = titulo;
    modal.querySelector("#v3829ModalSubtitulo").textContent = subtitulo;
    modal.querySelector("#v3829ModalBody").innerHTML = contenido;
    modal.hidden = false;
    return modal;
  }

  // ------------------------------------------------------
  // MULTISELECCIÓN: chips + botón + Agregar
  // ------------------------------------------------------
  function leerValoresControl(select) {
    try {
      const guardados = JSON.parse(select?.dataset?.multivalues || "[]");
      if (select?.dataset?.multivalues!==undefined && Array.isArray(guardados)) return select.id==="adminCantoTiempo" ? appCorusCatalogoOrdenado(guardados.map(appCorusTiempoEtiqueta),"tiempo") : appCorusCatalogoOrdenado(guardados.map(appCorusMomentoEtiqueta),"momento");
    } catch (_) {}
    return listaMultiple(select?.value || "");
  }

  function guardarValoresControl(select, valores) {
    if (!select) return;
    const lista = select.id==="adminCantoTiempo" ? appCorusCatalogoOrdenado(valores.map(appCorusTiempoEtiqueta),"tiempo") : appCorusCatalogoOrdenado(valores.map(appCorusMomentoEtiqueta),"momento");
    select.dataset.multivalues = JSON.stringify(lista);
    select.value = lista[0] || "";
    renderMultiControl(select);
  }

  function renderMultiControl(select) {
    const host = select?.parentElement?.querySelector(".v3829-multi-host");
    if (!host) return;
    const valores = leerValoresControl(select);
    host.innerHTML = `
      <div class="v3829-chips">
        ${valores.length ? valores.map(v => `<span class="v3829-chip">${escaparHtml(v)}<button type="button" data-remove="${escaparHtml(v)}" aria-label="Quitar ${escaparHtml(v)}">×</button></span>`).join("") : `<span class="v3829-empty-chip">Aún no has agregado ninguno</span>`}
      </div>
      <button type="button" class="v3829-add" data-add>＋ Agregar</button>`;

    host.querySelectorAll("[data-remove]").forEach(btn => btn.addEventListener("click", () => {
      guardarValoresControl(select, valores.filter(v => normalizar(v) !== normalizar(btn.dataset.remove)));
    }));
    host.querySelector("[data-add]")?.addEventListener("click", () => abrirSelectorMultiple(select));
  }

  function abrirSelectorMultiple(select) {
    const tipo = select.id === "adminCantoTiempo" ? "tiempo" : "momento";
    const opciones = tipo === "tiempo"
      ? (typeof APPCORUS_CANTORAL_TIEMPOS !== "undefined" ? APPCORUS_CANTORAL_TIEMPOS : [])
      : (typeof APPCORUS_CANTORAL_MOMENTOS_ALTA !== "undefined" ? APPCORUS_CANTORAL_MOMENTOS_ALTA : []);
    const clave=tipo==="tiempo"?appCorusTiempoClave:appCorusMomentoClave;
    let seleccion = leerValoresControl(select);
    const tiene=op=>seleccion.some(v=>clave(v)===clave(op));
    const modal = abrirModal({
      titulo: tipo === "tiempo" ? "Agregar tiempo litúrgico" : "Agregar momento de la celebración",
      subtitulo: "Puedes elegir uno o varios. Los ya agregados permanecen seleccionados.",
      contenido: `
        <div class="v3829-option-grid">
          ${appCorusCatalogoOrdenado([...opciones,...seleccion],tipo).map(op => `<button type="button" class="v3829-option ${tiene(op) ? "selected" : ""}" data-value="${escaparHtml(op)}"><span>${escaparHtml(op)}</span><b>✓</b></button>`).join("")}
        </div>
        <div class="v3829-modal-actions"><button type="button" class="v3829-secondary" data-v3829-close>Cancelar</button><button type="button" class="v3829-primary" id="v3829GuardarMulti">Agregar selección</button></div>`
    });

    modal.querySelectorAll(".v3829-option").forEach(btn => btn.addEventListener("click", () => {
      const valor = btn.dataset.value || "";
      if (tiene(valor)) seleccion = seleccion.filter(x => clave(x) !== clave(valor));
      else seleccion.push(valor);
      btn.classList.toggle("selected", tiene(valor));
    }));
    modal.querySelector("#v3829GuardarMulti")?.addEventListener("click", () => {
      guardarValoresControl(select, seleccion);
      modal.hidden = true;
    });
  }

  function mejorarFormularioCanto() {
    ["adminCantoTiempo", "adminCantoMomento"].forEach(id => {
      const select = document.getElementById(id);
      if (!select || select.dataset.v3829 === "1") return;
      select.dataset.v3829 = "1";
      const etiqueta = select.closest(".v3811-field")?.querySelector(":scope > span");
      if (etiqueta) etiqueta.innerHTML = id === "adminCantoTiempo"
        ? 'Tiempos litúrgicos <b>Obligatorio</b>'
        : 'Momentos de la celebración <b>Obligatorio</b>';
      const form = select.closest("#formAdminCanto");
      const codigo = String(form?.dataset?.codigo || "").trim().toUpperCase();
      const canto = ((typeof APPCORUS_CANTORAL !== "undefined" ? APPCORUS_CANTORAL : [])).find(x => String(x.codigo || "").trim().toUpperCase() === codigo);
      const inicial = id === "adminCantoTiempo"
        ? listaMultiple(canto?.tiempos?.length ? canto.tiempos : (canto?.tiempo || select.value))
        : listaMultiple(canto?.momentos?.length ? canto.momentos : (canto?.momento || select.value));
      select.dataset.multivalues = JSON.stringify(id==="adminCantoTiempo"?appCorusCatalogoOrdenado(inicial.map(appCorusTiempoEtiqueta),"tiempo"):appCorusCatalogoOrdenado(inicial.map(appCorusMomentoEtiqueta),"momento"));
      select.classList.add("v3829-native-hidden");
      const host = document.createElement("div");
      host.className = "v3829-multi-host";
      select.insertAdjacentElement("afterend", host);
      renderMultiControl(select);
    });
  }

  const abrirAdminBase = window.abrirAdminCantoral;
  if (typeof abrirAdminBase === "function") {
    window.abrirAdminCantoral = async function(...args) {
      const r = await abrirAdminBase.apply(this, args);
      setTimeout(mejorarFormularioCanto, 0);
      return r;
    };
  }

  // ------------------------------------------------------
  // GUARDADO con tiempos/momentos múltiples
  // ------------------------------------------------------
  window.appCorusCantoralV3811Guardar = async function(event) {
    event.preventDefault();
    const contexto = appCorusCantoralV3812ContextoAdmin();
    if (!contexto.usuario || !contexto.credential) return abrirAccesoAdministracion();

    const form = event.currentTarget;
    const modoEditar = form?.dataset?.modo === "editar";
    const esHistorico = form?.dataset?.historico === "1";
    const codigo = String(form?.dataset?.codigo || "").trim().toUpperCase();
    const alcanceObjetivo = String(form?.dataset?.alcance || "").trim().toUpperCase();
    const idCoroObjetivo = String(form?.dataset?.idCoro || "").trim().toUpperCase();
    const titulo = String(document.getElementById("adminCantoTitulo")?.value || "").trim();
    const tiempos = leerValoresControl(document.getElementById("adminCantoTiempo"));
    const momentos = leerValoresControl(document.getElementById("adminCantoMomento"));
    const clasificacion = String(document.getElementById("adminCantoClasificacion")?.value || "Ninguna").trim();
    const letra = String(document.getElementById("adminCantoLetra")?.value || "").trim();
    const urlVideo = String(document.getElementById("adminCantoVideo")?.value || "").trim();

    ["adminCantoTitulo","adminCantoTiempo","adminCantoMomento","adminCantoLetra","adminCantoVideo"].forEach(id => appCorusCantoralErrorCampo(id, ""));
    let primero = null;
    if (!titulo) { appCorusCantoralErrorCampo("adminCantoTitulo", "Escribe el título del canto."); primero ||= "adminCantoTitulo"; }
    if (!tiempos.length) { appCorusCantoralErrorCampo("adminCantoTiempo", "Agrega al menos un tiempo litúrgico."); primero ||= "adminCantoTiempo"; }
    if (!momentos.length) { appCorusCantoralErrorCampo("adminCantoMomento", "Agrega al menos un momento de la misa."); primero ||= "adminCantoMomento"; }
    if (!esHistorico && !letra) { appCorusCantoralErrorCampo("adminCantoLetra", "Pega la letra y los acordes del canto."); primero ||= "adminCantoLetra"; }
    if (!appCorusCantoralYoutubeValido(urlVideo)) { appCorusCantoralErrorCampo("adminCantoVideo", "Pega un enlace válido de YouTube o déjalo vacío."); primero ||= "adminCantoVideo"; }
    if (primero) {
      const objetivo = document.getElementById(primero)?.closest(".v3811-field") || document.getElementById(primero);
      objetivo?.scrollIntoView({behavior:"smooth",block:"center"});
      return;
    }

    const boton = document.getElementById("adminCantoGuardar");
    const mensaje = document.getElementById("adminCantoMensaje");
    if (boton) { boton.disabled = true; boton.textContent = modoEditar ? "Guardando cambios..." : "Guardando..."; }

    try {
      const accion = esHistorico ? "guardarCantoHistoricoCantoral" : (modoEditar ? "editarCantoCantoral" : "crearCantoCantoral");
      const respuesta = await fetch(URL_API, {
        method:"POST", cache:"no-store",
        body:JSON.stringify({accion, credential:contexto.credential, alcanceObjetivo, idCoroObjetivo,
          canto:{codigo, titulo, tiempos, momentos, tiempo:tiempos[0] || "", momento:momentos[0] || "", clasificacion, letra, urlVideo}})
      });
      const resultado = await respuesta.json();
      if (!resultado.ok) throw new Error(resultado.error || "No fue posible guardar el canto.");
      const codigoResultado = String(resultado.codigo || codigo || "").trim().toUpperCase();
      if (mensaje) {
        mensaje.hidden = false;
        mensaje.className = "admin-canto-mensaje v3811-success";
        mensaje.innerHTML = `<strong>✓ ${escaparHtml(codigoResultado)} ${modoEditar ? "actualizado" : "guardado"} correctamente.</strong><span>${tiempos.length} tiempo${tiempos.length===1?"":"s"} · ${momentos.length} momento${momentos.length===1?"":"s"}</span><div class="v3811-canto-admin-tools"><button type="button" id="v3811VerGuardado" class="v3811-btn">Ver canto</button><button type="button" id="v3930AgregarAudioGuardado" class="v3811-btn">Gestionar audio</button><button type="button" id="v3811OtroCanto" class="v3811-btn primary">＋ Agregar otro canto</button><button type="button" id="v3811IndiceGuardado" class="v3811-btn">Ver índice</button></div>`;
      }
      invalidarDatosApp();
      const dataGuardada=await obtenerDatosApp(true);
      appCorusCantoralEnriquecerBase();appCorusCantoralIntegrarDinamicos(dataGuardada || {});
      document.getElementById("v3811VerGuardado")?.addEventListener("click", async () => { await appCorusCantoralV3811IrIndice(); setTimeout(() => appCorusCantoralAbrir(codigoResultado),120); });
      document.getElementById("v3930AgregarAudioGuardado")?.addEventListener("click", () => window.appCorusGestionarAudio?.(codigoResultado));
      document.getElementById("v3811OtroCanto")?.addEventListener("click", () => window.abrirAdminCantoral());
      document.getElementById("v3811IndiceGuardado")?.addEventListener("click", appCorusCantoralV3811IrIndice);
    } catch(error) {
      if (mensaje) { mensaje.hidden = false; mensaje.className = "admin-canto-mensaje error"; mensaje.textContent = error.message || "No fue posible guardar el canto."; }
    } finally {
      if (boton) { boton.disabled = false; boton.textContent = modoEditar ? "Guardar cambios" : "Guardar canto"; }
    }
  };

  // ------------------------------------------------------
  // SELECTOR INTELIGENTE PARA ESQUEMAS
  // ------------------------------------------------------
  function prepararCantoral() {
    try {
      window.appCorusCantoralEnriquecerBase?.();
      window.appCorusCantoralIntegrarDinamicos?.((typeof appDataCache !== "undefined" ? appDataCache : {}));
    } catch (e) { console.warn("Cantoral no pudo enriquecerse:", e); }
    return typeof APPCORUS_CANTORAL !== "undefined" && Array.isArray(APPCORUS_CANTORAL) ? APPCORUS_CANTORAL : [];
  }

  function abrirSelectorCantoEsquema(input) {
    const destino=String(input?.dataset?.momento||"").trim();
    const extra=!!appCorusNumeroCantoAdicional(destino);
    const momento=extra?"":appCorusMomentoEtiqueta(destino);
    const sugerir=window.PlanCoro?.sugerencias()!==false;
    const tiempo=sugerir?(input.dataset.tiempoPlan || appCorusTiempoFormulario3945(input)):"";
    const cantos=prepararCantoral().filter(c=>window.PlanCoro?.cantoVisible(c)!==false);
    let modoTodos=!sugerir;
    const opts=(valores,actual,tipo)=>{
      const key=tipo==="tiempo"?appCorusTiempoClave:appCorusMomentoClave;
      return appCorusCatalogoOrdenado([...valores,...(actual?[actual]:[])],tipo).map(v=>`<option value="${escaparHtml(v)}" ${key(v)===key(actual)?"selected":""}>${escaparHtml(v)}</option>`).join("");
    };
    const modal = abrirModal({
      titulo: `Elegir canto · ${destino || "Repertorio"}`,
      subtitulo: extra ? "Busca un canto para el repertorio adicional." : "Elige el canto para este momento; puedes cambiar los filtros.",
      contenido: `
        <div class="v3829-song-search"><span aria-hidden="true">🔎</span><input id="v3829BuscarCanto" type="search" autocomplete="off" placeholder="Nombre o código del canto" aria-label="Buscar canto"></div>
        <div class="v3829-song-context ac3945-song-filters">
          <label><span>Tiempo litúrgico</span><select id="v3945FiltroTiempo"><option value="">Cualquier tiempo</option>${opts(appCorusCatalogoCantos3950(cantos,"tiempo",APPCORUS_CANTORAL_TIEMPOS),tiempo,"tiempo")}</select></label>
          <label><span>Momento o categoría</span><select id="v3945FiltroMomento"><option value="">Cualquier momento</option>${opts(appCorusCatalogoCantos3950(cantos,"momento",APPCORUS_CANTORAL_MOMENTOS),momento,"momento")}</select></label>
          <button type="button" id="v3829VerTodos" aria-pressed="false">Ver todo el cantoral</button>
        </div>
        <div id="v3829SongResumen" class="v3829-song-resumen" role="status"></div>
        <div id="v3829SongList" class="v3829-song-list"></div>`
    });
    const buscar=modal.querySelector("#v3829BuscarCanto"),lista=modal.querySelector("#v3829SongList"),resumen=modal.querySelector("#v3829SongResumen"),btnTodos=modal.querySelector("#v3829VerTodos");
    const selTiempo=modal.querySelector("#v3945FiltroTiempo"),selMomento=modal.querySelector("#v3945FiltroMomento");
    function render(){
      const filtros={tiempo:selTiempo.value,momento:selMomento.value,consulta:buscar.value,todos:modoTodos};
      const {prioritarios,generales,otros,fuera}=appCorusBuscarCantos3945(cantos,filtros);
      if(!modoTodos)window.PlanCoro?.ordenar([prioritarios,generales],input);
      const resultados=[...prioritarios,...generales,...otros,...fuera];
      const codigoActual=String(input.dataset.idArchivoActual||"").replace(/^cantoral:/i,"").trim().toUpperCase();
      const tituloActual=normalizar(input.dataset.cantoActual||input.value);
      const porCodigo=codigoActual&&cantos.find(c=>String(c.codigo||"").trim().toUpperCase()===codigoActual);
      const porTitulo=tituloActual?cantos.filter(c=>normalizar(c.titulo)===tituloActual):[];
      const actual=!filtros.consulta.trim()?(porCodigo||(porTitulo.length===1?porTitulo[0]:null)):null;
      if(actual&&!resultados.includes(actual)) resultados.unshift(actual);
      resumen.textContent=modoTodos?`Todo el Cantoral · ${resultados.length} cantos`:`${[filtros.tiempo,filtros.momento].filter(Boolean).join(" · ")||"Todos los cantos"} · ${resultados.length} cantos`;
      const row=c=>{
        const meta=appCorusMetaSeleccionCanto(c);
        const seleccionado=actual===c || (codigoActual&&String(c.codigo||"").toUpperCase()===codigoActual);
        return `<button type="button" class="v3829-song-row${seleccionado?" ac3950-selected":""}" data-code="${escaparHtml(c.codigo||"")}"><div><strong>${escaparHtml(c.titulo||"Sin título")}</strong><span>${escaparHtml(c.codigo||"")} · ${escaparHtml(meta.tiempos.join(", ")||"Sin tiempo")}</span><small>${escaparHtml([...new Set([...meta.momentos,...meta.categorias].filter(Boolean))].join(" · ")||"Sin momento")}</small></div><b>${seleccionado?"Actual":"Agregar"}</b></button>`;
      };
      const grupo=(etiqueta,cantos)=>cantos.length?`<h4 class="ac3950-result-group">${etiqueta}</h4>${cantos.map(row).join("")}`:"";
      const fijado=actual&&![...prioritarios,...generales,...otros,...fuera].includes(actual)?[actual]:[];
      lista.innerHTML=grupo("Canto seleccionado",fijado)+
        (generales.length||otros.length||fuera.length?grupo("Coincidencias con tus filtros",prioritarios):prioritarios.map(row).join(""))+
        grupo("Uso general · revisar celebración",generales)+grupo("Mismo momento · otros tiempos",otros)+grupo("Otros resultados de tu búsqueda",fuera);
      if(!resultados.length)lista.innerHTML='<div class="v3829-song-empty"><strong>No hay coincidencias.</strong><small>Cambia un filtro o consulta todo el cantoral.</small></div>';
      lista.querySelectorAll(".v3829-song-row").forEach(btn => btn.addEventListener("click", () => {
        const canto = cantos.find(c => String(c.codigo || "") === String(btn.dataset.code || ""));
        if (!canto) return;

        if (input.tagName === "SELECT") {
          const idCantoral = `cantoral:${String(canto.codigo || "").trim().toUpperCase()}`;
          let opcion = [...input.options].find(o => String(o.value || "") === idCantoral);

          if (!opcion) {
            opcion = [...input.options].find(o => normalizar(o.dataset?.nombre || o.textContent) === normalizar(canto.titulo));
          }

          // Si el catálogo de Drive todavía no contiene esta combinación,
          // creamos una opción válida del Cantoral. El esquema puede guardar
          // el canto sin depender de que exista un archivo en una carpeta.
          if (!opcion) {
            opcion = document.createElement("option");
            opcion.value = idCantoral;
            opcion.dataset.nombre = canto.titulo || "";
            opcion.textContent = canto.titulo || canto.codigo || "Canto";
            input.appendChild(opcion);
          }

          input.value = opcion.value;
          input.dataset.idArchivoActual = opcion.value;
          input.dataset.cantoActual = canto.titulo || "";
          input.dispatchEvent(new Event("input", {bubbles:true}));
          input.dispatchEvent(new Event("change", {bubbles:true}));
        } else {
          input.value = canto.titulo || "";
          input.dataset.idArchivoActual = `cantoral:${String(canto.codigo || "").trim().toUpperCase()}`;
          input.dataset.cantoActual = canto.titulo || "";
          input.dispatchEvent(new Event("input", {bubbles:true}));
          input.dispatchEvent(new Event("change", {bubbles:true}));
        }

        modal.remove();
      }));
    }

    buscar?.addEventListener("input", render);
    selTiempo.addEventListener("change",render);selMomento.addEventListener("change",render);
    btnTodos?.addEventListener("click", () => { modoTodos = !modoTodos; btnTodos.textContent = modoTodos ? "Volver a filtros" : "Ver todo el cantoral"; btnTodos.setAttribute("aria-pressed",String(modoTodos));selTiempo.disabled=selMomento.disabled=modoTodos;render(); });
    if(modoTodos){
      btnTodos.textContent="Usar filtros";btnTodos.setAttribute("aria-pressed","true");
      selTiempo.disabled=selMomento.disabled=true;
    }
    render();
  }
  window.appCorusElegirCanto3945=abrirSelectorCantoEsquema;
  function mejorarCamposEsquema() {
    // Si una capa antigua alcanzó a crear un SELECT de canto, lo sustituimos
    // por un campo de sólo lectura antes de que el usuario lo vea.
    document.querySelectorAll(
      ".esquema-canto-select, .editar-esquema-canto-select, .appcorus-actividad-canto-select"
    ).forEach(select => {
      const input = document.createElement("input");
      input.type = "text";
      input.readOnly = true;
      input.setAttribute("aria-readonly", "true");
      input.dataset.momento = select.dataset.momento || "";
      input.dataset.idArchivoActual = String(select.value || select.dataset.idArchivoActual || "");
      const opcion = select.options?.[select.selectedIndex];
      input.value = String(opcion?.dataset?.nombre || select.dataset.cantoActual || (select.value ? opcion?.textContent : "") || "")
        .replace(/\s+·\s+(archivo actual|sin enlace)\s*$/i, "").trim();
      input.dataset.cantoActual = input.value;
      if (select.classList.contains("editar-esquema-canto-select")) input.className = "editar-esquema-canto-input";
      else if (select.classList.contains("appcorus-actividad-canto-select")) input.className = "appcorus-actividad-canto-input";
      else input.className = "esquema-canto-input";
      input.placeholder = "Toca Elegir canto";
      select.replaceWith(input);
    });

    document.querySelectorAll(
      ".esquema-canto-input, .editar-esquema-canto-input, .appcorus-actividad-canto-input"
    ).forEach(input => {
      const padre = input.parentElement;
      if (!padre) return;
      input.readOnly = true;
      input.setAttribute("aria-readonly", "true");
      input.placeholder = "Toca Elegir canto";

      let acciones = padre.querySelector(":scope > .v3843-song-actions");

      // V3.8.6.0 HOTFIX: este bloque debe ser idempotente.
      // Antes se reescribía acciones.innerHTML en CADA mutación del DOM.
      // Como el MutationObserver observa childList, esa reescritura volvía a
      // disparar el observer y congelaba Nueva actividad / Nuevo esquema.
      if (input.dataset.v3843Picker === "1" && acciones) {
        const quitar = acciones.querySelector(".v3843-clear-song");
        if (quitar) quitar.hidden = !String(input.value || "").trim();
        return;
      }

      if (!acciones) {
        padre.querySelectorAll(":scope > .v3829-pick-song").forEach(b => b.remove());
        acciones = document.createElement("div");
        acciones.className = "v3843-song-actions";
        input.insertAdjacentElement("afterend", acciones);
      }
      acciones.innerHTML = `
        <button type="button" class="v3829-pick-song">＋ Elegir canto</button>
        ${appCorusNumeroCantoAdicional(input.dataset.momento)?"":'<button type="button" class="v3843-clear-song" '+(input.value?"":"hidden")+'>Quitar</button>'}`;

      acciones.querySelector(".v3829-pick-song")?.addEventListener("click", () => abrirSelectorCantoEsquema(input));
      acciones.querySelector(".v3843-clear-song")?.addEventListener("click", () => {
        input.value = "";
        input.dataset.idArchivoActual = "";
        input.dataset.cantoActual = "";
        input.dispatchEvent(new Event("input", {bubbles:true}));
        input.dispatchEvent(new Event("change", {bubbles:true}));
        mejorarCamposEsquema();
      });
      input.dataset.v3843Picker = "1";
    });
  }

  let v3860ObserverPendiente = false;
  const observer = new MutationObserver(() => {
    // Agrupa ráfagas de mutaciones en una sola pasada y evita recursión visual.
    if (v3860ObserverPendiente) return;
    v3860ObserverPendiente = true;
    setTimeout(() => {
      v3860ObserverPendiente = false;
      mejorarFormularioCanto();
      mejorarCamposEsquema();
    }, 0);
  });
  observer.observe(document.documentElement, {childList:true, subtree:true});

  document.addEventListener("DOMContentLoaded", () => {
    mejorarFormularioCanto();
    mejorarCamposEsquema();
  });

  console.log("✅ AppCorus V" + VERSION + " · Cantoral escalable y selector inteligente activos");
})();

// ======================================================
// V3.9.3.1 · Multimedia de Cantoral (lectura móvil anticipada).
// Audio privado bajo demanda; no se conserva en caché ni se inicia solo.
// ======================================================
(function appCorusMultimedia3930(){
  "use strict";
  const MAX=8*1024*1024;
  const archivosPreparados=new WeakMap();
  let epoch=0, objectUrl="";
  const el=id=>document.getElementById(id);
  const cantoPorCodigo=codigo=>APPCORUS_CANTORAL.find(c=>String(c.codigo)===String(codigo));
  const contexto=()=>{
    const sesion=appCorusV38LeerSesion();
    if (!sesion?.sessionToken) throw new Error("Inicia sesión para utilizar las grabaciones.");
    return {sessionToken:sesion.sessionToken,idCoro:String(sesion.idCoroActual || sesion.usuario?.idCoro || "").trim().toUpperCase()};
  };
  async function api(accion,canto,extras={}){
    const ctx=contexto();
    const r=await fetch(URL_API,{method:"POST",cache:"no-store",body:JSON.stringify({accion,...ctx,
      codigo:canto.codigo,alcance:String(canto.alcance || "").toUpperCase(),idCoroCanto:String(canto.idCoro || "").toUpperCase(),...extras})});
    const d=await r.json();
    if(!d.ok) throw new Error(d.error || "No fue posible completar la operación. Comprueba que el backend esté actualizado.");
    const actual=contexto();
    if(actual.idCoro!==ctx.idCoro || actual.sessionToken!==ctx.sessionToken) throw new Error("La sesión cambió. Vuelve a abrir el canto.");
    return d;
  }
  function puedeAudio(canto){
    const u=appCorusV38LeerSesion()?.usuario;
    if(!canto?.alcance || !u || !appCorusV38EsAdmin(u)) return false;
    if(appCorusV3801EsSuper(u)) return true;
    if(appCorusCantoralV3811EsGeneral(u)) return canto.alcance==="GLOBAL";
    return canto.alcance==="CORO" && String(canto.idCoro || "").toUpperCase()===String(u.idCoro || "").toUpperCase();
  }
  const audioDisponible=canto=>!!(String(canto?.letra||"").trim()||canto?.audio||canto?.urlVideo||(Number(canto?.paginaPdf)>0&&APPCORUS_CANTORAL.filter(c=>Number(c.paginaPdf)===Number(canto.paginaPdf)).length===1));
  window.appCorusStudioDisponible=audioDisponible;
  function puedePrepararAudio(canto){
    return !!(canto&&!canto.alcance&&typeof appCorusCantoralV3813EsHistorico==="function"&&appCorusCantoralV3813EsHistorico(canto)&&typeof appCorusCantoralV3811PuedeGestionar==="function"&&appCorusCantoralV3811PuedeGestionar(canto));
  }
  window.appCorusPuedeGestionarAudio=canto=>puedeAudio(canto)||puedePrepararAudio(canto);
  let audioDialog=null;
  function editorAudio(canto){return `
      <div class="ac3930-media-editor" data-audio-code="${escaparHtml(canto.codigo)}">
        <p data-audio-current>${canto.audio ? "Grabación: "+escaparHtml(canto.audio.nombre) : "Este canto aún no tiene una grabación."}</p>
        <label class="v3811-field"><span>Selecciona una grabación</span>
          <input type="file" data-audio-file accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm">
          <small>MP3, M4A, WAV, OGG o WebM · máximo 8 MB.</small>
        </label>
        <div class="ac3930-media-actions"><button type="button" data-audio-action="guardar" disabled>Subir audio</button><button type="button" data-audio-action="quitar" ${canto.audio?"":"hidden"}>Quitar audio</button></div>
        <p role="status" data-audio-status></p>
      </div>`;}
  function cerrarAudio(){
    if(!audioDialog)return;
    if(audioDialog.dataset.busy==="1")return;
    const input=audioDialog.querySelector("[data-audio-file]");
    descartarArchivo(input);
    const prev=audioDialog._previous;audioDialog.close?.();audioDialog.remove();audioDialog=null;prev?.focus?.();
  }
  function actualizarAtajos(canto){
    document.querySelectorAll?.("[data-audio-shortcut]").forEach(b=>{
      if(b.dataset.audioShortcut===canto.codigo)b.textContent=canto.audio?"Editar audio":"Agregar audio";
    });
  }
  function gestionarAudio(codigo){
    const canto=cantoPorCodigo(codigo);
    if(!puedeAudio(canto)){
      if(puedePrepararAudio(canto)){
        if(confirm("Este canto solo existe en el PDF histórico. Guarda su ficha una vez para adjuntar el audio sin modificar el PDF."))window.abrirAdminCantoral(codigo);
      }else alert("No tienes permiso para modificar el audio de este canto.");
      return;
    }
    cerrarAudio();if(audioDialog)return;
    window.appCorusStudioCerrar?.(true);detener();
    const d=document.createElement("dialog");d.className="ac3941-audio-dialog";
    d.setAttribute("aria-labelledby","ac3941AudioTitle");
    d.innerHTML='<div class="ac3941-audio-head"><div><h2 id="ac3941AudioTitle">Gestionar audio</h2><p></p></div><button type="button" data-audio-close aria-label="Cerrar">×</button></div>'+editorAudio(canto);
    d.querySelector(".ac3941-audio-head p").textContent=canto.titulo;
    d._previous=document.activeElement;audioDialog=d;
    d.querySelector("[data-audio-close]").addEventListener("click",cerrarAudio);
    d.addEventListener("cancel",e=>{e.preventDefault();cerrarAudio();});
    document.body.appendChild(d);
    if(typeof d.showModal==="function"){try{d.showModal();}catch(_){d.setAttribute("open","");}}else d.setAttribute("open","");
  }
  window.appCorusGestionarAudio=gestionarAudio;
  const formulario=appCorusCantoralV3811Formulario;
  appCorusCantoralV3811Formulario=function(canto=null){
    const html=formulario.apply(this,arguments);
    const bloque=puedeAudio(canto)?`<div class="ac3941-editor-audio"><button type="button" data-audio-shortcut="${escaparHtml(canto.codigo)}" onclick="appCorusGestionarAudio('${escaparHtml(canto.codigo)}')">${canto.audio?"Editar audio":"Agregar audio"}</button></div>`:
      '<p class="ac3941-editor-audio">Guarda la ficha para adjuntar audio.</p>';
    return html.replace('<div id="adminCantoMensaje"',bloque+'<div id="adminCantoMensaje"');
  };
  function leerConTiempo(tarea){
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(new Error("La lectura de la grabación tardó demasiado.")),20000);
      Promise.resolve(tarea).then(v=>{clearTimeout(timer);resolve(v);},e=>{clearTimeout(timer);reject(e);});
    });
  }
  function leerConFileReader(file){
    return new Promise((resolve,reject)=>{
      const reader=new FileReader();
      const timer=setTimeout(()=>{try{reader.abort();}catch(_){}reject(new Error("La lectura tardó demasiado."));},20000);
      const error=()=>{clearTimeout(timer);reject(new Error("No se pudo leer la grabación."));};
      reader.onload=()=>{
        clearTimeout(timer);
        const resultado=String(reader.result || "");
        const base64=resultado.includes(",")?resultado.slice(resultado.indexOf(",")+1):"";
        if(!base64){reject(new Error("Grabación vacía."));return;}
        resolve(base64);
      };
      reader.onerror=error; reader.onabort=error;
      try{reader.readAsDataURL(file);}catch(e){clearTimeout(timer);reject(e);}
    });
  }
  function base64Completo(base64,tamano){
    if(!base64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64) || base64.length%4!==0)return false;
    const padding=base64.endsWith("==")?2:base64.endsWith("=")?1:0;
    return base64.length/4*3-padding===tamano;
  }
  async function archivoBase64(file){
    // Los proveedores de archivos móviles pueden perder acceso al archivo
    // temporal. Se inicia la lectura en el evento de selección, sin deshabilitarlo.
    try{
      if(typeof file.arrayBuffer!=="function")throw new Error("Lectura directa no disponible.");
      const buffer=await leerConTiempo(file.arrayBuffer());
      const bytes=new Uint8Array(buffer);
      if(bytes.length!==file.size)throw new Error("Lectura incompleta.");
      let binario="";
      for(let i=0;i<bytes.length;i+=32768)binario+=String.fromCharCode(...bytes.subarray(i,i+32768));
      const b64=btoa(binario);
      if(!base64Completo(b64,file.size))throw new Error("Lectura incompleta.");
      return b64;
    }catch(_){
      try{
        const b64=await leerConFileReader(file);
        if(base64Completo(b64,file.size))return b64;
      }catch(_){}
      throw new Error("No se pudo leer este archivo. Guárdalo o descárgalo primero en Archivos del teléfono y vuelve a seleccionarlo.");
    }
  }
  function descartarArchivo(input){
    if(!input)return;
    archivosPreparados.delete(input);
    input.value="";
  }
  document.addEventListener("change",async event=>{
    const input=event.target.closest?.("[data-audio-file]");
    if(!input)return;
    const panel=input.closest(".ac3930-media-editor");
    const status=panel?.querySelector("[data-audio-status]");
    const boton=panel?.querySelector('[data-audio-action="guardar"]');
    const quitar=panel?.querySelector('[data-audio-action="quitar"]');
    if(!status || !boton)return;
    archivosPreparados.delete(input);
    boton.disabled=true;
    if(quitar)quitar.disabled=false;
    const file=input.files?.[0];
    if(!file){status.textContent="";return;}
    if(file.size<16 || file.size>MAX){
      status.textContent="Selecciona un archivo de audio válido de hasta 8 MB.";
      descartarArchivo(input);return;
    }
    const preparado={file,nombre:file.name,base64:""};
    archivosPreparados.set(input,preparado);
    status.textContent="Preparando grabación…";
    if(quitar)quitar.disabled=true;
    try{
      const base64=await archivoBase64(file);
      if(archivosPreparados.get(input)!==preparado || !input.isConnected)return;
      preparado.base64=base64;
      status.textContent="Grabación lista. Pulsa Subir audio.";
      boton.disabled=false;
    }catch(e){
      if(archivosPreparados.get(input)!==preparado || !input.isConnected)return;
      descartarArchivo(input);
      status.textContent=e.message || "No se pudo preparar la grabación.";
    }finally{
      if(input.isConnected && (!archivosPreparados.has(input) || archivosPreparados.get(input)===preparado) && quitar)quitar.disabled=false;
    }
  });
  document.addEventListener("click",async event=>{
    const btn=event.target.closest?.("[data-audio-action]");
    if(!btn || btn.disabled) return;
    const panel=btn.closest(".ac3930-media-editor");
    const canto=cantoPorCodigo(panel?.dataset.audioCode);
    const status=panel?.querySelector("[data-audio-status]");
    if(!status || !puedeAudio(canto)) return;
    const input=panel.querySelector("[data-audio-file]");
    const quitar=btn.dataset.audioAction==="quitar";
    if(quitar && !confirm("¿Quitar esta grabación del canto? La letra y el video no cambiarán.")) return;
    const preparado=input?archivosPreparados.get(input):null;
    if(!quitar && (!preparado?.base64)){status.textContent="Selecciona una grabación y espera a que esté lista.";return;}
    if(!quitar && canto.audio && !confirm("¿Reemplazar la grabación actual?"))return;
    const botones=[...panel.querySelectorAll("button")];
    botones.forEach(b=>b.disabled=true); if(input)input.disabled=true;
    const dialog=panel.closest?.(".ac3941-audio-dialog");if(dialog){dialog.dataset.busy="1";dialog.querySelector("[data-audio-close]").disabled=true;}
    status.textContent=quitar?"Quitando grabación…":"Subiendo grabación… espera a que termine.";
    try{
      const d=await api(quitar?"quitarAudioCantoral":"guardarAudioCantoral",canto,quitar?{}:{nombre:preparado.nombre,base64:preparado.base64});
      canto.audio=d.audio || null;
      const cache=typeof appDataCache!=="undefined"?appDataCache:null;
      (cache?.cantoral || []).filter(c=>c.codigo===canto.codigo && c.alcance===canto.alcance && c.idCoro===canto.idCoro).forEach(c=>c.audio=canto.audio);
      panel.querySelector("[data-audio-current]").textContent=canto.audio?"Grabación: "+canto.audio.nombre:"Este canto aún no tiene una grabación.";
      panel.querySelector('[data-audio-action="quitar"]').hidden=!canto.audio;
      descartarArchivo(input);
      status.textContent=quitar?"Grabación quitada.":"Audio guardado correctamente.";
      actualizarAtajos(canto);invalidarDatosApp();
    }catch(e){status.textContent=e.message || "No fue posible guardar la grabación.";}
    finally{if(dialog){dialog.dataset.busy="0";dialog.querySelector("[data-audio-close]").disabled=false;}botones.forEach(b=>b.disabled=false);if(input)input.disabled=false;const guardar=panel.querySelector('[data-audio-action="guardar"]');if(guardar)guardar.disabled=!input || !archivosPreparados.get(input)?.base64;}
  });
  function detener(){
    epoch++;
    const actual=el("ac3930Player");
    if(actual){
      actual.querySelector("audio")?.pause();
      actual.replaceChildren();actual.hidden=true;
    }
    if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl="";}
  }
  window.appCorusCantoralDetenerMedia=detener;
  function panel(titulo){
    detener();
    const player=el("ac3930Player");
    if(!player)return null;
    player.hidden=false;
    player.innerHTML='<div class="ac3930-media-head"><h4></h4><button type="button">Cerrar reproductor</button></div><p role="status"></p>';
    player.querySelector("h4").textContent=titulo;
    player.querySelector("button").addEventListener("click",detener);
    return player;
  }
  async function escuchar(canto){
    const player=panel("Audio propio");
    if(!player)return;
    const solicitado=epoch;
    const estado=player.querySelector("[role=status]");
    estado.textContent="Cargando grabación…";
    try {
      const d=await api("obtenerAudioCantoral",canto);
      if(solicitado!==epoch || !player.isConnected)return;
      if(!d.base64 || !d.audio || d.audio.bytes>MAX)throw new Error("Grabación no disponible.");
      const decoded=atob(d.base64);
      if(decoded.length!==d.audio.bytes)throw new Error("La grabación está incompleta.");
      const bytes=Uint8Array.from(decoded,c=>c.charCodeAt(0));
      objectUrl=URL.createObjectURL(new Blob([bytes],{type:d.audio.mime}));
      const audio=document.createElement("audio");
      audio.controls=true;audio.preload="metadata";audio.src=objectUrl;
      audio.setAttribute("aria-label","Reproducir "+canto.titulo);
      audio.addEventListener("error",()=>{estado.textContent="Tu dispositivo no puede reproducir este formato. Prueba otra grabación en MP3 o M4A.";});
      player.insertBefore(audio,estado);
      estado.textContent="Pulsa reproducir para escuchar mientras sigues la letra.";
    }catch(e){if(solicitado===epoch && player.isConnected)estado.textContent=e.message || "No fue posible cargar el audio.";}
  }
  function youtubeId(valor){
    try{
      const u=new URL(valor);
      if(u.protocol!=="https:" && u.protocol!=="http:")return "";
      const host=u.hostname.toLowerCase(), parts=u.pathname.split("/").filter(Boolean);
      const youtube=host==="youtube.com" || host==="www.youtube.com" || host==="m.youtube.com";
      const id=host==="youtu.be"?parts[0]:youtube?(u.searchParams.get("v") || (["shorts","live","embed"].includes(parts[0])?parts[1]:"")):"";
      return /^[\w-]{11}$/.test(id || "")?id:"";
    }catch(_){return "";}
  }
  appCorusCantoralAbrirVideo=function(codigo){
    const canto=cantoPorCodigo(codigo),id=youtubeId(canto?.urlVideo);
    if(!id){alert("El enlace de YouTube no es válido.");return;}
    const player=panel("Video de YouTube");
    if(!player){window.open("https://youtu.be/"+id,"_blank","noopener,noreferrer");return;}
    const iframe=document.createElement("iframe");
    iframe.src="https://www.youtube-nocookie.com/embed/"+id;
    iframe.title="Video de "+canto.titulo;
    iframe.referrerPolicy="strict-origin-when-cross-origin";
    iframe.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen=true;
    const estado=player.querySelector("[role=status]");
    estado.textContent="Si el video no permite reproducirse aquí, puedes abrirlo en YouTube.";
    const enlace=document.createElement("a");enlace.href="https://youtu.be/"+id;enlace.target="_blank";enlace.rel="noopener noreferrer";enlace.textContent="Abrir en YouTube ↗";
    player.insertBefore(iframe,estado);player.appendChild(enlace);
  };
  const abrir=appCorusCantoralAbrir;
  appCorusCantoralAbrir=function(codigo){
    window.appCorusStudioCerrar?.(true);
    detener();
    const result=abrir.apply(this,arguments);
    const canto=cantoPorCodigo(codigo);
    const acciones=document.querySelector("#cantoralVisor .cantoral-acciones-canto");
    if(!acciones || !canto)return result;
    const player=document.createElement("section");
    player.id="ac3930Player";player.className="ac3930-player";player.hidden=true;player.setAttribute("aria-label","Reproducción del canto");
    acciones.insertAdjacentElement("afterend",player);
    // Unifica los dos accesos multimedia en una única acción de práctica.
    // Si Studio no cargó, conserva los reproductores anteriores.
    if(typeof window.appCorusStudioAbrir==="function" && audioDisponible(canto)){
      acciones.querySelector(".cantoral-accion-video")?.remove();
      const practicar=document.createElement("button");
      practicar.type="button";practicar.className="cantoral-accion-video ac3940-practicar";
      practicar.textContent="♫ Practicar";
      practicar.title="Abrir AppCorus Studio";
      practicar.addEventListener("click",()=>window.appCorusStudioAbrir(canto.codigo));
      acciones.prepend(practicar);
    }else if(canto.audio){
      const boton=document.createElement("button");boton.type="button";boton.className="cantoral-accion-video";boton.textContent="♫ Escuchar audio";
      boton.addEventListener("click",()=>escuchar(canto));acciones.prepend(boton);
    }
    if(puedeAudio(canto)||puedePrepararAudio(canto)){
      const audio=document.createElement("button");audio.type="button";audio.className="ac3941-audio-link";
      audio.dataset.audioShortcut=canto.codigo;audio.textContent=canto.audio?"Editar audio":"Agregar audio";
      audio.addEventListener("click",()=>gestionarAudio(canto.codigo));acciones.appendChild(audio);
    }
    acciones.querySelector("#v3811NuevoDesdeVisor")?.remove();
    acciones.querySelectorAll?.("button.danger").forEach(b=>b.remove());
    return result;
  };
  const cerrar=appCorusCantoralCerrar;
  appCorusCantoralCerrar=function(){cerrarAudio();window.appCorusStudioCerrar?.(true);detener();return cerrar.apply(this,arguments);};
  const seccion=mostrarSeccion;
  mostrarSeccion=function(id){if(id!=="cantos"){cerrarAudio();window.appCorusStudioCerrar?.(true);detener();}return seccion.apply(this,arguments);};
  const biblioteca=appCorusBibliotecaMostrar;
  appCorusBibliotecaMostrar=function(modo){if(modo!=="cantos"){cerrarAudio();window.appCorusStudioCerrar?.(true);detener();}return biblioteca.apply(this,arguments);};
  const cambiarCoro=appCorusV38CambiarCoroActivo;
  appCorusV38CambiarCoroActivo=function(){cerrarAudio();window.appCorusStudioCerrar?.(true);detener();return cambiarCoro.apply(this,arguments);};
  window.appCorusV38CambiarCoroActivo=appCorusV38CambiarCoroActivo;
})();

// ======================================================
// Edición contextual: Calendario y Esquemas (V3.9.4.9 / V3.9.5.0).
// Los formularios existentes conservan sus validaciones y API.
// El contenedor técnico sigue siendo Administración; la navegación
// y el regreso corresponden al módulo que inició la operación.
// ======================================================
function appCorus3949EsAdmin(sesion = appCorusV38LeerSesion()) {
    if (!sesion?.sessionToken || !sesion.usuario) return false;
    const perfil = String(sesion.usuario.perfil || "").trim().toUpperCase();
    // Un perfil explícitamente de consulta/tesorería nunca obtiene edición.
    if (["INTEGRANTE","TESORERO","CONSULTA","INVITADO","MIEMBRO"].includes(perfil)) return false;
    return appCorusV38EsAdmin(sesion.usuario);
}
function appCorus3949Coro(sesion) {
    return String(sesion?.idCoroActual || sesion?.usuario?.idCoro || "").trim().toUpperCase();
}
function appCorus3949PuedeEditarRegistro(registro, sesion = appCorusV38LeerSesion()) {
    if (!appCorus3949EsAdmin(sesion) || !registro) return false;
    const alcance = String(registro.alcance || "").trim().toUpperCase();
    const idCoro = String(registro.idCoro || registro.id_coro || "").trim().toUpperCase();
    const usuario = sesion.usuario;
    if (appCorusV3801EsSuper(usuario)) return true;
    if (alcance === "GLOBAL") return esAdministradorGeneral(usuario);
    if (alcance === "CORO") return !esAdministradorGeneral(usuario) && idCoro === appCorus3949Coro(sesion);
    // Los datos históricos pueden no tener alcance. El endpoint de edición
    // existente vuelve a comprobar permiso/alcance antes de modificar nada.
    if (idCoro && idCoro !== appCorus3949Coro(sesion)) return false;
    return true;
}
function appCorus3949IdEsquema(registro) {
    return String(registro?.idEsquema || registro?.id_esquema || "").trim();
}
function appCorus3949ClaveGrupo(item) {
    // No mezclar dos esquemas diferentes aunque compartan título, día y hora.
    return JSON.stringify([appCorus3949IdEsquema(item), String(item.fecha||""), String(item.hora||""), String(item.descripcion||"")]);
}
function appCorus3949IdGrupo(grupo) {
    const ids = [...new Set((grupo?.items || []).map(appCorus3949IdEsquema).filter(Boolean))];
    return ids.length === 1 ? ids[0] : "";
}
function appCorus3949EventoGrupo(grupo) {
    return String(grupo?.items?.find(i => i.idEvento)?.idEvento || "").trim();
}
function appCorus3949PuedeEditarGrupo(grupo, data) {
    if (!appCorus3949EsAdmin() || !appCorus3949IdGrupo(grupo)) return false;
    const item = grupo.items.find(i => appCorus3949IdEsquema(i));
    const evento = data?.eventos?.find?.(e => String(e.idEvento || "") === appCorus3949EventoGrupo(grupo));
    // Si el esquema trae alcance propio, prevalece éste.
    return appCorus3949PuedeEditarRegistro(item?.alcance ? item : (evento || item));
}
function appCorus3949AccionesEsquema(grupo, data) {
    if (!appCorus3949EsAdmin()) return "";
    const editar = appCorus3949PuedeEditarGrupo(grupo, data);
    const id = appCorus3949IdGrupo(grupo);
    const evento = appCorus3949EventoGrupo(grupo);
    return `<div class="ac3949-esquema-acciones" aria-label="Acciones de esquemas">
        ${editar ? `<button class="ac3949-edit" type="button" data-ac3949-accion="editar-esquema" data-id-esquema="${escaparHtml(id)}" data-id-evento="${escaparHtml(evento)}">✎ Editar esquema</button>` : ""}
        <details class="ac3949-opciones"><summary>Más opciones</summary><div class="ac3949-opciones-lista">
            <button type="button" data-ac3949-accion="lista-esquemas">Todos los esquemas</button>
        </div></details>
    </div>`;
}
function appCorus3949Vigente(ctx) {
    const sesion = appCorusV38LeerSesion();
    return Boolean(ctx && appCorus3949Contexto === ctx && appCorus3949EsAdmin(sesion) &&
        ctx.coro === appCorus3949Coro(sesion) && ctx.token === sesion.sessionToken &&
        document.getElementById("administracion")?.classList.contains("activa"));
}
function appCorus3949EtiquetaVolver(editor, defecto) {
    const ctx = appCorus3949Contexto;
    if (!ctx || ctx.editor !== editor) return defecto;
    if (ctx.modo === "lista") return defecto;
    return ctx.origen === "ensayos" ? "← Calendario" : "← Esquemas";
}
function appCorus3949EtiquetaLista(origen) {
    const ctx = appCorus3949Contexto;
    return ctx?.origen === origen ? (origen === "ensayos" ? "← Calendario" : "← Esquemas") : "← Administración";
}
function appCorus3949AbrirContexto(origen, editor, modo, info = {}) {
    const sesion = appCorusV38SincronizarGlobals();
    if (!appCorus3949EsAdmin(sesion)) { alert("Solo coordinadores y superadministradores pueden realizar esta acción."); return null; }
    appCorus3949Contexto = {
        origen, editor, modo, coro: appCorus3949Coro(sesion), token: sesion.sessionToken,
        fecha: appCorusCalendarioDiaSeleccionado, indice: indiceEsquema,
        idEsquema: info.idEsquema || "", idEvento: info.idEvento || ""
    };
    mostrarSeccion("administracion");
    const sec = document.getElementById("administracion");
    if (sec) sec.innerHTML = '<div class="admin-validando">Preparando formulario…</div>';
    return appCorus3949Contexto;
}
function appCorus3949SeleccionarFecha(fecha) {
    if (!fecha) return;
    const normal = appCorusFechaCapturaISO(fecha);
    const [y,m] = normal.split("-").map(Number);
    añoActual = y; mesActual = m - 1;
    appCorusCalendarioDiaSeleccionado = normal;
    appCorusCalendarioInicioEnHoyRealizado = true;
}
function appCorus3949Aviso(origen, mensaje, error = false) {
    if (!mensaje) return;
    const contenedor = document.getElementById(origen === "ensayos" ? "calendarioEventos" : "listaEsquemas");
    if (!contenedor) return;
    contenedor.querySelector(".ac3949-aviso")?.remove();
    const aviso = document.createElement("div");
    aviso.className = "ac3949-aviso " + (error ? "admin-error" : "admin-exito");
    aviso.setAttribute("role", error ? "alert" : "status");
    aviso.textContent = mensaje;
    contenedor.prepend(aviso);
}
async function appCorus3949Regresar(ctx, opciones = {}) {
    if (!appCorus3949Vigente(ctx)) return;
    // La API pública ya se actualiza en los guardados existentes. Si no
    // tenemos datos, hacemos una consulta del coro activo, nunca de otro.
    let data = opciones.data || appDataCache;
    let falloCarga = false;
    let recargado = false;
    if (!data) {
        try { data = await obtenerDatosApp(true); recargado = true; }
        catch (_) { falloCarga = true; }
    }
    if (!appCorus3949Vigente(ctx)) return;
    if (recargado && data) {
        renderizarInicio(data);
        renderizarCantos(data);
        if (ctx.origen === "ensayos") renderizarEsquemas(data);
        else renderizarCalendario(data);
    }
    if (ctx.origen === "ensayos") {
        appCorus3949SeleccionarFecha(opciones.fecha || ctx.fecha);
        mostrarSeccion("ensayos");
        if (data) renderizarCalendario(data);
    } else {
        mostrarSeccion("esquemas");
        if (data) {
            renderizarEsquemas(data);
            const id = String(opciones.idEsquema || ctx.idEsquema || "");
            const evento = String(opciones.idEvento || ctx.idEvento || "");
            const grupos = v35EsquemasAgrupadosCache || [];
            let i = -1;
            if (id) {
                i = grupos.findIndex(g => appCorus3949IdGrupo(g) === id &&
                    (!evento || appCorus3949EventoGrupo(g) === evento));
                if (i < 0) i = grupos.findIndex(g => appCorus3949IdGrupo(g) === id);
            } else if (evento) i = grupos.findIndex(g => appCorus3949EventoGrupo(g) === evento);
            if (i >= 0) indiceEsquema = i;
            else if (!opciones.guardado && grupos.length) indiceEsquema = Math.min(ctx.indice, grupos.length - 1);
            renderizarEsquemas(data);
            if (i < 0 && opciones.guardado && id) {
                opciones.mensaje = (opciones.mensaje || "") + " Si no aparece en este coro, búscalo en Más opciones → Todos los esquemas.";
            }
        }
    }
    const mensaje = (opciones.mensaje || "") + (falloCarga ? " No fue posible actualizar la vista. Vuelve a abrir la aplicación para consultar los datos." : "");
    appCorus3949Aviso(ctx.origen, mensaje.trim(), Boolean(opciones.error || falloCarga));
}
function appCorus3949Cancelar(editor, datos) {
    const ctx = appCorus3949Contexto;
    if (ctx?.editor === editor && ctx.modo === "directo") return appCorus3949Regresar(ctx);
    return editor === "ensayos" ? abrirAdminEventos(datos) : abrirAdminEsquemas(datos);
}
function appCorus3949VolverLista(origen) {
    const ctx = appCorus3949Contexto;
    if (ctx?.origen === origen) return appCorus3949Regresar(ctx);
    return mostrarPanelAdministracion(adminUsuario);
}
async function appCorus3949Finalizar(ctx, opciones = {}) {
    if (!ctx || ctx.modo !== "directo") return false;
    // La persona pudo salir o cambiar de coro mientras se guardaba.
    // No devolverla a un editor antiguo ni pintar datos de otra sesión.
    if (appCorus3949Vigente(ctx)) await appCorus3949Regresar(ctx, {...opciones, guardado:true});
    return true;
}
async function appCorus3949AbrirEsquema(origen, idEsquema = "", idEvento = "") {
    if (!appCorus3949EsAdmin()) return;
    if (!idEsquema && (origen!=="ensayos" || !idEvento)) return;
    if (!idEsquema && (appDataCache?.esquemas||[]).some(i=>String(i.idEvento||"")===String(idEvento))) {
        alert("Esta actividad ya tiene esquema. Ábrelo desde Esquemas para editarlo."); return;
    }
    if (idEsquema) {
        const item = (appDataCache?.esquemas || []).find(i => appCorus3949IdEsquema(i) === String(idEsquema));
        const e = (appDataCache?.eventos || []).find(i => String(i.idEvento || "") === String(idEvento || item?.idEvento || ""));
        if (!item || !appCorus3949PuedeEditarRegistro(item.alcance ? item : (e || item))) {
            alert("No tienes permiso para editar este esquema."); return;
        }
    }
    const ctx = appCorus3949AbrirContexto(origen, "esquemas", "directo", {idEsquema,idEvento});
    if (!ctx) return;
    try {
        if (idEsquema) await editarEsquemaAdmin(idEsquema);
        else await abrirFormularioNuevoEsquema();
        if (!appCorus3949Vigente(ctx)) return;
        if (idEsquema && !document.getElementById("formEditarEsquema")) {
            await appCorus3949Regresar(ctx,{mensaje:"No fue posible abrir el esquema para editarlo.",error:true});
            return;
        }
        const select = document.getElementById("nuevoEsquemaCelebracion");
        if (!idEsquema && idEvento && select && [...select.options].some(op=>String(op.value)===String(idEvento))) {
            select.value = String(idEvento);
            select.dispatchEvent(new Event("change",{bubbles:true}));
        }
    } catch(error) {
        await appCorus3949Regresar(ctx,{mensaje:error.message || "No fue posible abrir el esquema.",error:true});
    }
}
async function appCorus3949NuevoEvento() {
    const ctx = appCorus3949AbrirContexto("ensayos","ensayos","directo");
    if (!ctx) return;
    await abrirFormularioNuevoEvento();
    if (!appCorus3949Vigente(ctx)) return;
    const fecha = document.getElementById("eventoFecha");
    if (fecha && !fecha.value) {
        fecha.value = appCorusFechaCapturaISO(ctx.fecha);
        fecha.dispatchEvent(new Event("change",{bubbles:true}));
    }
}
function appCorus3949AbrirLista(origen) {
    if (!appCorus3949AbrirContexto(origen,origen,"lista")) return;
    return origen === "ensayos" ? abrirAdminEventos() : abrirAdminEsquemas();
}
document.addEventListener("click", event => {
    const boton = event.target.closest?.("[data-ac3949-accion]");
    if (!boton) return;
    event.preventDefault();
    boton.closest("details")?.removeAttribute("open");
    if (!appCorus3949EsAdmin()) return;
    switch (boton.dataset.ac3949Accion) {
        case "editar-esquema": return appCorus3949AbrirEsquema("esquemas", boton.dataset.idEsquema, boton.dataset.idEvento);
        case "lista-esquemas": return appCorus3949AbrirLista("esquemas");
        case "nuevo-evento": return appCorus3949NuevoEvento();
        case "lista-eventos": return appCorus3949AbrirLista("ensayos");
    }
});
