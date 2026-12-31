// Pruebas sin datos de usuario, permisos del micrófono ni dependencias externas.
// Desde la raíz del proyecto, ejecutar node tests/afinador-lector.test.cjs
const fs = require("node:fs");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const leer = ruta => fs.readFileSync(ruta, "utf8");
class Elemento {
  constructor(tagName="div") {
    Object.assign(this, {tagName, children:[], dataset:{}, atributos:{}, eventos:{}, textContent:"", hidden:false, isConnected:true});
  }
  append(...hijos){this.children.push(...hijos);}
  replaceChildren(...hijos){this.children=hijos;}
  querySelectorAll(selector){return selector==="button"?this.children.filter(h=>h.tagName==="button"):this.children;}
  addEventListener(tipo,fn){(this.eventos[tipo]??=[]).push(fn);}
  emitir(tipo,target=this){for(const fn of this.eventos[tipo]||[])fn({target});}
  closest(){return this;}
  setAttribute(k,v){this.atributos[k]=String(v);}
  hasAttribute(k){return k in this.atributos;}
  getAttribute(k){return this.atributos[k];}
  removeAttribute(k){delete this.atributos[k];}
}

function probarAfinador(){
  const document=new Elemento(), window=new Elemento(), html=leer("index.html"), ids={};
  for(const [_,tag,id] of html.matchAll(/<([\w-]+)[^>]*?\sid="((?:btnAfinador|afinador)[^"]*)"/g)){
    assert.ok(!ids[id],id);
    ids[id]=new Elemento(tag);
  }
  document.getElementById=id=>ids[id];
  document.createElement=tag=>new Elemento(tag);
  const modos=ids.afinadorModos, lista=ids.afinadorNotas, panel=ids.afinadorPanel;
  for(const [,modo] of html.matchAll(/data-instrument="([^"]*)"/g)){
    const boton=new Elemento("button");
    boton.dataset.instrument=modo;
    modos.append(boton);
  }
  const ctx=vm.createContext({window,document,performance});
  vm.runInContext(leer("js/afinador.js"),ctx);
  const pulsar=modo=>modos.emitir("click",modos.children.find(el=>el.dataset.instrument===modo));
  assert.equal(modos.children.length,4);
  assert.equal(ids.afinadorCuerda.value,"");
  assert.equal(ids.afinadorSelector.hidden,true);
  assert.equal(ids.afinadorCuerdas.hidden,true);
  assert.equal(panel.dataset.reading,"none");
  const angulo=()=>parseFloat(ids.afinadorAguja.getAttribute("transform").slice(7));
  let reloj=0;
  for(const [cents,color,accion] of [[-60,"flat","Sube el tono"],[0,"tuned","Afinado"],[60,"sharp","Baja el tono"]]){
    ctx.mostrarFrecuencia(440*2**(cents/1200),69,!cents);
    const antes=angulo();
    ctx.animarAgujaAfinador(reloj+=16);
    if(cents){assert.notEqual(angulo(),antes);assert.ok(Math.abs(angulo())<66);}
    for(let i=1;i<=70;i++)ctx.animarAgujaAfinador(reloj+=16);
    assert.equal(angulo(),Math.sign(cents)*66);
    assert.equal(panel.dataset.tone,color);
    assert.equal(ids.afinadorEstado.textContent,accion);
    assert.equal(ids.afinadorNota.textContent,"La");
    assert.equal(ids.afinadorNotaAmericana.textContent,"A4");
    assert.equal(ids.afinadorCents.textContent,(cents>0?"+":"")+cents+" cents");
  }
  const perfiles={guitarra:[40,45,50,55,59,64],mandolina:[55,62,69,76],bajo:[28,33,38,43]};
  for(const [modo,notas] of Object.entries(perfiles)){
    pulsar(modo);
    assert.equal(modos.children.filter(n=>n.getAttribute("aria-pressed")==="true").length,1);
    assert.equal(ids.afinadorCuerdas.hidden,false);
    assert.deepEqual(lista.children.map(n=>Number(n.dataset.midi)),notas);
    for(const midi of notas){
      const hz=440*2**((midi-69)/12);
      for(const sr of [44100,48000]){
        const onda=Float32Array.from({length:8192},(_,i)=>.13*Math.sin(2*Math.PI*i*hz/sr));
        const r=ctx.detectarLecturaAfinador(onda,sr,modo);
        assert.equal(r?.notaObjetivo,midi,modo+" "+hz);
        assert.ok(Math.abs(1200*Math.log2(r.frecuencia/hz))<2);
      }
      ctx.mostrarFrecuencia(hz,midi,true);
      assert.equal(panel.dataset.reading,"live");
      assert.equal(lista.children.find(el=>el.hasAttribute("aria-current")).dataset.midi,String(midi));
      ctx.mostrarSeguimientoAfinador({tipo:"retenida"});
      assert.equal(panel.dataset.reading,"last");
      assert.equal(ids.afinadorUltima.hidden,false);
    }
    if(modo==="guitarra"){
      lista.emitir("click",lista.children[0]);
      assert.equal(ids.afinadorCuerda.value,"40");
      assert.equal(lista.children[0].getAttribute("aria-pressed"),"true");
      ctx.mostrarFrecuencia(81,40);
      assert.equal(ids.afinadorEstado.textContent,"Tensa un poco");
      ctx.mostrarFrecuencia(83,40);
      assert.equal(ids.afinadorEstado.textContent,"Afloja un poco");
      lista.emitir("click",lista.children[0]);
      assert.equal(ids.afinadorCuerda.value,"guitarra");
    }
    if(modo==="mandolina"){
      for(const [i,midi] of notas.entries()){
        assert.ok(html.includes('value="mandolina-'+midi+'"'));
        lista.emitir("click",lista.children[i]);
        assert.equal(ids.afinadorCuerda.value,"mandolina-"+midi);
        assert.equal(lista.children[i].getAttribute("aria-pressed"),"true");
        assert.equal(lista.dataset.perfil,"mandolina");
        assert.match(ids.afinadorModoDetalle.textContent,new RegExp("Par "+(4-i)));
        for(const sr of [44100,48000]){
          const hz=440*2**((midi-69)/12), onda=Float32Array.from({length:8192},(_,k)=>.1*Math.sin(2*Math.PI*hz*k/sr));
          assert.equal(ctx.detectarLecturaAfinador(onda,sr,midi)?.notaObjetivo,midi);
          assert.equal(ctx.detectarLecturaAfinador(onda,sr,notas[(i+1)%4]),null);
        }
        lista.emitir("click",lista.children[i]);
        assert.equal(ids.afinadorCuerda.value,"mandolina");
      }
    }
    if(modo==="bajo")continue;
    // Reproducir el vaivén del indicador a ambos lados de Sol3, común a los dos instrumentos.
    for(const signo of [-1,1]){
      const seguimiento=ctx.crearSeguimientoAfinador();
      let ms=0;
      const leerNota=(desvio,midi=55)=>{
        const toma=desvio===null?null:{frecuencia:440*2**((midi-69+desvio/100)/12),notaObjetivo:midi,rms:.04,confianza:.99};
        const r=ctx.seguirLecturaAfinador(seguimiento,toma,ms);
        ms+=50;
        ctx.mostrarSeguimientoAfinador(r);
        return r;
      };
      const vaiven=[2,3,4,8,7,8,3,2,3,8,7,8];
      const valores=[];
      for(let i=0;i<35;i++){
        const r=leerNota(signo*vaiven[i%vaiven.length]);
        if(i>0)assert.equal(r.afinada,false,"No dar verde intermitente");
        if(i>=10)valores.push(r.cents);
      }
      assert.ok(Math.max(...valores)-Math.min(...valores)<3,"Amortiguar la oscilación");
      for(let i=0;i<14;i++)leerNota(0);
      assert.equal(panel.dataset.tone,"tuned");
      for(let i=0;i<35;i++)assert.equal(leerNota(signo*vaiven[i%vaiven.length]).afinada,true,"Mantener el verde confirmado ante fluctuaciones breves");
      leerNota(signo*17);const ajuste=leerNota(signo*17);
      assert.equal(ajuste.afinada,false);
      assert.equal(ids.afinadorEstado.textContent,signo>0?"Afloja un poco":"Tensa un poco");
      for(const cents of [7,3,0,-3,-7,-14,-17])assert.equal(leerNota(signo*cents).afinada,false,"Cruzar el centro no confirma la afinación");
      for(let i=0;i<15;i++)leerNota(0);
      assert.equal(panel.dataset.tone,"tuned");
      for(let i=0;i<5;i++)leerNota(null);
      assert.equal(panel.dataset.reading,"last");
      leerNota(-12);leerNota(-12);
      assert.equal(panel.dataset.tone,"flat","No arrastrar el verde de una lectura anterior");
      for(let i=0;i<40;i++)leerNota(null);
      assert.equal(panel.dataset.reading,"none");
      for(let i=0;i<5;i++)assert.ok(!leerNota(0).afinada);
      assert.equal(leerNota(0).afinada,true);
      leerNota(12,notas[1]);leerNota(12,notas[1]);
      assert.equal(panel.dataset.tone,"sharp");
      assert.equal(seguimiento.nota,notas[1]);
    }
  }
  pulsar("");
  assert.equal(panel.dataset.reading,"none");
  assert.equal(ids.afinadorCuerdas.hidden,true);
  console.log("Afinador verificado. Cuatro modos, 14 cuerdas o pares a 44.1 y 48 kHz, aguja, colores, retención y selección manual.");
}

