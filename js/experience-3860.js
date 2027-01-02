// ======================================================
// APPCORUS V3.8.6.0 · ENTRENAMIENTO GUIADO PARA PRINCIPIANTES
// ======================================================
(function(){
  "use strict";
  const VERSION="3.8.6.0";
  const LAST_KEY="appcorus_ultima_actividad_v3837";
  const PREF_KEY="appcorus_biblioteca_preferencias_v3837";
  const ROUTINE_KEY="appcorus_rutina_entrenamiento_v3838";
  const ROUTINES={
    quick:{name:"Rutina rápida",minutes:5,subtitle:"Activa voz y oído cuando tienes poco tiempo.",steps:[
      {id:"breath",icon:"🫁",title:"Respiración",minutes:1,detail:"Inhala 4 tiempos, sostén 2 y suelta en 6 sin levantar hombros."},
      {id:"warmup",icon:"✨",title:"Calentamiento suave",minutes:1,detail:"Sirena cómoda, sin forzar graves ni agudos."},
      {id:"vocal",icon:"🎤",title:"Vocalización · 5 notas",minutes:2,detail:"Do–Re–Mi–Fa–Sol–Fa–Mi–Re–Do con una vocal cómoda."},
      {id:"ear",icon:"👂",title:"Afinación y oído",minutes:1,detail:"Escucha una frase melódica completa y repítela."}
    ]},
    daily:{name:"Rutina de hoy",minutes:10,subtitle:"Preparación equilibrada para ensayo o práctica personal.",steps:[
      {id:"breath",icon:"🫁",title:"Respiración",minutes:1,detail:"Respira profundo y controla la salida de aire."},
      {id:"warmup",icon:"✨",title:"Calentamiento vocal",minutes:2,detail:"Sirenas y labios suaves para despertar la voz."},
      {id:"vocal",icon:"🎤",title:"Vocalización · 5 notas",minutes:3,detail:"Escala de cinco notas y regreso; las vocales se practican en Dicción."},
      {id:"ear",icon:"👂",title:"Afinación y oído",minutes:2,detail:"Escucha un patrón corto, memorízalo y repítelo."},
      {id:"rhythm",icon:"🥁",title:"Ritmo",minutes:1,detail:"Repite el patrón con palmas manteniendo el pulso."},
      {id:"diction",icon:"🗣️",title:"Dicción",minutes:1,detail:"Vocales claras y consonantes precisas sin tensión."}
    ]},
    full:{name:"Rutina completa",minutes:15,subtitle:"Trabajo completo de respiración, voz, oído, ritmo y dicción.",steps:[
      {id:"breath",icon:"🫁",title:"Respiración y postura",minutes:2,detail:"Alinea postura y controla la salida de aire."},
      {id:"warmup",icon:"✨",title:"Calentamiento vocal",minutes:3,detail:"Labios, sirenas y resonancia suave."},
      {id:"vocal",icon:"🎤",title:"Vocalización",minutes:4,detail:"Escalas de cinco notas y arpegios cómodos."},
      {id:"ear",icon:"👂",title:"Afinación y oído",minutes:2,detail:"Imita frases melódicas y conserva su ritmo."},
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

  // Las ilustraciones se comparten con Teoría y Entrenamiento.
  // Si el módulo aún no está disponible se conserva el símbolo de cada botón.
  const art = window.AppCorusEntrenamiento?.art;
  const sticker = (kind, fallback="") => art?.sticker?.(kind) || fallback;
  document.querySelectorAll("#ac3920LibraryHome [data-ac-art]").forEach(button=>{
    const icon = button.querySelector(".ac3920-area-icon");
    if(icon && art?.sticker) icon.innerHTML=sticker(button.dataset.acArt);
  });

  // ---------- INICIO ----------
  function enhanceHome(data){
    const c=document.getElementById("inicioEventos"); if(!c) return;
    c.querySelectorAll(".appcorus-home-today,.appcorus-home-foryou,.ac3950-home-scheme").forEach(n=>n.remove());
    // Recuperar los bloques de Inicio de V3.9.4.8, conservando el acceso
    // directo al esquema y el próximo ensayo/celebración de V3.9.5.0.
    c.querySelector(".inicio-proximamente")?.remove();
    c.querySelector(".inicio-acciones")?.remove();
    c.querySelector(".ac3950-home-next")?.remove();
    const now=new Date(), today=isoLocal(now);
    const validos=events(data).map(e=>({...e,_date:eventDate(e)})).filter(e=>e._date && !/cancelad[oa]/i.test(String(e.estado||"")) && e.cancelado!==true).sort((a,b)=>a._date-b._date);
    const all=validos.filter(e=>e._date>=now);
    const ensayo=e=>String(e.rolEvento||"").toUpperCase()==="ENSAYO"||/ensayo/i.test(e.tipo||"");
    const principal=all[0], proximaCelebracion=all.find(e=>!ensayo(e)), proximoEnsayo=all.find(ensayo);
    const secundarios=[proximaCelebracion,proximoEnsayo].filter(e=>e&&e!==principal);
    if(secundarios.length){
      const block=document.createElement("section");block.className="appcorus-home-today ac3950-home-next";
      block.innerHTML=secundarios.map(e=>`<div class="appcorus-home-section-head"><h3>${ensayo(e)?"Próximo ensayo":"Próxima celebración"}</h3></div><article class="appcorus-today-card"><div class="appcorus-today-time">${esc(e._date.toLocaleDateString("es-MX",{day:"numeric",month:"short"}))}</div><div class="appcorus-today-info"><strong>${esc(e.titulo||e.tipo||"Actividad")}</strong><small>${esc(String(e.hora||"").slice(0,5))}${e.lugar?" · "+esc(e.lugar):""}</small></div></article>`).join("");
      c.appendChild(block);
    }
    const relacionado=principal&&ensayo(principal)?validos.find(e=>e.idActividad&&e.idActividad===principal.idActividad&&!ensayo(e)):null;
    const destino=relacionado||proximaCelebracion;
    const tieneEsquema=destino&&(schemes(data).some(e=>String(e.idEvento||"")===String(destino.idEvento||""))||schemeForEvent(data,destino));
    if(tieneEsquema){
      const btn=document.createElement("button");btn.type="button";btn.className="ac3950-home-scheme";btn.textContent="Ver esquema de "+(destino.titulo||"la celebración");
      btn.addEventListener("click",()=>{if(typeof window.appCorusCalendarioAbrirEsquema==="function")window.appCorusCalendarioAbrirEsquema(destino.idEvento);else mostrarSeccion?.("esquemas");});
      c.appendChild(btn);
    }

    const hoy=validos.filter(e=>isoLocal(e._date)===today);
    if(hoy.length){
      const block=document.createElement("section");block.className="appcorus-home-today";
      block.innerHTML=`<div class="appcorus-home-section-head"><h3>Hoy en el coro</h3><span>${hoy.length} ${hoy.length===1?"actividad":"actividades"}</span></div><div class="appcorus-today-list">${hoy.map(e=>`<article class="appcorus-today-card"><div class="appcorus-today-time">${esc(String(e.hora||"—").slice(0,5))}</div><div class="appcorus-today-info"><strong>${esc(e.titulo||e.tipo||"Actividad")}</strong><small>${esc(e.lugar||e.tipo||"")}</small></div><button type="button" class="appcorus-mini-go" data-home-event="${esc(e.idEvento||"")}">Ver</button></article>`).join("")}</div>`;
      c.appendChild(block);
      block.querySelectorAll("[data-home-event]").forEach(b=>b.addEventListener("click",()=>{
        const evento=hoy.find(e=>String(e.idEvento||"")===b.dataset.homeEvent);
        saveActivity("calendario","Evento del día","Revisaste "+(evento?.titulo||"un evento"),"calendar");
        if(evento&&typeof window.appCorus3949SeleccionarFecha==="function")window.appCorus3949SeleccionarFecha(isoLocal(evento._date));
        mostrarSeccion?.("ensayos");
        window.renderizarCalendario?.(data);
      }));
    }

    const last=getActivity();
    // Mantener los accesos de práctica y aprendizaje; el esquema ya tiene
    // su propio botón, así que no repetirlo en la sugerencia del día.
    const block=document.createElement("section");
    block.className="appcorus-home-foryou";
    const lastAction=last?.type==="cantoral"?"cantoral":String(last?.action||"library");
    // Si Continuar ya abre Entrenamiento, ofrecer Teoría en la segunda tarjeta.
    const next=lastAction==="training"
      ? {area:"Teoría musical", title:"Aprende desde cero", detail:"Repasa las notas, el ritmo y los intervalos.", action:"theory", label:"Ver temas"}
      : {area:"Entrenamiento", title:"Desafío musical", detail:"Practica con ocho retos de oído, lectura, ritmo y voz.", action:"training", label:"Ir a entrenar"};
    const resumeIcon={training:"ear",tuner:"voice",calendar:"free"}[lastAction]||"read";
    block.innerHTML=`
      <div class="appcorus-home-section-head"><h3>Para ti</h3></div>
      <div class="appcorus-foryou-grid">
        <article class="appcorus-smart-card continue">
          <span class="ac-home-art" aria-hidden="true">${sticker(resumeIcon,"♫")}</span>
          <span class="appcorus-smart-kicker">${last?"Tu última actividad":"Biblioteca"}</span>
          <h4>${esc(last?.title||"Explora la Biblioteca")}</h4>
          <p>${esc(last ? last.detail||"Retoma donde te quedaste." : "Encuentra cantos y aprende a tu ritmo.")}</p>
          <button type="button" data-smart-action="${esc(lastAction)}">${last?"Continuar":"Abrir Biblioteca"}</button>
        </article>
        <article class="appcorus-smart-card suggestion">
          <span class="ac-home-art" aria-hidden="true">${art?.buddy?.()||"♪"}</span>
          <span class="appcorus-smart-kicker">${next.area}</span>
          <h4>${next.title}</h4>
          <p>${next.detail}</p>
          <button type="button" data-smart-action="${next.action}">${next.label}</button>
        </article>
      </div>`;
    c.appendChild(block);
    block.querySelectorAll("[data-smart-action]").forEach(b=>b.addEventListener("click",()=>openSmartAction(b.dataset.smartAction)));
  }
  function openSmartAction(action){
    if(action==="calendar"){mostrarSeccion?.("ensayos");return}
    if(action==="schemes"){mostrarSeccion?.("esquemas");return}
    if(action==="tuner"){mostrarSeccion?.("afinador");return}
    mostrarSeccion?.("cantos");
    if(action==="cantoral"){appCorusBibliotecaMostrar?.("cantos");return}
    if(action==="theory"){
      if(typeof window.appCorusCourseOpen==="function")window.appCorusCourseOpen();
      else appCorusBibliotecaMostrar?.("teoria");
      return;
    }
    if(action==="training"){appCorusBibliotecaMostrar?.("teoria");appCorusLibrarySelect?.("training");return}
    appCorusBibliotecaMostrar?.("inicio");
  }
  const baseHome=window.renderizarInicio;
  if(typeof baseHome==="function") window.renderizarInicio=function(data){baseHome(data);enhanceHome(data)};

  // ---------- CALENDARIO ----------
  let calView="week", calFilter="all";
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
    const filterButton=bar.querySelector(".appcorus-calendar-filter-btn");
    filterButton.setAttribute("aria-expanded","false");
    filterButton.addEventListener("click",()=>{
      filters.hidden=!filters.hidden;
      filterButton.setAttribute("aria-expanded",String(!filters.hidden));
    });
    bar.querySelectorAll("[data-cal-view]").forEach(b=>b.addEventListener("click",()=>{calView=b.dataset.calView;renderAltCalendar(data)}));
    filters.querySelectorAll("[data-cal-filter]").forEach(b=>b.addEventListener("click",()=>{calFilter=b.dataset.calFilter;renderAltCalendar(data)}));
    renderAltCalendar(data);
  }
  function renderAltCalendar(data){
    const marcarOpcion=(b,activa)=>{
      b.classList.toggle("activo",activa);
      b.setAttribute("aria-pressed",String(activa));
    };
    document.querySelectorAll("[data-cal-view]").forEach(b=>marcarOpcion(b,b.dataset.calView===calView));
    document.querySelectorAll("[data-cal-filter]").forEach(b=>marcarOpcion(b,b.dataset.calFilter===calFilter));
    const panel=document.querySelector("#calendarioEventos .calendario-panel"); if(!panel)return;
    const grid=panel.querySelector(".calendar-grid"); let alt=panel.querySelector(".appcorus-calendar-altview"); if(!alt){alt=document.createElement("div");alt.className="appcorus-calendar-altview";panel.appendChild(alt)}
    globalThis.PlanCoro?.navegacion(panel,calView,data);
    if(grid) grid.style.display=calView==="month"?"grid":"none"; if(calView==="month"){
      alt.innerHTML="";
      const allMonth=events(data);
      panel.querySelectorAll(".calendar-day[data-day]").forEach(dayEl=>{
        const day=Number(dayEl.dataset.day||0);
        const dayEvents=allMonth.filter(e=>{const d=eventDate(e);return d&&d.getFullYear()===añoActual&&d.getMonth()===mesActual&&d.getDate()===day&&passesFilter(e)});
        const wrap=dayEl.querySelector(".appcorus-calendario-eventos");
        if(wrap){wrap.innerHTML=dayEvents.slice(0,2).map(e=>`<span class="appcorus-calendario-mini ${typeof appCorusClaseLiturgicaEvento==='function'?appCorusClaseLiturgicaEvento(e):''}">${esc(e.titulo||e.tipo||'Evento')}</span>`).join('')+(dayEvents.length>2?`<span class="appcorus-calendario-mas">+${dayEvents.length-2}</span>`:'')}
        globalThis.PlanCoro?.marcaMes(dayEl,appCorusCalendarioFechaISO(day));
        dayEl.classList.toggle("has-event",dayEvents.length>0);
        dayEl.classList.toggle("sin-coincidencia",calFilter!=="all"&&!dayEvents.length);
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
      alt.innerHTML=`<div class="appcorus-calendar-week">${days.map(d=>{const key=isoLocal(d);const ev=all.filter(e=>isoLocal(e._date)===key);return `<article class="appcorus-week-day ${key===isoLocal(new Date())?'hoy':''}"><button type="button" class="appcorus-week-date" data-cal-day="${key}" aria-pressed="${key===appCorusCalendarioDiaSeleccionado}"><span>${esc(d.toLocaleDateString("es-MX",{weekday:"short"}))}</span><strong>${d.getDate()}</strong><span>${esc(d.toLocaleDateString("es-MX",{month:"short"}))}</span></button><div class="appcorus-week-events">${globalThis.PlanCoro?.semana(key)||""}${ev.length?ev.map(e=>`<div class="appcorus-week-event" data-agenda-id="${esc(e.idEvento||"")}"><strong>${esc(String(e.hora||"—").slice(0,5))} · ${esc(e.titulo||e.tipo||"Actividad")}</strong><small>${esc(e.tipo||"")}${e.lugar?` · ${esc(e.lugar)}`:""}</small></div>`).join(""):'<small>Sin actividades</small>'}</div></article>`}).join("")}</div>`;
    }
    alt.querySelectorAll("[data-cal-day]").forEach(el=>el.addEventListener("click",()=>{
      const d=new Date(el.dataset.calDay+"T12:00:00");
      mesActual=d.getMonth();añoActual=d.getFullYear();appCorusCalendarioDiaSeleccionado=el.dataset.calDay;
      mostrarEventosDia(d.getDate(),true);
      globalThis.PlanCoro?.seleccionSemana(d,panel);
      alt.querySelectorAll("[data-cal-day]").forEach(b=>b.setAttribute("aria-pressed",String(b===el)));
    }));
    alt.querySelectorAll("[data-agenda-id]").forEach(el=>el.addEventListener("click",()=>{const e=all.find(x=>String(x.idEvento||"")===el.dataset.agendaId);saveActivity("calendario",e?.titulo||"Calendario",`Revisaste ${e?.tipo||"una actividad"}.`,"calendar"); if(e?._date){ mesActual=e._date.getMonth(); añoActual=e._date.getFullYear(); appCorusCalendarioDiaSeleccionado=isoLocal(e._date); renderizarCalendario(appDataCache||data); setTimeout(()=>mostrarEventosDia(e._date.getDate(),true),0) }}));
  }
  const baseCal=window.renderizarCalendario;
  if(typeof baseCal==="function")window.renderizarCalendario=function(data){baseCal(data);setTimeout(()=>{if(typeof appDataCache==="undefined"||appDataCache===data)addCalendarControls(data)},0)};

  // ---------- BIBLIOTECA ----------
  const LIB={instrument:"guitarra",quality:"mayor",root:"Do",section:"chords"};
  const roots=["Do","Re","Mi","Fa","Sol","La","Si"];
  const G=window.AppCorusGuia, trail=[];
  let linked=null;
  const isTool=section=>["chords","scales","circles","pulse","listen"].includes(section);
  const workspace=()=>document.getElementById("appCorusLibraryWorkspace");
  const areaLabel=()=>document.getElementById("ac3920LibraryAreaTitle");
  function resetLinks(){trail.length=0;linked=null}
  function linkLabel(){
    const prev=trail.at(-1);
    if(!prev)return "";
    const from=prev.state.section;
    return from==="training"?(prev.node.querySelector(".et-welcome")?"Volver a Entrenamiento":"Volver al reto"):
      from==="theory"?"Volver a la actividad":"Volver a "+LIB_ITEMS[from][1];
  }
  function labelWorkspace(){
    const w=workspace(),back=w?.parentElement.querySelector("[data-library-back]");
    if(back)back.textContent="← "+(trail.length?linkLabel():"Volver a "+(isTool(LIB.section)?"herramientas":"formación"));
    const label=areaLabel();
    if(label)label.textContent=LIB_ITEMS[LIB.section][1];
  }
  // Se conserva el nodo original junto con sus respuestas, selecciones y controles.
  function openLinked(data){
    const w=workspace();if(!w||!G)return;
    stopTraining();
    const active=document.activeElement;
    trail.push({state:{...LIB},node:w,linked,active:w.contains(active)?active:null});
    const area=w.cloneNode(false);
    w.replaceWith(area);
    linked=data;
    Object.assign(LIB,{section:data.section,root:data.root||"Do",quality:data.quality||"mayor",harmonic:!!data.harmonic,
      cadence:!!data.cadence,instrument:data.instrument||LIB.instrument});
    renderLibraryWorkspace();
    const target=area.querySelector("h3")||area;
    target.tabIndex=-1;target.focus({preventScroll:true});
    (LIB.section==="training"?area:area.parentElement).scrollIntoView({block:"start"});
  }
  function returnLinked(){
    const w=workspace();if(!trail.length||!w)return;
    stopTraining();
    const prev=trail.pop();
    linked=prev.linked;Object.assign(LIB,prev.state);
    w.replaceWith(prev.node);
    labelWorkspace();
    const welcome=prev.node.querySelector(".et-welcome");
    if(welcome)renderLibraryWorkspace();
    const target=welcome?prev.node.querySelector('[data-go="guided"]'):prev.active||prev.node.querySelector(".et-feedback:not([hidden]),h3");
    (target||prev.node).focus({preventScroll:true});
    (target||prev.node).scrollIntoView({block:target?"center":"start"});
  }
  function pathways(){
    if(!G)return {};
    const has=s=>trail.some(x=>x.state.section===s);
    return {
      back:trail.length?returnLinked:null,backLabel:linkLabel(),
      instrument:LIB.instrument,
      tool:trail.some(x=>isTool(x.state.section))?null:(tool,instrument)=>openLinked({...tool,instrument:instrument||tool.instrument||LIB.instrument}),
      practice:has("training")?null:(topic,index,instrument,material)=>openLinked({section:"training",topic,index,instrument:instrument||LIB.instrument,material}),
      lesson:has("theory")?null:(topic,index)=>openLinked({section:"theory",topic,index})
    };
  }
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
  // Una herramienta a la vez; los accesos directos de Inicio siguen funcionando.
  const LIB_ITEMS={
    chords:["♫","Acordes","Guitarra y mandolina"],
    scales:["♮","Escalas","Mayores y menores"],
    circles:["↻","Círculos armónicos","Progresiones y diagramas"],
    pulse:["♩","Pulso y ritmo","Marca los tiempos con palmas"],
    listen:["♪","Escucha guiada","Compara sonidos, intervalos y voz"],
    theory:["♩","Aprende desde cero","Notas, escalas, intervalos y tonalidad"],
    training:["♪","Entrenamiento","Desafíos de oído, lectura, ritmo y voz"]
  };
  function libraryHub(){
    resetLinks();
    const c=document.getElementById("bibliotecaMusicalHerramientas");if(!c)return;
    stopTraining();
    const tools=window.appCorusBibliotecaModo==="herramientas";
    if(areaLabel())areaLabel().textContent=tools?"Herramientas musicales":"Formación musical";
    const illustrations={pulse:"rhythm",listen:"ear",chords:"build",scales:"read",circles:"review",theory:"free",training:"ear"};
    const ids=tools?["chords","scales","circles"]:["theory","training"];
    if(tools&&G)ids.push("pulse","listen");
    c.dataset.inicializado="3837";
    c.innerHTML=`<div class="appcorus-library-hub ac3920-tool-hub"><div class="ac3920-tool-menu"><div class="ac3920-tool-list">${ids.map(id=>{const [ic,t,d]=LIB_ITEMS[id];return `<button type="button" class="ac3920-area" data-lib-section="${id}"><span class="ac3920-area-icon" aria-hidden="true">${sticker(illustrations[id],ic)}</span><span><strong>${t}</strong><small>${d}</small></span><span class="ac3920-chevron" aria-hidden="true">›</span></button>`}).join("")}${tools?'<button type="button" class="ac3920-area" data-library-tuner><span class="ac3920-area-icon" aria-hidden="true">'+sticker("voice","♯")+'</span><span><strong>Afinador</strong><small>Afinación cromática</small></span><span class="ac3920-chevron" aria-hidden="true">›</span></button>':''}</div></div><div class="ac3920-tool-detail" hidden><button type="button" class="ac3920-back" data-library-back>← Volver a ${tools?"herramientas":"formación"}</button><div id="appCorusLibraryWorkspace" class="appcorus-library-workspace"></div></div></div>`;
    c.querySelectorAll("[data-lib-section]").forEach(b=>b.addEventListener("click",()=>selectLibrary(b.dataset.libSection)));
    c.querySelector("[data-library-tuner]")?.addEventListener("click",()=>{stopTraining();mostrarSeccion("afinador")});
    c.querySelector("[data-library-back]")?.addEventListener("click",()=>{if(trail.length){returnLinked();return}stopTraining();libraryHub();c.querySelector("[data-lib-section]")?.focus()});
  }
  function selectLibrary(section){
    if(!LIB_ITEMS[section])return;
    resetLinks();
    const target=isTool(section)?"herramientas":"teoria";
    if(window.appCorusBibliotecaModo!==target)window.appCorusBibliotecaMostrar(target);
    const c=document.getElementById("bibliotecaMusicalHerramientas");
    if(!c?.querySelector(".ac3920-tool-detail"))libraryHub();
    stopTraining();
    LIB.section=section;LIB.harmonic=false;LIB.cadence=false;
    if(section==="theory"){courseReferenceMode=false;courseIndex=courseRead().index;courseSelected=null;courseHide=false;courseFound=0}
    c.querySelector(".ac3920-tool-menu").hidden=true;
    c.querySelector(".ac3920-tool-detail").hidden=false;
    renderLibraryWorkspace();
    saveActivity("biblioteca",LIB_ITEMS[section][1],`Última actividad en ${LIB_ITEMS[section][1]}.`,section==="training"?"training":"library");
  }
  window.appCorusLibrarySelect=selectLibrary;
  function controls(extra="") {return `<div class="appcorus-choice-row"><button data-lib-inst="guitarra" class="${LIB.instrument==='guitarra'?'activo':''}">Guitarra</button><button data-lib-inst="mandolina" class="${LIB.instrument==='mandolina'?'activo':''}">Mandolina</button></div>${extra}`}
  function rootControls(){return `<div class="appcorus-choice-row">${roots.map(r=>`<button data-lib-root="${r}" class="${LIB.root===r?'activo':''}">${r}</button>`).join("")}</div><div class="appcorus-choice-row"><button data-lib-quality="mayor" class="${LIB.quality==='mayor'?'activo':''}">Mayor</button><button data-lib-quality="menor" class="${LIB.quality==='menor'?'activo':''}">Menor</button></div>`}
  function libraryScaleInfo(){
    const A=window.AppCorusAudio3960,key=A?.KEYS.findIndex(k=>k[0]===LIB.root)??-1;
    if(A&&key>=0)return A.pattern(G?G.scaleId(LIB):LIB.quality==="menor"?"minor":"major",{key,octave:4}).slice(0,7).map(e=>({pc:e.notes[0]%12,name:e.label.replace(/\d+$/,"")}));
    const chrom=["Do","Do♯","Re","Re♯","Mi","Fa","Fa♯","Sol","Sol♯","La","La♯","Si"];
    return (typeof appCorusBibliotecaNotasEscala==="function"?appCorusBibliotecaNotasEscala(LIB.root,LIB.quality):[]).map(name=>({name,pc:chrom.indexOf(name)}));
  }
  function scaleSvg(){
    const info=libraryScaleInfo(),tun=LIB.instrument==="guitarra"?[["Mi",4],["La",9],["Re",2],["Sol",7],["Si",11],["Mi",4]]:[["Sol",7],["Re",2],["La",9],["Mi",4]];
    const w=720,h=55+tun.length*38;let s=`<svg class="appcorus-scale-svg" viewBox="0 0 ${w} ${h}">`;
    for(let f=0;f<=12;f++){const x=70+f*50;s+=`<line class="fret" x1="${x}" y1="25" x2="${x}" y2="${h-20}"/><text x="${x+24}" y="17" text-anchor="middle">${f}</text>`}
    tun.forEach(([open,pc],i)=>{const y=42+i*38;s+=`<line class="string" x1="70" y1="${y}" x2="720" y2="${y}"/><text x="35" y="${y+4}" text-anchor="middle">${open}</text>`;for(let f=0;f<=12;f++){const n=info.find(n=>n.pc===(pc+f)%12);if(n){const x=70+f*50+25;const root=n===info[0];s+=`<circle class="${root?'root':'tone'}" cx="${x}" cy="${y}" r="11"/><text class="note-text" x="${x}" y="${y+3}" text-anchor="middle">${esc(n.name)}</text>`}}});return s+`</svg>`;
  }
  function renderLibraryWorkspace(prepare=false){
    stopTraining();
    const w=document.getElementById("appCorusLibraryWorkspace");if(!w)return;
    labelWorkspace();
    w.classList.toggle("et-workspace",LIB.section==="training"&&!prepare&&!!window.AppCorusEntrenamiento);
    if(LIB.section==="pulse"||LIB.section==="listen"){
      renderListening(w);
    }else if(LIB.section==="chords"){
      w.innerHTML=`<div class="appcorus-library-workspace-head"><div><h3>Acordes</h3><p>Selecciona instrumento, nota y tipo para ver la posición.</p></div></div>${controls()}${rootControls()}<div id="appcorusChordVisual">${typeof appCorusBibliotecaDiagramaAcorde==='function'?appCorusBibliotecaDiagramaAcorde(LIB.instrument,LIB.root,LIB.quality):''}</div><div data-ac3960-tool></div>`;
    }else if(LIB.section==="scales"){
      const notes=libraryScaleInfo().map(n=>n.name);w.innerHTML=`<div class="appcorus-library-workspace-head"><div><h3>Escalas</h3><p>Visualiza las notas sobre el diapasón de guitarra o mandolina.</p></div></div>${controls()}${rootControls()}<div class="biblioteca-notas-escala">${notes.map((n,i)=>`<span class="${i===0?'tonica':''}">${esc(n)}</span>`).join("")}</div><div class="appcorus-scale-board">${scaleSvg()}</div><div data-ac3960-tool></div>`;
    }else if(LIB.section==="circles"){
      const prog=currentProgression();
      const diagram=(ch)=>{
        const html=typeof appCorusDiagramaAcordeNombre==="function"
          ? appCorusDiagramaAcordeNombre(LIB.instrument,ch,true)
          : `<span class="appcorus-chord">${esc(ch)}</span>`;
        return `<div class="appcorus-circle-chord"><div class="appcorus-circle-chord-name">${esc(chordNameEs(ch))}</div>${html}</div>`;
      };
      const formula=LIB.cadence?(LIB.quality==="mayor"?"I – IV – V – I":"i – iv – V – i"):LIB.quality==="mayor"?"I – vi – ii – V7":"i – VI – iv – V7";
      const ejemplo=prog.map(chordNameEs).join(' · ');
      w.innerHTML=`<div class="appcorus-library-workspace-head"><div><h3>Círculos armónicos</h3><p>Progresiones tradicionales para acompañamiento. Cada acorde incluye su diagrama; en guitarra la 6.ª cuerda está arriba y la 1.ª abajo.</p></div></div>${controls()}${rootControls()}<div class="appcorus-circle-grid"><div class="appcorus-progression appcorus-progression-main"><div class="appcorus-progression-title"><div><strong>${LIB.cadence?"Progresión":"Círculo"} de ${LIB.root} ${LIB.quality}</strong><small>${formula}</small></div><span>${esc(ejemplo)}</span></div><div class="appcorus-progression-diagrams">${prog.map(diagram).join("")}</div></div></div><div class="ac3960-player"><button type="button" data-ac3960-circle>▶ Escuchar progresión</button><p class="ac3960-now" data-ac3960-circle-status role="status">Acordes de referencia (no digitaciones exactas).</p></div>`;
    }else if(LIB.section==="theory"){
      renderCourse();
    }else if(!prepare && window.AppCorusEntrenamiento){
      window.AppCorusEntrenamiento.mount(w,{
        ...pathways(),focus:linked?.section==="training"?linked:null,
        prepare:()=>renderLibraryWorkspace(true)
      });
    }else{
      const saved=getRoutineState();
      const continueHtml=saved&&saved.routine&&ROUTINES[saved.routine]&&!saved.done?`<article class="appcorus-routine-continue"><div><span>Continuar rutina</span><strong>${esc(ROUTINES[saved.routine].name)}</strong><small>Paso ${Math.min((saved.step||0)+1,ROUTINES[saved.routine].steps.length)} de ${ROUTINES[saved.routine].steps.length}</small></div><button data-resume-routine>Continuar</button></article>`:"";
      w.innerHTML=`<div class="appcorus-library-workspace-head"><div><h3>Preparación vocal</h3><p>Calentamiento y práctica sin puntuación.</p><button type="button" class="ac3920-back" data-back-training>← Entrenamiento</button></div></div>${continueHtml}<div class="ac3920-training-choice" aria-label="Tipo de entrenamiento"><button type="button" data-training-choice="rutinas" aria-pressed="true">Rutinas guiadas</button><button type="button" data-training-choice="libre" aria-pressed="false">Ejercicios individuales</button></div><section class="appcorus-routine-zone"><div class="appcorus-routine-zone-head"><div><span class="appcorus-routine-kicker">Rutinas guiadas</span><h4>Elige cuánto tiempo tienes hoy</h4></div><small>Tu progreso se guarda en este dispositivo</small></div><div class="appcorus-routine-grid">${Object.entries(ROUTINES).map(([id,r],i)=>`<article class="appcorus-routine-card ${id==='daily'?'recommended':''}">${id==='daily'?'<span class="appcorus-routine-badge">Recomendada</span>':''}<div class="appcorus-routine-time">${r.minutes}<small>min</small></div><div class="appcorus-routine-info"><strong>${esc(r.name)}</strong><p>${esc(r.subtitle)}</p><span>${r.steps.length} pasos</span></div><button data-routine="${id}">▶ Iniciar</button></article>`).join("")}</div></section><section class="appcorus-individual-zone" hidden><div class="appcorus-individual-head"><div><span class="appcorus-routine-kicker">Práctica libre</span><h4>Ejercicios individuales</h4></div></div><div class="appcorus-training-list">${[
        ["vocal","🎤","Vocalización · 5 notas","Escala ascendente y descendente · piano"],["vocalArp","🎹","Vocalización · arpegio","Arpegio completo · grados 1–3–5–8–5–3–1"],["vowels","🗣️","Vocales","Ma–Me–Mi–Mo–Mu sobre 5 notas"],["rhythm","👏","Ritmo · 4/4 básico","Patrón de palmas con negras y corcheas"],["rhythm68","👏","Ritmo · 6/8","Dos pulsos grandes subdivididos en tres"],["ear","👂","Afinación y oído","Memoriza una frase melódica y repite"],["earStep","👂","Oído · sube o baja","Compara dos notas y reconoce la dirección"],["pulse","⏱️","Pulso · tempo ajustable","Palmas regulares manteniendo el tiempo"],["pulseRest","⏱️","Pulso con silencios","Sigue contando aunque no haya palma"],["diction","🗣️","Dicción","Ma–Me–Mi–Mo–Mu con claridad"],["warmup","✨","Calentamiento · 5 min","Respiración + piano + vocalización"],["breath","🫁","Respiración","4 tiempos inhalar · 2 sostener · 6 soltar"]
      ].map(([id,ic,t,s])=>`<article class="appcorus-training-card"><div class="appcorus-training-icon">${ic}</div><div><strong>${t}</strong><small>${s}</small></div><button data-exercise="${id}">Practicar</button></article>`).join("")}</div></section><div id="appCorusExercisePanel"></div>`;
      w.querySelector("[data-back-training]").onclick=()=>selectLibrary("training");
      w.querySelectorAll("[data-training-choice]").forEach(b=>b.addEventListener("click",()=>{
        stopTraining();
        const libre=b.dataset.trainingChoice==="libre";
        w.querySelectorAll("[data-training-choice]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
        w.querySelector(".appcorus-routine-zone").hidden=libre;
        w.querySelector(".appcorus-individual-zone").hidden=!libre;
      }));
      w.querySelectorAll("[data-routine]").forEach(b=>b.addEventListener("click",()=>startRoutine(b.dataset.routine)));
      w.querySelector("[data-resume-routine]")?.addEventListener("click",()=>resumeRoutine());
      w.querySelectorAll("[data-exercise]").forEach(b=>b.addEventListener("click",()=>startExercise(b.dataset.exercise)));
    }
    const key=window.AppCorusAudio3960?.KEYS.findIndex(k=>k[0]===LIB.root)??0;
    if(LIB.section==="chords")mountMusicPlayer(w.querySelector("[data-ac3960-tool]"),"chords",LIB.quality==="menor"?"minorTriad":"majorTriad",{fixed:true,key,lockKey:true});
    if(LIB.section==="scales")mountMusicPlayer(w.querySelector("[data-ac3960-tool]"),"scale",G?G.scaleId(LIB):LIB.quality==="menor"?"minor":"major",{fixed:true,key,lockKey:true});
    const circleButton=w.querySelector("[data-ac3960-circle]");
    if(circleButton)circleButton.onclick=()=>{
      const A=window.AppCorusAudio3960,status=w.querySelector("[data-ac3960-circle-status]");
      if(!A){status.textContent="Actualiza la aplicación para escuchar.";return}
      if(circleButton.dataset.playing==="1"){A.stop();return}
      const events=currentProgression().map(ch=>({...G.chordEvent(ch),label:chordNameEs(ch)}));
      const cards=w.querySelectorAll(".appcorus-circle-chord");
      const point=i=>cards.forEach((card,n)=>card.classList.toggle("mg-current",i===n));
      circleButton.dataset.playing="1";circleButton.textContent="■ Detener";
      A.play(events,{bpm:72},{step:(e,i)=>{point(i);status.textContent=(i+1)+" de "+events.length+" · "+e.label},done:ok=>{point(-1);circleButton.dataset.playing="0";circleButton.textContent="▶ Escuchar progresión";status.textContent=ok?"Progresión terminada":"Audio detenido"},error:msg=>{point(-1);circleButton.dataset.playing="0";circleButton.textContent="▶ Escuchar progresión";status.textContent=msg}});
    };
    if(G&&["chords","scales","circles"].includes(LIB.section))renderApplication(w);
    for(const [id,prop] of [["inst","instrument"],["root","root"],["quality","quality"]]){
      const attr="data-lib-"+id;
      w.querySelectorAll("["+attr+"]").forEach(b=>{
        const value=b.getAttribute(attr);
        b.setAttribute("aria-pressed",String(LIB[prop]===value));
        b.addEventListener("click",()=>{
          if(LIB[prop]===value)return;
          LIB[prop]=value;
          if(id==="quality")LIB.harmonic=false;
          renderLibraryWorkspace();
          w.querySelector('['+attr+'="'+value+'"]')?.focus({preventScroll:true});
        });
      });
    }
  }
  function currentProgression(){
    if(!LIB.cadence)return circles[LIB.quality][LIB.root];
    return (LIB.quality==="mayor"?cadenceMajor(LIB.root):cadenceMinor(LIB.root)).map(s=>s.replace(/♯/g,"#").replace(/♭/g,"b"));
  }
  function activityLinks(box,topic,index,material){
    const {lesson,practice}=pathways();
    if(!lesson&&!practice)return;
    const links=document.createElement("div");links.className="mg-actions";
    links.innerHTML=(practice?'<button class="mg-primary" type="button" data-mg-run>Practicar con 3 retos</button>':"")+
      (lesson?'<button type="button" data-mg-read>Ver explicación</button>':"");
    box.append(links);
    if(practice)links.querySelector("[data-mg-run]").onclick=()=>practice(topic,index,LIB.instrument,material);
    if(lesson)links.querySelector("[data-mg-read]").onclick=()=>lesson(topic,index);
  }
  function renderApplication(w){
    const circle=LIB.section==="circles",scale=LIB.section==="scales";
    const place=w.querySelector(circle?".appcorus-circle-grid":scale?".biblioteca-notas-escala":"#appcorusChordVisual");
    const info=G.material(LIB,circle?currentProgression():null);
    if(circle||scale&&LIB.quality==="menor"){
      const toggle=document.createElement("div");
      toggle.className="appcorus-choice-row";
      const prop=circle?"cadence":"harmonic";
      toggle.innerHTML=(circle?["Círculo","Regreso al inicio"]:["Natural","Armónica"]).map((label,i)=>
        `<button type="button" data-mg-variant="${i}" class="${!!LIB[prop]===!!i?"activo":""}" aria-pressed="${!!LIB[prop]===!!i}">${label}</button>`).join("");
      place.before(toggle);
      toggle.querySelectorAll("button").forEach((b,i)=>b.onclick=()=>{
        LIB[prop]=!!i;renderLibraryWorkspace();w.querySelector('[data-mg-variant="'+i+'"]')?.focus({preventScroll:true});
      });
    }
    const box=document.createElement("section");box.className="mg-idea mg-tool";
    box.innerHTML=`<h4>${esc(info.title)} · ${esc(LIB.instrument)}</h4><p>${esc(info.action)}</p>
      <div class="mg-notes" role="group" aria-label="Escuchar por separado">${info.labels.map((name,i)=>
        `<button type="button" aria-label="Escuchar ${esc(name)}, posición ${i+1}" data-mg-note="${i}"><small>${i+1}</small>${esc(name)}</button>`).join("")}</div>
      <p role="status" class="mg-status">Pulsa un nombre para escucharlo.</p>`;
    if(scale)place.replaceWith(box);else place.before(box);
    const status=box.querySelector(".mg-status");
    box.querySelectorAll("[data-mg-note]").forEach((b,i)=>b.onclick=()=>{
      stopTraining();
      b.classList.add("mg-current");
      const event=info.events[i];
      status.textContent=(i+1)+" · "+(circle?chordNameEs(event.label):info.labels[i]);
      const clear=()=>b.classList.remove("mg-current");
      window.AppCorusAudio3960.play([{...event,beats:1.5}],{bpm:72},{done:clear,error:msg=>{clear();status.textContent=msg}});
    });
    activityLinks(box,info.topic,info.index,info);
    const help=document.createElement("details");help.className="mg-extra";
    const legend=scale?"El cero significa tocar al aire. Sigue una línea de izquierda a derecha para subir por los trastes. El círculo destacado marca la primera nota de la escala.":
      "El círculo vacío indica que la cuerda se toca al aire. La cruz pide omitirla. El punto marca dónde pisar. Una barra une varias cuerdas que se presionan con el mismo dedo.";
    help.innerHTML=`<summary>Cómo leer el diagrama</summary><p>Arriba está ${LIB.instrument==="mandolina"?"el par más grave":"la cuerda más grave"}. ${legend}</p>
      <button type="button" class="ac3920-back" data-mg-tune>Afinar ${esc(LIB.instrument)}</button>`;
    box.after(help);
    help.querySelector("[data-mg-tune]").onclick=e=>openToolTuner(e.currentTarget);
  }
  function openToolTuner(origin){
    const tuner=document.getElementById("afinadorPanel");
    if(!tuner)return;
    stopTraining();
    mostrarSeccion("afinador");
    if(typeof window.cambiarModoVisible==="function")window.cambiarModoVisible(LIB.instrument);
    const back=document.createElement("button");back.type="button";back.className="ac3920-back";
    back.setAttribute("data-mg-tuner-back","true");back.textContent="← Volver a "+LIB_ITEMS[LIB.section][1];
    tuner.before(back);
    back.onclick=()=>{
      mostrarSeccion("cantos");
      if(origin.isConnected){origin.focus({preventScroll:true});origin.scrollIntoView({block:"center"})}
    };
  }
  function renderListening(w){
    const pulse=LIB.section==="pulse",group=pulse?"rhythm":linked?.group||"notes";
    const groups={notes:"Altura",tones:"Tonos",intervals:"Intervalos",voice:"Voz"};
    const examples={notes:"octaves",tones:"semitones",intervals:"3M",voice:"vowels",rhythm:"pulse"};
    w.innerHTML=`<div class="appcorus-library-workspace-head"><h3>${LIB_ITEMS[LIB.section][1]}</h3></div>
      ${pulse?"":`<div class="appcorus-choice-row">${Object.entries(groups).map(([k,label])=>
        `<button type="button" data-mg-group="${k}" aria-pressed="${k===group}" class="${k===group?"activo":""}">${label}</button>`).join("")}</div>`}
      <div data-mg-player></div><div data-mg-links></div>`;
    const player=w.querySelector("[data-mg-player]"),box=w.querySelector("[data-mg-links]");
    function select(kind,initial){
      stopTraining();
      w.querySelectorAll("[data-mg-group]").forEach(b=>{
        const active=b.dataset.mgGroup===kind;b.classList.toggle("activo",active);b.setAttribute("aria-pressed",String(active));
      });
      mountMusicPlayer(player,kind,initial||examples[kind]);
      const select=player.querySelector("[data-ac3960-pattern]");
      if(!select)return;
      const refresh=()=>{
        const id=select.value,iv=window.AppCorusAudio3960.INTERVALS.findIndex(r=>r[0]===id);
        const topic=id==="chromatic"?"tones":kind;
        const index=({natural:1,chromatic:2,values:1,shortValues:2,pulseRest:3,meter2:4,meter3:4,rhythm68:4,rhythm:1,entry:2,ear:1,earStep:1,naturalSteps:2})[id]??
          (kind==="intervals"?(iv<0?3:iv<5?0:iv<9?1:2):0);
        box.replaceChildren();
        activityLinks(box,topic,index);
      };
      select.addEventListener("change",refresh);refresh();
    }
    w.querySelectorAll("[data-mg-group]").forEach(b=>b.onclick=()=>select(b.dataset.mgGroup));
    select(group,linked?.pattern);
  }
  // V3.9.5.7 · Ruta formativa: lectura, oído y aplicación al coro.
  const COURSE_KEY="appcorus_ruta_musical_3957";
  const COURSE_NOTES=["Do","Do♯","Re","Re♯","Mi","Fa","Fa♯","Sol","Sol♯","La","La♯","Si"];
  const LETTERS=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
  const COURSE_FLATS={1:["Re♭","D♭"],3:["Mi♭","E♭"],6:["Sol♭","G♭"],8:["La♭","A♭"],10:["Si♭","B♭"]};
  const COURSE_CHROMATIC_AUDIO=["C4","Cs4","D4","Ds4","E4","F4","Fs4","G4","Gs4","A4","As4","B4","C5"];
  function courseNoteLabel(pc){const alt=COURSE_FLATS[pc];return COURSE_NOTES[pc]+" ("+LETTERS[pc]+")"+(alt?" / "+alt[0]+" ("+alt[1]+")":"");}
  const COURSE_FIGURES=[
    {name:"Redonda",symbol:"𝅝",rest:"𝄻",beats:"4",kind:"whole",flags:0},
    {name:"Blanca",symbol:"𝅗𝅥",rest:"𝄼",beats:"2",kind:"half",flags:0},
    {name:"Negra",symbol:"𝅘𝅥",rest:"𝄽",beats:"1",kind:"quarter",flags:0},
    {name:"Corchea",symbol:"𝅘𝅥𝅮",rest:"𝄾",beats:"½",kind:"eighth",flags:1},
    {name:"Semicorchea",symbol:"𝅘𝅥𝅯",rest:"𝄿",beats:"¼",kind:"sixteenth",flags:2},
    {name:"Fusa",symbol:"𝅘𝅥𝅰",rest:"𝅀",beats:"⅛",kind:"thirtysecond",flags:3},
    {name:"Semifusa",symbol:"𝅘𝅥𝅱",rest:"𝅁",beats:"1/16",kind:"sixtyfourth",flags:4}
  ];
  function courseFigureMark(f){return '<span class="ac3958-music-glyph '+f.kind+'" aria-hidden="true">'+f.symbol+'</span>'}
  function courseRestMark(f){return '<span class="ac3958-music-glyph ac3958-rest-glyph '+f.kind+'" aria-hidden="true">'+f.rest+'</span>'}
  function courseFiguresVisual(){
    return '<div class="ac3957-visual-label">Figuras y silencios · duración en 4/4</div><div class="ac3958-figures-wrap"><table class="ac3958-figure-table"><thead><tr><th scope="col">Figura</th><th scope="col">Nombre</th><th scope="col">Pulsos</th><th scope="col">Silencio</th></tr></thead><tbody>'+COURSE_FIGURES.map(f=>'<tr><td>'+courseFigureMark(f)+'</td><th scope="row">'+f.name+'</th><td>'+f.beats+'</td><td>'+courseRestMark(f)+'<span class="ac3958-sr">Silencio de '+f.name.toLowerCase()+'</span></td></tr>').join("")+'</tbody></table></div><p class="ac3957-visual-caption">Cada figura dura la mitad de la anterior. Un silencio de la misma figura ocupa ese tiempo sin cantar ni tocar. El puntillo añade la mitad de su duración.</p><div class="ac3958-beat-example"><strong>Una redonda = dos blancas = cuatro negras</strong><div aria-label="Cuatro pulsos"><span>1</span><span>2</span><span>3</span><span>4</span></div><div aria-label="Una redonda de cuatro pulsos"><i style="grid-column:1/-1">Redonda</i></div><div aria-label="Dos blancas de dos pulsos"><i style="grid-column:span 2">Blanca</i><i style="grid-column:span 2">Blanca</i></div><div aria-label="Cuatro negras de un pulso"><i>Negra</i><i>Negra</i><i>Negra</i><i>Negra</i></div></div>';
  }
  function courseChromaticVisual(){
    return '<div class="ac3957-visual-label">Las 12 notas de la escala cromática</div><div class="ac3958-chromatic-grid">'+COURSE_NOTES.map((note,i)=>{const alt=COURSE_FLATS[i];return '<button type="button" data-course-note="'+i+'" class="ac3958-note '+(alt?"ac3958-altered":"ac3958-natural")+'" aria-label="Escuchar '+courseNoteLabel(i)+'"><strong>'+note+'</strong><small>'+LETTERS[i]+'</small>'+(alt?'<span>'+alt[0]+' · '+alt[1]+'</span>':'')+'</button>'}).join("")+'</div><button type="button" class="ac3958-octave" data-course-note="12"><strong>Do · C</strong><small>Octava superior · el ciclo vuelve a empezar</small></button><p class="ac3957-visual-caption">Las notas sombreadas tienen dos nombres habituales para la misma altura (enarmonía). ♯ sube medio tono y ♭ baja medio tono. Entre Mi y Fa, y entre Si y Do, ya hay un semitono.</p>';
  }
  const COURSE_LESSONS=[
    {title:"Las notas musicales",short:"Notas y cifrado",concept:"Hay siete notas naturales: Do, Re, Mi, Fa, Sol, La y Si. Al añadir las cinco alturas intermedias con sostenidos o bemoles obtenemos las 12 alturas de una octava. Después se repite Do, una octava más aguda. En los cantos también verás el cifrado americano.",visual:"notes",steps:["Escucha las siete notas naturales y después la escala cromática completa de ida y vuelta. Toca cualquier casilla para oír esa nota.","Lee primero las siete notas naturales. Después observa las cinco sombreadas y sus nombres equivalentes, por ejemplo Do♯ y Re♭.","Canta despacio algunas notas en un registro cómodo, imitando el piano. En guitarra o mandolina, toca una cuerda al aire y avanza un traste cada vez.","Busca C, D y G en la letra de un canto: representan Do, Re y Sol. Una letra sola suele indicar un acorde mayor, no la nota que necesariamente debes cantar."],audio:COURSE_CHROMATIC_AUDIO,audioLabel:"Escuchar las 12 notas y la octava",q:"¿Qué nota representa la letra G?",choices:["Fa","Sol","La"],correct:1,why:"G corresponde a Sol. El cifrado americano usa C, D, E, F, G, A y B; las alteraciones se escriben con ♯ o ♭."},
    {title:"Tonos y semitonos",short:"Tonos y semitonos",concept:"El semitono es el paso más pequeño entre dos notas consecutivas de nuestro sistema musical. Dos semitonos forman un tono. En guitarra y mandolina, avanzar un traste equivale a subir un semitono.",visual:"tones",steps:["Escucha Do, Do♯ y Re. Cada salto es de un semitono.","En tu instrumento, toca una cuerda al aire y después los trastes 1 y 2 de la misma cuerda.","Compara Mi–Fa y Si–Do: esas notas naturales están separadas por un solo semitono. Do♯ y Re♭ suenan a la misma altura en la afinación habitual, aunque se escriben distinto."],audio:["C4","Cs4","D4"],audioLabel:"Escuchar los semitonos",q:"Si avanzas dos trastes en la misma cuerda, ¿cuánto subes?",choices:["Un tono","Un semitono","Una octava"],correct:0,why:"Cada traste sube un semitono; dos trastes equivalen a un tono."},
    {title:"La escala musical",short:"Escala mayor y menor",concept:"Una escala organiza las notas alrededor de una tónica. La escala mayor sigue el patrón tono, tono, semitono, tono, tono, tono, semitono. La menor natural sigue T–S–T–T–S–T–T.",visual:"scale",steps:["Escucha la escala de Do mayor y observa los ocho nombres; el último Do está una octava arriba.","Canta los nombres lentamente, luego regresa de Do a Do.","Compara con La menor natural: tiene las mismas notas naturales, pero su centro es La. Prueba ambas en la herramienta Escalas."],audio:["C4","D4","E4","F4","G4","A4","B4","C5"],audioLabel:"Escuchar Do mayor",q:"¿Qué nota es la tónica de una escala de Sol mayor?",choices:["Do","Re","Sol"],correct:2,why:"La tónica es la nota que da nombre a la escala y funciona como referencia."},
    {title:"Intervalos",short:"Distancia entre notas",concept:"Un intervalo mide la distancia entre dos notas. Se cuenta incluyendo la primera y la última. Su calidad también depende de los semitonos: Do–Mi es una tercera mayor (4), Do–Mi♭ es una tercera menor (3).",visual:"intervals",steps:["Escucha por separado todas las segundas, terceras, cuartas, quintas, sextas, séptimas y octavas. Empieza con una justa o mayor y compárala con su variante menor cuando exista.","Selecciona ascendente, descendente o simultáneo. Escucha y canta cada par con la voz cómoda; después cambia la nota de referencia.","En el instrumento busca ambas notas. No necesitas tocar todas las notas intermedias para producir el intervalo."],audio:["C4","D4","C4","E4","C4","G4"],audioLabel:"Escuchar segunda, tercera y quinta",q:"¿Qué intervalo hay entre Do y Sol?",choices:["Tercera","Quinta","Octava"],correct:1,why:"Do–Re–Mi–Fa–Sol abarca cinco nombres. Do–Sol es una quinta justa de siete semitonos."},
    {title:"Encuentra las notas",short:"Guitarra y mandolina",concept:"Las cuerdas al aire tienen notas distintas. Desde cada una, cada traste aumenta un semitono. Una misma nota puede aparecer en varias cuerdas y octavas. Aprende primero los trastes 0 a 5 y amplía después.",visual:"fretboard",steps:["Elige guitarra o mandolina. Observa las notas al aire (traste 0) y sigue una cuerda hacia la derecha.","Toca cualquier casilla para identificar su nota. Luego búscala en tu instrumento real, respetando el número de cuerda y de traste.","Pulsa Ocultar notas e intenta encontrar las doce alturas propuestas. Puedes cambiar de grupo de trastes si lo necesitas."],q:"Encuentra las doce alturas en el diapasón."},
    {title:"De las notas a los acordes",short:"Acordes y armonía",concept:"Una tríada reúne tónica, tercera y quinta. La tercera diferencia mayor de menor: Do mayor contiene Do–Mi–Sol; Do menor, Do–Mi♭–Sol. Un acorde acompaña una melodía; no significa que todos deban cantar su tónica.",visual:"chords",steps:["Escucha el arpegio mayor y menor y después las tres notas sonando al mismo tiempo. Compara la tercera.","Observa que solamente cambia la tercera. Canta primero la tónica y luego la tercera en un registro cómodo.","Abre Acordes y compara las posiciones de Do mayor y Do menor en guitarra o mandolina; toca cada cuerda despacio. En el diagrama, ○ indica cuerda al aire, × indica que no se toca y una barra indica cejilla."],audio:["C4","E4","G4","C4","Ds4","G4"],audioLabel:"Escuchar las dos tríadas",q:"¿Qué nota cambia al pasar de Do mayor a Do menor?",choices:["Do","Mi baja a Mi♭","Sol"],correct:1,why:"La tercera baja un semitono; la tónica y la quinta siguen iguales."},
    {title:"Figuras musicales, ritmo y compás",short:"Figuras, ritmo y compás",concept:"El pulso es la sucesión regular de tiempos. Las figuras indican cuánto dura una nota; los silencios indican cuánto tiempo no suena. En 2/4, 3/4 y 4/4 contamos dos, tres y cuatro pulsos de negra; en 6/8 se suelen sentir dos pulsos grandes de tres corcheas.",visual:"rhythm",steps:["Cuenta 1, 2, 3, 4 al mismo pulso mientras escuchas las palmas. Sostén una vocal durante los cuatro pulsos de una redonda, luego divide el mismo tiempo en dos blancas y cuatro negras.","Divide cada negra en dos corcheas contando «1 y 2 y 3 y 4 y». Para las semicorcheas, divide cada pulso en cuatro partes iguales. Mantén el pulso estable.","Prueba una negra en 1, otra en 2, un silencio en 3 y otra en 4 sin dejar de contar. Canta después una frase de ensayo al mismo pulso. Practica 6/8 en Entrenamiento cuando te sientas cómodo."],audio:["clap_1.wav","clap_2.wav","clap_3.wav","clap_2.wav"],audioLabel:"Escuchar cuatro pulsos",q:"En 4/4, si hay un silencio en el tercer pulso, ¿qué haces?",choices:["Dejo de contar","Sigo contando","Reinicio el compás"],correct:1,why:"El silencio tiene duración. Mantener el pulso te permite volver a entrar a tiempo."},
    {title:"Tonalidad y canto en el coro",short:"Del tono al canto",concept:"La tonalidad es el centro de referencia del canto, no siempre su primera nota. Una melodía puede empezar en otra nota de la escala. Si cambias de tonalidad, todas las notas y acordes se desplazan conservando sus relaciones.",visual:"voice",steps:["Selecciona Tonalidad y nota de entrada. Escucha el acorde de referencia, la pausa y la frase que empieza en Mi y vuelve a Do. Cambia la nota de referencia y compara.","Antes de cantar, confirma la tonalidad con el coordinador; escucha la nota real de entrada en el audio o pide que te la den con el instrumento.","Repite la frase suavemente, luego cántala al pulso del coro. Si el tono te queda alto o bajo, coméntalo antes de transponer el canto; no fuerces la voz."],audio:["C4","E4","G4","E4","C4"],audioLabel:"Escuchar referencia y entrada",q:"Si un canto está en Do mayor, ¿siempre empieza cantando Do?",choices:["Sí","No, puede empezar en otra nota","Solo si acompaña una guitarra"],correct:1,why:"La tonalidad indica el centro tonal. Para entrar correctamente necesitas la nota inicial real de la melodía."}
  ];
  let courseIndex=0, courseStoreFallback={done:[],index:0};
  let courseInstrument="guitarra", coursePage=0, courseHide=false, courseFound=0, courseSelected=null;
  let courseAudioEpoch=0, courseReferenceMode=false;
  function courseRead(){
    try{const p=JSON.parse(localStorage.getItem(COURSE_KEY)||"null");if(p&&Array.isArray(p.done)){return {done:[...new Set(p.done.filter(i=>Number.isInteger(i)&&i>=0&&i<COURSE_LESSONS.length))],index:Number.isInteger(p.index)?Math.max(0,Math.min(p.index,COURSE_LESSONS.length-1)):0};}}catch(_){}
    return courseStoreFallback;
  }
  function courseWrite(p){courseStoreFallback=p;try{localStorage.setItem(COURSE_KEY,JSON.stringify(p))}catch(_){}}
  function courseMark(){const p=courseRead();if(!p.done.includes(courseIndex))p.done.push(courseIndex);p.index=courseIndex;courseWrite(p)}
  function courseHome(){
    const exploration=window.AppCorusExplora3961?.summary();
    if(exploration){
      const {done,total,last,title}=exploration;
      const label=document.getElementById("ac3957CourseProgress"),cta=document.getElementById("ac3957CourseAction");
      if(label)label.textContent=done===total?"Todos los temas recorridos":done?done+" de "+total+" temas · "+title:"8 temas · comienza con las notas";
      if(cta)cta.textContent=done===total?"Repasar":last?"Continuar":"Explorar";
      document.querySelectorAll("#ac3957CourseMeter span").forEach((e,i)=>e.classList.toggle("ac3957-filled",i<done));
      return;
    }
    const p=courseRead(), n=p.done.length, first=COURSE_LESSONS[p.index];
    const label=document.getElementById("ac3957CourseProgress"), cta=document.getElementById("ac3957CourseAction");
    if(label)label.textContent=n===COURSE_LESSONS.length?"Ruta completada · vuelve a repasar":n? n+" de "+COURSE_LESSONS.length+" lecciones · "+first.short:"8 lecciones · empieza desde cero";
    if(cta)cta.textContent=n===COURSE_LESSONS.length?"Repasar":n||p.index?"Continuar":"Empezar";
    document.querySelectorAll("#ac3957CourseMeter span").forEach((e,i)=>e.classList.toggle("ac3957-filled",i<n));
  }
  function courseOpen(){courseIndex=courseRead().index;courseFound=0;courseSelected=null;courseHide=false;selectLibrary("theory")}
  window.appCorusCourseOpen=courseOpen;
  
  function courseNotesRow(notes,sub=[],kind=""){return '<div class="ac3957-note-row '+kind+'">'+notes.map((n,i)=>'<span><strong>'+esc(n)+'</strong>'+(sub[i]?'<small>'+esc(sub[i])+'</small>':'')+'</span>').join("")+'</div>'}
  function courseVisual(lesson){
    const natural=["Do","Re","Mi","Fa","Sol","La","Si","Do"];
    switch(lesson.visual){
      case "notes":return courseChromaticVisual();
      case "tones":return '<div class="ac3957-interval-flow"><b>Do</b><span>½ tono</span><b>Do♯</b><span>½ tono</span><b>Re</b></div><p class="ac3957-visual-caption">Do → Re = 1 tono · Mi → Fa = ½ tono</p>';
      case "scale":return '<div class="ac3957-visual-label">Do mayor</div>'+courseNotesRow(natural,["1","2","3","4","5","6","7","8"])+'<div class="ac3957-formula">T · T · S · T · T · T · S</div><div class="ac3957-visual-label">La menor natural</div>'+courseNotesRow(["La","Si","Do","Re","Mi","Fa","Sol","La"])+'<div class="ac3957-formula">T · S · T · T · S · T · T</div>';
      case "intervals":return '<p class="ac3957-visual-caption">Cuenta los nombres incluyendo ambos extremos. Escucha las segundas, terceras, cuartas, quintas, sextas, séptimas y octavas. Un intervalo puede ser ascendente, descendente o armónico.</p><details class="ac3960-interval-reference"><summary>Tabla de intervalos desde Do</summary><div class="ac3957-intervals">'+[["Unísono justo","Do",0],["2.ª menor","Re♭",1],["2.ª mayor","Re",2],["3.ª menor","Mi♭",3],["3.ª mayor","Mi",4],["4.ª justa","Fa",5],["4.ª aumentada","Fa♯",6],["5.ª disminuida","Sol♭",6],["5.ª justa","Sol",7],["6.ª menor","La♭",8],["6.ª mayor","La",9],["7.ª menor","Si♭",10],["7.ª mayor","Si",11],["8.ª justa","Do superior",12]].map(([label,b,n])=>'<div><strong>'+label+'</strong><span>Do → '+b+' <small>'+n+' semitonos</small></span><i style="--ac3957-range:'+n/12*100+'%"></i></div>').join("")+'</div></details><p class="ac3957-visual-caption">Fa♯ y Sol♭ tienen la misma altura en temperamento igual, pero no el mismo nombre de intervalo.</p>';
      case "fretboard":return '<div id="ac3957Fretboard"></div>';
      case "chords":return '<div class="ac3957-visual-label">Do mayor · C</div>'+courseNotesRow(["Do","Mi","Sol"],["Tónica","3.ª mayor","5.ª"])+'<div class="ac3957-visual-label">Do menor · Cm</div>'+courseNotesRow(["Do","Mi♭","Sol"],["Tónica","3.ª menor","5.ª"])+'<div class="ac3957-visual-caption">La tercera determina mayor o menor.</div>';
      case "rhythm":return courseFiguresVisual()+'<div class="ac3957-visual-label">4/4 · 4 pulsos</div>'+courseNotesRow(["♩","♩","Silencio","♩"],["1","2","3","4"])+'<div class="ac3957-visual-label">6/8 · dos grupos</div>'+courseNotesRow(["1","2","3","4","5","6"],["Fuerte","","","Fuerte","",""]);
      case "voice":return '<div class="ac3957-visual-label">Tonalidad: Do mayor</div>'+courseNotesRow(["Do","Mi","Sol","Mi","Do"],["Referencia","Entrada","","","Regreso"])+'<p class="ac3957-visual-caption">Escucha el Do de referencia; después empieza la frase en Mi.</p>';
      default:return "";
    }
  }
  function mountMusicPlayer(host,group,initial,opts){
    if(!host)return;
    if(window.AppCorusAudio3960)window.AppCorusAudio3960.mount(host,group,initial,opts);
    else host.textContent="No se cargó el módulo de audio. Actualiza AppCorus para utilizar los ejemplos.";
  }
  function musicNote(midi,status){
    if(!window.AppCorusAudio3960){if(status)status.textContent="Audio no disponible.";return}
    const A=window.AppCorusAudio3960;
    A.play([{notes:[midi],beats:1.5,label:A.note(midi)}],{bpm:72},{step:e=>{if(status)status.textContent="Escuchando "+e.label},done:ok=>{if(status&&ok)status.textContent="Nota: "+A.note(midi)},error:msg=>{if(status)status.textContent=msg}});
  }
  function musicTrainingGroup(id){return ["rhythm","rhythm68","pulse","pulseRest"].includes(id)?"rhythm":"voice"}
  function musicTrainingPattern(id){return ({vocalArp:"arp",vowels:"vowels"})[id]||id}
  const courseTunings={guitarra:[4,9,2,7,11,4],mandolina:[7,2,9,4]};
  const courseTargets=[0,7,4,2,9,5,11,1,3,6,8,10];
  const courseMidiTunings={guitarra:[40,45,50,55,59,64],mandolina:[55,62,69,76]};
  function courseRenderFretboard(){
    const f=document.getElementById("ac3957Fretboard");if(!f)return;
    const tuning=courseTunings[courseInstrument],start=coursePage?6:0,end=coursePage?12:5,frets=Array.from({length:end-start+1},(_,i)=>start+i);
    const target=courseTargets[courseFound];
    const selected=courseSelected;
    f.innerHTML='<div class="ac3957-fret-controls"><label>Instrumento<select data-course-instrument><option value="guitarra" '+(courseInstrument==="guitarra"?"selected":"")+'>Guitarra</option><option value="mandolina" '+(courseInstrument==="mandolina"?"selected":"")+'>Mandolina</option></select></label><label>Trastes<select data-course-frets><option value="0" '+(!coursePage?"selected":"")+'>0–5</option><option value="1" '+(coursePage?"selected":"")+'>6–12</option></select></label></div><p class="ac3957-visual-caption">Cuerda más grave arriba · traste 0 = cuerda al aire. Cada traste reproduce su altura real.</p><div class="ac3957-fret-board" style="--ac3957-frets:'+frets.length+'"><span class="ac3957-fret-label">Cuerda</span>'+frets.map(n=>'<span class="ac3957-fret-label">'+n+'</span>').join("")+tuning.map((open,row)=>'<strong class="ac3957-string-name">'+(tuning.length-row)+'.ª <small>'+COURSE_NOTES[open]+'</small></strong>'+frets.map(fret=>{const pc=(open+fret)%12,sel=selected&&selected.row===row&&selected.fret===fret;return '<button type="button" class="ac3957-fret-note '+(sel?"selected":"")+'" data-course-row="'+row+'" data-course-fret="'+fret+'" aria-label="Cuerda '+(tuning.length-row)+', traste '+fret+(courseHide?"":", "+courseNoteLabel(pc))+'">'+(courseHide&&!sel?"·":COURSE_NOTES[pc])+'</button>'}).join("")).join("")+'</div><p class="ac3957-fret-feedback" aria-live="polite">'+(selected?esc(selected.message):courseHide&&target!=null?"Busca "+COURSE_NOTES[target]+" ("+LETTERS[target]+")":"Toca una casilla para escuchar y conocer su nota.")+'</p><div class="ac3957-fret-actions"><button type="button" data-course-hide>'+(!courseHide?"Ocultar notas y practicar":"Mostrar notas")+'</button>'+(courseHide&&target!=null?'<span>Nota '+(courseFound+1)+' de '+courseTargets.length+'</span>':"")+'</div>';
    f.querySelector("[data-course-instrument]").onchange=e=>{courseInstrument=e.target.value;courseSelected=null;courseRenderFretboard()};
    f.querySelector("[data-course-frets]").onchange=e=>{coursePage=Number(e.target.value);courseSelected=null;courseRenderFretboard()};
    f.querySelector("[data-course-hide]").onclick=()=>{courseHide=!courseHide;courseFound=0;courseSelected=null;courseRenderFretboard()};
    f.querySelectorAll("[data-course-row]").forEach(b=>b.onclick=()=>{
      const row=Number(b.dataset.courseRow),fret=Number(b.dataset.courseFret),pc=(tuning[row]+fret)%12,label=courseNoteLabel(pc),where="Cuerda "+(tuning.length-row)+", traste "+fret+": "+label+".";
      let message=where;
      if(courseHide&&target!=null){
        if(pc===target){courseFound++;if(courseFound===courseTargets.length){courseMark();courseHide=false;message="Correcto: "+label+". Encontraste las doce alturas. Ahora búscalas en tu instrumento.";}
          else message="Correcto. Ahora busca "+COURSE_NOTES[courseTargets[courseFound]]+".";}
        else message="Aquí está "+label+". Sigue buscando "+COURSE_NOTES[target]+".";
      }
      courseSelected={row,fret,message};courseRenderFretboard();courseUpdateCompletion();
      musicNote(courseMidiTunings[courseInstrument][row]+fret,null);
    });
  }
  function courseUpdateCompletion(){
    const p=courseRead(),done=p.done.includes(courseIndex),w=document.getElementById("appCorusLibraryWorkspace");
    if(!w)return;const status=w.querySelector("#ac3957CourseStatus"),bar=w.querySelector(".ac3957-progress");
    if(status)status.textContent=done?"Lección completada":p.done.length+" de "+COURSE_LESSONS.length+" completadas";
    if(bar){bar.setAttribute("aria-valuenow",String(p.done.length));const fill=bar.querySelector("i");if(fill)fill.style.width=p.done.length/COURSE_LESSONS.length*100+"%";}
    w.querySelectorAll("[data-course-go]").forEach(b=>{const i=Number(b.dataset.courseGo);const mark=b.querySelector("span");if(mark)mark.textContent=p.done.includes(i)?"✓":String(i+1)});
    if(p.done.length===COURSE_LESSONS.length&&!w.querySelector(".ac3957-course-complete")){
      const msg=document.createElement("p");msg.className="ac3957-course-complete";msg.textContent="Completaste las ocho lecciones. Continúa con las rutinas y los diagramas para afianzar lo aprendido.";w.querySelector(".ac3957-course").append(msg);
    }
  }
  function courseGo(i){courseAudioEpoch++;stopTraining();courseIndex=Math.max(0,Math.min(i,COURSE_LESSONS.length-1));courseSelected=null;courseFound=0;courseHide=false;const p=courseRead();p.index=courseIndex;courseWrite(p);renderCourse();document.getElementById("ac3957LessonTitle")?.focus({preventScroll:true});document.getElementById("appCorusLibraryWorkspace")?.scrollIntoView({block:"start",behavior:"smooth"})}
  function renderCourse(resume=false){
    const w=document.getElementById("appCorusLibraryWorkspace");if(!w)return;
    if(courseReferenceMode||!window.AppCorusExplora3961){renderCourseReference();return}
    window.AppCorusExplora3961.mount(w,{...pathways(),preview:linked?.section==="theory"?linked:null,
      resume:resume===true,progress:courseHome,reference:ref=>{
      stopTraining();courseReferenceMode=true;courseIndex=ref;courseSelected=null;courseHide=false;courseFound=0;
      renderCourseReference();w.scrollIntoView?.({block:"start"});
    }});
  }
  function renderCourseReference(){
    const w=document.getElementById("appCorusLibraryWorkspace");if(!w)return;
    const p=courseRead(),l=COURSE_LESSONS[courseIndex],complete=p.done.length===COURSE_LESSONS.length;
    const application={scale:["scales","Abrir diagrama de escalas"],chords:["chords","Consultar posiciones de acordes"],rhythm:["rhythm","Practicar el ritmo con palmas"],voice:["ear","Practicar oído y afinación"]}[l.visual];
    w.innerHTML=(courseReferenceMode?'<button type="button" class="ac3961-reference-back" data-explore-return>← Volver a explorar</button>':'')+'<div class="ac3957-course"><div class="ac3957-course-nav"><span>Lección '+(courseIndex+1)+' de '+COURSE_LESSONS.length+'</span><span id="ac3957CourseStatus">'+(p.done.includes(courseIndex)?"Lección completada":p.done.length+" de "+COURSE_LESSONS.length+" completadas")+'</span></div><div class="ac3957-progress" role="progressbar" aria-label="Lecciones completadas" aria-valuenow="'+p.done.length+'" aria-valuemin="0" aria-valuemax="'+COURSE_LESSONS.length+'"><i style="width:'+p.done.length/COURSE_LESSONS.length*100+'%"></i></div><details class="ac3957-lesson-list"><summary>Ver todas las lecciones</summary><div>'+COURSE_LESSONS.map((item,i)=>'<button type="button" data-course-go="'+i+'" '+(i===courseIndex?'aria-current="step"':'')+'><span>'+(p.done.includes(i)?"✓":(i+1))+'</span>'+esc(item.short)+'</button>').join("")+'</div></details><h3 id="ac3957LessonTitle" tabindex="-1">'+esc(l.title)+'</h3><p class="ac3957-concept">'+esc(l.concept)+'</p><div class="ac3957-visual">'+courseVisual(l)+'</div>'+(l.audio?'<div id="ac3960CoursePlayer"></div><p id="ac3960SingleStatus" class="ac3957-visual-caption" role="status"></p>':'')+'<section class="ac3957-step-card"><h4>Cómo practicar</h4><ol>'+l.steps.map(s=>'<li>'+esc(s)+'</li>').join("")+'</ol>'+(application?'<button type="button" class="ac3957-apply" data-course-apply>'+esc(application[1])+' →</button>':'')+'</section>'+(l.choices?'<section class="ac3957-check"><h4>Comprueba lo aprendido</h4><p>'+esc(l.q)+'</p><div class="ac3957-options">'+l.choices.map((q,i)=>'<button type="button" data-course-answer="'+i+'">'+esc(q)+'</button>').join("")+'</div><p class="ac3957-answer" id="ac3957Answer" aria-live="polite"></p></section>':'')+'<nav class="ac3957-course-bottom" aria-label="Navegación de lecciones"><button type="button" data-course-prev '+(courseIndex===0?'disabled':'')+'>← Anterior</button>'+(courseIndex<COURSE_LESSONS.length-1?'<button class="ac3957-primary" type="button" data-course-next>Siguiente →</button>':'<button class="ac3957-primary" type="button" data-course-finish>Volver a biblioteca</button>')+'</nav>'+(complete?'<p class="ac3957-course-complete">Completaste las ocho lecciones. Continúa con las rutinas y los diagramas para afianzar lo aprendido.</p>':'')+'</div>';
    w.querySelector("[data-explore-return]")?.addEventListener("click",()=>{stopTraining();courseReferenceMode=false;renderCourse(true)});
    if(l.visual==="fretboard")courseRenderFretboard();
    w.querySelector("[data-course-apply]")?.addEventListener("click",()=>{const dest=application?.[0];if(dest==="scales"||dest==="chords")selectLibrary(dest);else if(dest){selectLibrary("training");w.querySelector(dest==="rhythm"?'[data-go="rhythm"]':'[data-go="ear"]')?.click()}});
    if(l.audio)mountMusicPlayer(w.querySelector("#ac3960CoursePlayer"),l.visual,({notes:"natural",tones:"semitones",scale:"major",intervals:"allIntervals",chords:"compareTriads",rhythm:"values",voice:"entry"})[l.visual]);
    w.querySelectorAll("[data-course-note]").forEach(b=>b.addEventListener("click",()=>{
      const oct=Number(w.querySelector("[data-ac3960-octave]")?.value||4);
      w.querySelectorAll("[data-course-note]").forEach(x=>x.classList.toggle("ac3957-playing",x===b));
      musicNote(12*(oct+1)+Number(b.dataset.courseNote),w.querySelector("#ac3960SingleStatus"));
    }));
    w.querySelectorAll("[data-course-go]").forEach(b=>b.onclick=()=>courseGo(Number(b.dataset.courseGo)));
    w.querySelector("[data-course-prev]").onclick=()=>courseGo(courseIndex-1);
    w.querySelector("[data-course-next]")?.addEventListener("click",()=>courseGo(courseIndex+1));
    w.querySelector("[data-course-finish]")?.addEventListener("click",()=>window.appCorusBibliotecaMostrar("inicio"));
    w.querySelectorAll("[data-course-answer]").forEach(b=>b.onclick=()=>{
      const chosen=Number(b.dataset.courseAnswer),correct=chosen===l.correct;
      w.querySelectorAll("[data-course-answer]").forEach(x=>{x.classList.remove("correct","incorrect");x.removeAttribute("aria-pressed")});
      b.classList.add(correct?"correct":"incorrect");b.setAttribute("aria-pressed","true");
      const feedback=w.querySelector("#ac3957Answer");
      feedback.className="ac3957-answer "+(correct?"correct":"incorrect");
      feedback.textContent=(correct?"Correcto. ":"Revisa el concepto. ")+l.why;
      if(correct){courseMark();courseUpdateCompletion()}
    });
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
    stopTraining();
    const p=document.getElementById("appCorusExercisePanel");if(!p)return;
    const routine=ROUTINES[state.routine];if(!routine)return;
    const idx=Math.max(0,Math.min(state.step||0,routine.steps.length-1));
    const step=routine.steps[idx];
    const pct=Math.round((idx/routine.steps.length)*100);
    p.innerHTML=`<div class="appcorus-routine-player" tabindex="-1"><div class="appcorus-routine-player-top"><button class="appcorus-routine-close" data-close-routine aria-label="Cerrar rutina">×</button><div><span>${esc(routine.name)} · ${routine.minutes} min</span><strong>Paso ${idx+1} de ${routine.steps.length}</strong></div><div class="appcorus-routine-percent">${pct}%</div></div><div class="appcorus-routine-progress"><i style="width:${pct}%"></i></div><div class="appcorus-routine-step"><div class="appcorus-routine-step-icon">${step.icon}</div><span class="appcorus-routine-kicker">${step.minutes} min · ${esc(step.title)}</span><h4>${esc(step.title)}</h4><p>${esc(step.detail)}</p>${routineStepVisual(step.id)}${beginnerGuideHtml(step.id)}</div>${["vocal","ear","rhythm","pulse","warmup","diction"].includes(step.id)?'<div data-ac3960-routine></div>':""}<div class="appcorus-routine-actions"><button class="practice" data-routine-practice>⏱ Practicar ${step.minutes} min</button></div><div class="appcorus-routine-timer" data-routine-timer hidden><strong>${String(step.minutes).padStart(2,'0')}:00</strong><span>Practica con calma. Puedes avanzar cuando estés listo.</span></div><div class="appcorus-routine-nav"><button data-routine-prev ${idx===0?'disabled':''}>← Anterior</button><button class="primary" data-routine-next>${idx===routine.steps.length-1?'✓ Terminar rutina':'✓ Completado · Siguiente →'}</button></div></div>`;
    p.scrollIntoView({behavior:"smooth",block:"start"});
    saveActivity("entrenamiento",routine.name,`Paso ${idx+1} de ${routine.steps.length} · ${step.title}.`,"training");
    p.querySelector("[data-close-routine]")?.addEventListener("click",()=>{stopTraining();p.innerHTML=""});
    p.querySelector("[data-routine-prev]")?.addEventListener("click",()=>{state.step=Math.max(0,idx-1);setRoutineState(state);renderRoutinePlayer(state)});
    p.querySelector("[data-routine-next]")?.addEventListener("click",()=>{
      if(!state.completed.includes(idx))state.completed.push(idx);
      if(idx>=routine.steps.length-1){state.done=true;state.step=idx;setRoutineState(state);renderRoutineFinished(state);return}
      state.step=idx+1;setRoutineState(state);renderRoutinePlayer(state)
    });
    mountMusicPlayer(p.querySelector("[data-ac3960-routine]"),musicTrainingGroup(step.id),musicTrainingPattern(step.id),{fixed:true});
    p.querySelector("[data-routine-practice]")?.addEventListener("click",()=>startRoutineTimer(step.minutes,p.querySelector("[data-routine-timer]")));
  }
  const BEGINNER_GUIDES={
    breath:{goal:"Aprender a controlar el aire sin tensar hombros ni cuello.",what:"No hay notas. Trabajaremos solo respiración: 4 tiempos inhalar · 2 sostener · 6 soltar.",how:["Siéntate o ponte de pie con espalda cómoda y recta.","Inhala por nariz durante 4 pulsos sin subir los hombros.","Sostén 2 pulsos sin cerrar la garganta.","Suelta el aire lentamente durante 6 pulsos como si apagaras una vela sin extinguirla."],listen:"Aquí no necesitas audio: cuenta despacio 1–2–3–4 / 1–2 / 1–2–3–4–5–6."},
    warmup:{goal:"Despertar la voz suavemente antes de cantar.",what:"Notas del ejemplo en Do: Sol – Fa – Mi – Re – Do – Re – Mi – Fa – Sol – Fa – Mi – Re – Do (modelo en Do).",how:["Escucha primero todo el ejemplo de piano.","Canta con ‘mu’ siguiendo cada altura, sin deslizarte entre ellas.","No busques volumen; busca comodidad y continuidad.","Si alguna nota se siente alta o baja, canta solo la parte cómoda."],listen:"El modelo comienza descendiendo, sube y vuelve a descender."},
    vocal:{goal:"Aprender una escala corta y reconocer cómo sube y baja la melodía.",what:"Modelo en Do: Do – Re – Mi – Fa – Sol – Fa – Mi – Re – Do.",how:["Escucha el piano una vez sin cantar.","La segunda vez sigue las notas con ‘ma’ o ‘la’.","Canta una nota por cada sonido del piano.","Al llegar a Sol, regresa por Fa–Mi–Re–Do sin acelerar."],listen:"Escucha cómo las primeras cinco notas suben y después las mismas notas regresan."},
    arp:{goal:"Entonar una tríada mayor y su octava.",what:"Grados 1–3–5–8–5–3–1; en Do: Do–Mi–Sol–Do superior–Sol–Mi–Do.",how:["Escucha sin cantar.", "Elige un registro cómodo.", "Canta cada grado; mantén las notas separadas sin deslizar.", "Si el salto es incómodo, baja el registro o practica cinco notas."],listen:"El arpegio recorre las notas del acorde y vuelve a la tónica."},
    ear:{goal:"Entrenar el oído para recordar y repetir notas concretas.",what:"Patrón inicial en Do: Do – Re – Mi – Sol – Fa – Mi – Re – Do.",how:["Escucha la frase completa sin cantar.","Espera un segundo y trata de recordarlas.","Canta la frase de memoria conservando la duración de cada nota.","Reproduce el ejemplo otra vez y compara si terminaste en la misma altura."],listen:"La frase asciende a Sol y regresa a Do; escucha también la diferencia de duración."},
    earStep:{goal:"Reconocer si una nota va hacia arriba (más aguda) o hacia abajo (más grave).",what:"Modelo en Do: Do–Re–Mi–Mi–Re–Do–Sol–Fa–Mi–Do.",how:["Escucha Do y memoriza su altura.","Escucha las siguientes notas; algunas suben, bajan o se repiten.","Pregúntate: ¿la segunda suena más alta o más baja?","Repite la secuencia con tu voz para sentir los cambios."],listen:"Mi se repite antes de bajar; escucha también el salto de Do a Sol."},
    rhythm:{goal:"Aprender a repetir un patrón sencillo en compás de 4/4.",what:"Conteo: 1 · 2 · 3-y · 4. Palmas: 👏  👏  👏👏  👏.",how:["Marca cuatro pulsos con el pie: 1–2–3–4.","Da una palma en 1 y otra en 2.","En el pulso 3 da dos palmas rápidas: 3-y.","Termina con una palma en 4 y vuelve a empezar."],listen:"Las palmas rápidas del pulso 3 ocupan el mismo espacio que un pulso completo."},
    rhythm68:{goal:"Sentir un compás de 6/8 sin contar seis golpes iguales.",what:"Conteo: 1-2-3 · 4-5-6. Pulsos fuertes: 1 y 4.",how:["Cuenta 1-2-3, 4-5-6 continuamente.","Marca más fuerte el 1 y el 4.","Escucha las palmas y siente dos grupos de tres.","Después repítelo tú sin el audio."],listen:"No lo sientas como seis pulsos pesados; piensa en DOS pulsos grandes subdivididos en tres."},
    pulse:{goal:"Mantener un pulso constante sin acelerar ni frenar.",what:"Velocidad seleccionable (48, 72 o 96 BPM). Cuenta 1–2–3–4 de forma regular.",how:["Escucha las primeras palmas.","Mueve el pie con cada palma.","Empieza a palmear exactamente encima del audio.","Cuando termine el audio continúa 20 segundos al mismo tempo."],listen:"Todos los espacios entre palmas deben durar lo mismo."},
    pulseRest:{goal:"Conservar el pulso aunque haya momentos de silencio.",what:"Cuenta 1–2–3–4 todo el tiempo, incluso cuando no escuches una palma.",how:["Empieza contando en voz baja 1–2–3–4.","Cuando escuches palma, tócala junto con el audio.","Cuando falte una palma, NO detengas el conteo.","Continúa hasta que la siguiente palma caiga nuevamente en tu pulso."],listen:"El silencio también ocupa tiempo. No es una pausa del conteo."},
    diction:{goal:"Pronunciar las palabras claramente sin endurecer mandíbula ni lengua.",what:"MA–ME–MI–MO–MU–MO–MI–ME–MA sobre los grados 1–2–3–4–5–4–3–2–1.",how:["Escucha primero la guía vocal sintética afinada.","Imita la altura y las vocales con una M suave.","Después repite el ejercicio con pa o ta por tu cuenta, sobre las mismas notas.","Finalmente aplica las mismas vocales a una frase del canto que vas a ensayar."],listen:"La consonante debe escucharse clara, pero la vocal debe permanecer abierta y relajada."},
    focus:{goal:"Prepararte para cantar en conjunto con atención y relajación.",what:"No hay notas obligatorias en este paso.",how:["Suelta hombros y mandíbula.","Respira una vez lento y profundo.","Recuerda mirar al director o coordinador.","Escucha a las voces cercanas antes de subir tu propio volumen."],listen:"El objetivo no es cantar más fuerte, sino entrar juntos y mantener el equilibrio."}
  };
  function beginnerGuide(id){return BEGINNER_GUIDES[id]||BEGINNER_GUIDES.vocal}
  function beginnerGuideHtml(id){
    const g=beginnerGuide(id);
    return `<div class="appcorus-beginner-guide ac3961-training-guide"><strong>Antes de empezar</strong><p class="appcorus-guide-goal">${esc(g.goal)}</p><p>${esc(g.how[0])}</p><details><summary>Ver cómo practicar</summary><div class="appcorus-guide-what"><b>Notas / patrón</b><span>${esc(g.what)}</span></div><div class="appcorus-guide-how"><ol>${g.how.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div><div class="appcorus-guide-listen"><b>Qué debes escuchar</b><span>${esc(g.listen)}</span></div></details></div>`;
  }

  function routineStepVisual(id){
    if(id==="breath")return `<div class="appcorus-routine-cue"><b>4</b><span>Inhala</span><b>2</b><span>Sostén</span><b>6</b><span>Suelta</span></div>`;
    if(id==="vocal")return `<div class="appcorus-routine-notes"><span>Do</span><span>Re</span><span>Mi</span><span>Fa</span><span>Sol</span><span>Fa</span><span>Mi</span><span>Re</span><span>Do</span></div>`;
    if(id==="pulse")return `<div class="appcorus-routine-rhythm">♩ &nbsp; ♩ &nbsp; ♩ &nbsp; ♩</div>`;
    if(id==="rhythm")return `<div class="appcorus-routine-rhythm">♩ &nbsp; ♩ &nbsp; ♪♪ &nbsp; ♩</div>`;
    if(id==="diction")return `<div class="appcorus-routine-words"><span>MA</span><span>ME</span><span>MI</span><span>MO</span><span>MU</span></div>`;
    if(id==="ear")return `<div class="appcorus-routine-notes"><span>Do</span><span>Re</span><span>Mi</span><span>Sol</span><span>Fa</span><span>Mi</span><span>Re</span><span>Do</span></div><div class="appcorus-routine-ear">👂 <span>Escucha</span> → 🎤 <span>Repite</span></div>`;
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
    stopTraining();
    const p=document.getElementById("appCorusExercisePanel");if(!p)return;const r=ROUTINES[state.routine];
    p.innerHTML=`<div class="appcorus-routine-finished"><div class="appcorus-routine-finished-icon">✓</div><span class="appcorus-routine-kicker">Rutina completada</span><h4>${esc(r.name)}</h4><p>Completaste ${r.steps.length} pasos de práctica. Muy bien: constancia antes que intensidad.</p><div><button data-repeat-routine>↻ Repetir rutina</button><button class="primary" data-finish-routine>Volver a Entrenamiento</button></div></div>`;
    saveActivity("entrenamiento",`${r.name} completada`,`Completaste ${r.steps.length} pasos · ${r.minutes} min.`,"training");
    p.querySelector("[data-repeat-routine]")?.addEventListener("click",()=>startRoutine(state.routine));
    p.querySelector("[data-finish-routine]")?.addEventListener("click",()=>{clearRoutineState();renderLibraryWorkspace()});
  }
  function stopTraining(){
    window.AppCorusEntrenamiento?.stop();
    courseAudioEpoch++;
    window.AppCorusAudio3960?.stop();
    if(window.__appcorusRoutineTimer){clearInterval(window.__appcorusRoutineTimer);window.__appcorusRoutineTimer=null}
    try{window.speechSynthesis?.cancel()}catch(_){}
  }
  window.appCorusLibraryStopTraining=stopTraining;
  const showBeforeTraining=window.mostrarSeccion;
  if(typeof showBeforeTraining==="function")window.mostrarSeccion=function(id){
    document.querySelector("[data-mg-tuner-back]")?.remove();
    if(id!=="cantos")stopTraining();
    return showBeforeTraining.apply(this,arguments)
  };

  function cadenceMajor(root){const m={Do:["C","F","G","C"],Re:["D","G","A","D"],Mi:["E","A","B","E"],Fa:["F","B♭","C","F"],Sol:["G","C","D","G"],La:["A","D","E","A"],Si:["B","E","F♯","B"]};return m[root]}
  function cadenceMinor(root){const m={Do:["Cm","Fm","G","Cm"],Re:["Dm","Gm","A","Dm"],Mi:["Em","Am","B","Em"],Fa:["Fm","B♭m","C","Fm"],Sol:["Gm","Cm","D","Gm"],La:["Am","Dm","E","Am"],Si:["Bm","Em","F♯","Bm"]};return m[root]}

  const EXERCISES={
    vocal:{title:"Vocalización de 5 notas",detail:"Aprende una escala corta paso a paso.",guide:"vocal",audio:"vocal",after:"Ahora cántalo tú siguiendo exactamente Do–Re–Mi–Fa–Sol–Fa–Mi–Re–Do.",tuner:true},
    vocalArp:{title:"Vocalización de arpegio",detail:"Aprende a saltar entre notas sin deslizar la voz.",guide:"arp",audio:"arp",after:"Ahora repite los grados 1–3–5–8–5–3–1 con una vocal cómoda.",tuner:true},
    vowels:{title:"Vocales · Ma–Me–Mi–Mo–Mu",detail:"Practica claridad de vocales sobre una escala conocida.",guide:"diction",audio:"vowels",after:"Canta MA–ME–MI–MO–MU usando Do–Re–Mi–Fa–Sol y regresa."},
    rhythm:{title:"Ritmo 4/4 básico",detail:"Aprende dónde cae cada palma y cómo contar el compás.",guide:"rhythm",audio:"rhythm",after:"Ahora repite: 1 · 2 · 3-y · 4 👏"},
    rhythm68:{title:"Ritmo 6/8",detail:"Aprende a sentir dos pulsos grandes dentro de seis subdivisiones.",guide:"rhythm68",audio:"rhythm68",after:"Repite contando 1-2-3 · 4-5-6 y acentuando 1 y 4."},
    ear:{title:"Afinación y oído · memoria melódica",detail:"Escucha, memoriza y repite una frase de ocho notas.",guide:"ear",audio:"ear",after:"Ahora canta la frase completa y compara la primera y última nota.",tuner:true},
    earStep:{title:"Oído · sube o baja",detail:"Aprende a reconocer la dirección entre dos notas.",guide:"earStep",audio:"earStep",after:"Imita las subidas, bajadas y notas repetidas de la secuencia."},
    pulse:{title:"Pulso · tempo ajustable",detail:"Aprende a mantener una velocidad regular.",guide:"pulse",audio:"pulse",after:"Sigue contando 1–2–3–4 durante 20 segundos sin audio."},
    pulseRest:{title:"Pulso con silencios",detail:"Aprende a seguir contando aunque falten palmas.",guide:"pulseRest",audio:"pulseRest",after:"Continúa el conteo por dentro durante cada silencio."},
    diction:{title:"Dicción",detail:"Aprende a pronunciar sílabas con claridad antes de cantarlas.",guide:"diction",audio:"diction",after:"Repite la secuencia cantada; después cambia la consonante sin cambiar la altura."},
    warmup:{title:"Calentamiento · 5 min",detail:"Activa la voz con una secuencia corta y cómoda.",guide:"warmup",audio:"warmup",after:"Repite la secuencia ascendente y descendente en tu registro cómodo.",tuner:true},
    breath:{title:"Respiración 4–2–6",detail:"Aprende a administrar el aire antes de cantar.",guide:"breath",audio:null,after:"Repite 4 veces sin tensión."}
  };
  function startExercise(id){
    stopTraining();
    const p=document.getElementById("appCorusExercisePanel");if(!p)return;
    const ex=EXERCISES[id]||EXERCISES.vocal;
    p.innerHTML=`<div class="appcorus-exercise-panel appcorus-exercise-teaching"><div class="appcorus-exercise-title"><span>🎓 Práctica guiada</span><h4>${esc(ex.title)}</h4><p>${esc(ex.detail)}</p></div>${beginnerGuideHtml(ex.guide||id)}${ex.audio?'<div data-ac3960-exercise></div>':""}<div class="appcorus-exercise-actions"><button class="appcorus-practice-now" data-practice-read>🎤 Ahora practícalo tú</button>${ex.tuner?'<button data-open-tuner>🎵 Abrir afinador</button>':''}</div><div class="appcorus-exercise-status">${esc(ex.audio?"1. Lee las instrucciones · 2. Escucha el ejemplo · 3. Repítelo tú":"Lee las instrucciones y comienza cuando estés listo")}</div></div>`;
    saveActivity("entrenamiento",ex.title,ex.detail,"training");
    if(ex.audio)mountMusicPlayer(p.querySelector("[data-ac3960-exercise]"),musicTrainingGroup(ex.audio),musicTrainingPattern(ex.audio),{fixed:true});
    p.querySelector("[data-practice-read]")?.addEventListener("click",()=>{const status=p.querySelector(".appcorus-exercise-status");status.textContent=ex.after;saveActivity("entrenamiento",ex.title,"Estabas practicando: "+ex.after,"training")});
    p.querySelector("[data-open-tuner]")?.addEventListener("click",()=>{saveActivity("afinador","Afinador","Abriste el afinador desde un ejercicio de oído.","tuner");mostrarSeccion?.("afinador")});
  }

  const baseLib=window.appCorusBibliotecaRenderHerramientas;
  window.appCorusBibliotecaRenderHerramientas=function(){libraryHub()};
  const baseShow=window.appCorusBibliotecaMostrar;
  if(typeof baseShow==="function")window.appCorusBibliotecaMostrar=function(modo){stopTraining();const result=baseShow.apply(this,arguments);if(!["teoria","herramientas"].includes(modo))resetLinks();if(!["cantos","teoria","herramientas"].includes(modo))courseHome();return result};
  courseHome();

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
    try{ if(document.getElementById("calendarioEventos")?.children.length && typeof appDataCache!=="undefined" && appDataCache) addCalendarControls(appDataCache); }catch(e){}
  },0);

  console.log("✅ AppCorus V"+VERSION+" · Inicio inteligente, Calendario renovado y Biblioteca formativa activos");
})();


// ======================================================
// APPCORUS V3.8.6.0 · VISOR RÁPIDO HOMOGÉNEO EN ESQUEMAS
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
  let tamanoLetra3945 = 20, soloLetra3945 = false;
  try {
    const n = Number(localStorage.getItem("appcorus.lector.tamano"));
    if(n >= 16 && n <= 36) tamanoLetra3945 = n;
    soloLetra3945 = localStorage.getItem("appcorus.lector.soloLetra") === "1";
  } catch (_) {}
  // Un controlador por visor, también para letras que llegan después desde Drive.
  let desplazamiento;
  function crearDesplazamiento(visor){
    const hoja=visor.querySelector("#appCorusEsquemaVisorContenido");
    const barra=visor.querySelector("[data-avance]");
    const boton=barra.querySelector("button");
    const control=barra.querySelector("input");
    const salida=barra.querySelector("output");
    const clave="appcorus.lector.velocidad";
    let velocidad=1, cuadro=null, ultimo=null, posicion=0, disponible=false;
    try {
      const n=Number(localStorage.getItem(clave));
      if(Number.isFinite(n)&&n>=.2&&n<=3)velocidad=Math.round(n*10)/10;
    } catch(_){}
    function ajustar(n){
      velocidad=n;
      control.value=String(n);
      salida.textContent=n.toFixed(1)+"×";
      control.setAttribute("aria-valuetext",n.toFixed(1)+" veces la velocidad normal");
    }
    ajustar(velocidad);
    control.addEventListener("input",()=>{
      ajustar(Number(control.value));
      try{localStorage.setItem(clave,control.value);}catch(_){}
    });
    const limite=()=>Math.max(0,hoja.scrollHeight-hoja.clientHeight);
    function pintar(){
      const activo=cuadro!==null;
      const final=disponible && hoja.scrollTop>=limite()-1;
      const rotulo=activo?"Pausar":final?"Repetir":hoja.scrollTop>1?"Continuar":"Deslizar";
      const texto=(activo?"Ⅱ ":final?"↻ ":"▶ ")+rotulo;
      if(boton.textContent!==texto||!boton.hasAttribute("aria-label")){
        boton.textContent=texto;
        boton.setAttribute("aria-label",rotulo+(final?" desde el principio":" el desplazamiento de la letra"));
        boton.setAttribute("aria-pressed",String(activo));
      }
    }
    function pausar(){
      if(cuadro!==null)cancelAnimationFrame(cuadro);
      cuadro=null;
      ultimo=null;
      pintar();
    }
    function avanzar(t){
      if(visor.hidden||document.hidden||!disponible||!hoja.isConnected){pausar();return;}
      const tope=limite();
      // Acumular fracciones: algunos equipos redondean scrollTop a píxeles enteros.
      // Las pausas del sistema nunca deben hacer saltar una estrofa entera.
      const dt=ultimo===null?0:Math.max(0,Math.min(100,t-ultimo));
      ultimo=t;
      if(Math.abs(hoja.scrollTop-posicion)>1.5){pausar();return;}
      posicion=Math.min(tope,posicion+dt*tamanoLetra3945*.69*velocidad/1000);
      hoja.scrollTop=posicion;
      if(posicion>=tope){pausar();return;}
      cuadro=requestAnimationFrame(avanzar);
    }
    boton.addEventListener("click",()=>{
      if(cuadro!==null){pausar();return;}
      if(!disponible||document.hidden||visor.hidden)return;
      if(hoja.scrollTop>=limite()-1)hoja.scrollTop=0;
      posicion=hoja.scrollTop;
      ultimo=null;
      cuadro=requestAnimationFrame(avanzar);
      pintar();
    });
    function revisar(){
      // Medir contra el espacio sin barra evita ocultarla y mostrarla en bucle.
      const caben=hoja.scrollHeight<=hoja.clientHeight+(barra.hidden?0:barra.offsetHeight)+1;
      const mostrar=!visor.hidden && hoja.clientHeight>0 && !caben &&
        !!hoja.querySelector(".appcorus-esquema-letra-hoja, .appcorus-esquema-pdf-pagina");
      disponible=mostrar;
      if(barra.hidden===mostrar)barra.hidden=!mostrar;
      if(!mostrar)pausar();else pintar();
    }
    function reiniciar(){
      disponible=false;
      pausar();
      barra.hidden=true;
    }
    for(const tipo of ["wheel","touchstart","pointerdown"]){
      hoja.addEventListener(tipo,()=>{if(cuadro!==null)pausar();},{passive:true});
    }
    hoja.addEventListener("scroll",()=>{if(cuadro===null&&disponible)pintar();},{passive:true});
    hoja.addEventListener("keydown",e=>{
      if(["ArrowUp","ArrowDown","PageUp","PageDown","Home","End"," "].includes(e.key))pausar();
    });
    document.addEventListener("visibilitychange",()=>{if(document.hidden)pausar();});
    window.addEventListener("pagehide",pausar);
    window.addEventListener("resize",revisar);
    const tamanos=typeof ResizeObserver==="function"?new ResizeObserver(revisar):null;
    function observarHoja(){
      if(tamanos){
        tamanos.disconnect();
        if(!visor.hidden){
          tamanos.observe(hoja);
          for(const hijo of hoja.children)tamanos.observe(hijo);
        }
      }
      revisar();
    }
    new MutationObserver(observarHoja).observe(hoja,{childList:true,subtree:true});
    return {reiniciar,observarHoja,pausar,revisar};
  }

  function actualizarLectura3945(visor){
    visor.style.setProperty("--ac3945-font", tamanoLetra3945 + "px");
    visor.style.setProperty("--ac3945-pdf-scale", String(tamanoLetra3945 / 20));
    visor.classList.toggle("ac3945-solo-letra", soloLetra3945);
    visor.querySelector("[data-lector-menos]").disabled = tamanoLetra3945 <= 16;
    visor.querySelector("[data-lector-mas]").disabled = tamanoLetra3945 >= 36;
    const btn = visor.querySelector("[data-lector-solo]");
    btn.setAttribute("aria-pressed", String(soloLetra3945));
    btn.textContent = soloLetra3945 ? "Ver acordes" : "Solo letra";
  }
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
            <h2 id="appCorusEsquemaVisorTitulo">Canto</h2>
            <p id="appCorusEsquemaVisorMeta"></p>
            <small id="appCorusEsquemaVisorPosicion" class="appcorus-esquema-visor-posicion"></small>
          </div>
          <button type="button" class="appcorus-esquema-visor-cerrar" data-cerrar-visor aria-label="Cerrar letra">×</button>
        </header>
        <div class="ac3945-reader-tools" aria-label="Controles de lectura">
          <button type="button" data-lector-menos aria-label="Reducir tamaño">A−</button>
          <button type="button" data-lector-mas aria-label="Aumentar tamaño">A+</button>
          <button type="button" data-lector-solo aria-pressed="false">Solo letra</button>
          <span class="ac3945-reader-hint">Toca una frase para marcarla</span>
        </div>
        <div id="appCorusEsquemaVisorContenido" class="appcorus-esquema-visor-contenido" tabindex="0" aria-label="Letra del canto" role="region"></div>
        <div class="ac-lectura-avance" data-avance hidden role="group" aria-label="Desplazamiento automático">
          <button type="button" aria-pressed="false" aria-controls="appCorusEsquemaVisorContenido">▶ Deslizar</button>
          <label for="acVelocidadLetra">Velocidad</label>
          <input id="acVelocidadLetra" type="range" min="0.2" max="3" step="0.1" value="1">
          <output for="acVelocidadLetra" aria-live="off">1.0×</output>
        </div>
        <footer class="appcorus-esquema-visor-footer">
          <button type="button" class="appcorus-esquema-visor-nav" data-canto-anterior>← Anterior</button>
          <button type="button" class="appcorus-esquema-visor-volver" data-cerrar-visor>Esquema</button>
          <button type="button" class="appcorus-esquema-visor-nav" data-canto-siguiente>Siguiente →</button>
        </footer>
      </section>`;

    visor.addEventListener("click", (event)=>{
      if(event.target.closest("[data-lector-menos],[data-lector-mas],[data-lector-solo]")){
        if(event.target.closest("[data-lector-menos]"))tamanoLetra3945=Math.max(16,tamanoLetra3945-2);
        if(event.target.closest("[data-lector-mas]"))tamanoLetra3945=Math.min(36,tamanoLetra3945+2);
        if(event.target.closest("[data-lector-solo]"))soloLetra3945=!soloLetra3945;
        try {localStorage.setItem("appcorus.lector.tamano",String(tamanoLetra3945));localStorage.setItem("appcorus.lector.soloLetra",soloLetra3945?"1":"0");}catch(_){}
        desplazamiento.pausar();
        actualizarLectura3945(visor);
        desplazamiento.revisar();
        return;
      }
      const frase=event.target.closest(".ac3945-lyric-line");
      if(frase && !window.getSelection?.()?.toString()){
        const marcada=frase.classList.contains("ac3945-marked");
        visor.querySelectorAll(".ac3945-marked").forEach(el=>el.classList.remove("ac3945-marked"));
        if(!marcada)frase.classList.add("ac3945-marked");
      }
      if (event.target.closest("[data-cerrar-visor]")) cerrar();
      if (event.target.closest("[data-canto-anterior]")) navegar(-1);
      if (event.target.closest("[data-canto-siguiente]")) navegar(1);
    });

    const dialogo = visor.querySelector(".appcorus-esquema-visor-dialog");
    dialogo?.addEventListener("touchstart", event=>{
      const toque = event.touches?.[0];
      // Los deslizamientos sobre la letra son para leer líneas largas, no para
      // cambiar accidentalmente de canto en medio de la celebración.
      touchInicio = toque && !event.target.closest(".appcorus-esquema-visor-contenido,.ac3945-reader-tools,[data-avance]") ? {x:toque.clientX,y:toque.clientY} : null;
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
    desplazamiento=crearDesplazamiento(visor);
    actualizarLectura3945(visor);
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
    desplazamiento.reiniciar();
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

  // Conservador: no confundir una palabra de la letra (p. ej. "La" o "Si")
  // con un acorde. Los espacios originales de las filas con acordes se conservan.
  function esFilaAcordes3945(linea){
    const tokens=String(linea||"").trim().split(/\s+/);
    const re=/^(?:[A-G](?:[#b♯♭])?|(?:Do|Re|Mi|Fa|Sol|La|Si)(?:[#b♯♭])?)(?:(?:maj|min|dim|aug|sus|add|m|M|°|ø|\+|-)?\d*(?:[#b]\d+)*)(?:\/(?:[A-G]|Do|Re|Mi|Fa|Sol|La|Si)[#b♯♭]?)?$/;
    return tokens.length>0 && tokens.every(t=>re.test(t)) &&
      (tokens.length>1 || /^[A-G]$/.test(tokens[0]) || /[#♯♭0-9/+°ø]|(?:m|dim|aug|sus|b)$/.test(tokens[0]));
  }

  function renderLetra(canto){
    const letra = String(canto?.letra || "");
    if (!letra.trim()) return "";
    const lineas=letra.replace(/\r\n?/g,"\n").split("\n");
    const tipos=lineas.map(esFilaAcordes3945);
    const tieneAcordes=tipos.some(Boolean);
    const contenido=lineas.map((linea,i)=>{
      const tipo=tipos[i]?"ac3945-chord-line":linea.trim()?"ac3945-lyric-line":"ac3945-blank-line";
      return '<span class="'+tipo+'">'+(linea?escapeSeguro(linea):"&#8203;")+'</span>';
    }).join("");
    return '<article class="appcorus-esquema-letra-hoja '+(tieneAcordes?"ac3945-with-chords":"ac3945-no-chords")+'" aria-label="Letra de '+escapeSeguro(canto.titulo||"canto")+'"><pre>'+contenido+'</pre></article>';
  }

  let textoCantoralCache = null;
  let textoCantoralPromesa = null;

  async function obtenerIndiceTextoCantoral(){
    if (textoCantoralCache) return textoCantoralCache;
    if (textoCantoralPromesa) return textoCantoralPromesa;
    textoCantoralPromesa = fetch(`./assets/cantoral/cantoral_texto.json?v=${encodeURIComponent(window.APPCORUS_REVISION || "3.8.6.0")}`, {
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
    desplazamiento.reiniciar();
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
    contenido.scrollTo({top:0,left:0,behavior:"auto"});
    desplazamiento.observarHoja();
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
    else if(event.target?.closest?.("[data-avance] input"))return;
    else if (event.key === "ArrowLeft") navegar(-1);
    else if (event.key === "ArrowRight") navegar(1);
  });

  // Si Esquemas ya estaba visible cuando terminó de cargar esta capa, optimízalo de inmediato.
  ejecutarEnReposo(()=>{
    actualizarAyudaEsquema();
    precalentarEsquemaActual();
  }, 800);

  console.log("✅ AppCorus V3.8.6.0 · Esquemas homogéneos: texto primero incluso para PDF, navegación y precarga activa");
})();

// ======================================================
// APPCORUS V3.8.6.0 · CANTORAL ADMIN: ÍNDICE PRIMERO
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
    if (!esAdminCantoral()) {
      document.getElementById('appCorusCantoralAgregar')?.remove();
      return;
    }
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
