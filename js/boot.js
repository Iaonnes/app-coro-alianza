// ======================================================
// APPCORUS BOOT
// CARGA VERSIONADA PARA EVITAR CACHÉ OBSOLETA
// ======================================================

(function iniciarAppCorus() {

    // Revisión técnica de archivos del frontend.
    // No cambia la versión funcional de AppCorus.
    const revision =
        "3.8.2.0";


    window.APPCORUS_REVISION =
        revision;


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