function probarLector(){
  const codigo=leer("js/experience-3860.js");
  const scroll=codigo.slice(codigo.indexOf("function crearDesplazamiento("),codigo.indexOf("function actualizarLectura3945("));
  const datos=new Map(), cuadros=new Map();
  let id=0, tiempo=0;
  function simular(ms){
    for(let t=0;t<ms;t+=20){
      tiempo+=20;
      assert.ok(cuadros.size<=1,"Animaciones duplicadas");
      for(const [k,fn] of [...cuadros]){cuadros.delete(k);fn(tiempo);}
    }
  }
  function preparar(){
    const [document,window,hoja,barra,visor,button,input,output]=Array.from({length:8},()=>new Elemento());
    let mutacion, resize, y=0;
    barra.hidden=true;
    barra.offsetHeight=54;
    barra.querySelector=k=>({button,input,output})[k];
    visor.querySelector=k=>({"[data-avance]":barra,"#appCorusEsquemaVisorContenido":hoja})[k];
    hoja.querySelector=()=>hoja.conLetra;
    hoja.scrollHeight=1000;
    Object.defineProperties(hoja,{
      clientHeight:{get:()=>500-(barra.hidden?0:54)},
      scrollTop:{get:()=>y,set:n=>y=Math.round(n)}
    });
    const contexto={document,window,tamanoLetra3945:20,
      localStorage:{getItem:k=>datos.get(k),setItem:(k,v)=>datos.set(k,v)},
      requestAnimationFrame:fn=>{cuadros.set(++id,fn);return id;},
      cancelAnimationFrame:k=>cuadros.delete(k),
      ResizeObserver:class{constructor(fn){resize=fn;} observe(){} disconnect(){}},
      MutationObserver:class{constructor(fn){mutacion=fn;} observe(){}}
    };
    const lector=vm.runInNewContext(scroll+"; crearDesplazamiento",contexto)(visor);
    lector.observarHoja();
    return {document,window,lector,hoja,barra,button,input,output,mutacion,resize};
  }
  const {document,window,lector,hoja,barra,button,input,output,mutacion,resize}=preparar();
  const pulsar=()=>button.emitir("click");
  assert.equal(barra.hidden,true,"Pantalla de carga");
  hoja.conLetra=true;
  hoja.scrollHeight=500;
  mutacion();
  assert.equal(barra.hidden,true,"Letra corta");
  hoja.scrollHeight=1000;
  resize();
  assert.equal(barra.hidden,false);
  simular(1000);
  assert.equal(hoja.scrollTop,0);
  pulsar();
  simular(1020);
  assert.equal(hoja.scrollTop,14);
  input.value="3"; input.emitir("input");
  simular(1000);
  assert.equal(hoja.scrollTop,55);
  assert.equal(output.textContent,"3.0×");
  pulsar(); simular(1000);
  assert.equal(hoja.scrollTop,55);
  pulsar();
  hoja.emitir("touchstart"); hoja.scrollTop=400; hoja.emitir("scroll");
  simular(500);
  assert.equal(cuadros.size,0);
  assert.match(button.textContent,/Continuar/);
  assert.equal(hoja.scrollTop,400);
  pulsar(); simular(5000);
  assert.equal(hoja.scrollTop,554);
  assert.match(button.textContent,/Repetir/);
  assert.equal(cuadros.size,0);
  pulsar(); assert.equal(hoja.scrollTop,0);
  input.value="0.2";input.emitir("input");
  simular(1020);
  assert.equal(hoja.scrollTop,3);
  document.hidden=true;document.emitir("visibilitychange");
  assert.equal(cuadros.size,0);
  document.hidden=false;pulsar();window.emitir("pagehide");
  assert.equal(cuadros.size,0);
  pulsar();lector.reiniciar();
  assert.equal(cuadros.size,0);
  assert.equal(barra.hidden,true);
  hoja.scrollTop=0; mutacion();
  assert.match(button.textContent,/Deslizar/);
  pulsar(); hoja.scrollHeight=490; resize(); resize();
  assert.equal(barra.hidden,true);
  assert.equal(cuadros.size,0);
  assert.equal(preparar().output.textContent,"0.2×");
  console.log("Visor verificado. Carga diferida, letra corta y larga, velocidades, pausa manual, fin, reinicio, cierre y preferencia local.");
}
probarAfinador();
probarLector();
