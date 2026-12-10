// ======================================================
// APPCORUS V3.8.3.8 · EXPERIENCIA INICIO / CALENDARIO / BIBLIOTECA
// ======================================================
(function(){
  "use strict";
  const VERSION="3.8.3.8";
  const LAST_KEY="appcorus_ultima_actividad_v3837";
  const PREF_KEY="appcorus_biblioteca_preferencias_v3837";
  const ROUTINE_KEY="appcorus_rutina_entrenamiento_v3838";
  const ROUTINES={
    quick:{name:"Rutina rápida",minutes:5,subtitle:"Activa voz y oído cuando tienes poco tiempo.",steps:[
      {id:"breath",icon:"🫁",title:"Respiración",minutes:1,detail:"Inhala 4 tiempos, sostén 2 y suelta en 6 sin levantar hombros."},
      {id:"warmup",icon:"✨",title:"Calentamiento suave",minutes:1,detail:"Sirena cómoda, sin forzar graves ni agudos."},
      {id:"vocal",icon:"🎤",title:"Vocalización · 5 notas",minutes:2,detail:"Do–Re–Mi–Fa–Sol–Fa–Mi–Re–Do con una vocal cómoda."},
      {id:"ear",icon:"👂",title:"Afinación y oído",minutes:1,detail:"Escucha tres notas y repite el patrón."}
    ]},
    daily:{name:"Rutina de hoy",minutes:10,subtitle:"Preparación equilibrada para ensayo o práctica personal.",steps:[
      {id:"breath",icon:"🫁",title:"Respiración",minutes:1,detail:"Respira profundo y controla la salida de aire."},
      {id:"warmup",icon:"✨",title:"Calentamiento vocal",minutes:2,detail:"Sirenas y labios suaves para despertar la voz."},
      {id:"vocal",icon:"🎤",title:"Vocalización · 5 notas",minutes:3,detail:"Escala de cinco notas y Ma–Me–Mi–Mo–Mu."},
      {id:"ear",icon:"👂",title:"Afinación y oído",minutes:2,detail:"Escucha un patrón corto, memorízalo y repítelo."},
      {id:"rhythm",icon:"🥁",title:"Ritmo",minutes:1,detail:"Repite el patrón con palmas manteniendo el pulso."},
      {id:"diction",icon:"🗣️",title:"Dicción",minutes:1,detail:"Vocales claras y consonantes precisas sin tensión."}
    ]},
    full:{name:"Rutina completa",minutes:15,subtitle:"Trabajo completo de respiración, voz, oído, ritmo y dicción.",steps:[
      {id:"breath",icon:"🫁",title:"Respiración y postura",minutes:2,detail:"Alinea postura y controla la salida de aire."},
      {id:"warmup",icon:"✨",title:"Calentamiento vocal",minutes:3,detail:"Labios, sirenas y resonancia suave."},
      {id:"vocal",icon:"🎤",title:"Vocalización",minutes:4,detail:"Escalas de cinco notas y arpegios cómodos."},
      {id:"ear",icon:"👂",title:"Afinación y oído",minutes:2,detail:"Imita patrones de tres notas y sostén la afinación."},
      {id:"rhythm",icon:"🥁",title:"Ritmo y pulso",minutes:2,detail:"Palmas en 4/4 y 6/8 con silencios."},
      {id:"diction",icon:"🗣️",title:"Dicción y fraseo",minutes:2,detail:"Ma–Me–Mi–Mo–Mu y una frase cantada con claridad."}
    ]},
    mass:{name:"Antes de misa",minutes:8,subtitle:"Rutina breve para llegar listo sin cansar la voz.",steps:[
      {id:"breath",icon:"🫁",title:"Respiración tranquila",minutes:1,detail:"Respira sin tensión y estabiliza el apoyo."},
      {id:"warmup",icon:"✨",title:"Activación suave",minutes:2,detail:"Labios y sirenas cortas en registro cómodo."},
      {id:"vocal",icon:"🎤",title:"Vocalización ligera",minutes:2,detail:"Cinco notas a volumen medio, sin buscar extremos."},
      {id:"ear",icon:"👂",title:"Centro tonal",minutes:1,detail:"Escucha y repite la nota de referencia."},
      {id:"diction",icon:"🗣️",title:"Dicción",minutes:1,detail:"Repasa consonantes de textos difíciles."},
      {id:"focus",icon:"🙏",title:"Listos para cantar",minutes:1,detail:"Relaja mandíbula, hombros y recuerda escuchar al conjunto."}
    ]}
  };
  const esc = (v)=> typeof escaparHtml==="function" ? escaparHtml(String(v??"")) : String(v??"").replace(/[&<>\"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
  const norm=(v)=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const isoLocal=(d)=>{const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,"0"),day=String(d.getDate()).padStart(2,"0");return `${y}-${m}-${day}`};

  function saveActivity(type,title,detail,action){
    try{localStorage.setItem(LAST_KEY,JSON.stringify({type,title,detail,action,ts:Date.now()}));}catch(e){}
  }
  function getActivity(){try{return JSON.parse(localStorage.getItem(LAST_KEY)||"null")}catch(e){return null}}
  window.appCorusGuardarUltimaActividad=saveActivity;

  function eventDate(e){
    const h=String(e.hora||"00:00").slice(0,5);
    const iso=e.fechaISO||e.fecha||""; const d=new Date(`${iso}T${h}:00`); return Number.isNaN(d.getTime())?null:d;
  }
  function events(data){return Array.isArray(data?.eventos)?data.eventos:[]}
  function schemes(data){return Array.isArray(data?.esquemas)?data.esquemas:[]}
  function schemeForEvent(data,e){
    const id=String(e?.idEvento||"");
    const rels=Array.isArray(data?.relaciones)?data.relaciones:[];
    const rel=rels.find(r=>String(r.idEvento||r.eventoId||"")===id);
    const sid=String(rel?.idEsquema||rel?.esquemaId||e?.idEsquema||"");
    return schemes(data).find(s=>String(s.idEsquema||s.id||"")===sid)||null;
  }

  // ---------- INICIO ----------
  function enhanceHome(data){
    const c=document.getElementById("inicioEventos"); if(!c) return;
    c.querySelectorAll(".appcorus-home-today,.appcorus-home-foryou").forEach(n=>n.remove());
    // Inicio no repite el Calendario como menú: deja solo el próximo evento y contexto útil.
    c.querySelector(".inicio-proximamente")?.remove();
    c.querySelector(".inicio-acciones")?.remove();
    const now=new Date(), today=isoLocal(now);
    const all=events(data).map(e=>({...e,_date:eventDate(e)})).filter(e=>e._date).sort((a,b)=>a._date-b._date);
    const todayEvents=all.filter(e=>String(e.fechaISO||e.fecha||"")===today);

    if(todayEvents.length){
      const block=document.createElement("section");block.className="appcorus-home-today";
      block.innerHTML=`<div class="appcorus-home-section-head"><h3>Hoy en el coro</h3><span>${todayEvents.length} ${todayEvents.length===1?"actividad":"actividades"}</span></div><div class="appcorus-today-list">${todayEvents.map(e=>`<article class="appcorus-today-card"><div class="appcorus-today-time">${esc(String(e.hora||"—").slice(0,5))}</div><div class="appcorus-today-info"><strong>${esc(e.titulo||e.tipo||"Actividad")}</strong><small>${esc(e.lugar||e.tipo||"")}</small></div><button class="appcorus-mini-go" data-home-event="${esc(e.idEvento||"")}">Ver</button></article>`).join("")}</div>`;
      c.appendChild(block);
      block.querySelectorAll("[data-home-event]").forEach(b=>b.addEventListener("click",()=>{
        saveActivity("calendario","Evento del día","Revisaste "+(todayEvents.find(e=>String(e.idEvento||"")===b.dataset.homeEvent)?.titulo||"un evento"),"calendar");
        if(typeof mostrarSeccion==="function") mostrarSeccion("ensayos");
      }));
    }

    const last=getActivity();
    const future=all.filter(e=>e._date>=now); const next=future[0]||null;
    let suggestion={title:"Vocalización de 5 minutos",detail:"Una rutina corta para activar respiración, resonancia y afinación.",action:"training"};
    if(next){
      const sch=schemeForEvent(data,next);
      if(sch) suggestion={title:"Practica el próximo esquema",detail:`${next.titulo||next.tipo||"Próximo evento"} ya tiene esquema. Repasa sus cantos antes de la celebración.`,action:"schemes"};
      else if(!/ensayo/i.test(next.tipo||"")) suggestion={title:"Completa el próximo evento",detail:`${next.titulo||next.tipo||"La próxima celebración"} todavía puede necesitar su esquema.`,action:"calendar"};
    }
    const block=document.createElement("section");block.className="appcorus-home-foryou";
    const lastCard=last?`<article class="appcorus-smart-card continue"><span class="appcorus-smart-kicker">Continuar</span><h4>${esc(last.title||"Última actividad")}</h4><p>${esc(last.detail||"Retoma donde te quedaste.")}</p><button data-smart-action="${esc(last.action||"library")}">Continuar</button></article>`:`<article class="appcorus-smart-card continue"><span class="appcorus-smart-kicker">Continuar</span><h4>Explora la Biblioteca</h4><p>Tu última actividad aparecerá aquí para que puedas retomarla con un toque.</p><button data-smart-action="library">Abrir Biblioteca</button></article>`;
    block.innerHTML=`<div class="appcorus-home-section-head"><h3>Para ti</h3><span>✨ Sugerencias</span></div><div class="appcorus-foryou-grid">${lastCard}<article class="appcorus-smart-card suggestion"><span class="appcorus-smart-spark">✨</span><span class="appcorus-smart-kicker">Sugerencia para hoy</span><h4>${esc(suggestion.title)}</h4><p>${esc(suggestion.detail)}</p><button data-smart-action="${suggestion.action}">Ver sugerencia</button></article></div>`;
    c.appendChild(block);
    block.querySelectorAll("[data-smart-action]").forEach(b=>b.addEventListener("click",()=>openSmartAction(b.dataset.smartAction)));
  }
  function openSmartAction(action){
    if(action==="calendar"){mostrarSeccion?.("ensayos");return}
    if(action==="schemes"){mostrarSeccion?.("esquemas");return}
    if(action==="tuner"){mostrarSeccion?.("afinador");return}
    mostrarSeccion?.("cantos"); setTimeout(()=>{appCorusBibliotecaMostrar?.("teoria"); if(action==="training") appCorusLibrarySelect?.("training")},120);
  }
  const baseHome=window.renderizarInicio;
  if(typeof baseHome==="function") window.renderizarInicio=function(data){baseHome(data);enhanceHome(data)};

  // ---------- CALENDARIO ----------
  let calView="month", calFilter="all";
  function passesFilter(e){
    if(calFilter==="all")return true; const t=norm(e.tipo);
    if(calFilter==="misa")return t.includes("misa")||t.includes("celebr");
    if(calFilter==="ensayo")return t.includes("ensayo");
    if(calFilter==="presentacion")return t.includes("present");
    return true;
  }
  function addCalendarControls(data){
    const panel=document.querySelector("#calendarioEventos .calendario-panel"); if(!panel)return;
    panel.querySelector(".appcorus-calendar-viewbar")?.remove(); panel.querySelector(".appcorus-calendar-filters")?.remove(); panel.querySelector(".appcorus-calendar-altview")?.remove();
    const bar=document.createElement("div");bar.className="appcorus-calendar-viewbar";
    bar.innerHTML=`<div class="appcorus-calendar-views"><button data-cal-view="month" class="${calView==='month'?'activo':''}">Mes</button><button data-cal-view="week" class="${calView==='week'?'activo':''}">Semana</button><button data-cal-view="agenda" class="${calView==='agenda'?'activo':''}">Agenda</button></div><button class="appcorus-calendar-filter-btn" type="button">☰ Filtros</button>`;
    const filters=document.createElement("div");filters.className="appcorus-calendar-filters";filters.hidden=true;
    filters.innerHTML=[["all","Todos"],["misa","Misas"],["ensayo","Ensayos"],["presentacion","Presentaciones"]].map(([v,l])=>`<button data-cal-filter="${v}" class="${calFilter===v?'activo':''}">${l}</button>`).join("");
    const header=panel.querySelector(".cabecera-calendario"); header?.insertAdjacentElement("afterend",bar);bar.insertAdjacentElement("afterend",filters);
    bar.querySelector(".appcorus-calendar-filter-btn").addEventListener("click",()=>filters.hidden=!filters.hidden);
    bar.querySelectorAll("[data-cal-view]").forEach(b=>b.addEventListener("click",()=>{calView=b.dataset.calView;renderAltCalendar(data)}));
    filters.querySelectorAll("[data-cal-filter]").forEach(b=>b.addEventListener("click",()=>{calFilter=b.dataset.calFilter;renderAltCalendar(data)}));
    renderAltCalendar(data);
  }
  function renderAltCalendar(data){
    document.querySelectorAll("[data-cal-view]").forEach(b=>b.classList.toggle("activo",b.dataset.calView===calView));
    document.querySelectorAll("[data-cal-filter]").forEach(b=>b.classList.toggle("activo",b.dataset.calFilter===calFilter));
    const panel=document.querySelector("#calendarioEventos .calendario-panel"); if(!panel)return;
    const grid=panel.querySelector(".calendar-grid"); let alt=panel.querySelector(".appcorus-calendar-altview"); if(!alt){alt=document.createElement("div");alt.className="appcorus-calendar-altview";panel.appendChild(alt)}
    if(grid) grid.style.display=calView==="month"?"grid":"none"; if(calView==="month"){
      alt.innerHTML="";
      const allMonth=events(data);
      panel.querySelectorAll(".calendar-day[data-day]").forEach(dayEl=>{
        const day=Number(dayEl.dataset.day||0);
        const dayEvents=allMonth.filter(e=>{const d=eventDate(e);return d&&d.getFullYear()===añoActual&&d.getMonth()===mesActual&&d.getDate()===day&&passesFilter(e)});
        const wrap=dayEl.querySelector(".appcorus-calendario-eventos");
        if(wrap){wrap.innerHTML=dayEvents.slice(0,2).map(e=>`<span class="appcorus-calendario-mini ${typeof appCorusClaseLiturgicaEvento==='function'?appCorusClaseLiturgicaEvento(e):''}">${esc(e.titulo||e.tipo||'Evento')}</span>`).join('')+(dayEvents.length>2?`<span class="appcorus-calendario-mas">+${dayEvents.length-2}</span>`:'')}
        dayEl.classList.toggle("has-event",dayEvents.length>0);
        dayEl.style.opacity=(calFilter!=="all"&&!dayEvents.length)?".48":"";
      });
      return
    }
    const all=events(data).map(e=>({...e,_date:eventDate(e)})).filter(e=>e._date&&passesFilter(e)).sort((a,b)=>a._date-b._date);
    if(calView==="agenda"){
      const now=new Date();now.setHours(0,0,0,0);const list=all.filter(e=>e._date>=now).slice(0,40);
      if(!list.length){alt.innerHTML='<div class="appcorus-calendar-empty">No hay actividades próximas con estos filtros.</div>';return}
      let last="";alt.innerHTML=`<div class="appcorus-calendar-agenda">${list.map(e=>{const key=e._date.toLocaleDateString("es-MX",{weekday:"long",day:"numeric",month:"long"});const head=key!==last?`<div class="appcorus-agenda-date">${esc(key)}</div>`:"";last=key;return `${head}<article class="appcorus-agenda-card"><strong>${esc(String(e.hora||"—").slice(0,5))}</strong><div><strong>${esc(e.titulo||e.tipo||"Actividad")}</strong><small>${esc(e.tipo||"")}${e.lugar?` · ${esc(e.lugar)}`:""}</small></div><button class="appcorus-mini-go" data-agenda-id="${esc(e.idEvento||"")}">Ver</button></article>`}).join("")}</div>`;
    }else{
      const base=(typeof appCorusCalendarioDiaSeleccionado!=="undefined"&&appCorusCalendarioDiaSeleccionado)?new Date(appCorusCalendarioDiaSeleccionado+"T12:00:00"):new Date(); const day=base.getDay();const monday=new Date(base);monday.setDate(base.getDate()-((day+6)%7));
      const days=Array.from({length:7},(_,i)=>{const d=new Date(monday);d.setDate(monday.getDate()+i);return d});
      alt.innerHTML=`<div class="appcorus-calendar-week">${days.map(d=>{const key=isoLocal(d);const ev=all.filter(e=>String(e.fechaISO||e.fecha||"")===key);return `<article class="appcorus-week-day ${key===isoLocal(new Date())?'hoy':''}"><div class="appcorus-week-date"><span>${esc(d.toLocaleDateString("es-MX",{weekday:"short"}))}</span><strong>${d.getDate()}</strong><span>${esc(d.toLocaleDateString("es-MX",{month:"short"}))}</span></div><div class="appcorus-week-events">${ev.length?ev.map(e=>`<div class="appcorus-week-event" data-agenda-id="${esc(e.idEvento||"")}"><strong>${esc(String(e.hora||"—").slice(0,5))} · ${esc(e.titulo||e.tipo||"Actividad")}</strong><small>${esc(e.tipo||"")}${e.lugar?` · ${esc(e.lugar)}`:""}</small></div>`).join(""):'<small>Sin actividades</small>'}</div></article>`}).join("")}</div>`;
    }
    alt.querySelectorAll("[data-agenda-id]").forEach(el=>el.addEventListener("click",()=>{const e=all.find(x=>String(x.idEvento||"")===el.dataset.agendaId);saveActivity("calendario",e?.titulo||"Calendario",`Revisaste ${e?.tipo||"una actividad"}.`,"calendar"); if(e?._date){ mesActual=e._date.getMonth(); añoActual=e._date.getFullYear(); appCorusCalendarioDiaSeleccionado=String(e.fechaISO||e.fecha||''); renderizarCalendario(appDataCache||data); setTimeout(()=>mostrarEventosDia(e._date.getDate(),true),0) }}));
  }
  const baseCal=window.renderizarCalendario;
  if(typeof baseCal==="function")window.renderizarCalendario=function(data){baseCal(data);setTimeout(()=>addCalendarControls(data),0)};

  // ---------- BIBLIOTECA ----------
  const LIB={instrument:"guitarra",quality:"mayor",root:"Do",section:"chords"};
  const roots=["Do","Re","Mi","Fa","Sol","La","Si"];
  const circles={
    mayor:{"Do":["C","G","Am","F"],"Re":["D","A","Bm","G"],"Mi":["E","B","C♯m","A"],"Fa":["F","C","Dm","B♭"],"Sol":["G","D","Em","C"],"La":["A","E","F♯m","D"],"Si":["B","F♯","G♯m","E"]},
    menor:{"Do":["Cm","A♭","E♭","B♭"],"Re":["Dm","B♭","F","C"],"Mi":["Em","C","G","D"],"Fa":["Fm","D♭","A♭","E♭"],"Sol":["Gm","E♭","B♭","F"],"La":["Am","F","C","G"],"Si":["Bm","G","D","A"]}
  };
  function libraryHub(){
    const c=document.getElementById("bibliotecaMusicalHerramientas");if(!c)return;
    c.dataset.inicializado="3837";
    c.innerHTML=`<div class="appcorus-library-hub"><div class="appcorus-library-intro"><div><h3>Formación musical</h3><p>Consulta, practica y retoma ejercicios desde un solo lugar.</p></div></div><div class="appcorus-library-grid">${[
      ["chords","🎸","Acordes","Guitarra y mandolina"],["scales","🎼","Escalas","Mayores y menores visuales"],["circles","⭕","Círculos armónicos","Progresiones para acompañar"],["theory","♩","Teoría básica","Figuras, silencios y compases"],["training","🎤","Entrenamiento","Voz, ritmo, oído y dicción"]
    ].map(([id,ic,t,s])=>`<button class="appcorus-library-card ${LIB.section===id?'activo':''}" data-lib-section="${id}"><i>${ic}</i><strong>${t}</strong><small>${s}</small></button>`).join("")}</div><div id="appCorusLibraryWorkspace" class="appcorus-library-workspace"></div></div>`;
    c.querySelectorAll("[data-lib-section]").forEach(b=>b.addEventListener("click",()=>selectLibrary(b.dataset.libSection)));
    renderLibraryWorkspace();
  }
  function selectLibrary(section){LIB.section=section;document.querySelectorAll("[data-lib-section]").forEach(b=>b.classList.toggle("activo",b.dataset.libSection===section));renderLibraryWorkspace(); const labels={chords:"Acordes",scales:"Escalas",circles:"Círculos armónicos",theory:"Teoría musical",training:"Entrenamiento"};saveActivity("biblioteca",labels[section]||"Biblioteca",`Última actividad en ${labels[section]||"Biblioteca"}.`,section==="training"?"training":"library")}
  window.appCorusLibrarySelect=selectLibrary;
  function controls(extra="") {return `<div class="appcorus-choice-row"><button data-lib-inst="guitarra" class="${LIB.instrument==='guitarra'?'activo':''}">Guitarra</button><button data-lib-inst="mandolina" class="${LIB.instrument==='mandolina'?'activo':''}">Mandolina</button></div>${extra}`}
  function rootControls(){return `<div class="appcorus-choice-row">${roots.map(r=>`<button data-lib-root="${r}" class="${LIB.root===r?'activo':''}">${r}</button>`).join("")}</div><div class="appcorus-choice-row"><button data-lib-quality="mayor" class="${LIB.quality==='mayor'?'activo':''}">Mayor</button><button data-lib-quality="menor" class="${LIB.quality==='menor'?'activo':''}">Menor</button></div>`}
  function scaleSvg(){
    const notes=typeof appCorusBibliotecaNotasEscala==="function"?appCorusBibliotecaNotasEscala(LIB.root,LIB.quality):[];const tun=LIB.instrument==="guitarra"?["Mi","La","Re","Sol","Si","Mi"]:["Sol","Re","La","Mi"];
    const chrom=["Do","Do♯","Re","Re♯","Mi","Fa","Fa♯","Sol","Sol♯","La","La♯","Si"]; const map={"E":"Mi","A":"La","D":"Re","G":"Sol","B":"Si"};const idx=n=>chrom.indexOf(map[n]||n);
    const w=720,h=55+tun.length*38;let s=`<svg class="appcorus-scale-svg" viewBox="0 0 ${w} ${h}">`;
    for(let f=0;f<=12;f++){const x=70+f*50;s+=`<line class="fret" x1="${x}" y1="25" x2="${x}" y2="${h-20}"/><text x="${x+24}" y="17" text-anchor="middle">${f}</text>`}
    tun.forEach((open,i)=>{const y=42+i*38;s+=`<line class="string" x1="70" y1="${y}" x2="720" y2="${y}"/><text x="35" y="${y+4}" text-anchor="middle">${open}</text>`;for(let f=0;f<=12;f++){const n=chrom[(idx(open)+f)%12];if(notes.includes(n)){const x=70+f*50+25;const root=n===LIB.root;s+=`<circle class="${root?'root':'tone'}" cx="${x}" cy="${y}" r="11"/><text class="note-text" x="${x}" y="${y+3}" text-anchor="middle">${esc(n.replace('♯','#'))}</text>`}}});return s+`</svg>`;
  }
  function renderLibraryWorkspace(){
    const w=document.getElementById("appCorusLibraryWorkspace");if(!w)return;
    if(LIB.section==="chords"){
      w.innerHTML=`<div class="appcorus-library-workspace-head"><div><h3>Acordes</h3><p>Selecciona instrumento, nota y tipo para ver la posición.</p></div></div>${controls()}${rootControls()}<div id="appcorusChordVisual">${typeof appCorusBibliotecaDiagramaAcorde==='function'?appCorusBibliotecaDiagramaAcorde(LIB.instrument,LIB.root,LIB.quality):''}</div>`;
    }else if(LIB.section==="scales"){
      const notes=appCorusBibliotecaNotasEscala?.(LIB.root,LIB.quality)||[];w.innerHTML=`<div class="appcorus-library-workspace-head"><div><h3>Escalas</h3><p>Visualiza las notas sobre el diapasón de guitarra o mandolina.</p></div></div>${controls()}${rootControls()}<div class="biblioteca-notas-escala">${notes.map((n,i)=>`<span class="${i===0?'tonica':''}">${esc(n)}</span>`).join("")}</div><div class="appcorus-scale-board">${scaleSvg()}</div>`;
    }else if(LIB.section==="circles"){
      const prog=circles[LIB.quality][LIB.root];w.innerHTML=`<div class="appcorus-library-workspace-head"><div><h3>Círculos armónicos</h3><p>Progresiones básicas útiles para acompañar y practicar cambios de acordes.</p></div></div>${controls()}${rootControls()}<div class="appcorus-circle-grid"><div class="appcorus-progression"><strong>${LIB.root} ${LIB.quality}</strong><small>${LIB.quality==='mayor'?'I – V – vi – IV':'i – VI – III – VII'}</small><div class="appcorus-chord-row">${prog.map(c=>`<span class="appcorus-chord">${esc(c)}</span>`).join("")}</div></div><div class="appcorus-progression"><strong>Cadencia básica</strong><small>${LIB.quality==='mayor'?'I – IV – V – I':'i – iv – V – i'}</small><div class="appcorus-chord-row">${(LIB.quality==='mayor'?cadenceMajor(LIB.root):cadenceMinor(LIB.root)).map(c=>`<span class="appcorus-chord">${esc(c)}</span>`).join("")}</div></div></div>`;
    }else if(LIB.section==="theory"){
      w.innerHTML=`<div class="appcorus-library-workspace-head"><div><h3>Teoría musical básica</h3><p>Conceptos cortos para entender lo que usamos en ensayo.</p></div></div><div class="appcorus-theory-grid"><article class="appcorus-theory-card"><h4>Figuras musicales</h4><div class="appcorus-music-figures"><span class="appcorus-figure"><b>𝅝</b><small>Redonda · 4</small></span><span class="appcorus-figure"><b>𝅗𝅥</b><small>Blanca · 2</small></span><span class="appcorus-figure"><b>♩</b><small>Negra · 1</small></span><span class="appcorus-figure"><b>♪</b><small>Corchea · ½</small></span></div></article><article class="appcorus-theory-card"><h4>Silencios</h4><p>Los silencios también tienen duración. Practica contar el pulso sin producir sonido y vuelve a entrar exactamente a tiempo.</p></article><article class="appcorus-theory-card"><h4>Compases</h4><p><b>2/4</b> marcha · <b>3/4</b> vals · <b>4/4</b> pulso regular · <b>6/8</b> dos pulsos grandes subdivididos en tres.</p></article><article class="appcorus-theory-card"><h4>Tono, semitono y acorde</h4><p>Un semitono es la distancia mínima del sistema cromático. Una escala ordena notas; un acorde combina varias notas que suenan juntas.</p></article></div>`;
    }else{
      const saved=getRoutineState();
      const continueHtml=saved&&saved.routine&&ROUTINES[saved.routine]&&!saved.done?`<article class="appcorus-routine-continue"><div><span>Continuar rutina</span><strong>${esc(ROUTINES[saved.routine].name)}</strong><small>Paso ${Math.min((saved.step||0)+1,ROUTINES[saved.routine].steps.length)} de ${ROUTINES[saved.routine].steps.length}</small></div><button data-resume-routine>Continuar</button></article>`:"";
      w.innerHTML=`<div class="appcorus-library-workspace-head"><div><h3>Entrenamiento</h3><p>Rutinas guiadas y ejercicios individuales para practicar paso a paso.</p></div></div>${continueHtml}<section class="appcorus-routine-zone"><div class="appcorus-routine-zone-head"><div><span class="appcorus-routine-kicker">Rutinas guiadas</span><h4>Elige cuánto tiempo tienes hoy</h4></div><small>Tu progreso se guarda en este dispositivo</small></div><div class="appcorus-routine-grid">${Object.entries(ROUTINES).map(([id,r],i)=>`<article class="appcorus-routine-card ${id==='daily'?'recommended':''}">${id==='daily'?'<span class="appcorus-routine-badge">Recomendada</span>':''}<div class="appcorus-routine-time">${r.minutes}<small>min</small></div><div class="appcorus-routine-info"><strong>${esc(r.name)}</strong><p>${esc(r.subtitle)}</p><span>${r.steps.length} pasos</span></div><button data-routine="${id}">▶ Iniciar</button></article>`).join("")}</div></section><section class="appcorus-individual-zone"><div class="appcorus-individual-head"><div><span class="appcorus-routine-kicker">Práctica libre</span><h4>Ejercicios individuales</h4></div></div><div class="appcorus-training-list">${[
        ["vocal","🎤","Vocalización · 5 notas","Do–Re–Mi–Fa–Sol–Fa–Mi–Re–Do · 2 min"],["rhythm","🥁","Ritmo · 4/4 básico","♩ ♩ ♪♪ ♩ · palmas con pulso estable"],["ear","👂","Afinación y oído","Escucha 3 notas y repite el patrón"],["pulse","⏱️","Pulso y coordinación","Palmas a 80 BPM alternando silencios"],["diction","🗣️","Dicción","Ma–Me–Mi–Mo–Mu y consonantes claras"],["warmup","✨","Calentamiento · 5 min","Respiración + sirena + escala corta"]
      ].map(([id,ic,t,s])=>`<article class="appcorus-training-card"><div class="appcorus-training-icon">${ic}</div><div><strong>${t}</strong><small>${s}</small></div><button data-exercise="${id}">Practicar</button></article>`).join("")}</div></section><div id="appCorusExercisePanel"></div>`;
      w.querySelectorAll("[data-routine]").forEach(b=>b.addEventListener("click",()=>startRoutine(b.dataset.routine)));
      w.querySelector("[data-resume-routine]")?.addEventListener("click",()=>resumeRoutine());
      w.querySelectorAll("[data-exercise]").forEach(b=>b.addEventListener("click",()=>startExercise(b.dataset.exercise)));
    }
    w.querySelectorAll("[data-lib-inst]").forEach(b=>b.addEventListener("click",()=>{LIB.instrument=b.dataset.libInst;renderLibraryWorkspace()}));
    w.querySelectorAll("[data-lib-root]").forEach(b=>b.addEventListener("click",()=>{LIB.root=b.dataset.libRoot;renderLibraryWorkspace()}));
    w.querySelectorAll("[data-lib-quality]").forEach(b=>b.addEventListener("click",()=>{LIB.quality=b.dataset.libQuality;renderLibraryWorkspace()}));
  }
  function getRoutineState(){try{return JSON.parse(localStorage.getItem(ROUTINE_KEY)||"null")}catch(e){return null}}
  function setRoutineState(state){try{localStorage.setItem(ROUTINE_KEY,JSON.stringify(state))}catch(e){}}
  function clearRoutineState(){try{localStorage.removeItem(ROUTINE_KEY)}catch(e){}}
  function startRoutine(id){
    if(!ROUTINES[id])return;
    const state={routine:id,step:0,completed:[],startedAt:Date.now(),done:false};
    setRoutineState(state);
    saveActivity("entrenamiento",ROUTINES[id].name,`Rutina guiada · paso 1 de ${ROUTINES[id].steps.length}.`,"training");
    renderRoutinePlayer(state);
  }
  function resumeRoutine(){const state=getRoutineState();if(state?.routine&&ROUTINES[state.routine])renderRoutinePlayer(state)}
  function renderRoutinePlayer(state){
    const p=document.getElementById("appCorusExercisePanel");if(!p)return;
    const routine=ROUTINES[state.routine];if(!routine)return;
    const idx=Math.max(0,Math.min(state.step||0,routine.steps.length-1));
    const step=routine.steps[idx];
    const pct=Math.round((idx/routine.steps.length)*100);
    p.innerHTML=`<div class="appcorus-routine-player" tabindex="-1"><div class="appcorus-routine-player-top"><button class="appcorus-routine-close" data-close-routine aria-label="Cerrar rutina">×</button><div><span>${esc(routine.name)} · ${routine.minutes} min</span><strong>Paso ${idx+1} de ${routine.steps.length}</strong></div><div class="appcorus-routine-percent">${pct}%</div></div><div class="appcorus-routine-progress"><i style="width:${pct}%"></i></div><div class="appcorus-routine-step"><div class="appcorus-routine-step-icon">${step.icon}</div><span class="appcorus-routine-kicker">${step.minutes} min · ${esc(step.title)}</span><h4>${esc(step.title)}</h4><p>${esc(step.detail)}</p>${routineStepVisual(step.id)}</div><div class="appcorus-routine-actions">${["vocal","ear","rhythm","pulse","warmup"].includes(step.id)?`<button class="listen" data-routine-listen>▶ Escuchar ejemplo</button>`:""}<button class="practice" data-routine-practice>⏱ Practicar ${step.minutes} min</button></div><div class="appcorus-routine-timer" data-routine-timer hidden><strong>${String(step.minutes).padStart(2,'0')}:00</strong><span>Practica con calma. Puedes avanzar cuando estés listo.</span></div><div class="appcorus-routine-nav"><button data-routine-prev ${idx===0?'disabled':''}>← Anterior</button><button class="primary" data-routine-next>${idx===routine.steps.length-1?'✓ Terminar rutina':'✓ Completado · Siguiente →'}</button></div></div>`;
    p.scrollIntoView({behavior:"smooth",block:"start"});
    saveActivity("entrenamiento",routine.name,`Paso ${idx+1} de ${routine.steps.length} · ${step.title}.`,"training");
    p.querySelector("[data-close-routine]")?.addEventListener("click",()=>{p.innerHTML=""});
    p.querySelector("[data-routine-prev]")?.addEventListener("click",()=>{state.step=Math.max(0,idx-1);setRoutineState(state);renderRoutinePlayer(state)});
    p.querySelector("[data-routine-next]")?.addEventListener("click",()=>{
      if(!state.completed.includes(idx))state.completed.push(idx);
      if(idx>=routine.steps.length-1){state.done=true;state.step=idx;setRoutineState(state);renderRoutineFinished(state);return}
      state.step=idx+1;setRoutineState(state);renderRoutinePlayer(state)
    });
    p.querySelector("[data-routine-listen]")?.addEventListener("click",e=>{e.currentTarget.classList.add("playing");playRoutineReference(step.id,e.currentTarget);});
    p.querySelector("[data-routine-practice]")?.addEventListener("click",()=>startRoutineTimer(step.minutes,p.querySelector("[data-routine-timer]")));
  }
  function routineStepVisual(id){
    if(id==="breath")return `<div class="appcorus-routine-cue"><b>4</b><span>Inhala</span><b>2</b><span>Sostén</span><b>6</b><span>Suelta</span></div>`;
    if(id==="vocal")return `<div class="appcorus-routine-notes"><span>Do</span><span>Re</span><span>Mi</span><span>Fa</span><span>Sol</span><span>Fa</span><span>Mi</span><span>Re</span><span>Do</span></div>`;
    if(id==="rhythm"||id==="pulse")return `<div class="appcorus-routine-rhythm">♩ &nbsp; ♩ &nbsp; ♪♪ &nbsp; ♩</div>`;
    if(id==="diction")return `<div class="appcorus-routine-words"><span>MA</span><span>ME</span><span>MI</span><span>MO</span><span>MU</span></div>`;
    if(id==="ear")return `<div class="appcorus-routine-ear">👂 <span>Escucha</span> → 🎤 <span>Repite</span></div>`;
    return `<div class="appcorus-routine-tip">Mantén hombros, cuello y mandíbula relajados.</div>`;
  }
  function startRoutineTimer(minutes,box){
    if(!box)return;box.hidden=false;
    let remaining=Math.max(1,Math.round(minutes*60));
    const label=box.querySelector("strong");
    if(window.__appcorusRoutineTimer)clearInterval(window.__appcorusRoutineTimer);
    const draw=()=>{const m=Math.floor(remaining/60),s=remaining%60;label.textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`};draw();
    window.__appcorusRoutineTimer=setInterval(()=>{remaining--;draw();if(remaining<=0){clearInterval(window.__appcorusRoutineTimer);window.__appcorusRoutineTimer=null;box.querySelector("span").textContent="✓ Tiempo completado. Cuando quieras, continúa al siguiente paso."}},1000)
  }
  function renderRoutineFinished(state){
    const p=document.getElementById("appCorusExercisePanel");if(!p)return;const r=ROUTINES[state.routine];
    p.innerHTML=`<div class="appcorus-routine-finished"><div class="appcorus-routine-finished-icon">✓</div><span class="appcorus-routine-kicker">Rutina completada</span><h4>${esc(r.name)}</h4><p>Completaste ${r.steps.length} pasos de práctica. Muy bien: constancia antes que intensidad.</p><div><button data-repeat-routine>↻ Repetir rutina</button><button class="primary" data-finish-routine>Volver a Entrenamiento</button></div></div>`;
    saveActivity("entrenamiento",`${r.name} completada`,`Completaste ${r.steps.length} pasos · ${r.minutes} min.`,"training");
    p.querySelector("[data-repeat-routine]")?.addEventListener("click",()=>startRoutine(state.routine));
    p.querySelector("[data-finish-routine]")?.addEventListener("click",()=>{clearRoutineState();renderLibraryWorkspace()});
  }
  function playRoutineReference(id,button){
    const ctx=audioCtx();if(!ctx){button.textContent="Audio no disponible";return}ctx.resume?.();
    const done=(ms)=>setTimeout(()=>{if(button){button.classList.remove("playing");button.textContent="▶ Escuchar de nuevo"}},ms);
    if(id==="rhythm"||id==="pulse"){const patt=[0,.55,1.1,1.38,1.66,2.2];patt.forEach((t,i)=>softTone(i===0?196:147,.10,t,.11,"percussion"));done(2700);return}
    if(id==="warmup"){[220,246.94,277.18,293.66,329.63].forEach((f,i)=>softTone(f,.55,i*.48,.06,"voice"));done(3000);return}
    const seq=id==="ear"?[261.63,329.63,392]:[261.63,293.66,329.63,349.23,392,349.23,329.63,293.66,261.63];seq.forEach((f,i)=>softTone(f,.36,i*.40,.075,"piano"));done(Math.ceil((seq.length*.4+.4)*1000));
  }
  function softTone(freq,dur,start=0,gain=.07,kind="piano"){
    const ctx=audioCtx();if(!ctx)return;const t=ctx.currentTime+start;const master=ctx.createGain();master.connect(ctx.destination);master.gain.setValueAtTime(.0001,t);master.gain.exponentialRampToValueAtTime(gain,t+.025);master.gain.exponentialRampToValueAtTime(.0001,t+dur);
    const ratios=kind==="piano"?[[1,"triangle",1],[2,"sine",.22],[3,"sine",.08]]:kind==="voice"?[[1,"sine",1],[2,"triangle",.16]]:[[1,"square",.35],[2,"sine",.12]];
    ratios.forEach(([r,type,m])=>{const o=ctx.createOscillator();const g=ctx.createGain();o.type=type;o.frequency.value=freq*r;g.gain.value=m;o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.03)})
  }
  function cadenceMajor(root){const m={Do:["C","F","G","C"],Re:["D","G","A","D"],Mi:["E","A","B","E"],Fa:["F","B♭","C","F"],Sol:["G","C","D","G"],La:["A","D","E","A"],Si:["B","E","F♯","B"]};return m[root]}
  function cadenceMinor(root){const m={Do:["Cm","Fm","G","Cm"],Re:["Dm","Gm","A","Dm"],Mi:["Em","Am","B","Em"],Fa:["Fm","B♭m","C","Fm"],Sol:["Gm","Cm","D","Gm"],La:["Am","Dm","E","Am"],Si:["Bm","Em","F♯","Bm"]};return m[root]}
  function audioCtx(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;return window.__appcorusAudio||(window.__appcorusAudio=new C())}
  function beep(freq,dur,start=0,gain=.09){const ctx=audioCtx();if(!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=freq;o.type="sine";g.gain.value=gain;o.connect(g);g.connect(ctx.destination);const t=ctx.currentTime+start;o.start(t);o.stop(t+dur)}
  function startExercise(id){
    const p=document.getElementById("appCorusExercisePanel");if(!p)return;const data={vocal:["Vocalización de 5 notas","Canta con una vocal cómoda. Sube y baja sin empujar la voz."],rhythm:["Ritmo 4/4","Escucha el patrón y repítelo con palmas."],ear:["Afinación y oído","Escucha el patrón de tres notas e imítalo."],pulse:["Pulso y coordinación","Mantén palmas estables y deja silencios sin perder el pulso."],diction:["Dicción","Repite Ma–Me–Mi–Mo–Mu con articulación clara y mandíbula relajada."],warmup:["Calentamiento de 5 minutos","Respira, haz una sirena cómoda y termina con la escala de 5 notas."]}[id];
    p.innerHTML=`<div class="appcorus-exercise-panel"><h4>${data[0]}</h4><p>${data[1]}</p><div class="appcorus-exercise-actions"><button class="primary" data-play-exercise="${id}">▶ Reproducir</button>${id==='ear'||id==='vocal'?'<button data-open-tuner>🎵 Abrir afinador</button>':''}</div><div class="appcorus-exercise-status">Listo para comenzar</div></div>`;
    saveActivity("entrenamiento",data[0],data[1],"training");
    p.querySelector("[data-play-exercise]")?.addEventListener("click",()=>playExercise(id,p.querySelector(".appcorus-exercise-status")));
    p.querySelector("[data-open-tuner]")?.addEventListener("click",()=>{saveActivity("afinador","Afinador","Abriste el afinador desde un ejercicio de oído.","tuner");mostrarSeccion?.("afinador")});
  }
  function playExercise(id,status){const ctx=audioCtx();if(!ctx){status.textContent="Tu navegador no permite audio en este momento.";return}ctx.resume?.();status.textContent="Reproduciendo…";
    if(id==="rhythm"||id==="pulse"){const pattern=id==="rhythm"?[0,.6,1.2,1.5,1.8,2.4]:[0,.75,1.5,2.25,3,3.75];pattern.forEach((t,i)=>beep(i===0?880:620,.08,t,.08));setTimeout(()=>status.textContent="Ahora repítelo tú 👏",(Math.max(...pattern)+.4)*1000)}
    else {const seq=id==="ear"?[261.63,329.63,392]:[261.63,293.66,329.63,349.23,392,349.23,329.63,293.66,261.63];seq.forEach((f,i)=>beep(f,.32,i*.38,.07));setTimeout(()=>status.textContent=id==="ear"?"Ahora repite las tres notas 🎶":"Ahora cántalo tú 🎤",(seq.length*.38+.3)*1000)}
  }

  const baseLib=window.appCorusBibliotecaRenderHerramientas;
  window.appCorusBibliotecaRenderHerramientas=function(){libraryHub()};
  const baseShow=window.appCorusBibliotecaMostrar;
  if(typeof baseShow==="function")window.appCorusBibliotecaMostrar=function(panel){baseShow(panel);if(panel==="teoria")setTimeout(libraryHub,0)};

  // Registra actividad útil para poder continuarla desde Inicio.
  document.addEventListener("click",e=>{
    const t=e.target.closest?.(".cantoral-canto,.cantoral-item,.biblioteca-canto,[data-codigo]");
    if(t){const title=t.querySelector?.("h3,strong")?.textContent?.trim()||"Canto del Cantoral";saveActivity("cantoral",title,"Último canto consultado en la Biblioteca.","library");return}
    if(e.target.closest?.("#esquemas button,#esquemas select,#esquemas .linea-canto")){saveActivity("esquema","Esquemas","Estabas trabajando en un esquema del coro.","schemes");return}
    const nav=e.target.closest?.(".bottom-nav .nav-item[data-seccion]");
    if(nav){const sec=nav.dataset.seccion;if(sec==="afinador")saveActivity("afinador","Afinador","Última herramienta musical utilizada.","tuner");}
  },true);

  // Aplica la capa también al contenido que pudo renderizarse antes de cargar este módulo.
  setTimeout(()=>{
    try{ if(window.appDataCache) enhanceHome(window.appDataCache); }catch(e){}
    try{ if(document.getElementById("calendarioEventos")?.children.length && window.appDataCache) addCalendarControls(window.appDataCache); }catch(e){}
  },0);

  console.log("✅ AppCorus V"+VERSION+" · Inicio inteligente, Calendario renovado y Biblioteca formativa activos");
})();
