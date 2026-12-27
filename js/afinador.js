// AppCorus V3.9.5.2 — Afinador cromático estable.
// Detección por diferencia normalizada (YIN), seguimiento y confirmación temporal.
let afinadorActivo = false;
let afinadorIniciando = false;
let afinadorGeneracion = 0;
let afinadorStream = null;
let afinadorAudioContext = null;
let afinadorAnalizador = null;
let afinadorFuente = null;
let afinadorSalidaSilenciosa = null;
let afinadorBufferBytes = null;
let inicioAudioAfinador = 0;
let rmsEntradaAfinador = 0;
let visualAfinador = crearVisualAfinador();
const RMS_MIN_AFINADOR = 0.0006;
const RMS_RECIENTE_MIN_AFINADOR = 0.00045;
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

        // Desbloquear Web Audio DENTRO del toque del usuario (Safari/PWA).
        // No esperar primero el diálogo de permiso: se puede perder el gesto.
        const contexto = new AudioContext();
        afinadorAudioContext = contexto;
        if (contexto.state !== "running") {
            try { Promise.resolve(contexto.resume()).catch(()=>{}); } catch (_) {}
        }

        let stream;
        try {
            stream = await navigator.mediaDevices.getUserMedia({
                audio: {channelCount:{ideal:1},echoCancellation:false,noiseSuppression:false,autoGainControl:false}
            });
        } catch (error) {
            if (generacion !== afinadorGeneracion) return;
            // Algunos navegadores/controladores no admiten estos ajustes.
            if (!["OverconstrainedError","ConstraintNotSatisfiedError","NotSupportedError","TypeError"].includes(error?.name)) throw error;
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
        // ~85 ms de señal; suficiente para las cuerdas graves y rápido en móvil.
        const sr=contexto.sampleRate;
        afinadorAnalizador.fftSize = sr>64000 ? 8192 : sr>32000 ? 4096 : sr>16000 ? 2048 : 1024;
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
        seguimientoAfinador = crearSeguimientoAfinador();
        ultimoAnalisisAfinador = -Infinity;
        inicioAudioAfinador = performance.now();
        rmsEntradaAfinador = 0;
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
    if (panelAfinador) {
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
    v.cents=Math.abs(delta)<0.04?v.objetivo:v.cents+delta*(1-Math.exp(-dt/85));
    posicionAgujaAfinador(v.cents);
    const f=440*Math.pow(2,(v.midi-69+v.cents/100)/12);
    const cents=Math.round(v.cents);
    textoAfinador(elementoFrecuencia,f.toFixed(1)+" Hz");
    textoAfinador(elementoCents,(cents>0?"+":"")+cents+" cents");
    if(v.actualizarEstado)actualizarEstadoAfinacion(v.cents,v.afinada&&Math.abs(v.objetivo)<=7);
}

function limpiarNotaAfinador() {
    textoAfinador(elementoNota, "—");
    textoAfinador(elementoFrecuencia, "— Hz");
    textoAfinador(elementoCents, "— cents");
    if (elementoNotaAmericana) {
        elementoNotaAmericana.hidden = true;
        textoAfinador(elementoNotaAmericana,"");
    }
    visualAfinador=crearVisualAfinador();
    posicionAgujaAfinador(0);
}

function reiniciarPantallaAfinador() {
    limpiarNotaAfinador();
    estadoVisualAfinador("idle","Listo para afinar","Toca o canta una nota cerca del micrófono.");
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
        try {
            if(!afinadorBufferBytes){
                try { afinadorAnalizador.getFloatTimeDomainData(afinadorBuffer); }
                catch (_) { afinadorBufferBytes=new Uint8Array(afinadorBuffer.length); }
            }
            if(afinadorBufferBytes){
                afinadorAnalizador.getByteTimeDomainData(afinadorBufferBytes);
                for(let i=0;i<afinadorBuffer.length;i++)afinadorBuffer[i]=(afinadorBufferBytes[i]-128)/128;
            }
        } catch (error) {
            console.error("Error leyendo micrófono:",error);
            detenerAfinador();
            estadoVisualAfinador("error","No se pudo leer el audio","Vuelve a activar el micrófono.");
            return;
        }
        // RMS sin continua para distinguir silencio, una señal débil y ruido.
        let suma=0,cuadrados=0;
        for(const x of afinadorBuffer){suma+=x;cuadrados+=x*x;}
        const n=afinadorBuffer.length;
        rmsEntradaAfinador=Math.sqrt(Math.max(0,cuadrados/n-Math.pow(suma/n,2)));
        const lectura = detectarLecturaAfinador(afinadorBuffer,afinadorAudioContext.sampleRate);
        mostrarSeguimientoAfinador(seguirLecturaAfinador(seguimientoAfinador,lectura,ahora));
    }
    animarAgujaAfinador(ahora);
    if(afinadorActivo)afinadorAnimacion = requestAnimationFrame(procesarAfinador);
}

