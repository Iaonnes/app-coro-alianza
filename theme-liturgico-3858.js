// ======================================================
// APPCORUS V3.8.5.8 · TEMA LITÚRGICO AISLADO
// SOLO apariencia. No reemplaza ni envuelve funciones de negocio.
// Lee únicamente contexto de evento/esquema (nunca títulos de cantos).
// ======================================================
(function appCorusTemaLiturgico3858(){
  'use strict';

  const GOLD = '#D8B44A';
  const GOLD_LIGHT = '#F0D77C';

  const THEMES = Object.freeze({
    marca:      {key:'marca',      label:'AppCorus',                         primary:'#D70000', dark:'#A90000', secondary:'#BF0000', soft:'#FFF0F0', on:'#FFFFFF', surface:'#FFFFFF', surface2:'#FFF9F7', border:'#E8D9D8', shadow:'rgba(169,0,0,.20)', meta:'#D70000'},
    ordinario:  {key:'ordinario',  label:'Tiempo Ordinario',                 primary:'#2E7D32', dark:'#1B5E20', secondary:'#3D9142', soft:'#EAF6EC', on:'#FFFFFF', surface:'#FFFFFF', surface2:'#F7FBF7', border:'#CFE3D2', shadow:'rgba(46,125,50,.20)', meta:'#2E7D32'},
    morado:     {key:'morado',     label:'Adviento / Cuaresma',             primary:'#6A3D9A', dark:'#4A2B6B', secondary:'#7F55A8', soft:'#F3ECF9', on:'#FFFFFF', surface:'#FFFFFF', surface2:'#FAF7FC', border:'#DCCDE8', shadow:'rgba(106,61,154,.20)', meta:'#6A3D9A'},
    rosa:       {key:'rosa',       label:'Gaudete / Laetare',               primary:'#C85B83', dark:'#98405F', secondary:'#E18AAA', soft:'#FCEBF1', on:'#FFFFFF', surface:'#FFFFFF', surface2:'#FFF8FB', border:'#ECC6D3', shadow:'rgba(200,91,131,.22)', meta:'#C85B83'},
    blanco:     {key:'blanco',     label:'Navidad / Tiempo Pascual',        primary:'#B9952C', dark:'#72570F', secondary:'#D8B44A', soft:'#FFF9E8', on:'#342B16', surface:'#FFFFFF', surface2:'#FFFDF8', border:'#E6D7A6', shadow:'rgba(185,149,44,.18)', meta:'#D8B44A'},
    oro:        {key:'oro',        label:'Solemnidad · Oro',                primary:'#D8B44A', dark:'#8B6A12', secondary:'#F0D77C', soft:'#FFF9E5', on:'#2F260F', surface:'#FFFFFF', surface2:'#FFFDF4', border:'#DFC875', shadow:'rgba(176,133,25,.24)', meta:'#D8B44A'},
    rojo:       {key:'rojo',       label:'Semana Santa · Rojo',             primary:'#C91524', dark:'#96131D', secondary:'#E0444F', soft:'#FDEEEF', on:'#FFFFFF', surface:'#FFFFFF', surface2:'#FFF8F8', border:'#E8C5C8', shadow:'rgba(169,21,32,.20)', meta:'#C91524'},
    mariano:    {key:'mariano',    label:'Celebración Mariana',             primary:'#2F6FB0', dark:'#1C4F85', secondary:'#4C8CC7', soft:'#EEF6FD', on:'#FFFFFF', surface:'#FFFFFF', surface2:'#F7FBFF', border:'#C9DDEF', shadow:'rgba(47,111,176,.20)', meta:'#2F6FB0'},
    guadalupe:  {key:'guadalupe',  label:'Virgen de Guadalupe',             primary:'#18733A', dark:'#0F572B', secondary:'#C91524', soft:'#F4FAF5', on:'#FFFFFF', surface:'#FFFFFF', surface2:'#F7FBF7', border:'#D8C675', shadow:'rgba(24,115,58,.22)', meta:'#18733A'},
    patronal:   {key:'patronal',   label:'Fiesta Patronal · Reina de los Mártires', primary:'#D70000', dark:'#A90000', secondary:'#BF0000', soft:'#FFF0F0', on:'#FFFFFF', surface:'#FFFFFF', surface2:'#FFF8F8', border:'#E8C6C6', shadow:'rgba(169,0,0,.25)', meta:'#D70000'}
  });

  const normalize = value => String(value || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/\s+/g,' ').trim();

  const localDate = value => {
    if (!value) return null;
    if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : new Date(value.getFullYear(), value.getMonth(), value.getDate(), 12);
    const raw = String(value).trim();
    const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) return new Date(Number(iso[1]), Number(iso[2])-1, Number(iso[3]), 12);
    const dmy = raw.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
    if (dmy) return new Date(Number(dmy[3]), Number(dmy[2])-1, Number(dmy[1]), 12);
    const months={enero:0,febrero:1,marzo:2,abril:3,mayo:4,junio:5,julio:6,agosto:7,septiembre:8,setiembre:8,octubre:9,noviembre:10,diciembre:11};
    const spanish=normalize(raw).match(/(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)(?:\s+de\s+(\d{4}))?/);
    if (spanish) return new Date(Number(spanish[3]||new Date().getFullYear()),months[spanish[2]],Number(spanish[1]),12);
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? null : new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
  };

  const daysBetween = (a,b) => Math.round((localDate(a)-localDate(b))/86400000);
  const sameDay = (a,b) => !!a && !!b && a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();

  function easterDate(year){
    const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m+114)/31),day=((h+l-7*m+114)%31)+1;
    return new Date(year,month-1,day,12);
  }

  function firstSundayAdvent(year){
    const d=new Date(year,10,27,12);
    while(d.getDay()!==0) d.setDate(d.getDate()+1);
    return d;
  }

  function isGaudeteDate(date){
    return !!date && daysBetween(date,firstSundayAdvent(date.getFullYear()))===14;
  }

  function isLaetareDate(date){
    return !!date && daysBetween(date,easterDate(date.getFullYear()))===-21;
  }

  function specialTextTheme(text){
    const t=normalize(text);
    if (!t) return null;

    // Regla patronal: solo por el nombre de la celebración, nunca por lugar/coro.
    if (t.includes('reina de los martires') || t.includes('reina de martires')) return THEMES.patronal;

    // Guadalupe tiene prioridad sobre la regla mariana general.
    if (t.includes('guadalupe') || t.includes('guadalupan')) return THEMES.guadalupe;

    // Se aceptan Gaudete/Gaudette y Laetare.
    if (t.includes('gaudet') || t.includes('laetare')) return THEMES.rosa;

    if (t.includes('domingo de resurreccion') || t.includes('natividad del senor') || t.includes('25 de diciembre')) return THEMES.oro;
    if (t.includes('domingo de ramos') || t.includes('viernes santo')) return THEMES.rojo;
    if (t.includes('jueves santo') || t.includes('vigilia pascual')) return THEMES.blanco;
    if (t.includes('lunes santo') || t.includes('martes santo') || t.includes('miercoles santo')) return THEMES.morado;

    // Celebraciones marianas: solo contexto del evento/esquema, nunca letras/cantos.
    if (['virgen','nuestra senora','ntra senora','nstra senora','santa maria','maria santisima','inmaculada','asuncion','fatima','lourdes','carmen','rosario','dolorosa','auxiliadora'].some(x=>t.includes(x))) return THEMES.mariano;
    return null;
  }

  function timeTextTheme(text){
    const t=normalize(text);
    if (!t) return null;
    if (t.includes('adviento') || t.includes('cuaresma')) return THEMES.morado;
    if (t.includes('navidad')) return THEMES.blanco;
    if (t.includes('tiempo pascual') || t.includes('pascual') || t==='pascua') return THEMES.blanco;
    if (t.includes('tiempo ordinario') || t==='ordinario') return THEMES.ordinario;
    if (t.includes('pentecost')) return THEMES.rojo;
    return null;
  }

  function textualTheme(text,date=null){
    return specialTextTheme(text) || (date ? themeForDate(date) : null) || timeTextTheme(text);
  }

  function themeForDate(date){
    const d=localDate(date) || localDate(new Date());
    const year=d.getFullYear();

    // Navidad: 25 dorado; resto del tiempo navideño blanco + dorado.
    if (d.getMonth()===11 && d.getDate()===25) return THEMES.oro;
    if ((d.getMonth()===11 && d.getDate()>=26) || (d.getMonth()===0 && d.getDate()<=13)) return THEMES.blanco;

    const advent=firstSundayAdvent(year);
    if (d>=advent && d<new Date(year,11,25,12)) return isGaudeteDate(d) ? THEMES.rosa : THEMES.morado;

    const easter=easterDate(year);
    const delta=daysBetween(d,easter);
    if (delta===0) return THEMES.oro;                 // Domingo de Resurrección
    if (delta===-7) return THEMES.rojo;              // Domingo de Ramos
    if (delta>=-6 && delta<=-4) return THEMES.morado;// Lunes a Miércoles Santo
    if (delta===-3) return THEMES.blanco;            // Jueves Santo
    if (delta===-2) return THEMES.rojo;              // Viernes Santo
    if (delta===-1) return THEMES.blanco;            // Vigilia Pascual
    if (delta===49) return THEMES.rojo;              // Pentecostés
    if (delta>=1 && delta<=48) return THEMES.blanco; // Tiempo Pascual
    if (delta>=-46 && delta<=-8) return isLaetareDate(d) ? THEMES.rosa : THEMES.morado;

    return THEMES.ordinario;
  }

  function events(){
    try {
      return (typeof appDataCache !== 'undefined' && Array.isArray(appDataCache?.eventos)) ? appDataCache.eventos : [];
    } catch (_) { return []; }
  }

  function eventDate(event){
    return localDate(event?.fechaISO || event?.fecha || '');
  }

  function eventContextText(event){
    if (!event) return '';
    // Deliberadamente NO incluye lugar, nombre del coro ni cantos.
    return [event.titulo,event.descripcion,event.tipo,event.referencia,event.celebracion,event.nombreCelebracion,event.nombreEvento,event.tiempoLiturgico]
      .filter(Boolean).join(' ');
  }

  function themeForEvent(event){
    if (!event) return null;
    const text=eventContextText(event);
    const special=specialTextTheme(text);
    if (special) return special;
    const d=eventDate(event);
    if (d){
      const dateTheme=themeForDate(d);
      // Solemnidades y días especiales por fecha tienen prioridad sobre el tiempo genérico.
      if ([THEMES.oro,THEMES.rosa,THEMES.rojo].includes(dateTheme)) return dateTheme;
      const delta=daysBetween(d,easterDate(d.getFullYear()));
      if (delta>=-7 && delta<=0) return dateTheme;
      if (d.getMonth()===11 && d.getDate()===25) return dateTheme;
    }
    return timeTextTheme(event?.tiempoLiturgico || '') || timeTextTheme(text) || (d ? themeForDate(d) : null);
  }

  function activeSectionId(){
    const active=document.querySelector('.seccion.activa');
    return active?.id || '';
  }

  function schemeContext(){
    if (activeSectionId()!=='esquemas') return null;
    try {
      const groups=(typeof v35EsquemasAgrupadosCache!=='undefined' && Array.isArray(v35EsquemasAgrupadosCache)) ? v35EsquemasAgrupadosCache : [];
      const idx=(typeof indiceEsquema!=='undefined' && Number.isFinite(Number(indiceEsquema))) ? Number(indiceEsquema) : 0;
      const group=groups[idx];
      if (group){
        const first=Array.isArray(group.items) ? group.items[0] : null;
        const id=String(first?.idEvento || '').trim();
        let event=null;
        if (id) event=events().find(x=>String(x?.idEvento||'').trim()===id) || null;
        if (!event){
          const gd=localDate(group.fechaISO || first?.fechaISO || group.fecha || first?.fecha || '');
          const gh=String(group.hora || first?.hora || '').slice(0,5);
          const gdesc=normalize(group.descripcion || first?.descripcion || '');
          event=events().find(x=>{
            const ed=eventDate(x); if (gd && ed && !sameDay(gd,ed)) return false;
            const eh=String(x?.hora||'').slice(0,5); if (gh && eh && gh!==eh) return false;
            if (gdesc){
              const tx=normalize([x?.titulo,x?.descripcion].filter(Boolean).join(' '));
              if (tx && !(tx.includes(gdesc) || gdesc.includes(tx))) return false;
            }
            return !!(gd||gh||gdesc);
          }) || null;
        }
        return {
          event,
          text:[group.descripcion, first?.descripcion, first?.tiempoLiturgico].filter(Boolean).join(' '),
          date:localDate(group.fechaISO || first?.fechaISO || group.fecha || first?.fecha || '')
        };
      }
    } catch (_) {}

    // Respaldo visual: SOLO encabezado/descripcion del esquema. Nunca cardEsquema ni nombres de cantos.
    const description=document.querySelector('#listaEsquemas .descripcion-esquema')?.textContent || document.querySelector('#esquemas .descripcion-esquema')?.textContent || '';
    const heading=document.querySelector('#listaEsquemas .titulo-esquema')?.textContent || '';
    return {event:null,text:`${description} ${heading}`.trim(),date:null};
  }

  function generalTheme(){
    const today=localDate(new Date());
    const todayEvents=events().filter(e=>sameDay(eventDate(e),today));
    if (todayEvents.length){
      const ranked=todayEvents.map(e=>({theme:themeForEvent(e),event:e})).filter(x=>x.theme);
      const rank={patronal:100,guadalupe:90,rosa:80,oro:75,rojo:70,mariano:65,blanco:50,morado:40,ordinario:30,marca:0};
      ranked.sort((a,b)=>(rank[b.theme.key]||0)-(rank[a.theme.key]||0));
      if (ranked[0]?.theme) return ranked[0].theme;
    }
    return themeForDate(today) || THEMES.marca;
  }

  function desiredTheme(){
    const scheme=schemeContext();
    if (scheme){
      if (scheme.event) return themeForEvent(scheme.event) || themeForDate(scheme.date) || generalTheme();
      return specialTextTheme(scheme.text) || (scheme.date ? themeForDate(scheme.date) : null) || timeTextTheme(scheme.text) || generalTheme();
    }
    return generalTheme();
  }

  function applyTheme(theme){
    const t=theme || THEMES.marca;
    const root=document.documentElement;
    if (root.dataset.appcorusTheme===t.key) return;

    root.dataset.appcorusTheme=t.key;
    root.dataset.appcorusThemeLabel=t.label;

    const vars={
      '--appcorus-theme-primary':t.primary,'--appcorus-theme-dark':t.dark,'--appcorus-theme-secondary':t.secondary,
      '--appcorus-theme-soft':t.soft,'--appcorus-theme-on':t.on,'--appcorus-theme-surface':t.surface,'--appcorus-theme-surface-2':t.surface2,
      '--appcorus-theme-border':t.border,'--appcorus-theme-shadow':t.shadow,'--appcorus-theme-gold':GOLD,'--appcorus-theme-gold-light':GOLD_LIGHT,
      // Alias usados por las capas históricas. Cambiar variables CSS no cambia lógica.
      '--reina-rojo':t.primary,'--reina-rojo-oscuro':t.dark,'--reina-rojo-secundario':t.secondary,'--reina-borgona':t.primary,'--reina-borgona-oscuro':t.dark,
      '--reina-borde':t.border,'--ac-primary':t.primary,'--ac-primary-700':t.dark,'--ac-primary-900':t.dark,'--app-primary':t.primary,'--app-primary-2':t.secondary,
      '--app-primary-dark':t.dark,'--app-accent':GOLD,'--ux-brand':t.primary,'--ux-brand-strong':t.primary,'--ux-brand-deep':t.dark,
      '--x-red':t.primary,'--x-red-dark':t.dark,'--x-red-soft':t.secondary,'--r-b':t.primary,'--r-b2':t.dark,'--r-b3':t.secondary
    };
    Object.entries(vars).forEach(([name,value])=>root.style.setProperty(name,value));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',t.meta);
  }

  let scheduled=false;
  function refresh(){
    if (scheduled) return;
    scheduled=true;
    requestAnimationFrame(()=>{
      scheduled=false;
      try { applyTheme(desiredTheme()); }
      catch (error) { console.warn('AppCorus tema litúrgico:',error); }
    });
  }

  // Exposición solo visual para diagnóstico/manual; no altera flujo de negocio.
  window.appCorusTemaLiturgicoActualizar=refresh;
  window.appCorusTemaLiturgicoActual=()=>document.documentElement.dataset.appcorusTheme || '';

  function start(){
    refresh();
    document.addEventListener('click',()=>{refresh();setTimeout(refresh,80);},true);
    window.addEventListener('popstate',refresh);
    window.addEventListener('hashchange',refresh);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});

    // Solo observa cambios visuales dentro del body. applyTheme modifica <html>/<head>,
    // fuera del árbol observado, por lo que no se auto-dispara en bucle.
    if (typeof MutationObserver!=='undefined'){
      const observer=new MutationObserver(refresh);
      observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
    }
  }

  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
