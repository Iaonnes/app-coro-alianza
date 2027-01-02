// AppCorus 3.9.8.0. Los datos de planificación viven en la sesión del coro activo.
(function(){
  'use strict';
  const MX=window.CalendarioMX,porId=id=>document.getElementById(id);
  const hoy=()=>appCorusFechaCapturaISO(''),sesion=()=>appCorusV38LeerSesion();
  const fmt=(iso,opts={day:'numeric',month:'long',year:'numeric'})=>new Date(iso+'T12:00:00').toLocaleDateString('es-MX',opts);
  const esFecha=v=>MX.valido(v)&&+v.slice(0,4)>=1900&&+v.slice(0,4)<=2199;
  const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const estados={pendiente:'Pendiente',preparacion:'En preparación',ensayo:'En ensayo',aprobado:'Aprobado',publicado:'Publicado',publicando:'Publicando',revisar:'Revisar publicación'};
  const opciones={
    anual:['Planificación anual','Guarda borradores y aprueba los esquemas antes de publicarlos.'],
    reutilizar:['Reutilizar esquemas','Copia el repertorio y conserva esquemas base.'],
    sugerirEsquemas:['Sugerir esquemas','Destaca los más afines a la celebración.'],
    sugerirCantos:['Sugerir cantos','Prioriza el tiempo y el momento de la Misa.'],
    seguimiento:['Seguimiento del repertorio','Consulta los usos y qué cantos domina el coro.'],
    recordatorios:['Recordatorios en Inicio','Muestra celebraciones por preparar en los próximos 14 días.'],
    ensayos:['Planificar ensayos','Programa los ensayos con la nueva actividad.']
  };
  const tiempos=['Tiempo Ordinario','Adviento','Navidad','Cuaresma','Triduo Pascual','Pascua'];
  const niveles={'sin-clasificar':'Sin clasificar',nuevo:'Nuevo',ensayo:'En ensayo',dominado:'Dominado'};
  const boton=(a,t,c='pl-alt',extra='')=>`<button type="button" class="${c}" data-plan="${a}" ${extra}>${e(t)}</button>`;
  const link=(a,t)=>boton(a,t,'pl-link');
  const lista=(arr,v,ph='Selecciona')=>(ph?`<option value="">${e(ph)}</option>`:'')+arr.map(i=>{
    const [key,title]=Array.isArray(i)?i:[i,i];
    return `<option value="${e(key)}"${String(key)===String(v)?' selected':''}>${e(title)}</option>`;
  }).join('');
  const inicio=()=>({config:{},datos:{},ajustes:[],historial:[],repertorio:[],planes:[],vista:'cerrado',filtro:'',busqueda:'',aviso:'',mensaje:''});
  let s=inicio();
  const actual=st=>!!st.token&&s===st&&st.token===sesion()?.sessionToken&&st.coro===appCorus3949Coro(sesion());
  const esSuper=()=>appCorus3949EsAdmin()&&appCorusV3801EsSuper(sesion()?.usuario);
  const coord=()=>appCorus3949EsAdmin()&&(esSuper()||!esAdministradorGeneral(sesion().usuario));
  const permitido=()=>actual(s)&&coord(),gestor=()=>permitido()&&s.gestor;
  const nombre=()=>s.datos.meta?.nombreCoro||appCorusV38NombreCoroActivo(sesion()?.usuario)||s.coro;
  const dia=iso=>MX.dia(iso,s.ajustes);
  const cambio=p=>p.revision!==dia(p.fecha).revision||p.celebracion!==dia(p.fecha).nombre;
  const avisos=()=>s.config.anual?s.planes.filter(cambio):[];
  const punto=d=>`<i aria-hidden="true" class="pl-dot pl-${MX.temaDeColor(d.color)}"></i>`;
  const ficha=d=>`<div class="pl-liturgia"><div>${punto(d)}<strong>${e(d.nombre)}</strong></div>
    <small>${e([d.tiempo,d.color,'Ciclo '+d.ciclo,'Ferial '+d.ferial].join(' · '))}</small>
    ${d.nota?`<p class="${d.estado==='Por confirmar'?'pl-warn':''}">${e(d.nota)}</p>`:''}
    <a target="_blank" rel="noopener noreferrer" href="${e(d.fuente)}">${e(d.estado)} · ${d.fuente===MX.fuentes.precedente?'Ver antecedente':'Ver fuente'}</a></div>`;
  function limpiar(){
    s=inicio();const raiz=porId('planCoro');
    if(raiz){raiz.replaceChildren();raiz.hidden=true;}
    if(porId('listaEsquemas'))porId('listaEsquemas').hidden=false;
    porId('plAvisos')?.remove();porId('appCorusV3829Modal')?.remove();if(porId('plConfigCoro'))porId('plConfigCoro').hidden=true;
    document.querySelectorAll('[data-pl-shared]').forEach(el=>el.remove());
  }
  async function api(st,operacion,datos={}){
    if(!actual(st))throw Error('El coro activo cambió.');
    const response=await appCorusFetchConTimeout(URL_API,{method:'POST',cache:'no-store',
      body:JSON.stringify({accion:'planificacion3980',operacion,idCoro:st.coro,sessionToken:st.token,...datos})},operacion==='publicar'?60000:24000);
    if(!response.ok)throw Error('Sin conexión con el servidor del coro.');
    const r=await response.json();
    if(!actual(st))throw Error('La sesión cambió.');
    if(r.api!==3980)throw Error('Se necesita la actualización de Google Apps Script 3.9.8.0.');
    if(!r.ok||r.idCoro!==st.coro)throw Error(r.error||'No se pudo validar el coro.');
    return r;
  }
  function conectar(datos){
    const se=sesion(),coro=appCorus3949Coro(se);
    if(!se||!coro||(datos.meta?.idCoro&&datos.meta.idCoro!==coro))return;
    if(!actual(s)){limpiar();Object.assign(s,{token:se.sessionToken,coro,anio:+hoy().slice(0,4),mes:hoy().slice(5,7)});}
    s.datos=datos;
    // Un servidor anterior mantiene íntegros Calendario, Esquemas y Cantoral.
    s.disponible=datos.meta?.planificacion===3980;
    if(porId('plConfigCoro'))porId('plConfigCoro').hidden=!s.disponible;
    if(!s.disponible){
      if(s.gestor){limpiar();return conectar(datos);}
      render();return;
    }
    if(!s.guardando&&!s.editando&&['cerrado','anual'].includes(s.vista))sincronizar();
  }
  async function sincronizar(){
    const st=s;
    if(!actual(st)||!st.disponible||st.cargando||st.guardando)return;
    st.cargando=true;render();
    try {
      const r=await api(st,'leer');
      if(!actual(st))return;
      Object.assign(st,{gestor:r.gestor===true,config:r.config||{},planes:r.planes||[],repertorio:r.repertorio||[],
        ajustes:r.ajustes||[],historial:r.historial||[],error:'',ultima:Date.now()});
      if(!st.gestor){st.vista='cerrado';st.editando=null;}
      if(!st.config.anual&&st.vista==='anual')st.vista='cerrado';
    }catch(err){if(actual(st))st.error=err.name==='AbortError'?'El servidor tardó en responder.':err.message;}
    finally{if(actual(st)){st.cargando=false;render();recordar();refrescarCalendario();}}
  }
  function refrescarCalendario(){
    if(porId('calendarioEventos')?.children.length)renderizarCalendario(s.datos);
    window.appCorusTemaLiturgicoActualizar?.();
  }
  function semana(iso){
    if(!esFecha(iso))return '';
    const d=dia(iso);
    return d.destacada?`<button class="pl-semana" type="button" data-pl-shared data-pl-dia="${iso}">${punto(d)}${e(d.nombre)}${d.estado==='Por confirmar'?' · Por confirmar':''}</button>`:'';
  }
  function marcaMes(el,iso){
    if(!esFecha(iso))return;
    const d=dia(iso);
    el.querySelector('.pl-dot')?.remove();
    el.setAttribute('aria-label',fmt(iso)+' · '+d.nombre+' · '+d.color);
    if(d.destacada){
      el.title=d.nombre+' · '+d.color;
      el.querySelector('.appcorus-calendario-numero')?.insertAdjacentHTML('afterend',punto(d));
    }
  }
  function detalle(padre,iso){
    if(!esFecha(iso))return;
    const panel=document.createElement('div');
    panel.className='ac-plan pl-detalle';panel.setAttribute('data-pl-shared','');
    panel.innerHTML=ficha(dia(iso))+(gestor()&&s.config.anual?boton('fecha','Preparar esquema','pl-alt',`data-fecha="${iso}"`):'')+
      (s.error?'<small>Sin sincronizar. Confirma posibles cambios locales.</small>':'')+
      (actual(s)&&s.disponible?boton('refrescarFechas',s.cargando?'Sincronizando…':'Actualizar fechas','pl-link'):'');
    padre.querySelector('.appcorus-dia-cabecera')?.after(panel);
  }
  function anioComun(panel,anio,mes){
    const barra=panel.querySelector('.appcorus-calendar-viewbar');
    if(!barra||anio<1900||anio>2199)return;
    panel.querySelector('.pl-comun')?.remove();
    const caja=document.createElement('details');
    caja.className='pl-comun ac-plan';caja.setAttribute('data-pl-shared','');
    caja.innerHTML=`<summary>Año litúrgico · México ${anio}</summary>`;
    caja.addEventListener('toggle',()=>{
      if(!caja.open||caja.querySelector('.pl-meses'))return;
      const lista=MX.agenda(anio,s.ajustes);
      const grupos=meses.map(([m,titulo])=>{
        const filas=lista.filter(d=>d.fecha.slice(5,7)===m).map(d=>
          `<button type="button" data-pl-ir="${d.fecha}"><b>${e(fmt(d.fecha,{weekday:'short',day:'numeric'}))}</b>
          <span>${punto(d)}${e(d.nombre)}${d.estado==='Por confirmar'?' · Por confirmar':''}</span></button>`).join('');
        return `<details ${+m===mes+1?'open':''}><summary>${e(titulo)}</summary>${filas}</details>`;
      }).join('');
      caja.insertAdjacentHTML('beforeend',`<div class="pl-meses"><small>Domingos y celebraciones principales. Selecciona una fecha para ver su fuente y los eventos de tu coro.</small>${grupos}</div>`);
    });
    caja.addEventListener('click',ev=>{
      const iso=ev.target.closest('[data-pl-ir]')?.dataset.plIr;
      if(!esFecha(iso))return;
      appCorus3949SeleccionarFecha(iso);
      panel.querySelector('[data-cal-view="week"]')?.click();
      renderizarCalendario(s.datos);
      porId('detalleFecha')?.scrollIntoView({block:'start'});
    });
    barra.after(caja);
  }
  function navegacion(panel,modo,data){
    panel.dataset.plMes=añoActual+'-'+mesActual;
    anioComun(panel,añoActual,mesActual);
    const base=appCorusCalendarioDiaSeleccionado||appCorusCalendarioFechaISO(1);
    if(!esFecha(base))return;
    const sub=panel.querySelector('.subtitulo-calendario');
    if(sub){
      const lun=MX.sumar(base,-((new Date(base+'T12:00:00').getDay()+6)%7));
      sub.textContent=modo==='week'?fmt(lun,{day:'numeric',month:'short'})+' – '+fmt(MX.sumar(lun,6),{day:'numeric',month:'short',year:'numeric'}):
        modo==='agenda'?'Próximas actividades':fmt(base,{month:'long',year:'numeric'});
    }
    panel.querySelectorAll('.appcorus-calendario-nav').forEach((b,i)=>{
      b.hidden=modo==='agenda';
      b.setAttribute('aria-label',modo==='week'?(i?'Semana siguiente':'Semana anterior'):(i?'Mes siguiente':'Mes anterior'));
      b.onclick=()=>{
        if(modo==='week'){
          const sig=MX.sumar(base,i?7:-7);
          if(esFecha(sig)){appCorus3949SeleccionarFecha(sig);renderizarCalendario(data);}
        }else if(modo==='month'&&!(i&&añoActual===2199&&mesActual===11)&&!(!i&&añoActual===1900&&mesActual===0)){
          if(i)mesSiguiente();else mesAnterior();
        }
      };
    });
    const leyenda=panel.querySelector('.appcorus-liturgia-leyenda');
    if(leyenda)leyenda.hidden=modo!=='month';
    if(modo==='week'&&!appCorusCalendarioDiaSeleccionado){appCorusCalendarioDiaSeleccionado=base;mostrarEventosDia(1,true);}
  }
  function seleccionSemana(d,panel){
    if(panel.dataset.plMes!==añoActual+'-'+mesActual)renderizarCalendario(s.datos);
    else navegacion(panel,'week',s.datos);
  }
  function precargar(campo){
    if(!campo)return;
    const form=campo.form,tiempo=form.querySelector('#actividadTiempoLiturgico'),titulo=form.querySelector('#actividadDescripcion');
    const info=document.createElement('div');info.className='ac-plan pl-info';campo.closest('.admin-form-fila').after(info);
    let previo='',anterior='';
    function proponer(){
      if(!esFecha(campo.value)){info.replaceChildren();return;}
      const d=dia(campo.value);
      const valor=['Semana Santa / Triduo','Pentecostés'].includes(d.tema)?d.tema:d.tiempo==='Triduo Pascual'?'Semana Santa / Triduo':d.tiempo;
      if(valor==='Semana Santa / Triduo'&&![...tiempo.options].some(o=>o.value===valor))tiempo.add(new Option(valor,valor));
      info.innerHTML=ficha(d);
      if(!tiempo.value||tiempo.value===anterior){tiempo.value=valor;anterior=valor;}
      if(!titulo.value||titulo.value===previo){
        titulo.value=d.destacada?d.nombre:'';previo=titulo.value;
        titulo.dispatchEvent(new Event('input',{bubbles:true}));
      }
      appCorusActividadActualizarUX();
    }
    campo.addEventListener('change',proponer);proponer();
  }
  function administracion(identidad){
    if(!coord())return;
    const b=document.createElement('button');b.type='button';b.id='plConfigCoro';b.className='admin-card';b.hidden=!s.disponible;
    b.innerHTML='<span class="admin-card-icono" aria-hidden="true">♫</span><div><strong>Planificación del coro</strong><small>Esquemas, ensayos y recordatorios</small></div><span>›</span>';
    b.addEventListener('click',()=>{if(permitido())ir('preferencias');});identidad?.after(b);
  }
  const cantoVisible=c=>!c.idCoro||String(c.alcance).toUpperCase()==='GLOBAL'||String(c.idCoro).toUpperCase()===appCorus3949Coro(sesion());
  const sugerencias=()=>!gestor()||s.config.sugerirCantos!==false;
  const nivel=codigo=>s.repertorio.find(v=>v.codigo===codigo)?.nivel||'sin-clasificar';
  function ordenar(grupos,input){
    if(!gestor())return;
    const peso=c=>{
      const nivelCanto=s.config.seguimiento?({dominado:3,ensayo:2,nuevo:1})[nivel(c.codigo)]||0:0;
      const titulo=appCorusClaveCatalogo(input.dataset.celebracion||'');
      const especial=appCorusClaveCatalogo(c.celebracion||c.clasificacion||'');
      return nivelCanto+(especial&&titulo.includes(especial)?5:0);
    };
    for(const arr of grupos)arr.sort((a,b)=>peso(b)-peso(a));
  }
  const propios=()=>(s.datos.eventos||[]).filter(ev=>ev.idCoro===s.coro&&ev.alcance==='CORO'&&!ev.cancelado&&!appCorusCalendarioEsEnsayo(ev));
  function publicados(){
    const eventos=new Map(propios().map(ev=>[ev.idEvento,ev])),grupos=new Map();
    for(const item of s.datos.esquemas||[]){
      const ev=eventos.get(item.idEvento);
      if(!ev||!esFecha(ev.fechaISO))continue;
      const clave='ev-'+item.idEvento+'-'+item.idEsquema;
      if(!grupos.has(clave))grupos.set(clave,{clave,estado:'publicado',existente:true,idEvento:ev.idEvento,fecha:ev.fechaISO,
        nombre:item.descripcion||ev.titulo,tiempo:ev.tiempoLiturgico||dia(ev.fechaISO).tema,detalles:[]});
      if(item.canto)grupos.get(clave).detalles.push({momento:appCorusNumeroCantoAdicional(item.momento)?'Canto adicional':item.momento,
        canto:item.canto,idArchivo:item.idArchivo||'',observaciones:item.observaciones||''});
    }
    return [...grupos.values()];
  }
  function propuestas(p){
    const candidatos=[...s.planes.filter(v=>v.clave!==p.clave&&v.detalles.length&&!['revisar','publicando'].includes(v.estado)),
      ...publicados().filter(v=>!s.planes.some(x=>x.estado==='publicado'&&x.idEvento===v.idEvento))];
    const d=dia(p.fecha),rank=v=>(dia(v.fecha).nombre===d.nombre?4:0)+(v.plantilla?1:0);
    return candidatos.filter(v=>appCorusTiempoClave(v.tiempo)===appCorusTiempoClave(p.tiempo))
      .sort((a,b)=>(s.config.sugerirEsquemas?rank(b)-rank(a):0)||b.fecha.localeCompare(a.fecha));
  }
  function fechasPendientes(){
    const limite=MX.sumar(hoy(),14),y=+hoy().slice(0,4),otro=+limite.slice(0,4);
    const listos=new Set([...s.planes,...publicados()].filter(p=>['aprobado','publicado'].includes(p.estado)).map(p=>p.fecha));
    return (y===otro?[y]:[y,otro]).flatMap(a=>MX.agenda(a,s.ajustes)).filter(d=>d.fecha>=hoy()&&d.fecha<=limite&&!listos.has(d.fecha));
  }
  function recordar(){
    porId('plAvisos')?.remove();
    if(!gestor()||!s.config.anual)return;
    const n=avisos().length, prox=s.config.recordatorios?fechasPendientes()[0]:null;
    if(!n&&!prox)return;
    const zona=document.createElement('div');zona.id='plAvisos';zona.className='ac-plan';
    zona.innerHTML=n?boton('revisiones','Revisar cambios de calendario ('+n+')'):boton('pendientes','Por preparar · '+fmt(prox.fecha,{day:'numeric',month:'short'})+' · '+prox.nombre);
    porId('inicioEventos')?.after(zona);
  }
  const subir=()=>porId('planCoro')?.scrollIntoView({block:'start'});
  function ir(vista){
    if(!permitido()||s.guardando)return;
    if(s.editando&&s.sucio&&!confirm('¿Salir sin guardar los cambios de este esquema?'))return;
    Object.assign(s,{editando:null,sucio:false,vista,mensaje:'',aviso:''});
    if(!porId('esquemas').classList.contains('activa'))mostrarSeccion('esquemas');
    render();subir();
  }
  function cerrarParaVer(){
    if(!permitido()||s.vista==='cerrado')return true;
    ir('cerrado');
    return s.vista==='cerrado';
  }
  function configHTML(){
    return `<form id="plPreferencias"><small>El calendario es común para todos los coros. Activa la planificación anual para preparar esquemas, reutilizarlos y programar ensayos.</small>${Object.entries(opciones).map(([k,[t,sub]])=>`<label class="pl-fila pl-check"><span><strong>${t}</strong><small>${sub}</small></span>
      <input type="checkbox" role="switch" name="${k}" ${s.config[k]?'checked':''}></label>`).join('')}
      <small>Desactivar una opción conserva tus esquemas e historial.</small>
      <button class="pl-primary" type="submit">Guardar preferencias</button></form>
      ${s.config.seguimiento?boton('repertorio','Seguimiento del repertorio'):''}
      ${esSuper()?boton('disposiciones','Disposiciones del calendario'):''}`;
  }
  const estado=p=>`<span class="pl-state pl-${p.estado}">${e(estados[p.estado])}</span>`;
  const meses=Array.from({length:12},(_,i)=>[String(i+1).padStart(2,'0'),new Date(2027,i,1).toLocaleDateString('es-MX',{month:'long'})]);
  function anualHTML(){
    return `<div class="pl-horizontal"><div class="pl-year">${boton('menos','‹','pl-icon','aria-label="Año anterior"')}<strong>${s.anio}</strong>${boton('mas','›','pl-icon','aria-label="Año siguiente"')}</div>
        ${link('ajustes','Ajustes')}</div>
      <small>Domingos y celebraciones principales de México. Puedes agregar otras fechas del coro.</small>
      <div class="pl-grid"><label>Mes<select id="plMes">${lista(meses,s.mes,'Todo el año')}</select></label>
      <label>Estado<select id="plFiltro">${lista([...Object.entries(estados),['cambio','Revisar cambios']],s.filtro,'Todos')}</select></label></div>
      <div class="pl-herramientas">${link('elegirFecha','Otra fecha')}${s.config.seguimiento?link('repertorio','Repertorio'):''}${link('sync','Sincronizar')}</div>
      <div id="plOtra" hidden><label>Fecha del esquema<input type="date" id="plFechaLibre" min="1900-01-01" max="2199-12-31" value="${hoy()}"></label>${boton('nuevaFecha','Preparar')}</div>
      <div id="plDias">${diasHTML()}</div>`;
  }
  function diasHTML(){
    const tabla=new Map(MX.agenda(s.anio,s.ajustes).map(d=>[d.fecha,[]]));
    const planes=[...s.planes,...publicados().filter(p=>!s.planes.some(t=>t.idEvento===p.idEvento&&t.estado==='publicado'))];
    planes.forEach(p=>{
      if(+p.fecha.slice(0,4)!==s.anio)return;
      if(!tabla.has(p.fecha))tabla.set(p.fecha,[]);
      tabla.get(p.fecha).push(p);
    });
    let mes='',filas='',total=0,listos=0;
    for(const fecha of [...tabla.keys()].sort()){
      const m=fecha.slice(5,7);if(s.mes&&s.mes!==m)continue;
      const d=dia(fecha),reg=tabla.get(fecha),items=reg.length?reg:[{estado:'pendiente',fecha}];
      total+=items.length;listos+=reg.filter(p=>['aprobado','publicado'].includes(p.estado)).length;
      for(const p of items){
        const revisar=p.clave&&!p.existente&&cambio(p);
        if(s.filtro&&(s.filtro==='cambio'?!revisar:p.estado!==s.filtro))continue;
        if(mes!==m){mes=m;filas+=`<h3 class="pl-month">${meses[+m-1][1]}</h3>`;}
        filas+=`<button class="pl-dia" type="button" data-plan="${p.existente?'ver':'editar'}" data-fecha="${fecha}" data-clave="${e(p.clave)}" data-evento="${e(p.idEvento)}">
          <span class="pl-fecha"><small>${e(fmt(fecha,{weekday:'short'}).replace('.',''))}</small><b>${+fecha.slice(-2)}</b></span>
          <span class="pl-dia-main"><strong>${e(p.nombre||d.nombre)}</strong><small>${punto(d)}${e([d.tiempo,'Ciclo '+d.ciclo,p.hora].filter(Boolean).join(' · '))}</small>
            ${estado(p)}${revisar?'<span class="pl-alert">Revisar cambio</span>':d.estado==='Por confirmar'?'<span class="pl-alert">Por confirmar</span>':''}
          </span><span aria-hidden="true">›</span></button>`;
      }
    }
    return `<div class="pl-summary"><span>${listos} de ${total} aprobados o publicados</span><progress max="${total||1}" value="${listos}"></progress></div>`+
      (filas||'<p>Sin celebraciones con este filtro.</p>');
  }
  function editar(fecha,clave){
    if(!gestor()||!s.config.anual||!esFecha(fecha))return;
    const d=dia(fecha),prev=s.planes.find(v=>v.clave===clave);
    if(clave&&!prev)return;
    const cat=s.datos.catalogos||{}, t=cat.tiposEsquema||[];
    const tipo=/Viernes Santo/.test(d.nombre)?'':(cat.tiposEvento||[]).find(v=>appCorusClaveCatalogo(v)===(d.domingo?'misa dominical':'misa'))||'';
    s.editando=prev?JSON.parse(JSON.stringify(prev)):{fecha,clave:window.crypto?.randomUUID?.(),version:0,estado:'preparacion',nombre:d.nombre,celebracion:d.nombre,
      tiempo:d.tema,revision:d.revision,detalles:[],plantilla:'',ensayos:[],tipo,hora:'',idEvento:'',lugar:'',tipoEsquema:t.length===1&&!/Viernes Santo/.test(d.nombre)?t[0]:'',observaciones:''};
    Object.assign(s,{sucio:false,vista:'editor',anio:+fecha.slice(0,4),aviso:'',mensaje:''});
    if(s.mes)s.mes=fecha.slice(5,7);
    if(!porId('esquemas').classList.contains('activa'))mostrarSeccion('esquemas');
    render();subir();
  }
  const input=(etiqueta,k,v,max=140,extra='')=>`<label>${etiqueta}<input name="${k}" maxlength="${max}" value="${e(v)}" ${extra}></label>`;
  const select=(etiqueta,k,arr,v,ph)=>`<label>${etiqueta}<select name="${k}">${lista(arr,v,ph)}</select></label>`;
  const warn=t=>`<p class="pl-warn">${e(t)}</p>`;
  function revLiturgia(p){
    const d=dia(p.fecha),avisos=[];
    const busca=k=>p.detalles.find(v=>appCorusMomentoClave(v.momento)===k);
    if((d.tiempo==='Cuaresma'||d.tiempo==='Triduo Pascual')&&/aleluya/i.test(busca('aleluya / aclamacion')?.canto||'')&&!/Vigilia Pascual/.test(d.nombre))avisos.push('Revisa la aclamación. En Cuaresma se omite el Aleluya.');
    if(['Cuaresma','Adviento'].includes(d.tiempo)&&busca('gloria')&&d.domingo)avisos.push('Revisa el Gloria. Habitualmente se omite en estos domingos.');
    if(busca('salmo responsorial'))avisos.push('Comprueba el salmo propio del día.');
    return avisos.map(warn).join('');
  }
  function cantoHTML(d,i){
    const codigo=String(d.idArchivo||'').replace(/^cantoral:/i,'');
    return `<div class="pl-song"><div class="pl-horizontal"><strong>${e(d.momento)}</strong>
      ${boton('quitar','Quitar','pl-link',`data-i="${i}" aria-label="Quitar ${e(d.canto)}"`)}</div>
      ${boton('cambiar',d.canto,'pl-elegir',`data-i="${i}"`)}
      ${s.config.seguimiento&&codigo?`<small>${niveles[nivel(codigo)]}</small>`:''}
      <input data-nota="${i}" maxlength="200" aria-label="Nota de ${e(d.canto)}" placeholder="Nota opcional" value="${e(d.observaciones)}"></div>`;
  }
  function cancionesHTML(p){
    const cat=s.datos.catalogos?.momentosMisa||[];
    const momentos=appCorusMomentosEsquema3945(cat).filter(m=>!p.detalles.some(d=>appCorusMomentoClave(d.momento)===appCorusMomentoClave(m)));
    if(cat.some(appCorusNumeroCantoAdicional))momentos.push('Canto adicional');
    const fuentes=s.config.reutilizar?propuestas(p):[];
    const grupo=(nombre,items)=>items.length?`<optgroup label="${nombre}">${lista(items.map(v=>[v.clave,(v.plantilla||v.nombre)+' · '+fmt(v.fecha)]),'','')}</optgroup>`:'';
    return `<h3>Repertorio · ${p.detalles.length}</h3>
      ${fuentes.length?`<div class="pl-block"><label>Reutilizar cantos<select id="plOrigen"><option value="">Selecciona un esquema compatible</option>
        ${grupo('Esquemas base',fuentes.filter(v=>v.plantilla))}${grupo('Esquemas del coro',fuentes.filter(v=>!v.plantilla))}</select></label>
        ${s.config.sugerirEsquemas?link('sugerido','Sugerencia · '+(fuentes[0].plantilla||fuentes[0].nombre)):''}
        ${boton('copiar','Copiar repertorio')}</div>`:''}
      ${revLiturgia(p)}${p.detalles.map(cantoHTML).join('')}
      ${momentos.length?`<div class="pl-add"><label>Momento<select id="plMomento">${lista(momentos,momentos[0],'')}</select></label>${boton('canto','Elegir canto')}</div>`:p.detalles.length?'':warn('No se cargaron los momentos de la Misa. Sincroniza el catálogo.')}
      ${s.config.reutilizar?input('Guardar como esquema base','plantilla',p.plantilla,80,'placeholder="Nombre opcional de la plantilla"'):''}`;
  }
  function ensayoHTML(p){
    return `<h3>Ensayos · ${p.ensayos.length}</h3>${p.ensayos.map((v,i)=>`<div class="pl-block" data-ensayo="${i}">
      <div class="pl-grid"><label>Fecha<input type="date" max="${p.fecha}" value="${e(v.fecha)}" data-ens="fecha" required></label>
      <label>Hora<input type="time" value="${e(v.hora)}" data-ens="hora" required></label></div>
      <label>Lugar<select data-ens="lugar" required>${lista(s.datos.catalogos?.lugares||[],v.lugar)}</select></label>
      ${boton('quitarEnsayo','Quitar ensayo','pl-link',`data-i="${i}"`)}</div>`).join('')}
      ${boton('agregarEnsayo','＋ Agregar ensayo')}`;
  }
  function editorHTML(){
    const p=s.editando,d=dia(p.fecha),c=s.datos.catalogos||{};
    const ocupado=new Set((s.datos.esquemas||[]).map(i=>i.idEvento));
    const eventos=propios().filter(ev=>ev.fechaISO===p.fecha&&!ocupado.has(ev.idEvento)).map(ev=>[ev.idEvento,[ev.hora,ev.titulo,ev.lugar].filter(Boolean).join(' · ')]);
    const cab=`<h3>${e(fmt(p.fecha,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))}</h3>${ficha(d)}
      ${p.aviso?warn(p.aviso):''}${cambio(p)?warn('El calendario cambió. El plan se preparó para «'+p.celebracion+'». Revisa las diferencias.'):''}`;
    if(['publicado','publicando','revisar'].includes(p.estado)){
      return cab+estado(p)+`<h3>${e(p.nombre)}</h3>${p.detalles.map(x=>`<p>${e(x.momento)} · ${e(x.canto)}</p>`).join('')}`+
        (p.idEvento?boton('ver','Ver celebración','pl-alt',`data-evento="${e(p.idEvento)}" data-fecha="${p.fecha}"`):'')+
        (p.estado!=='publicado'?boton('sync','Consultar estado'):'')+
        (cambio(p)&&p.estado==='publicado'?boton('revisado','Marcar como revisado'):'');
    }
    const temporadas=appCorusCatalogoOrdenado([...tiempos,'Semana Santa / Triduo','Pentecostés','Cristo Rey','Fiestas marianas','Celebraciones especiales',p.tiempo],'tiempo',[p.tiempo]);
    return cab+`<form id="plEditor">
      ${input('Nombre del esquema','nombre',p.nombre,140,'required')}
      <div class="pl-grid">${select('Repertorio','tiempo',temporadas,p.tiempo,'')}${select('Tipo de esquema','tipoEsquema',c.tiposEsquema||[],p.tipoEsquema)}</div>
      ${select('Actividad del coro','idEvento',eventos,p.idEvento,'Crear al publicar')}
      <div id="plEvento" ${p.idEvento?'hidden':''}>
        <div class="pl-grid">${select('Tipo de actividad','tipo',(c.tiposEvento||[]).filter(v=>!appCorusCalendarioEsEnsayo({tipo:v})),p.tipo)}
        ${input('Hora','hora',p.hora,5,'type="time"')}</div>
        ${select('Lugar','lugar',c.lugares||[],p.lugar)}
        ${s.config.ensayos?`<div id="plEnsayos">${ensayoHTML(p)}</div>`:p.ensayos.length?warn('Reactiva los ensayos para revisar los guardados.'):''}
      </div>
      <div id="plCantos">${cancionesHTML(p)}</div>
      <label>Observaciones<textarea name="observaciones" maxlength="500" rows="2">${e(p.observaciones)}</textarea></label>
      ${select('Estado','estado',['preparacion','ensayo','aprobado'].map(k=>[k,estados[k]]),p.estado,'')}
      ${cambio(p)?'<label class="pl-check"><span>Revisé el cambio y los cantos.</span><input name="revisado" type="checkbox" required></label>':''}
      <small>El borrador solo es visible para los coordinadores de este coro y el superadministrador.</small>
      <button type="submit" class="pl-primary">Guardar esquema</button>
      ${p.version&&p.estado==='aprobado'&&!cambio(p)?boton('publicar','Publicar para el coro'):''}
      <div id="plMensajeEditor" role="status"></div></form>`;
  }
  function disposicionesHTML(){
    const fecha=s.fechaAjuste||hoy(),ambito=s.alcance||'MX',base=MX.dia(fecha);
    const previo=s.ajustes.find(a=>a.fecha===fecha&&a.ambito===ambito),d=previo&&!previo.retirada?previo:base;
    return `<form id="plDisposicion">
      <small>Registra una disposición después de revisar el documento oficial. Para trasladar una fiesta revisa tanto la fecha original como la nueva. Los planes se conservarán en su fecha.</small>
      <label>Alcance<select id="plAlcance">${lista([['MX','México · todos los coros'],[s.coro,'Local · '+nombre()]],ambito,'')}</select></label>
      <label>Día que se corrige<input type="date" id="plAjuste" value="${fecha}" min="1900-01-01" max="2199-12-31" required></label>
      ${ficha(base)}${input('Celebración','nombre',d.nombre,140,'required')}
      <div class="pl-grid">${select('Tiempo','tiempo',tiempos,d.tiempo,'')}${select('Color','color',['Verde','Blanco','Morado','Rojo','Morado o rosa','Rosa'],d.color,'')}</div>
      ${select('Verificación','estado',['Por confirmar','Confirmada'],previo?.estado,'')}
      ${input('Documento oficial','fuente',previo?.fuente,700,'required type="url" placeholder="https://"')}
      <label>Motivo y referencia<textarea name="nota" maxlength="400" required>${e(previo?.nota||'')}</textarea></label>
      ${previo&&!previo.retirada?'<label class="pl-check"><span>Retirar la corrección</span><input type="checkbox" name="retirada"></label>':''}
      <button class="pl-primary" type="submit">Guardar disposición</button>
      </form><h3>Historial de correcciones</h3>${s.historial.slice().reverse().map(h=>`<p>${e(h.fecha)} · ${e(h.ambito)} · ${e(h.retirada?'Retirada':h.nombre)}
      <small>${e(h.nota)} · <a target="_blank" rel="noopener noreferrer" href="${e(h.fuente)}">Fuente</a> · ${e(h.fechaCambio.slice(0,10))}</small></p>`).join('')||'<small>Aún no hay cambios.</small>'}`;
  }
  function repertorioHTML(){
    appCorusCantoralEnriquecerBase();appCorusCantoralIntegrarDinamicos(s.datos);
    return `<label>Buscar en el cantoral<input type="search" id="plBusqueda" placeholder="Título o código" value="${e(s.busqueda)}"></label>
      <label>Nivel<select id="plNivel">${lista(Object.entries(niveles),s.nivel,'Todos')}</select></label>
      <div id="plListaCantos">${listaCantos()}</div>`;
  }
  function listaCantos(){
    const freq=new Map(),q=appCorusClaveCatalogo(s.busqueda);
    for(const p of publicados()){
      for(const k of new Set(p.detalles.map(t=>String(t.idArchivo||'').replace(/^cantoral:/i,'')||appCorusClaveCatalogo(t.canto))))
        freq.set(k,1+(freq.get(k)||0));
    }
    const cantos=APPCORUS_CANTORAL.filter(c=>cantoVisible(c)&&c.codigo&&(!s.nivel||nivel(c.codigo)===s.nivel)&&(!q||appCorusClaveCatalogo(c.titulo+' '+c.codigo).includes(q)));
    return `<small>${cantos.length} cantos · Usos en esquemas publicados del coro</small>`+cantos.slice(0,s.limite||24).map(c=>{
      const veces=(freq.get(c.codigo)||0)+(freq.get(appCorusClaveCatalogo(c.titulo))||0);
      return `<label class="pl-fila"><span>${e(c.titulo)}<small>${e(c.codigo)} · ${veces} ${veces===1?'uso':'usos'}</small></span>
        <select data-codigo="${e(c.codigo)}">${lista(Object.entries(niveles),nivel(c.codigo),'')}</select></label>`;
    }).join('')+(cantos.length>(s.limite||24)?boton('verMas','Mostrar más'):'');
  }
  function render(){
    const el=porId('planCoro');if(!el)return;
    const puede=permitido()&&s.disponible,abierto=puede&&s.vista!=='cerrado';
    el.hidden=!puede;
    if(porId('listaEsquemas'))porId('listaEsquemas').hidden=abierto;
    if(!puede){el.replaceChildren();return;}
    if(!abierto){
      el.innerHTML=`<div class="pl-strip"><div><small>${e(nombre())}</small><strong>Planificación anual</strong></div>
        ${s.config.anual?boton('abrir','Ver plan'):boton('ajustes','Configurar')}</div>`+
        (avisos().length?link('revisiones','Revisar cambios · '+avisos().length):'');
      return;
    }
    let contenido='';
    if(!gestor()||s.error)contenido=warn(s.error||(s.cargando?'Sincronizando…':'La planificación no está disponible en esta sesión.'))+boton('sync','Volver a sincronizar');
    else if(s.vista==='preferencias')contenido=configHTML();
    else if(s.vista==='disposiciones'&&esSuper())contenido=disposicionesHTML();
    else if(s.vista==='repertorio'&&s.config.seguimiento)contenido=repertorioHTML();
    else if(s.vista==='editor'&&s.config.anual&&s.editando)contenido=editorHTML();
    else contenido=s.config.anual?anualHTML():configHTML();
    const titulo=({anual:'Planificación anual',editor:'Preparar esquema',preferencias:'Opciones del coro',repertorio:'Repertorio',disposiciones:'Disposiciones del calendario'})[s.vista];
    el.innerHTML=`<section class="pl-pane"><div class="pl-top">${link('volver','‹ Volver')}<strong>${e(nombre())}</strong>${link('cerrar','Cerrar')}</div>
      <div id="plAviso" role="status" class="${s.aviso?'pl-warn':'pl-ok'}" ${s.aviso||s.mensaje?'':'hidden'}>${e(s.aviso||s.mensaje)}</div>
      <h2>${titulo}</h2>
      <fieldset class="pl-body" ${s.guardando||s.cargando?'disabled':''}>${contenido}</fieldset></section>`;
  }
  function aviso(texto,error=false){
    s.aviso=error?texto:'';s.mensaje=error?'':texto;
    const pie=porId('plMensajeEditor');
    for(const x of [porId('plAviso'),pie].filter(Boolean)){
      x.hidden=!texto;x.className=error?'pl-warn':'pl-ok';x.textContent=texto;
    }
    if(error&&!pie)subir();
  }
  function tomar(){
    const f=porId('plEditor'),p=s.editando;
    if(!f||!p)return;
    for(const k of ['nombre','tiempo','tipoEsquema','tipo','hora','lugar','observaciones','idEvento','estado','plantilla']){
      if(f.elements.namedItem(k))p[k]=f.elements.namedItem(k).value;
    }
    f.querySelectorAll('[data-nota]').forEach(el=>{if(p.detalles[+el.dataset.nota])p.detalles[+el.dataset.nota].observaciones=el.value;});
    f.querySelectorAll('[data-ensayo]').forEach(row=>row.querySelectorAll('[data-ens]').forEach(el=>{
      p.ensayos[+row.dataset.ensayo][el.dataset.ens]=el.value;
    }));
  }
  function marcar(){
    s.sucio=true;
    const publicar=porId('plEditor')?.querySelector('[data-plan="publicar"]');
    if(publicar)publicar.hidden=true;
    aviso('');
  }
  function agregarCanto(i){
    tomar();
    const p=s.editando,prev=p.detalles[i],destino=prev?.momento||porId('plMomento')?.value;
    if(!destino)return;
    const campo=document.createElement('input');
    Object.assign(campo.dataset,{momento:destino,tiempoPlan:p.tiempo,celebracion:p.celebracion,idArchivoActual:prev?.idArchivo||'',cantoActual:prev?.canto||''});
    campo.addEventListener('change',()=>{
      if(s.editando!==p||!gestor())return;
      const valor={momento:destino,canto:campo.value,idArchivo:campo.dataset.idArchivoActual||'',observaciones:prev?.observaciones||''};
      if(prev)p.detalles[i]=valor;else p.detalles.push(valor);
      const orden=m=>{const n=APPCORUS_ORDEN_MOMENTOS_3945.findIndex(v=>appCorusMomentoClave(v)===appCorusMomentoClave(m));
        return appCorusNumeroCantoAdicional(m)?1000:n<0?999:n;};
      p.detalles.sort((a,b)=>orden(a.momento)-orden(b.momento));
      marcar();porId('plCantos').innerHTML=cancionesHTML(p);
      porId('plCantos').querySelector('.pl-add')?.scrollIntoView({block:'nearest'});
    });
    window.appCorusElegirCanto3945(campo);
  }
  async function guardar(operacion,datos){
    const st=s;
    if(st.guardando||st.cargando||!gestor())return;
    st.guardando=true;
    const grupo=porId('planCoro').querySelector('fieldset');
    if(grupo)grupo.disabled=true;
    aviso(operacion==='publicar'?'Publicando…':'Guardando…');
    try{
      const {valor}=await api(st,operacion,datos);
      if(!actual(st))return;
      st.sucio=false;st.aviso='';
      if(operacion==='config'){
        s.config=valor;s.vista=valor.anual?'anual':'preferencias';
        s.mensaje='Preferencias guardadas para '+nombre()+'.';refrescarCalendario();
      }else if(operacion==='fecha'){
        s.historial.push(valor);s.ajustes=s.ajustes.filter(a=>a.fecha!==valor.fecha||a.ambito!==valor.ambito).concat(valor);
        s.mensaje='Corrección guardada. Los esquemas existentes se conservaron.';refrescarCalendario();
      }else if(operacion==='canto'){
        s.repertorio=s.repertorio.filter(v=>v.codigo!==valor.codigo).concat(valor);s.mensaje='Nivel guardado.';
      }else{
        s.planes=s.planes.filter(v=>v.clave!==valor.clave).concat(valor);
        s.editando=JSON.parse(JSON.stringify(valor));
        s.mensaje=valor.estado==='publicado'?'Esquema publicado para '+nombre()+'.':(valor.estado==='aprobado'?'Esquema aprobado. Ya puedes publicarlo.':'Esquema guardado.');
        if(operacion==='publicar'){
          if(valor.estado!=='publicado'){s.mensaje='';s.aviso=valor.aviso||'Revisa la publicación.';}
          invalidarDatosAdminEsquemas();
          try{
            const data=await obtenerDatosApp(true);if(!actual(st))return;
            renderizarEsquemas(data);renderizarCalendario(data);renderizarInicio(data);
          }catch(_){if(actual(st))s.aviso='Vuelve a cargar los datos para consultar la publicación.';}
        }
      }
      if(!actual(st))return;
      recordar();
      if(operacion==='canto'){aviso(s.mensaje);porId('plListaCantos').innerHTML=listaCantos();}
      else{render();subir();}
    }catch(error){
      if(!actual(st))return;
      if(operacion==='publicar'){
        st.guardando=false;st.editando=null;st.vista='anual';st.filtro='';
        st.aviso='Consulta el estado antes de volver a publicar. '+error.message;await sincronizar();
      }else{
        if(operacion==='canto')porId('plListaCantos').innerHTML=listaCantos();
        aviso(error.name==='AbortError'?'El servidor tardó en responder. Sincroniza para comprobar el guardado.':error.message,true);
      }
    }finally{st.guardando=false;if(actual(st))porId('planCoro')?.querySelectorAll('fieldset').forEach(f=>f.disabled=false);}
  }
  function enviar(form){
    if(!gestor()||s.guardando)return;
    if(form.id==='plPreferencias'){
      const valor=Object.fromEntries(Object.keys(opciones).map(k=>[k,form.elements[k].checked]));
      return guardar('config',{valor,version:s.config.version});
    }
    if(form.id==='plDisposicion'&&esSuper()){
      const fecha=porId('plAjuste').value,ambito=porId('plAlcance').value;
      const ajuste=s.ajustes.find(a=>a.fecha===fecha&&a.ambito===ambito);
      const valor={...Object.fromEntries(new FormData(form)),fecha,ambito,retirada:!!form.elements.retirada?.checked};
      if(confirm('¿Guardar esta disposición para '+(ambito==='MX'?'todos los coros de México':nombre())+'?'))return guardar('fecha',{valor,version:ajuste?.version||0});
    }
    if(form.id==='plEditor'){
      tomar();
      const p=s.editando,d=dia(p.fecha);
      if(p.idEvento&&p.ensayos.length)return aviso('Quita los ensayos antes de asociar una actividad existente.',true);
      if(cambio(p)&&!form.elements.revisado?.checked)return aviso('Revisa la nueva disposición.',true);
      if(p.estado==='aprobado'&&d.estado==='Por confirmar'&&!confirm('La disposición está por confirmar. ¿Ya revisaste el esquema con tu parroquia?'))return;
      return guardar('guardar',{clave:p.clave,version:p.version,valor:{...p,revision:d.revision,celebracion:d.nombre}});
    }
  }
  function accion(b){
    const a=b.dataset.plan,fecha=b.dataset.fecha,p=s.editando,i=Number(b.dataset.i);
    if(a==='refrescarFechas'&&actual(s)&&!s.guardando){
      if(s.editando||!['cerrado','anual'].includes(s.vista)){
        b.textContent='Cierra el editor de Esquemas para sincronizar';return;
      }
      b.textContent='Sincronizando…';return sincronizar();
    }
    if(!permitido()||s.guardando)return;
    if(a==='cerrar')return ir('cerrado');
    if(a==='volver')return ir(s.vista==='disposiciones'?'preferencias':s.vista==='anual'||!s.config.anual?'cerrado':'anual');
    if(a==='ajustes')return ir('preferencias');
    if(a==='sync'){
      if(s.editando){if(s.sucio&&!confirm('¿Descartar los cambios antes de sincronizar?'))return;s.editando=null;s.sucio=false;s.vista='anual';}
      s.aviso='';s.mensaje='';return sincronizar();
    }
    if(!gestor())return;
    if(a==='disposiciones'&&esSuper())return ir('disposiciones');
    if(a==='repertorio'&&s.config.seguimiento)return ir('repertorio');
    if(a==='verMas'){s.limite=(s.limite||24)+24;porId('plListaCantos').innerHTML=listaCantos();return;}
    if(!s.config.anual)return;
    switch(a){
      case 'abrir':s.filtro='';return ir('anual');
      case 'revisiones':case 'pendientes':{
        const primero=a==='revisiones'?avisos()[0]:fechasPendientes()[0];
        s.anio=Number((primero?.fecha||hoy()).slice(0,4));
        s.mes='';s.filtro=a==='revisiones'?'cambio':'';ir('anual');
        if(primero)porId('plDias')?.querySelector('[data-fecha="'+primero.fecha+'"]')?.scrollIntoView({block:'center'});
        return;
      }
      case 'mas':case 'menos':s.anio=Math.max(1900,Math.min(2199,s.anio+(a==='mas'?1:-1)));s.mensaje='';return render();
      case 'elegirFecha':porId('plOtra').hidden=!porId('plOtra').hidden;return;
      case 'nuevaFecha':{
        const iso=porId('plFechaLibre').value;
        if(!esFecha(iso))return aviso('Selecciona una fecha válida.',true);
        return editar(iso);
      }
      case 'fecha':{
        if(p&&s.sucio&&!confirm('¿Descartar los cambios sin guardar?'))return;
        const anterior=s.planes.find(item=>item.fecha===fecha&&item.estado!=='publicado');
        return editar(fecha,anterior?.clave);
      }
      case 'editar':return editar(fecha,b.dataset.clave);
      case 'ver':{
        ir('cerrado');
        if((s.datos.esquemas||[]).some(item=>item.idEvento===b.dataset.evento))return appCorusCalendarioAbrirEsquema(b.dataset.evento);
        appCorus3949SeleccionarFecha(fecha);mostrarSeccion('ensayos');renderizarCalendario(s.datos);return;
      }
      case 'revisado':if(p?.estado==='publicado'&&cambio(p))return guardar('revisar',{clave:p.clave,version:p.version,valor:{revision:dia(p.fecha).revision,celebracion:dia(p.fecha).nombre}});return;
      case 'publicar':{
        if(s.sucio||p?.estado!=='aprobado'||cambio(p))return aviso('Guarda y aprueba los cambios antes de publicar.',true);
        const texto=p.idEvento?'Se vinculará a la actividad seleccionada.':'Se creará la actividad con '+p.ensayos.length+' ensayo(s).';
        if(confirm('¿Publicar «'+p.nombre+'» para '+nombre()+' el '+fmt(p.fecha)+'? '+texto))
          return guardar('publicar',{clave:p.clave,version:p.version});
        return;
      }
    }
    if(!porId('plEditor')||!p)return;
    tomar();
    if(a==='canto'||a==='cambiar')return agregarCanto(i);
    if(a==='quitar'){p.detalles.splice(i,1);marcar();porId('plCantos').innerHTML=cancionesHTML(p);}
    if(a==='copiar'||a==='sugerido'){
      const fuentes=propuestas(p);
      if(a==='sugerido'){porId('plOrigen').value=fuentes[0]?.clave||'';return;}
      const fuente=fuentes.find(t=>t.clave===porId('plOrigen').value);
      if(!fuente)return aviso('Selecciona primero un esquema del coro.',true);
      if(p.detalles.length&&!confirm('¿Reemplazar los cantos de este borrador con una copia?'))return;
      p.detalles=fuente.detalles.map(({momento,canto,observaciones,idArchivo})=>({momento,canto,observaciones,idArchivo}));
      marcar();porId('plCantos').innerHTML=cancionesHTML(p);
      aviso('Se copiaron '+p.detalles.length+' cantos. Revisa el salmo, las lecturas y los momentos propios.');
    }
    if(a==='agregarEnsayo'||a==='quitarEnsayo'){
      if(a==='quitarEnsayo')p.ensayos.splice(i,1);
      else if(p.ensayos.length<20)p.ensayos.push({fecha:'',hora:'',lugar:''});
      marcar();porId('plEnsayos').innerHTML=ensayoHTML(p);
    }
  }
  document.addEventListener('click',ev=>{
    const diaBtn=ev.target.closest?.('[data-pl-dia]');
    if(diaBtn){
      appCorus3949SeleccionarFecha(diaBtn.dataset.plDia);renderizarCalendario(s.datos);
      porId('detalleFecha')?.scrollIntoView({block:'nearest'});return;
    }
    const b=ev.target.closest?.('.ac-plan [data-plan]');
    if(b){ev.preventDefault();accion(b);}
  });
  document.addEventListener('input',ev=>{
    if(ev.target.closest('#plEditor')&&ev.target.id!=='plOrigen'&&ev.target.id!=='plMomento')marcar();
    if(ev.target.id==='plBusqueda'){s.busqueda=ev.target.value;s.limite=24;porId('plListaCantos').innerHTML=listaCantos();}
  });
  document.addEventListener('change',ev=>{
    const t=ev.target;
    if(!t.closest('#planCoro')||!gestor())return;
    if(t.closest('#plEditor')&&t.id!=='plOrigen'&&t.id!=='plMomento')marcar();
    if(t.id==='plMes'||t.id==='plFiltro'){s.mes=porId('plMes').value;s.filtro=porId('plFiltro').value;porId('plDias').innerHTML=diasHTML();}
    if(t.id==='plNivel'){s.nivel=t.value;s.limite=24;porId('plListaCantos').innerHTML=listaCantos();}
    if(t.dataset.codigo&&t.closest('#plListaCantos')){
      const codigo=t.dataset.codigo;
      guardar('canto',{version:s.repertorio.find(v=>v.codigo===codigo)?.version||0,valor:{codigo,nivel:t.value}});
    }
    if(t.id==='plAjuste'||t.id==='plAlcance'){
      if(!esFecha(porId('plAjuste').value))return;
      s.fechaAjuste=porId('plAjuste').value;s.alcance=porId('plAlcance').value;s.mensaje='';render();
    }
    if(t.closest('#plEditor')&&t.name==='tiempo'){tomar();porId('plCantos').innerHTML=cancionesHTML(s.editando);}
    if(t.closest('#plEditor')&&t.name==='idEvento'){
      tomar();
      if(t.value&&s.editando.ensayos.length){t.value='';s.editando.idEvento='';aviso('Quita los ensayos del borrador antes de elegir una actividad existente.',true);}
      porId('plEvento').hidden=!!t.value;
    }
  });
  document.addEventListener('submit',ev=>{
    if(ev.target.closest('#planCoro')){ev.preventDefault();enviar(ev.target);}
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden||!s.token)return;
    if(!actual(s)){limpiar();return;}
    if(!s.editando&&['anual','cerrado'].includes(s.vista)&&Date.now()-s.ultima>60000)sincronizar();
  });
  window.addEventListener('storage',ev=>{if(s.token&&!actual(s))limpiar();});
  window.addEventListener('beforeunload',ev=>{if(s.sucio){ev.preventDefault();ev.returnValue='';}});
  window.PlanCoro=Object.freeze({conectar,limpiar,dia,detalle,navegacion,semana,marcaMes,seleccionSemana,
    precargar,sugerencias,ordenar,administracion,cerrarParaVer,cantoVisible,refrescar:sincronizar});
})();
