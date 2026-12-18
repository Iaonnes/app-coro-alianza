// Isolated business-rule tests. No Google Sheets, Drive, or real money is used.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('backend/Code.gs','utf8');
function extract(a,b){return code.slice(code.indexOf('function '+a+'('),code.indexOf('function '+b+'('));}
let config={activo:true,tesoreroIdUsuario:'T1',suplenteId:'T2',responsablesGestionados:true,generalAutorizado:true};
let user={idUsuario:'T1',email:'t1@example.test',proveedor:'GOOGLE',perfil:'TESORERO',idCoro:'COR000001'};
let reg={id_usuario:'T1',id_coro:'COR000001',rol:'Tesorero',nombre:'Titular'};
const ctx={apiV38ValidarToken_:()=>({ok:true,usuario:user}),apiV38AdminRegistro_:()=>reg,apiV2Normalizar:v=>String(v).toLowerCase().trim(),apiV3801NormalizarRolCoordinador_:v=>v,apiV38NombreCoro_:id=>/^COR\d{6}$/.test(id)?'Coro de prueba':'',apiTesoreriaConfig_:()=>config};vm.createContext(ctx);vm.runInContext(extract('apiTesoreriaContexto_','apiTesoreriaTarifaEn_'),ctx);
const auth=(mode='REGISTRAR',coro='COR000001')=>ctx.apiTesoreriaContexto_('test',coro,mode);
assert.equal(auth().cargo,'Titular');assert.equal(auth('CONFIGURAR').ok,false);assert.equal(auth('REGISTRAR','COR000002').ok,false);
user={...user,idUsuario:'T2',email:'t2@example.test'};reg={...reg,id_usuario:'T2'};assert.equal(auth().cargo,'Suplente');
config={...config,suplenteId:''};assert.equal(auth().ok,false); // no stale permission
config={...config,suplenteId:'T2',activo:false};assert.equal(auth().ok,false);assert.equal(auth('CONSULTAR').ok,true);
reg=null;assert.equal(auth('CONSULTAR').ok,false);reg={id_usuario:'T2',id_coro:'COR000001',rol:'Coordinador de coro'};config={...config,activo:true};assert.equal(auth('CONFIGURAR').ok,true);
reg={...reg,rol:'Coordinador General'};assert.equal(auth('CONSULTAR').ok,true);assert.equal(auth().ok,false);
user={...user,proveedor:'CORO'};assert.equal(auth('CONSULTAR').ok,false);
console.log('PASS: titular, suplente, revocación, desactivación, otro coro, coordinación, consulta general, clave colectiva.');
// Payment retry and duplicate weeks: mocks for the actual payment function.
let pagos=[],aplicaciones=[],movs=[],locks=0;const member={id_miembro:'M1',activo:true,nombre:'Persona de prueba'};
const pctx={apiTesoreriaContexto_:()=>({ok:true,idCoro:'COR000001',usuario:{idUsuario:'T1',nombre:'Titular'}}),LockService:{getScriptLock:()=>({waitLock:()=>locks++,releaseLock:()=>locks--})},apiTesoreriaDatosCoro_:()=>({miembros:[member],pagos}),apiV2EsActivo:v=>v===true,apiTesoreriaEstadoMiembro_:()=>({obligaciones:[{semana:'2026-12-13',saldo:20,estado:'PENDIENTE'}]}),apiTesoreriaFechaClave_:x=>x,apiTesoreriaNumero_:x=>Number(x)||0,apiTesoreriaHoy_:()=> '2026-12-18',apiTesoreriaId_:p=>p+'1',apiTesoreriaAppend_:(k,v)=>({PAGOS:pagos,APLICACIONES:aplicaciones}[k].push(v)),apiTesoreriaGuardarMovimiento_:(c,d)=>(movs.push(d),'MOV1'),apiTesoreriaBitacora_:()=>{}};vm.createContext(pctx);vm.runInContext(extract('apiTesoreriaV3821RegistrarPago_','apiTesoreriaV3821RegistrarMovimiento_'),pctx);
const pay=(key,apps)=>pctx.apiTesoreriaV3821RegistrarPago_('token','COR000001',{idMiembro:'M1',claveIdempotencia:key,aplicaciones:apps});const app={semana:'2026-12-13',importe:10};
assert.equal(pay('dup',[app,app]).ok,false);assert.equal(pagos.length,0);assert.equal(pay('over',[{...app,importe:21}]).ok,false);assert.equal(pay('ok',[app]).ok,true);assert.equal(pay('ok',[app]).duplicadoEvitado,true);assert.equal(pagos.length,1);assert.equal(aplicaciones.length,1);assert.equal(movs.length,1);assert.equal(locks,0);console.log('PASS: abono, exceso de importe, semana duplicada, reintento de pago sin duplicados, liberación de bloqueo.');
