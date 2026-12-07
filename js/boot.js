// ======================================================
// APPCORUS BOOT
// CARGA VERSIONADA PARA EVITAR CACHÉ OBSOLETA
// ======================================================

(function iniciarAppCorus() {

    // Revisión técnica de archivos del frontend.
    // No cambia la versión funcional de AppCorus.
    const revision =
        "3.8.1.9";


    window.APPCORUS_REVISION =
        revision;


    // ==================================================
    // CARGAR CSS
    // ==================================================

    const css =
        document.createElement(
            "link"
        );


    css.rel =
        "stylesheet";


    css.href =
        "./css/style.css?t=" +
        encodeURIComponent(
            revision
        );


    document.head.appendChild(
        css
    );


    // ==================================================
    // CARGAR CSS DE TESORERÍA
    // ==================================================

    const cssTesoreria = document.createElement("link");
    cssTesoreria.rel = "stylesheet";
    cssTesoreria.href = "./css/tesoreria.css?t=" + encodeURIComponent(revision);
    document.head.appendChild(cssTesoreria);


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
