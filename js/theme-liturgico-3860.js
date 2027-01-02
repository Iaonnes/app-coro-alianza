// ======================================================
// APPCORUS V3.8.6.7 · COLOR LITÚRGICO EN ACENTOS SECUNDARIOS
// La identidad roja de AppCorus permanece fija.
// Los colores litúrgicos se aplican solo a iconos/indicadores.
// No reemplaza ni envuelve funciones de negocio.
// ======================================================
(function appCorusTemaLiturgico3865(){
  'use strict';

  const THEMES = Object.freeze({
    marca:     { key:'marca',     label:'AppCorus',             accent:'#D70000', soft:'#FFF0F0', border:'#E8D9D8', festive:false },
    ordinario: { key:'ordinario', label:'Tiempo Ordinario',     accent:'#2E7D32', soft:'#F1F8F1', border:'#D7E8D8', festive:false },
    morado:    { key:'morado',    label:'Adviento / Cuaresma',  accent:'#7041A6', soft:'#F7F2FA', border:'#E5D9EF', festive:false },
    rosa:      { key:'rosa',      label:'Gaudete / Laetare',    accent:'#C85B83', soft:'#FCF3F6', border:'#F0DCE4', festive:false },
    blanco:    { key:'blanco',    label:'Navidad / Pascua',    accent:'#B58A27', soft:'#FFFBF1', border:'#EADDB9', festive:false },
    oro:       { key:'oro',       label:'Celebración especial',accent:'#B58A27', soft:'#FFFAEB', border:'#E6D39A', festive:true  },
    rojo:      { key:'rojo',      label:'Celebración en rojo', accent:'#C91524', soft:'#FFF4F4', border:'#EBCFD2', festive:false }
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

  // Solo solemnidades litúrgicas concretas. No se usan nombres de coros,
  // parroquias ni devociones para sustituir la identidad visual de AppCorus.
  function specialLiturgicalTextTheme(text){
    const t=normalize(text);
    if (!t) return null;
    if (t.includes('gaudete') || t.includes('laetare')) return THEMES.rosa;
    if (t.includes('domingo de resurreccion') || t.includes('natividad del senor') || t.includes('25 de diciembre')) return THEMES.oro;
    if (t.includes('domingo de ramos') || t.includes('viernes santo') || t.includes('pentecost')) return THEMES.rojo;
    if (t.includes('jueves santo') || t.includes('vigilia pascual')) return THEMES.blanco;
    if (t.includes('lunes santo') || t.includes('martes santo') || t.includes('miercoles santo')) return THEMES.morado;
    return null;
  }

  function timeTextTheme(text){
    const t=normalize(text);
    if (!t) return null;
    if (t.includes('gaudete') || t.includes('laetare')) return THEMES.rosa;
    if (t.includes('adviento') || t.includes('cuaresma')) return THEMES.morado;
    if (t.includes('navidad')) return THEMES.blanco;
    if (t.includes('tiempo pascual') || t.includes('pascual') || t==='pascua') return THEMES.blanco;
    if (t.includes('tiempo ordinario') || t==='ordinario') return THEMES.ordinario;
    if (t.includes('pentecost')) return THEMES.rojo;
    return null;
  }

  function themeForDate(date){
    const d=localDate(date) || localDate(new Date());
    const year=d.getFullYear();
    if (window.PlanCoro && year>=1900 && year<=2199) {
      const info=window.PlanCoro.dia(appCorusFechaCapturaISO("",d));
      if (info.color==="Blanco" && (info.nombre==="Natividad del Señor" || info.nombre==="Domingo de Resurrección")) return THEMES.oro;
      return THEMES[window.CalendarioMX.temaDeColor(info.color)]||THEMES.marca;
    }

    // Navidad: el 25 de diciembre tiene tratamiento especial blanco/dorado.
    if (d.getMonth()===11 && d.getDate()===25) return THEMES.oro;
    if ((d.getMonth()===11 && d.getDate()>=26) || (d.getMonth()===0 && d.getDate()<=13)) return THEMES.blanco;

    const advent=firstSundayAdvent(year);
    if (d>=advent && d<new Date(year,11,25,12)) return isGaudeteDate(d) ? THEMES.rosa : THEMES.morado;

    const easter=easterDate(year);
    const delta=daysBetween(d,easter);
    if (delta===0) return THEMES.oro;                 // Domingo de Resurrección: especial blanco/dorado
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
    return [event.titulo,event.descripcion,event.tipo,event.referencia,event.celebracion,event.nombreCelebracion,event.nombreEvento,event.tiempoLiturgico]
      .filter(Boolean).join(' ');
  }

  function themeForEvent(event){
    if (!event) return null;
    const text=eventContextText(event);
    const special=specialLiturgicalTextTheme(text);
    if (special) return special;

    const d=eventDate(event);
    if (d){
      const dateTheme=themeForDate(d);
      if(window.PlanCoro?.dia(appCorusFechaCapturaISO("",d))?.destacada)return dateTheme;
      // Los días litúrgicos especiales por fecha prevalecen sobre el periodo genérico.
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

    // Respaldo visual: solo encabezado/descripcion del esquema; nunca títulos de cantos.
    const description=document.querySelector('#listaEsquemas .descripcion-esquema')?.textContent || document.querySelector('#esquemas .descripcion-esquema')?.textContent || '';
    const heading=document.querySelector('#listaEsquemas .titulo-esquema')?.textContent || '';
    return {event:null,text:`${description} ${heading}`.trim(),date:null};
  }

  function generalTheme(){
    const today=localDate(new Date());
    const todayEvents=events().filter(e=>sameDay(eventDate(e),today));
    if (todayEvents.length){
      const ranked=todayEvents.map(e=>({theme:themeForEvent(e)})).filter(x=>x.theme);
      const rank={oro:90,rosa:80,rojo:70,blanco:50,morado:40,ordinario:30,marca:0};
      ranked.sort((a,b)=>(rank[b.theme.key]||0)-(rank[a.theme.key]||0));
      if (ranked[0]?.theme) return ranked[0].theme;
    }
    return themeForDate(today) || THEMES.marca;
  }

  function desiredTheme(){
    const scheme=schemeContext();
    if (scheme){
      if (scheme.event) return themeForEvent(scheme.event) || (scheme.date ? themeForDate(scheme.date) : null) || generalTheme();
      return specialLiturgicalTextTheme(scheme.text) || (scheme.date ? themeForDate(scheme.date) : null) || timeTextTheme(scheme.text) || generalTheme();
    }
    return generalTheme();
  }

  function applyTheme(theme){
    const t=theme || THEMES.marca;
    const root=document.documentElement;
    const festive=t.festive ? 'true' : 'false';
    const area=activeSectionId()==='administracion' ? 'admin' : 'public';
    if (root.dataset.appcorusLiturgicalTheme===t.key && root.dataset.appcorusFestive===festive && root.dataset.appcorusArea===area) return;

    root.dataset.appcorusLiturgicalTheme=t.key;
    root.dataset.appcorusLiturgicalLabel=t.label;
    root.dataset.appcorusFestive=festive;
    root.dataset.appcorusArea=area;

    // Importante: solo variables de acento litúrgico. No se modifican
    // --reina-rojo, --app-primary, --ux-brand ni los colores de marca.
    root.style.setProperty('--appcorus-liturgical-accent',t.accent);
    root.style.setProperty('--appcorus-liturgical-soft',t.soft);
    root.style.setProperty('--appcorus-liturgical-border',t.border);

    // El color de la barra del sistema se define en index.html y Manifest.json.
  }

  let scheduled=false;
  function refresh(){
    if (scheduled) return;
    scheduled=true;
    requestAnimationFrame(()=>{
      scheduled=false;
      try { applyTheme(desiredTheme()); }
      catch (error) { console.warn('AppCorus acentos litúrgicos:',error); }
    });
  }

  // API visual de diagnóstico. No altera acciones ni datos de negocio.
  window.appCorusTemaLiturgicoActualizar=refresh;
  window.appCorusTemaLiturgicoActual=()=>document.documentElement.dataset.appcorusLiturgicalTheme || '';

  function start(){
    refresh();
    document.addEventListener('click',()=>{refresh();setTimeout(refresh,80);},true);
    window.addEventListener('popstate',refresh);
    window.addEventListener('hashchange',refresh);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});

    // Observa cambios de sección/contexto; applyTheme solo modifica <html>/<head>.
    if (typeof MutationObserver!=='undefined'){
      const observer=new MutationObserver(refresh);
      observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
    }
  }

  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
