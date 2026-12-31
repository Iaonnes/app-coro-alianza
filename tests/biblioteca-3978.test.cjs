// Ejecutar con node --test tests/biblioteca-3978.test.cjs. Sin servicios externos.
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=file=>fs.readFileSync(file,"utf8");
const context=vm.createContext({escaparHtml:String});
context.window=context;
for(const id of ["formacion-audio-3960","formacion-explora-3961","entrenamiento-retos","guia-musical"]){
  vm.runInContext(read("js/"+id+".js"),context);
}
const {AppCorusAudio3960:A,AppCorusExplora3961:E,AppCorusRetos:R,AppCorusGuia:G}=context;
const src=read("js/experience-3860.js"),app=read("js/app.js");
function extract(code,start,end){
  const a=code.indexOf(start),b=code.indexOf(end,a+start.length);
  assert.ok(a>=0&&b>a,start);return code.slice(a,b);
}
const {LIB,roots,circles,currentProgression,libraryScaleInfo}=vm.runInContext(
  extract(src,"const LIB={","  function renderLibraryWorkspace(")+
  extract(src,"function currentProgression(","function activityLinks(")+
  extract(src,"function cadenceMajor(","const EXERCISES=")+
  ";({LIB,roots,circles,currentProgression,libraryScaleInfo})",context);
const {guitar,mandolin,display}=vm.runInContext(
  extract(app,"const APPCORUS_DIAGRAMAS_GUITARRA","function appCorusBibliotecaNotasEscala(")+
  ";({guitar:APPCORUS_DIAGRAMAS_GUITARRA,mandolin:appCorusVoicingMandolina,display:appCorusDiagramaAcordeNombre})",context);
test("Cada actividad enlaza una guía, un reto y un ejemplo reproducible",()=>{
  let n=0;
  for(const t of E.TOPICS)t.concepts.forEach((c,i)=>{
    const guide=G.guide(t.id,i),{tool}=guide;
    assert.ok(guide.cue.length>35&&tool.label.length);
    assert.ok(R.bank.some(s=>s.key===t.id+"."+i));
    if(tool.pattern){
      const group=tool.section==="pulse"?"rhythm":tool.group;
      assert.ok(A.CATALOG[group].some(([id])=>tool.pattern===id),c.title);
      assert.ok(A.pattern(tool.pattern).length);
    }else assert.ok(["scales","chords","circles"].includes(tool.section));
    n++;
  });
  assert.equal(n,29);
  for(const spec of R.bank){
    for(let level=0;level<3;level++){
      const q=spec.make(level);
      assert.ok(G.guide(spec.topic,spec.index,q).tool);
      if(spec.topic==="instrument"&&spec.index<2){
        assert.equal(spec.make(level,"mandolina").board.count,4);
        assert.equal(spec.make(level,"guitarra").board.count,6);
      }
    }
  }
});
test("Las 7 notas de partida y sus variantes dan retos, diagramas y audios coherentes",()=>{
  let cases=0,questions=0;
  for(const root of roots)for(const quality of ["mayor","menor"]){
    for(const [section,harmonic,cadence] of [["chords"],["scales"],["scales",true],["circles"],["circles",false,true]]){
      if(harmonic&&quality==="mayor")continue;
      Object.assign(LIB,{root,quality,section,harmonic,cadence});
      const seq=section==="circles"?currentProgression():null;
      const m=G.material(LIB,seq);
      if(seq)assert.deepEqual(m.labels,seq);
      if(section==="scales"){
        const intervals=quality==="mayor"?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,harmonic?11:10];
        const actual=libraryScaleInfo();
        assert.deepEqual(actual.map(v=>v.name),m.labels);
        assert.deepEqual(Array.from(actual,v=>v.pc),intervals.map(k=>(k+A.KEYS.findIndex(a=>a[0]===root))%12));
      }
      if(section==="chords")assert.deepEqual(Array.from(m.events,e=>e.notes[0]-m.events[0].notes[0]),[0,quality==="menor"?3:4,7]);
      for(let i=0;i<3;i++){
        const q=m.make(i),ix=q.choices.indexOf(q.answer[0]);
        assert.ok(ix>=0);
        assert.equal(q.choices.length,q.options.length);
        assert.equal(q.choices.length,new Set(q.choices).size);
        assert.deepEqual(q.options[ix].notes,q.solution[0].notes);
        assert.deepEqual(q.solution[0].notes,m.events[m.labels.indexOf(q.answer[0])].notes);
        questions++;
      }
      cases++;
    }
  }
  assert.equal(cases,63);assert.equal(questions,189);
});
test("Las posiciones de guitarra y mandolina producen notas del acorde anunciado",()=>{
  const symbols=new Set();
  for(const root of roots)for(const quality of ["mayor","menor"])for(const cadence of [true,false]){
    Object.assign(LIB,{section:"circles",quality,root,cadence});
    currentProgression().forEach(name=>symbols.add(name));
  }
  for(const name of symbols){
    const wanted=new Set(G.chordEvent(name).notes.map(m=>m%12));
    for(const [inst,open,data] of [["guitarra",[40,45,50,55,59,64],guitar[name]],["mandolina",[55,62,69,76],mandolin(name)]]){
      assert.ok(data?.p,inst+" "+name);
      assert.ok(display(inst,name,true).includes("<svg"));
      const pcs=new Set(data.p.flatMap((n,i)=>n===null?[]:[(open[i]+n)%12]));
      assert.ok([...pcs].every(k=>wanted.has(k)),inst+" "+name);
      assert.ok(pcs.size>=3,inst+" "+name);
    }
  }
  console.log("Acordes comprobados en ambos instrumentos",symbols.size);
});
test("El dictado señala la primera diferencia o los pulsos que faltan o sobran",()=>{
  assert.equal(G.firstDifference([1,2],[1,2],String),"");
  assert.match(G.firstDifference([1,2,3],[1,5,6],String),/casilla 2.*5.*2/);
  assert.match(G.firstDifference([1,1],[1],String,true),/Falta un pulso/);
  assert.match(G.firstDifference([1],[1,1,1],String,true),/Sobran 2 pulsos/);
});
test("La guía se carga antes del entrenamiento y está en la caché de la misma revisión",()=>{
  const html=read("index.html"),sw=read("firebase-messaging-sw.js"),version=JSON.parse(read("version.json")).revision;
  const guide="js/guia-musical.js";
  assert.ok(html.includes(guide+"?v="+version)&&html.indexOf(guide)<html.indexOf("js/entrenamiento.js"));
  assert.ok(sw.includes('"./'+guide+'"')&&sw.includes("appcorus-shell-v"+version));
});
