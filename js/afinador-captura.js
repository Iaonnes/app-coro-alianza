// AppCorus V3.9.5.3: captura PCM local en el hilo de audio.
class CapturaAfinadorAppCorus extends AudioWorkletProcessor {
    constructor(options){
        super();
        const n=options.processorOptions?.ventana||8192;
        this.ring=new Float32Array(Math.max(1024,Math.min(16384,n)));
        this.pos=0;this.total=0;this.nuevo=0;
    }
    process(inputs,outputs){
        const canales=inputs[0]||[];
        // Elegir el canal con mayor energía evita cancelaciones estéreo.
        let datos=null,energia=-1;
        for(const c of canales){let e=0;for(const x of c)e+=x*x;if(e>energia){energia=e;datos=c;}}
        if(datos){
            for(const x of datos){this.ring[this.pos]=x;this.pos=(this.pos+1)%this.ring.length;}
            this.total+=datos.length;this.nuevo+=datos.length;
            if(this.total>=this.ring.length&&this.nuevo>=Math.round(sampleRate*0.045)){
                this.nuevo=0;const copia=new Float32Array(this.ring.length);
                copia.set(this.ring.subarray(this.pos));copia.set(this.ring.subarray(0,this.pos),this.ring.length-this.pos);
                this.port.postMessage(copia,[copia.buffer]);
            }
        }
        // El micrófono nunca se reproduce por los altavoces.
        for(const salida of outputs)for(const c of salida)c.fill(0);
        return true;
    }
}
registerProcessor("appcorus-captura-afinador",CapturaAfinadorAppCorus);
