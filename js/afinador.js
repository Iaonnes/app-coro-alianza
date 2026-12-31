// AppCorus V3.9.7.9 — Afinador cromático estable.
// Correlación normalizada, captura PCM y seguimiento de cuerdas.
let afinadorActivo = false;
let afinadorIniciando = false;
let afinadorGeneracion = 0;
let afinadorStream = null;
let afinadorAudioContext = null;
let afinadorAnalizador = null;
let afinadorFuente = null;
let afinadorSalidaSilenciosa = null;
let afinadorBufferBytes = null;
let afinadorCapturador = null;
let afinadorPCM = null;
let afinadorPCMAt = -Infinity;
let afinadorPCMRing = null;
let afinadorPCMPos = 0;
let afinadorPCMCount = 0;
let afinadorPCMIntentado = false;
let afinadorUltimaSenal = 0;
let afinadorModo = null;
let instrumentoFijoAfinador = null;
let afinadorPerfilCompatible = false;
let afinadorInicioModo = 0;
let inicioAudioAfinador = 0;
let rmsEntradaAfinador = 0;
let visualAfinador = crearVisualAfinador();
const RMS_MIN_AFINADOR = 0.00025;
const RMS_RECIENTE_MIN_AFINADOR = 0.00018;
let afinadorAnimacion = null;
let afinadorBuffer = null;
let seguimientoAfinador = crearSeguimientoAfinador();
let ultimoAnalisisAfinador = -Infinity;
const INTERVALO_AFINADOR_MS = 50;

const btnAfinador = document.getElementById("btnAfinador");
const elementoNota = document.getElementById("afinadorNota");
const elementoFrecuencia = document.getElementById("afinadorFrecuencia");
const elementoCents = document.getElementById("afinadorCents");
const elementoEstado = document.getElementById("afinadorEstado");
const elementoAguja = document.getElementById("afinadorAguja");
const panelAfinador = document.getElementById("afinadorPanel");
const elementoNotaAmericana = document.getElementById("afinadorNotaAmericana");
const elementoIndicacion = document.getElementById("afinadorIndicacion");
const elementoModo = document.getElementById("afinadorCuerda");
const elementoModoDetalle = document.getElementById("afinadorModoDetalle");
const elementoSeñal = document.getElementById("afinadorSenal");
const elementoNivel = document.getElementById("afinadorNivel");
const elementoReintentar = document.getElementById("afinadorReintentar");
const elementoUltima = document.getElementById("afinadorUltima");
const elementoEntrada = document.getElementById("afinadorEntrada");
const elementoPerfil = document.getElementById("afinadorPerfil");
const CUERDAS_AFINADOR = {40:"6ª · Mi2",45:"5ª · La2",50:"4ª · Re3",55:"3ª · Sol3",59:"2ª · Si3",64:"1ª · Mi4"};
const PARES_AFINADOR = {55:"Par 4 · Sol3",62:"Par 3 · Re4",69:"Par 2 · La4",76:"Par 1 · Mi5"};
// Afinaciones estándar de cuerdas al aire. Mandolina: cuatro pares al unísono.
const PERFILES_AFINADOR = Object.freeze({
    guitarra:{notas:[40,45,50,55,59,64],detalle:"6 cuerdas",minHz:40},
    mandolina:{notas:[55,62,69,76],detalle:"4 pares de cuerdas",minHz:40},
    bajo:{notas:[28,33,38,43],detalle:"4 cuerdas",minHz:35}
});
function perfilAfinador(valor) {
    return typeof valor==="string"&&Object.prototype.hasOwnProperty.call(PERFILES_AFINADOR,valor)
        ? PERFILES_AFINADOR[valor] : null;
}
function seleccionarCuerdaAfinador(valor) {
    // Sol3 pertenece a ambos instrumentos. Conservar el instrumento al fijarlo.
    const par=/^mandolina-(\d+)$/.exec(String(valor));
    const midi=Number(par?par[1]:valor);
    const fija=Object.prototype.hasOwnProperty.call(par?PARES_AFINADOR:CUERDAS_AFINADOR,midi);
    instrumentoFijoAfinador=fija?(par?"mandolina":"guitarra"):null;
    afinadorModo=fija?midi:perfilAfinador(valor)?valor:null;
    pintarCuerdasAfinador();
    afinadorInicioModo=performance.now();
    seguimientoAfinador=crearSeguimientoAfinador();
    limpiarNotaAfinador();
    if(afinadorActivo)mostrarEsperandoNota();
    else reiniciarPantallaAfinador();
}
elementoModo?.addEventListener("change",()=>seleccionarCuerdaAfinador(elementoModo.value));
elementoReintentar?.addEventListener("click",()=>{
    const compatible=!afinadorPerfilCompatible;
    detenerAfinador();
    iniciarAfinador(compatible);
});

const NOMBRES_NOTAS = ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
const NOMBRES_NOTAS_ES = ["Do","Do♯","Re","Re♯","Mi","Fa","Fa♯","Sol","Sol♯","La","La♯","Si"];

// Controles de presentación. El selector conserva los valores que recibe el detector.
const modosVisibles = document.getElementById("afinadorModos");
const listaAfinador = document.getElementById("afinadorNotas");
const notasAfinador = document.getElementById("afinadorCuerdas");
const btnAfinadorTexto = document.getElementById("afinadorBotonTexto") || btnAfinador;
const modoVisible = ()=>instrumentoFijoAfinador||afinadorModo||"";
function instruccionAfinador(){
    if(modoVisible()==="mandolina")return "Toca una sola cuerda del par y silencia la otra.";
    if(instrumentoFijoAfinador)return "Toca la cuerda "+CUERDAS_AFINADOR[afinadorModo]+".";
    return afinadorModo===null?"Toca o canta una nota cerca del micrófono.":"Toca una cuerda al aire a la vez.";
}

