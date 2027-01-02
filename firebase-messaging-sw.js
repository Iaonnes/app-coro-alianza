// ======================================================
// APPCORUS - SERVICE WORKER
// Firebase Cloud Messaging + caché PWA actualizable
// AppCorus 3.9.8.0 - Biblioteca musical y práctica guiada
// ======================================================

let messaging = null;

try {

    importScripts(
        "https://www.gstatic.com/firebasejs/12.18.0/firebase-app-compat.js"
    );

    importScripts(
        "https://www.gstatic.com/firebasejs/12.18.0/firebase-messaging-compat.js"
    );


    // ======================================================
    // CONFIGURACIÓN FIREBASE - APPCORUS
    // ======================================================

    firebase.initializeApp({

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

    });


    // ======================================================
    // FIREBASE CLOUD MESSAGING
    // ======================================================

    messaging =
        firebase.messaging();


    console.log(
        "✅ AppCorus Firebase Messaging Service Worker cargado"
    );

} catch(error) {

    // Firebase/FCM es opcional para el modo offline.
    // Si el CDN está bloqueado, el Service Worker de caché debe
    // seguir instalándose y actualizándose normalmente.
    console.warn(
        "⚠️ Firebase Messaging no está disponible en el Service Worker. El modo offline continúa activo.",
        error
    );

}


// ======================================================
// CACHÉ DE LA APLICACIÓN
// ======================================================

const APPCORUS_CACHE =
    "appcorus-shell-v3.9.8.0";


const APPCORUS_SHELL = [
    "./",
    "./index.html",
    "./actualizar.html",
    "./Manifest.json",
    "./version.json",
    "./css/style.css",
    "./css/tesoreria.css",
    "./css/uiux-3828.css",
    "./css/ux-3830.css",
    "./css/theme-reina.css",
    "./css/experience-3860.css",
    "./css/theme-liturgico-3860.css",
    "./css/header-premium-3868.css",
    "./css/header-responsive-3870.css",
    "./css/design-system-3871.css",
    "./css/esquemas-reader-3872.css",
    "./css/biblioteca-experience-3873.css",
    "./css/biblioteca-refine-3874.css",
    "./css/navigation-red-3875.css",
    "./css/calendario-polish-3876.css",
    "./css/polish-3877.css",
    "./css/cantoral-editor-3878.css",
    "./css/integrantes-3890.css",
    "./css/admin-3900.css",
    "./css/navigation-spaces-3920.css",
    "./css/multimedia-3930.css",
    "./css/studio-3944.css",
    "./css/captura-3945.css",
    "./css/afinador-3948.css",
    "./css/contexto-3949.css",
    "./css/biblioteca-3957.css",
    "./css/entrenamiento.css",
    "./css/appcorus-ui.css",
    "./assets/fonts/appcorus-music-symbols.woff",
    "./js/cantoral-editor-3878.js",
    "./js/boot.js",
    "./css/planificacion.css",
    "./js/calendario-mx.js",
    "./js/planificacion.js",
    "./js/studio-3944.js",
    "./js/app.js",
    "./js/tesoreria.js",
    "./js/ux-3830.js",
    "./js/experience-3860.js",
    "./js/formacion-audio-3960.js",
    "./js/formacion-explora-3961.js",
    "./js/entrenamiento-retos.js",
    "./js/guia-musical.js",
    "./js/entrenamiento.js",
    "./js/theme-liturgico-3860.js",
    "./js/afinador.js",
    "./js/afinador-captura.js",
    "./assets/logoAppCorusSimbolo.png",
    "./assets/favicon-64.png",
    "./assets/apple-touch-icon.png",
    "./assets/app-icon-192.png",
    "./assets/app-icon-512.png",
    "./assets/app-icon-maskable-512.png",
    "./assets/cantoral/Cantoral_Nueva_Alianza.pdf",
    "./assets/cantoral/cantoral_texto.json",
    "./assets/audio/training/clap_1.wav",
    "./assets/audio/training/clap_2.wav",
    "./assets/audio/training/clap_3.wav",
    "./assets/audio/training/piano_A3.wav",
    "./assets/audio/training/piano_A4.wav",
    "./assets/audio/training/piano_As4.wav",
    "./assets/audio/training/piano_B3.wav",
    "./assets/audio/training/piano_B4.wav",
    "./assets/audio/training/piano_C4.wav",
    "./assets/audio/training/piano_C5.wav",
    "./assets/audio/training/piano_Cs4.wav",
    "./assets/audio/training/piano_D4.wav",
    "./assets/audio/training/piano_Ds4.wav",
    "./assets/audio/training/piano_E4.wav",
    "./assets/audio/training/piano_F4.wav",
    "./assets/audio/training/piano_Fs4.wav",
    "./assets/audio/training/piano_G4.wav",
    "./assets/audio/training/piano_Gs4.wav"
];


