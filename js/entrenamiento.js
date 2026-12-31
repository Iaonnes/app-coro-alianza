// AppCorus V3.9.7.3 · Entrenamiento en Biblioteca
(function (root) {
  "use strict";

  const R=root.AppCorusRetos, A=root.AppCorusAudio3960, topics=root.AppCorusExplora3961?.TOPICS;
  if(!R||!topics)return;
  const modes={
    ear:["Oído","Escucha y compara sonidos","M4 13v-2a8 8 0 1 1 16 0v6a2 2 0 0 1-2 2h-2v-8h4M4 11h4v8H6a2 2 0 0 1-2-2z"],
    rhythm:["Ritmo","Sigue el pulso con el dedo","M2 12h4l3-8 5 16 3-8h5"],
    read:["Lectura","Reconoce notas y símbolos","M3 5h18M3 9h18M3 13h18M3 17h18M14 15V3M14 15a3 2 0 1 1-6 0 3 2 0 1 1 6 0"],
    build:["Construcción","Ordena notas y acordes","M3 4h18v16H3zM9 13v7m6-7v7M8 4h2v9H8zM14 4h2v9h-2z"],
    voice:["Afinación","Escucha e imita una nota","M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8"],
    free:["Práctica libre","Combina tus temas","M3 6h6m4 0h8M3 12h12m4 0h2M3 18h3m4 0h11M9 4v4m6 2v4M6 16v4"]
  };
  const icon=path=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const pct=(n,d)=>d?Math.round(n*100/d)+"%":"Sin intentos";
  const btn=(action,text,style="",attrs="")=>`<button type="button" data-go="${action}" class="${style}" ${attrs}>${text}</button>`;

  // Ilustraciones originales. El color y la silueta distinguen cada actividad.
  const colors={
    ear:["#d12148","#ffebef"],rhythm:["#b94712","#fff1df"],read:["#8b122e","#ffefec"],
    build:["#811432","#ffebef"],voice:["#9f1029","#ffe9f2"],free:["#8c4710","#fff0d9"],
    mixed:["#854000","#fff2c8"],review:["#ad3b15","#fff1de"],prep:["#aa2a46","#ffe8ed"]
  };
  const topicMode={notes:"read",rhythm:"rhythm",tones:"build",intervals:"ear",scale:"free",instrument:"build",chords:"ear",voice:"voice"};
  const palette=key=>{const [dark,soft]=colors[key]||colors.ear;return `--ink:${dark};--tint:${soft}`};
  const chevron=icon("m9 5 7 7-7 7");
  const sparkle=(x,y,size,color="#fff")=>`<path fill="${color}" stroke="none" transform="translate(${x} ${y}) scale(${size})" d="M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1-8 0Q-1 -1 0 -9Z"/>`;
  function buddy(happy=true){
    return `<svg class="et-buddy" viewBox="0 0 152 144" fill="none" aria-hidden="true">
      <ellipse cx="77" cy="133" rx="42" ry="6" fill="#620a1e" opacity=".24"/>
      ${sparkle(20,39,1.05,"#ffed93")}${sparkle(137,87,1.25,"#ffda59")}${sparkle(33,16,.65)}${sparkle(21,111,.55)}
      <g stroke-linecap="round" stroke-width="4" stroke="#ffd7e0"><path d="m13 61 6 2m106 47 5 5m-4-54 6-3"/></g>
      <g class="et-float" stroke="#540e1e" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="m78 93 5-75q1-12 13-7l34 15q7 4 4 11l-4 10q-3 7-10 4L98 41l-2 55" fill="#ffae15"/>
        <path d="m80 84 5-65q1-10 10-6l35 15q4 1 2 7l-3 6-36-13-4 60" fill="#ffdb3c" stroke="none"/>
        <path d="m91 25 .5-5 18 8" stroke="#fff7b6" stroke-width="5"/>
        <path d="m44 98-9 16q-12 0-13 10h20l12-16m29-8 6 21 19 1q0-11-12-11l-1-17" fill="#ffae15"/>
        <path d="M23 87C9 44 51 18 86 37q23 12 22 45" stroke-width="13" stroke="#5d1021"/>
        <path d="M23 87C9 44 51 18 86 37q23 12 22 45" stroke-width="6" stroke="#ffcd59"/>
        <path d="M23 78Q8 81 15 100Q21 111 34 103L30 80Z" fill="#b60c2a"/>
        <ellipse cx="64" cy="83" rx="42" ry="33" transform="rotate(-11 64 83)" fill="#f6a312"/>
        <ellipse cx="63" cy="79" rx="39" ry="29" transform="rotate(-11 63 79)" fill="#ffda3b" stroke="none"/>
        <path d="M36 71q8-11 25-14" stroke="#fff5af" stroke-width="6"/>
        <g fill="#40101b" stroke="none">${happy?'<ellipse cx="47" cy="82" rx="4" ry="6"/><ellipse cx="74" cy="77" rx="4" ry="6"/>':'<path d="m43 82 8-1m17-4 8-1" stroke="#40101b"/>'}</g>
        <path d="${happy?"M55 91q8 11 16-3":"M56 94q4-5 10-3"}"/>
        <path d="m38 92 6-1m36-7 6-1" stroke="#ff8763" stroke-width="6"/>
        <g transform="rotate(-8 105 82)"><rect x="92" y="65" width="24" height="38" rx="11" fill="#a00420"/><rect x="101" y="66" width="17" height="35" rx="8" fill="#fff1c6"/><path d="M110 73v9" stroke="#fff"/></g>
      </g>
    </svg>`;
  }
  function sticker(k){
    const paths={
      ear:`<path d="M11 38V28a21 21 0 0 1 42 0v10" stroke="#672b38" stroke-width="10"/><path d="M11 35V28a21 21 0 0 1 42 0v7" stroke="#ff8ba5" stroke-width="5"/>
        ${[4,43].map(x=>`<rect x="${x}" y="29" width="17" height="24" rx="7" fill="#f64970"/><path d="M${x+6} 35v9" stroke="#ffdce4"/>`).join("")}
        <path d="M26 37v6m6-12v17m6-13v9" stroke="#ec1041" stroke-width="4"/>`,
      rhythm:`<path d="M8 28v18a24 9 0 0 0 48 0V28Z" fill="#ff8451"/><path d="m9 32 8 18 8-14 9 19 9-19 6 13 6-17" stroke="#fff4bd"/><ellipse cx="32" cy="28" rx="24" ry="9" fill="#fff7e0"/><path d="M6 5l19 20M59 7 38 27" stroke-width="5" stroke="#aa551e"/><g fill="#ffce5a"><circle cx="25" cy="25" r="4"/><circle cx="38" cy="27" r="4"/></g>`,
      read:`<g transform="rotate(-8 32 32)"><rect x="9" y="8" width="44" height="49" rx="7" fill="#e95852"/><rect x="13" y="5" width="43" height="48" rx="6" fill="#fff"/><path d="M20 20h29m-29 7h29m-29 7h29m-29 7h29" stroke="#fed297" stroke-width="2"/><path d="M32 38V17l13-3v20" stroke-width="4"/><ellipse cx="27" cy="39" rx="5" ry="4" fill="#d6323c"/><ellipse cx="40" cy="35" rx="5" ry="4" fill="#d6323c"/></g>`,
      build:`<g transform="rotate(-9 32 32)"><rect x="4" y="10" width="56" height="43" rx="7" fill="#e65949"/><rect x="8" y="21" width="48" height="28" rx="3" fill="#fff"/><path d="M18 22v26m10-26v26m9-26v26m10-26v26" stroke-width="2"/><path d="M18 23v11m10-11v11m19-11v11" stroke-width="6"/><path d="M12 16h7" stroke="#fff0a8"/></g>`,
      voice:`<g transform="rotate(34 32 32)"><path d="M22 30h20l-4 27H26Z" fill="#dd3646"/><path d="M32 40v4" stroke="#fff"/><circle cx="32" cy="20" r="16" fill="#ffafa2"/><path d="M17 21h30M24 16q2-6 9-6" stroke-width="4"/></g>${sparkle(11,18,.83,"#f19523")}`,
      free:`<path d="M12 49 8 18l18-5m25 5L54 48l-22 2" stroke-width="6" stroke="#bd7924"/><rect x="11" y="8" width="41" height="48" rx="10" fill="#ffcd65"/><path d="M19 21h25M19 32h25M19 43h25"/><g fill="white"><circle cx="25" cy="21" r="4"/><circle cx="38" cy="32" r="4"/><circle cx="29" cy="43" r="4"/></g>`,
      mixed:`<path d="M16 15H5q1 15 18 17m25-17h11Q58 30 41 32" stroke="#a6560b" stroke-width="5"/><path d="M29 35h6v12l10 5v5H19v-5l10-5Z" fill="#ffb61d"/><path d="M14 8h36c0 22-5 31-18 31S14 30 14 8Z" fill="#ffcd35"/><path d="M21 14q0 10 3 14" stroke="#fff4b3" stroke-width="4"/><path d="m33 13 3 6 7 1-5 5 1 6-6-3-6 3 1-6-5-5 7-1Z" fill="#fff" stroke="none"/>${sparkle(54,41,.8,"#ff952c")}`,
      review:`<path d="M15 26a19 19 0 1 1 3 21" stroke-width="9" stroke="#ff8e3e"/><path d="M5 18 14 35l16-9" stroke-width="6"/><path d="m26 33 5 6 11-13" stroke-width="5"/>`
    };
    return `<svg class="et-sticker" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">${paths[k]||paths.read}</svg>`;
  }
  function meterRing(ok,n){
    const value=n?Math.round(ok*100/n):0;
    return `<span class="et-dial"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="42" pathLength="100" stroke-dasharray="${value} 100" stroke-linecap="${value?"round":"butt"}" transform="rotate(-90 50 50)"/></svg><strong>${n?value+"%":"—"}</strong></span>`;
  }
  function staff(positions){
    const notes=positions.map((p,i)=>{
      const x=64+(i+1)*204/(positions.length+1),h=96-p*7,down=p>=6;
      return `<g data-pitch="${i}" tabindex="0" role="button" aria-label="Oír nota ${i+1}"><rect x="${x-24}" y="8" width="48" height="102" fill="transparent"/>${p===0?`<path d="M${x-14} 96h28" stroke="currentColor" stroke-width="1.5"/>`:""}
        <ellipse cx="${x}" cy="${h}" rx="9" ry="6.4" transform="rotate(-18 ${x} ${h})" fill="currentColor"/>
        <path d="M${x+(down?-8:8)} ${h}v${down?34:-34}" stroke="currentColor" stroke-width="2.1"/></g>`;
    }).join("");
    return `<svg class="et-staff" viewBox="0 0 280 120" role="group" aria-label="Clave de Sol. ${positions.map(p=>p===0?"Línea adicional inferior":p===1?"Debajo de la primera línea":p%2?"Espacio "+((p-1)/2):"Línea "+p/2).join(", ")}">
      ${[0,1,2,3,4].map(i=>`<path d="M6 ${26+14*i}H274" stroke="currentColor"/>`).join("")}
      <text x="14" y="83" class="et-clef" fill="currentColor">𝄞</text>${notes}</svg>`;
  }
  function board({count,string,fret}){
    const first=Math.max(0,Math.min(7,fret-4));
    return `<svg class="et-board" viewBox="0 0 280 112" role="group" aria-label="Posición ${string}, traste ${fret}">
      <rect x="25" y="7" width="251" height="78" rx="6" fill="#f5ebdd"/>
      ${Array.from({length:6},(_,i)=>`<path d="M${66+i*42} 7v78" stroke="#b29372" stroke-width="${i===0&&!first?4:1}"/><text x="${45+i*42}" y="103">${first+i}</text>`).join("")}
      ${Array.from({length:count},(_,i)=>`<text x="10" y="${17+65*i/(count-1)}">${i+1}</text><path d="M25 ${13+65*i/(count-1)}H276" stroke="#816e62" stroke-width="${.9+i*.28}"/>`).join("")}
      <g data-pitch="0" tabindex="0" role="button" aria-label="Oír la cuerda"><circle cx="${45+42*(fret-first)}" cy="${13+65*(string-1)/(count-1)}" r="16" fill="transparent"/><circle cx="${45+42*(fret-first)}" cy="${13+65*(string-1)/(count-1)}" r="8" fill="currentColor" stroke="white" stroke-width="2"/></g></svg>`;
  }

  // Cada columna del esquema representa una entrada. Las notas de una
  // columna comparten el mismo evento de audio, incluso en la repetición.
  const pitchName=m=>A.note(m).replace(/\d+$/,"");
  function chart(events,numbered=false){
    const rows=[...new Set(events.flatMap(e=>e.notes))].sort((a,b)=>b-a);
    return `<span class="et-roll" aria-hidden="true" style="--cols:${events.length};--rows:${rows.length}">${events.map((event,k)=>
      event.notes.map(m=>`<span style="grid-area:${rows.indexOf(m)+1} / ${k+1}" data-event="${k}">${numbered?k+1:esc(pitchName(m))}</span>`).join("")
    ).join("")}</span>`;
  }
  const step=(n,label)=>`<div class="et-step" data-stage="${n}"><i>${n}</i><span>${esc(label)}</span></div>`;
  // Los ejemplos no dependen de la respuesta correcta. Escucharlos no puntúa.
  function comparisons(q){
    if(q.compare==="entry"){
      const notes=q.sound.flatMap(e=>e.notes);
      return [
        ["Una por una",q.choices[0],R.seq(notes)],
        ["Todas juntas",q.choices[1],[R.sound(notes,notes.length)]]
      ];
    }
    if(q.compare==="quality"){
      const b=q.sound.at(-1).notes[0];
      return [
        ["Mayor","Tercera a 4 semitonos",[R.sound([b,b+4,b+7],2)]],
        ["Menor","Tercera a 3 semitonos",[R.sound([b,b+3,b+7],2)]]
      ];
    }
    if(q.compare==="height"){
      const m=q.sound[0].notes[0],d=Math.abs(q.sound[1].notes[0]-m)||2;
      return [["Sube","Más aguda",R.seq([m,m+d])],["Se mantiene","Igual",R.seq([m,m])],["Baja","Más grave",R.seq([m,m-d])]];
    }
    return [];
  }
  function sampleHtml(examples){
    return `<div class="et-pair ${examples.length===3?"three":""}">${examples.map(([label,kind,events],i)=>
      `<div class="et-example" data-sample="${i}">
        <b>${esc(label)}</b><small>${esc(kind)}</small>
        ${chart(events,examples.length===3)}
        ${btn("sample"+i,`<span aria-hidden="true">▶</span> Oír`,"et-listen",`aria-label="Oír ejemplo. ${esc(label)}"`)}</div>`
    ).join("")}</div>`;
  }
  function walk(node,n){
    if(!node)return;
    node.classList.toggle("sounding",n>=0);
    node.querySelectorAll("[data-event]").forEach(x=>x.classList.toggle("sounding",Number(x.dataset.event)===n));
  }
  const strip=items=>`<div class="et-strip">${items.map((s,i)=>`<span data-event="${i}">${esc(s)}</span>`).join("")}</div>`;
  const guide=(visual,hint)=>`<div class="et-guide">${visual}<p>${esc(hint)}</p></div>`;
  function diagram(q,spec){
    if(q.tool)return "";
    if(q.staff)return guide(staff(q.staff),"Toca la nota para oírla. Cuenta las líneas desde abajo.");
    if(q.board)return guide(`<b class="et-cue">${esc(q.cue)}</b>${board(q.board)}`,q.board.source?
      "Toca el punto para oírlo. Luego elige el traste del otro instrumento.":
      q.board.fret===0?"Toca el punto para escuchar la cuerda al aire.":"Toca el punto para escuchar la nota de ese traste.");
    if(q.glyph){
      const glyph=q.glyph.endsWith("·")?q.glyph.slice(0,-1)+' <i class="et-dot"></i>':q.glyph;
      return guide(`<div class="et-glyph">${glyph}</div>`,
        spec.index===3?"Mira la forma del silencio. El pulso sigue mientras callas.":"Fíjate en el óvalo, la plica, los corchetes y el puntillo.");
    }
    if(q.fretMove){
      const {start,dir}=q.fretMove;
      return guide(`<div class="et-fretline">${Array.from({length:9},(_,i)=>`<span class="${i===4?"here":""}">${start-4+i}</span>`).join("")}</div>`,
        `Parte del ${start} y mueve un traste por semitono hacia la ${dir>0?"derecha →":"izquierda ←"}.`);
    }
    if(q.cue&&spec.topic==="intervals"){
      const [a,b]=q.cue.split(" · ");
      return guide(strip([a,"→",b]),"Cuenta los nombres desde la primera nota hasta la última. Después revisa las alteraciones.");
    }
    if(q.cue&&spec.key==="notes.2")return guide(strip(q.cue.split(" · ")),"Cambia cada letra por su nombre en español. Mantén el orden.");
    if(q.cue&&spec.key==="chords.2")return guide(strip(q.cue.split(" · ")),"Elige un acorde para cada posición. Puedes repetirlo.");
    if(q.cue&&spec.key==="voice.0")return guide(strip(q.cue.split(" · ")),"Toca una sílaba por cada nota, de izquierda a derecha.");
    if(q.cue&&spec.key==="scale.3")return guide(strip(q.cue.split(" · ")),"Usa la misma posición en la nueva escala. Do pasa a Sol.");
    if(q.cue&&spec.topic==="chords")return `<div class="et-cue">${esc(q.cue)}</div>`;
    if(spec.key==="tones.1")return guide(strip(["← ½ tono","Nota","½ tono →"]),"Cada semitono es un paso. El centro representa la nota natural.");
    if(spec.key==="voice.2"&&q.sound)return guide(strip(["Acorde","Pausa","Voz"]),"Escucha con atención la primera nota después de la pausa.");
    if(q.cue)return `<div class="et-cue">${esc(q.cue)}</div>`;
    return "";
  }
  // Pequeños modelos opcionales para comparar oído, distancia y duración.
  function references(q,spec){
    if(!q.sound||q.compare||q.tool)return [];
    if(spec.key==="intervals.3"){
      return q.choices.map(c=>{
        const d=A.INTERVALS.find(iv=>iv[1]===c)[2];
        const m=q.sound[0].notes[0],upper=m+d*(q.sound[1]?.notes[0]<m?-1:1);
        return [c,[pitchName(m),pitchName(upper)],q.sound.length===1?[R.sound([m,upper],2)]:R.seq([m,upper])];
      });
    }
    if(spec.key==="scale.2"){
      const ends={"Do mayor":[65,67,69,71,72],"La menor natural":[62,64,65,67,69],"La menor armónica":[62,64,65,68,69]};
      return q.choices.map(c=>[c,ends[c].map(R.name).map(n=>n.slice(0,-1)),R.seq(ends[c])]);
    }
    if(spec.key==="rhythm.4"){
      return [2,3,4,6].map(n=>{
        const beats=Array.from({length:n},(_,i)=>({notes:[],beats:n===6?1/3:.65,hit:true,accent:i===0}));
        return [n===6?"6/8":n+"/4",beats.map((_,i)=>String(i+1)),beats];
      });
    }
    if(spec.key==="voice.2")return [60,64,67].map(m=>[pitchName(m),[pitchName(m)],[R.sound(m,1.5)]]);
    if(spec.key==="voice.1"&&q.metronome)return [[.5,"Corchea","½"],[1,"Negra","1"],[2,"Blanca","2"]].map(
      ([d,name,n])=>[name,[n],Array.from({length:2/d},()=>R.sound(60,d))]);
    return [];
  }
  function refHtml(refs){
    if(!refs.length)return "";
    return `<details class="et-refs"><summary>Comparar ejemplos con sonido</summary>${refs.map(([label,marks],i)=>
      `<div data-ref="${i}">${btn("ref"+i,`▶ ${esc(label)}`,"et-play")}${strip(marks)}</div>`).join("")}</details>`;
  }

  function profile(){
    let session;
    try{session=root.appCorusV38LeerSesion?.()}catch(_){}
    const u=session?.usuario;
    if(!u)return "local";
    const user=u.idUsuario||u.idMiembro||u.idIntegrante||u.email||u.correo||u.nombre;
    if(!user)return null;
    // El identificador evita guardar el correo o las credenciales junto al historial.
    let id=2166136261;
    for(const c of JSON.stringify([session.idCoroActual||u.idCoro,String(user).trim().toLowerCase()]))
      id=Math.imul(id^c.charCodeAt(0),16777619);
    return (id>>>0).toString(36);
  }
  function history(){
    const who=profile(),key=`appcorus_practica_v1_${who}`;
    let data={stats:{},sessions:[],metrics:{}},local=!!who;
    try{
      const saved=local&&JSON.parse(root.localStorage.getItem(key));
      if(saved?.stats&&saved.metrics&&Array.isArray(saved.sessions))data=saved;
    }catch(_){local=false}
    return {data,label:()=>local?"Progreso guardado en este navegador.":"El progreso solo durará esta sesión.",
      write(){
        if(!local||who!==profile()){local=false;return}
        try{root.localStorage.setItem(key,JSON.stringify(data))}catch(_){local=false}
      }};
  }
  const topicTitle=key=>topics.find(t=>t.id===key).title;
  let cancelMedia=()=>{};
  function stop(){
    cancelMedia();
    cancelMedia=()=>{};
    A.stop();
  }
  root.addEventListener("pagehide",stop);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});

  function mount(host,options={}) {

    stop();
    const store=history(), {stats,metrics,sessions}=store.data;
    const G=root.AppCorusGuia, focus=options.focus;
    const previous=root.AppCorusExplora3961.summary().last;
    const suggested=previous||{id:"notes",concept:0};
    const current=topics.find(t=>t.id===suggested.id).concepts[suggested.concept];
    let slow=false;
    let mode,rounds,index,spec,q,level,answers,heard,results,graded,locked;
    let samples=[],refs=[];
    let register=0, selection=[], count=5;
    const $=s=>host.querySelector(s);
    const button=id=>$(`[data-go="${id}"]`);
    const on=(id,cb)=>{const b=button(id);if(b)b.onclick=cb};
    const pending=()=>R.plan("review",stats);
    const total=()=>Object.values(stats).reduce((s,x)=>({n:s.n+x.n,ok:s.ok+x.ok}),{n:0,ok:0});
    function screen(html,scroll=true) {
      stop();
      host.innerHTML=`<section class="et" aria-label="Entrenamiento musical">${html}</section>`;
      const heading=$("h3");
      if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
      if(scroll)host.scrollIntoView({block:"start",behavior:"instant"});
      on("home",()=>home(true));on("goBack",options.back);
    }
    const bar=title=>`<div class="et-line">${options.back?btn("goBack","‹ "+esc(options.backLabel),"et-link"):btn("home","‹ Entrenamiento","et-link")}<span>${title}</span></div>`;

    const allActivities=topics.reduce((n,t)=>n+t.concepts.length,0);
    const byTopic=t=>{
      const rows=t.concepts.map((_,i)=>R.progress(stats,t.id+"."+i));
      return rows.reduce((a,v)=>({n:a.n+v.n,ok:a.ok+v.ok,seen:a.seen+Number(v.n>0)}),{n:0,ok:0,seen:0});
    };
    function summary(detail=false){
      const {ok,n}=total(), seen=topics.reduce((s,t)=>s+byTopic(t).seen,0);
      const inside=`<span class="et-dash-top"><b>Mi progreso</b>${detail?"":`<span>Ver detalle ${chevron}</span>`}</span>
        <span class="et-dash-mid">${meterRing(ok,n)}<span>${n?`<strong>${ok} de ${n}</strong><small>Aciertos al primer intento</small>`:`<strong>Tu primer reto</strong><small>Elige cómo practicar</small>`}</span></span>
        ${buddy()}<span class="et-coverage"><span><b>${seen} de ${allActivities}</b> actividades practicadas</span>
        <span class="et-track"><span style="width:${100*seen/allActivities}%"></span></span></span>`;
      return detail?`<div class="et-dash">${inside}</div>`:btn("stats",inside,"et-dash");
    }
    const dateKey=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join("-");
    const practiceDates=new Set([...(Array.isArray(store.data.dates)?store.data.dates:[]),...sessions.map(s=>dateKey(new Date(s.at)))]);
    function markDate(){
      practiceDates.add(dateKey(new Date()));
      store.data.dates=Array.from(practiceDates).slice(-35);
    }
    function week(){
      const dates=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i-6);return d});
      return `<div class="et-week"><h4>Últimos 7 días</h4><div>${dates.map((d,i)=>{
        const used=practiceDates.has(dateKey(d));
        return `<span class="${used?"active":""}" aria-label="${d.toLocaleDateString("es-MX")}, ${used?"con práctica":"sin registro"}">
          <small>${i===6?"Hoy":["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"][d.getDay()]}</small><b>${used?"✓":d.getDate()}</b></span>`;
      }).join("")}</div></div>`;
    }
    function reviewLink(){
      const n=pending().length;
      return n?btn("review",`${sticker("review")}<span><b>Reforzar mis errores</b><small>${n} ${n===1?"reto pendiente":"retos pendientes"}</small></span>${chevron}`,"et-route et-review",`style="${palette("review")}"`):"";
    }
    function topicList(){
      return `<div class="et-stats">${topics.map(t=>{
        const a=byTopic(t), kind=topicMode[t.id];
        return btn("topic-"+t.id,`<span class="et-topic-art">${sticker(kind)}</span><span class="et-topic-info"><b>${esc(t.title)}</b>
          <small>${a.n?`${a.ok} de ${a.n} al primer intento`:"Sin practicar"}</small>
          <span class="et-track"><span style="width:${a.n?100*a.ok/a.n:0}%"></span></span></span>
          <strong>${a.n?pct(a.ok,a.n):"—"}</strong>${chevron}`,"et-topic",`style="${palette(kind)}" aria-label="Practicar ${esc(t.title)}. ${a.ok} de ${a.n} al primer intento"`); 
      }).join("")}</div>`;
    }
    function setupTopics(){
      for(const t of topics)on("topic-"+t.id,()=>{
        mode="topic";rounds=R.plan("free",stats,[t.id],5);index=0;results=[];next();
      });
    }
    let panel="skills";
    function home(scroll=false){
      const subtitle={ear:"Compara sonidos",rhythm:"Marca el pulso",read:"Lee las notas",build:"Toca las teclas",voice:"Canta una nota",free:"Elige tus temas"};
      screen(`<div class="et-line et-welcome"><h3>Entrenamiento</h3>${btn("example","▷ Ver ejemplo","et-help",'aria-label="Probar un ejemplo sin puntos"')}</div>
        ${options.practice?btn("guided",`${sticker(topicMode[suggested.id])}<span><b>${esc(current.title)}</b><small>${previous?"Tu última actividad":"Empieza aquí"} · 3 retos guiados</small></span>${chevron}`,"et-route",`style="${palette(topicMode[suggested.id])}"`):""}
        ${summary()}${reviewLink()}
        <h4 class="et-section">¿Qué quieres practicar?</h4>
        <div class="et-tabs">${btn("skills","Por habilidad","",'aria-pressed="true"')}${btn("topics","Por tema","",'aria-pressed="false"')}</div>
        <div class="et-pane" data-panel="skills">
          ${btn("mixed",`${sticker("mixed")}<span><b>Desafío musical</b><small>8 retos de los 8 temas</small></span><span class="et-launch">${icon("M7 4l12 8-12 8z")}</span>`,"et-route et-major",`style="${palette("mixed")}"`)}
          <div class="et-modes">${Object.entries(modes).map(([k,[title]])=>btn(k,
            `${sticker(k)}<span><b>${title}</b><small>${subtitle[k]}</small></span>`,"et-mode",`style="${palette(k)}"`)).join("")}</div>
        </div>
        <div class="et-pane" data-panel="topics" hidden><p class="et-note">Toca un tema para hacer 5 retos. El porcentaje indica tus aciertos al primer intento.</p>${topicList()}</div>
        <div class="et-end">${btn("prep","Preparación vocal &nbsp; ›","et-link")}<small>Respiración y calentamiento</small></div>`,scroll);
      function show(k){
        panel=k;
        for(const t of ["skills","topics"]){
          button(t).setAttribute("aria-pressed",String(k===t));
          $(`[data-panel="${t}"]`).hidden=k!==t;
        }
      }
      show(panel);
      on("guided",()=>options.practice(suggested.id,suggested.concept));
      on("skills",()=>show("skills"));on("topics",()=>show("topics"));setupTopics();
      on("stats",progress);on("example",()=>example());on("prep",()=>{stop();options.prepare()});
      for(const k of ["mixed","review",...Object.keys(modes)])on(k,()=>k==="free"?free():start(k));
    }
    function free(){
      screen(`${bar("Práctica libre")}<h3>Elige qué practicar</h3>
        <div class="et-picks">${topics.map(t=>btn(t.id,esc(t.title),"",`aria-pressed="${selection.includes(t.id)}"`)).join("")}</div>
        <h4>Retos por sesión</h4><div class="et-row">${[5,8,12].map(n=>btn(n,n,"",`aria-pressed="${n===count}"`)).join("")}</div>
        ${btn("begin","Comenzar práctica","et-primary",selection.length?"":"disabled")}`);
      for(const t of topics)on(t.id,()=>{
        selection=selection.includes(t.id)?selection.filter(x=>x!==t.id):[...selection,t.id];
        button(t.id).setAttribute("aria-pressed",String(selection.includes(t.id)));
        button("begin").disabled=!selection.length;
      });
      for(const n of [5,8,12])on(n,()=>{
        count=n;
        for(const b of [5,8,12])button(b).setAttribute("aria-pressed",String(count===b));
      });
      on("begin",()=>start("free"));
    }

    function progress(){
      const miss=pending();
      screen(`${bar("Resultados")}${summary(true)}
        ${week()}${reviewLink()}
        <h4>Resultados por tema</h4><p class="et-note">Elige un tema para practicar 5 retos.</p>
        ${topicList()}
        ${["rhythm","voice"].filter(k=>metrics[k]).map(k=>`<p>${k==="rhythm"?"Golpes a tiempo":"Notas afinadas"} · ${metrics[k].ok}/${metrics[k].n}</p>`).join("")}
        ${miss.length?`<details class="et-refs"><summary>¿Qué necesito reforzar?</summary><ul>${miss.map(s=>`<li>${esc(s.title)}</li>`).join("")}</ul></details>`:""}
        ${sessions.length?`<h4>Sesiones recientes</h4>${sessions.map(s=>`<div class="et-line et-session"><small>${new Date(s.at).toLocaleDateString("es-MX")} · ${esc(s.title)}</small><b>${Number(s.ok)}/${Number(s.n)}</b></div>`).join("")}`:""}
        <p class="et-note">${store.label()}</p>
        ${btn("mixed","Comenzar desafío","et-primary")}`);
      setupTopics();on("review",()=>start("review"));on("mixed",()=>start("mixed"));
    }
    function start(k,first){
      mode=k;
      rounds=R.plan(k,stats,selection,k==="free"?count:k==="voice"?3:5);
      if(!rounds.length){home();return}
      if(first)rounds=[first,...rounds.filter(r=>r!==first)].slice(0,rounds.length);
      index=0;results=[];
      next();
    }
    function focused(){
      const pool=R.bank.filter(x=>x.topic===focus.topic&&x.index===focus.index);
      if(!pool.length){home();return}
      pool.sort((a,b)=>Number(a.mode==="voice")-Number(b.mode==="voice")||Number(b.mode==="ear")-Number(a.mode==="ear"));
      mode=focus.material?"tool":"focused";
      rounds=Array.from({length:3},(_,i)=>pool[i%pool.length]);
      index=0;results=[];next();
    }
    function next(){
      spec=rounds[index];
      level=R.levelFor(stats,spec.key);
      if(mode==="tool"){
        spec={...spec,mode:"ear",title:focus.material.title};
        q=focus.material.make(index);
      }else q=spec.make(level,mode==="focused"&&spec.topic==="instrument"?focus.instrument:undefined);
      graded=false;
      exercise();
    }

    // Se puede explorar este ejemplo, incluso con errores, sin afectar el historial.
    function example(arpeggio){
      mode="demo";index=0;results=[];
      spec=R.bank.find(s=>s.key==="chords.0"&&s.mode==="ear");
      rounds=[spec];level=0;graded=false;
      q=spec.make(0,true,arpeggio);
      exercise();
    }

    // ¿En qué posición suena la nota? Las teclas reproducen la altura elegida.
    const names=["Do","Re","Mi","Fa","Sol","La","Si"];
    const pianoOffsets=[0,2,4,5,7,9,11];
    function semitone(v){
      const d=names.findIndex(n=>v.startsWith(n));
      return pianoOffsets[d]+(v.includes("♭")?-1:v.includes("♯")?1:0);
    }

    function usesKeys(){
      return !q.tool&&!q.targets&&!q.tap&&q.choices.every(v=>/^(Do|Re|Mi|Fa|Sol|La|Si)(♭|♯)?$/.test(v))
        &&(names.every(n=>q.choices.includes(n))||spec.topic==="voice"&&spec.mode==="ear");
    }
    function keys(){
      const layout=new Map(q.choices.map((v,i)=>[semitone(v),i]));
      const short=spec.topic==="voice",iv=Array.from({length:short?8:12},(_,i)=>i);
      return `<div class="et-choices et-keyboard ${short?"short":""}" role="group" aria-label="Teclado de respuestas">${iv.map(n=>{
        const white=pianoOffsets.includes(n),ix=layout.get(n);
        const pos=white?pianoOffsets.indexOf(n):pianoOffsets.indexOf(n-1)+1;
        const attr=`style="--i:${pos}"`;
        if(ix===undefined)return `<span aria-hidden="true" class="${white?"et-white":"et-black"} et-unused" ${attr}></span>`;
        return btn("answer"+ix,`<span>${esc(q.choices[ix])}</span>`,white?"et-white":"et-black",attr);
      }).join("")}</div>`;
    }
    function responseEvents(value,i){
      if(q.tool)return [q.options[q.choices.indexOf(value)]];
      const pos=q.slots?q.slots.map((v,j)=>v===null?j:-1).filter(x=>x>=0)[i]:i;
      if(usesKeys()){
        if(spec.key==="voice.2")return [R.sound(60+semitone(value),1.5)];
        const pitch=60+semitone(value),aim=q.solution?.[pos]?.notes[0]??60;
        const midi=spec.topic==="voice"||spec.key==="notes.2"?pitch:pitch+12*Math.round((aim-pitch)/12);
        return [R.sound(midi,q.sound?.[pos]?.beats||1)];
      }
      if(spec.key==="notes.2"){
        const b=60+semitone(value.slice(0,-1));
        return [R.sound([b,b+3,b+7],1.4)];
      }
      if(spec.key==="chords.2"){
        const b={C:60,F:65,G:67}[value];return [R.sound([b,b+4,b+7],1.5)];
      }
      if(spec.key==="voice.0")return [R.sound(60+pianoOffsets[q.choices.indexOf(value)])];
      if(spec.key==="voice.1"&&q.metronome)return [R.sound(q.sound[i].notes,{Corchea:.5,Negra:1,Blanca:2}[value])];
      if(spec.topic==="intervals"&&!q.compare){
        const iv=A.INTERVALS.find(row=>row[1]===value);
        if(!iv)return [];
        const ev=q.sound||q.solution,a=ev[0].notes[0],b=a+iv[2]*(ev.length>1&&ev[1].notes[0]<a?-1:1);
        return ev.length===1?[R.sound([a,b],2)]:R.seq([a,b]);
      }
      if(spec.key==="scale.2"&&q.sound)return refs[q.choices.indexOf(value)][2];
      if(spec.key==="rhythm.4"&&q.sound)return refs[q.choices.indexOf(value)][2];
      if(q.board?.source)return [R.sound(q.openPitch+Number(value))];
      if(q.board){
        const note=/^(Do|Re|Mi|Fa|Sol|La|Si)(♯|♭)?(\d+)$/.exec(value);
        if(note)return [R.sound(12*(Number(note[3])+1)+semitone(note[1]+(note[2]||"")))];
      }
      if(q.fretMove)return R.seq([40+q.fretMove.start,40+Number(value)]);
      if(spec.key==="tones.1"&&value.length>1)return [R.sound(60+semitone(value))];
      if(spec.key==="tones.1"&&q.natural!=null)return R.seq([q.natural+(value==="♮"?1:0),q.natural+({"♯":1,"♭":-1,"♮":0})[value]]);
      return [];
    }
    function hasPreview(){return !q.compare&&responseEvents(q.choices[0],0).length>0}
    function previewKey(value,i){
      const events=responseEvents(value,i);
      if(!events.length)return;
      stop();
      const b=button("answer"+q.choices.indexOf(value));
      b.classList.add("et-playing");
      const reset=()=>b.classList.remove("et-playing");
      A.play(events,{bpm:events.length>1||q.metronome?88:112,metronome:!!q.metronome},{done:reset,error:msg=>{reset();status(msg)}});
    }
    function lightKeys(event){
      if(!usesKeys())return;
      host.querySelectorAll(".et-keyboard button").forEach(b=>{
        const v=q.choices[Number(b.dataset.go.slice(6))];
        b.classList.toggle("lit",!!event?.notes.some(m=>m%12===semitone(v)));
      });
    }
    function answerPlayback(){
      const events=[],mapping=[];
      function push(ev,index){events.push(ev);mapping.push(index)}
      if(q.slots){
        let j=0;
        for(let i=0;i<q.slots.length;i++){
          if(q.slots[i]!==null)push(q.solution[i],i);
          else if(j<answers.length){push(responseEvents(answers[j],j)[0],i);j++}
          else break;
        }
      }else answers.forEach((v,i)=>responseEvents(v,i).forEach(ev=>push(ev,i)));
      play(button("mine"),events,null,{metronome:!!q.metronome},i=>{
        walk($(".et-slots"),i<0?-1:mapping[i]);
        lightKeys(events[i]);
      });
    }
    function fretKeys(){
      return `<div class="et-choices et-neck" role="group" aria-label="Selecciona el traste">${
        q.choices.map((v,i)=>btn("answer"+i,`<span>${esc(v)}</span>`,v==="0"?"et-open":"")).join("")
      }</div>`;
    }
    function miniChart(i){
      if(!q.compare)return "";
      if(q.compare==="quality")return `<span class="et-color-note" aria-hidden="true">${pitchName(samples[i][2][0].notes[1])}</span>`;
      const count=samples[i][2].flatMap(e=>e.notes).length;
      const single=q.compare==="entry"&&i===1;
      const ys=q.compare==="height"?[[25,9],[17,17],[9,25]][i]:single?[26,16,6]:Array.from({length:count},(_,k)=>count===3?26-10*k:24-14*k);
      return `<svg viewBox="0 0 52 32" class="et-mini" aria-hidden="true">${ys.slice(0,count).map((y,k)=>{
        const x=single?26:count===3?8+k*18:13+k*26;
        return `<rect x="${x-7}" y="${y-4}" width="14" height="8" rx="4" fill="currentColor"/>`;
      }).join("")}</svg>`;
    }
    function choicePanel(labels){
      if(usesKeys())return keys();
      if(q.board?.source||q.fretMove)return fretKeys();
      const kind=q.compare?"compare":spec.key==="voice.1"&&q.metronome?"et-val":"";
      return `<div class="et-choices ${labels.some(c=>c.length>7)?"long":""} ${kind}">${labels.map((c,i)=>{
        const shape=kind==="et-val"?`<span class="et-glyph">${["𝅘𝅥𝅮","𝅘𝅥","𝅗𝅥"][i]}</span>`:miniChart(i);
        return btn("answer"+i,shape+`<span>${esc(c)}</span>`,"",q.sound?"disabled":"");
      }).join("")}</div>`;
    }
    function headway(){
      const max=rounds.length;
      const parts=rounds.map((s,i)=>{
        const r=results[i];
        return `<span class="${r?r.skip?"pass":r.ok?"win":"miss":index===i?"here":""}">${r?r.skip?"–":r.ok?"✓":"×":""}</span>`;
      });
      return `<div class="et-path" role="img" aria-label="Reto ${index+1} de ${max} · ${results.filter(x=>x.ok).length} aciertos">${parts.join("")}</div>`;
    }
    function celebrate(ok,repeated){
      let run=0;
      for(let j=results.length-1;j>=0&&results[j].ok;j--)run++;
      const caption=ok?(!repeated&&run>=2?`${run} aciertos seguidos`:"¡Lo lograste!"):"Mira la respuesta";
      return `<div class="et-prize">${ok?sticker("mixed"):buddy(false)}<span>${caption}</span>${ok?`<span class="et-sparks" aria-hidden="true">${Array.from({length:8},(_,i)=>`<i style="--n:${i}"></i>`).join("")}</span>`:""}</div>`;
    }
    function meterGame(){
      return `<div class="et-compose">
        <div class="et-score" aria-label="Compás de ${q.cue}"><b>${q.cue}</b><div class="et-written"></div></div>
        <div class="et-line">${btn("less","−","",'aria-label="Quitar una figura" disabled')}<b class="et-added" aria-live="polite"></b>${btn("more","+","",'aria-label="Añadir una figura"')}</div>
        <p class="et-note">Usa + para añadir ${q.meter===6?"corcheas":"negras"} y − para quitar la última.</p>
        ${btn("pattern","▶ Escuchar mi compás","et-play")}
        </div>${btn("check","Comprobar","et-primary","disabled")}`;
    }
    function setupMeter(){
      let added=0;
      const symbol=q.meter===6?"𝅘𝅥𝅮":"𝅘𝅥";
      const draw=()=>{
        $(".et-written").innerHTML=Array.from({length:q.filled+added},(_,i)=>`<span data-event="${i}" class="et-glyph ${i>=q.filled?"new":""}">${symbol}</span>`).join("");
        $(".et-added").textContent=added===1?"1 figura añadida":`${added} figuras añadidas`;
        button("less").disabled=added===0;
        button("more").disabled=added>=6;
        button("check").disabled=added===0;
      };
      on("more",()=>{if(locked||added>=6)return;stop();added++;draw();A.play([{notes:[],beats:.25,hit:true}],{},{error:status})});
      on("less",()=>{if(!locked&&added){stop();added--;draw()}});
      on("pattern",()=>play(button("pattern"),Array.from({length:q.filled+added},(_,i)=>({notes:[],beats:q.meter===6?.42:.8,hit:true,accent:i===0||q.meter===6&&i===3})),null,{},i=>walk($(".et-written"),i)));
      on("check",()=>{
        answers=[String(added)];
        finish(answers[0]===q.answer[0],`Añadiste ${added}. Tu compás tiene ${q.filled+added} ${q.meter===6?"corcheas":"negras"}.`);
        host.querySelectorAll(".et-written span").forEach((s,i)=>s.classList.add(i<q.meter?"done":"wrong"));
        for(let i=q.filled+added;i<q.meter;i++)$(".et-written").insertAdjacentHTML("beforeend",`<span class="et-glyph needed">${symbol}</span>`);
      });
      draw();
    }
    function exercise(){
      answers=[];heard=false;locked=false;
      samples=comparisons(q);refs=references(q,spec);
      const demo=mode==="demo", name=demo?"Ejemplo sin puntos":`${modes[spec.mode][0]} · ${index+1} de ${rounds.length}`;
      const extra=q.meter?meterGame():q.tap?tapHtml():q.targets?voiceHtml():choiceHtml();
      screen(`${bar(name)}
        ${demo?"":headway()}
        ${mode==="focused"||mode==="tool"?`<small class="mg-context">${esc(spec.title)}${mode==="tool"?" · Sin puntos":""}</small>`:""}
        <div class="et-question" style="${palette(spec.mode)}">${sticker(spec.mode)}<h3>${esc(q.meter?"Completa el compás de "+q.cue:q.prompt)}</h3></div>
        ${!demo&&G?`<details class="mg-extra"><summary>¿Cómo lo hago?</summary><p>${esc(q.tool?focus.material.explain:G.guide(spec.topic,spec.index).cue)}</p>
          ${q.sound||q.solution||q.targets?btn("slower",slow?"✓ Audio lento":"Audio lento","mg-speed",`aria-pressed="${slow}"`):""}
          ${options.lesson?btn("explain","Ver explicación","et-link"):""}</details>`:""}
        ${q.meter?"":diagram(q,spec)}
        ${extra}<p class="et-status" role="status"></p>
        <div class="et-feedback" tabindex="-1" hidden></div>
        ${!demo&&(q.targets||q.sound||q.tap)?btn("skip","Omitir sin puntuar","et-link"):""}`);
      on("slower",()=>{stop();slow=!slow;button("slower").setAttribute("aria-pressed",String(slow));button("slower").textContent=slow?"✓ Audio lento":"Audio lento"});
      on("explain",()=>options.lesson(spec.topic,spec.index));
      on("skip",()=>{if(!graded)results.push({skip:true});advance()});
      if(q.meter)setupMeter();
      else if(q.tap)setupTap();
      else if(q.targets)setupVoice();
      else setupChoices();
    }

    // Reproduce el material visible. En una serie incompleta solo se da la nota inicial.
    function visibleModel(){
      if(q.sound)return null;
      if(q.example)return [q.exampleLabel,q.example];
      if(q.slots)return ["Oír la nota de partida",[q.solution[0]]];
      if(q.board)return ["Oír la posición marcada",q.solution];
      if(q.fretMove)return ["Oír el traste inicial",[R.sound(40+q.fretMove.start)]];
      if(q.staff)return ["Escuchar el pentagrama",q.solution];
      if(q.natural!=null)return ["Oír la nota inicial",[R.sound(q.natural+(q.prompt.includes("cancelar")?1:0))]];
      if(spec.key==="notes.2")return [q.answer[0].endsWith("m")?"Escuchar los acordes":"Escuchar las notas",q.solution];
      if(spec.topic==="intervals"||spec.key==="voice.0")return ["Escuchar las notas",q.solution];
      if(spec.key==="chords.2")return ["Escuchar el acompañamiento",q.solution];
      if(spec.topic==="chords")return ["Oír el acorde",[q.solution.at(-1)]];
      return null;
    }
    function choiceHtml(){
      const many=q.answer.length>1, compare=samples.length>0;
      const question="Elige lo que escuchaste",preview=hasPreview();
      const source=visibleModel();
      const model=source?btn("written","▶ "+source[0],"et-play"):"";
      const cta=many?(q.slots?"Completa las casillas marcadas":`Toca ${q.answer.length} opciones en orden`):"Elige una respuesta";
      const directions=compare?`${step(1,"Mira y escucha los ejemplos")}${sampleHtml(samples)}`:refHtml(refs);
      const showNotes=mode==="demo"||q.tool;
      const follow=showNotes?`<div class="et-demo-notes">${strip(q.tool?q.sound.map((_,i)=>String(i+1)):q.sound.flatMap(e=>e.notes).map(pitchName))}</div>`:"";
      const listening=q.sound?`${step(compare?2:1,q.tool?"Cuenta los sonidos con la guía":showNotes?"Mira cómo se iluminan las notas":compare?"Compara el reto con los ejemplos":"Escucha hasta el final")}${follow}${btn("play","▶ Escuchar el reto","et-primary et-challenge")}`:"";
      const answerPrompt=q.sound?step(compare?3:2,compare?question:cta):"";
      const labels=q.compare==="entry"?samples.map(([label])=>label):q.choices;
      return `${model}${directions}${listening}${answerPrompt}
        ${many?`<div class="et-slots" aria-live="polite"></div>
          <div class="et-line"><small class="et-order"></small>${btn("undo","↶ Deshacer","et-link","disabled")}</div>`:""}
        ${preview&&!many?'<p class="et-note">Toca una opción para escucharla. Puedes cambiarla antes de comprobar.</p>':""}
        ${choicePanel(labels)}
        ${preview?btn("mine","▶ Escuchar mi respuesta","et-play","disabled"):""}
        ${many||preview?btn("check","Comprobar","et-primary","disabled"):""}`;
    }
    const status=text=>{const e=$(".et-status");if(e)e.textContent=text};
    function play(b,events,after,opts={},highlight=()=>{}){
      if(b.dataset.playing){A.stop();return}
      stop();
      status("");
      const original=b.innerHTML;
      b.dataset.playing="1";b.textContent="■ Detener";
      const reset=()=>{delete b.dataset.playing;b.innerHTML=original;highlight(-1)};
      A.play(events,{bpm:slow?56:88,...opts},{
        step(_event,i){if(b.isConnected)highlight(i)},
        done(ok){reset();if(ok&&b.isConnected)after?.()},
        error(message){reset();status(message)}
      });
    }
    function followAnswer(node,i,events=q.sound){
      if(q.compare!=="quality"||i<0||events[i]?.notes.length!==1){walk(node,i<0?-1:q.compare==="quality"?0:i);return}
      node.classList.add("sounding");
      node.querySelectorAll("[data-event]").forEach(span=>span.classList.toggle("sounding",span.textContent===pitchName(events[i].notes[0])));
    }
    function setupChoices(){
      const many=q.answer.length>1, compare=samples.length>0;
      const item=i=>$(`[data-sample="${i}"]`);
      samples.forEach(([,,events],i)=>{
        const card=item(i);
        card.onclick=e=>{if(!e.target.closest("button"))button("sample"+i).click()};
        const preview=q.compare==="quality"&&q.sound.length>1?[...R.seq(events[0].notes),...events]:events;
        on("sample"+i,()=>play(button("sample"+i),preview,()=>{
          item(i).classList.add("played");
          button("sample"+i).innerHTML="↻ Repetir";
          if(!locked)draw();
        },{},n=>{followAnswer(card,n,preview);if(!locked)stageIndicator(n>=0?1:0)}));
      });
      refs.forEach(([,marks,events],i)=>{
        on("ref"+i,()=>play(button("ref"+i),events,null,{metronome:!!q.metronome},
          n=>{
            const node=$(`[data-ref="${i}"]`);walk(node,n<0?-1:n%marks.length);
            if(events[n]?.notes.length>1)node.querySelectorAll("[data-event]").forEach(b=>b.classList.add("sounding"));
          }));
      });
      if($(".et-refs"))$(".et-refs").ontoggle=e=>{if(!e.target.open)stop()};
      const preview=hasPreview();
      on("mine",answerPlayback);
      if(button("written")){
        const [,events]=visibleModel();
        const cells=[...host.querySelectorAll(".et-guide .et-strip [data-event]")].filter(x=>x.textContent!=="→"&&spec.key!=="tones.1");
        const mark=i=>{
          cells.forEach((b,j)=>b.classList.toggle("sounding",i===j));
          host.querySelectorAll("[data-pitch]").forEach(b=>b.classList.toggle("sounding",Number(b.dataset.pitch)===i));
          if(q.slots)walk($(".et-slots"),i);
          if(q.glyph)$(".et-guide .et-glyph")?.classList.toggle("sounding",i>=0);
        };
        cells.forEach((b,i)=>{
          if(!events[i])return;
          b.setAttribute("role","button");b.tabIndex=0;b.setAttribute("aria-label","Escuchar "+b.textContent);
          b.onclick=()=>{stop();mark(i);A.play([events[i]],{bpm:88},{done:()=>mark(-1),error:m=>{mark(-1);status(m)}})};
          b.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();b.click()}};
        });
        on("written",()=>play(button("written"),events,null,{metronome:!!q.glyph},mark));
      }
      let replaceAt=-1;
      function draw(){
        const ready=!q.sound||heard;
        if(many){
          let i=0;
          const roles=spec.topic==="chords"&&spec.index<2?["Fundamental","Tercera","Quinta"]:null;
          const slots=$(".et-slots");
          slots.classList.toggle("et-triad",!!roles);
          slots.innerHTML=(q.slots||q.answer.map(()=>null)).map((x,k)=>{
            if(x!==null)return `<span data-event="${k}">${esc(x)}</span>`;
            const ix=i++,value=answers[ix];
            return `<b data-slot="${ix}" data-event="${k}" class="${ix===(replaceAt>=0?replaceAt:answers.length)?"current":""}">
              ${roles?`<small>${roles[ix]}</small>`:""}${value!=null?esc(value):"?"}</b>`;
          }).join("");
          slots.querySelectorAll("[data-slot]").forEach(cell=>{
            const i=Number(cell.dataset.slot);
            if(i>=answers.length)return;
            cell.tabIndex=0;cell.setAttribute("role","button");
            cell.setAttribute("aria-label","Cambiar "+answers[i]+", posición "+(i+1));
            cell.onclick=()=>{if(locked)return;replaceAt=replaceAt===i?-1:i;draw()};
            cell.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();cell.click()}};
          });
          $(".et-order").textContent=replaceAt>=0?"Elige un reemplazo":answers.length===q.answer.length?"Toca una casilla para cambiarla":
            q.sound&&!ready?"Escucha hasta el final para responder":`${usesKeys()?"Toca la tecla":"Elige la opción"} ${answers.length+1} de ${q.answer.length}`;
          button("undo").disabled=!answers.length;
          button("check").disabled=answers.length!==q.answer.length||replaceAt>=0;
        }
        q.choices.forEach((c,i)=>button("answer"+i).disabled=!ready||(many&&replaceAt<0&&answers.length===q.answer.length));
        if(preview){
          button("mine").disabled=!answers.length;
          if(!many)button("check").disabled=answers.length!==1;
        }
        stageIndicator();
      }
      function stageIndicator(active){
        const explored=compare&&samples.every((_,i)=>item(i).classList.contains("played"));
        const stage=active||(heard?(compare?3:2):explored?2:1);
        host.querySelectorAll("[data-stage]").forEach(x=>x.classList.toggle("current",Number(x.dataset.stage)===stage));
      }
      const evaluate=()=>finish(answers.every((a,i)=>a===q.answer[i]),`Tu respuesta · ${answers.join(" – ")}`);
      on("play",()=>{
        const replay=locked&&compare?item(q.choices.indexOf(q.answer[0])):null;
        const lights=host.querySelectorAll(".et-demo-notes [data-event]");
        const sequence=spec.key==="voice.1"?$(".et-slots"):spec.key==="voice.2"?$(".et-strip"):null;
        play(button("play"),q.sound,()=>{
          heard=true;
          button("play").innerHTML="↻ Volver a escuchar el reto";
          if(!locked)draw();
        },{metronome:!!q.metronome},n=>{
          if(!locked)stageIndicator(n>=0?(compare?2:1):0);
          if(replay)followAnswer(replay,n);
          lights.forEach((node,k)=>node.classList.toggle("sounding",n>=0&&(q.sound.length===1||k===n)));
          if(sequence)walk(sequence,spec.key==="voice.2"?Math.min(n,2):n);
        });
      });
      on("undo",()=>{stop();replaceAt=-1;answers.pop();draw()});
      on("check",evaluate);
      q.choices.forEach((c,i)=>on("answer"+i,()=>{
        if(locked||q.sound&&!heard)return;
        const slot=!many?0:replaceAt>=0?replaceAt:answers.length;
        answers[slot]=c;replaceAt=-1;
        if(!many){
          q.choices.forEach((_,j)=>button("answer"+j).setAttribute("aria-pressed",String(i===j)));
          if(!preview){evaluate();return}
        }
        draw();
        if(preview)previewKey(c,slot);
      }));
      host.querySelectorAll("[data-pitch]").forEach(note=>{
        const n=Number(note.dataset.pitch);
        const hear=()=>{const event=q.solution[n];if(!event)return;
          stop();note.classList.add("sounding");
          A.play([event],{bpm:90},{done:()=>note.classList.remove("sounding"),error:message=>{note.classList.remove("sounding");status(message)}});
        };
        note.onclick=hear;note.onkeydown=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();hear()}};
      });
      draw();
    }

    function tapHtml(){
      const t=q.tap;
      return `<div class="et-beats">${t.grid.map((g,i)=>`<div><small>${i+1}</small><span class="et-glyph">${g}</span>
        <b>${g==="𝄽"?"Pausa":g==="𝅘𝅥"?"1 toque":"2 toques"}</b></div>`).join("")}</div>
        <p class="et-tip">Escucha el ejemplo. Pulsa «Mi turno», espera cuatro clics y toca el tambor al ritmo de las figuras.</p>
        <div class="et-row">${btn("model","▶ Ver y oír","et-play")}${btn("begin","Mi turno","et-primary")}</div>
        ${btn("tap","Pulsa «Mi turno»","et-pad","disabled")}`;
    }
    function setupTap(){
      const pattern=q.tap,ms=60000/pattern.bpm,pad=button("tap");
      const tiles=[...host.querySelectorAll(".et-beats>div")];
      let running=false,zero=null,times=[],timer;
      function mark(i){tiles.forEach((e,n)=>e.classList.toggle("current",i===n))}
      function pulse(e){
        if(e.type==="keydown"&&e.code!=="Space")return;
        if(e.type==="keydown"){e.preventDefault();if(e.repeat)return}
        if(!running||zero===null)return;
        e.preventDefault();
        const at=performance.now()-zero;
        if(at< -pattern.tolerance||at>=4*ms)return;
        times.push(at);
        pad.classList.add("hit");
        clearTimeout(timer);timer=setTimeout(()=>pad.classList.remove("hit"),100);
        pad.textContent=`Golpes · ${times.length}`;
      }
      pad.onpointerdown=pulse;
      pad.onclick=e=>{if(e.detail===0)pulse(e)};
      function reset(){
        running=false;zero=null;
        document.removeEventListener("keydown",pulse);
        clearTimeout(timer);mark(-1);
        pad.disabled=true;pad.classList.remove("hit");pad.textContent="Pulsa «Mi turno»";
        button("begin").textContent="Mi turno";
        button("model").disabled=false;
        status("");
      }
      function run(){
        if(running){stop();return}
        stop();running=true;times=[];
        cancelMedia=reset;
        button("model").disabled=true;button("begin").textContent="Detener";
        document.addEventListener("keydown",pulse);
        const events=pattern.grid.map((g,i)=>({notes:[],beats:1,hit:true,accent:i===0}));
        A.play(events,{bpm:pattern.bpm,countIn:true},{
          count(n){
            if(n===1)zero=performance.now()+ms*4;
            pad.textContent=`Espera · ${n} de 4`;
            pad.disabled=true;
            status("Entra después del cuarto clic.");
          },
          beat(i){
            if(!i){zero=performance.now();pad.disabled=false;status("¡Ahora!")}
            pad.textContent=pattern.grid[i]==="𝄽"?"Pausa":pattern.grid[i]==="𝅘𝅥"?"Toca aquí":"Toca dos veces";
            mark(i);
          },
          done(ok){
            if(!ok||!running)return;
            const r=R.gradeTaps(pattern,times);
            const extra=r.extras?` · ${r.extras} fuera de lugar`:"";
            const deviation=r.error===null?"":` · Desfase medio de ${r.error} ms`;
            finish(r.ok,`${r.count}/${pattern.hits.length} golpes a tiempo${extra}${deviation}.`,{key:"rhythm",ok:r.count,n:pattern.hits.length+r.extras});
            tiles.forEach((tile,i)=>{
              const beat=r.beats[i];
              const correct=beat.extra===0&&beat.matched===beat.required;
              tile.classList.add(correct?"on-beat":"off-beat");
              tile.querySelector("b").textContent=beat.extra?"De más":!beat.required?"✓ Pausa":correct?"✓ Bien":beat.matched+"/"+beat.required;
            });
          },
          error(msg){stop();status(msg)}
        });
      }
      on("begin",run);
      on("model",async()=>{
        if(button("model").dataset.playing){stop();return}
        stop();
        const b=button("model");
        let ctx,ended=false,finalTimer;
        const frames=[];
        b.dataset.playing="1";b.textContent="Detener";
        cancelMedia=()=>{
          ended=true;
          clearTimeout(finalTimer);
          frames.forEach(clearTimeout);mark(-1);
          tiles.forEach(t=>t.classList.remove("clap"));
          ctx?.close().catch(()=>{});
          delete b.dataset.playing;b.textContent="▶ Ver y oír";
        };
        try{
          ctx=new (root.AudioContext||root.webkitAudioContext)();
          await ctx.resume();
          const res=await fetch("./assets/audio/training/clap_1.wav");
          const buf=await ctx.decodeAudioData(await res.arrayBuffer());
          if(ended)return;
          const begin=ctx.currentTime+.1;
          for(let i=0;i<4;i++)frames.push(setTimeout(()=>mark(i),100+i*ms));
          for(const hit of pattern.hits){
            const tile=tiles[Math.floor(hit)];
            frames.push(setTimeout(()=>tile.classList.add("clap"),100+hit*ms));
            frames.push(setTimeout(()=>tile.classList.remove("clap"),250+hit*ms));
            const node=ctx.createBufferSource();node.buffer=buf;
            node.connect(ctx.destination);node.start(begin+hit*ms/1000);
          }
          finalTimer=setTimeout(stop,ms*4+180);
        }catch(_){
          if(ended)return;
          stop();
          const events=pattern.hits.map((h,i)=>({notes:[],hit:true,beats:(pattern.hits[i+1]??4)-h}));
          play(b,events,null,{bpm:pattern.bpm},i=>mark(i<0?-1:Math.floor(pattern.hits[i])));
        }
      });
    }

    function voiceHtml(){
      return `<div class="et-row">${btn("low","Registro grave","",`aria-pressed="${register===-12}"`)}
        ${btn("mid","Registro medio","",`aria-pressed="${register===0}"`)}</div>
        <div class="et-slots">${q.targets.map(m=>`<b>${R.name(m+register)}</b>`).join("")}</div>
        <div class="et-tuner" hidden><div><i></i></div><small>Sube</small><b>Afinado</b><small>Baja</small></div>
        <p>Escucha primero. Después canta cada nota hasta que cambie a verde. El audio se queda en tu dispositivo y no se guarda.</p>
        ${btn("play","▶ Escuchar referencia","et-play")}
        ${btn("mic","Cantar con micrófono","et-primary","disabled")}
        ${btn("alternative","Practicar sin micrófono","et-link")}`;
    }
    function setupVoice(){
      const targets=q.targets.map(m=>m+register);
      const tiles=[...host.querySelectorAll(".et-slots>b")];
      const tolerance=[45,35,25][level];
      const ref=R.seq(targets);
      if(q.entry)ref.unshift(R.sound([60,64,67].map(m=>m+register),1.5),R.sound([],1));
      on("low",()=>{register=-12;exercise()});
      on("mid",()=>{register=0;exercise()});
      on("play",()=>play(button("play"),ref,()=>{
        heard=true;if(!locked)button("mic").disabled=false;
      },{},i=>tiles.forEach((t,k)=>t.classList.toggle("sounding",i===k+(q.entry?2:0)))));
      if(graded)button("alternative").hidden=true;
      on("alternative",()=>{
        const replacement=R.bank.find(s=>s.key===spec.key&&s.mode!=="voice");
        stop();
        rounds[index]=replacement;
        next();
      });
      const mic=button("mic");
      on("mic",async()=>{
        if(mic.dataset.active){stop();return}
        if(!heard||locked)return;
        stop();
        if(!navigator.mediaDevices?.getUserMedia||typeof root.detectarFrecuencia!=="function"){
          status("El micrófono requiere HTTPS y un navegador compatible. Puedes practicar sin él.");return;
        }
        let stream,ctx,timer,cancelled=false;
        mic.dataset.active="1";mic.textContent="Detener micrófono";
        button("play").disabled=true;
        status("Esperando permiso para usar el micrófono…");
        const closeStream=s=>s?.getTracks().forEach(track=>track.stop());
        cancelMedia=()=>{
          cancelled=true;
          clearInterval(timer);
          if($(".et-tuner"))$(".et-tuner").hidden=true;
          closeStream(stream);
          ctx?.close().catch(()=>{});
          delete mic.dataset.active;mic.textContent="Cantar con micrófono";
          button("play").disabled=false;
          status("");
        };
        try{
          ctx=new (root.AudioContext||root.webkitAudioContext)();
          await ctx.resume();
          if(cancelled)return;
          stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,autoGainControl:false,noiseSuppression:false}});
          if(cancelled){closeStream(stream);return}
          const node=ctx.createMediaStreamSource(stream),analyser=ctx.createAnalyser();
          analyser.fftSize=4096;node.connect(analyser);
          const buffer=new Float32Array(analyser.fftSize);
          let i=0,stable=0,readings=0,start=performance.now(),lastCents=0;
          const gauge=$(".et-tuner");gauge.hidden=false;
          const show=()=>{
            gauge.querySelector("i").hidden=true;
            tiles.forEach((tile,j)=>{tile.className=j<i?"done":i===j?"current":""});
            status(`Canta ${R.name(targets[i])} y lleva el punto al centro`);
          };
          show();
          timer=setInterval(()=>{
            if(!mic.isConnected||document.hidden){stop();return}
            if(performance.now()-start>7000){
              if(readings<5){stop();status("No se detectó una nota clara. Acércate al micrófono y vuelve a probar.");return}
              finish(false,`${i}/${targets.length} notas afinadas. En ${R.name(targets[i])} ${Math.abs(lastCents)<=tolerance?"sostén la nota un poco más":lastCents<0?"sube la altura":"baja la altura"}.`,
                {key:"voice",ok:i,n:i+1});return;
            }
            analyser.getFloatTimeDomainData(buffer);
            const f=root.detectarFrecuencia(buffer,ctx.sampleRate);
            if(!f){stable=0;gauge.querySelector("i").hidden=true;return}
            readings++;
            lastCents=Math.round(1200*Math.log2(f/A.hz(targets[i])));
            const good=Math.abs(lastCents)<=tolerance;
            const needle=gauge.querySelector("i");
            needle.hidden=false;
            needle.style.left=(50+Math.max(-48,Math.min(48,lastCents/tolerance*10)))+"%";
            needle.classList.toggle("in-tune",good);
            stable=good?stable+1:0;
            status(`${R.name(targets[i])} · ${good?"Mantén":lastCents<0?"Sube":"Baja"}`);
            if(stable<6)return;
            tiles[i].className="done";
            i++;stable=0;readings=0;start=performance.now();
            if(i===targets.length)finish(true,`${i}/${i} notas afinadas con margen de ±${tolerance} cents.`,{key:"voice",ok:i,n:i});
            else show();
          },65);
        }catch(_){
          if(cancelled)return;
          stop();status("No se pudo iniciar el micrófono. Revisa el permiso o elige practicar sin micrófono.");
        }
      });
    }



    function finish(ok,summary,metric){
      if(locked)return;
      locked=true;
      stop();
      const repeated=graded,demo=mode==="demo";
      const guidedTool=mode==="tool";
      if(!graded&&!demo){
        graded=true;
        results.push({ok,title:spec.title});
        if(!guidedTool){
          R.record(stats,spec,ok);markDate();
          if(metric){
            const row=metrics[metric.key]||{ok:0,n:0};
            metrics[metric.key]={ok:row.ok+metric.ok,n:row.n+metric.n};
          }
          store.write();
        }
      }
      host.querySelectorAll("[data-go]").forEach(b=>{
        if(!/^(play|model|home|goBack|explain|slower|written|mine|sample\d+|ref\d+)$/.test(b.dataset.go))b.disabled=true;
        if(["skip","alternative","check","undo","mic","begin","tap"].includes(b.dataset.go))b.hidden=true;
      });
      const single=q.answer?.length===1,correctIndex=single?q.choices.indexOf(q.answer[0]):-1;
      if(single&&!q.meter){
        const right=button("answer"+correctIndex);
        right.classList.add("right");
        right.prepend("✓ ");
        if(!ok){
          const wrong=button("answer"+q.choices.indexOf(answers[0]));
          wrong.classList.add("wrong");wrong.prepend("× ");
        }
        $(`[data-sample="${correctIndex}"]`)?.classList.add("right");
      }
      host.querySelectorAll("[data-slot]").forEach((slot,i)=>{
        slot.removeAttribute("tabindex");slot.removeAttribute("role");slot.removeAttribute("aria-label");slot.onclick=null;slot.onkeydown=null;
        const correct=answers[i]===q.answer[i];
        slot.classList.remove("current");
        slot.classList.add(correct?"done":"wrong");
        slot.insertAdjacentHTML("beforeend",`<small>${correct?"✓":"→ "+esc(q.answer[i])}</small>`);
      });
      const path=$(".et-path");
      if(path)path.outerHTML=headway();
      if($(".et-order"))$(".et-order").parentElement.hidden=true;
      const box=$(".et-feedback"), compared=samples.length>0;
      box.hidden=false;
      box.classList.toggle("good",ok);
      const isEntry=q.compare==="entry";
      const title=isEntry?`${ok?"¡Bien! ":""}${samples[correctIndex][0]} · ${esc(q.answer[0])}`:
        ok?repeated?"¡Ya te salió!":"¡Correcto!":"Vuelve a intentarlo";
      const detail=isEntry?(correctIndex===0?"Cada nota entra después de la anterior. Sigue los escalones al repetir el sonido.":"Todas las notas empiezan en el mismo momento. Fíjate en cómo se iluminan juntas."):q.detail;
      const g=!demo&&G?.guide(spec.topic,spec.index,q);
      const wrongAt=!ok&&q.answer?.length>1?q.answer.findIndex((v,i)=>answers[i]!==v):-1;
      const correction=wrongAt<0?"":`En tu respuesta ${wrongAt+1} elegiste ${answers[wrongAt]}. Busca ${q.answer[wrongAt]} y vuelve a escuchar.`;
      box.innerHTML=`${celebrate(ok,repeated)}${isEntry?`<h4>${title}</h4>`:""}
        ${isEntry?"":`<p>${esc(summary)}</p>`}
        ${!ok&&q.answer&&!isEntry?`<b>Solución · ${q.answer.map(esc).join(" – ")}</b>`:""}
        ${correction?`<p>${esc(correction)}</p>`:""}
        ${detail?`<p>${esc(detail)}</p>`:""}
        ${compared?btn("compare","▶ Ver y oír la respuesta","et-link"):""}
        ${q.solution?btn("solution","▶ Oír solución","et-link"):""}
        ${!ok&&!demo&&options.lesson?btn("lesson","Repasar explicación","et-link"):""}
        ${g&&options.tool&&!guidedTool?btn("openTool",esc(g.tool.label),"et-link"):""}
        ${repeated?`<small>Se conserva el resultado del primer intento.</small>`:""}
        <div class="et-row">${demo?btn("example","Otro ejemplo")+btn("ear","Practicar oído","et-primary"):
          (ok?"":btn("retry","Reintentar"))+btn("next",index+1===rounds.length?"Ver resultado":"Siguiente →","et-primary")}</div>`;
      on("compare",()=>{
        const card=$(`[data-sample="${correctIndex}"]`);
        card.scrollIntoView({block:"center",behavior:"instant"});
        play(button("compare"),q.sound,null,{},n=>followAnswer(card,n));
      });
      on("solution",()=>play(button("solution"),q.solution,null,{metronome:!!q.metronome},n=>{
        const slots=$(".et-slots");
        walk(slots,n);
        host.querySelectorAll("[data-pitch]").forEach(note=>note.classList.toggle("sounding",Number(note.dataset.pitch)===n));
        lightKeys(q.solution[n]);
        if(slots?.classList.contains("et-triad")&&n===3)
          slots.querySelectorAll("[data-event]").forEach(el=>el.classList.add("sounding"));
      }));
      on("retry",exercise);
      on("example",()=>example(q.sound.length===1));on("ear",()=>start("ear",spec));
      on("next",advance);
      on("lesson",()=>{stop();options.lesson(spec.topic,spec.index)});
      on("openTool",()=>options.tool(g.tool));
      box.focus({preventScroll:true});
      box.scrollIntoView({block:"nearest",behavior:"instant"});
    }
    function advance(){
      stop();
      if(++index<rounds.length){next();return}
      const n=results.filter(v=>!v.skip).length,ok=results.filter(v=>v.ok).length;
      const misses=results.filter(v=>!v.skip&&!v.ok);
      if(mode==="tool"||mode==="focused"){
        const title=mode==="tool"?focus.material.title:spec.title;
        if(n&&mode==="focused"){
          sessions.unshift({ok,n,title,at:Date.now()});sessions.splice(6);store.write();
        }
        const guidance=misses.length?"Practica a menor velocidad. Compara tu respuesta con el ejemplo antes de repetir.":n===3?"Ahora intenta repetir el ejemplo sin mirar la pantalla.":"Puedes volver a intentar los retos que omitiste.";
        screen(`${bar("Resultado")}<div class="et-result">${n===3&&ok===3?sticker("mixed"):buddy()}<h3>${esc(title)}</h3></div>
          <strong>${n?ok+" de "+n+" al primer intento":"Sin respuestas evaluadas"}</strong>
          <p>${n<3?(3-n)+" sin evaluar. ":""}${guidance}</p>
          <small>${mode==="tool"?"Práctica sin puntos":store.label()}</small>
          ${btn("closeFocus",esc(options.backLabel),"et-primary")}${btn("moreFocus","Otros 3 retos")}
          ${mode==="focused"&&options.tool?btn("howFocus",esc(G.guide(spec.topic,spec.index).tool.label),"et-link"):""}`);
        on("moreFocus",focused);on("closeFocus",options.back);
        on("howFocus",()=>options.tool(G.guide(spec.topic,spec.index).tool));return;
      }
      const title=mode==="topic"?topicTitle(spec.topic):modes[mode]?.[0]||(mode==="mixed"?"Desafío musical":"Refuerzo");
      if(n){
        sessions.unshift({ok,n,title,at:Date.now()});
        sessions.splice(6);
        store.write();
      }
      screen(`${bar(esc(title))}<div class="et-result">${n&&ok===n?sticker("mixed"):buddy()}<h3>${n?`${ok} de ${n} al primer intento`:"Sin respuestas evaluadas"}</h3></div>${summary()}
        ${n?`<progress aria-label="Aciertos" max="${n}" value="${ok}"></progress>`:""}
        <p>${n<rounds.length?`Retos omitidos sin puntuar · ${rounds.length-n}. `:""}${store.label()}</p>
        ${misses.length?`<div class="et-inset"><b>Para reforzar</b><p>${[...new Set(misses.map(m=>esc(m.title)))].join(" · ")}</p></div>`:""}
        ${pending().length?btn("review","Reforzar mis errores","et-primary"):""}
        ${mode==="review"?btn("mixed","Desafío musical"):btn("again","Nueva sesión",pending().length?"":"et-primary")}
        ${btn("homeEnd","Elegir otra práctica","et-link")}`);
      on("review",()=>start("review"));on("mixed",()=>start("mixed"));
      on("stats",progress);on("again",()=>{if(mode!=="topic"){start(mode);return}rounds=R.plan("free",stats,[spec.topic],5);index=0;results=[];next()});on("homeEnd",()=>home(true));
    }
    if(focus)focused();else home();
  }
  root.AppCorusEntrenamiento={mount,stop,art:{buddy,sticker,meterRing}};
})(window);
