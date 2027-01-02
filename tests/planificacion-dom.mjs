// Prueba de integración en memoria. Requiere linkedom 0.18.15.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {randomUUID} from 'node:crypto';
import vista from './planificacion-vista.cjs';
const {parseHTML}=await import(process.env.LINKEDOM_WORKER||'linkedom/worker');
const {window:w,document}=parseHTML(fs.readFileSync('index.html','utf8'));
const $=q=>document.querySelector(q),todos=q=>document.querySelectorAll(q);
const eventos=(el,k)=>el.dispatchEvent(new w.Event(k,{bubbles:true,cancelable:true}));
const turno=async()=>new Promise(r=>setImmediate(r));
const elegir=(q,v)=>{const el=$(q);assert.ok(el,q);el.value=v;assert.equal(el.value,v,q);eventos(el,'input');eventos(el,'change');};
function clic(q){const el=$(q);assert.ok(el,'Falta '+q+' · '+($('#plAviso')?.textContent||''));el.click();}
function accion(a){clic('[data-plan="'+a+'"]');}
async function guardar(form){
  assert.ok($(form),form);
  eventos($(form),'submit');await turno();
  assert.ok(!$('#plAviso.pl-warn')?.textContent,$('#plAviso')?.textContent);
}
// Completa las interfaces del formulario que no implementa el DOM de prueba.
w.HTMLElement.prototype.scrollIntoView=()=>{};
Object.defineProperties(w.HTMLElement.prototype,{
  form:{get(){return this.closest('form')}},
  elements:{get(){const lista=Object.fromEntries([...this.querySelectorAll('[name]')].map(el=>[el.getAttribute('name'),el]));return {...lista,namedItem:k=>lista[k]}}},
  checked:{get(){return this.hasAttribute('checked')},set(v){this.toggleAttribute('checked',!!v)}}
});
Object.defineProperty(w.HTMLSelectElement.prototype,'value',{
  get(){const opt=this.querySelector('option[selected]')||this.querySelector('option');return opt?.getAttribute('value')??opt?.textContent??''},
  set(v){for(const el of this.querySelectorAll('option'))el.toggleAttribute('selected',el.getAttribute('value')===v)}
});
class DatosFormulario{constructor(f){return Object.entries(f.elements).filter(([k])=>k!=='namedItem').map(([k,e])=>[k,e.value]);}}
class Fecha extends Date{constructor(...a){if(!a.length)super('2027-01-02T18:00:00Z');else super(...a)}}
const context=vm.createContext({document,Date:Fecha,Event:w.Event,FormData:DatosFormulario,crypto:{randomUUID},console,
  addEventListener(){},confirm:()=>true,alert:t=>assert.fail(t)});
context.window=context;
const catalogo=[{titulo:'Prueba de entrada',codigo:'P1',momentos:['Entrada'],tiempos:['Tiempo Ordinario']},
  {titulo:'Prueba de comunión',codigo:'P2',momentos:['Comunión'],tiempos:['Tiempo Ordinario']},
  {titulo:'Privado',codigo:'P3',momentos:['Entrada'],tiempos:['Tiempo Ordinario'],idCoro:'COR000002',alcance:'CORO'}];