// ======================================================
// INSTALACIÓN
// ======================================================

self.addEventListener(
    "install",
    event => {

        event.waitUntil(

            caches
                .open(
                    APPCORUS_CACHE
                )
                .then(
                    cache =>
                        Promise.all(

                            APPCORUS_SHELL.map(
                                archivo =>
                                    cache
                                        .add(
                                            new Request(
                                                archivo,
                                                {
                                                    cache:
                                                        "reload"
                                                }
                                            )
                                        )
                                        .catch(
                                            error => {

                                                console.warn(
                                                    "⚠️ No se pudo precachear:",
                                                    archivo,
                                                    error
                                                );

                                            }
                                        )
                            )

                        )
                )
                .then(
                    () =>
                        self.skipWaiting()
                )

        );

    }
);


// ======================================================
// ACTIVACIÓN
// Elimina versiones anteriores del caché de AppCorus.
// ======================================================

self.addEventListener(
    "activate",
    event => {

        event.waitUntil(

            caches
                .keys()
                .then(
                    nombres =>
                        Promise.all(

                            nombres
                                .filter(
                                    nombre =>
                                        nombre.startsWith(
                                            "appcorus-shell-"
                                        ) &&
                                        nombre !==
                                            APPCORUS_CACHE
                                )
                                .map(
                                    nombre =>
                                        caches.delete(
                                            nombre
                                        )
                                )

                        )
                )
                .then(
                    () =>
                        self.clients.claim()
                )

        );

    }
);


// ======================================================
// AYUDANTE: RED CON TIMEOUT
// ======================================================

function solicitudRedSinCache(
    request
) {

    try {

        return new Request(
            request,
            {
                cache:
                    "no-store"
            }
        );

    } catch(error) {

        return request;

    }

}


// ======================================================
// AYUDANTE: RED CON TIMEOUT
// ======================================================

async function fetchConTimeout(
    request,
    milisegundos = 5000
) {

    const controller =
        new AbortController();

    const timer =
        setTimeout(
            () => controller.abort(),
            milisegundos
        );

    try {

        return await fetch(
            new Request(
                request,
                {
                    signal:
                        controller.signal
                }
            )
        );

    } finally {

        clearTimeout(
            timer
        );

    }

}


// ======================================================
// AYUDANTE: GUARDAR RESPUESTA EN CACHÉ
// ======================================================

function guardarEnCache(
    request,
    response
) {

    if (
        !response ||
        !response.ok
    ) {
        return;
    }


    const copia =
        response.clone();


    caches
        .open(
            APPCORUS_CACHE
        )
        .then(
            cache =>
                cache.put(
                    request,
                    copia
                )
        )
        .catch(
            () => {}
        );

}


// ======================================================
// ACTUALIZACIÓN MANUAL / INMEDIATA
// ======================================================

self.addEventListener(
    "message",
    event => {

        const data =
            event.data || {};

        if (
            data.tipo ===
            "APPCORUS_ACTIVAR_ACTUALIZACION"
        ) {

            self.skipWaiting();

        }

    }
);


// ======================================================
// FETCH
//
// Navegación:
//   RED PRIMERO -> caché si falla.
//
// JS / CSS / JSON / manifest:
//   RED PRIMERO -> actualiza caché -> caché si falla.
//   Así AppCorus recibe los cambios publicados.
//
// Imágenes y otros recursos locales:
//   CACHÉ PRIMERO -> red si no existe.
//
// APIs externas:
//   No se interceptan.
// ======================================================

