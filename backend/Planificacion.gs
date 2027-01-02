// AppCorus 3.9.8.0. Añadir a doPost, después de leer datos y accion:
// if (accion === 'planificacion3980') return responderJSON(ac3980Planificacion_(datos));
// En apiV38ObtenerDatosSesion_ añadir antes de respuesta.sesion la línea
// if (respuesta.meta) respuesta.meta.planificacion = 3980;
// Las funciones terminadas en _ son privadas en Apps Script.
const AC3980_HOJA = 'Planificacion_AppCorus';
const AC3980_COLUMNAS = ['ambito','tipo','clave','revision','contenido_json','modificado_utc','autor'];
const AC3980_OPCIONES = {
  anual:false, reutilizar:true, sugerirEsquemas:false, sugerirCantos:true,
  seguimiento:false, recordatorios:false, ensayos:false
};
function ac3980Exigir_(ok,mensaje) {
  if(!ok) throw new Error(mensaje);
}
function ac3980Texto_(v,max,obligatorio) {
  const s=String(v==null?'':v).trim();
  ac3980Exigir_((!obligatorio||s)&&s.length<=max&&!/^[=]/.test(s),'Revisa los datos obligatorios, el tamaño y los caracteres iniciales.');
  return s;
}
function ac3980Fecha_(s) {
  ac3980Exigir_(typeof s==='string'&&/^(19|20|21)\d\d-\d\d-\d\d$/.test(s)&&
    !isNaN(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s,'Fecha no válida.');
  return s;
}
function ac3980Hora_(s) {
  ac3980Exigir_(/^([01]\d|2[0-3]):[0-5]\d$/.test(s),'La hora debe tener el formato de 24 horas.');
  return s;
}
function ac3980Contexto_(d) {
  const sesion=apiV38ValidarToken_(d.sessionToken||'');
  ac3980Exigir_(sesion&&sesion.ok,'La sesión ya no está disponible. Vuelve a entrar.');
  const u=sesion.usuario, coro=String(d.idCoro||'').toUpperCase();
  const perfil=String(u.perfil||'').toUpperCase();
  const admin=apiV38EsAdmin_(u)&&!['TESORERO','MIEMBRO','INTEGRANTE','CONSULTA','INVITADO'].includes(perfil);
  const superusuario=admin&&apiV38EsSuper_(u);
  const general=admin&&apiV38EsGeneral_(u);
  ac3980Exigir_(/^COR\d{6}$/.test(coro)&&(general||coro===String(u.idCoro||'').toUpperCase())&&apiV38NombreCoro_(coro),'El coro no está disponible para esta sesión.');
  return {usuario:u,coro,superusuario,gestor:admin&&(!general||superusuario),autor:String(u.idUsuario||'').replace(/[^\w-]/g,'')};
}
function ac3980Bloque_(trabajo) {
  const lock=LockService.getScriptLock();
  lock.waitLock(12000);
  try {const result=trabajo();SpreadsheetApp.flush();return result;} finally {lock.releaseLock();}
}
function ac3980Tabla_(crear) {
  const db=obtenerBaseDatos();
  let hoja=db.getSheetByName(AC3980_HOJA);
  if(!hoja&&crear){
    hoja=db.insertSheet(AC3980_HOJA);
    hoja.getRange(1,1,1,7).setValues([AC3980_COLUMNAS]);
    hoja.setFrozenRows(1);
  }
  if(!hoja)return {filas:[]};
  const n=hoja.getLastRow();
  ac3980Exigir_(n>0&&hoja.getRange(1,1,1,7).getValues()[0].join('|')===AC3980_COLUMNAS.join('|'),'Revisa los encabezados de la hoja de planificación.');
  const filas=n===1?[]:hoja.getRange(2,1,n-1,7).getValues().map((r,i)=>({
    fila:i+2,ambito:String(r[0]),tipo:String(r[1]),clave:String(r[2]),version:Number(r[3]),json:String(r[4]),fechaCambio:String(r[5])
  }));
  return {hoja,filas};
}
function ac3980Actual_(tabla,ambito,tipo,clave){
  return tabla.filas.filter(r=>r.ambito===ambito&&r.tipo===tipo&&r.clave===clave)
    .reduce((m,r)=>!m||m.version<r.version?r:m,null);
}
function ac3980Valor_(r){
  return Object.assign({},JSON.parse(r.json),{clave:r.clave,ambito:r.ambito,version:r.version,fechaCambio:r.fechaCambio});
}
function ac3980Guardar_(tabla,ctx,ambito,tipo,clave,version,obj){
  const previo=ac3980Actual_(tabla,ambito,tipo,clave);
  ac3980Exigir_((previo?previo.version:0)===version,'Otra persona actualizó este registro. Sincroniza antes de volver a guardar.');
  const json=JSON.stringify(obj);
  ac3980Exigir_(json.length<47000,'El registro supera el espacio disponible. Reduce las notas o los cantos.');
  // En correcciones se conserva cada revisión. Los demás registros se reemplazan por clave.
  const fila=previo&&tipo!=='fecha'?previo.fila:tabla.hoja.getLastRow()+1;
  if (fila>tabla.hoja.getMaxRows())tabla.hoja.insertRowsAfter(tabla.hoja.getMaxRows(),100);
  const stamp=new Date().toISOString();
  // Conserva claves YYYY-MM-DD y marcas UTC como texto aunque Sheets reconozca fechas.
  tabla.hoja.getRange(fila,3).setNumberFormat('@');
  tabla.hoja.getRange(fila,6).setNumberFormat('@');
  tabla.hoja.getRange(fila,1,1,7).setValues([[ambito,tipo,clave,version+1,json,stamp,ctx.autor]]);
  return ac3980Valor_({clave,ambito,json,version:version+1,fechaCambio:stamp});
}
function ac3980Ajustes_(tabla,ctx) {
  const todas=tabla.filas.filter(r=>r.tipo==='fecha'&&(r.ambito==='MX'||r.ambito===ctx.coro));
  const recientes=new Map();
  todas.forEach(r=>{
    const k=r.ambito+r.clave;
    if(!recientes.has(k)||recientes.get(k).version<r.version) recientes.set(k,r);
  });
  return {ajustes:Array.from(recientes.values(),ac3980Valor_),historial:ctx.superusuario?todas.map(ac3980Valor_):[]};
}
function ac3980Config_(tabla,ctx) {
  const r=ac3980Actual_(tabla,ctx.coro,'config','preferencias');
  return Object.assign({version:0},AC3980_OPCIONES,r?ac3980Valor_(r):{});
}
function ac3980Leer_(tabla,ctx) {
  const respuesta=Object.assign({ok:true,api:3980,idCoro:ctx.coro,gestor:ctx.gestor},ac3980Ajustes_(tabla,ctx));
  if(ctx.gestor){
    respuesta.config=ac3980Config_(tabla,ctx);
    const propias=tabla.filas.filter(r=>r.ambito===ctx.coro);
    respuesta.planes=propias.filter(r=>r.tipo==='plan').map(ac3980Valor_);
    respuesta.repertorio=propias.filter(r=>r.tipo==='canto').map(ac3980Valor_);
  }
  return respuesta;
}
function ac3980Calendario_(d,t,ctx) {
  ac3980Exigir_(ctx.superusuario,'Solo el superadministrador puede registrar disposiciones.');
  const o=d.valor, fecha=ac3980Fecha_(o.fecha), ambito=o.ambito;
  ac3980Exigir_(ambito==='MX'||ambito===ctx.coro,'Alcance de la disposición no válido.');
  const fuente=ac3980Texto_(o.fuente,700,true);
  ac3980Exigir_(/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?:[/?#][^\s]*)?$/i.test(fuente),'Indica el enlace HTTPS del documento oficial.');
  const valor={fecha,fuente,nota:ac3980Texto_(o.nota,400,true),retirada:o.retirada===true};
  if(!valor.retirada){
    valor.nombre=ac3980Texto_(o.nombre,140,true);
    ac3980Exigir_(['Verde','Blanco','Rojo','Morado','Morado o rosa','Rosa'].includes(o.color),'Selecciona el color.');
    ac3980Exigir_(['Adviento','Navidad','Cuaresma','Triduo Pascual','Pascua','Tiempo Ordinario'].includes(o.tiempo),'Selecciona el tiempo.');
    valor.color=o.color; valor.tiempo=o.tiempo;
    valor.estado=o.estado==='Confirmada'?'Confirmada':'Por confirmar';
  }
  return ac3980Guardar_(t,ctx,ambito,'fecha',fecha,d.version,valor);
}
function ac3980Revision_(tabla,ctx,fecha){
  return ac3980Ajustes_(tabla,ctx).ajustes.filter(a=>a.fecha===fecha).map(a=>a.ambito+'-'+a.version).sort().join('|');
}
function ac3980Plan_(o,config) {
  const fecha=ac3980Fecha_(o.fecha);
  ac3980Exigir_(['preparacion','ensayo','aprobado'].includes(o.estado),'Estado no válido.');
  const plan={fecha,estado:o.estado,nombre:ac3980Texto_(o.nombre,140,true),tiempo:ac3980Texto_(o.tiempo,60,true),
    revision:ac3980Texto_(o.revision,60),celebracion:ac3980Texto_(o.celebracion,140,true),
    plantilla:ac3980Texto_(o.plantilla,80),tipoEsquema:ac3980Texto_(o.tipoEsquema,100),
    idEvento:ac3980Texto_(o.idEvento,80),tipo:ac3980Texto_(o.tipo,100),hora:o.hora?ac3980Hora_(o.hora):'',
    lugar:ac3980Texto_(o.lugar,200),observaciones:ac3980Texto_(o.observaciones,500)};
  ac3980Exigir_(Array.isArray(o.detalles)&&o.detalles.length<=100,'Revisa el número de cantos.');
  plan.detalles=o.detalles.map((d,i)=>({orden:i+1,momento:ac3980Texto_(d.momento,100,true),
    canto:ac3980Texto_(d.canto,500,true),idArchivo:ac3980Texto_(d.idArchivo,250),observaciones:ac3980Texto_(d.observaciones,200)}));
  ac3980Exigir_(Array.isArray(o.ensayos)&&o.ensayos.length<=20,'Revisa el número de ensayos.');
  plan.ensayos=o.ensayos.map(e=>({fecha:ac3980Fecha_(e.fecha),hora:ac3980Hora_(e.hora),lugar:ac3980Texto_(e.lugar,200,true)}));
  ac3980Exigir_(plan.ensayos.every(e=>e.fecha<fecha||(e.fecha===fecha&&(!plan.hora||e.hora<plan.hora))),'El ensayo no puede ser posterior a la celebración.');
  ac3980Exigir_(!plan.idEvento||!plan.ensayos.length,'Una actividad existente usa sus propios ensayos.');
  if(o.estado==='aprobado') {
    ac3980Exigir_(plan.detalles.length&&plan.tipoEsquema,'Selecciona el tipo de esquema y al menos un canto para aprobar.');
    ac3980Exigir_(plan.idEvento||(plan.hora&&plan.lugar&&plan.tipo),'Elige una actividad del coro o completa la hora, el lugar y el tipo.');
  }
  return plan;
}
function ac3980Evento_(ctx,plan) {
  const db=obtenerBaseDatos(),h=APPCORUS_CONFIG.HOJAS;
  const eventos=apiV2LeerTabla(db,h.EVENTOS).filter(e=>String(e.alcance).toUpperCase()==='CORO'&&
      String(e.id_coro)===ctx.coro&&apiV2EsActivo(e.activo)&&apiV2NormalizarEstadoEvento(e.estado)==='Programado');
  const mismoDia=eventos.filter(e=>apiV2FechaISO(e.fecha)===plan.fecha&&String(e.rol_evento)!=='ENSAYO'&&apiV2Normalizar(e.tipo)!=='ensayo');
  if(!plan.idEvento){
    ac3980Exigir_(!mismoDia.some(e=>apiV2HoraVisible(e.hora).slice(0,5)===plan.hora&&String(e.lugar)===plan.lugar),'Ya existe una actividad en ese lugar y horario. Selecciónala antes de publicar.');
    return [];
  }
  const ev=mismoDia.find(e=>String(e.id_evento)===plan.idEvento);
  ac3980Exigir_(ev,'Elige una celebración programada de este coro para la fecha del plan.');
  const ocupada=apiV2LeerTabla(db,h.RELACIONES).some(r=>apiV2EsActivo(r.activo)&&String(r.id_evento)===plan.idEvento&&apiV2Normalizar(r.uso)==='celebracion');
  ac3980Exigir_(!ocupada,'La actividad ya tiene esquema. Abre el esquema existente para revisarlo.');
  return ev.id_actividad?eventos.filter(e=>e.id_actividad===ev.id_actividad&&String(e.rol_evento)==='ENSAYO').map(e=>e.id_evento):[];
}
function ac3980Cambiar_(d,t,ctx) {
  if(d.operacion==='fecha')return ac3980Calendario_(d,t,ctx);
  ac3980Exigir_(ctx.gestor,'No tienes permiso para configurar este coro.');
  const v=d.valor||{},config=ac3980Config_(t,ctx);
  if(d.operacion==='config'){
    const opciones={};
    Object.keys(AC3980_OPCIONES).forEach(k=>{
      ac3980Exigir_(typeof v[k]==='boolean','Falta una opción de planificación.');
      opciones[k]=v[k];
    });
    return ac3980Guardar_(t,ctx,ctx.coro,'config','preferencias',d.version,opciones);
  }
  if(d.operacion==='canto'){
    ac3980Exigir_(config.seguimiento&&['nuevo','ensayo','dominado','sin-clasificar'].includes(v.nivel),'Activa el seguimiento y elige el nivel del canto.');
    const codigo=ac3980Texto_(v.codigo,140,true);
    return ac3980Guardar_(t,ctx,ctx.coro,'canto','c-'+codigo,d.version,{codigo,nivel:v.nivel});
  }
  ac3980Exigir_(config.anual&&['guardar','publicar','revisar'].includes(d.operacion),'Activa la planificación anual del coro.');
  const clave=d.clave||Utilities.getUuid();
  ac3980Exigir_(/^[a-z0-9-]{8,64}$/i.test(clave),'Identificador de plan inválido.');
  const fila=ac3980Actual_(t,ctx.coro,'plan',clave);
  const actual=fila?ac3980Valor_(fila):null;
  if(d.operacion==='revisar'){
    ac3980Exigir_(actual&&actual.estado==='publicado'&&v.revision===ac3980Revision_(t,ctx,actual.fecha),'Sincroniza para revisar la última disposición.');
    return ac3980Guardar_(t,ctx,ctx.coro,'plan',clave,d.version,Object.assign({},actual,{revision:v.revision,celebracion:ac3980Texto_(v.celebracion,140,true)}));
  }
  ac3980Exigir_(!actual||!['publicado','publicando','revisar'].includes(actual.estado),'Ya se solicitó publicar este esquema. Sincroniza para consultar el resultado.');
  if(d.operacion==='guardar'){
    const plan=ac3980Plan_(v,config);
    ac3980Exigir_(!actual||actual.fecha===plan.fecha,'La fecha cambió. Crea un plan para la otra celebración.');
    ac3980Exigir_(!plan.plantilla||config.reutilizar||plan.plantilla===actual?.plantilla,'Activa la reutilización de esquemas.');
    if(!config.ensayos)ac3980Exigir_(JSON.stringify(plan.ensayos)===JSON.stringify(actual?.ensayos||[]),'Activa la planificación de ensayos para modificarlos.');
    if(plan.estado==='aprobado'){
      ac3980Exigir_(plan.revision===ac3980Revision_(t,ctx,plan.fecha),'El calendario cambió. Sincroniza y revisa la celebración.');
      ac3980Evento_(ctx,plan);
    }
    return ac3980Guardar_(t,ctx,ctx.coro,'plan',clave,d.version,plan);
  }
  ac3980Exigir_(actual&&actual.estado==='aprobado','Se requiere un esquema aprobado y guardado.');
  ac3980Exigir_(actual.revision===ac3980Revision_(t,ctx,actual.fecha),'Hay una disposición nueva. Revisa y vuelve a aprobar el plan.');
  ac3980Exigir_(config.ensayos||!actual.ensayos.length,'El plan conserva ensayos. Reactiva esa opción para revisarlos.');
  const ids=ac3980Evento_(ctx,actual);
  const enProceso=t.filas.filter(r=>r.ambito===ctx.coro&&r.tipo==='plan'&&r.clave!==clave).map(ac3980Valor_)
    .some(p=>['publicando','revisar'].includes(p.estado)&&p.fecha===actual.fecha&&
      (actual.idEvento?p.idEvento===actual.idEvento:p.lugar===actual.lugar&&p.hora===actual.hora));
  ac3980Exigir_(!enProceso,'Ya se está publicando otro esquema para esta celebración. Revisa su estado.');
  ac3980Exigir_(valorExisteEnCatalogo('TIPO_ESQUEMA',actual.tipoEsquema)&&actual.detalles.every(v=>valorExisteEnCatalogo('MOMENTO_MISA',v.momento)),
    'El tipo de esquema o un momento ya no figura en el catálogo. Revísalo antes de publicar.');
  return ac3980Guardar_(t,ctx,ctx.coro,'plan',clave,d.version,Object.assign({},actual,{estado:'publicando',idsEnsayos:ids}));
}
// Reserva publicada bajo bloqueo antes de invocar el código legado. Este último
// adquiere sus propios bloqueos, de modo que no se mantienen bloqueos anidados.
function ac3980Publicar_(ctx,plan) {
  const actor=Object.assign({},ctx.usuario,{idCoro:ctx.coro,perfil:'COORDINADOR',rol:'Coordinador',alcance:'CORO',esAdminGeneral:false});
  const previo=!!plan.idEvento;
  let incierto=false;
  try {
    if(!previo){
      incierto=true;
      const r=apiV2CrearActividadAdmin({modo:'CELEBRACION',coroAsignado:ctx.coro,
        celebracion:{tipo:plan.tipo,fecha:plan.fecha,hora:plan.hora,lugar:plan.lugar,descripcion:plan.nombre,
          tiempoLiturgico:plan.tiempo,activo:true},ensayos:plan.ensayos},actor);
      if(r&&r.ok===false){incierto=false;throw Error(r.error||'No se pudo crear la actividad.');}
      ac3980Exigir_(r&&r.ok&&r.idEventoCelebracion&&r.idCoro===ctx.coro&&r.alcance==='CORO','Verifica la actividad en Calendario.');
      plan.idEvento=r.idEventoCelebracion;
      plan.idsEnsayos=r.idsEnsayos||[];
    }
    incierto=true;
    const guardado=apiV2CrearEsquemaAdminConAlcance({tipoEsquema:plan.tipoEsquema,descripcion:plan.nombre,
      observaciones:plan.observaciones,idEventoCelebracion:plan.idEvento,idsEventosEnsayo:plan.idsEnsayos,detalles:plan.detalles},actor);
    if(guardado&&guardado.ok===false){incierto=false;throw Error(guardado.error||'Revisa los datos del esquema.');}
    ac3980Exigir_(guardado&&guardado.ok,'Comprueba si se guardó el esquema antes de volver a intentarlo.');
    plan.idEsquema=String(guardado.idEsquema||guardado.id_esquema||'');
    plan.estado='publicado';
    plan.aviso=guardado.confirmacionCantosAdicionales?.confirmado===false?'Revisa los cantos adicionales en el esquema publicado.':'';
  } catch(e) {
    plan.estado=incierto?'revisar':'preparacion';
    plan.aviso=(incierto?'Resultado incierto. Verifica Calendario y Esquemas. ':(!previo&&plan.idEvento?'La actividad ya se creó. ':''))+String(e.message||'No se pudo publicar.').slice(0,260);
    // Si se guardó la actividad, la reanudación se hará sobre ella y sus ensayos.
    if(plan.idEvento&&!previo)plan.ensayos=[];
  }
  return ac3980Bloque_(()=>ac3980Guardar_(ac3980Tabla_(true),ctx,ctx.coro,'plan',plan.clave,plan.version,plan));
}
function ac3980Planificacion_(datos) {
  try {
    const ctx=ac3980Contexto_(datos);
    if(datos.operacion==='leer')return ac3980Leer_(ac3980Tabla_(false),ctx);
    ac3980Exigir_(ctx.gestor&&Number.isSafeInteger(datos.version)&&datos.version>=0,'No tienes permiso o falta la revisión del registro.');
    if(datos.operacion==='fecha')ac3980Exigir_(ctx.superusuario,'Solo el superadministrador puede registrar disposiciones.');
    let valor=ac3980Bloque_(()=>ac3980Cambiar_(datos,ac3980Tabla_(true),ctx));
    if(datos.operacion==='publicar') valor=ac3980Publicar_(ctx,valor);
    return {ok:true,api:3980,idCoro:ctx.coro,valor};
  } catch(error) {
    return {ok:false,api:3980,error:String(error.message||'No fue posible procesar la planificación.').slice(0,380)};
  }
}
