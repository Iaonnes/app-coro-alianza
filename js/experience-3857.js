// ======================================================
// APPCORUS V3.8.5.7 · ENTRENAMIENTO GUIADO PARA PRINCIPIANTES
// ======================================================
(function(){
  "use strict";
  const VERSION="3.8.5.7";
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
    mayor:{
      "Do":["C","Am","Dm","G7"],
      "Re":["D","Bm","Em","A7"],
      "Mi":["E","C#m","F#m","B7"],
      "Fa":["F","Dm","Gm","C7"],
      "Sol":["G","Em","Am","D7"],
      "La":["A","F#m","Bm","E7"],
      "Si":["B","G#m","C#m","F#7"]
    },
    menor:{
      "Do":["Cm","Ab","Fm","G7"],
      "Re":["Dm","Bb","Gm","A7"],
      "Mi":["Em","C","Am","B7"],
      "Fa":["Fm","Db","Bbm","C7"],
      "Sol":["Gm","Eb","Cm","D7"],
      "La":["Am","F","Dm","E7"],
      "Si":["Bm","G","Em","F#7"]
    }
  };
  const chordEs={C:"Do",Cm:"Dom",D:"Re",Dm:"Rem",E:"Mi",Em:"Mim",F:"Fa",Fm:"Fam",G:"Sol",Gm:"Solm",A:"La",Am:"Lam",B:"Si",Bm:"Sim",Bb:"Sib",Bbm:"Sibm",Ab:"Lab",Abm:"Labm",Eb:"Mib",Ebm:"Mibm",Db:"Reb",Dbm:"Rebm","C#":"Do#","C#m":"Do#m","F#":"Fa#","F#m":"Fa#m","G#":"Sol#","G#m":"Sol#m",C7:"Do7",D7:"Re7",E7:"Mi7",F7:"Fa7",G7:"Sol7",A7:"La7",B7:"Si7","F#7":"Fa#7","C#7":"Do#7","G#7":"Sol#7",Bb7:"Sib7",Eb7:"Mib7",Ab7:"Lab7"};
  function chordNameEs(ch){return chordEs[ch]||ch}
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
      const prog=circles[LIB.quality][LIB.root];
      const diagram=(ch)=>{
        const html=typeof appCorusDiagramaAcordeNombre==="function"
          ? appCorusDiagramaAcordeNombre(LIB.instrument,ch,true)
          : `<span class="appcorus-chord">${esc(ch)}</span>`;
        return `<div class="appcorus-circle-chord"><div class="appcorus-circle-chord-name">${esc(chordNameEs(ch))}</div>${html}</div>`;
      };
      const formula=LIB.quality==='mayor'?'I – vi – ii – V7':'i – VI – iv – V7';
      const ejemplo=prog.map(chordNameEs).join(' · ');
      w.innerHTML=`<div class="appcorus-library-workspace-head"><div><h3>Círculos armónicos</h3><p>Progresiones tradicionales para acompañamiento. Cada acorde incluye su diagrama; en guitarra la 6.ª cuerda está arriba y la 1.ª abajo.</p></div></div>${controls()}${rootControls()}<div class="appcorus-circle-grid"><div class="appcorus-progression appcorus-progression-main"><div class="appcorus-progression-title"><div><strong>Círculo ${LIB.quality} de ${LIB.root}</strong><small>${formula}</small></div><span>${esc(ejemplo)}</span></div><div class="appcorus-progression-diagrams">${prog.map(diagram).join("")}</div></div></div>`;
    }else if(LIB.section==="theory"){
      w.innerHTML=`<div class="appcorus-library-workspace-head"><div><h3>Teoría musical básica</h3><p>Conceptos breves acompañados de ejemplos visuales para quien va empezando.</p></div></div><div class="appcorus-theory-grid">
      <article class="appcorus-theory-card"><h4>Figuras musicales</h4><div class="appcorus-music-figures"><span class="appcorus-figure"><b>𝅝</b><small>Redonda · 4 pulsos</small></span><span class="appcorus-figure"><b>𝅗𝅥</b><small>Blanca · 2 pulsos</small></span><span class="appcorus-figure"><b>♩</b><small>Negra · 1 pulso</small></span><span class="appcorus-figure"><b>♪</b><small>Corchea · ½ pulso</small></span></div><div class="appcorus-theory-example"><b>Ejemplo 4/4</b><span>♩ &nbsp; ♩ &nbsp; 𝅗𝅥</span><small>1 &nbsp; 2 &nbsp; 3–4</small></div></article>
      <article class="appcorus-theory-card"><h4>Silencios</h4><p>El silencio también ocupa tiempo. No es “dejar de contar”.</p><div class="appcorus-theory-example"><b>Práctica</b><span>♩ &nbsp; 𝄽 &nbsp; ♩ &nbsp; ♩</span><small>Canta · silencio · canta · canta</small></div></article>
      <article class="appcorus-theory-card"><h4>Compases</h4><div class="appcorus-meter-examples"><span><b>2/4</b><i>1 · 2</i></span><span><b>3/4</b><i>1 · 2 · 3</i></span><span><b>4/4</b><i>1 · 2 · 3 · 4</i></span><span><b>6/8</b><i>1-2-3 · 4-5-6</i></span></div></article>
      <article class="appcorus-theory-card"><h4>Tono y semitono</h4><div class="appcorus-key-example"><span>Do</span><em>½</em><span>Do♯</span><em>½</em><span>Re</span></div><p>Do→Do♯ es un semitono. Do→Re suma dos semitonos: un tono.</p></article>
      <article class="appcorus-theory-card"><h4>¿Cómo se forma un acorde?</h4><div class="appcorus-chord-example"><strong>Do mayor</strong><span>Do</span><span>Mi</span><span>Sol</span></div><p>Una triada básica combina tónica, tercera y quinta. En menor, la tercera baja un semitono.</p></article>
      <article class="appcorus-theory-card"><h4>Cómo leer el diagrama</h4><div class="appcorus-string-order"><span>6.ª Mi — arriba</span><span>5.ª La</span><span>4.ª Re</span><span>3.ª Sol</span><span>2.ª Si</span><span>1.ª Mi — abajo</span></div><p>○ = cuerda al aire · × = no tocar · barra borgoña = cejilla.</p></article>
      </div>`;
    }else{
      const saved=getRoutineState();
      const continueHtml=saved&&saved.routine&&ROUTINES[saved.routine]&&!saved.done?`<article class="appcorus-routine-continue"><div><span>Continuar rutina</span><strong>${esc(ROUTINES[saved.routine].name)}</strong><small>Paso ${Math.min((saved.step||0)+1,ROUTINES[saved.routine].steps.length)} de ${ROUTINES[saved.routine].steps.length}</small></div><button data-resume-routine>Continuar</button></article>`:"";
      w.innerHTML=`<div class="appcorus-library-workspace-head"><div><h3>Entrenamiento</h3><p>Rutinas guiadas y ejercicios individuales para practicar paso a paso.</p></div></div>${continueHtml}<section class="appcorus-routine-zone"><div class="appcorus-routine-zone-head"><div><span class="appcorus-routine-kicker">Rutinas guiadas</span><h4>Elige cuánto tiempo tienes hoy</h4></div><small>Tu progreso se guarda en este dispositivo</small></div><div class="appcorus-routine-grid">${Object.entries(ROUTINES).map(([id,r],i)=>`<article class="appcorus-routine-card ${id==='daily'?'recommended':''}">${id==='daily'?'<span class="appcorus-routine-badge">Recomendada</span>':''}<div class="appcorus-routine-time">${r.minutes}<small>min</small></div><div class="appcorus-routine-info"><strong>${esc(r.name)}</strong><p>${esc(r.subtitle)}</p><span>${r.steps.length} pasos</span></div><button data-routine="${id}">▶ Iniciar</button></article>`).join("")}</div></section><section class="appcorus-individual-zone"><div class="appcorus-individual-head"><div><span class="appcorus-routine-kicker">Práctica libre</span><h4>Ejercicios individuales</h4></div></div><div class="appcorus-training-list">${[
        ["vocal","🎤","Vocalización · 5 notas","Escala ascendente y descendente · piano"],["vocalArp","🎹","Vocalización · arpegio","Do–Mi–Sol–Mi–Do · piano"],["vowels","🗣️","Vocales","Ma–Me–Mi–Mo–Mu sobre 5 notas"],["rhythm","👏","Ritmo · 4/4 básico","Patrón de palmas con negras y corcheas"],["rhythm68","👏","Ritmo · 6/8","Dos pulsos grandes subdivididos en tres"],["ear","👂","Afinación y oído","Escucha Do–Mi–Sol y repite"],["earStep","👂","Oído · sube o baja","Compara dos notas y reconoce la dirección"],["pulse","⏱️","Pulso · 80 BPM","Palmas regulares manteniendo el tiempo"],["pulseRest","⏱️","Pulso con silencios","Sigue contando aunque no haya palma"],["diction","🗣️","Dicción","Ma–Me–Mi–Mo–Mu con claridad"],["warmup","✨","Calentamiento · 5 min","Respiración + piano + vocalización"],["breath","🫁","Respiración","4 tiempos inhalar · 2 sostener · 6 soltar"]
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
    p.innerHTML=`<div class="appcorus-routine-player" tabindex="-1"><div class="appcorus-routine-player-top"><button class="appcorus-routine-close" data-close-routine aria-label="Cerrar rutina">×</button><div><span>${esc(routine.name)} · ${routine.minutes} min</span><strong>Paso ${idx+1} de ${routine.steps.length}</strong></div><div class="appcorus-routine-percent">${pct}%</div></div><div class="appcorus-routine-progress"><i style="width:${pct}%"></i></div><div class="appcorus-routine-step"><div class="appcorus-routine-step-icon">${step.icon}</div><span class="appcorus-routine-kicker">${step.minutes} min · ${esc(step.title)}</span><h4>${esc(step.title)}</h4><p>${esc(step.detail)}</p>${routineStepVisual(step.id)}${beginnerGuideHtml(step.id)}</div><div class="appcorus-routine-actions">${["vocal","ear","rhythm","pulse","warmup","diction"].includes(step.id)?`<button class="listen" data-routine-listen>▶ Escuchar ejemplo</button>`:""}<button class="practice" data-routine-practice>⏱ Practicar ${step.minutes} min</button></div><div class="appcorus-routine-timer" data-routine-timer hidden><strong>${String(step.minutes).padStart(2,'0')}:00</strong><span>Practica con calma. Puedes avanzar cuando estés listo.</span></div><div class="appcorus-routine-nav"><button data-routine-prev ${idx===0?'disabled':''}>← Anterior</button><button class="primary" data-routine-next>${idx===routine.steps.length-1?'✓ Terminar rutina':'✓ Completado · Siguiente →'}</button></div></div>`;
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
  const BEGINNER_GUIDES={
    breath:{goal:"Aprender a controlar el aire sin tensar hombros ni cuello.",what:"No hay notas. Trabajaremos solo respiración: 4 tiempos inhalar · 2 sostener · 6 soltar.",how:["Siéntate o ponte de pie con espalda cómoda y recta.","Inhala por nariz durante 4 pulsos sin subir los hombros.","Sostén 2 pulsos sin cerrar la garganta.","Suelta el aire lentamente durante 6 pulsos como si apagaras una vela sin extinguirla."],listen:"Aquí no necesitas audio: cuenta despacio 1–2–3–4 / 1–2 / 1–2–3–4–5–6."},
    warmup:{goal:"Despertar la voz suavemente antes de cantar.",what:"Notas del ejemplo: La – Si – Do♯ – Re – Mi – Re – Do♯ – Si – La.",how:["Escucha primero todo el ejemplo de piano.","Haz una sirena suave o canta con ‘uuu’ siguiendo cada nota.","No busques volumen; busca comodidad y continuidad.","Si alguna nota se siente alta o baja, canta solo la parte cómoda."],listen:"Debes notar que las notas suben poco a poco hasta Mi y después regresan."},
    vocal:{goal:"Aprender una escala corta y reconocer cómo sube y baja la melodía.",what:"Notas: Do – Re – Mi – Fa – Sol – Fa – Mi – Re – Do.",how:["Escucha el piano una vez sin cantar.","La segunda vez sigue las notas con ‘ma’ o ‘la’.","Canta una nota por cada sonido del piano.","Al llegar a Sol, regresa por Fa–Mi–Re–Do sin acelerar."],listen:"Escucha cómo las primeras cinco notas suben y después las mismas notas regresan."},
    ear:{goal:"Entrenar el oído para recordar y repetir notas concretas.",what:"Patrón del ejemplo: Do – Mi – Sol.",how:["Escucha las tres notas sin cantar.","Espera un segundo y trata de recordarlas.","Canta Do, después Mi y después Sol.","Reproduce el ejemplo otra vez y compara si terminaste en la misma altura."],listen:"Do es la nota inicial; Mi está más arriba y Sol es la más aguda de las tres."},
    earStep:{goal:"Reconocer si una nota va hacia arriba (más aguda) o hacia abajo (más grave).",what:"Ejemplo actual: Do → Mi. La segunda nota SUBE.",how:["Escucha Do y memoriza su altura.","Escucha Mi inmediatamente después.","Pregúntate: ¿la segunda suena más alta o más baja?","Repite Do–Mi con tu voz para sentir el cambio."],listen:"En este ejemplo, Mi suena más agudo que Do. Por eso decimos que la melodía sube."},
    rhythm:{goal:"Aprender a repetir un patrón sencillo en compás de 4/4.",what:"Conteo: 1 · 2 · 3-y · 4. Palmas: 👏  👏  👏👏  👏.",how:["Marca cuatro pulsos con el pie: 1–2–3–4.","Da una palma en 1 y otra en 2.","En el pulso 3 da dos palmas rápidas: 3-y.","Termina con una palma en 4 y vuelve a empezar."],listen:"Las palmas rápidas del pulso 3 ocupan el mismo espacio que un pulso completo."},
    rhythm68:{goal:"Sentir un compás de 6/8 sin contar seis golpes iguales.",what:"Conteo: 1-2-3 · 4-5-6. Pulsos fuertes: 1 y 4.",how:["Cuenta 1-2-3, 4-5-6 continuamente.","Marca más fuerte el 1 y el 4.","Escucha las palmas y siente dos grupos de tres.","Después repítelo tú sin el audio."],listen:"No lo sientas como seis pulsos pesados; piensa en DOS pulsos grandes subdivididos en tres."},
    pulse:{goal:"Mantener un pulso constante sin acelerar ni frenar.",what:"Velocidad: 80 BPM. Cuenta 1–2–3–4 de forma regular.",how:["Escucha las primeras palmas.","Mueve el pie con cada palma.","Empieza a palmear exactamente encima del audio.","Cuando termine el audio continúa 20 segundos al mismo tempo."],listen:"Todos los espacios entre palmas deben durar lo mismo."},
    pulseRest:{goal:"Conservar el pulso aunque haya momentos de silencio.",what:"Cuenta 1–2–3–4 todo el tiempo, incluso cuando no escuches una palma.",how:["Empieza contando en voz baja 1–2–3–4.","Cuando escuches palma, tócala junto con el audio.","Cuando falte una palma, NO detengas el conteo.","Continúa hasta que la siguiente palma caiga nuevamente en tu pulso."],listen:"El silencio también ocupa tiempo. No es una pausa del conteo."},
    diction:{goal:"Pronunciar las palabras claramente sin endurecer mandíbula ni lengua.",what:"Sílabas: MA–ME–MI–MO–MU · PA–PE–PI–PO–PU · TA–TE–TI–TO–TU.",how:["Escucha primero la voz de ejemplo.","Repítelo hablado, despacio y exagerando ligeramente las consonantes.","Después repítelo a velocidad normal.","Finalmente cántalo sobre Do–Re–Mi–Fa–Sol y vuelve hacia Do."],listen:"La consonante debe escucharse clara, pero la vocal debe permanecer abierta y relajada."},
    focus:{goal:"Prepararte para cantar en conjunto con atención y relajación.",what:"No hay notas obligatorias en este paso.",how:["Suelta hombros y mandíbula.","Respira una vez lento y profundo.","Recuerda mirar al director o coordinador.","Escucha a las voces cercanas antes de subir tu propio volumen."],listen:"El objetivo no es cantar más fuerte, sino entrar juntos y mantener el equilibrio."}
  };
  function beginnerGuide(id){return BEGINNER_GUIDES[id]||BEGINNER_GUIDES.vocal}
  function beginnerGuideHtml(id){
    const g=beginnerGuide(id);
    return `<div class="appcorus-beginner-guide"><div class="appcorus-guide-head"><span>📘 Guía paso a paso</span><strong>¿Qué vamos a hacer?</strong></div><p class="appcorus-guide-goal">${esc(g.goal)}</p><div class="appcorus-guide-what"><b>🎼 Notas / patrón</b><span>${esc(g.what)}</span></div><div class="appcorus-guide-how"><b>Cómo hacerlo</b><ol>${g.how.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div><div class="appcorus-guide-listen"><b>👂 Qué debes escuchar</b><span>${esc(g.listen)}</span></div></div>`;
  }

  function routineStepVisual(id){
    if(id==="breath")return `<div class="appcorus-routine-cue"><b>4</b><span>Inhala</span><b>2</b><span>Sostén</span><b>6</b><span>Suelta</span></div>`;
    if(id==="vocal")return `<div class="appcorus-routine-notes"><span>Do</span><span>Re</span><span>Mi</span><span>Fa</span><span>Sol</span><span>Fa</span><span>Mi</span><span>Re</span><span>Do</span></div>`;
    if(id==="rhythm"||id==="pulse")return `<div class="appcorus-routine-rhythm">♩ &nbsp; ♩ &nbsp; ♪♪ &nbsp; ♩</div>`;
    if(id==="diction")return `<div class="appcorus-routine-words"><span>MA</span><span>ME</span><span>MI</span><span>MO</span><span>MU</span></div>`;
    if(id==="ear")return `<div class="appcorus-routine-notes"><span>Do</span><span>Mi</span><span>Sol</span></div><div class="appcorus-routine-ear">👂 <span>Escucha</span> → 🎤 <span>Repite</span></div>`;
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
  const TRAINING_AUDIO="./assets/audio/training/";
  const PIANO={A3:"piano_A3.wav",B3:"piano_B3.wav",C4:"piano_C4.wav",Cs4:"piano_Cs4.wav",D4:"piano_D4.wav",Ds4:"piano_Ds4.wav",E4:"piano_E4.wav",F4:"piano_F4.wav",Fs4:"piano_Fs4.wav",G4:"piano_G4.wav",Gs4:"piano_Gs4.wav",A4:"piano_A4.wav",As4:"piano_As4.wav",B4:"piano_B4.wav",C5:"piano_C5.wav"};
  function sample(file,volume=.82){const a=new Audio(TRAINING_AUDIO+file);a.preload="auto";a.volume=volume;return a}
  function playSequence(items,onDone){let max=0;items.forEach((it,i)=>{const delay=it.delay??i*.48;max=Math.max(max,delay+(it.hold||1.0));setTimeout(()=>{try{const a=sample(it.file,it.volume??.82);a.play().catch(()=>{})}catch(e){}},Math.round(delay*1000))});setTimeout(()=>onDone?.(),Math.round((max+.15)*1000))}
  function pianoSeq(names,gap=.48){return names.map((n,i)=>({file:PIANO[n],delay:i*gap,volume:.78}))}
  function clapSeq(delays){return delays.map((delay,i)=>({file:`clap_${(i%3)+1}.wav`,delay,volume:.92,hold:.35}))}
  function playRoutineReference(id,button){
    if(button){button.classList.add("playing");button.textContent="🔊 Reproduciendo…"}
    const done=()=>{if(button){button.classList.remove("playing");button.textContent="▶ Escuchar de nuevo"}};
    if(id==="rhythm"){playSequence(clapSeq([0,.55,1.1,1.38,1.66,2.2]),done);return}
    if(id==="pulse"){playSequence(clapSeq([0,.75,1.5,2.25,3,3.75]),done);return}
    if(id==="warmup"){playSequence(pianoSeq(["A3","B3","Cs4","D4","E4"],.55),done);return}
    if(id==="ear"){playSequence(pianoSeq(["C4","E4","G4"],.62),done);return}
    if(id==="diction"){speakDictionExample(done);return}
    playSequence(pianoSeq(["C4","D4","E4","F4","G4","F4","E4","D4","C4"],.43),done)
  }

  function speakDictionExample(done){
    try{
      if(!("speechSynthesis" in window)){done?.();return}
      window.speechSynthesis.cancel();
      const u=new SpeechSynthesisUtterance("Ma, me, mi, mo, mu. Pa, pe, pi, po, pu. Ta, te, ti, to, tu.");
      u.lang="es-MX";
      u.rate=.72;
      u.pitch=1;
      u.volume=1;
      const voices=window.speechSynthesis.getVoices?.()||[];
      u.voice=voices.find(v=>/^es-MX$/i.test(v.lang))||voices.find(v=>/^es/i.test(v.lang))||null;
      u.onend=()=>done?.();
      u.onerror=()=>done?.();
      window.speechSynthesis.speak(u);
    }catch(e){done?.()}
  }

  function cadenceMajor(root){const m={Do:["C","F","G","C"],Re:["D","G","A","D"],Mi:["E","A","B","E"],Fa:["F","B♭","C","F"],Sol:["G","C","D","G"],La:["A","D","E","A"],Si:["B","E","F♯","B"]};return m[root]}
  function cadenceMinor(root){const m={Do:["Cm","Fm","G","Cm"],Re:["Dm","Gm","A","Dm"],Mi:["Em","Am","B","Em"],Fa:["Fm","B♭m","C","Fm"],Sol:["Gm","Cm","D","Gm"],La:["Am","Dm","E","Am"],Si:["Bm","Em","F♯","Bm"]};return m[root]}

  const EXERCISES={
    vocal:{title:"Vocalización de 5 notas",detail:"Aprende una escala corta paso a paso.",guide:"vocal",audio:"vocal",after:"Ahora cántalo tú siguiendo exactamente Do–Re–Mi–Fa–Sol–Fa–Mi–Re–Do.",tuner:true},
    vocalArp:{title:"Vocalización de arpegio",detail:"Aprende a saltar entre notas sin deslizar la voz.",guide:"ear",audio:"arp",after:"Ahora repite Do–Mi–Sol–Mi–Do con una vocal cómoda.",tuner:true},
    vowels:{title:"Vocales · Ma–Me–Mi–Mo–Mu",detail:"Practica claridad de vocales sobre una escala conocida.",guide:"diction",audio:"vocal",after:"Canta MA–ME–MI–MO–MU usando Do–Re–Mi–Fa–Sol y regresa."},
    rhythm:{title:"Ritmo 4/4 básico",detail:"Aprende dónde cae cada palma y cómo contar el compás.",guide:"rhythm",audio:"rhythm",after:"Ahora repite: 1 · 2 · 3-y · 4 👏"},
    rhythm68:{title:"Ritmo 6/8",detail:"Aprende a sentir dos pulsos grandes dentro de seis subdivisiones.",guide:"rhythm68",audio:"rhythm68",after:"Repite contando 1-2-3 · 4-5-6 y acentuando 1 y 4."},
    ear:{title:"Afinación y oído · Do–Mi–Sol",detail:"Escucha, memoriza y repite tres notas concretas.",guide:"ear",audio:"ear",after:"Ahora canta Do–Mi–Sol y compara tu última nota con el piano.",tuner:true},
    earStep:{title:"Oído · sube o baja",detail:"Aprende a reconocer la dirección entre dos notas.",guide:"earStep",audio:"earStep",after:"Respuesta del ejemplo: Do → Mi SUBE. Repite ambas notas con tu voz."},
    pulse:{title:"Pulso · 80 BPM",detail:"Aprende a mantener una velocidad regular.",guide:"pulse",audio:"pulse",after:"Sigue contando 1–2–3–4 durante 20 segundos sin audio."},
    pulseRest:{title:"Pulso con silencios",detail:"Aprende a seguir contando aunque falten palmas.",guide:"pulseRest",audio:"pulseRest",after:"Continúa el conteo por dentro durante cada silencio."},
    diction:{title:"Dicción",detail:"Aprende a pronunciar sílabas con claridad antes de cantarlas.",guide:"diction",audio:"diction",after:"Repítelo hablado y después cántalo sobre Do–Re–Mi–Fa–Sol."},
    warmup:{title:"Calentamiento · 5 min",detail:"Activa la voz con una secuencia corta y cómoda.",guide:"warmup",audio:"warmup",after:"Repite La–Si–Do♯–Re–Mi–Re–Do♯–Si–La suavemente.",tuner:true},
    breath:{title:"Respiración 4–2–6",detail:"Aprende a administrar el aire antes de cantar.",guide:"breath",audio:null,after:"Repite 4 veces sin tensión."}
  };
  function playExerciseAudio(kind,done){
    if(kind==="rhythm"){playSequence(clapSeq([0,.55,1.1,1.38,1.66,2.2]),done);return}
    if(kind==="rhythm68"){playSequence(clapSeq([0,.34,.68,1.15,1.49,1.83,2.3,2.64,2.98]),done);return}
    if(kind==="pulse"){playSequence(clapSeq([0,.75,1.5,2.25,3,3.75,4.5,5.25]),done);return}
    if(kind==="pulseRest"){playSequence(clapSeq([0,.75,2.25,3,4.5,5.25]),done);return}
    if(kind==="ear"){playSequence(pianoSeq(["C4","E4","G4"],.66),done);return}
    if(kind==="earStep"){playSequence(pianoSeq(["C4","E4"],.85),done);return}
    if(kind==="arp"){playSequence(pianoSeq(["C4","E4","G4","E4","C4"],.5),done);return}
    if(kind==="warmup"){playSequence(pianoSeq(["A3","B3","Cs4","D4","E4","D4","Cs4","B3","A3"],.48),done);return}
    if(kind==="diction"){speakDictionExample(done);return}
    playSequence(pianoSeq(["C4","D4","E4","F4","G4","F4","E4","D4","C4"],.43),done)
  }
  function startExercise(id){
    const p=document.getElementById("appCorusExercisePanel");if(!p)return;
    const ex=EXERCISES[id]||EXERCISES.vocal;
    p.innerHTML=`<div class="appcorus-exercise-panel appcorus-exercise-teaching"><div class="appcorus-exercise-title"><span>🎓 Práctica guiada</span><h4>${esc(ex.title)}</h4><p>${esc(ex.detail)}</p></div>${beginnerGuideHtml(ex.guide||id)}<div class="appcorus-exercise-actions">${ex.audio?`<button class="primary appcorus-audio-main" data-play-exercise="${id}">▶ Escuchar ejemplo</button>`:""}<button class="appcorus-practice-now" data-practice-read>🎤 Ahora practícalo tú</button>${ex.tuner?'<button data-open-tuner>🎵 Abrir afinador</button>':''}</div><div class="appcorus-exercise-status">${esc(ex.audio?"1. Lee las instrucciones · 2. Escucha el ejemplo · 3. Repítelo tú":"Lee las instrucciones y comienza cuando estés listo")}</div></div>`;
    saveActivity("entrenamiento",ex.title,ex.detail,"training");
    p.querySelector("[data-play-exercise]")?.addEventListener("click",e=>{const status=p.querySelector(".appcorus-exercise-status");e.currentTarget.textContent="🔊 Reproduciendo…";status.textContent="Escucha primero…";playExerciseAudio(ex.audio,()=>{status.textContent=ex.after;e.currentTarget.textContent="▶ Escuchar de nuevo"})});
    p.querySelector("[data-practice-read]")?.addEventListener("click",()=>{const status=p.querySelector(".appcorus-exercise-status");status.textContent=ex.after;saveActivity("entrenamiento",ex.title,"Estabas practicando: "+ex.after,"training")});
    p.querySelector("[data-open-tuner]")?.addEventListener("click",()=>{saveActivity("afinador","Afinador","Abriste el afinador desde un ejercicio de oído.","tuner");mostrarSeccion?.("afinador")});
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


// ======================================================
// APPCORUS V3.8.5.7 · VISOR RÁPIDO HOMOGÉNEO EN ESQUEMAS
// Mantiene Esquemas y Biblioteca como contextos independientes.
// ======================================================
(function appCorusInstalarVisorRapidoEsquemas(){
  "use strict";

  const VISOR_ID = "appCorusEsquemaVisorRapido";
  const CACHE_DRIVE_MAX = 3;
  let retornoFoco = null;
  let renderPdfToken = 0;
  let navegacion = {items:[], indice:-1, claveEsquema:""};
  let touchInicio = null;
  const cacheDrive = new Map();
  const promesasDrive = new Map();

  function ejecutarEnReposo(fn, timeout=1200){
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(()=>fn(), {timeout});
    } else {
      setTimeout(fn, 160);
    }
  }

  function grupoActual(){
    try {
      const grupos = Array.isArray(window.v35EsquemasAgrupadosCache)
        ? window.v35EsquemasAgrupadosCache
        : (typeof v35EsquemasAgrupadosCache !== "undefined" && Array.isArray(v35EsquemasAgrupadosCache) ? v35EsquemasAgrupadosCache : []);
      const indice = Number.isInteger(window.indiceEsquema)
        ? window.indiceEsquema
        : (typeof indiceEsquema !== "undefined" ? indiceEsquema : 0);
      return grupos[indice] || null;
    } catch (_) {
      return null;
    }
  }

  function listaCantosGrupo(){
    const grupo = grupoActual();
    if (!grupo || !Array.isArray(grupo.items)) return [];
    return grupo.items
      .map((item, indiceOriginal)=>({
        item,
        indiceOriginal,
        nombre:String(item?.canto || "").trim(),
        momento:String(item?.momento || "").trim(),
        idArchivo:String(item?.idArchivo || "").trim()
      }))
      .filter(registro=>registro.nombre);
  }

  function claveGrupo(){
    const grupo = grupoActual();
    return grupo ? String(grupo.clave || `${grupo.fecha || ""}-${grupo.hora || ""}-${grupo.descripcion || ""}`) : "";
  }

  function localizarCanto(nombre, idArchivo){
    try {
      return typeof appCorusEsquemaEncontrarCantoCantoral === "function"
        ? appCorusEsquemaEncontrarCantoCantoral(nombre, (typeof appDataCache !== "undefined" ? appDataCache : {}))
        : null;
    } catch(error){
      console.warn("No fue posible localizar el canto para el visor rápido:", error);
      return null;
    }
  }

  function prepararNavegacion(nombreCanto, idArchivo){
    const items = listaCantosGrupo();
    const nombre = String(nombreCanto || "").trim();
    const id = String(idArchivo || "").trim();
    let indice = items.findIndex(r=>r.nombre === nombre && String(r.idArchivo || "") === id);
    if (indice < 0) indice = items.findIndex(r=>r.nombre === nombre);
    navegacion = {items, indice: Math.max(0, indice), claveEsquema: claveGrupo()};
    return navegacion;
  }

  function asegurarVisor(){
    let visor = document.getElementById(VISOR_ID);
    if (visor) return visor;

    visor = document.createElement("div");
    visor.id = VISOR_ID;
    visor.className = "appcorus-esquema-visor-rapido";
    visor.hidden = true;
    visor.setAttribute("aria-hidden", "true");
    visor.innerHTML = `
      <div class="appcorus-esquema-visor-backdrop" data-cerrar-visor></div>
      <section class="appcorus-esquema-visor-dialog" role="dialog" aria-modal="true" aria-labelledby="appCorusEsquemaVisorTitulo">
        <header class="appcorus-esquema-visor-header">
          <div class="appcorus-esquema-visor-heading">
            <span class="appcorus-esquema-visor-contexto">Esquema · letra rápida</span>
            <h2 id="appCorusEsquemaVisorTitulo">Canto</h2>
            <p id="appCorusEsquemaVisorMeta"></p>
            <small id="appCorusEsquemaVisorPosicion" class="appcorus-esquema-visor-posicion"></small>
          </div>
          <button type="button" class="appcorus-esquema-visor-cerrar" data-cerrar-visor aria-label="Cerrar letra">×</button>
        </header>
        <div id="appCorusEsquemaVisorContenido" class="appcorus-esquema-visor-contenido"></div>
        <footer class="appcorus-esquema-visor-footer">
          <button type="button" class="appcorus-esquema-visor-nav" data-canto-anterior>← Anterior</button>
          <button type="button" class="appcorus-esquema-visor-volver" data-cerrar-visor>Esquema</button>
          <button type="button" class="appcorus-esquema-visor-nav" data-canto-siguiente>Siguiente →</button>
        </footer>
      </section>`;

    visor.addEventListener("click", (event)=>{
      if (event.target.closest("[data-cerrar-visor]")) cerrar();
      if (event.target.closest("[data-canto-anterior]")) navegar(-1);
      if (event.target.closest("[data-canto-siguiente]")) navegar(1);
    });

    const dialogo = visor.querySelector(".appcorus-esquema-visor-dialog");
    dialogo?.addEventListener("touchstart", event=>{
      const toque = event.touches?.[0];
      touchInicio = toque ? {x:toque.clientX,y:toque.clientY} : null;
    }, {passive:true});
    dialogo?.addEventListener("touchend", event=>{
      if (!touchInicio) return;
      const toque = event.changedTouches?.[0];
      if (!toque) return;
      const dx = toque.clientX - touchInicio.x;
      const dy = toque.clientY - touchInicio.y;
      touchInicio = null;
      if (Math.abs(dx) >= 70 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        navegar(dx < 0 ? 1 : -1);
      }
    }, {passive:true});

    document.body.appendChild(visor);
    return visor;
  }

  function actualizarNavegacion(){
    const visor = document.getElementById(VISOR_ID);
    if (!visor) return;
    const total = navegacion.items.length;
    const indice = navegacion.indice;
    const actual = total && indice >= 0 ? navegacion.items[indice] : null;
    const anterior = visor.querySelector("[data-canto-anterior]");
    const siguiente = visor.querySelector("[data-canto-siguiente]");
    const posicion = document.getElementById("appCorusEsquemaVisorPosicion");
    if (anterior) anterior.disabled = !(indice > 0);
    if (siguiente) siguiente.disabled = !(indice >= 0 && indice < total - 1);
    if (posicion) {
      posicion.textContent = total > 1
        ? `${indice + 1} de ${total}${actual?.momento ? ` · ${actual.momento}` : ""}`
        : (actual?.momento || "");
    }
  }

  function cerrar(){
    const visor = document.getElementById(VISOR_ID);
    if (!visor || visor.hidden) return;
    renderPdfToken += 1;
    visor.hidden = true;
    visor.setAttribute("aria-hidden", "true");
    document.body.classList.remove("appcorus-visor-rapido-abierto");
    const contenido = document.getElementById("appCorusEsquemaVisorContenido");
    if (contenido) contenido.innerHTML = "";
    if (retornoFoco && document.contains(retornoFoco)) retornoFoco.focus({preventScroll:true});
    retornoFoco = null;
  }

  function escapeSeguro(valor){
    if (typeof window.escaparHtml === "function") return window.escaparHtml(String(valor ?? ""));
    return String(valor ?? "").replace(/[&<>\"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'\"':"&quot;","'":"&#039;"}[c]));
  }

  function renderLetra(canto){
    const letra = String(canto?.letra || "").trim();
    if (!letra) return "";
    return `
      <article class="appcorus-esquema-letra-hoja" aria-label="Letra de ${escapeSeguro(canto.titulo || "canto")}">
        <pre>${escapeSeguro(letra)}</pre>
      </article>`;
  }

  let textoCantoralCache = null;
  let textoCantoralPromesa = null;

  async function obtenerIndiceTextoCantoral(){
    if (textoCantoralCache) return textoCantoralCache;
    if (textoCantoralPromesa) return textoCantoralPromesa;
    textoCantoralPromesa = fetch(`./assets/cantoral/cantoral_texto.json?v=${encodeURIComponent(window.APPCORUS_REVISION || "3.8.5.7")}`, {
      cache:"force-cache"
    })
      .then(respuesta=>{
        if (!respuesta.ok) throw new Error("No se pudo cargar el índice de letras del Cantoral.");
        return respuesta.json();
      })
      .then(datos=>{
        textoCantoralCache = datos?.paginas || {};
        return textoCantoralCache;
      })
      .catch(error=>{
        console.warn("Índice de texto del Cantoral no disponible; se usará PDF:", error);
        return null;
      })
      .finally(()=>{ textoCantoralPromesa = null; });
    return textoCantoralPromesa;
  }

  function paginasDeCanto(canto){
    try {
      if (typeof appCorusCantoralObtenerPaginas === "function") {
        const paginas = appCorusCantoralObtenerPaginas(canto);
        if (Array.isArray(paginas) && paginas.length) return paginas.map(Number).filter(Number.isFinite);
      }
    } catch (_) {}
    const pagina = Number(canto?.paginaPdf || canto?.pagina || 0);
    return pagina > 0 ? [pagina] : [];
  }

  async function obtenerLetraExtraidaCantoral(canto){
    const paginas = paginasDeCanto(canto);
    if (!paginas.length) return "";
    const indice = await obtenerIndiceTextoCantoral();
    if (!indice) return "";

    // Algunas hojas históricas contienen varios cantos (p. ej. Aleluyas o Salmos).
    // En esas páginas preferimos el PDF completo para no mostrar la letra de otro código.
    const primera = indice?.[String(paginas[0])] || null;
    const codigoEsperado = String(canto?.codigo || "").trim().toUpperCase();
    const codigoPagina = String(primera?.codigo || "").trim().toUpperCase();
    if (codigoEsperado && codigoPagina && codigoEsperado !== codigoPagina) return "";

    const partes = paginas
      .map(numero=>String(indice?.[String(numero)]?.texto || "").trim())
      .filter(Boolean);
    return partes.join("\n\n— Continuación —\n\n").trim();
  }

  async function mostrarCantoralTextoOPdf(canto, token){
    const contenido = document.getElementById("appCorusEsquemaVisorContenido");
    if (!contenido) return;
    const texto = await obtenerLetraExtraidaCantoral(canto);
    if (token !== renderPdfToken) return;
    if (texto) {
      contenido.innerHTML = renderLetra({titulo:canto?.titulo || "Canto", letra:texto});
      return;
    }
    contenido.innerHTML = renderHojaCantoral(canto);
    requestAnimationFrame(()=>renderizarHojaCantoral(canto));
  }

  function renderHojaCantoral(canto){
    const pdf = typeof APPCORUS_CANTORAL_PDF !== "undefined" ? APPCORUS_CANTORAL_PDF : "./assets/cantoral/Cantoral_Nueva_Alianza.pdf";
    const pagina = Number(canto?.paginaPdf || canto?.pagina || 1) || 1;
    const url = `${pdf}#page=${pagina}&view=FitH`;
    return `
      <div class="appcorus-esquema-hoja-wrap">
        <div id="appCorusEsquemaPdfEstado" class="appcorus-esquema-pdf-estado" role="status">Preparando letra…</div>
        <div id="appCorusEsquemaPdfPaginas" class="appcorus-esquema-pdf-paginas" aria-live="polite"></div>
        <a class="appcorus-esquema-hoja-externa" href="${escapeSeguro(url)}" target="_blank" rel="noopener noreferrer">Abrir hoja completa ↗</a>
      </div>`;
  }

  async function asegurarPdfJs(){
    if (!window.pdfjsLib) {
      if (typeof appCorusCargarScriptExterno !== "function") throw new Error("El visor interno de PDF no está disponible.");
      await appCorusCargarScriptExterno(
        "appCorusPdfJs",
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
        8000
      );
    }
    if (!window.pdfjsLib) throw new Error("No se pudo cargar el visor de PDF.");
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    return window.pdfjsLib;
  }

  function limpiarTextoExtraidoPdf(texto){
    return String(texto || "")
      .replace(/\u00a0/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{4,}/g, "\n\n\n")
      .trim();
  }

  function textoPdfEsUtil(texto){
    const limpio = limpiarTextoExtraidoPdf(texto);
    if (limpio.length < 24) return false;
    const visibles = limpio.replace(/\s/g, "");
    return visibles.length >= 18;
  }

  async function extraerTextoPaginaPdf(pagina){
    const contenido = await pagina.getTextContent({
      normalizeWhitespace: false,
      disableCombineTextItems: false
    });
    const items = (contenido?.items || [])
      .map(item=>({
        texto:String(item?.str || "").replace(/\u00a0/g," "),
        x:Number(item?.transform?.[4] || 0),
        y:Number(item?.transform?.[5] || 0),
        ancho:Number(item?.width || 0),
        alto:Math.abs(Number(item?.transform?.[3] || item?.height || 10)) || 10
      }))
      .filter(item=>item.texto.trim());

    if (!items.length) return "";

    // Agrupa por renglón usando la coordenada vertical del PDF. Así conservamos
    // mejor la relación acordes/letra que con un simple join de TextContent.
    const lineas=[];
    items
      .sort((a,b)=>b.y-a.y || a.x-b.x)
      .forEach(item=>{
        const tolerancia=Math.max(2.2, Math.min(4.5, item.alto*0.32));
        let linea=lineas.find(l=>Math.abs(l.y-item.y)<=tolerancia);
        if(!linea){
          linea={y:item.y,items:[]};
          lineas.push(linea);
        }
        linea.items.push(item);
      });

    lineas.sort((a,b)=>b.y-a.y);
    const salida=lineas.map(linea=>{
      const piezas=linea.items.sort((a,b)=>a.x-b.x);
      let texto="";
      let finAnterior=null;
      let anchoCaracter=6;
      for(const pieza of piezas){
        const longitud=Math.max(1,pieza.texto.length);
        const estimado=pieza.ancho>0 ? pieza.ancho/longitud : anchoCaracter;
        anchoCaracter=(anchoCaracter*0.7)+(Math.max(3,Math.min(12,estimado))*0.3);
        if(finAnterior!==null){
          const hueco=pieza.x-finAnterior;
          if(hueco>anchoCaracter*0.65){
            const espacios=Math.max(1,Math.min(18,Math.round(hueco/anchoCaracter)));
            texto+=" ".repeat(espacios);
          } else if(texto && !/\s$/.test(texto) && !/^\s/.test(pieza.texto)) {
            texto+=" ";
          }
        }
        texto+=pieza.texto;
        finAnterior=pieza.x+Math.max(pieza.ancho, estimado*longitud);
      }
      return texto.replace(/[ \t]+$/g,"");
    });

    return limpiarTextoExtraidoPdf(salida.join("\n"));
  }

  async function extraerTextoPdfDocumento(pdf, paginas, token){
    const validas=(Array.isArray(paginas)?paginas:[])
      .map(Number)
      .filter(n=>Number.isFinite(n) && n>=1 && n<=pdf.numPages);
    const bloques=[];
    for(let indice=0; indice<validas.length; indice+=1){
      if(token!==renderPdfToken) return "";
      const pagina=await pdf.getPage(validas[indice]);
      if(token!==renderPdfToken) return "";
      const texto=await extraerTextoPaginaPdf(pagina);
      if(textoPdfEsUtil(texto)) bloques.push(texto);
    }
    return limpiarTextoExtraidoPdf(bloques.join("\n\n"));
  }

  async function renderizarPdfDocumento(pdf, paginas, token, titulo){
    const contenedor = document.getElementById("appCorusEsquemaPdfPaginas");
    const estado = document.getElementById("appCorusEsquemaPdfEstado");
    if (!contenedor) return;
    const validas = (Array.isArray(paginas) ? paginas : [])
      .map(Number)
      .filter(n => Number.isFinite(n) && n >= 1 && n <= pdf.numPages);
    if (!validas.length) throw new Error("El documento no contiene páginas visibles.");

    contenedor.innerHTML = "";
    for (let indice = 0; indice < validas.length; indice += 1) {
      if (token !== renderPdfToken) return;
      const numeroPagina = validas[indice];
      const pagina = await pdf.getPage(numeroPagina);
      if (token !== renderPdfToken) return;
      const viewportBase = pagina.getViewport({scale:1});
      const anchoDisponible = Math.max(280, Math.min(contenedor.clientWidth || 760, 900));
      const escalaCss = anchoDisponible / viewportBase.width;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewportRender = pagina.getViewport({scale: escalaCss * dpr});
      const hoja = document.createElement("div");
      hoja.className = "appcorus-esquema-pdf-pagina";
      if (indice > 0) {
        const continuidad = document.createElement("div");
        continuidad.className = "appcorus-esquema-pdf-continuacion";
        continuidad.textContent = "Continuación";
        hoja.appendChild(continuidad);
      }
      const canvas = document.createElement("canvas");
      canvas.className = "appcorus-esquema-pdf-canvas";
      canvas.width = Math.floor(viewportRender.width);
      canvas.height = Math.floor(viewportRender.height);
      canvas.style.width = `${Math.floor(viewportBase.width * escalaCss)}px`;
      canvas.style.height = `${Math.floor(viewportBase.height * escalaCss)}px`;
      canvas.setAttribute("aria-label", `Página ${numeroPagina} de ${titulo || "canto"}`);
      hoja.appendChild(canvas);
      contenedor.appendChild(hoja);
      const contexto = canvas.getContext("2d", {alpha:false});
      contexto.save();
      contexto.fillStyle = "#fff";
      contexto.fillRect(0,0,canvas.width,canvas.height);
      contexto.restore();
      await pagina.render({canvasContext: contexto, viewport: viewportRender}).promise;
    }
    if (estado && token === renderPdfToken) estado.hidden = true;
  }

  async function renderizarHojaCantoral(canto){
    const token = ++renderPdfToken;
    const estado = document.getElementById("appCorusEsquemaPdfEstado");
    try {
      if (typeof appCorusCantoralObtenerPdf !== "function") throw new Error("El visor interno del Cantoral no está disponible.");
      const pdf = await appCorusCantoralObtenerPdf();
      if (token !== renderPdfToken) return;
      let paginas = [];
      if (typeof appCorusCantoralObtenerPaginas === "function") paginas = appCorusCantoralObtenerPaginas(canto);
      if (!Array.isArray(paginas) || !paginas.length) paginas = [Number(canto?.paginaPdf || canto?.pagina || 1) || 1];

      const textoPdf = await extraerTextoPdfDocumento(pdf, paginas, token);
      if (token !== renderPdfToken) return;
      if (textoPdfEsUtil(textoPdf)) {
        const contenido = document.getElementById("appCorusEsquemaVisorContenido");
        if (contenido) contenido.innerHTML = renderLetra({titulo:canto?.titulo || "Canto", letra:textoPdf});
        return;
      }

      await renderizarPdfDocumento(pdf, paginas, token, canto?.titulo || "canto");
    } catch(error) {
      console.error("No fue posible mostrar la hoja del Cantoral dentro del visor rápido:", error);
      if (token !== renderPdfToken) return;
      if (estado) {
        estado.hidden = false;
        estado.innerHTML = `<strong>No pude cargar la letra dentro de AppCorus.</strong><span>Puedes usar “Abrir hoja completa” como alternativa.</span>`;
      }
    }
  }

  function renderFuenteDrive(idArchivo){
    const id = String(idArchivo || "").trim();
    if (!id) return `<div class="appcorus-esquema-visor-vacio">Este canto todavía no tiene letra u hoja vinculada.</div>`;
    const open = `https://drive.google.com/open?id=${encodeURIComponent(id)}`;
    return `
      <div class="appcorus-esquema-hoja-wrap">
        <div id="appCorusEsquemaPdfEstado" class="appcorus-esquema-pdf-estado" role="status">Preparando letra…</div>
        <div id="appCorusEsquemaDriveResultado" aria-live="polite"></div>
        <a class="appcorus-esquema-hoja-externa" href="${open}" target="_blank" rel="noopener noreferrer">Abrir archivo original ↗</a>
      </div>`;
  }

  function base64ABytes(base64){
    const binario = atob(String(base64 || ""));
    const bytes = new Uint8Array(binario.length);
    for (let i = 0; i < binario.length; i += 1) bytes[i] = binario.charCodeAt(i);
    return bytes;
  }

  function guardarCacheDrive(id, datos){
    if (cacheDrive.has(id)) cacheDrive.delete(id);
    cacheDrive.set(id, datos);
    while (cacheDrive.size > CACHE_DRIVE_MAX) {
      const primero = cacheDrive.keys().next().value;
      cacheDrive.delete(primero);
    }
  }

  async function obtenerFuenteDrive(idArchivo){
    const id = String(idArchivo || "").trim();
    if (!id) throw new Error("La referencia del archivo no es válida.");
    if (cacheDrive.has(id)) return cacheDrive.get(id);
    if (promesasDrive.has(id)) return promesasDrive.get(id);

    const promesa = (async()=>{
      const sesion = typeof appCorusV38LeerSesion === "function" ? appCorusV38LeerSesion() : null;
      if (!sesion?.sessionToken) throw new Error("Tu sesión no está disponible.");
      if (typeof URL_API === "undefined" || !URL_API) throw new Error("El servicio de AppCorus no está disponible.");
      const idCoro = String(
        sesion.idCoroActual ||
        sesion.usuario?.idCoro ||
        (typeof obtenerIdCoroActual === "function" ? obtenerIdCoroActual() : "") ||
        ""
      ).trim().toUpperCase();
      const respuesta = await fetch(URL_API, {
        method:"POST",
        cache:"no-store",
        body:JSON.stringify({accion:"obtenerHojaCanto",sessionToken:sesion.sessionToken,idCoro,idArchivo:id})
      });
      const datos = await respuesta.json();
      if (!datos?.ok) throw new Error(datos?.error || "No fue posible preparar la letra del canto.");
      guardarCacheDrive(id, datos);
      return datos;
    })();

    promesasDrive.set(id, promesa);
    try { return await promesa; }
    finally { promesasDrive.delete(id); }
  }

  async function renderizarFuenteDrive(idArchivo, nombre){
    const token = ++renderPdfToken;
    const estado = document.getElementById("appCorusEsquemaPdfEstado");
    const resultado = document.getElementById("appCorusEsquemaDriveResultado");
    try {
      const datos = await obtenerFuenteDrive(idArchivo);
      if (token !== renderPdfToken) return;
      if (String(datos.formato || "").toLowerCase() === "texto") {
        if (!resultado) return;
        const texto = String(datos.texto || "").trim();
        if (!texto) throw new Error("El documento no contiene texto visible.");
        resultado.innerHTML = renderLetra({titulo: datos.nombre || nombre || "Canto", letra:texto});
        if (estado) estado.hidden = true;
        return;
      }
      if (!resultado) return;
      const pdfjs = await asegurarPdfJs();
      const pdf = await pdfjs.getDocument({data:base64ABytes(datos.base64)}).promise;
      if (token !== renderPdfToken) return;
      const paginas = Array.from({length:pdf.numPages}, (_, indice)=>indice+1);

      // Regla del visor rápido: PDF con capa de texto = letra, no hoja renderizada.
      // Esto homogeneiza Google Docs exportados, PDFs normales y el Cantoral.
      const textoPdf = await extraerTextoPdfDocumento(pdf, paginas, token);
      if (token !== renderPdfToken) return;
      if (textoPdfEsUtil(textoPdf)) {
        resultado.innerHTML = renderLetra({titulo: datos.nombre || nombre || "Canto", letra:textoPdf});
        if (estado) estado.hidden = true;
        return;
      }

      // Solo PDFs escaneados/sin texto llegan al respaldo visual.
      resultado.innerHTML = `<div id="appCorusEsquemaPdfPaginas" class="appcorus-esquema-pdf-paginas" aria-live="polite"></div>`;
      await renderizarPdfDocumento(pdf, paginas, token, datos.nombre || nombre || "canto");
    } catch(error) {
      console.error("No fue posible mostrar el archivo de Drive dentro del visor rápido:", error);
      if (token !== renderPdfToken) return;
      if (estado) {
        estado.hidden = false;
        estado.innerHTML = `<strong>No pude preparar esta letra dentro de AppCorus.</strong><span>Usa “Abrir archivo original” como alternativa.</span>`;
      }
    }
  }

  function cantoPorReferencia(ref, respaldo){
    const referencia = String(ref || "").trim();
    const coincidencia = referencia.match(/^cantoral:(C\d{3})$/i);
    if (!coincidencia) return respaldo || null;
    const codigo = coincidencia[1].toUpperCase();
    try {
      return Array.isArray(APPCORUS_CANTORAL)
        ? (APPCORUS_CANTORAL.find(item => String(item?.codigo || "").toUpperCase() === codigo) || respaldo || null)
        : (respaldo || null);
    } catch (_) {
      return respaldo || null;
    }
  }

  function precalentarItem(registro){
    if (!registro?.nombre) return;
    const canto = localizarCanto(registro.nombre, registro.idArchivo);
    const referencia = String(registro.idArchivo || "").trim();
    const esCantoral = /^cantoral:/i.test(referencia);
    const objetivo = cantoPorReferencia(referencia, canto);
    const tieneLetra = Boolean(String(objetivo?.letra || "").trim());
    const tieneHojaCantoral = Boolean(objetivo && Number(objetivo?.paginaPdf || objetivo?.pagina || 0) > 0);
    if (!tieneLetra && tieneHojaCantoral) {
      Promise.resolve(obtenerIndiceTextoCantoral()).catch(()=>{});
      return;
    }
    const esDrive = Boolean(referencia) && !esCantoral;
    if (!tieneLetra && !tieneHojaCantoral && esDrive) {
      const conexion = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (conexion?.saveData || /2g/i.test(String(conexion?.effectiveType || ""))) return;
      obtenerFuenteDrive(referencia).catch(()=>{});
    }
  }

  function precalentarVecinos(indice){
    const candidatos = [indice+1, indice-1]
      .map(i=>navegacion.items[i])
      .filter(Boolean);
    ejecutarEnReposo(()=>candidatos.forEach(precalentarItem), 900);
  }

  function precalentarEsquemaActual(){
    const items = listaCantosGrupo();
    if (!items.length) return;
    ejecutarEnReposo(()=>{
      // El texto del Cantoral pesa mucho menos que el PDF y permite abrir la letra casi al instante.
      let requiereCantoralInterno = false;
      for (const registro of items) {
        const canto = localizarCanto(registro.nombre, registro.idArchivo);
        const objetivo = cantoPorReferencia(registro.idArchivo, canto);
        if (!String(objetivo?.letra || "").trim() && Number(objetivo?.paginaPdf || objetivo?.pagina || 0) > 0) {
          requiereCantoralInterno = true;
          break;
        }
      }
      if (requiereCantoralInterno) Promise.resolve(obtenerIndiceTextoCantoral()).catch(()=>{});
      // Solo precargamos el primer archivo externo; evitamos descargar toda una misa de golpe.
      const primeroDrive = items.find(registro=>registro.idArchivo && !/^cantoral:/i.test(registro.idArchivo));
      if (primeroDrive) precalentarItem(primeroDrive);
    }, 1200);
  }

  function actualizarAyudaEsquema(){
    const card = document.getElementById("cardEsquema");
    if (!card || document.getElementById("appCorusEsquemaAyudaRapida")) return;
    const ayuda = document.createElement("div");
    ayuda.id = "appCorusEsquemaAyudaRapida";
    ayuda.className = "appcorus-esquema-ayuda-rapida";
    ayuda.innerHTML = `<span>📖</span><div><strong>Consulta rápida</strong><small>Toca un canto para ver su letra. Dentro del visor puedes pasar al anterior o al siguiente sin volver a la lista.</small></div>`;
    card.parentNode?.insertBefore(ayuda, card);
  }

  function abrir(canto, nombreCanto, idArchivo, opciones={}){
    const visor = asegurarVisor();
    const estabaAbierto = !visor.hidden;
    if (!estabaAbierto || !retornoFoco) {
      retornoFoco = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }

    const referencia = String(idArchivo || "").trim();
    const esReferenciaCantoral = /^cantoral:/i.test(referencia);
    const esArchivoDrive = Boolean(referencia) && !esReferenciaCantoral;
    const cantoObjetivo = cantoPorReferencia(referencia, canto);
    const titulo = cantoObjetivo?.titulo || nombreCanto || "Canto";
    const metaBase = [cantoObjetivo?.codigo, cantoObjetivo?.uso, cantoObjetivo?.tiempo].filter(Boolean).join(" · ");
    const navActual = navegacion.items[navegacion.indice];
    const meta = [navActual?.momento, metaBase].filter(Boolean).join(" · ");
    document.getElementById("appCorusEsquemaVisorTitulo").textContent = titulo;
    document.getElementById("appCorusEsquemaVisorMeta").textContent = meta || "Letra del esquema";
    actualizarNavegacion();

    const contenido = document.getElementById("appCorusEsquemaVisorContenido");
    renderPdfToken += 1;
    const letra = cantoObjetivo ? renderLetra(cantoObjetivo) : "";
    const tieneHojaCantoral = Boolean(cantoObjetivo && Number(cantoObjetivo?.paginaPdf || cantoObjetivo?.pagina || 0) > 0);

    if (letra) contenido.innerHTML = letra;
    else if (tieneHojaCantoral) contenido.innerHTML = `<div class="appcorus-esquema-pdf-estado" role="status"><strong>Preparando letra…</strong><span>Un momento.</span></div>`;
    else if (esArchivoDrive) contenido.innerHTML = renderFuenteDrive(referencia);
    else contenido.innerHTML = `<div class="appcorus-esquema-visor-vacio">Este canto todavía no tiene letra u hoja vinculada.</div>`;

    visor.hidden = false;
    visor.setAttribute("aria-hidden", "false");
    document.body.classList.add("appcorus-visor-rapido-abierto");
    contenido?.scrollTo({top:0,behavior:"auto"});
    if (!estabaAbierto && opciones.enfocar !== false) visor.querySelector(".appcorus-esquema-visor-cerrar")?.focus({preventScroll:true});

    if (!letra && tieneHojaCantoral) {
      const tokenActual = renderPdfToken;
      requestAnimationFrame(()=>mostrarCantoralTextoOPdf(cantoObjetivo, tokenActual));
    } else if (!letra && esArchivoDrive) {
      requestAnimationFrame(()=>renderizarFuenteDrive(referencia, titulo));
    }

    precalentarVecinos(navegacion.indice);
  }

  function abrirRegistro(indice){
    if (!navegacion.items.length || indice < 0 || indice >= navegacion.items.length) return;
    navegacion.indice = indice;
    const registro = navegacion.items[indice];
    abrir(localizarCanto(registro.nombre, registro.idArchivo), registro.nombre, registro.idArchivo, {enfocar:false});
  }

  function navegar(delta){
    const destino = navegacion.indice + Number(delta || 0);
    if (destino < 0 || destino >= navegacion.items.length) return;
    abrirRegistro(destino);
  }

  window.appCorusEsquemaAbrirCanto = function(nombreCanto, idArchivo = ""){
    prepararNavegacion(nombreCanto, idArchivo);
    abrir(localizarCanto(nombreCanto, idArchivo), nombreCanto, idArchivo);
  };

  window.appCorusEsquemaCerrarVisorRapido = cerrar;
  window.appCorusEsquemaPrecalentarActual = precalentarEsquemaActual;

  // Cada render del esquema prepara en segundo plano el contenido que más probablemente se usará.
  const renderBase = typeof window.renderizarEsquemas === "function" ? window.renderizarEsquemas : null;
  if (renderBase && !renderBase.__appcorus3851) {
    const renderOptimizado = function(data){
      const resultado = renderBase(data);
      actualizarAyudaEsquema();
      precalentarEsquemaActual();
      return resultado;
    };
    renderOptimizado.__appcorus3851 = true;
    window.renderizarEsquemas = renderOptimizado;
    try { renderizarEsquemas = renderOptimizado; } catch (_) {}
  }

  document.addEventListener("keydown", (event)=>{
    const visor = document.getElementById(VISOR_ID);
    if (!visor || visor.hidden) return;
    if (event.key === "Escape") cerrar();
    else if (event.key === "ArrowLeft") navegar(-1);
    else if (event.key === "ArrowRight") navegar(1);
  });

  // Si Esquemas ya estaba visible cuando terminó de cargar esta capa, optimízalo de inmediato.
  ejecutarEnReposo(()=>{
    actualizarAyudaEsquema();
    precalentarEsquemaActual();
  }, 800);

  console.log("✅ AppCorus V3.8.5.7 · Esquemas homogéneos: texto primero incluso para PDF, navegación y precarga activa");
})();