function cambiarModoVisible(valor){
    if(!elementoModo)return;
    elementoModo.value=valor;
    seleccionarCuerdaAfinador(elementoModo.value);
}

function pintarCuerdasAfinador(){
    if(!listaAfinador||!modosVisibles||!notasAfinador)return;
    const modo=modoVisible(),perfil=perfilAfinador(modo),manual=Number.isFinite(afinadorModo);
    for(const boton of modosVisibles.querySelectorAll("[data-instrument]")){
        boton.setAttribute("aria-pressed",String(boton.dataset.instrument===modo));
    }
    notasAfinador.hidden=!perfil;
    if(!perfil)return;
    // Conservar el foco al fijar o liberar una cuerda o un par.
    if(listaAfinador.dataset.perfil!==modo){
        listaAfinador.dataset.perfil=modo;
        listaAfinador.replaceChildren();
        perfil.notas.forEach((midi,i)=>{
            const pareja=modo==="mandolina", fija=modo==="guitarra"||pareja,orden=perfil.notas.length-i;
            const item=document.createElement(fija?"button":"span");
            const nombre=NOMBRES_NOTAS_ES[midi%12]+(Math.floor(midi/12)-1);
            item.dataset.midi=String(midi);
            if(fija)item.type="button";
            item.setAttribute("aria-label",(pareja?"Par ":"Cuerda ")+orden+", "+nombre);
            const indice=document.createElement("small");
            indice.textContent=pareja?"Par "+orden:orden+"ª";
            const rotulo=document.createElement("b");
            rotulo.textContent=nombre;
            item.append(indice,rotulo);
            listaAfinador.append(item);
        });
    }
    for(const item of listaAfinador.querySelectorAll("button")){
        item.setAttribute("aria-pressed",String(Number(item.dataset.midi)===afinadorModo));
    }
    const ayuda=modo==="mandolina"?
        (manual?PARES_AFINADOR[afinadorModo]+" fijo · Pulsa de nuevo para soltar.":"Pulsa una nota para fijar el par."):
        manual?CUERDAS_AFINADOR[afinadorModo]+" fija · Vuelve a pulsar para soltar.":
        modo==="guitarra"?"Pulsa una nota para fijar la cuerda.":"Cuerdas al aire";
    textoAfinador(elementoModoDetalle,ayuda);
}
function lecturaVisibleAfinador(estado,nota=null){
    if(!panelAfinador)return;
    if(panelAfinador.dataset.reading!==estado)panelAfinador.dataset.reading=estado;
    if(!listaAfinador||estado==="last")return;
    const id=nota===null?"":String(nota);
    if(listaAfinador.dataset.actual===id)return;
    listaAfinador.dataset.actual=id;
    for(const item of listaAfinador.children){
        if(item.dataset.midi===id)item.setAttribute("aria-current","true");
        else item.removeAttribute("aria-current");
    }
}
function instalarVistaAfinador(){
    if(!modosVisibles||!listaAfinador||!elementoModo)return;
    modosVisibles.addEventListener("click",e=>{
        const boton=e.target.closest("[data-instrument]");
        if(boton&&boton.dataset.instrument!==elementoModo.value)cambiarModoVisible(boton.dataset.instrument);
    });
    listaAfinador.addEventListener("click",e=>{
        const boton=e.target.closest("button[data-midi]");
        if(!boton)return;
        const modo=modoVisible();
        const valor=(modo==="mandolina"?"mandolina-":"")+boton.dataset.midi;
        cambiarModoVisible(valor===elementoModo.value?modo:valor);
    });
    cambiarModoVisible("");
    document.getElementById("afinadorSelector").hidden=true;
    modosVisibles.hidden=false;
}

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
    textoAfinador(btnAfinadorTexto, afinadorIniciando ? "Activando micrófono…" :
        afinadorActivo ? "Detener afinador" : "Activar micrófono");
}

if (btnAfinador) {
    btnAfinador.addEventListener("click", async () => {
        if (afinadorActivo) detenerAfinador();
        else if (!afinadorIniciando) await iniciarAfinador();
    });
}

