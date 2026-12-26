// AppCorus V3.9.4.8 — Afinador cromático.
// Rediseño visual y estados de interfaz; detector V1 conservado.
let afinadorActivo = false;
let afinadorIniciando = false;
let afinadorGeneracion = 0;
let afinadorStream = null;
let afinadorAudioContext = null;
let afinadorAnalizador = null;
let afinadorFuente = null;
let afinadorAnimacion = null;
let afinadorBuffer = null;
let historialFrecuencias = [];
let ultimaDeteccionAfinador = 0;

const btnAfinador = document.getElementById("btnAfinador");
const elementoNota = document.getElementById("afinadorNota");
const elementoFrecuencia = document.getElementById("afinadorFrecuencia");
const elementoCents = document.getElementById("afinadorCents");
const elementoEstado = document.getElementById("afinadorEstado");
const elementoAguja = document.getElementById("afinadorAguja");
const panelAfinador = document.getElementById("afinadorPanel");
const elementoNotaAmericana = document.getElementById("afinadorNotaAmericana");
const elementoIndicacion = document.getElementById("afinadorIndicacion");

const NOMBRES_NOTAS = ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
const NOMBRES_NOTAS_ES = ["Do","Do♯","Re","Re♯","Mi","Fa","Fa♯","Sol","Sol♯","La","La♯","Si"];

function textoAfinador(elemento, texto) {
    // Evita volver a anunciar el mismo estado en cada cuadro.
    if (elemento && elemento.textContent !== texto) elemento.textContent = texto;
}

function estadoVisualAfinador(tono, estado, indicacion) {
    if (panelAfinador && panelAfinador.dataset.tone !== tono) panelAfinador.dataset.tone = tono;
    textoAfinador(elementoEstado, estado);
    textoAfinador(elementoIndicacion, indicacion);
}

function actualizarBotonAfinador() {
    if (!btnAfinador) return;
    btnAfinador.disabled = afinadorIniciando;
    btnAfinador.setAttribute("aria-pressed", String(afinadorActivo));
    textoAfinador(btnAfinador, afinadorIniciando ? "Activando micrófono…" :
        afinadorActivo ? "Detener afinador" : "Activar micrófono");
}

if (btnAfinador) {
    btnAfinador.addEventListener("click", async () => {
        if (afinadorActivo) detenerAfinador();
        else if (!afinadorIniciando) await iniciarAfinador();
    });
}

async function iniciarAfinador() {
    if (afinadorActivo || afinadorIniciando) return;
    const generacion = ++afinadorGeneracion;
    afinadorIniciando = true;
    actualizarBotonAfinador();
    estadoVisualAfinador("request","Solicitando permiso","Permite el acceso al micrófono para empezar.");
    try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error("MIC_NO_DISPONIBLE");
        }
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) throw new Error("MIC_NO_DISPONIBLE");

        const stream = await navigator.mediaDevices.getUserMedia({
            audio: {echoCancellation:false, noiseSuppression:false, autoGainControl:false}
        });
        // Si el usuario salió de la sección mientras daba permiso, no abrir
        // una sesión de audio ni dejar el micrófono encendido al regresar.
        if (generacion !== afinadorGeneracion) {
            stream.getTracks().forEach(track => track.stop());
            return;
        }
        afinadorStream = stream;
        afinadorAudioContext = new AudioContext();
        if (afinadorAudioContext.state === "suspended") {
            await afinadorAudioContext.resume();
        }
        if (generacion !== afinadorGeneracion) return;

        afinadorFuente = afinadorAudioContext.createMediaStreamSource(afinadorStream);
        afinadorAnalizador = afinadorAudioContext.createAnalyser();
        afinadorAnalizador.fftSize = 4096;
        afinadorAnalizador.smoothingTimeConstant = 0;
        afinadorBuffer = new Float32Array(afinadorAnalizador.fftSize);
        afinadorFuente.connect(afinadorAnalizador);

        afinadorStream.getTracks().forEach(track => {
            track.addEventListener?.("ended", () => {
                if (generacion !== afinadorGeneracion) return;
                detenerAfinador();
                estadoVisualAfinador("error","Micrófono desconectado","Activa el micrófono para volver a afinar.");
            }, {once:true});
        });
        afinadorActivo = true;
        afinadorIniciando = false;
        historialFrecuencias = [];
        ultimaDeteccionAfinador = 0;
        actualizarBotonAfinador();
        mostrarEsperandoNota();
        procesarAfinador();
    } catch (error) {
        if (generacion !== afinadorGeneracion) return;
        console.error("Error iniciando afinador:",error);
        detenerAfinador();
        if (error?.name === "NotAllowedError" || error?.name === "PermissionDeniedError") {
            estadoVisualAfinador("error","Permiso de micrófono necesario","Habilita el micrófono en los permisos del navegador e inténtalo de nuevo.");
        } else if (error?.name === "NotFoundError" || error?.message === "MIC_NO_DISPONIBLE") {
            estadoVisualAfinador("error","Micrófono no disponible","Abre AppCorus en un navegador compatible con acceso al micrófono.");
        } else {
            estadoVisualAfinador("error","No se pudo activar el micrófono","Revisa que no esté ocupado por otra aplicación y vuelve a intentarlo.");
        }
    }
}

