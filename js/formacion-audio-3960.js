// AppCorus 3.9.6.0 — modelos originales de solfeo, ritmo y entrenamiento.
// Exactitud de altura: temperamento igual, La4=440 Hz. Audio local Web Audio.
(function(root){
  "use strict";
  const NAT=["Do","Re","Mi","Fa","Sol","La","Si"], NATPC=[0,2,4,5,7,9,11];
  const CHROM=["Do","Do♯","Re","Mi♭","Mi","Fa","Fa♯","Sol","La♭","La","Si♭","Si"];
  const KEYS=[["Do",0,0],["Re♭",1,1],["Re",2,1],["Mi♭",3,2],["Mi",4,2],["Fa",5,3],["Fa♯",6,3],["Sol",7,4],["La♭",8,5],["La",9,5],["Si♭",10,6],["Si",11,6]];
  const INTERVALS=[
    ["1J","Unísono justo",0,0],["2m","Segunda menor",1,1],["2M","Segunda mayor",2,1],["3m","Tercera menor",3,2],["3M","Tercera mayor",4,2],["4J","Cuarta justa",5,3],["4A","Cuarta aumentada",6,3],["5d","Quinta disminuida",6,4],["5J","Quinta justa",7,4],["6m","Sexta menor",8,5],["6M","Sexta mayor",9,5],["7m","Séptima menor",10,6],["7M","Séptima mayor",11,6],["8J","Octava justa",12,7]
  ];
  const MAJ=[0,2,4,5,7,9,11,12], MIN=[0,2,3,5,7,8,10,12], HMIN=[0,2,3,5,7,8,11,12];
  const mod=(n,m)=>((n%m)+m)%m;
  const hz=m=>440*Math.pow(2,(m-69)/12);
  const note=m=>CHROM[mod(m,12)]+(Math.floor(m/12)-1);
  const keyFor=k=>KEYS[mod(Number(k)||0,12)];
  function spelled(m,letter){
    const i=mod(letter,7),natural=NATPC[i],pitch=mod(m,12);
    let diff=mod(pitch-natural+6,12)-6;
    return NAT[i]+(diff>0?"♯".repeat(diff):"♭".repeat(-diff))+(Math.floor((m-diff)/12)-1);
  }
  const seq=(offsets,base,opts={})=>offsets.map((n,i)=>({notes:[base+n],label:opts.labels?.[i]||note(base+n),beats:opts.beats?.[i]||1,vowel:opts.vowels?.[i],mark:opts.marks?.[i]}));
  const silence=(beats=1)=>({notes:[],beats,label:"Silencio"});
  const chord=(base,offsets,label,beats=2)=>({notes:offsets.map(n=>base+n),beats,label});
  function scale(base,key,offsets){
    const labels=offsets.map((v,i)=>spelled(base+v,key[2]+i));
    // 8 grados: ascenso y descenso sin repetir la nota superior.
    return seq(offsets.concat(offsets.slice(0,-1).reverse()),base,{labels:labels.concat(labels.slice(0,-1).reverse()),beats:offsets.concat(offsets.slice(0,-1)).map((_,i)=>i===14?2:1)});
  }
  function oneInterval(base,key,iv,dir){
    const a=spelled(base,key[2]),b=spelled(base+iv[2],key[2]+iv[3]),desc=dir==="down";
    const intro=iv[1]+" · "+iv[2]+" semitonos";
    if(dir==="harmonic")return [chord(base,[0,...(iv[2]?[iv[2]]:[])],intro+" · "+a+" + "+b,2),silence(1)];
    const pair=desc?[base+iv[2],base]:[base,base+iv[2]],labels=desc?[b,a]:[a,b];
    return [{notes:[pair[0]],label:intro+" · "+labels[0],beats:1,mark:iv[0]},{notes:[pair[1]],label:labels[1],beats:1.5,mark:iv[0]},silence(0.75)];
  }
  const CATALOG={
    notes:[["natural","Siete notas naturales y octava"],["chromatic","Las 12 alturas · ascenso y descenso"],["octaves","Una nota en tres octavas"]],
    tones:[["semitones","Semitonos: ascender y descender"],["wholetones","Tonos completos"],["naturalSteps","Mi–Fa y Si–Do"]],
    scale:[["major","Escala mayor completa"],["minor","Escala menor natural completa"],["harmonicMinor","Escala menor armónica"],["degrees","Grados: tónica, tercera, quinta y regreso"]],
    intervals:[["allIntervals","Todos los intervalos (unísono a octava)"],...INTERVALS.map(iv=>[iv[0],iv[1]+" · "+iv[2]+" semitonos"])],
    chords:[["majorTriad","Tríada mayor · arpegio y acorde"],["minorTriad","Tríada menor · arpegio y acorde"],["compareTriads","Comparar mayor y menor"],["cadence","Tónica, subdominante y dominante"]],
    rhythm:[["values","Redonda, blancas, negras y corcheas"],["shortValues","Semicorcheas, fusas y semifusas"],["rhythm","4/4 · negras y corcheas"],["pulseRest","4/4 · silencio"],["meter2","2/4 · dos pulsos"],["meter3","3/4 · tres pulsos"],["rhythm68","6/8 · dos grupos de tres"],["pulse","Pulso regular"]],
    voice:[["vocal","Cinco notas · ida y vuelta"],["fullVoice","Escala completa · ida y vuelta"],["arp","Arpegio · ida y vuelta"],["vowels","Ma–me–mi–mo–mu cantado"],["diction","Vocales y consonante M con tono"],["warmup","Descenso suave y retorno"],["ear","Memoria melódica · frase completa"],["earStep","Sube, baja y repite"],["entry","Tonalidad y nota de entrada"]]
  };
  const TEXT={
    natural:"Escucha los siete nombres y la octava en orden. Repite de ida y vuelta; una nota por sonido.",
    chromatic:"Avanza y regresa por los 12 semitonos. Toca cada traste consecutivo en una cuerda.",
    octaves:"Imita la altura en una octava que te resulte cómoda. Las tres notas tienen el mismo nombre, pero distinta altura.",
    semitones:"Escucha cada paso de un traste y vuelve por los mismos pasos.",wholetones:"Dos trastes forman un tono. Compara con el ejemplo de semitonos.",naturalSteps:"Identifica los dos pares de notas naturales que están a un semitono.",
    major:"Escucha, canta los nombres de las notas y toca la escala de ida y vuelta; 8 grados contando la octava.",minor:"Observa el cambio de tercera, sexta y séptima respecto a la mayor. Canta o toca toda la escala.",harmonicMinor:"La séptima sube un semitono respecto a la menor natural. Escucha el salto entre sexto y séptimo grados.",degrees:"Escucha la tónica, los saltos y el regreso; reconoce los grados 1, 3 y 5.",
    allIntervals:"Escucha cada par por separado. Repite el primer sonido, luego el segundo y compara la distancia. No fuerces los saltos amplios.",
    majorTriad:"Escucha las notas por separado y después simultáneamente.",minorTriad:"Escucha la tercera menor antes del acorde completo.",compareTriads:"Compara la tercera de ambos acordes; las otras dos notas no cambian.",cadence:"Escucha I–IV–V–I; reconoce la sensación de regreso a la tónica.",
    values:"Cuenta cuatro pulsos por compás. Sostén un sonido durante cuatro, dos, uno y medio pulso, respectivamente.",shortValues:"Escucha la subdivisión de un pulso en cuatro, ocho y dieciséis partes iguales; puedes bajar el tempo.",rhythm:"Marca el pulso con el pie: palma en 1, 2, 3, y de 3, y 4. Repite dos compases.",pulseRest:"Mantén el conteo durante los silencios. No pierdas el pulso.",meter2:"Cuenta 1–2 con acento en 1.",meter3:"Cuenta 1–2–3 con acento en 1.",rhythm68:"Siente dos pulsos grandes: 1-2-3, 4-5-6. Acércate al siguiente grupo sin interrupción.",pulse:"Marca cada pulso de forma regular; continúa al terminar el modelo.",
    vocal:"Escucha primero; repite con una vocal cómoda, sin forzar. Una nota por pulso. Desciende después de la quinta.",fullVoice:"Canta una escala mayor completa de ida y vuelta. Si la octava queda incómoda, elige un registro menor o detente.",arp:"Canta los grados 1–3–5–8–5–3–1, sin deslizarte. Si el salto de octava es incómodo, usa cinco notas.",vowels:"Imita la guía afinada de MA–ME–MI–MO–MU y regresa MU–MO–MI–ME–MA en las mismas notas.",diction:"Imita la M suave y las vocales en cada altura. Después ensaya pa, ta o palabras reales del canto con el coordinador; la voz guía es sintética.",warmup:"Empieza descendiendo en un registro cómodo, luego vuelve suavemente. No busques intensidad.",ear:"Escucha una frase entera, recuérdala y repítela sin el modelo. Después compara con el audio.",earStep:"Identifica cuándo las notas suben, bajan o se repiten y después imita la secuencia.",entry:"Escucha el acorde de referencia, espera y entra en el tercer grado; la primera nota de una melodía no tiene que ser la tónica."
  };
  function pattern(id,options={}){
    const key=keyFor(options.key??0),oct=Math.max(2,Math.min(5,Number(options.octave??4))), base=12*(oct+1)+key[1], dir=options.direction||"up";
    const diatonic=n=>spelled(base+n,key[2]+MAJ.indexOf(n));
    const names=arr=>arr.map(diatonic);
    const five=[0,2,4,5,7,5,4,2,0],vowels=["ma","me","mi","mo","mu","mo","mi","me","ma"];
    if(id==="natural")return scale(12*(oct+1),KEYS[0],MAJ);
    if(id==="chromatic"){let s=Array.from({length:13},(_,i)=>i);return seq(s.concat(s.slice(0,-1).reverse()),12*(oct+1))}
    if(id==="octaves")return seq([0,12,24,12,0],Math.min(base,72),{beats:[2,2,2,2,2]});
    if(id==="semitones")return seq([0,1,2,3,4,3,2,1,0],base);
    if(id==="wholetones")return seq([0,2,4,6,8,6,4,2,0],base);
    if(id==="naturalSteps")return seq([4,5,4,11,12,11],12*(oct+1),{beats:[1,1,2,1,1,2]});
    if(id==="major"||id==="fullVoice")return scale(base,key,MAJ);
    if(id==="minor")return scale(base,key,MIN);
    if(id==="harmonicMinor")return scale(base,key,HMIN);
    if(id==="degrees")return seq([0,2,4,5,7,4,2,0],base,{labels:[0,1,2,3,4,2,1,0].map(i=>spelled(base+MAJ[i],key[2]+i)+" · "+(i+1))});
    if(id==="allIntervals")return INTERVALS.flatMap(iv=>oneInterval(base,key,iv,dir));
    const iv=INTERVALS.find(x=>x[0]===id);if(iv)return oneInterval(base,key,iv,dir);
    if(["majorTriad","minorTriad","compareTriads"].includes(id)){
      const triad=(minor)=>{const off=[0,minor?3:4,7],labels=off.map((x,i)=>spelled(base+x,key[2]+i*2));return [...seq(off.concat([off[1],0]),base,{labels:labels.concat([labels[1],labels[0]])}),chord(base,off,labels.join(" + "),2),silence(1)]};
      return id==="compareTriads"?triad(false).concat(triad(true)):triad(id==="minorTriad");
    }
    if(id==="cadence")return [chord(base,[0,4,7],"I · tónica"),chord(base,[5,9,12],"IV · subdominante"),chord(base,[7,11,14],"V · dominante"),chord(base,[0,4,7],"I · regreso",3)];
    if(id==="vocal")return seq(five,base,{labels:names(five),vowels:five.map(()=>"ma"),beats:[1,1,1,1,1,1,1,1,2]});
    if(id==="vowels"||id==="diction")return seq(five,base,{vowels,labels:five.map((n,i)=>vowels[i].toUpperCase()+" · "+diatonic(n)),beats:[1,1,1,1,1,1,1,1,2]});
    if(id==="arp")return seq([0,4,7,12,7,4,0],base,{labels:names([0,4,7,12,7,4,0]),vowels:Array(7).fill("a"),beats:[1,1,1,1,1,1,2]});
    if(id==="warmup")return seq([7,5,4,2,0,2,4,5,7,5,4,2,0],base,{labels:names([7,5,4,2,0,2,4,5,7,5,4,2,0]),vowels:Array(13).fill("mu")});
    if(id==="ear")return seq([0,2,4,7,5,4,2,0],base,{labels:names([0,2,4,7,5,4,2,0]),beats:[1,.5,.5,2,1,1,1,2]});
    if(id==="earStep")return seq([0,2,4,4,2,0,7,5,4,0],base,{labels:names([0,2,4,4,2,0,7,5,4,0])});
    if(id==="entry")return [chord(base,[0,4,7],"Acorde de referencia",2),silence(1),...seq([4,7,5,4,2,0],base,{labels:names([4,7,5,4,2,0]),vowels:Array(6).fill("a"),beats:[1,1,1,1,1,2]})];
    const clap=(label,beats=1,accent=false)=>({notes:[],label,beats,hit:true,accent});
    const meter=(count,bars=2)=>Array.from({length:count*bars},(_,i)=>clap(String(i%count+1),1,i%count===0));
    if(id==="rhythm")return Array.from({length:2},()=>[clap("1",1,true),clap("2"),clap("3",.5),clap("y",.5),clap("4")]).flat();
    if(id==="pulseRest")return [clap("1",1,true),clap("2"),silence(1),clap("4"),clap("1",1,true),silence(1),clap("3"),clap("4")];
    if(id==="meter2")return meter(2,4);if(id==="meter3")return meter(3,3);if(id==="pulse")return meter(4);
    if(id==="rhythm68")return Array.from({length:12},(_,i)=>clap(String(i%6+1),1/3,i%3===0));
    if(id==="values"||id==="shortValues"){
      const subdiv=(count,beats,label)=>Array.from({length:count},(_,i)=>({notes:[base],beats,label:label+" "+(i+1)+"/"+count}));
      return id==="values"?[...subdiv(1,4,"Redonda"),...subdiv(2,2,"Blanca"),...subdiv(4,1,"Negra"),...subdiv(8,.5,"Corchea")]:[...subdiv(4,.25,"Semicorchea"),...subdiv(8,.125,"Fusa"),...subdiv(16,.0625,"Semifusa")];
    }
    return [];
  }
  let ctx=null,active=[],timers=[],generation=0,finish=null;
  function stop(){
    generation++;timers.forEach(clearTimeout);timers=[];active.forEach(n=>{try{n.stop();n.disconnect()}catch(_){}});active=[];
    if(finish){const cb=finish;finish=null;cb(false)}
  }
  const formants={a:[800,1200,2500],e:[440,1950,2600],i:[300,2300,3000],o:[500,850,2400],u:[320,700,2300]};
  function soundBuffer(c,m,duration,timbre,syllable){
    const sr=c.sampleRate, len=Math.max(1,Math.ceil(duration*sr)),b=c.createBuffer(1,len,sr),data=b.getChannelData(0),f=hz(m);
    const vowel=(syllable||"a").slice(-1),form=formants[vowel]||formants.a,nasal=syllable?.startsWith("m"),voice=timbre==="voice";
    const harmonics=Math.min(24,Math.floor((sr/2-100)/f)),weights=[];
    for(let h=1;h<=harmonics;h++){
      let w=voice?(h===1?.36:0)+form.reduce((s,x,i)=>s+[1,.62,.22][i]*Math.exp(-.5*((h*f-x)/[130,180,260][i])**2),0)/Math.pow(h,.65):Math.exp(-h/3)/Math.pow(h,.6);
      weights.push(w);
    }
    const norm=weights.reduce((s,w)=>s+w,0)||1,release=Math.min(.07,duration*.22),attack=Math.min(voice?.045:.008,duration*.27);
    for(let i=0;i<len;i++){
      const t=i/sr,phase=2*Math.PI*f*t,env=Math.max(0,Math.min(1,t/attack,(duration-t)/release));let v=0;
      const mBlend=voice&&nasal?Math.max(0,1-t/.10):0;
      for(let h=1;h<=harmonics;h++){const w=weights[h-1]/norm;v+=Math.sin(h*phase)*w*(1-mBlend)}
      if(mBlend)v+=mBlend*(.78*Math.sin(phase)+.13*Math.sin(2*phase)+.09*Math.sin(3*phase));
      data[i]=v*env*(voice?.82:Math.exp(-t*.85))*.65;
    }
    return b;
  }
  function clickBuffer(c,accent){
    const sr=c.sampleRate,len=Math.floor(sr*.075),b=c.createBuffer(1,len,sr),d=b.getChannelData(0),f=accent?1550:1000;
    for(let i=0;i<len;i++){let t=i/sr;d[i]=Math.sin(2*Math.PI*f*t)*Math.exp(-t*66)*Math.min(1,t/.002)*.33}return b;
  }
  function play(events,opts={},callbacks={}){
    stop();const gen=generation;
    if(!events.length){callbacks.error?.("No hay ejemplo disponible.");return}
    let c;
    try{const A=root.AudioContext||root.webkitAudioContext;if(!A)throw Error();ctx=(!ctx||ctx.state==="closed")?new A():ctx;c=ctx;}
    catch(_){callbacks.error?.("Este navegador no permite reproducir audio musical.");return}
    finish=ok=>callbacks.done?.(ok);
    // resume se invoca directamente desde la interacción del usuario.
    Promise.resolve(c.resume()).then(()=>{
      if(gen!==generation)return;
      const beat=60/Math.max(40,Math.min(130,Number(opts.bpm)||72));
      const audioEvents=[],cached=new Map(),timbre=opts.timbre||"piano";const count=opts.countIn?(opts.countBeats||4):0;let offset=count*beat;
      function source(buffer,t,vol){const node=c.createBufferSource(),gain=c.createGain();node.buffer=buffer;gain.gain.value=vol;node.connect(gain);gain.connect(c.destination);node.onended=()=>{try{node.disconnect();gain.disconnect()}catch(_){}};active.push(node);audioEvents.push([node,t]);}
      function tone(m,d,syllable){let cacheKey=[m,d.toFixed(5),timbre,syllable].join(":");if(!cached.has(cacheKey))cached.set(cacheKey,soundBuffer(c,m,d,timbre,syllable));return cached.get(cacheKey)}
      const clicks=[clickBuffer(c,false),clickBuffer(c,true)];
      if(opts.countIn)for(let i=0;i<count;i++)source(clicks[i===0?1:0],i*beat,.48);
      const positions=[];
      events.forEach((e,i)=>{
        const d=e.beats*beat;positions.push([e,i,offset]);
        if(e.hit)source(clicks[e.accent?1:0],offset,.92);
        // Harmonías simultáneas, duración definida por figura musical.
        e.notes.forEach(m=>source(tone(m,Math.max(.018,d*(e.beats<.25?.94:.93)),e.vowel),offset,.78/Math.sqrt(e.notes.length)));
        offset+=d;
      });
      if(opts.metronome)for(let t=0,i=0;t<offset-.015;t+=beat,i++)if(!opts.countIn||i>=count)source(clicks[i%4===0?1:0],t,.23);
      const begin=c.currentTime+.12;
      audioEvents.forEach(([n,t])=>n.start(begin+t));
      callbacks.start?.();
      if(opts.countIn)for(let i=0;i<count;i++)timers.push(setTimeout(()=>{if(gen===generation)callbacks.count?.(i+1)},(begin-c.currentTime+i*beat)*1000));
      if(callbacks.beat)for(let i=0,t=count*beat;t<offset-.015;i++,t+=beat){const pulse=i;timers.push(setTimeout(()=>{if(gen===generation)callbacks.beat(pulse)},Math.max(0,(begin-c.currentTime+t)*1000)))}
      positions.forEach(([e,i,t])=>timers.push(setTimeout(()=>{if(gen===generation)callbacks.step?.(e,i)},Math.max(0,(begin-c.currentTime+t)*1000))));
      timers.push(setTimeout(()=>{if(gen===generation){const cb=finish;finish=null;active=[];timers=[];cb?.(true)}},Math.max(0,(begin-c.currentTime+offset+.09)*1000)));
    }).catch(()=>{if(gen===generation){stop();callbacks.error?.("No se pudo reproducir. Toca de nuevo para activar el sonido.")}});
  }
  const escape=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
  function mount(host,group,initial,options={}){
    if(!host)return;stop();const choices=CATALOG[group]||CATALOG.voice;
    let selected=choices.some(x=>x[0]===initial)?initial:choices[0][0],playing=false;
    host.innerHTML='<section class="ac3960-player"><h4>Escucha y practica</h4>'+(options.fixed?'<input type="hidden" data-ac3960-pattern value="'+escape(selected)+'">':'<label>Ejercicio<select data-ac3960-pattern>'+choices.map(x=>'<option value="'+escape(x[0])+'" '+(selected===x[0]?"selected":"")+'>'+escape(x[1])+'</option>').join("")+'</select></label>')+'<div class="ac3960-controls"><label>Velocidad<select data-ac3960-tempo><option value="48">Lento · 48 BPM</option><option value="72" selected>Normal · 72 BPM</option><option value="96">Ágil · 96 BPM</option></select></label>'+(group!=="rhythm"?'<label>Registro<select data-ac3960-octave><option value="3" '+(group==="voice"?"selected":"")+'>Grave · octava 3</option><option value="4" '+(group!=="voice"?"selected":"")+'>Medio · octava 4</option>'+(group==="voice"?"":'<option value="5">Agudo · octava 5</option>')+'</select></label>':'')+(!["rhythm","notes"].includes(group)&&!options.lockKey?'<label>Nota de referencia<select data-ac3960-key>'+KEYS.map((k,i)=>'<option value="'+i+'" '+(i===(options.key??0)?"selected":"")+'>'+k[0]+'</option>').join("")+'</select></label>':'')+(group==="intervals"?'<label>Cómo suena<select data-ac3960-dir><option value="up">Ascendente</option><option value="down">Descendente</option><option value="harmonic">Simultáneo</option></select></label>':'')+(group==="voice"?'<label>Modelo sonoro<select data-ac3960-timbre><option value="voice">Voz guía sintética</option><option value="piano">Teclado afinado</option></select></label>':'')+'</div><p class="ac3960-instruction"></p><div class="ac3960-now" aria-live="polite">Listo para escuchar</div><div class="ac3960-sequence" aria-label="Secuencia del ejercicio"></div><div class="ac3960-buttons"><button type="button" data-ac3960-play>▶ Escuchar</button><button type="button" data-ac3960-practice>Practicar con conteo</button></div><p class="ac3960-help">'+(group==="voice"?"La voz guía marca la altura y la vocal, no sustituye una demostración de técnica vocal humana. Usa un registro cómodo.":"Escucha el modelo primero; repítelo con tu voz o instrumento. Olvida la velocidad hasta dominar cada nota.")+'</p></section>';
    const $=s=>host.querySelector(s),status=$(".ac3960-now"),row=$(".ac3960-sequence"),btn=$("[data-ac3960-play]"),practice=$("[data-ac3960-practice]");
    function settings(){return {key:+($("[data-ac3960-key]")?.value??options.key??0),octave:+($("[data-ac3960-octave]")?.value||4),direction:$("[data-ac3960-dir]")?.value||"up",bpm:+$("[data-ac3960-tempo]").value,timbre:$("[data-ac3960-timbre]")?.value||"piano"}}
    function draw(){
      selected=$("[data-ac3960-pattern]").value;const keyControl=$("[data-ac3960-key]");if(keyControl)keyControl.disabled=selected==="naturalSteps";
      $(".ac3960-instruction").textContent=TEXT[selected]||"Escucha la primera nota y luego la segunda. Imita la distancia. Cambia la dirección o escucha ambas juntas.";
      const es=pattern(selected,settings());
      if(selected==="allIntervals"){row.innerHTML='<span class="ac3960-overview">14 tipos · escucha cada intervalo con una pausa entre ejemplos.</span>';return}
      row.innerHTML=es.map((e,i)=>'<span data-ac3960-step="'+i+'">'+escape(e.label)+'</span>').join("");
    }
    function run(withCount){
      if(playing){stop();return}const cfg=settings(),es=pattern(selected,cfg);playing=true;
      btn.textContent="■ Detener";practice.disabled=true;status.textContent="Preparando audio…";
      play(es,{...cfg,countIn:withCount,countBeats:selected==="meter3"?3:["meter2","rhythm68"].includes(selected)?2:4,metronome:withCount&&group!=="intervals"&&(group!=="rhythm"||["values","shortValues","pulseRest"].includes(selected))},{
        count:n=>{status.textContent="Preparación · "+n},
        step:(e,i)=>{status.textContent=e.label+" · "+(i+1)+" de "+es.length;row.querySelectorAll("[data-ac3960-step]").forEach(n=>n.classList.toggle("active",Number(n.dataset.ac3960Step)===i))},
        done:ok=>{playing=false;btn.textContent="▶ Escuchar";practice.disabled=false;row.querySelectorAll(".active").forEach(n=>n.classList.remove("active"));status.textContent=ok?"Terminado. Repítelo a tu ritmo.":"Audio detenido."},
        error:msg=>{playing=false;btn.textContent="▶ Escuchar";practice.disabled=false;status.textContent=msg}
      })
    }
    host.querySelectorAll("select").forEach(s=>s.addEventListener("change",()=>{stop();draw();status.textContent="Listo para escuchar"}));
    btn.onclick=()=>run(false);practice.onclick=()=>run(true);draw();
    if(group==="intervals"&&!options.fixed){const area=host.ownerDocument.createElement("div");host.querySelector(".ac3960-player").appendChild(area);mountQuiz(area)}
  }
  const QUIZ_LEVELS=[
    ["2m","2M","3m","3M"],["4J","5J","6m","6M"],["7m","7M","8J","1J"],["2m","2M","3m","3M","4J","5J","6m","6M","7m","7M","8J","1J","4A"]
  ];
  const shuffle=(xs,rng=Math.random)=>{const a=xs.slice();for(let i=a.length-1;i>0;i--){const k=Math.floor(rng()*(i+1));[a[i],a[k]]=[a[k],a[i]]}return a};
  function quizQuestion(level,rng=Math.random){
    const pool=QUIZ_LEVELS[level]||QUIZ_LEVELS[0], picks=shuffle(pool,rng).slice(0,3), correct=picks[0],key=Math.floor(rng()*12);
    return {correct,choices:shuffle(picks,rng),key,direction:rng()<.5?"up":"down"};
  }
  function quizName(id){return id==="4A"?"Tritono (6 semitonos)":INTERVALS.find(i=>i[0]===id)?.[1]||id}
  function mountQuiz(host){
    if(!host)return;
    host.innerHTML='<details class="ac3960-quiz"><summary>Entrena el oído · reconoce intervalos</summary><div class="ac3960-quiz-panel"><p>Escucha dos alturas sin ver la respuesta. Elige su distancia. Si estás empezando, practica solo segundas y terceras.</p><label>Nivel<select data-q-level><option value="0">Segundas y terceras</option><option value="1">Cuartas, quintas y sextas</option><option value="2">Séptimas, unísono y octava</option><option value="3">Todos los intervalos</option></select></label><p data-q-count>Pregunta 1 de 5</p><button type="button" data-q-play>▶ Escuchar intervalo</button><div class="ac3960-quiz-options" data-q-options></div><p data-q-feedback role="status"></p><button type="button" data-q-next hidden>Siguiente</button></div></details>';
    const $=s=>host.querySelector(s),level=$("[data-q-level]"),playBtn=$("[data-q-play]"),opts=$("[data-q-options]"),msg=$("[data-q-feedback]"),next=$("[data-q-next]"),count=$("[data-q-count]");
    let q,round=0,score=0,heard=false,answered=false;
    function choicesEnabled(enabled){opts.querySelectorAll("button").forEach(b=>b.disabled=!enabled)}
    function newQuestion(){
      stop();heard=false;answered=false;next.hidden=true;playBtn.disabled=false;playBtn.textContent="▶ Escuchar intervalo";msg.textContent="Escucha antes de responder.";
      if(round>=5){count.textContent="Resultado: "+score+" de 5";opts.innerHTML="";playBtn.disabled=true;msg.textContent=score>=4?"Muy bien. Repasa los ejemplos y avanza a otro nivel.":"Vuelve a escuchar los modelos y prueba otra vez.";next.hidden=false;next.textContent="Repetir nivel";return}
      q=quizQuestion(+level.value);count.textContent="Pregunta "+(round+1)+" de 5";
      opts.innerHTML=q.choices.map(id=>'<button type="button" data-q-answer="'+id+'" disabled>'+escape(quizName(id))+'</button>').join("");
      opts.querySelectorAll("button").forEach(b=>b.onclick=()=>{if(!heard||answered)return;answered=true;let right=b.dataset.qAnswer===q.correct;if(right)score++;choicesEnabled(false);b.classList.add(right?"correct":"incorrect");opts.querySelectorAll("button").forEach(x=>{if(x.dataset.qAnswer===q.correct)x.classList.add("correct")});msg.textContent=(right?"Correcto. ":"Escucha de nuevo. La respuesta es ")+quizName(q.correct)+".";next.hidden=false;next.textContent="Siguiente";});
    }
    playBtn.onclick=()=>{
      playBtn.disabled=true;msg.textContent="Escuchando…";if(!answered)choicesEnabled(false);
      play(pattern(q.correct,{key:q.key,octave:3,direction:q.direction}),{bpm:72},{done:ok=>{playBtn.disabled=false;playBtn.textContent="▶ Repetir intervalo";if(ok){heard=true;if(!answered){choicesEnabled(true);msg.textContent="¿Qué intervalo escuchaste?"}else msg.textContent=quizName(q.correct)}else if(!answered)msg.textContent="Audio detenido. Repite para responder."},error:t=>{playBtn.disabled=false;msg.textContent=t}});
    };
    next.onclick=()=>{if(round>=5){round=0;score=0}else if(answered)round++;newQuestion()};
    level.onchange=()=>{round=0;score=0;newQuestion()};host.querySelector("details").addEventListener("toggle",e=>{if(!e.currentTarget.open)stop()});newQuestion();
  }
  root.document?.addEventListener("visibilitychange",()=>{if(root.document.hidden)stop()});
  root.AppCorusAudio3960={pattern,play,stop,mount,INTERVALS,KEYS,CATALOG,hz,note,spelled,soundBuffer,quizQuestion,quizName};
})(typeof window!=="undefined"?window:globalThis);
