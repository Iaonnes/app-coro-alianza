// ======================================================
// APPCORUS BOOT
// CARGA VERSIONADA PARA EVITAR CACHÉ OBSOLETA
// ======================================================

(function iniciarAppCorus() {

    // Debe coincidir exactamente con version.json -> revision
    const revision =
        "3.7.9.4-index-restaurado";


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

            console.log(
                "✅ AppCorus actualizado - " +
                revision
            );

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
