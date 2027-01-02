'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const MX=require('../js/calendario-mx.js'),entorno=require('./planificacion-fixture.cjs');
const A='COR000001',B='COR000002',fecha='2027-01-17';
const extra={momento:'Canto adicional',canto:'Ejemplo',idArchivo:'cantoral:T1'};
const plan=(otros={})=>({fecha,nombre:'Plan A',celebracion:MX.dia(fecha).nombre,tiempo:MX.dia(fecha).tema,
  revision:'',tipoEsquema:'Misa',estado:'preparacion',tipo:'Misa dominical',hora:'10:00',lugar:'Parroquia',
  detalles:[{momento:'Entrada',canto:'Prueba',idArchivo:'cantoral:T2'},extra,{...extra,canto:'Otra prueba'}],
  ensayos:[{fecha:'2027-01-14',hora:'19:00',lugar:'Salón'}],...otros});
const disp=(otros={})=>({fecha,ambito:'MX',fuente:'https://example.org/prueba',nota:'Simulación de ajuste',
  nombre:'Cambio simulado',color:'Blanco',tiempo:'Tiempo Ordinario',estado:'Confirmada',...otros});
function iniciar(){
  const m=entorno(),c=vm.createContext({...m.funciones});
  vm.runInContext(fs.readFileSync('backend/Planificacion.gs','utf8'),c);
  function llamar(operacion='leer',valor={},version=0,clave='',sessionToken='COORDINADOR-1',idCoro=A){
    return JSON.parse(JSON.stringify(c.ac3980Planificacion_({operacion,sessionToken,idCoro,valor,clave,version})));
  }
  function activar(n=1){
    const id=n===1?A:B,tk='COORDINADOR-'+n,conf=llamar('leer',{},0,'',tk,id).config;
    const r=llamar('config',{...conf,anual:true,ensayos:true,seguimiento:true},conf.version,'',tk,id);
    assert.equal(r.ok,true,r.error);return r.valor;
  }
  return {m,c,llamar,activar};
}
test('Domingos mexicanos de 2027 y fechas de las celebraciones móviles',()=>{
  const agenda=MX.agenda(2027);
  assert.equal(agenda.filter(x=>x.domingo).length,52);
  assert.equal(new Set(agenda.map(x=>x.fecha)).size,agenda.length);
  for(const [s,texto] of Object.entries({'01-03':'Epifanía','01-10':'Bautismo','01-17':'II Domingo',
    '02-10':'Ceniza','03-07':'Laetare','03-21':'Ramos','03-25':'Jueves Santo','03-26':'Viernes Santo',
    '03-27':'Vigilia Pascual','03-28':'Resurrección','04-05':'Anunciación','05-09':'Ascensión',
    '05-16':'Pentecostés','05-27':'Corpus Christi','05-30':'IX Domingo','11-21':'Rey del Universo',
    '11-28':'I Domingo de Adviento','12-12':'Gaudete','12-26':'Sagrada Familia'})){
    assert.ok(MX.dia('2027-'+s).nombre.includes(texto),s);
  }
  assert.equal(MX.dia('2027-12-12').estado,'Por confirmar');
  assert.equal(MX.dia('2027-03-07').color,'Morado o rosa');
  assert.equal(MX.dia('2027-12-24').tiempo,'Adviento');
  assert.equal(MX.dia('2027-12-25').tiempo,'Navidad');
  assert.equal(MX.dia('2027-05-27').estado,'Contrastada');
});
test('Cambio de ciclos, años bisiestos y fechas civiles',()=>{
  for(const [iso,cycle] of [['2026-11-29','B/I'],['2027-11-27','B/I'],['2027-11-28','C/II']]){
    const d=MX.dia(iso);assert.equal(d.ciclo+'/'+d.ferial,cycle);
  }
  assert.match(MX.dia('2023-01-09').nombre,/Bautismo/);
  assert.throws(()=>MX.dia('2027-02-29'));
  assert.equal(MX.sumar('2028-02-28',1),'2028-02-29');
  for(let y=2020;y<=2040;y++) {
    const a=MX.agenda(y),p=a.find(d=>d.nombre==='Domingo de Resurrección');
    assert.ok(p.domingo);assert.ok(a.filter(x=>x.domingo).length>=52);
    assert.match(MX.dia(MX.sumar(p.fecha,-46)).nombre,/Ceniza/);
    assert.match(MX.dia(MX.sumar(p.fecha,49)).nombre,/Pentecostés/);
  }
});
test('Leer el calendario no crea filas, actividades, esquemas ni suscripciones',()=>{
  const {llamar,m}=iniciar();
  assert.equal(llamar().config.anual,false);
  assert.equal(m.rows.length+m.events.length+m.schemes.length,0);
  assert.equal(llamar('guardar',plan()).ok,false);
  assert.equal(llamar('leer',{},0,'','caducada').ok,false);
});
test('Dos coros preparan la misma fecha con repertorios y ensayos independientes',()=>{
  const {llamar,activar,m}=iniciar();const conf=activar();
  const b=(op,valor,version=0,clave='')=>llamar(op,valor,version,clave,'COORDINADOR-2',B);
  assert.equal(b('leer').config.anual,false);activar(2);
  const pa=llamar('guardar',plan({plantilla:'Enero',estado:'aprobado'}),0,'mismo-id-01').valor;
  const pb=b('guardar',plan({nombre:'Coro B',detalles:[extra],estado:'aprobado',ensayos:[{fecha:'2027-01-13',hora:'17:00',lugar:'Salón'}]}),0,pa.clave).valor;
  assert.equal(llamar().planes[0].nombre,'Plan A');assert.equal(b('leer').planes[0].nombre,'Coro B');
  assert.equal(llamar('canto',{codigo:'T1',nivel:'dominado'}).ok,true);
  assert.equal(b('leer').repertorio.length,0);assert.equal(m.events.length,0);
  assert.equal(llamar('publicar',{},pa.version,pa.clave).valor.estado,'publicado');
  assert.equal(b('publicar',{},pb.version,pb.clave).valor.estado,'publicado');
  assert.equal(m.events.length,4);
  assert.deepEqual(m.schemes.map(x=>[x.idCoro,x.detalles.length]),[[A,3],[B,1]]);
  assert.equal(m.appData(A).eventos[1].fechaISO,'2027-01-14');
  assert.equal(m.appData(B).eventos[1].fechaISO,'2027-01-13');
  assert.equal(llamar('config',{...conf,anual:false},conf.version).ok,true);
  assert.equal(llamar().planes.length,1);assert.equal(b('leer').config.anual,true);
  activar();assert.equal(llamar().planes[0].plantilla,'Enero');
});
test('La sesión limita el alcance y los perfiles de consulta no pueden leer los borradores',()=>{
  const {llamar,activar}=iniciar();activar();llamar('guardar',plan());
  for(const rol of ['COORDINADOR_GENERAL','MIEMBRO','INTEGRANTE','TESORERO','INVITADO']){
    const ses=rol+'-1',r=llamar('leer',{},0,'',ses);
    assert.equal(r.ok,true);assert.equal(r.gestor,false);assert.equal(r.planes,undefined);
    assert.equal(r.repertorio,undefined);assert.equal(r.config,undefined);
    assert.equal(llamar('guardar',plan(),0,'',ses).ok,false);
    assert.equal(llamar('config',{},0,'',ses).ok,false);
  }
  assert.equal(llamar('leer',{},0,'','COORDINADOR-1',B).ok,false);
  assert.equal(llamar('fecha',disp()).ok,false);
  assert.equal(llamar('leer',{},0,'','SUPERADMIN-1',B).gestor,true);
});
test('Una disposición nacional avisa a ambos coros, una local afecta solo al elegido y se conserva el historial',()=>{
  const {llamar,activar,m}=iniciar();activar();activar(2);
  const modificar=(v,version=0)=>llamar('fecha',v,version,'','SUPERADMIN-1');
  const otro=()=>llamar('leer',{},0,'','MIEMBRO-2',B);
  const p=llamar('guardar',plan({estado:'aprobado'})).valor;
  assert.equal(modificar(disp({fuente:''})).ok,false);
  assert.equal(modificar(disp({fecha:'2027-02-30'})).ok,false);
  assert.equal(modificar(disp()).ok,true);
  assert.equal(MX.dia(fecha,otro().ajustes).nombre,'Cambio simulado');
  assert.equal(llamar().planes[0].nombre,p.nombre);
  assert.equal(llamar('publicar',{},p.version,p.clave).ok,false);
  assert.equal(m.events.length,0);assert.equal(llamar('guardar',p,p.version,p.clave).ok,false);
  assert.equal(modificar(disp({ambito:A,nombre:'Local'})).ok,true);
  assert.equal(MX.dia(fecha,llamar().ajustes).nombre,'Local');
  assert.equal(MX.dia(fecha,otro().ajustes).nombre,'Cambio simulado');
  assert.equal(modificar(disp({ambito:A,retirada:true}),1).ok,true);
  const vigente=MX.dia(fecha,llamar().ajustes);assert.equal(vigente.nombre,'Cambio simulado');
  const p2=llamar('guardar',{...p,celebracion:vigente.nombre,revision:vigente.revision},p.version,p.clave).valor;
  const pub=llamar('publicar',{},p2.version,p2.clave).valor;
  assert.equal(pub.estado,'publicado');assert.equal(modificar(disp({retirada:true}),1).ok,true);
  assert.equal(llamar('leer',{},0,'','SUPERADMIN-1').historial.length,4);
  assert.equal(otro().historial.length,0);
  const fin=MX.dia(fecha,llamar().ajustes);
  assert.equal(fin.nombre,MX.dia(fecha).nombre);
  assert.equal(llamar('revisar',{revision:fin.revision,celebracion:fin.nombre},pub.version,p.clave).ok,true);
  assert.equal(m.schemes.length,1);assert.equal(m.schemes[0].descripcion,'Plan A');
});
test('Las ediciones simultáneas, los borradores y el doble clic no duplican publicaciones',()=>{
  const {llamar,activar,m}=iniciar();activar();
  const p=llamar('guardar',plan()).valor;
  assert.equal(llamar('publicar',{},p.version,p.clave).ok,false);
  const r=llamar('guardar',{...p,estado:'aprobado'},p.version,p.clave).valor;
  assert.equal(llamar('guardar',p,p.version,p.clave).ok,false);
  assert.equal(llamar('publicar',{},p.version,p.clave).ok,false);
  assert.equal(m.events.length,0);
  assert.equal(llamar('publicar',{},r.version,p.clave).valor.estado,'publicado');
  assert.equal(llamar('publicar',{},r.version,p.clave).ok,false);
  assert.match(llamar('guardar',plan({estado:'aprobado'})).error,/Ya existe/);
  assert.equal(m.events.length,2);assert.equal(m.schemes.length,1);
});
test('La publicación puede reanudarse si ya se creó la actividad y falló la validación del esquema',()=>{
  const {llamar,activar,m,c}=iniciar();activar();
  const p=llamar('guardar',plan({estado:'aprobado'})).valor;
  c.apiV2CrearEsquemaAdminConAlcance=()=>({ok:false,error:'Falta un dato'});
  const caso=llamar('publicar',{},p.version,p.clave).valor;
  assert.equal(caso.estado,'preparacion');assert.ok(caso.idEvento);assert.equal(caso.ensayos.length,0);
  c.apiV2CrearEsquemaAdminConAlcance=m.funciones.apiV2CrearEsquemaAdminConAlcance;
  const r=llamar('guardar',{...caso,estado:'aprobado'},caso.version,p.clave).valor;
  assert.equal(llamar('publicar',{},r.version,p.clave).valor.estado,'publicado');
  assert.equal(m.events.length,2);assert.equal(m.schemes[0].idsEventosEnsayo[0],'E2');
});
test('Un fallo sin confirmación queda pendiente de revisión y no se repite a ciegas',()=>{
  const {llamar,activar,c,m}=iniciar();activar();
  const p=llamar('guardar',plan({estado:'aprobado'})).valor;
  c.apiV2CrearEsquemaAdminConAlcance=()=>{throw Error('Sin respuesta')};
  const res=llamar('publicar',{},p.version,p.clave).valor;
  assert.equal(res.estado,'revisar');assert.equal(llamar('publicar',{},res.version,p.clave).ok,false);
  assert.equal(m.events.length,2);
});
test('Validación al guardar y al vincular una actividad existente',()=>{
  const {llamar,activar,m}=iniciar();activar();
  for(const otros of [{hora:'25:59'},{nombre:'=1'},{estado:'publicado'},{fecha:'2027-02-29'},
    {estado:'aprobado',detalles:[]},{ensayos:[{fecha,hora:'10:15',lugar:'Salón'}]}]){
    assert.equal(llamar('guardar',plan(otros)).ok,false);
  }
  m.events.push({alcance:'CORO',id_coro:B,id_evento:'E1',fecha,activo:true,estado:'Programado',rol_evento:'CELEBRACION'});
  const p=plan({idEvento:'E1',estado:'aprobado',ensayos:[]});
  assert.equal(llamar('guardar',p).ok,false);
  m.events[0].id_coro=A;const r=llamar('guardar',p).valor;
  assert.equal(llamar('publicar',{},r.version,r.clave).valor.estado,'publicado');
  assert.equal(m.events.length,1);assert.equal(llamar('guardar',p).ok,false);
});
test('Versión, orden de carga y caché de la PWA',()=>{
  const html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('firebase-messaging-sw.js','utf8');
  assert.equal(require('../version.json').revision,'3.9.8.0');
  for(const ruta of ['js/calendario-mx.js','js/planificacion.js','css/planificacion.css']){
    assert.ok(html.includes(ruta+'?v=3.9.8.0'));assert.ok(sw.includes(ruta));
    assert.ok(html.indexOf(ruta)<html.indexOf('js/boot.js'));
  }
});
if(process.env.APPCORUS_GS) test('El doPost privado atiende la nueva acción y conserva los permisos de la base',()=>{
  const m=entorno(),c=vm.createContext({});
  vm.runInContext(fs.readFileSync(process.env.APPCORUS_GS,'utf8'),c);
  for(const k of ['obtenerBaseDatos','apiV38ValidarToken_','apiV38NombreCoro_','SpreadsheetApp','LockService','Utilities'])c[k]=m.funciones[k];
  c.ContentService={MimeType:{JSON:'json'},createTextOutput:text=>({setMimeType:()=>JSON.parse(text)})};
  const post=payload=>c.doPost({postData:{contents:JSON.stringify({accion:'planificacion3980',operacion:'leer',sessionToken:'COORDINADOR-1',idCoro:A,...payload})}});
  c.apiV2ListarCorosPublicos=()=>({coros:[{idCoro:A},{idCoro:B}]});
  c.apiV2ConstruirRespuesta=idCoro=>({meta:{ok:true,idCoro},eventos:[]});
  const datos=post({accion:'obtenerDatosCoro'});
  assert.equal(datos.meta.planificacion,3980);assert.equal(datos.meta.idCoro,A);assert.equal(datos.planes,undefined);
  const r=post({});assert.equal(r.api,3980);assert.ok(r.gestor);
  assert.equal(post({operacion:'config',version:0,valor:{...r.config,anual:true}}).ok,true);
  assert.equal(post({}).config.anual,true);assert.equal(post({idCoro:B}).ok,false);
  assert.equal(post({sessionToken:'TESORERO-1'}).gestor,false);
  assert.equal(post({idCoro:B,sessionToken:'SUPERADMIN-1'}).gestor,true);
});
