// Prueba aislada del flujo de navegación (DOM simulado, sin acceso a producción).
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const app=fs.readFileSync('js/app.js','utf8'),exp=fs.readFileSync('js/experience-3860.js','utf8'),html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('css/navigation-spaces-3920.css','utf8');
function node(){return {hidden:false,textContent:"",classList:{active:false,toggle(k,v){this.active=v}},dataset:{}}}
let el=Object.fromEntries(['ac3920LibraryHome','ac3920LibraryBreadcrumb','ac3920LibraryAreaTitle','bibliotecaPanelCantos','bibliotecaPanelTeoria','cantoralVisor'].map(x=>[x,node()]));
el.cantoralVisor.hidden=true;
let renders=0,stops=0,closes=0;
let env={document:{getElementById:id=>el[id]},window:{appCorusLibraryStopTraining:()=>stops++},appCorusBibliotecaRenderHerramientas:()=>renders++,appCorusCantoralCerrar:()=>{closes++;el.cantoralVisor.hidden=true}};
vm.createContext(env);vm.runInContext(app.slice(app.indexOf('function appCorusBibliotecaMostrar(panel)'),app.indexOf('function appCorusBibliotecaNombreAcorde')),env);
let show=env.appCorusBibliotecaMostrar;
show('inicio');assert.equal(el.ac3920LibraryHome.hidden,false);assert.equal(el.bibliotecaPanelCantos.hidden,true);assert.equal(el.bibliotecaPanelTeoria.hidden,true);
show('cantos');assert.equal(el.ac3920LibraryHome.hidden,true);assert.equal(el.bibliotecaPanelCantos.hidden,false);assert.equal(el.bibliotecaPanelTeoria.hidden,true);assert.equal(el.ac3920LibraryAreaTitle.textContent,'Cantoral');
el.cantoralVisor.hidden=false;show('inicio');assert.equal(closes,1);assert.equal(el.cantoralVisor.hidden,true);
show('teoria');assert.equal(el.bibliotecaPanelTeoria.hidden,false);assert.equal(el.bibliotecaPanelCantos.hidden,true);assert.equal(env.window.appCorusBibliotecaModo,'teoria');assert.equal(renders,1);
show('herramientas');assert.equal(renders,2);assert.equal(el.ac3920LibraryAreaTitle.textContent,'Herramientas musicales');assert.equal(env.window.appCorusBibliotecaModo,'herramientas');
assert.ok(stops>=3);
assert.match(exp,/const ids=tools\?\["chords","scales","circles"\]:\["theory","training"\]/);
assert.match(exp,/data-library-back/);assert.match(exp,/data-library-tuner/);
assert.match(exp,/data-training-choice="libre"/);assert.match(exp,/appcorus-individual-zone" hidden/);
assert.match(app,/appCorusCantoralAbrir = function\(codigo\) \{\s*const canto = APPCORUS_CANTORAL.find\(item => item.codigo === codigo\);\s*if \(!canto\) return;\s*if \(window.appCorusBibliotecaModo !== "cantos"\) appCorusBibliotecaMostrar\("cantos"\);/);
assert.match(html,/onclick="mostrarSeccion\('cantos'\); appCorusBibliotecaMostrar\('inicio'\)"/);
assert.match(css,/\.biblioteca-panel\)\[hidden\]\{display:none!important\}/);
assert.match(fs.readFileSync('js/tesoreria.js','utf8'),/const TES_VERSION="3.9.1.3";/);
assert.equal(JSON.parse(fs.readFileSync('version.json','utf8')).revision,'3.9.3.0');
assert.ok(fs.readFileSync('firebase-messaging-sw.js','utf8').includes('navigation-spaces-3920.css'));
console.log('PASS: inicio de Biblioteca, Cantoral, cierre del visor, formación, herramientas, entradas, regreso, versión y caché; contrato de Tesorería conservado.');
