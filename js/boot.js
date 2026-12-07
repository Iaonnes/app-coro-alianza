// ======================================================
// APPCORUS BOOT
// CARGA VERSIONADA PARA EVITAR CACHÉ OBSOLETA
// HOTFIX V3.8.2.0 - CARGA DE COROS ROBUSTA
// ======================================================

(function iniciarAppCorus() {

    // Se conserva 3.8.2.0 porque este archivo es un hotfix
    // de emergencia sobre la versión ya instalada.
    const revision =
        "3.8.2.0";


    window.APPCORUS_REVISION =
        revision;


    // ==================================================
    // HOTFIX: LISTA DE COROS
    // ==================================================
    //
    // Problema corregido:
    // Si Google Apps Script no responde a accion=listarCoros,
    // app.js queda esperando y el selector muestra
    // "Cargando coros..." indefinidamente.
    //
    // Estrategia:
    // 1. Intenta el backend real.
    // 2. Máximo 10 segundos.
    // 3. Si responde correctamente, guarda el catálogo.
    // 4. Si falla, usa el último catálogo guardado.
    // 5. Si nunca hubo catálogo, habilita el coro principal.
    //
    // No se interceptan otras llamadas al backend.
    // ==================================================

    const fetchOriginal =
        window.fetch.bind(window);

    const COROS_CACHE_KEY =
        "appcorus_coros_disponibles_hotfix_v3820";

    const CORO_PRINCIPAL = {
        idCoro:
            "COR000001",

        nombreCoro:
            "Nueva Alianza con Cristo"
    };


    function normalizarCoros(
        lista
    ) {

        if (
            !Array.isArray(
                lista
            )
        ) {

            return [];

        }


        return lista
            .map(
                coro => ({

                    idCoro:
                        String(
                            coro &&
                            coro.idCoro ||
                            ""
                        )
                        .trim()
                        .toUpperCase(),

                    nombreCoro:
                        String(
                            coro &&
                            coro.nombreCoro ||
                            ""
                        )
                        .trim()

                })
            )
            .filter(
                coro =>
                    /^COR\d{6}$/.test(
                        coro.idCoro
                    ) &&
                    coro.nombreCoro
            );

    }


    function guardarCoros(
        coros
    ) {

        try {

            localStorage.setItem(
                COROS_CACHE_KEY,
                JSON.stringify({
                    fecha:
                        Date.now(),

                    coros:
                        normalizarCoros(
                            coros
                        )
                })
            );

        } catch(error) {

            console.warn(
                "AppCorus: no fue posible guardar el catálogo de coros.",
                error
            );

        }

    }


    function leerCorosGuardados() {

        try {

            const raw =
                localStorage.getItem(
                    COROS_CACHE_KEY
                );


            if (!raw) {

                return [];

            }


            const data =
                JSON.parse(
                    raw
                );


            return normalizarCoros(
                data &&
                data.coros
            );

        } catch(error) {

            return [];

        }

    }


    function respuestaCoros(
        coros,
        modo
    ) {

        window.APPCORUS_COROS_MODO_RESPALDO =
            modo !== "servidor";


        window.APPCORUS_COROS_ORIGEN =
            modo;


        return new Response(
            JSON.stringify({
                ok:
                    true,

                coros:
                    coros
            }),
            {
                status:
                    200,

                headers: {
                    "Content-Type":
                        "application/json; charset=UTF-8",

                    "Cache-Control":
                        "no-store"
                }
            }
        );

    }


    async function fetchCorosConRespaldo(
        input,
        init
    ) {

        const controller =
            new AbortController();


        const timeout =
            setTimeout(
                () =>
                    controller.abort(),
                10000
            );


        try {

            const opciones =
                Object.assign(
                    {},
                    init || {},
                    {
                        cache:
                            "no-store",

                        signal:
                            controller.signal
                    }
                );


            const response =
                await fetchOriginal(
                    input,
                    opciones
                );


            if (
                !response.ok
            ) {

                throw new Error(
                    "HTTP " +
                    response.status
                );

            }


            const copia =
                response.clone();


            const data =
                await copia.json();


            if (
                !data ||
                data.ok !== true
            ) {

                throw new Error(
                    data &&
                    data.error ||
                    "Respuesta inválida al listar coros."
                );

            }


            const coros =
                normalizarCoros(
                    data.coros
                );


            if (
                !coros.length
            ) {

                throw new Error(
                    "El servidor no devolvió coros."
                );

            }


            guardarCoros(
                coros
            );


            window.APPCORUS_COROS_MODO_RESPALDO =
                false;


            window.APPCORUS_COROS_ORIGEN =
                "servidor";


            console.log(
                "✅ AppCorus: catálogo de coros cargado desde el servidor."
            );


            return response;

        } catch(error) {

            const guardados =
                leerCorosGuardados();


            if (
                guardados.length
            ) {

                console.warn(
                    "⚠️ AppCorus: el servidor de coros no respondió. Se usa el catálogo guardado.",
                    error
                );


                return respuestaCoros(
                    guardados,
                    "cache"
                );

            }


            console.warn(
                "⚠️ AppCorus: el servidor de coros no respondió. Se habilita temporalmente el coro principal.",
                error
            );


            return respuestaCoros(
                [
                    CORO_PRINCIPAL
                ],
                "respaldo"
            );

        } finally {

            clearTimeout(
                timeout
            );

        }

    }


    window.fetch =
        function appCorusFetchHotfix(
            input,
            init
        ) {

            try {

                const requestUrl =
                    typeof input ===
                    "string"
                        ? input
                        : (
                            input &&
                            input.url
                        ) ||
                        "";


                const url =
                    new URL(
                        requestUrl,
                        window.location.href
                    );


                const esListaCoros =
                    url.hostname ===
                        "script.google.com" &&
                    url.searchParams.get(
                        "accion"
                    ) ===
                        "listarCoros";


                if (
                    esListaCoros
                ) {

                    return fetchCorosConRespaldo(
                        input,
                        init
                    );

                }

            } catch(error) {

                // Si no podemos interpretar la URL,
                // dejamos que fetch continúe normalmente.

            }


            return fetchOriginal(
                input,
                init
            );

        };


    // ==================================================
    // ASEGURAR CSS VERSIONADO
    // ==================================================

    function asegurarCss(id, ruta) {
        let enlace = document.getElementById(id);

        if (!enlace) {
            enlace = document.createElement("link");
            enlace.id = id;
            enlace.rel = "stylesheet";
            document.head.appendChild(enlace);
        }

        enlace.href =
            ruta + "?v=" + encodeURIComponent(revision);
    }

    asegurarCss(
        "appCorusStylePrincipal",
        "./css/style.css"
    );

    asegurarCss(
        "appCorusStyleTesoreria",
        "./css/tesoreria.css"
    );


    // ==================================================
    // CARGAR APP.JS
    // ==================================================

    const script =
        document.createElement(
            "script"
        );


    script.src =
        "./js/app.js?t=" +
        encodeURIComponent(
            revision
        );


    script.onload =
        () => {

            // Tesorería se carga después de app.js para poder reutilizar
            // sesión, componentes y permisos sin alterar el arranque base.
            const tesoreria = document.createElement("script");
            tesoreria.src = "./js/tesoreria.js?t=" + encodeURIComponent(revision);
            tesoreria.onload = () => console.log("✅ AppCorus actualizado - " + revision);
            tesoreria.onerror = () => console.error("❌ No se pudo cargar tesoreria.js");
            document.body.appendChild(tesoreria);

        };


    script.onerror =
        () => {

            console.error(
                "❌ No se pudo cargar app.js"
            );

        };


    document.body.appendChild(
        script
    );

})();