async function iniciarAfinador(alternativo=false) {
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

        // Desbloquear Web Audio DENTRO del toque del usuario (Safari/PWA).
        // No esperar primero el diálogo de permiso: se puede perder el gesto.
        const contexto = new AudioContext();
        afinadorAudioContext = contexto;
        if (contexto.state !== "running") {
            try { Promise.resolve(contexto.resume()).catch(()=>{}); } catch (_) {}
        }

        // Pedir audio para instrumento: los procesadores de voz pueden
        // atenuar una cuerda sostenida o sus frecuencias graves.
        // La captura compatible sigue disponible si el dispositivo no admite
        // esta configuración o no entrega una señal tonal útil.
        let stream;
        afinadorPerfilCompatible=alternativo;
        try {
            stream = await navigator.mediaDevices.getUserMedia({audio:alternativo?true:
                {echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
        } catch (error) {
            if (generacion !== afinadorGeneracion) return;
            if (alternativo||!["OverconstrainedError","ConstraintNotSatisfiedError","NotSupportedError","TypeError","NotReadableError"].includes(error?.name)) throw error;
            afinadorPerfilCompatible=true;
            stream = await navigator.mediaDevices.getUserMedia({audio:true});
        }
        if (generacion !== afinadorGeneracion || document.hidden) {
            stream.getTracks().forEach(track => track.stop());
            if (generacion === afinadorGeneracion) detenerAfinador();
            return;
        }
        afinadorStream = stream;
        afinadorFuente = contexto.createMediaStreamSource(stream);
        afinadorAnalizador = contexto.createAnalyser();
        // Ventana de 128–186 ms: varios ciclos incluso de la sexta cuerda.
        const sr=contexto.sampleRate;
        afinadorAnalizador.fftSize = tamañoVentanaAfinador(sr);
        afinadorAnalizador.smoothingTimeConstant = 0;
        afinadorBuffer = new Float32Array(afinadorAnalizador.fftSize);
        afinadorBufferBytes = typeof afinadorAnalizador.getFloatTimeDomainData !== "function"
            ? new Uint8Array(afinadorAnalizador.fftSize) : null;
        afinadorFuente.connect(afinadorAnalizador);
        // Mantener el grafo activo también en motores móviles que no
        // procesan analizadores sin salida. Ganancia cero: sin eco ni sonido.
        afinadorSalidaSilenciosa = contexto.createGain();
        afinadorSalidaSilenciosa.gain.value = 0;
        afinadorAnalizador.connect(afinadorSalidaSilenciosa);
        afinadorSalidaSilenciosa.connect(contexto.destination);
        if (contexto.state !== "running") {
            let timer;
            try {
                await Promise.race([
                    contexto.resume(),
                    new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error("AUDIO_SUSPENDIDO")),1500);})
                ]);
            } finally { clearTimeout(timer); }
        }
        if (generacion !== afinadorGeneracion) return;
        if (document.hidden) { detenerAfinador(); return; }
        if (contexto.state !== "running") throw new Error("AUDIO_SUSPENDIDO");

        afinadorStream.getTracks().forEach(track => {
            track.addEventListener?.("ended", () => {
                if (generacion !== afinadorGeneracion) return;
                detenerAfinador();
                estadoVisualAfinador("error","Micrófono desconectado","Activa el micrófono para volver a afinar.");
            }, {once:true});
        });
        afinadorActivo = true;
        afinadorIniciando = false;
        afinadorUltimaSenal=performance.now();
        afinadorPCMIntentado=false;
        activarCapturaPCMAfinador(contexto, generacion);
        seguimientoAfinador = crearSeguimientoAfinador();
        ultimoAnalisisAfinador = -Infinity;
        inicioAudioAfinador = performance.now();
        afinadorInicioModo=inicioAudioAfinador;
        rmsEntradaAfinador = 0;
        if(elementoModo)seleccionarCuerdaAfinador(elementoModo.value);
        textoAfinador(elementoPerfil,afinadorPerfilCompatible?"Micrófono · compatible":"Micrófono · instrumento");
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
        } else if (error?.message === "AUDIO_SUSPENDIDO") {
            estadoVisualAfinador("error","Audio en pausa","Pulsa Activar micrófono para iniciar el audio de nuevo.");
        } else {
            estadoVisualAfinador("error","No se pudo activar el micrófono","Revisa que no esté ocupado por otra aplicación y vuelve a intentarlo.");
        }
    }
}