function mostrarEsperandoNota() {
    limpiarNotaAfinador();
    const tiempo=performance.now()-inicioAudioAfinador;
    if(tiempo<800)estadoVisualAfinador("listening","Escuchando…","Toca una sola cuerda y deja que suene.");
    else if(rmsEntradaAfinador<RMS_MIN_AFINADOR)estadoVisualAfinador("listening","Sin señal de audio","Acerca el instrumento. Si no capta sonido, revisa el micrófono.");
    else estadoVisualAfinador("listening","Escuchando…","Toca una sola cuerda cerca del micrófono.");
}

// Detector monofónico: diferencia cuadrática normalizada (YIN).
// Un período se acepta únicamente si la señal tiene energía y periodicidad.
// El promedio previo a la reducción de frecuencia limita el costo de CPU.
function detectarLecturaAfinador(buffer, sampleRate) {
    if(!buffer || buffer.length<256 || !Number.isFinite(sampleRate) || sampleRate<8000)return null;
    const paso=Math.max(1,Math.round(sampleRate/24000));
    const sr=sampleRate/paso, n=Math.floor(buffer.length/paso);
    const datos=new Float32Array(n);
    let media=0;
    for(let i=0;i<n;i++){
        let x=0;for(let j=0;j<paso;j++)x+=buffer[i*paso+j];
        datos[i]=x/paso;media+=datos[i];
    }
    media/=n;
    let potencia=0, potenciaFinal=0;
    for(let i=0;i<n;i++){
        const x=datos[i]-media;datos[i]=x;
        potencia+=x*x;if(i>=n/2)potenciaFinal+=x*x;
    }
    const rms=Math.sqrt(potencia/n), rmsActual=Math.sqrt(potenciaFinal/(n-Math.floor(n/2)));
    if(!Number.isFinite(rms)||rms<RMS_MIN_AFINADOR||rmsActual<RMS_RECIENTE_MIN_AFINADOR)return null;
    // En móvil la señal puede llegar a volumen bajo. Exigir más periodicidad,
    // no más volumen, evita rechazar cuerdas suaves o confundirlas con ruido.
    const umbral=rms<0.0025?0.10:0.16;
    const minTau=Math.max(2,Math.floor(sr/2100));
    const maxTau=Math.min(Math.ceil(sr/44),Math.floor(n/2)-2);
    if(maxTau<=minTau+2)return null;
    const ventana=n-maxTau-1, d=new Float32Array(maxTau+2), diferencias=new Float32Array(maxTau+2);
    d[0]=1;
    let acumulada=0;
    for(let tau=1;tau<=maxTau+1;tau++){
        let suma=0;
        for(let i=0;i<ventana;i++){
            const delta=datos[i]-datos[i+tau];suma+=delta*delta;
        }
        diferencias[tau]=suma;acumulada+=suma;d[tau]=acumulada>1e-12?suma*tau/acumulada:1;
    }
    let tauElegida=-1;
    for(let tau=minTau;tau<maxTau;tau++){
        if(d[tau]<umbral&&d[tau]<=d[tau-1]&&d[tau]<=d[tau+1]){tauElegida=tau;break;}
    }
    if(tauElegida<0)return null;
    // Si el primer valle es un armónico y el período completo encaja mucho
    // mejor, preferir la fundamental; no duplicar una senoide limpia.
    const valorValle=tau=>{
        const l=d[tau-1],c=d[tau],r=d[tau+1],den=l-2*c+r;
        return den>1e-9?Math.max(0,c-Math.pow(l-r,2)/(8*den)):c;
    };
    const primera=tauElegida;
    for(let multiplo=2;multiplo<=4&&primera*multiplo<=maxTau;multiplo++){
        const centro=primera*multiplo, margen=Math.max(2,Math.ceil(centro*0.025));
        let mejor=centro;
        for(let j=Math.max(minTau,centro-margen);j<=Math.min(maxTau,centro+margen);j++)if(d[j]<d[mejor])mejor=j;
        if(valorValle(tauElegida)-valorValle(mejor)>0.026&&valorValle(mejor)<0.48*valorValle(tauElegida))tauElegida=mejor;
    }
    const l=diferencias[tauElegida-1], c=diferencias[tauElegida], r=diferencias[tauElegida+1], denom=l-2*c+r;
    const ajuste=denom>1e-12?Math.max(-0.65,Math.min(0.65,0.5*(l-r)/denom)):0;
    const frecuencia=sr/(tauElegida+ajuste), confianza=1-d[tauElegida];
    if(!Number.isFinite(frecuencia)||frecuencia<45||frecuencia>2000||confianza<1-umbral)return null;
    return {frecuencia,confianza,rms:rmsActual};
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
        rmsPrevio:0,pico:0,afinada:false,centro:0,fuera:0,silencioDesde:null,reataque:null,ultimaConfirmada:false,reteniendoCola:false};
}
function reiniciarSeguimientoNota(s) {
    s.nota=null;s.filtrada=null;s.muestras=[];s.candidato=null;
    s.ultimoValido=null;s.pico=0;s.afinada=false;s.centro=0;s.fuera=0;s.silencioDesde=null;s.rmsPrevio=0;s.reataque=null;s.ultimaConfirmada=false;s.reteniendoCola=false;
}
function salidaEstableAfinador(s, nueva=false) {
    return {tipo:"estable",nota:s.nota,frecuencia:440*Math.pow(2,(s.filtrada-6900)/1200),
        cents:s.filtrada-100*s.nota,afinada:s.afinada,nueva};
}
function confirmarNotaAfinador(s, candidato, ahora, rms) {
    s.nota=Math.round(medianaAfinador(candidato.valores)/100);
    s.muestras=candidato.valores.slice(-5);
    s.filtrada=medianaAfinador(s.muestras);
    // La referencia de volumen se toma de la última muestra estable,
    // no del pico transitorio al golpear la cuerda.
    s.pico=rms;s.ultimoValido=ahora;
    s.candidato=null;s.afinada=false;s.centro=0;s.fuera=0;s.reataque=null;s.ultimaConfirmada=false;s.reteniendoCola=false;
    return salidaEstableAfinador(s,true);
}
function retenerLecturaAfinador(s) {
    s.afinada=false;s.centro=0;s.fuera=0;
    return {tipo:"retenida",confirmada:s.ultimaConfirmada};
}
function esArmonicoAfinador(pitch, base) {
    if(!Number.isFinite(base))return false;
    return [2,3,4,5,6].some(k=>Math.abs(Math.abs(pitch-base)-1200*Math.log2(k))<38);
}
function seguirLecturaAfinador(s, lectura, ahora) {
    const valida=lectura&&Number.isFinite(lectura.frecuencia)&&lectura.frecuencia>=45&&lectura.frecuencia<=2000&&
        lectura.confianza>=(lectura.rms<0.0025?0.90:0.84)&&lectura.rms>=RMS_RECIENTE_MIN_AFINADOR;
    if(!valida){
        if(s.silencioDesde===null)s.silencioDesde=ahora;
        const silencio=ahora-s.silencioDesde;
        s.candidato=null;
        if(silencio>=180)s.rmsPrevio=0;
        if(s.ultimoValido===null)return {tipo:"esperando"};
        if(silencio<180&&ahora-s.ultimoValido<180)return {tipo:"mantener"};
        if(silencio<900)return retenerLecturaAfinador(s);
        reiniciarSeguimientoNota(s);
        return {tipo:"esperando"};
    }
    const pitch=6900+1200*Math.log2(lectura.frecuencia/440);
    const rms=lectura.rms;
    // Una pausa suficientemente larga libera la nota anterior.
    // No se impone su volumen a la cuerda que se toque a continuación.
    if(s.silencioDesde!==null&&ahora-s.silencioDesde>=330)reiniciarSeguimientoNota(s);
    s.silencioDesde=null;
    const ataque=rms>=0.00085 && rms-s.rmsPrevio>=Math.max(0.00025,s.rmsPrevio*0.30) && rms>1.55*s.rmsPrevio;
    s.rmsPrevio=rms;

    // Histeresis de nota: no cambiar por cruzar momentáneamente ±50 cents.
    if(s.nota!==null&&Math.abs(pitch-s.nota*100)<=57){
        s.candidato=null;
        // Nueva pulsación de ESTA cuerda: descartar el ataque y tomar una
        // lectura nueva, no arrastrar el historial de una pulsación anterior.
        if(ataque){
            s.pico=0;s.reteniendoCola=false;s.reataque={hasta:ahora+70,valores:[]};
            s.afinada=false;s.centro=0;s.fuera=0;
            s.ultimoValido=ahora;
            return {tipo:"detectando"};
        }
        // Cuando cae el volumen de la parte estable (~8 dB), conservar
        // la medición hasta un nuevo ataque; no reactivar por una oscilación.
        if(!s.reataque&&(s.reteniendoCola||(s.pico>0&&rms<s.pico*0.38))){
            s.reteniendoCola=true;
            return retenerLecturaAfinador(s);
        }
        s.ultimoValido=ahora;
        if(s.reataque){
            if(ahora<s.reataque.hasta)return {tipo:"detectando"};
            const v=s.reataque.valores;
            if(v.length&&Math.abs(medianaAfinador(v)-pitch)>18)v.length=0;
            v.push(pitch);
            if(v.length<2)return {tipo:"detectando"};
            s.muestras=v.slice(-5);s.reataque=null;s.pico=rms;
        }else{
            s.pico=Math.max(s.pico,rms);
            s.muestras.push(pitch);if(s.muestras.length>5)s.muestras.shift();
        }
        const mediana=medianaAfinador(s.muestras.slice(-3));
        const delta=mediana-s.filtrada;
        s.filtrada+=delta*(Math.abs(delta)>16?0.68:0.48);
        const d=Math.abs(s.filtrada-100*s.nota), dm=Math.abs(mediana-100*s.nota);
        const recientes=s.muestras.slice(-4);
        const dentro=recientes.length>=4&&recientes.every(v=>Math.abs(v-100*s.nota)<=5);
        // El verde exige lecturas consecutivas cercanas y estables.
        // Una lectura aislada no modifica el estado de confirmación.
        if(!s.afinada){
            s.centro=d<=4&&dentro?s.centro+1:0;
            if(s.centro>=3){s.afinada=true;s.fuera=0;}
        } else {
            s.fuera=dm>7||d>7?s.fuera+1:0;
            if(s.fuera>=2||d>9){s.afinada=false;s.centro=0;s.fuera=0;}
        }
        s.ultimaConfirmada=s.afinada;
        return salidaEstableAfinador(s);
    }

    s.reataque=null;
    // La nota candidata debe mantenerse (pitch y duración), nunca se sustituye
    // la lectura de la cuerda por un solo cuadro de ruido o de armónicos.
    const nota=Math.round(pitch/100);
    if(!s.candidato||Math.abs(medianaAfinador(s.candidato.valores)-pitch)>18){
        s.candidato={nota,valores:[pitch],desde:ahora,pico:rms,ataque};
    } else {
        s.candidato.valores.push(pitch);
        if(s.candidato.valores.length>7)s.candidato.valores.shift();
        s.candidato.pico=Math.max(s.candidato.pico,rms);
        s.candidato.ataque=s.candidato.ataque||ataque;
    }
    const c=s.candidato;
    if(s.nota===null){
        if(c.valores.length>=3&&ahora-c.desde>=95)return confirmarNotaAfinador(s,c,ahora,rms);
        return {tipo:"detectando"};
    }
    const armonico=esArmonicoAfinador(pitch,s.filtrada);
    const colaDebil=!c.ataque&&rms<s.pico*(armonico?0.55:0.30);
    // Al apagarse una cuerda, el fundamental suele perderse antes que los
    // armónicos. Retener la lectura; otra pulsación o una pausa libera el lock.
    if(colaDebil){
        if(ahora-s.ultimoValido>=120){s.reteniendoCola=true;return retenerLecturaAfinador(s);}
        return {tipo:"mantener"};
    }
    const minimo=armonico&&!c.ataque?6:4;
    if(c.valores.length>=minimo&&ahora-c.desde>=(minimo-1)*45){
        return confirmarNotaAfinador(s,c,ahora,rms);
    }
    if(ahora-s.ultimoValido>=120)return retenerLecturaAfinador(s);
    return {tipo:"mantener"};
}