vm.runInContext(vista.script(catalogo),context);
const ingresar=async(rol,n)=>{await context.iniciarCoro(rol,n);await turno()};
const mock=vm.runInContext('mock',context);
await ingresar('COORDINADOR',1);context.mostrarSeccion('ensayos');
assert.equal(todos('[data-cal-day]').length,7);
assert.match($('[data-pl-dia="2027-01-03"]').textContent,/Epifanía/);
clic('[aria-label="Semana siguiente"]');assert.match($('[data-pl-dia="2027-01-10"]').textContent,/Bautismo/);
const anual=$('.pl-comun');anual.open=true;eventos(anual,'toggle');
assert.equal(todos('[data-pl-ir]').length,84);clic('[data-pl-ir="2027-05-27"]');
assert.match($('#detalleFecha').textContent,/Corpus Christi/);
context.appCorus3949SeleccionarFecha('2027-01-10');context.renderizarCalendario(context.appDataCache);
clic('[data-cal-view="month"]');assert.ok($('[data-day="10"] .pl-dot'));
context.mostrarEventosDia(10);assert.match($('#detalleFecha').textContent,/Bautismo/);
console.log('PASS · Semana, navegación, mes y detalle');
const form=document.createElement('form');
form.innerHTML='<div class="admin-form-fila"><input type="date" id="actividadFecha" value="2027-01-10"></div><input id="actividadDescripcion"><select id="actividadTiempoLiturgico"><option value=""></option><option value="Navidad"></option><option value="Tiempo Ordinario"></option></select>';
document.body.append(form);context.appCorusActividadActualizarUX=()=>{};context.PlanCoro.precargar($('#actividadFecha'));
assert.equal($('#actividadTiempoLiturgico').value,'Navidad');
elegir('#actividadFecha','2027-01-17');assert.equal($('#actividadTiempoLiturgico').value,'Tiempo Ordinario');
elegir('#actividadDescripcion','Mi misa');elegir('#actividadFecha','2027-01-24');
assert.equal($('#actividadDescripcion').value,'Mi misa');form.remove();
const btn=document.createElement('button');document.body.append(btn);context.PlanCoro.administracion(btn);
clic('#plConfigCoro');
for(const k of ['anual','sugerirEsquemas','seguimiento','ensayos','recordatorios'])$('#plPreferencias [name="'+k+'"]').checked=true;
await guardar('#plPreferencias');
assert.ok($('#plAvisos'));elegir('#plMes','');assert.equal(todos('.pl-dia').length,84);
elegir('#plMes','01');
const abrir=iso=>clic('.pl-dia[data-fecha="'+iso+'"]');
abrir('2027-01-17');
elegir('#plEditor [name=hora]','10:00');elegir('#plEditor [name=lugar]','Parroquia');
accion('agregarEnsayo');elegir('[data-ens=fecha]','2027-01-14');elegir('[data-ens=hora]','18:00');elegir('[data-ens=lugar]','Salón');
for(const momento of ['Entrada','Canto adicional','Canto adicional']){
  elegir('#plMomento',momento);accion('canto');
  assert.equal($('[data-code="P3"]'),null);
  if(momento==='Entrada')assert.equal($('[data-code="P2"]'),null);
  clic('.v3829-song-row');
}
elegir('#plEditor [name=plantilla]','Base de enero');await guardar('#plEditor');
assert.equal(mock.events.length,0);accion('volver');abrir('2027-01-24');
accion('sugerido');accion('copiar');assert.equal(todos('.pl-song').length,3);
assert.equal($('#plEditor [name=hora]').value,'');assert.equal(todos('[data-ensayo]').length,0);
assert.match($('#plEditor [name=nombre]').value,/III Domingo/);
accion('quitar');await guardar('#plEditor');accion('volver');abrir('2027-01-17');
assert.equal(todos('.pl-song').length,3);assert.equal(todos('[data-ensayo]').length,1);
console.log('PASS · Precarga, edición manual, filtros del selector, esquema base y copia independiente');
elegir('#plEditor [name=estado]','aprobado');await guardar('#plEditor');assert.equal(mock.events.length,0);
accion('publicar');await turno();assert.ok($('.pl-publicado'),$('#plAviso')?.textContent);
assert.equal(mock.events.length,2);assert.equal(mock.schemes.length,1);assert.equal(mock.schemes[0].detalles.length,3);
accion('volver');accion('repertorio');assert.match($('#plListaCantos').textContent,/1 uso/);
elegir('[data-codigo="P1"]','dominado');await turno();assert.equal(mock.rows.filter(v=>v[1]==='canto').length,1);
console.log('PASS · Aprobación, publicación deliberada, ensayo, frecuencia y seguimiento');
await ingresar('COORDINADOR',2);accion('ajustes');
assert.equal($('[name=anual]').checked,false);assert.equal($('[data-plan=disposiciones]'),null);
await ingresar('MIEMBRO',1);assert.ok($('#planCoro').hidden);assert.equal($('#appCorusCalendarioCrearSeleccion'),null);
await ingresar('SUPERADMIN',1);accion('abrir');accion('ajustes');accion('disposiciones');
elegir('#plAjuste','2027-01-24');elegir('#plDisposicion [name=nombre]','Ajuste simulado');
elegir('#plDisposicion [name=fuente]','https://example.org/prueba');elegir('#plDisposicion [name=nota]','Caso simulado');
await guardar('#plDisposicion');accion('volver');accion('volver');
assert.ok($('.pl-alert'));abrir('2027-01-24');
assert.notEqual($('#plEditor [name=nombre]').value,'Ajuste simulado');assert.ok($('[name=revisado]'));
await ingresar('MIEMBRO',2);assert.equal(context.PlanCoro.dia('2027-01-24').nombre,'Ajuste simulado');
assert.equal($('#plEditor'),null);assert.equal($('#plAvisos'),null);
console.log('PASS · Dos coros, cambio de sesión, permisos, corrección compartida y revisión sin sobrescritura');

await ingresar('COORDINADOR',1);context.PlanCoro.limpiar();
const anterior=mock.appData('COR000001');delete anterior.meta.planificacion;
let envios=0;context.appCorusFetchConTimeout=async()=>{envios++;throw Error('Sin soporte')};
context.PlanCoro.conectar(anterior);context.renderizarCalendario(anterior);await turno();
assert.equal(envios,0);assert.ok($('#planCoro').hidden);assert.ok($('#plConfigCoro').hidden);
assert.ok($('.pl-comun'));assert.equal($('#listaEsquemas').hidden,false);
console.log('PASS · Calendario sin peticiones nuevas ni controles inactivos en servidores anteriores');