function tamañoVentanaAfinador(sr) {
    return sr>64000?16384:sr>32000?8192:sr>16000?4096:sr>8000?2048:1024;
}
function rmsAfinador(b) {
    if(!b?.length)return 0;
    let suma=0,cuadrados=0;
    for(const x of b){suma+=x;cuadrados+=x*x;}
    return Math.sqrt(Math.max(0,cuadrados/b.length-Math.pow(suma/b.length,2)));
}
function recibirPCMAfinador(datos,generacion) {
    if(!afinadorActivo||generacion!==afinadorGeneracion||!datos?.length)return;
    afinadorPCM=datos;afinadorPCMAt=performance.now();
}
async function activarCapturaPCMAfinador(ctx,generacion) {
    if(afinadorPCMIntentado)return;
    afinadorPCMIntentado=true;
    const vigente=()=>afinadorActivo&&generacion===afinadorGeneracion&&ctx===afinadorAudioContext;
    try {
        if(ctx.audioWorklet&&typeof window.AudioWorkletNode==="function"){
            await ctx.audioWorklet.addModule("./js/afinador-captura.js?v=3.9.7.9");
            if(!vigente())return;
            const captura=new window.AudioWorkletNode(ctx,"appcorus-captura-afinador",{
                numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],
                channelCountMode:"max",processorOptions:{ventana:afinadorBuffer.length}});
            captura.port.onmessage=e=>recibirPCMAfinador(e.data,generacion);
            captura.onprocessorerror=()=>{
                if(!vigente())return;
                try{captura.disconnect();afinadorFuente.disconnect(captura);}catch(_){}
                captura.port.onmessage=null;afinadorCapturador=null;
                activarCapturaLegadaAfinador(ctx,generacion);
            };
            afinadorCapturador=captura;
            afinadorFuente.connect(captura);captura.connect(afinadorSalidaSilenciosa);
            return;
        }
    }catch(_){}
    if(vigente())activarCapturaLegadaAfinador(ctx,generacion);
}
function activarCapturaLegadaAfinador(ctx,generacion) {
    if(!afinadorActivo||generacion!==afinadorGeneracion||!ctx.createScriptProcessor||afinadorCapturador)return;
    try {
        // Respaldo de PCM para navegadores sin AudioWorklet.
        const nodo=ctx.createScriptProcessor(2048,1,1);
        afinadorPCMRing=new Float32Array(afinadorBuffer.length);
        afinadorPCMPos=0;afinadorPCMCount=0;
        nodo.onaudioprocess=e=>{
            if(!afinadorActivo||generacion!==afinadorGeneracion)return;
            const datos=e.inputBuffer.getChannelData(0),ring=afinadorPCMRing;
            for(const x of datos){ring[afinadorPCMPos]=x;afinadorPCMPos=(afinadorPCMPos+1)%ring.length;afinadorPCMCount++;}
            if(afinadorPCMCount<ring.length)return;
            const copia=new Float32Array(ring.length);
            copia.set(ring.subarray(afinadorPCMPos));copia.set(ring.subarray(0,afinadorPCMPos),ring.length-afinadorPCMPos);
            recibirPCMAfinador(copia,generacion);
        };
        afinadorCapturador=nodo;afinadorFuente.connect(nodo);nodo.connect(afinadorSalidaSilenciosa);
    }catch(_){}
}
function actualizarNivelAfinador(rms,ahora) {
    if(rms>=RMS_MIN_AFINADOR)afinadorUltimaSenal=ahora;
    if(elementoEntrada)elementoEntrada.hidden=!afinadorActivo;
    const nivel= Math.round(Math.max(0,Math.min(100,(20*Math.log10(Math.max(rms,1e-7))+76)/50*100)));
    if(elementoNivel){elementoNivel.style.setProperty("--ac3953-level",nivel+"%");elementoNivel.setAttribute("aria-valuenow",String(nivel));}
    textoAfinador(elementoSeñal,rms>=RMS_MIN_AFINADOR?"Señal recibida":"Sin entrada");
    // El botón también se ofrece cuando HAY audio pero no una nota clara.
    const sinNota=ahora-Math.max(afinadorInicioModo,seguimientoAfinador.ultimoValido??0)>=2200;
    if(elementoReintentar){
        elementoReintentar.hidden=!afinadorActivo||(!sinNota&&ahora-afinadorUltimaSenal<2200);
        textoAfinador(elementoReintentar,afinadorPerfilCompatible?"Probar modo instrumento":"Probar modo compatible");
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
    if (afinadorCapturador) {
        try {
            if(afinadorCapturador.port)afinadorCapturador.port.onmessage=null;
            afinadorCapturador.onaudioprocess=null;afinadorCapturador.disconnect();
        }catch(_){}
        afinadorCapturador=null;
    }
    afinadorPCM=null;afinadorPCMAt=-Infinity;afinadorPCMRing=null;
    if (afinadorFuente) {
        try { afinadorFuente.disconnect(); } catch (_) {}
        afinadorFuente = null;
    }
    if (afinadorAnalizador) {
        try { afinadorAnalizador.disconnect(); } catch (_) {}
    }
    if (afinadorSalidaSilenciosa) {
        try { afinadorSalidaSilenciosa.disconnect(); } catch (_) {}
        afinadorSalidaSilenciosa = null;
    }
    if (afinadorAudioContext) {
        try { afinadorAudioContext.close().catch(()=>{}); } catch (_) {}
        afinadorAudioContext = null;
    }
    afinadorAnalizador = null;
    afinadorBuffer = null;
    afinadorBufferBytes = null;
    rmsEntradaAfinador = 0;
    if(elementoEntrada)elementoEntrada.hidden=true;
    if(elementoReintentar)elementoReintentar.hidden=true;
    seguimientoAfinador = crearSeguimientoAfinador();
    ultimoAnalisisAfinador = -Infinity;
    actualizarBotonAfinador();
    reiniciarPantallaAfinador();
}

// La aguja es un instrumento de medición, no una animación decorativa.
// Interpolación temporal independiente de CSS y de los cuadros de análisis.
function crearVisualAfinador() {
    return {cents:0, objetivo:0, midi:null, ultimo:null, afinada:false, actualizarEstado:false};
}
function posicionAgujaAfinador(cents) {
    if (!elementoAguja) return;
    const limite = Math.max(-50, Math.min(50, cents));
    if (elementoAguja.tagName?.toLowerCase()==="g") {
        // El arco cubre 132 grados para el intervalo de −50 a +50 cents.
        elementoAguja.setAttribute("transform","rotate("+(limite*1.32).toFixed(3)+" 180 200)");
    } else if(panelAfinador) {
        elementoAguja.style.setProperty("--ac3948-position",(50+limite).toFixed(3)+"%");
    } else {
        elementoAguja.style.transform = `translateX(-50%) rotate(${limite/50*45}deg)`;
    }
}
function animarAgujaAfinador(ahora) {
    const v=visualAfinador;
    if(v.midi===null)return;
    const dt=v.ultimo===null?16:Math.max(0,Math.min(50,ahora-v.ultimo));
    v.ultimo=ahora;
    // Responde al movimiento en cada cuadro; no salta de un valor al otro.
    const delta=v.objetivo-v.cents;
    // Amortiguación continua, sin posiciones fijas.
    const distancia=Math.max(Math.abs(v.objetivo),Math.abs(v.cents));
    const rapidez=Math.min(1,Math.max(distancia/22,Math.abs(delta)/18));
    const tau=250-165*rapidez;
    v.cents=Math.abs(delta)<0.015?v.objetivo:v.cents+delta*(1-Math.exp(-dt/tau));
    posicionAgujaAfinador(v.cents);
    // La aguja se anima; el valor y el color describen la medición aceptada,
    // no la interpolación visual al pasar por el centro.
}

function limpiarNotaAfinador() {
    lecturaVisibleAfinador("none");
    textoAfinador(elementoNota, "—");
    textoAfinador(elementoFrecuencia, "— Hz");
    textoAfinador(elementoCents, "— cents");
    if(elementoUltima)elementoUltima.hidden=true;
    if (elementoNotaAmericana) {
        elementoNotaAmericana.hidden = true;
        textoAfinador(elementoNotaAmericana,"");
    }
    visualAfinador=crearVisualAfinador();
    posicionAgujaAfinador(0);
}

function reiniciarPantallaAfinador() {
    limpiarNotaAfinador();
    const ayuda=afinadorModo===null?"Activa el micrófono y toca o canta una nota.":instruccionAfinador();
    estadoVisualAfinador("idle","Listo para afinar",ayuda);
}

// Analizar a 20 Hz y dibujar a la tasa de refresco de la pantalla.
function procesarAfinador() {
    if (!afinadorActivo || !afinadorAnalizador || !afinadorAudioContext || !afinadorBuffer) return;
    const ahora = performance.now();
    if (afinadorAudioContext.state !== "running") {
        if (ahora-inicioAudioAfinador>700) {
            detenerAfinador();
            estadoVisualAfinador("error","Audio en pausa","Pulsa Activar micrófono para reanudar.");
            return;
        }
    } else if (ahora-ultimoAnalisisAfinador >= INTERVALO_AFINADOR_MS) {
        ultimoAnalisisAfinador = ahora;
        let rmsAnalizador=0;
        afinadorBuffer.fill(0);
        try {
            if(typeof afinadorAnalizador.getFloatTimeDomainData==="function"){
                try {afinadorAnalizador.getFloatTimeDomainData(afinadorBuffer);rmsAnalizador=rmsAfinador(afinadorBuffer);}catch(_){}
            }
            if(rmsAnalizador<RMS_MIN_AFINADOR&&typeof afinadorAnalizador.getByteTimeDomainData==="function"){
                if(!afinadorBufferBytes)afinadorBufferBytes=new Uint8Array(afinadorBuffer.length);
                afinadorAnalizador.getByteTimeDomainData(afinadorBufferBytes);
                if(afinadorBufferBytes.some(x=>x!==128)){
                    // El byte es menos preciso; usarlo solo si la lectura Float
                    // está realmente vacía (no cuando contiene señales débiles).
                    if(rmsAnalizador<0.00002){
                        for(let i=0;i<afinadorBuffer.length;i++)afinadorBuffer[i]=(afinadorBufferBytes[i]-128)/128;
                        rmsAnalizador=rmsAfinador(afinadorBuffer);
                    }
                }
            }
        } catch (_) {}
        const pcmVigente=afinadorPCM&&ahora-afinadorPCMAt<200;
        const rmsPCM=pcmVigente?rmsAfinador(afinadorPCM):0;
        const datos=rmsPCM>=RMS_MIN_AFINADOR&&rmsPCM>=rmsAnalizador*0.65?afinadorPCM:afinadorBuffer;
        rmsEntradaAfinador=Math.max(rmsPCM,rmsAnalizador);
        actualizarNivelAfinador(rmsEntradaAfinador,ahora);
        const lectura = detectarLecturaAfinador(datos,afinadorAudioContext.sampleRate,afinadorModo);
        mostrarSeguimientoAfinador(seguirLecturaAfinador(seguimientoAfinador,lectura,ahora));
    }
    animarAgujaAfinador(ahora);
    if(afinadorActivo)afinadorAnimacion = requestAnimationFrame(procesarAfinador);
}

function mostrarEsperandoNota() {
    limpiarNotaAfinador();
    const tiempo=performance.now()-inicioAudioAfinador;
    const instruccion=instruccionAfinador();
    const estadoEspera=afinadorModo===null?"Toca una nota":"Toca una cuerda";
    if(tiempo<800)estadoVisualAfinador("listening",estadoEspera,instruccion);
    else if(rmsEntradaAfinador<RMS_MIN_AFINADOR)estadoVisualAfinador("listening","Sin señal de audio","Revisa el micrófono y cierra otras apps que lo estén utilizando.");
    else if(performance.now()-afinadorInicioModo>2200)estadoVisualAfinador("listening","Audio sin nota clara","Toca una sola nota. Si sigue igual, prueba otro modo de micrófono.");
    else estadoVisualAfinador("listening",estadoEspera,instruccion);
}

// Correlación normalizada por energía: tolera el decaimiento de una cuerda,
// con ventana extensa y búsqueda de fundamentales aun con armónicos fuertes.
function notaInstrumentoAfinador(frecuencia,perfil) {
    const midi=69+12*Math.log2(frecuencia/440);
    const notas=perfil.notas;
    const cercana=notas.reduce((a,b)=>Math.abs(b-midi)<Math.abs(a-midi)?b:a);
    return Math.abs(cercana-midi)<=2.05?cercana:null;
}
function filtrarAfinador(datos,sr,frecuenciaObjetivo) {
    // Banda suficientemente ancha para preservar varios armónicos.
    // NO desplazar la frecuencia ni filtrar solo la nota esperada.
    const corte=Math.min(1800,Math.max(850,frecuenciaObjetivo?frecuenciaObjetivo*5:1450));
    const w=2*Math.PI*corte/sr,cos=Math.cos(w),sin=Math.sin(w),alpha=sin/(2*Math.SQRT1_2),a0=1+alpha;
    const b0=(1-cos)/2/a0,b1=(1-cos)/a0,b2=b0,a1=-2*cos/a0,a2=(1-alpha)/a0;
    const hp=Math.exp(-2*Math.PI*35/sr);
    let anterior=0,yhp=0,x1=0,x2=0,y1=0,y2=0;
    for(let i=0;i<datos.length;i++){
        const x=datos[i];yhp=hp*(yhp+x-anterior);anterior=x;
        const y=b0*yhp+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=yhp;y2=y1;y1=y;
        datos[i]=y;
    }
}
function detectarLecturaAfinador(buffer,sampleRate,objetivo=null) {
    const perfil=perfilAfinador(objetivo);
    const fija=Number.isFinite(objetivo)?objetivo:null;
    // Extender solo el registro grave de bajo y cromático. Guitarra y
    // mandolina conservan la ventana y criterios ya validados.
    const minHz=perfil?.minHz??(fija!==null?40:35);
    const verificarFundamental=fija===null&&objetivo!=="guitarra";
    let r=detectarPeriodoAfinador(buffer,sampleRate,fija,false,minHz,verificarFundamental);
    if(perfil&&r&&notaInstrumentoAfinador(r.frecuencia,perfil)===null)r=null;
    // Segundo análisis cuando el sonido útil está oculto por ruido agudo.
    // La banda amplia no permite inventar la frecuencia seleccionada.
    if(!r&&(perfil||fija!==null)) {
        r=detectarPeriodoAfinador(buffer,sampleRate,fija,true,minHz,verificarFundamental);
        if(perfil&&r&&notaInstrumentoAfinador(r.frecuencia,perfil)===null)r=null;
    }
    if(r&&(perfil||fija!==null))r.notaObjetivo=fija??notaInstrumentoAfinador(r.frecuencia,perfil);
    return r;
}
function detectarPeriodoAfinador(buffer,sampleRate,objetivo=null,filtrado=false,minHz=40,verificarFundamental=false) {
    if(!buffer||buffer.length<256||!Number.isFinite(sampleRate)||sampleRate<8000)return null;
    const paso=Math.max(1,Math.floor(sampleRate/16000));
    const sr=sampleRate/paso,n=Math.floor(buffer.length/paso);
    const datos=new Float32Array(n),energia=new Float64Array(n+1);
    let media=0;
    for(let i=0;i<n;i++){let x=0;for(let j=0;j<paso;j++)x+=buffer[i*paso+j];datos[i]=x/paso;media+=datos[i];}
    media/=n;
    for(let i=0;i<n;i++)datos[i]-=media;
    if(filtrado)filtrarAfinador(datos,sr,Number.isFinite(objetivo)?440*2**((objetivo-69)/12):null);
    for(let i=0;i<n;i++)energia[i+1]=energia[i]+datos[i]*datos[i];
    const rms=Math.sqrt(energia[n]/n),mitad=Math.floor(n/2);
    const rmsActual=Math.sqrt((energia[n]-energia[mitad])/(n-mitad));
    if(rms<RMS_MIN_AFINADOR||rmsActual<RMS_RECIENTE_MIN_AFINADOR)return null;
    const minTau=Math.max(3,Math.floor(sr/2100)),maxTau=Math.min(Math.ceil(sr/minHz),Math.floor(n/2)-2);
    if(maxTau<=minTau+2)return null;
    const ventana=Math.min(n-maxTau-1,Math.round(sr*0.090));
    const inicio=n-ventana-maxTau-1;
    const aa=energia[inicio+ventana]-energia[inicio];
    const c=new Float32Array(maxTau+2);
    if(aa<=1e-12)return null;
    for(let tau=minTau-1;tau<=maxTau+1;tau++){
        const bb=energia[inicio+tau+ventana]-energia[inicio+tau];
        let ab=0;for(let i=inicio;i<inicio+ventana;i++)ab+=datos[i]*datos[i+tau];
        c[tau]=bb>1e-12?ab/Math.sqrt(aa*bb):0;
    }
    const umbral=rms<0.0018?0.90:filtrado?0.86:0.82;
    const picos=[];
    for(let tau=minTau;tau<=maxTau;tau++)if(c[tau]>=umbral&&c[tau]>=c[tau-1]&&c[tau]>=c[tau+1])picos.push(tau);
    if(!picos.length)return null;
    function afinarPico(tau){
        const l=c[tau-1],m=c[tau],r=c[tau+1],d=l-2*m+r;
        const a=d< -1e-12?Math.max(-0.5,Math.min(0.5,0.5*(l-r)/d)):0;
        return {tau:tau+a,calidad:Math.min(1,m-0.25*(l-r)*a)};
    }
    // Confirmar que un período múltiplo tiene energía en su fundamental,
    // no solo coincidencias entre armónicos. En los perfiles nuevos esto
    // evita octavas falsas (en particular con notas agudas a 8 kHz).
    function tieneFundamental(p) {
        if(!verificarFundamental)return true;
        const omega=2*Math.PI/p.tau,delta=2*Math.PI/(n-1);
        let re=0,im=0,peso=0,e=0;
        for(let i=0;i<n;i++){
            const w=0.5-0.5*Math.cos(delta*i),v=datos[i];
            re+=v*w*Math.cos(omega*i);im+=v*w*Math.sin(omega*i);
            e+=w*v*v;peso+=w;
        }
        return 2*Math.hypot(re,im)/peso>=0.035*Math.sqrt(e/peso);
    }
    let mejor=afinarPico(picos[0]),primero=mejor;
    for(const tau of picos.slice(1)){
        const p=afinarPico(tau),ratio=p.tau/primero.tau,k=Math.round(ratio);
        if(k>=2&&k<=5&&Math.abs(ratio-k)<0.04*k&&
           p.calidad-mejor.calidad>Math.max(0.0055,(1-mejor.calidad)*0.36)&&tieneFundamental(p))mejor=p;
    }
    if(Number.isFinite(objetivo)){
        const fObjetivo=440*Math.pow(2,(objetivo-69)/12);
        const esperados=picos.map(afinarPico).filter(p=>Math.abs(1200*Math.log2((sr/p.tau)/fObjetivo))<=205);
        if(!esperados.length)return null;
        let p=esperados.reduce((a,b)=>b.calidad>a.calidad?b:a);
        // Un pico de varias octavas NO demuestra por sí solo que sea la cuerda
        // seleccionada. Exigir evidencia periódica adicional de su fundamental.
        if(p.tau/primero.tau>1.65&&p.calidad-primero.calidad<0.0035)return null;
        if(p.calidad<Math.max(umbral,mejor.calidad-0.08))return null;
        mejor=p;
    }
    const frecuencia=sr/mejor.tau;
    if(!Number.isFinite(frecuencia)||frecuencia<minHz||frecuencia>2000)return null;
    // No aceptar una correlación producida por un fragmento breve de ruido.
    // La periodicidad debe existir tanto al principio como al final de la
    // ventana analizada. Se interpola el período, no la frecuencia objetivo.
    const k=Math.floor(mejor.tau),frac=mejor.tau-k;
    for(let parte=0;parte<2;parte++){
        const a=inicio+Math.floor(ventana*parte/2),b=inicio+Math.floor(ventana*(parte+1)/2);
        let aa=0,bb=0,ab=0;
        for(let i=a;i<b;i++){const x=datos[i],y=datos[i+k]*(1-frac)+datos[i+k+1]*frac;aa+=x*x;bb+=y*y;ab+=x*y;}
        if(aa<=1e-12||bb<=1e-12||ab/Math.sqrt(aa*bb)<(filtrado?0.74:0.68))return null;
    }
    return {frecuencia,confianza:mejor.calidad,rms:rmsActual,filtrado};
}
function detectarFrecuencia(buffer,sampleRate) {
    return detectarLecturaAfinador(buffer,sampleRate)?.frecuencia ?? null;
}
function medianaAfinador(valores) {
    const a=[...valores].sort((x,y)=>x-y), i=Math.floor(a.length/2);
    return a.length%2?a[i]:(a[i-1]+a[i])/2;
}
function crearSeguimientoAfinador() {
    return {nota:null,filtrada:null,muestras:[],candidato:null,ultimoValido:null,
        rmsPrevio:0,afinada:false,pico:0,atacandoHasta:0,centradaDesde:null,centradas:0,ajuste:0};
}
const MARGEN_CENTRO_AFINADOR = 4.5;
const MARGEN_SALIDA_AFINADOR = 6.5;
const CONFIRMACION_AFINADOR_MS = 200;
function reiniciarConfirmacionAfinador(s) {
    s.centradaDesde=null;
    s.centradas=0;
}
function confirmarCentroAfinador(s,mediana,ahora) {
    const centro=100*s.nota;
    const desvio=Math.abs(s.filtrada-centro);
    // La aguja puede pasar por cero al girar la clavija. Solo confirmar con
    // mediciones consecutivas de la misma nota, nunca con la animación.
    if(s.afinada&&desvio<=MARGEN_SALIDA_AFINADOR)return;
    s.afinada=false;
    if(desvio>MARGEN_CENTRO_AFINADOR||Math.abs(mediana-centro)>MARGEN_CENTRO_AFINADOR){
        reiniciarConfirmacionAfinador(s);
        return;
    }
    if(s.centradaDesde===null)s.centradaDesde=ahora;
    s.centradas++;
    if(ahora-s.centradaDesde>=CONFIRMACION_AFINADOR_MS&&s.centradas>=4){
        s.afinada=true;
        reiniciarConfirmacionAfinador(s);
    }
}
function salidaEstableAfinador(s,nueva=false) {
    // Dos umbrales para que «Midiendo» tampoco alterne con «Tensa/Afloja»
    // cuando la desviación oscila unas décimas alrededor del límite.
    const cents=s.filtrada-100*s.nota;
    if(s.afinada||Math.abs(cents)<=3.5||nueva||Math.sign(cents)!==s.ajuste)s.ajuste=0;
    if(!s.afinada&&Math.abs(cents)>MARGEN_CENTRO_AFINADOR)s.ajuste=Math.sign(cents);
    return {tipo:"estable",nota:s.nota,frecuencia:440*Math.pow(2,(s.filtrada-6900)/1200),
        cents,afinada:s.afinada,ajuste:s.ajuste,nueva};
}
function retenerAfinador(s,ahora) {
    reiniciarConfirmacionAfinador(s);
    if(s.ultimoValido===null)return {tipo:"esperando"};
    if(ahora-s.ultimoValido<1800)return {tipo:ahora-s.ultimoValido>=180?"retenida":"mantener"};
    const limpio=crearSeguimientoAfinador();Object.assign(s,limpio);
    return {tipo:"esperando"};
}
function seguirLecturaAfinador(s,lectura,ahora) {
    if(!lectura||!Number.isFinite(lectura.frecuencia)||lectura.frecuencia<=0||
        !Number.isFinite(lectura.confianza)||lectura.confianza<0.82||
        !Number.isFinite(lectura.rms)||lectura.rms<RMS_RECIENTE_MIN_AFINADOR){
        s.candidato=null;
        if(s.ultimoValido!==null&&ahora-s.ultimoValido>230)s.rmsPrevio=0;
        return retenerAfinador(s,ahora);
    }
    const pitch=6900+1200*Math.log2(lectura.frecuencia/440),rms=lectura.rms;
    const nota=lectura.notaObjetivo??(Number.isFinite(afinadorModo)?afinadorModo:Math.round(pitch/100));
    const ataque=rms>Math.max(0.00065,s.rmsPrevio*1.75)&&rms-s.rmsPrevio>0.00023;
    s.rmsPrevio=rms;
    // Tras la retención, exigir una nota nueva aunque sea la misma cuerda.
    const misma=s.nota!==null&&ahora-s.ultimoValido<180&&
        (afinadorModo!==null?nota===s.nota&&Math.abs(pitch-s.nota*100)<=205:Math.abs(pitch-s.nota*100)<=58);
    if(ataque&&misma&&s.ultimoValido!==null&&ahora>=s.atacandoHasta+75){
        s.atacandoHasta=ahora+40;s.muestras=[];s.pico=rms;
        s.afinada=false;s.ajuste=0;
        reiniciarConfirmacionAfinador(s);
    }
    if(misma&&ahora<s.atacandoHasta)return {tipo:"mantener"};
    // Una nota distinta debe repetirse. Evitar saltos a armónicos durante
    // una cola débil, pero aceptar rápidamente una nueva cuerda real.
    if(!misma){
        const anterior=s.candidato;
        if(!anterior||anterior.nota!==nota||Math.abs(medianaAfinador(anterior.valores)-pitch)>26||ahora-anterior.ultimo>150){
            s.candidato={nota,valores:[pitch],ultimo:ahora,ataque};
        }else{
            anterior.valores.push(pitch);anterior.ultimo=ahora;anterior.ataque=anterior.ataque||ataque;
        }
        const c=s.candidato;
        const armonico=s.filtrada!==null&&[2,3,4].some(k=>Math.abs(Math.abs(pitch-s.filtrada)-1200*Math.log2(k))<35);
        const cola=armonico&&!c.ataque&&rms<s.pico*0.30&&s.ultimoValido!==null&&ahora-s.ultimoValido<480;
        if(cola||c.valores.length<(lectura.frecuencia>650||lectura.filtrado||armonico&&!c.ataque?3:2))return retenerAfinador(s,ahora);
        s.nota=c.nota;s.muestras=c.valores.slice(-3);s.filtrada=medianaAfinador(s.muestras);
        s.pico=rms;s.ultimoValido=ahora;s.candidato=null;s.atacandoHasta=0;
        s.afinada=false;
        reiniciarConfirmacionAfinador(s);
        if(s.muestras.every(v=>Math.abs(v-100*s.nota)<=MARGEN_CENTRO_AFINADOR)){
            confirmarCentroAfinador(s,s.filtrada,ahora);
        }
        return salidaEstableAfinador(s,true);
    }
    s.candidato=null;
    // No congelar por volumen: la periodicidad válida de las graves sigue
    // contando. Un único salto durante el decaimiento necesita otra lectura.
    const debil=s.pico>0&&rms<s.pico*0.25;
    if(debil&&s.filtrada!==null&&Math.abs(pitch-s.filtrada)>15&&s.muestras.length){
        const previa=s.muestras.at(-1);
        if(Math.abs(previa-pitch)>10){s.muestras=[pitch];return retenerAfinador(s,ahora);}
    }
    s.pico=Math.max(rms,s.pico*0.985);
    s.muestras.push(pitch);if(s.muestras.length>3)s.muestras.shift();
    // Mediana para descartar picos aislados. Suavizar desviaciones pequeñas
    // según el tiempo transcurrido, sin arrastrar una lectura anterior al
    // cambiar de cuerda, volver a pulsar o hacer un ajuste grande.
    if(s.muestras.length<2)return retenerAfinador(s,ahora);
    const mediana=s.muestras.length===2&&Math.abs(s.muestras[0]-s.muestras[1])>12
        ?s.muestras[1]:medianaAfinador(s.muestras);
    const dt=ahora-s.ultimoValido,delta=mediana-s.filtrada;
    const cercania=1-Math.min(1,Math.max(Math.abs(mediana-100*s.nota),Math.abs(s.filtrada-100*s.nota))/18);
    const tau=(modoVisible()==="mandolina"?170:135)+100*cercania;
    const suavizar=s.muestras.length===3&&dt>0&&dt<180&&Math.abs(delta)<10;
    s.filtrada=suavizar?s.filtrada+delta*(1-Math.exp(-dt/tau)):mediana;
    s.ultimoValido=ahora;
    confirmarCentroAfinador(s,mediana,ahora);
    return salidaEstableAfinador(s);
}
function mostrarSeguimientoAfinador(resultado) {
    if(resultado.tipo==="mantener")return;
    if(resultado.tipo==="esperando"){mostrarEsperandoNota();return;}
    if(resultado.tipo==="retenida"){
        // No sustituir el amarillo, rojo o verde por un estado gris
        // mientras la última lectura sigue disponible.
        lecturaVisibleAfinador("last");
        if(elementoUltima)elementoUltima.hidden=false;
        return;
    }
    mostrarFrecuencia(resultado.frecuencia,resultado.nota,resultado.afinada,resultado.ajuste);
}
function mostrarFrecuencia(frecuencia,midi,afinada=false,ajuste) {
    if(!Number.isFinite(frecuencia)||frecuencia<=0)return;
    const nota=Number.isFinite(midi)?midi:Math.round(69+12*Math.log2(frecuencia/440));
    const indiceNota=(nota%12+12)%12,octava=Math.floor(nota/12)-1;
    const objetivo=440*Math.pow(2,(nota-69)/12),cents=1200*Math.log2(frecuencia/objetivo);
    const v=visualAfinador;
    lecturaVisibleAfinador("live",nota);
    v.midi=nota;v.objetivo=Math.max(-50,Math.min(50,cents));
    if(elementoNotaAmericana){textoAfinador(elementoNota,NOMBRES_NOTAS_ES[indiceNota]);textoAfinador(elementoNotaAmericana,NOMBRES_NOTAS[indiceNota]+octava);elementoNotaAmericana.hidden=false;}
    else textoAfinador(elementoNota,NOMBRES_NOTAS[indiceNota]+octava);
    if(elementoUltima)elementoUltima.hidden=true;
    textoAfinador(elementoFrecuencia,frecuencia.toFixed(1)+" Hz");
    const red=Math.round(cents);
    textoAfinador(elementoCents,(red>0?"+":"")+red+(Math.abs(red)===1?" cent":" cents"));
    actualizarEstadoAfinacion(cents,afinada,ajuste);
}
function actualizarEstadoAfinacion(cents,afinada=false,ajuste) {
    if(afinada&&Math.abs(cents)<=MARGEN_SALIDA_AFINADOR+1e-8){
        estadoVisualAfinador("tuned","Afinado",afinadorModo===null?"La nota está en su punto.":"La cuerda está en su punto.");return;
    }
    if(ajuste===0||(ajuste===undefined&&Math.abs(cents)<=MARGEN_CENTRO_AFINADOR+1e-8)){
        estadoVisualAfinador("listening","Midiendo…","Deja que suene la nota para confirmar la afinación.");return;
    }
    if(cents<0)estadoVisualAfinador("flat",afinadorModo===null?"Sube el tono":"Tensa un poco",afinadorModo===null?"La nota está grave.":"Falta tensión en la cuerda.");
    else estadoVisualAfinador("sharp",afinadorModo===null?"Baja el tono":"Afloja un poco",afinadorModo===null?"La nota está aguda.":"Hay demasiada tensión en la cuerda.");
}

// Conservar la integración con la navegación y detener también solicitudes pendientes.
document.querySelectorAll(".bottom-nav .nav-item").forEach(boton => {
    boton.addEventListener("click", () => {
        if (boton.dataset.seccion !== "afinador" && (afinadorActivo || afinadorIniciando)) detenerAfinador();
    });
});
window.addEventListener("beforeunload",()=>{if(afinadorActivo||afinadorIniciando)detenerAfinador();});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&afinadorActivo)detenerAfinador();});
window.detenerAfinador = detenerAfinador;
instalarVistaAfinador();
actualizarBotonAfinador();
reiniciarPantallaAfinador();
console.log("Afinador cromático AppCorus V3.9.7.9 listo");
