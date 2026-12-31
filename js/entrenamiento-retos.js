// AppCorus · Retos por actividad. La fuente de títulos y ejemplos es Aprende desde cero.
(function (root) {
  "use strict";

  const course = root.AppCorusExplora3961;
  const audio = root.AppCorusAudio3960;
  if (!course || !audio) return;

  const natural = ["Do","Re","Mi","Fa","Sol","La","Si"];
  const letters = [..."CDEFGAB"];
  const chromatic = ["Do","Do♯","Re","Re♯","Mi","Fa","Fa♯","Sol","Sol♯","La","La♯","Si"];
  const major = [0,2,4,5,7,9,11,12];
  const minor = [0,2,3,5,7,8,10,12];
  const notes = major.map(x => x+60);
  const series = n => Array.from({length:n},(_,i)=>i);
  const pick = a => a[Math.floor(Math.random()*a.length)];
  function shuffle(items) {
    const a = [...items];
    for (let i=a.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }
  const note = m => chromatic[m%12];
  const name = m => note(m)+(Math.floor(m/12)-1);
  const sound = (m, beats=1) => ({notes:[m].flat(), beats});
  const seq = a => a.map(m => sound(m));
  const join = a => a.join(" · ");
  function task(prompt,answer,choices,detail,extra={}) {
    const keys = [answer].flat().map(String);
    return {prompt,answer:keys,choices:[...new Set(choices.map(String))],detail,...extra};
  }
  function subsets(answer,pool,n) {
    const keys = [...new Set([answer].flat())];
    return shuffle(keys.concat(shuffle(pool.filter(x=>!keys.includes(x))).slice(0,Math.max(0,n-keys.length))));
  }
  const bank = [];
  // Una misma actividad puede tener varias formas de aplicación.
  function add(topic,index,mode,make,timed=false) {
    const t = course.TOPICS.find(t=>t.id===topic);
    const c = t.concepts[index];
    bank.push({key:topic+"."+index, topic, index, title:c.title, mode, make, timed, id:bank.length});
  }

  add("notes",0,"ear",level=>{
    const a=pick(notes), d=pick(level===0?[-7,-4,0,4,7]:[-2,-1,0,1,2]);
    return task("¿La segunda nota sube, baja o se mantiene?",d>0?"Sube":d<0?"Baja":"Se mantiene",
      ["Sube","Se mantiene","Baja"],`${name(a)} → ${audio.note(a+d)}. ${d===0?"Se repite la misma altura.":"Compara la altura, aunque cambie el volumen."}`,
      {sound:seq([a,a+d]),compare:"height"});
  });
  add("notes",1,"build",level=>{
    const dir=pick([1,-1]), start=pick(series(7));
    const line=series(4+level).map(i=>natural[(start+i*dir+7)%7]);
    return task(`Continúa ${dir>0?"subiendo":"bajando"} desde ${line[0]}.`,line.slice(1),natural,
      `El orden es ${join(line)}. ${dir>0?"Después de Si vuelve Do.":"Al bajar desde Do sigue Si."}`,
      {cue:`${line[0]} ${dir>0?"↗":"↘"}`,slots:line.map((n,i)=>i===0?n:null),solution:seq(line.map((v,i)=>60+major[natural.indexOf(v)]+12*Math.floor((start+dir*i)/7)))});
  });
  add("notes",2,"read",level=>{
    const indices=shuffle(series(7)).slice(0,2+level), isMinor=level>0&&pick([true,false]);
    const suffix=isMinor?"m":"";
    return task(isMinor?"¿Cómo se llaman estos acordes menores?":"¿Cómo se llaman estas notas?",indices.map(i=>natural[i]+suffix),natural.map(n=>n+suffix),
      indices.map(i=>`${letters[i]+suffix} = ${natural[i]}${isMinor?" menor":""}`).join(" · ")+".",
      {cue:join(indices.map(i=>letters[i]+suffix)),solution:indices.map(i=>{
        const b=60+major[i];return isMinor?sound([b,b+3,b+7],1.4):sound(b);
      })});
  });
  add("notes",3,"read",level=>{
    const staff=shuffle(series(11)).slice(0,1+level);
    const positions=["línea adicional","debajo de la primera línea","línea 1","espacio 1","línea 2","espacio 2","línea 3","espacio 3","línea 4","espacio 4","línea 5"];
    return task(staff.length===1?"¿Qué nota lees en clave de Sol?":"Lee de izquierda a derecha en clave de Sol.",
      staff.map(i=>natural[i%7]),natural,staff.map(i=>`${natural[i%7]}${4+Math.floor(i/7)} en ${positions[i]}`).join(" · ")+". Cuenta desde abajo.",
      {staff,solution:seq(staff.map(i=>60+major[i%7]+12*Math.floor(i/7)))});
  });

  // Las posiciones de los golpes se expresan en negras desde el primer tiempo.
  function tapping(level,silences) {
    const bpm=pick([[68,72,76],[80,84,88],[88,92,96]][level]);
    const rest=silences?pick([1,2,3]):null;
    const split=level>0&&silences?pick([1,2,3].filter(i=>i!==rest)):-1;
    const grid=series(4).map(i=>i===rest?"𝄽":i===split?"𝅘𝅥𝅮 𝅘𝅥𝅮":"𝅘𝅥");
    const hits=series(4).flatMap(i=>i===rest?[]:i===split?[i,i+.5]:[i]);
    return {prompt:silences?"Toca el ritmo y respeta el silencio.":"Marca los cuatro pulsos a tiempo.",
      detail:silences?`En el pulso ${rest+1} sigue contando sin tocar.${split>=0?` En el ${split+1} van dos golpes iguales.`:""}`:"Separa cada golpe por el mismo tiempo.",
      tap:{bpm,grid,hits,tolerance:[190,155,120][level]}};
  }
  add("rhythm",0,"rhythm",level=>tapping(level,false),true);
  const figures=course.TOPICS.find(t=>t.id==="rhythm").concepts;
  const durations=["4","2","1","½","¼","⅛","1/16","1½","3"];
  const symbols=[...figures[1].tiles,...figures[2].tiles,{label:"Blanca con puntillo",display:"𝅗𝅥·"}];
  function value(level,type) {
    const ids=[[0,1,2,3],[4,5,6,7,8],[0,1,2,3,4,5,6]][type];
    const i=pick(ids), tile=type===2?figures[3].tiles[i]:symbols[i];
    const length=[4,2,1,.5,.25,.125,.0625,1.5,3][i];
    const example=type===2?[sound(60),sound([],length),sound(60)]:
      Array.from({length:length<1?1/length:1},()=>sound(60,length));
    const exampleLabel=type===2?"Oír la pausa entre dos notas":length<1?"Oír las figuras en un pulso":"Escuchar la duración";
    const extra=i>6?" El puntillo suma la mitad del valor original.":type===2?" Cuenta ese tiempo en silencio.":"";
    if(type!==2&&i>=2&&i<=6&&level>0&&pick([true,false])){
      return task("¿Cuántas de estas figuras equivalen a una negra?",2**(i-2),[1,2,4,8,16],
        `${tile.label} = ${durations[i]} de negra.`,{glyph:tile.display,example,exampleLabel});
    }
    return task("¿Cuántos pulsos ocupa este símbolo si la negra vale uno?",durations[i],
      subsets(durations[i],durations,4+level),`${tile.label} = ${durations[i]} ${i<2||i>6?"pulsos":"pulso"}.${extra}`,{glyph:tile.display,example,exampleLabel});
  }
  add("rhythm",1,"rhythm",level=>value(level,0));
  add("rhythm",2,"rhythm",level=>value(level,1));
  add("rhythm",3,"rhythm",level=>value(level,2));
  add("rhythm",3,"rhythm",level=>tapping(level,true),true);
  add("rhythm",4,"rhythm",level=>{
    const meter=pick([2,3,4,6]), unit=meter===6?"corcheas":"negras";
    const count=pick(series(meter-1))+1;
    const signature=meter===6?"6/8":`${meter}/4`;
    return task(`¿Cuántas ${unit} faltan para completar el compás?`,meter-count,series(level?6:meter).map(i=>i+1),
      `${signature} agrupa ${meter} ${unit}. Ya hay ${count}.${meter===6?" Siente dos grupos de tres.":" Acentúa el primer pulso."}`,
      {glyph:Array(count).fill(meter===6?"𝅘𝅥𝅮":"𝅘𝅥").join(" "),cue:signature,meter,filled:count});
  });
  add("rhythm",4,"ear",()=>{
    const n=pick([2,3,4,6]),compound=n===6;
    const events=series(n*3).map(i=>({notes:[],hit:true,accent:i%n===0,beats:compound?1/3:.65}));
    return task("¿Qué compás se repite tres veces?",compound?"6/8":n+"/4",["2/4","3/4","4/4","6/8"],
      compound?"Cada grupo tiene seis corcheas. Cuéntalas de tres en tres.":`Cada acento inicia un grupo de ${n} pulsos de negra.`,{sound:events});
  });

  add("tones",0,"build",level=>{
    const start=pick([4,5,6,7,8]), a=pick([1,2]), s=pick([-1,1]), b=level?pick([1,2]):0;
    const goal=start+s*(a+b);
    return task(`Desde el traste ${start}, ${s===1?"avanza":"retrocede"} ${a===1?"medio tono":"un tono"}${b?` y luego ${b===1?"medio tono":"un tono"} más`:""}. ¿A qué traste llegas?`,
      goal,series(13),`Cada traste equivale a un semitono. ${start} ${s===1?"+":"−"} ${a+b} = ${goal}.`,{fretMove:{start,dir:s}});
  });
  add("tones",1,"read",level=>{
    const i=pick([1,3,6,8,10]), flat=note(i+1)+"♭";
    if(pick([true,false]))return task(`Escribe ${note(i)} con un bemol a la misma altura.`,flat,["Re♭","Mi♭","Sol♭","La♭","Si♭"],
      `${note(i-1)} sube y ${note(i+1)} baja un semitono. Ambas llegan a la misma altura.`,{example:[sound(60+i)],exampleLabel:"Oír la nota con sostenido"});
    const j=pick([0,1,2]),base=pick(series(7));
    return task(`¿Qué signo necesitas para ${["subir","bajar","cancelar la alteración de"][j]} ${natural[base]}${j===2?"♯":" un semitono"}?`,["♯","♭","♮"][j],["♯","♭","♮"],"El sostenido sube, el bemol baja y el becuadro cancela la alteración.",{natural:60+major[base]});
  });
  add("tones",2,"build",level=>{
    const start=pick(series(12))+60,dir=pick([-1,1]), line=series(4+level).map(i=>start+dir*i);
    return task(`Completa por semitonos ${dir>0?"hacia arriba":"hacia abajo"}.`,line.slice(1).map(note),chromatic,
      `${join(line.map(note))}. Entre Mi y Fa y entre Si y Do hay un semitono.`,{cue:"Inicio en "+name(start),slots:line.map((m,i)=>i===0?note(m):null),solution:seq(line)});
  });

  for (let group=0;group<3;group++) {
    add("intervals",group,"read",level=>{
      const pool=audio.INTERVALS.slice(...[[0,5],[5,9],[9,14]][group]);
      const [,label,distance,steps]=pick(pool),base=level?pick([60,62,65,67]):60,letter=natural.indexOf(note(base));
      const pair=[name(base),audio.spelled(base+distance,letter+steps)];
      return task("Identifica el intervalo escrito.",label,pool.map(v=>v[1]),
        `${join(pair)} abarca ${steps+1} ${steps?"nombres":"nombre"} y ${distance} ${distance===1?"semitono":"semitonos"}.`,
        {cue:join(pair),solution:seq([base,base+distance])});
    });
  }
  add("intervals",3,"ear",level=>{
    const choices=level>1?[2,3,4,5,7,12]:[2,4,7],d=pick(choices),base=pick([55,57,60,62,65]);
    const askType=pick([false,false,true]);
    const harmonic=(askType||level>0)&&pick([false,true]),down=(!harmonic||askType)&&level>0&&pick([true,false]);
    const pair=down?[base+d,base]:[base,base+d];
    const label=k=>audio.INTERVALS.find(i=>i[2]===k)[1];
    return task(askType?"¿Cómo suenan las dos notas?":"Reconoce el intervalo de oído.",
      askType?(harmonic?"Armónico":"Melódico"):label(d),askType?["Melódico","Armónico"]:choices.map(label),
      `${join(pair.map(name))}. ${label(d)} de ${d} semitonos. Suenan ${harmonic?"juntas":"una después de otra"}.`,
      {sound:harmonic?[sound(pair,2)]:seq(pair),compare:askType?"entry":null});
  });


  function scale(level,kind) {
    const base=kind===3?55:kind===0?60:57;
    const offsets=kind===2?[0,2,3,5,7,8,11,12]:kind===1?minor:major;
    const line=offsets.map(x=>x+base), spelled=line.map(note);
    const type=["Do mayor","La menor natural","La menor armónica","Sol mayor"][kind];
    const description=["Los semitonos están entre 3–4 y 7–8.","Desde La, la tercera menor termina en Do.",
      "Sube el séptimo grado a Sol♯. El sexto sigue siendo Fa.","La distancia de Fa♯ a Sol es un semitono."][kind];
    const holes=kind>=2?[6]:[pick([1,2,3,4,5,6])];
    holes.push(...shuffle([1,2,3,4,5,6,7].filter(i=>!holes.includes(i))).slice(0,level+1));
    holes.sort((a,b)=>a-b);
    const answer=holes.map(i=>spelled[i]);
    return task(`Completa ${type} en orden ascendente.`,answer,level===2?chromatic:[...natural,"Fa♯","Sol♯"],
      `${join(spelled)}. ${description}`,{slots:spelled.map((x,i)=>holes.includes(i)?null:x),solution:seq(line)});
  }
  for(let i=0;i<4;i++)add("scale",i,"build",level=>scale(level,i));
  add("scale",3,"build",level=>{
    const from=pick([0,1,2,3,4]), phrase=[from,...shuffle(series(7).filter(i=>i!==from)).slice(0,level+1),6];
    const dest=phrase.map(i=>55+major[i]);
    return task("Pasa este motivo de Do mayor a Sol mayor. Conserva los grados.",dest.map(note),[...natural,"Fa♯"],
      `Grados ${join(phrase.map(i=>i+1))}. El séptimo de Sol mayor es Fa♯.`,{cue:join(phrase.map(i=>natural[i])),example:seq(phrase.map(i=>60+major[i])),exampleLabel:"Oír el motivo en Do mayor",solution:seq(dest)});
  });
  add("scale",2,"ear",level=>{
    const kind=pick(level?[0,1,2]:[1,2]);
    const line=[major,minor,[0,2,3,5,7,8,11,12]][kind].map(v=>v+(kind?57:60));
    const types=["Do mayor","La menor natural","La menor armónica"];
    return task("Escucha el final de la escala. ¿Cuál es?",types[kind],level?types:types.slice(1),
      `${join(line.slice(-4).map(note))}. ${kind?"En La menor, Sol♯ identifica la variante armónica.":"El Si conduce a Do."}`,
      {sound:seq(line.slice(-5))});
  });

  const tuning={Guitarra:[64,59,55,50,45,40],Mandolina:[76,69,62,55]};
  function stringTask(level,fretted,preferred) {
    const inst=({guitarra:"Guitarra",mandolina:"Mandolina"})[preferred]||pick(Object.keys(tuning)),strings=tuning[inst],i=pick(series(strings.length));
    const n=fretted?pick(level?[1,2,3,4,5,6,7,8,9,10,11,12]:[1,2,3,5,12]):0;
    const answer=name(strings[i]+n);
    const pos=`${inst} · ${inst==="Guitarra"?"cuerda":"orden"} ${i+1}`;
    return task(n?`¿Qué nota suena en el traste ${n}?`:"¿Qué nota suena al aire?",answer,
      subsets(answer,n?series(13).map(j=>name(strings[i]+j)):strings.map(name),4+level),
      `${pos} al aire da ${name(strings[i])}. ${n===12?"En el traste 12 sube una octava.":n?`Sube ${n} ${n===1?"semitono":"semitonos"} hasta ${answer}.`:"El traste cero se toca sin presionar."}`,
      {cue:pos,board:{count:strings.length,string:i+1,fret:n},solution:[sound(strings[i]+n,2)]});
  }
  add("instrument",0,"read",(level,preferred)=>stringTask(level,false,preferred));
  add("instrument",1,"read",(level,preferred)=>stringTask(level,true,preferred));
  add("instrument",2,"build",level=>{
    const m=pick(level?[55,57,59,60,62,64,65,67]:[60,62,64]);
    const inst=pick(Object.keys(tuning)),other=inst==="Guitarra"?"Mandolina":"Guitarra";
    const position=(instrument,pitch)=>pick(tuning[instrument].map((open,i)=>({index:i+1,f:pitch-open})).filter(p=>p.f>=0&&p.f<=12));
    const p=position(inst,m),q=position(other,m);
    const desc=(ins,loc)=>`${ins} · ${ins==="Guitarra"?"cuerda":"orden"} ${loc.index}`;
    return task(`¿En qué traste suena esa misma nota en ${desc(other,q).toLowerCase()}?`,q.f,series(13),
      `En ${desc(other,q).toLowerCase()} partes de ${name(m-q.f)}. El traste ${q.f} produce ${name(m)}. Coinciden nombre y octava.`,
      {cue:`${desc(inst,p)} · traste ${p.f}${level?"":` = ${name(m)}`}`,openPitch:m-q.f,board:{count:tuning[inst].length,string:p.index,fret:p.f,source:true},solution:[sound(m,2)]});
  });

  function triad(level,minorChord) {
    const base=pick(level?[60,62,64,65,67,69]:[60,62,67]),degree=natural.indexOf(note(base));
    const chord=[base,base+(minorChord?3:4),base+7];
    const names=chord.map((m,i)=>audio.spelled(m,degree+i*2).replace(/\d+$/,""));
    const label=letters[degree]+(minorChord?"m":"");
    return task(`Forma ${label} en orden de fundamental, tercera y quinta.`,names,
      subsets([...natural,...names],[...natural,"Mi♭","Si♭",minorChord?"La♭":"Sol♯","Fa♯","Do♯"],9+level),
      `${label} = ${join(names)}. La tercera está a ${minorChord?3:4} semitonos y la quinta a siete.`,
      {cue:`${names[0]} ${minorChord?"menor":"mayor"}`,solution:[...seq(chord),sound(chord,2)]});
  }
  add("chords",0,"build",level=>triad(level,false));
  add("chords",1,"build",level=>triad(level,true));
  add("chords",0,"ear",(_level,demo=false,arpeggio)=>{
    const base=demo?60:pick([60,65,67]), chord=[base,base+4,base+7], arp=arpeggio??pick([true,false]);
    return task("¿Suenan juntas o una por una?",arp?"Arpegio":"Acorde simultáneo",["Arpegio","Acorde simultáneo"],
      `${join(chord.map(note))}. ${arp?"Las notas se suceden en el tiempo.":"Las tres notas empiezan a la vez."}`,{sound:arp?seq(chord):[sound(chord,3)],compare:"entry"});
  });
  add("chords",1,"ear",level=>{
    const base=pick(level?[55,57,60,62,65]:[60]), third=pick([3,4]),chord=[base,base+third,base+7];
    return task("¿El acorde es mayor o menor?",third===4?"Mayor":"Menor",["Mayor","Menor"],
      `La tercera está a ${third} semitonos de ${note(base)}. La quinta se mantiene a siete.`,
      {compare:"quality",sound:level===2?[sound(chord,2)]:[...seq(chord),sound(chord,2)]});
  });
  add("chords",2,"build",level=>{
    const line=pick([[0,1,2,0],[0,2,1,0],[1,0,2,0]]),symbols=["C","F","G"];
    const functions=["tónica","subdominante","dominante"],grades=["I","IV","V"];
    const solution=line.map(i=>{const b=[60,65,67][i];return sound([b,b+4,b+7],1.5)});
    return task("Arma el acompañamiento de Do mayor en este orden.",line.map(i=>symbols[i]),symbols,
      "I = C (tónica), IV = F (subdominante) y V = G (dominante).",
      {cue:join(line.map(i=>(level===2?functions:grades)[i])),solution});
  });

  add("voice",0,"voice",level=>{
    const up=level===0?pick([true,false]):true;
    const line=level===2?[0,1,2,3,4,3,2,1,0]:up?[0,1,2,3,4]:[4,3,2,1,0];
    const targets=line.map(i=>notes[i]);
    return {prompt:"Escucha y canta las notas en orden.",targets,
      detail:"Usa una sílaba por nota y elige un registro cómodo. Mantén la altura hasta que avance el indicador."};
  });
  add("voice",0,"build",level=>{
    const line=pick([[0,1,2,3,4],[4,3,2,1,0],[2,3,4,3,2],[2,1,0,1,2]]);
    const vowels=["Ma","Me","Mi","Mo","Mu"];
    return task("Coloca una sílaba por nota según el modelo Ma–Me–Mi–Mo–Mu.",line.map(i=>vowels[i]),vowels,
      "Do lleva Ma, Re lleva Me, Mi lleva Mi, Fa lleva Mo y Sol lleva Mu. Al bajar se invierte el orden.",
      {cue:join(line.map(i=>natural[i])),solution:seq(line.map(i=>notes[i]))});
  });
  add("voice",1,"ear",level=>{
    const first=pick([0,1,2]), line=[first];
    while(line.length<3+level)line.push(pick(series(5).filter(i=>i!==line.at(-1)&&Math.abs(i-line.at(-1))<=level+2)));
    const events=line.map((i,j)=>sound(notes[i],level&&[1,2].includes(j)?.5:1));
    return task(`Repite la frase desde ${natural[first]}, incluyendo la primera nota.`,line.map(i=>natural[i]),natural.slice(0,5),
      `Canta por partes con estas duraciones en pulsos: ${join(events.map(e=>e.beats===.5?"½":"1"))}.`,{sound:events,solution:events});
  });
  add("voice",1,"rhythm",level=>{
    const pattern=pick([[1,.5,.5,2],[.5,.5,1,2],[1,1,.5,.5,1],[.5,.5,2,1]]);
    const label=d=>d===.5?"Corchea":d===1?"Negra":"Blanca";
    return task("Reconstruye las duraciones de la frase. Cada clic marca una negra.",pattern.map(label),["Corchea","Negra","Blanca"],
      "La corchea ocupa medio pulso, la negra uno y la blanca dos.",{sound:pattern.map((d,i)=>sound(notes[i],d)),solution:pattern.map((d,i)=>sound(notes[i],d)),metronome:true});
  });
  add("voice",2,"ear",level=>{
    const m=pick([60,64,67]);
    return task("Tras el acorde y la pausa, ¿en qué nota entra la voz?",note(m),["Do","Mi","Sol"],
      `El acompañamiento es Do mayor. La melodía comienza en ${note(m)}, su ${m===60?"primer":m===64?"tercer":"quinto"} grado.`,
      {cue:"Do mayor",solution:[sound(m,1.5)],sound:[sound([60,64,67],1.5),sound([],1),sound(m,1.5),...(level?[sound(m===64?65:m+2),sound(m)]:[])]});
  });
  add("voice",2,"voice",()=>{
    const m=pick([60,64,67]);
    return {prompt:"Imita la entrada que sigue al acorde.",targets:[m],entry:true,detail:`La melodía entra en ${note(m)} después del acorde de Do mayor. Espera el final de la referencia.`};
  });


  function progress(stats,key) {
    const s=stats[key];
    if(!s)return {n:0,ok:0,streak:0,last:null,miss:null};
    return s;
  }
  function levelFor(stats,key) {
    const streak=progress(stats,key).streak;
    return streak>=4?2:streak>=2?1:0;
  }
  function record(stats,spec,ok) {
    const s=progress(stats,spec.key);
    stats[spec.key]={n:s.n+1,ok:s.ok+Number(ok),streak:ok?s.streak+1:0,last:spec.id,
      miss:ok?(s.miss===spec.id?null:s.miss):spec.id};
  }
  function plan(mode,stats,topics=[],length=5) {
    let pool=bank;
    if(mode==="free")pool=bank.filter(x=>topics.includes(x.topic));
    else if(mode==="review")pool=bank.filter(x=>progress(stats,x.key).miss===x.id);
    else if(mode!=="mixed")pool=bank.filter(x=>x.mode===mode);
    if(!pool.length)return [];
    const rounds=[], used=new Map();
    // Se rotan las actividades menos practicadas y, dentro de ellas, el formato.
    function choose(items) {
      const score=s=>{
        const p=progress(stats,s.key);
        return (used.get(s.key)||0)*1000+Math.min(50,p.n)*2+(p.last===s.id?1:0);
      };
      const spec=shuffle(items).sort((a,b)=>score(a)-score(b))[0];
      rounds.push(spec);
      used.set(spec.key,(used.get(spec.key)||0)+1);
    }
    if(mode==="mixed"){
      // La primera sesión combina lectura de pentagrama, pulso y oído.
      const initial={notes:"notes.3",rhythm:"rhythm.0",intervals:"intervals.3",chords:"chords.0",voice:"voice.1"};
      for(const t of course.TOPICS){
        const items=pool.filter(s=>s.topic===t.id);
        const first=initial[t.id];
        if(first&&items.every(s=>!progress(stats,s.key).n)){
          choose(items.filter(s=>s.key===first && (t.id!=="voice"||s.mode==="ear") && (t.id!=="chords"||s.mode==="build")));
        }else choose(items);
      }
      return shuffle(rounds);
    }
    if(mode==="review")return shuffle(pool);
    if(mode==="free"){
      for(const topic of shuffle([...new Set(pool.map(s=>s.topic))]).slice(0,length)){
        choose(pool.filter(s=>s.topic===topic));
      }
    }
    if(mode==="rhythm")choose(pool.filter(s=>s.timed));
    for(let i=rounds.length;i<length;i++){
      const fresh=pool.filter(s=>!rounds.includes(s));
      choose(fresh.length?fresh:pool.filter(s=>s!==rounds.at(-1)||pool.length===1));
    }
    return rounds;
  }
  function gradeTaps(pattern,times) {
    const ms=60000/pattern.bpm, remaining=[...times],offsets=[];
    const beats=pattern.grid.map(()=>({matched:0,required:0,extra:0}));
    for(const hit of pattern.hits){
      const info=beats[Math.floor(hit)];
      info.required++;
      const near=remaining.map(t=>t-hit*ms).sort((a,b)=>Math.abs(a)-Math.abs(b))[0];
      if(near!==undefined&&Math.abs(near)<=pattern.tolerance){
        const index=remaining.findIndex(t=>Math.abs(t-hit*ms-near)<.01);
        remaining.splice(index,1);
        offsets.push(near);info.matched++;
      }
    }
    const count=offsets.length, extras=remaining.length;
    remaining.forEach(t=>beats[Math.max(0,Math.min(beats.length-1,Math.floor(t/ms+.15)))].extra++);
    return {ok:count===pattern.hits.length&&!extras,count,extras,beats,
      error:count?Math.round(offsets.reduce((sum,x)=>sum+Math.abs(x),0)/count):null};
  }
  root.AppCorusRetos={bank,plan,progress,record,levelFor,gradeTaps,name,seq,sound};

})(typeof window!=="undefined"?window:globalThis);