// ======================================================
// APPCORUS V3.8.5.7 · CANTORAL ADMIN: ÍNDICE PRIMERO
// - Administración abre primero búsqueda/índice, no alta.
// - "Agregar canto" abre explícitamente el formulario nuevo.
// - Editar conserva el formulario con el código recibido.
// - En modo administrador, los filtros del índice siempre son visibles.
// ======================================================
(function appCorusV3852CantoralAdminIndexFirst(){
  'use strict';

  const abrirFormularioBase = window.abrirAdminCantoral;
  const irIndiceBase = window.appCorusCantoralV3811IrIndice;
  const renderizarCantosBase = window.renderizarCantos;

  function esAdminCantoral(){
    try { return !!window.appCorusCantoralEsAdminActivo?.(); }
    catch (_) { return false; }
  }

  function mostrarFiltrosAdmin(){
    if (!esAdminCantoral()) return;
    const panel = document.getElementById('cantoralPanelIndice');
    if (!panel || panel.hidden) return;

    const filtros = panel.querySelector('.cantoral-accesos');
    if (filtros) {
      filtros.hidden = false;
      filtros.classList.add('v3852-admin-filtros-visibles');
    }

    // UX 3.8.3.0 agrega un botón para ocultarlos. En administración no se necesita:
    // los filtros deben quedar siempre a la vista.
    const toggle = panel.querySelector('.v3830-filter-toggle');
    const filaToggle = panel.querySelector('.v3830-search-actions');
    if (toggle) {
      toggle.hidden = true;
      toggle.setAttribute('aria-expanded', 'true');
    }
    if (filaToggle && toggle && filaToggle.children.length === 1) {
      filaToggle.hidden = true;
    }

    const buscar = document.getElementById('cantoralBuscar');
    if (buscar && !buscar.value) {
      buscar.setAttribute('placeholder', 'Buscar canto por nombre o código...');
    }
  }

  async function abrirNuevoCanto(){
    if (typeof abrirFormularioBase !== 'function') return;
    const resultado = await abrirFormularioBase.call(window, '');
    setTimeout(parcharBotonesFormulario, 0);
    return resultado;
  }

  function reemplazarClickNuevo(id){
    const original = document.getElementById(id);
    if (!original || original.dataset.v3852Nuevo === '1') return;
    const clon = original.cloneNode(true);
    clon.dataset.v3852Nuevo = '1';
    clon.removeAttribute('onclick');
    original.replaceWith(clon);
    clon.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      abrirNuevoCanto();
    });
  }

  function parcharBotonesFormulario(){
    reemplazarClickNuevo('v3811CantoralNuevo');
    reemplazarClickNuevo('v3811OtroCanto');
  }

  // Acción explícita para cualquier botón "Agregar canto" del índice.
  window.appCorusCantoralAbrirNuevo = abrirNuevoCanto;

  // Abrir Cantoral desde Administración: índice primero.
  // Con código continúa siendo la ruta de edición.
  if (typeof abrirFormularioBase === 'function') {
    window.abrirAdminCantoral = async function(codigoEditar = ''){
      const codigo = String(codigoEditar || '').trim();
      if (codigo) {
        const resultado = await abrirFormularioBase.call(this, codigo);
        setTimeout(parcharBotonesFormulario, 0);
        return resultado;
      }
      if (typeof window.appCorusCantoralV3811IrIndice === 'function') {
        return window.appCorusCantoralV3811IrIndice();
      }
      return abrirFormularioBase.call(this, '');
    };
  }

  // El botón de alta del índice no debe volver a llamar abrirAdminCantoral() sin contexto,
  // porque ahora esa ruta abre el índice por diseño.
  window.appCorusCantoralBotonAdmin = function(){
    if (!esAdminCantoral()) return;
    try { window.appCorusCantoralV3811InyectarEstilos?.(); } catch (_) {}

    const acciones = document.querySelector('#cantoralPanelIndice .cantoral-acciones-indice');
    if (!acciones) return;

    let boton = document.getElementById('appCorusCantoralAgregar');
    if (boton) boton.remove();

    boton = document.createElement('button');
    boton.id = 'appCorusCantoralAgregar';
    boton.type = 'button';
    boton.className = 'cantoral-btn-secundario v3811-btn primary v3852-add-song';
    boton.textContent = '＋ Agregar canto';
    boton.addEventListener('click', abrirNuevoCanto);

    // Colócalo después de "Ver índice A–Z" para que el flujo visual sea
    // Buscar/filtrar → Ver índice → Agregar canto → acciones secundarias.
    const indice = acciones.querySelector('button[onclick*="appCorusCantoralMostrarTodos"]');
    if (indice?.nextSibling) acciones.insertBefore(boton, indice.nextSibling);
    else acciones.appendChild(boton);
  };

  // Al regresar al índice, mantener filtros visibles para administradores.
  if (typeof irIndiceBase === 'function') {
    window.appCorusCantoralV3811IrIndice = async function(...args){
      const resultado = await irIndiceBase.apply(this, args);
      setTimeout(() => {
        try { window.appCorusCantoralBotonAdmin?.(); } catch (_) {}
        mostrarFiltrosAdmin();
      }, 0);
      return resultado;
    };
  }

  // También aplica si el administrador entra al Cantoral desde la navegación normal.
  if (typeof renderizarCantosBase === 'function') {
    window.renderizarCantos = function(...args){
      const resultado = renderizarCantosBase.apply(this, args);
      setTimeout(() => {
        try { window.appCorusCantoralBotonAdmin?.(); } catch (_) {}
        mostrarFiltrosAdmin();
      }, 0);
      return resultado;
    };
  }

  // Algunos botones de "Nuevo/otro canto" se crean después de guardar.
  const observer = new MutationObserver(() => {
    parcharBotonesFormulario();
    mostrarFiltrosAdmin();
  });
  const iniciarObserver = () => {
    const admin = document.getElementById('administracion');
    if (admin) observer.observe(admin, {childList:true, subtree:true});
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciarObserver, {once:true});
  else iniciarObserver();

  setTimeout(() => {
    parcharBotonesFormulario();
    mostrarFiltrosAdmin();
  }, 0);
})();