function detenerAfinador() {
    ++afinadorGeneracion;
    afinadorActivo = false;
    afinadorIniciando = false;
    if (afinadorAnimacion !== null) {
        cancelAnimationFrame(afinadorAnimacion);
        afinadorAnimacion = null;
    }
    if (afinadorStream) {
        afinadorStream.getTracks().forEach(track => track.stop());
        afinadorStream = null;
    }
    if (afinadorFuente) {
        try { afinadorFuente.disconnect(); } catch (_) {}
        afinadorFuente = null;
    }
    if (afinadorAudioContext) {
        try { afinadorAudioContext.close().catch(()=>{}); } catch (_) {}
        afinadorAudioContext = null;
    }
    afinadorAnalizador = null;
    afinadorBuffer = null;
    historialFrecuencias = [];
    ultimaDeteccionAfinador = 0;
    actualizarBotonAfinador();
    reiniciarPantallaAfinador();
}

function posicionAgujaAfinador(cents) {
    if (!elementoAguja) return;
    const limite = Math.max(-50, Math.min(50, cents));
    if (panelAfinador) {
        // El rango lineal es -50 a +50 cents; el centro representa afinación.
        const posicion = 50 + limite;
        if (elementoAguja.style.getPropertyValue("--ac3948-position") !== posicion+"%") {
            elementoAguja.style.setProperty("--ac3948-position", posicion+"%");
        }
    } else {
        // Compatibilidad transitoria con el HTML anterior si el PWA aún lo conserva.
        elementoAguja.style.transform = `translateX(-50%) rotate(${limite/50*45}deg)`;
    }
}

function limpiarNotaAfinador() {
    textoAfinador(elementoNota, "—");
    textoAfinador(elementoFrecuencia, "— Hz");
    textoAfinador(elementoCents, "— cents");
    if (elementoNotaAmericana) {
        elementoNotaAmericana.hidden = true;
        textoAfinador(elementoNotaAmericana,"");
    }
    posicionAgujaAfinador(0);
}

function reiniciarPantallaAfinador() {
    limpiarNotaAfinador();
    estadoVisualAfinador("idle","Listo para afinar","Toca o canta una nota cerca del micrófono.");
}

// Lectura de audio original: mismo tamaño de buffer, rango y estabilización.
function procesarAfinador() {
    if (!afinadorActivo || !afinadorAnalizador || !afinadorAudioContext || !afinadorBuffer) return;
    afinadorAnalizador.getFloatTimeDomainData(afinadorBuffer);
    const frecuencia = detectarFrecuencia(afinadorBuffer,afinadorAudioContext.sampleRate);
    if (frecuencia && frecuencia >= 45 && frecuencia <= 2000) {
        ultimaDeteccionAfinador = Date.now();
        mostrarFrecuencia(estabilizarFrecuencia(frecuencia));
    } else if (ultimaDeteccionAfinador === 0 || Date.now()-ultimaDeteccionAfinador>700) {
        mostrarEsperandoNota();
    }
    afinadorAnimacion = requestAnimationFrame(procesarAfinador);
}

function mostrarEsperandoNota() {
    limpiarNotaAfinador();
    historialFrecuencias = [];
    estadoVisualAfinador("listening","Escuchando…","Toca o canta una nota sostenida.");
}

