// ======================================================
// APPCORUS BOOT · V3.9.4.1
// Carga versionada de recursos para evitar mezclas de caché.
// ======================================================

(function iniciarAppCorus() {
    "use strict";

    const revision = "3.9.4.1";
    window.APPCORUS_REVISION = revision;

    function asegurarCss(id, ruta) {
        let enlace = document.getElementById(id);
        if (!enlace) {
            enlace = document.createElement("link");
            enlace.id = id;
            enlace.rel = "stylesheet";
            document.head.appendChild(enlace);
        }
        enlace.href = ruta + "?v=" + encodeURIComponent(revision + "-integral");
    }

    asegurarCss("appCorusStylePrincipal", "./css/style.css");
    asegurarCss("appCorusStyleTesoreria", "./css/tesoreria.css");
    asegurarCss("appCorusStyleUIUX", "./css/uiux-3828.css");
    asegurarCss("appCorusStyleUX3830", "./css/ux-3830.css");
    asegurarCss("appCorusStyleReina", "./css/theme-reina.css");
    asegurarCss("appCorusStyleExperience3860", "./css/experience-3860.css");
    asegurarCss("appCorusTemaLiturgico3860", "./css/theme-liturgico-3860.css");
    asegurarCss("appCorusDesignSystem3871", "./css/design-system-3871.css");
    asegurarCss("appCorusSchemeReader3872", "./css/esquemas-reader-3872.css");
    asegurarCss("appCorusBibliotecaExperience3873", "./css/biblioteca-experience-3873.css");
    asegurarCss("appCorusBibliotecaRefine3874", "./css/biblioteca-refine-3874.css");

    asegurarCss("appCorusNavigationRed3875", "./css/navigation-red-3875.css");

    asegurarCss("appCorusCalendarioPolish3876", "./css/calendario-polish-3876.css");

    asegurarCss("appCorusPolish3877", "./css/polish-3877.css");

    const script = document.createElement("script");
    script.src = "./js/app.js?v=" + encodeURIComponent(revision + "-integral");

    script.onload = () => {
        const studio = document.createElement("script");
        studio.src = "./js/studio-3940.js?v=" + encodeURIComponent(revision + "-integral");
        studio.onerror = () => console.error("No se pudo cargar AppCorus Studio.");
        document.body.appendChild(studio);
        const tesoreria = document.createElement("script");
        tesoreria.src = "./js/tesoreria.js?v=" + encodeURIComponent(revision + "-integral");
        tesoreria.onload = () => {
            const ux = document.createElement("script");
            ux.src = "./js/ux-3830.js?v=" + encodeURIComponent(revision + "-integral");
            ux.onload = () => {
                const experience = document.createElement("script");
                experience.src = "./js/experience-3860.js?v=" + encodeURIComponent(revision + "-integral");
                experience.onload = () => {
                    const tema = document.createElement("script");
                    tema.src = "./js/theme-liturgico-3860.js?v=" + encodeURIComponent(revision + "-integral");
                    tema.onload = () => console.log("✅ AppCorus V" + revision + " cargado");
                    tema.onerror = () => console.error("❌ No se pudo cargar el tema litúrgico 3.9.4.1.");
                    document.body.appendChild(tema);
                };
                experience.onerror = () => console.error("❌ No se pudo cargar la experiencia 3.9.4.1.");
                document.body.appendChild(experience);
            };
            ux.onerror = () => console.error("❌ No se pudo cargar la capa UX 3.9.4.1.");
            document.body.appendChild(ux);
        };
        tesoreria.onerror = () => {
            console.error("❌ No se pudo cargar Tesorería.");
            const ux = document.createElement("script");
            ux.src = "./js/ux-3830.js?v=" + encodeURIComponent(revision + "-integral");
            ux.onload = () => {
                const experience = document.createElement("script");
                experience.src = "./js/experience-3860.js?v=" + encodeURIComponent(revision + "-integral");
                experience.onload = () => {
                    const tema = document.createElement("script");
                    tema.src = "./js/theme-liturgico-3860.js?v=" + encodeURIComponent(revision + "-integral");
                    document.body.appendChild(tema);
                };
                document.body.appendChild(experience);
            };
            document.body.appendChild(ux);
        };
        document.body.appendChild(tesoreria);
    };

    script.onerror = () => {
        console.error("❌ No se pudo cargar app.js");
        const aviso = document.createElement("div");
        aviso.style.cssText = "position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:20px;background:#FFFDF8;font-family:system-ui";
        aviso.innerHTML = '<div style="max-width:430px;background:white;padding:24px;border-radius:18px;box-shadow:0 12px 35px rgba(0,0,0,.12);text-align:center"><h2>No fue posible iniciar AppCorus</h2><p>Revisa tu conexión y vuelve a intentarlo.</p><button style="border:0;border-radius:12px;background:#D70000;color:white;padding:12px 18px;font-weight:800" onclick="location.reload()">Reintentar</button></div>';
        document.body.appendChild(aviso);
    };

    document.body.appendChild(script);
})();
