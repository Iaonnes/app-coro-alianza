const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('backend/Code.gs','utf8');
const app=fs.readFileSync('js/app.js','utf8');
const html=fs.readFileSync('index.html','utf8');
const css=fs.readFileSync('css/multimedia-3930.css','utf8');
const header=['codigo','alcance','id_coro','activo','audio_appcorus'];
const global={codigo:'C166',alcance:'GLOBAL',id_coro:'',activo:true,audio_appcorus:''};
const a={codigo:'C167',alcance:'CORO',id_coro:'COR000001',activo:true,audio_appcorus:''};
const b={codigo:'C167',alcance:'CORO',id_coro:'COR000002',activo:true,audio_appcorus:''};
const rows=[global,a,b];
let num=0,locked=false,fetchIds=[],created=0;const files=new Map(),props=new Map();
function file(bytes,mime){
 let trashed=false;
 const id='privatefile_'+(++num);
 const f={getId:()=>id,getSize:()=>bytes.length,getBlob:()=>({getBytes:()=>bytes}),getParents:()=>iterator([folder]),isTrashed:()=>trashed,setTrashed:v=>trashed=v}; files.set(id,f);return f;
}
function iterator(xs){let i=0;return{hasNext:()=>i<xs.length,next:()=>xs[i++]};}
const folder={getId:()=> 'privatefolder',createFile:blob=>{created++;return file(blob.bytes,blob.mime);}};
const hoja={getLastColumn:()=>header.length,getMaxColumns:()=>20,getRange:(r,c)=>({setValue:v=>{if(r===1)header[c-1]=v;else rows[r-2][header[c-1]]=v;}})};
const tokens={local:{idCoro:'COR000001',perfil:'COORDINADOR'},other:{idCoro:'COR000002',perfil:'COORDINADOR'},member:{idCoro:'COR000001',perfil:'MIEMBRO'},global:{idCoro:'COR000001',perfil:'COORDINADOR_GENERAL'},super:{idCoro:'',perfil:'SUPERADMIN'}};
const env={
 apiV38ValidarToken_:t=>tokens[t]?{ok:true,usuario:tokens[t]}:{ok:false,error:'Sesión inválida'},
 apiV38EsGeneral_:u=>['SUPERADMIN','COORDINADOR_GENERAL'].includes(u.perfil),
 apiV38EsAdmin_:u=>u.perfil!=='MIEMBRO',
 apiV38NombreCoro_:id=>['COR000001','COR000002'].includes(id)?'Coro':'',
 apiV3811PuedeGestionarCantoCantoral_:(f,u)=>u.perfil==='SUPERADMIN'||(u.perfil==='COORDINADOR_GENERAL'?f.alcance==='GLOBAL':f.alcance==='CORO'&&f.id_coro===u.idCoro),
 apiV3813BuscarSobrescrituraCantoral_:(_h,c,s,i)=>{const idx=rows.findIndex(x=>x.codigo===c&&x.alcance===s&&x.id_coro===i);return idx<0?null:{numeroFila:idx+2,encabezados:header.slice(),fila:rows[idx]};},
 apiV3811SetCantoral_:(_h,r,k,v)=>{r.fila[k]=v;},
 apiV2EsActivo_:x=>!!x,apiV2EsActivo:x=>!!x,
 apiV2ObtenerHojaCantoralApp_:()=>hoja,obtenerBaseDatos:()=>({}),
 LockService:{getScriptLock:()=>({waitLock:()=>{assert.equal(locked,false);locked=true;},releaseLock:()=>{assert.equal(locked,true);locked=false;}})},
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)})},
 DriveApp:{createFolder:()=>folder,getFolderById:id=>{assert.equal(id,folder.getId());return folder;},getFileById:id=>{fetchIds.push(id);if(!files.has(id))throw Error('No existe');return files.get(id);}},
 Utilities:{base64Decode:s=>Array.from(Buffer.from(s,'base64')),base64Encode:b=>Buffer.from(b).toString('base64'),newBlob:(bytes,mime,name)=>({bytes,mime,name}),getUuid:()=>String(num+1)},
 SpreadsheetApp:{flush:()=>{}},console
};
vm.createContext(env);vm.runInContext(code.slice(code.indexOf('const APPCORUS_AUDIO_MAX_3930')),env);
const run=(accion,t='local',extras={})=>env.apiV3930AudioCantoral_(accion,{sessionToken:t,idCoro:'COR000001',codigo:'C167',alcance:'CORO',idCoroCanto:'COR000001',...extras});
const base64=Buffer.from([73,68,51,...Array(100).fill(0)]).toString('base64');
assert.equal(run('guardarAudioCantoral','member',{base64}).ok,false);
assert.equal(run('guardarAudioCantoral','other',{base64}).ok,false);
assert.equal(run('guardarAudioCantoral','local',{base64:'aGVsbG8='}).ok,false);
assert.equal(created,0);
let d=run('guardarAudioCantoral','local',{base64,nombre:'ensayo.mp3'});
assert.equal(d.ok,true);assert.equal(d.audio.nombre,'ensayo.mp3');assert.equal(d.audio.id,undefined);
const first=JSON.parse(a.audio_appcorus).id;assert.equal(b.audio_appcorus,'');
assert.equal(run('obtenerAudioCantoral','member').base64,base64);
const accesses=fetchIds.length;
assert.equal(run('obtenerAudioCantoral','other').ok,false);
assert.equal(fetchIds.length,accesses);
assert.equal(run('obtenerAudioCantoral','member',{idCoroCanto:'COR000002'}).ok,false);
assert.equal(run('guardarAudioCantoral','global',{base64}).ok,false);
assert.equal(run('guardarAudioCantoral','global',{base64,codigo:'C166',alcance:'GLOBAL',idCoroCanto:''}).ok,true);
assert.equal(run('obtenerAudioCantoral','member',{codigo:'C166',alcance:'GLOBAL',idCoroCanto:''}).ok,true);
assert.equal(run('guardarAudioCantoral','local',{base64,nombre:'nuevo.mp3'}).ok,true);
assert.equal(files.get(first).isTrashed(),true);
const second=JSON.parse(a.audio_appcorus).id;
assert.equal(run('quitarAudioCantoral','member').ok,false);
assert.equal(run('quitarAudioCantoral').ok,true);assert.equal(a.audio_appcorus,'');assert.equal(files.get(second).isTrashed(),true);
assert.equal(run('obtenerAudioCantoral','member').ok,false);
assert.equal(run('guardarAudioCantoral','local',{base64}).ok,true);
a.activo=false;assert.equal(run('obtenerAudioCantoral','member').ok,false);a.activo=true;
assert.equal(locked,false);
assert.match(code,/audio: apiV3930AudioPublico_\(fila.audio_appcorus\)/);
assert.match(app,/URL.revokeObjectURL\(objectUrl\)/);
assert.match(app,/youtube-nocookie\.com\/embed\//);
assert.match(app,/data-audio-action="guardar"/);
assert.match(app,/canto\.audio=d\.audio \|\| null/);
assert.match(html,/<div class="ac3920-library-header">/);
assert.doesNotMatch(html,/<header class="ac3920-library-header">/);
assert.match(css,/header\.app-header #appCorusBtnBuscarActualizacion/);
assert.equal(JSON.parse(fs.readFileSync('version.json')).revision,'3.9.3.0');
console.log('PASS: carga, consulta, reemplazo, eliminación, alcance global/local, denegación por rol/coro, formato y limpieza de audio; estructura y versión.');