function detectarFrecuencia(
    buffer,
    sampleRate
) {

    const tamaño =
        buffer.length;


    let sumaCuadrados =
        0;


    for (
        let i = 0;
        i < tamaño;
        i++
    ) {

        sumaCuadrados +=
            buffer[i] *
            buffer[i];

    }


    const rms =
        Math.sqrt(
            sumaCuadrados /
            tamaño
        );


    if (
        rms < 0.008
    ) {

        return null;

    }


    let inicio =
        0;


    let fin =
        tamaño - 1;


    const limite =
        0.02;


    while (
        inicio < tamaño / 2 &&
        Math.abs(
            buffer[inicio]
        ) < limite
    ) {

        inicio++;

    }


    while (
        fin > tamaño / 2 &&
        Math.abs(
            buffer[fin]
        ) < limite
    ) {

        fin--;

    }


    const señal =
        buffer.slice(
            inicio,
            fin + 1
        );


    const longitud =
        señal.length;


    if (
        longitud < 100
    ) {

        return null;

    }


    const correlaciones =
        new Float32Array(
            longitud
        );


    for (
        let desplazamiento = 0;
        desplazamiento < longitud;
        desplazamiento++
    ) {

        let suma =
            0;


        for (
            let i = 0;
            i <
            longitud -
            desplazamiento;
            i++
        ) {

            suma +=
                señal[i] *
                señal[
                    i +
                    desplazamiento
                ];

        }


        correlaciones[
            desplazamiento
        ] =
            suma;

    }


    let desplazamiento =
        0;


    while (
        desplazamiento + 1 <
        longitud &&
        correlaciones[
            desplazamiento
        ] >
        correlaciones[
            desplazamiento + 1
        ]
    ) {

        desplazamiento++;

    }


    let mejorDesplazamiento =
        -1;


    let mejorCorrelacion =
        -Infinity;


    for (
        let i = desplazamiento;
        i < longitud;
        i++
    ) {

        if (
            correlaciones[i] >
            mejorCorrelacion
        ) {

            mejorCorrelacion =
                correlaciones[i];


            mejorDesplazamiento =
                i;

        }

    }


    if (
        mejorDesplazamiento <= 0
    ) {

        return null;

    }


    let periodo =
        mejorDesplazamiento;


    if (
        mejorDesplazamiento > 0 &&
        mejorDesplazamiento <
        longitud - 1
    ) {

        const izquierda =
            correlaciones[
                mejorDesplazamiento - 1
            ];


        const centro =
            correlaciones[
                mejorDesplazamiento
            ];


        const derecha =
            correlaciones[
                mejorDesplazamiento + 1
            ];


        const denominador =
            izquierda -
            2 * centro +
            derecha;


        if (
            denominador !== 0
        ) {

            periodo +=
                0.5 *
                (
                    izquierda -
                    derecha
                ) /
                denominador;

        }

    }


    return (
        sampleRate /
        periodo
    );

}


// ======================================================
// ESTABILIZACIÓN
// ======================================================

function estabilizarFrecuencia(
    frecuencia
) {

    historialFrecuencias.push(
        frecuencia
    );


    if (
        historialFrecuencias.length >
        5
    ) {

        historialFrecuencias.shift();

    }


    const ordenadas =
        [...historialFrecuencias]
            .sort(
                (a, b) =>
                    a - b
            );


    const mitad =
        Math.floor(
            ordenadas.length /
            2
        );


    return ordenadas[
        mitad
    ];

}


// Presentación de nota y desviación. Conserva A4 = 440 Hz y ±5 cents.
function mostrarFrecuencia(frecuencia) {
    if (!Number.isFinite(frecuencia) || frecuencia <= 0) return;
    const midi = Math.round(69 + 12*Math.log2(frecuencia/440));
    const indiceNota = (midi%12+12)%12;
    const octava = Math.floor(midi/12)-1;
    const objetivo = 440*Math.pow(2,(midi-69)/12);
    const cents = 1200*Math.log2(frecuencia/objetivo);
    const redondeados = Math.round(cents);
    if (elementoNotaAmericana) {
        textoAfinador(elementoNota,NOMBRES_NOTAS_ES[indiceNota]);
        textoAfinador(elementoNotaAmericana,NOMBRES_NOTAS[indiceNota]+octava);
        elementoNotaAmericana.hidden = false;
    } else {
        textoAfinador(elementoNota,NOMBRES_NOTAS[indiceNota]+octava);
    }
    textoAfinador(elementoFrecuencia,frecuencia.toFixed(1)+" Hz");
    textoAfinador(elementoCents,(redondeados>0?"+":"")+redondeados+" cents");
    posicionAgujaAfinador(cents);
    actualizarEstadoAfinacion(cents);
}

function actualizarEstadoAfinacion(cents) {
    const desviacion = Math.abs(cents);
    if (desviacion<=5) {
        estadoVisualAfinador("tuned","✓ Afinado","La nota está en el centro. Mantén la afinación.");
        return;
    }
    if (cents<0) {
        estadoVisualAfinador("flat", desviacion<=15?"Un poco grave":"Demasiado grave",
            "Sube "+(desviacion<=15?"un poco ":"")+"la afinación.");
    } else {
        estadoVisualAfinador("sharp", desviacion<=15?"Un poco agudo":"Demasiado agudo",
            "Baja "+(desviacion<=15?"un poco ":"")+"la afinación.");
    }
}

// Conservar la integración con la navegación y detener también solicitudes pendientes.
document.querySelectorAll(".bottom-nav .nav-item").forEach(boton => {
    boton.addEventListener("click", () => {
        if (boton.dataset.seccion !== "afinador" && (afinadorActivo || afinadorIniciando)) detenerAfinador();
    });
});
window.addEventListener("beforeunload",()=>{if(afinadorActivo||afinadorIniciando)detenerAfinador();});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&(afinadorActivo||afinadorIniciando))detenerAfinador();});
window.detenerAfinador = detenerAfinador;
actualizarBotonAfinador();
reiniciarPantallaAfinador();
console.log("Afinador cromático AppCorus V3.9.4.8 listo");
