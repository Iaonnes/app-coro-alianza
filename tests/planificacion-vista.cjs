// Ensambla los componentes reales con servicios en memoria. Solo para pruebas locales.
const fs=require('node:fs');
const leer=r=>fs.readFileSync(r,'utf8'),app=leer('js/app.js'),exp=leer('js/experience-3860.js');
function tomar(a,b,txt=app){
  const i=txt.indexOf(a),j=txt.indexOf(b,i+1);
  if(i<0||j<0||j-i>30000)throw Error('No se pudo aislar '+a);
  return txt.slice(i,j);
}
function funcion(nombre){
  const i=app.indexOf('function '+nombre+'(');
  if(i<0)throw Error('No se encuentra '+nombre);
  return app.slice(i,app.indexOf('\n}',i)+2);
}
const controles=[
  tomar('function escaparHtml(','function appCorusOrdenarExtras3946('),
  tomar('const APPCORUS_CANTORAL_MOMENTOS = [','const APPCORUS_CANTORAL_TIEMPOS')+tomar('const APPCORUS_CANTORAL_TIEMPOS = ','\n'),
  tomar('function appCorusMomentosEsquema3945(','function appCorusExtrasMarkup3945('),
  ...['appCorusV38EsAdmin','appCorus3949EsAdmin','appCorus3949Coro','appCorus3949PuedeEditarRegistro','appCorusV3801EsSuper',
    'esAdministradorGeneral','obtenerEventosDia','appCorus3949SeleccionarFecha'].map(funcion),
  tomar('let appCorusCalendarioDiaSeleccionado = null','function appCorusCalendarioIndiceEsquema('),
  tomar('renderizarCalendario = function(data) {','// BIBLIOTECA MUSICAL',app.slice(app.indexOf('async function appCorusCalendarioCrearEsquema(idEvento)'))),
  tomar('  const esc = (v)=>','  function schemes(data)',exp),
  tomar('  let calView="week"','  const baseCal=window.renderizarCalendario;',exp),
  tomar('  const normalizar = texto =>','  function listaMultiple('),
  tomar('  function asegurarModal()','  function leerValoresControl('),
  tomar('  function prepararCantoral()','  function mejorarCamposEsquema()')
].join('\n');
const iniciar=String.raw`
const mock=entorno();
Object.assign(window,mock.funciones);
const URL_API='simulado',appCorusFetchConTimeout=async (_,opts)=>({ok:true,json:async()=>ac3980Planificacion_(JSON.parse(opts.body))});
let usuarioPrueba,appDataCache,mesActual=0,añoActual=2027,eventosCalendario=[];
function appCorusV38LeerSesion(){return usuarioPrueba}
function mostrarSeccion(zona){
  document.querySelectorAll('.seccion').forEach(el=>{el.hidden=el.id!==zona;el.classList.toggle('activa',!el.hidden);});
}
function appCorusClaseLiturgicaEvento(){return ''}
function appCorusNombreCoroAsignadoEvento(){return ''}
function appCorusTiempoLiturgicoEvento(e){return e.tiempoLiturgico}
function appCorusCantoralEnriquecerBase(){}
function appCorusCantoralIntegrarDinamicos(){}
function invalidarDatosAdminEsquemas(){}
function renderizarInicio(){}
function renderizarEsquemas(data){
  const el=document.getElementById('listaEsquemas');
  el.replaceChildren();
  for(const ev of data.eventos){
    const p=document.createElement('section');
    p.className='evento';
    const h=document.createElement('h3');
    h.textContent=ev.titulo+' · '+ev.fechaISO+' · '+ev.hora;p.append(h);
    for(const canto of data.esquemas.filter(v=>v.idEvento===ev.idEvento)){
      const item=document.createElement('p');item.textContent=canto.momento+' · '+canto.canto;p.append(item);
    }
    el.append(p);
  }
}
function appCorusCalendarioAbrirEsquema(){if(PlanCoro.cerrarParaVer())mostrarSeccion('esquemas')}
function appCorusCalendarioNuevaActividad(){document.querySelector('#detalleFecha [data-plan="fecha"]')?.click()}
function appCorusCalendarioEditarEvento(){alert('La edición de actividades se realiza en la app completa.')}
async function obtenerDatosApp(){appDataCache=mock.appData(usuarioPrueba.idCoroActual);PlanCoro.conectar(appDataCache);return appDataCache;}
async function iniciarCoro(rol,n){
  PlanCoro.limpiar();
  const idCoro='COR00000'+n;
  usuarioPrueba={sessionToken:rol+'-'+n,usuario:{idCoro,perfil:rol,rol},idCoroActual:idCoro};
  const datos=await obtenerDatosApp();renderizarCalendario(datos);renderizarEsquemas(datos);
}
`;
function script(cantos){
  return [leer('tests/planificacion-fixture.cjs'),leer('backend/Planificacion.gs'),leer('js/calendario-mx.js'),
    iniciar,'const APPCORUS_CANTORAL='+JSON.stringify(cantos)+';',controles,
    'const calendarioNativo=renderizarCalendario;renderizarCalendario=data=>{calendarioNativo(data);addCalendarControls(data)};',
    leer('js/planificacion.js')].join('\n');
}
module.exports={script};