// ======================================================
// APPCORUS V3.8.5.7 · MOTOR DE TEMA LITÚRGICO AISLADO
// SOLO apariencia: no sustituye ni envuelve funciones de negocio.
// Prioridad: Patronal Reina de los Mártires > Guadalupe > celebración
// explícita > Gaudete/Laetare > tiempo litúrgico > marca.
// ======================================================
(function appCorusTemaLiturgicoAislado(){
  "use strict";

  const GOLD="#D8B44A", GOLD_LIGHT="#F0D77C";
  const BRAND={key:"marca",label:"AppCorus",primary:"#D70000",dark:"#A90000",secondary:"#BF0000",soft:"#FFF0F0",onPrimary:"#FFFFFF",shadow:"rgba(169,0,0,.20)",meta:"#D70000",surface:"#FFFFFF",surface2:"#FFF9F7",border:"#E8D9D8",gold:GOLD};
  const THEMES={
    verde:{key:"verde",label:"Tiempo Ordinario",primary:"#2E7D32",dark:"#1B5E20",secondary:"#3D9142",soft:"#EAF6EC",onPrimary:"#FFFFFF",shadow:"rgba(46,125,50,.20)",meta:"#2E7D32",surface:"#FFFFFF",surface2:"#F7FBF7",border:"#CFE3D2",gold:GOLD},
    morado:{key:"morado",label:"Adviento / Cuaresma",primary:"#6A3D9A",dark:"#4A2B6B",secondary:"#7F55A8",soft:"#F3ECF9",onPrimary:"#FFFFFF",shadow:"rgba(106,61,154,.20)",meta:"#6A3D9A",surface:"#FFFFFF",surface2:"#FAF7FC",border:"#DCCDE8",gold:GOLD},
    rosa:{key:"rosa",label:"Gaudete / Laetare",primary:"#C85B83",dark:"#98405F",secondary:"#E18AAA",soft:"#FCEBF1",onPrimary:"#FFFFFF",shadow:"rgba(200,91,131,.22)",meta:"#C85B83",surface:"#FFFFFF",surface2:"#FFF8FB",border:"#ECC6D3",gold:GOLD},
    blanco:{key:"blanco",label:"Navidad / Tiempo Pascual",primary:"#C6A64B",dark:"#806617",secondary:"#E0C66C",soft:"#FFF9E8",onPrimary:"#342B16",shadow:"rgba(198,166,75,.22)",meta:"#C6A64B",surface:"#FFFFFF",surface2:"#FFFDF8",border:"#E6D7A6",gold:GOLD},
    oro:{key:"oro",label:"Solemnidad · Oro",primary:"#D8B44A",dark:"#8B6A12",secondary:"#F0D77C",soft:"#FFF9E5",onPrimary:"#2F260F",shadow:"rgba(176,133,25,.24)",meta:"#B88B20",surface:"#FFFFFF",surface2:"#FFFDF4",border:"#DFC875",gold:GOLD},
    rojo:{key:"rojo",label:"Semana Santa · Rojo",primary:"#C91524",dark:"#96131D",secondary:"#E0444F",soft:"#FDEEEF",onPrimary:"#FFFFFF",shadow:"rgba(169,21,32,.20)",meta:"#C91524",surface:"#FFFFFF",surface2:"#FFF8F8",border:"#E8C5C8",gold:GOLD},
    azul:{key:"azul",label:"Celebración Mariana",primary:"#2F6FB0",dark:"#1C4F85",secondary:"#4C8CC7",soft:"#EEF6FD",onPrimary:"#FFFFFF",shadow:"rgba(47,111,176,.20)",meta:"#2F6FB0",surface:"#FFFFFF",surface2:"#F7FBFF",border:"#C9DDEF",gold:GOLD},
    guadalupe:{key:"guadalupe",label:"Virgen de Guadalupe",primary:"#18733A",dark:"#0F572B",secondary:"#C91524",soft:"#F4FAF5",onPrimary:"#FFFFFF",shadow:"rgba(24,115,58,.22)",meta:"#18733A",surface:"#FFFFFF",surface2:"#F7FBF7",border:"#D8C675",gold:GOLD},
    patronal:{key:"patronal",label:"Fiesta Patronal · Reina de los Mártires",primary:"#D70000",dark:"#A90000",secondary:"#BF0000",soft:"#FFF0F0",onPrimary:"#FFFFFF",shadow:"rgba(169,0,0,.25)",meta:"#D70000",surface:"#FFFFFF",surface2:"#FFF8F8",border:"#E8C6C6",gold:GOLD}
  };

  const normalizar=v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim();
  const textoEvento=e=>normalizar([e?.titulo,e?.tipo,e?.referencia,e?.celebracion,e?.nombreCelebracion,e?.nombreEvento,e?.descripcion,e?.tiempoLiturgico].filter(Boolean).join(" "));
  const esPatronal=t=>{t=normalizar(typeof t==="object"?textoEvento(t):t);return t.includes("reina de los martires")||t.includes("reina de martires")};
  const esGuadalupe=t=>{t=normalizar(t);return t.includes("guadalupe")||t.includes("guadalupano")||t.includes("guadalupana")};
  const esMariano=t=>{t=normalizar(t);return ["virgen","maria","mariano","mariana","nuestra senora","inmaculada","concepcion","asuncion","fatima","lourdes","carmen","rosario","dolorosa","auxiliadora","medalla milagrosa"].some(x=>t.includes(x))};
  const esRosaTexto=t=>{t=normalizar(t);return /gaudet+e?|laetar+e?/.test(t)||/(?:3|3er|tercer)\s*(?:°|º|o)?\s*domingo.*adviento/.test(t)||/(?:4|4to|cuarto)\s*(?:°|º|o)?\s*domingo.*cuaresma/.test(t)};

  function fechaPascua(anio){
    const a=anio%19,b=Math.floor(anio/100),c=anio%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mes=Math.floor((h+l-7*m+114)/31),dia=((h+l-7*m+114)%31)+1;
    return new Date(anio,mes-1,dia,12,0,0,0);
  }
  const soloFecha=d=>d?new Date(d.getFullYear(),d.getMonth(),d.getDate(),12,0,0,0):null;
  const diasEntre=(a,b)=>Math.round((soloFecha(a)-soloFecha(b))/86400000);
  function primerDomingoAdviento(anio){
    const inicio=new Date(anio,10,27,12,0,0,0);
    while(inicio.getDay()!==0) inicio.setDate(inicio.getDate()+1);
    return inicio;
  }
  function esGaudeteFecha(fecha){return !!fecha&&diasEntre(fecha,primerDomingoAdviento(fecha.getFullYear()))===14}
  function esLaetareFecha(fecha){return !!fecha&&diasEntre(fecha,fechaPascua(fecha.getFullYear()))===-21}

  function temaEspecialPorFecha(fecha,texto=""){
    if(!fecha) return null;
    const t=normalizar(texto), pascua=fechaPascua(fecha.getFullYear()), delta=diasEntre(fecha,pascua);
    if(fecha.getMonth()===11&&fecha.getDate()===25) return THEMES.oro;
    if(delta===0) return THEMES.oro;
    if(delta===-7) return THEMES.rojo;
    if(delta>=-6&&delta<=-4) return THEMES.morado;
    if(delta===-3) return THEMES.blanco;
    if(delta===-2) return THEMES.rojo;
    if(delta===-1&&t.includes("vigilia")) return THEMES.blanco;
    if(esGaudeteFecha(fecha)||esLaetareFecha(fecha)) return THEMES.rosa;
    return null;
  }

  function temaDesdeTiempo(tiempo,fecha=null){
    const t=normalizar(tiempo); if(!t) return temaEspecialPorFecha(fecha,"");
    if(esRosaTexto(t)) return THEMES.rosa;
    const fechaEspecial=temaEspecialPorFecha(fecha,t); if(fechaEspecial) return fechaEspecial;
    if(t.includes("adviento")||t.includes("cuaresma")) return THEMES.morado;
    if(t.includes("navidad")) return THEMES.blanco;
    if(t.includes("pascua")||t.includes("pascual")) return THEMES.blanco;
    if(t.includes("tiempo ordinario")||t==="ordinario"||t.includes(" ordinario")) return THEMES.verde;
    if(t.includes("semana santa")) return THEMES.morado;
    return null;
  }

  function tiempoEvento(e){
    try{if(typeof window.appCorusTiempoLiturgicoEvento==="function")return String(window.appCorusTiempoLiturgicoEvento(e)||e?.tiempoLiturgico||"").trim()}catch(_){}
    return String(e?.tiempoLiturgico||"").trim();
  }
  function fechaEvento(e){
    const raw=String(e?.fechaISO||e?.fecha||"").trim(); if(!raw) return null;
    const hora=String(e?.hora||"12:00").slice(0,5)||"12:00",d=new Date(`${raw}T${hora}:00`); return Number.isNaN(d.getTime())?null:d;
  }
  function temaCelebracion(e){
    if(!e) return null; const t=textoEvento(e),f=fechaEvento(e);
    if(esPatronal(t)) return THEMES.patronal;
    if(esGuadalupe(t)) return THEMES.guadalupe;
    if(esRosaTexto(t)) return THEMES.rosa;
    if(esMariano(t)) return THEMES.azul;
    if(t.includes("domingo de resurreccion")||t.includes("domingo de pascua")||t.includes("25 de diciembre")||t.includes("natividad del senor")) return THEMES.oro;
    if(t.includes("domingo de ramos")||t.includes("viernes santo")) return THEMES.rojo;
    if(t.includes("jueves santo")||t.includes("vigilia pascual")) return THEMES.blanco;
    if(t.includes("lunes santo")||t.includes("martes santo")||t.includes("miercoles santo")) return THEMES.morado;
    return temaEspecialPorFecha(f,t)||temaDesdeTiempo(tiempoEvento(e),f);
  }

  function aplicarTema(tema,etiqueta=""){
    const t=tema||BRAND,root=document.documentElement;
    if(root.dataset.appcorusLiturgia===t.key&&root.dataset.appcorusLiturgiaLabel===String(etiqueta||t.label||"")) return;
    root.dataset.appcorusLiturgia=t.key;
    root.dataset.appcorusLiturgiaLabel=String(etiqueta||t.label||"");
    const vars={
      "--appcorus-lit-primary":t.primary,"--appcorus-lit-dark":t.dark,"--appcorus-lit-secondary":t.secondary,"--appcorus-lit-soft":t.soft,"--appcorus-lit-on-primary":t.onPrimary,"--appcorus-lit-shadow":t.shadow,"--appcorus-lit-surface":t.surface,"--appcorus-lit-surface-2":t.surface2,"--appcorus-lit-border":t.border,"--appcorus-lit-gold":t.gold||GOLD,
      "--reina-rojo":t.primary,"--reina-rojo-oscuro":t.dark,"--reina-rojo-secundario":t.secondary,"--reina-borgona":t.primary,"--reina-borgona-oscuro":t.dark,"--reina-oro":GOLD,"--reina-oro-fuerte":GOLD_LIGHT,"--reina-oro-claro":GOLD_LIGHT,
      "--ac-primary":t.primary,"--ac-primary-700":t.dark,"--ac-primary-900":t.dark,"--ac-accent":GOLD,"--app-primary":t.primary,"--app-primary-2":t.secondary,"--x-red":t.primary,"--x-red-dark":t.dark,"--x-red-soft":t.secondary,"--r-b":t.primary,"--r-b2":t.dark,"--r-b3":t.secondary
    };
    Object.entries(vars).forEach(([k,v])=>root.style.setProperty(k,v));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content",t.meta);
    const header=document.querySelector(".app-header"); if(header) header.dataset.liturgiaLabel=String(etiqueta||t.label||"");
  }

  const mismoDia=(a,b)=>a&&b&&a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();
  function eventosActuales(){try{return Array.isArray(window.appDataCache?.eventos)?window.appDataCache.eventos:[]}catch(_){return[]}}
  function tiempoGeneralActual(eventos,ahora){
    const xs=eventos.map(e=>({e,f:fechaEvento(e),t:tiempoEvento(e)})).filter(x=>x.f&&x.t).sort((a,b)=>a.f-b.f);
    const hoy=xs.find(x=>mismoDia(x.f,ahora)); if(hoy) return hoy.t;
    const prev=[...xs].reverse().find(x=>x.f<=ahora); if(prev) return prev.t;
    const prox=xs.find(x=>x.f>=ahora); return prox?.t||"";
  }
  function temaGeneral(){
    const ahora=new Date(),eventos=eventosActuales(),hoy=eventos.filter(e=>mismoDia(fechaEvento(e),ahora));
    const patronal=hoy.find(e=>esPatronal(textoEvento(e))); if(patronal) return THEMES.patronal;
    const guadalupe=hoy.find(e=>esGuadalupe(textoEvento(e))); if(guadalupe) return THEMES.guadalupe;
    const rosa=hoy.find(e=>esRosaTexto(textoEvento(e))||esRosaTexto(tiempoEvento(e))); if(rosa) return THEMES.rosa;
    const mariano=hoy.find(e=>esMariano(textoEvento(e))); if(mariano) return THEMES.azul;
    const fechaEspecial=temaEspecialPorFecha(ahora,""); if(fechaEspecial) return fechaEspecial;
    return temaDesdeTiempo(tiempoGeneralActual(eventos,ahora),ahora)||BRAND;
  }

  function contextoEsquema(){
    try{
      const grupos=Array.isArray(window.v35EsquemasAgrupadosCache)?window.v35EsquemasAgrupadosCache:[],idx=Number(window.indiceEsquema||0),grupo=grupos[idx],item=grupo?.items?.[0];
      if(grupo){
        const eventos=eventosActuales(),id=String(item?.idEvento||"").trim();
        if(id){const e=eventos.find(x=>String(x.idEvento||"").trim()===id);if(e)return {evento:e,texto:textoEvento(e),fecha:fechaEvento(e)}}
        const fg=String(grupo.fechaISO||grupo.fecha||"").trim(),hg=String(grupo.hora||"").slice(0,5);
        const e=eventos.find(x=>{const f=String(x.fechaISO||x.fecha||"").trim(),h=String(x.hora||"").slice(0,5);return fg&&f===fg&&(!hg||!h||h===hg)});if(e)return {evento:e,texto:textoEvento(e),fecha:fechaEvento(e)};
        const partes=[grupo.titulo,grupo.descripcion,grupo.tiempoLiturgico,grupo.tipo,grupo.nombre,...(Array.isArray(grupo.items)?grupo.items.flatMap(x=>[x.titulo,x.descripcion,x.tiempoLiturgico,x.tipo,x.nombreCelebracion,x.celebracion]):[])].filter(Boolean).join(" ");
        const d=fg?new Date(`${fg}T12:00:00`):null; return {evento:null,texto:partes,fecha:d&&!Number.isNaN(d.getTime())?d:null};
      }
    }catch(_){}
    const card=document.querySelector("#cardEsquema"),seccion=document.getElementById("esquemas");
    const texto=[card?.textContent,seccion?.querySelector("h2,h3")?.textContent].filter(Boolean).join(" ");
    return {evento:null,texto,fecha:null};
  }
  function esquemaVisible(){
    const s=document.getElementById("esquemas"); if(!s||s.hidden) return false;
    const st=getComputedStyle(s); return st.display!=="none"&&st.visibility!=="hidden";
  }
  function temaDesdeTexto(texto,fecha=null){
    const t=normalizar(texto); if(!t) return null;
    if(esPatronal(t)) return THEMES.patronal;
    if(esGuadalupe(t)) return THEMES.guadalupe;
    if(esRosaTexto(t)) return THEMES.rosa;
    if(esMariano(t)) return THEMES.azul;
    if(t.includes("domingo de resurreccion")||t.includes("domingo de pascua")||t.includes("25 de diciembre")||t.includes("natividad del senor")) return THEMES.oro;
    if(t.includes("domingo de ramos")||t.includes("viernes santo")) return THEMES.rojo;
    if(t.includes("jueves santo")||t.includes("vigilia pascual")) return THEMES.blanco;
    if(t.includes("lunes santo")||t.includes("martes santo")||t.includes("miercoles santo")) return THEMES.morado;
    return temaEspecialPorFecha(fecha,t)||temaDesdeTiempo(t,fecha);
  }

  function actualizarTema(){
    let tema=null,etiqueta="";
    if(esquemaVisible()){
      const ctx=contextoEsquema(); tema=ctx.evento?temaCelebracion(ctx.evento):temaDesdeTexto(ctx.texto,ctx.fecha); etiqueta=tema?.label||"";
    }
    if(!tema){tema=temaGeneral();etiqueta=tema.label}
    aplicarTema(tema,etiqueta);
  }

  window.appCorusAplicarTemaLiturgico=function(valor,contexto=""){
    const tema=(typeof valor==="object"&&valor)?temaCelebracion(valor):temaDesdeTexto(`${valor||""} ${contexto||""}`,new Date());
    aplicarTema(tema||BRAND,(tema||BRAND).label);
  };
  window.appCorusRestaurarTemaGeneral=function(){aplicarTema(temaGeneral(),temaGeneral().label)};

  let pendiente=false;
  function programar(){
    if(pendiente)return; pendiente=true;
    setTimeout(()=>{pendiente=false;try{actualizarTema()}catch(e){console.warn("AppCorus tema:",e)}},60);
  }
  document.addEventListener("click",()=>{programar();setTimeout(programar,140)},true);
  window.addEventListener("hashchange",programar);
  window.addEventListener("popstate",programar);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)programar()});
  const iniciar=()=>{
    programar();
    const raiz=document.querySelector("main")||document.body;
    if(raiz&&typeof MutationObserver!=="undefined"){
      const observer=new MutationObserver(programar);
      observer.observe(raiz,{childList:true,subtree:true});
    }
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar,{once:true});else iniciar();
})();