self.addEventListener(
    "fetch",
    event => {

        const request =
            event.request;


        if (
            request.method !==
            "GET"
        ) {
            return;
        }


        const url =
            new URL(
                request.url
            );


        // No intervenir Google Apps Script, Firebase,
        // Google Identity ni ningún recurso externo.
        if (
            url.origin !==
            self.location.origin
        ) {
            return;
        }


        // ==============================================
        // NAVEGACIÓN
        // ==============================================

        if (
            request.mode ===
            "navigate"
        ) {

            event.respondWith(

                fetchConTimeout(
                    solicitudRedSinCache(
                        request
                    )
                )
                    .then(
                        response => {

                            guardarEnCache(
                                request,
                                response
                            );

                            return response;

                        }
                    )
                    .catch(
                        async () => {

                            const exacta =
                                await caches.match(
                                    request
                                );


                            if (
                                exacta
                            ) {
                                return exacta;
                            }


                            // Solo la entrada principal de AppCorus puede
                            // caer al index offline. Una URL específica como
                            // actualizar.html o diagnostico-appcorus.html jamás
                            // debe transformarse silenciosamente en el login.
                            const rutaScope =
                                new URL(
                                    self.registration.scope
                                ).pathname;

                            const esInicioApp =
                                url.pathname === rutaScope ||
                                url.pathname === rutaScope + "index.html";


                            if (
                                esInicioApp
                            ) {

                                const indexCache =
                                    await caches.match(
                                        "./index.html",
                                        {
                                            ignoreSearch:
                                                true
                                        }
                                    );


                                if (
                                    indexCache
                                ) {
                                    return indexCache;
                                }


                                const inicioCache =
                                    await caches.match(
                                        "./",
                                        {
                                            ignoreSearch:
                                                true
                                        }
                                    );


                                if (
                                    inicioCache
                                ) {
                                    return inicioCache;
                                }

                            }


                            return new Response(
                                esInicioApp
                                    ? "AppCorus no pudo iniciar. Revisa tu conexión e inténtalo nuevamente."
                                    : "Esta página no está disponible sin conexión.",
                                {
                                    status:
                                        503,
                                    headers: {
                                        "Content-Type":
                                            "text/plain; charset=UTF-8"
                                    }
                                }
                            );

                        }
                    )

            );

            return;
        }


        // ==============================================
        // ARCHIVOS QUE DEBEN ACTUALIZARSE
        // Red primero para evitar quedar congelados
        // en una versión vieja.
        // ==============================================

        const extension =
            url.pathname
                .split(
                    "."
                )
                .pop()
                .toLowerCase();


        const esActualizable =
            extension === "js" ||
            extension === "css" ||
            extension === "json" ||
            url.pathname.endsWith(
                "/Manifest.json"
            );


        if (
            esActualizable
        ) {

            event.respondWith(

                fetchConTimeout(
                    solicitudRedSinCache(
                        request
                    )
                )
                    .then(
                        response => {

                            guardarEnCache(
                                request,
                                response
                            );

                            return response;

                        }
                    )
                    .catch(
                        async () => {

                            const exacta =
                                await caches.match(
                                    request
                                );


                            if (
                                exacta
                            ) {
                                return exacta;
                            }


                            const base =
                                await caches.match(
                                    request,
                                    {
                                        ignoreSearch:
                                            true
                                    }
                                );


                            if (
                                base
                            ) {
                                return base;
                            }


                            return new Response(
                                "Recurso temporalmente no disponible.",
                                {
                                    status:
                                        503,
                                    headers: {
                                        "Content-Type":
                                            "text/plain; charset=UTF-8"
                                    }
                                }
                            );

                        }
                    )

            );

            return;
        }


        // ==============================================
        // OTROS RECURSOS LOCALES
        // Imágenes, iconos, etc.
        // ==============================================

        event.respondWith(

            caches
                .match(
                    request
                )
                .then(
                    cacheado => {

                        if (
                            cacheado
                        ) {
                            return cacheado;
                        }


                        return fetch(
                            request
                        )
                            .then(
                                response => {

                                    guardarEnCache(
                                        request,
                                        response
                                    );

                                    return response;

                                }
                            );

                    }
                )

        );

    }
);