function mostrarSeguimientoAfinador(resultado) {
    if(resultado.tipo==="mantener")return;
    if(resultado.tipo==="esperando"){mostrarEsperandoNota();return;}
    if(resultado.tipo==="detectando"){
        visualAfinador.actualizarEstado=false;
        estadoVisualAfinador("detecting","Detectando nota…","Deja que la cuerda suene un momento.");return;
    }
    if(resultado.tipo==="retenida"){
        visualAfinador.actualizarEstado=false;
        estadoVisualAfinador("holding",resultado.confirmada?"Última lectura: afinado":"Última lectura estable","Toca de nuevo o cambia de cuerda.");return;
    }
    mostrarFrecuencia(resultado.frecuencia,resultado.nota,resultado.afinada);
}

function mostrarFrecuencia(frecuencia, midi, afinada = false) {
    if(!Number.isFinite(frecuencia)||frecuencia<=0)return;
    const nota=Number.isFinite(midi)?midi:Math.round(69+12*Math.log2(frecuencia/440));
    const indiceNota=(nota%12+12)%12, octava=Math.floor(nota/12)-1;
    const objetivo=440*Math.pow(2,(nota-69)/12);
    const cents=1200*Math.log2(frecuencia/objetivo);
    const v=visualAfinador;
    v.midi=nota;
    v.objetivo=Math.max(-57,Math.min(57,cents));
    v.afinada=afinada;
    v.actualizarEstado=true;
    if(elementoNotaAmericana){
        textoAfinador(elementoNota,NOMBRES_NOTAS_ES[indiceNota]);
        textoAfinador(elementoNotaAmericana,NOMBRES_NOTAS[indiceNota]+octava);
        elementoNotaAmericana.hidden=false;
    }else textoAfinador(elementoNota,NOMBRES_NOTAS[indiceNota]+octava);
    // Frecuencia, cents y aguja comparten la lectura visual interpolada.
    // No reiniciar el movimiento al confirmar una nueva pulsación.
}
function actualizarEstadoAfinacion(cents, afinada = false) {
    const desviacion=Math.abs(cents);
    if(afinada&&desviacion<=5){
        estadoVisualAfinador("tuned","✓ Afinado","Afinación estable. Puedes pasar a la siguiente cuerda.");return;
    }
    if(desviacion<=2){
        estadoVisualAfinador("detecting","Casi afinado","Sostén la nota para confirmar la afinación.");return;
    }
    if(desviacion<=5){
        if(cents<0)estadoVisualAfinador("flat","Casi afinado · grave","Sube un poco la afinación o sostén la nota para confirmar.");
        else estadoVisualAfinador("sharp","Casi afinado · agudo","Baja un poco la afinación o sostén la nota para confirmar.");
        return;
    }
    if(cents<0)estadoVisualAfinador("flat",desviacion<=15?"Un poco grave":"Demasiado grave","Sube la afinación: aprieta la cuerda poco a poco.");
    else estadoVisualAfinador("sharp",desviacion<=15?"Un poco agudo":"Demasiado agudo","Baja la afinación: afloja la cuerda poco a poco.");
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
actualizarBotonAfinador();
reiniciarPantallaAfinador();
console.log("Afinador cromático AppCorus V3.9.5.2 listo");
