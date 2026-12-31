// Prueba aislada del flujo de navegación (DOM simulado, sin acceso a producción).
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const app=fs.readFileSync('js/app.js','utf8'),exp=fs.readFileSync('js/experience-3860.js','utf8'),html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('css/navigation-spaces-3920.css','utf8');
function node(){return {hidden:false,textContent:"",classList:{active:false,toggle(k,v){this.active=v}},dataset:{}}}
let el=Object.fromEntries(['ac3920LibraryHome','ac3920LibraryBreadcrumb','ac3920LibraryAreaTitle','bibliotecaPanelCantos','bibliotecaPanelTeoria','cantoralVisor'].map(x=>[x,node()]));
el.cantoralVisor.hidden=true;
const libraryHeader=node();
let renders=0,stops=0,closes=0;
let env={document:{getElementById:id=>el[id],querySelector:q=>q==="#cantos .ac3920-library-header"?libraryHeader:null},window:{appCorusLibraryStopTraining:()=>stops++},appCorusBibliotecaRenderHerramientas:()=>renders++,appCorusCantoralCerrar:()=>{closes++;el.cantoralVisor.hidden=true}};
vm.createContext(env);vm.runInContext(app.slice(app.indexOf('function appCorusBibliotecaMostrar(panel)'),app.indexOf('function appCorusBibliotecaNombreAcorde')),env);
let show=env.appCorusBibliotecaMostrar;
show('inicio');assert.equal(libraryHeader.hidden,false);assert.equal(el.ac3920LibraryHome.hidden,false);assert.equal(el.bibliotecaPanelCantos.hidden,true);assert.equal(el.bibliotecaPanelTeoria.hidden,true);
show('cantos');assert.equal(libraryHeader.hidden,true);assert.equal(el.ac3920LibraryHome.hidden,true);assert.equal(el.bibliotecaPanelCantos.hidden,false);assert.equal(el.bibliotecaPanelTeoria.hidden,true);assert.equal(el.ac3920LibraryAreaTitle.textContent,'Cantoral');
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
const {revision,version}=JSON.parse(fs.readFileSync('version.json','utf8'));
assert.equal(version,'V'+revision);
assert.ok(fs.readFileSync('js/boot.js','utf8').includes('const revision = "'+revision+'"'));
const sw=fs.readFileSync('firebase-messaging-sw.js','utf8');
assert.ok(sw.includes('appcorus-shell-v'+revision));
assert.ok(sw.includes('"./css/appcorus-ui.css"'));
for(const page of [html,fs.readFileSync('instalar.html','utf8'),fs.readFileSync('actualizar.html','utf8')]){
  assert.ok(page.includes('css/appcorus-ui.css?v='+revision+'"'));
}
assert.ok(fs.readFileSync('firebase-messaging-sw.js','utf8').includes('navigation-spaces-3920.css'));
console.log('PASS: inicio de Biblioteca, Cantoral, cierre del visor, formación, herramientas, entradas, regreso, versión y caché; contrato de Tesorería conservado.');

// Inicio usa las ilustraciones y las rutas reales. No toca la sesión de un integrante.
const train=fs.readFileSync('js/entrenamiento.js','utf8');
const art=vm.runInNewContext(train.slice(train.indexOf('const sparkle='),train.indexOf('function meterRing('))+';({buddy,sticker})');
function renderHome(withArt,previous){
  const children=[],routes=[],icons=[];
  const byArt=[...html.matchAll(/data-ac-art="(\w+)"/g)].map(([,acArt])=>{
    const icon={innerHTML:'♪'};
    icons.push(icon);
    return {dataset:{acArt},querySelector:()=>icon};
  });
  const root={querySelector:()=>null,querySelectorAll:()=>children.slice(),appendChild:b=>children.push(b)};
  function createElement(){
    return {actions:[],remove(){children.splice(children.indexOf(this),1)},
      addEventListener(k,fn){this[k]=fn},
      querySelectorAll(selector){
        if(selector!=='[data-smart-action]')return [];
        this.actions=[...this.innerHTML.matchAll(/data-smart-action="([^"]+)"/g)].map(([,smartAction])=>({
          dataset:{smartAction},addEventListener(k,fn){this[k]=fn}
        }));
        return this.actions;
      }
    };
  }
  const store=JSON.stringify(previous);
  const ctx={document:{getElementById:id=>id==='inicioEventos'?root:null,querySelectorAll:()=>byArt,createElement},
    window:{appCorusCourseOpen:()=>routes.push('course'),AppCorusEntrenamiento:withArt?{art}:undefined,appCorusCalendarioAbrirEsquema:id=>routes.push(id)},
    localStorage:{getItem:()=>store},mostrarSeccion:id=>routes.push(id),
    appCorusBibliotecaMostrar:id=>routes.push(id),appCorusLibrarySelect:id=>routes.push(id)};
  const enhance=vm.runInNewContext(exp.slice(exp.indexOf('const LAST_KEY='),exp.indexOf('const baseHome='))+';enhanceHome',ctx);
  const data={eventos:[{idEvento:'evento-1',fechaISO:'2099-12-25',hora:'09:00',titulo:'Celebración'}],
    esquemas:[{idEvento:'evento-1',idEsquema:'e1'}]};
  enhance(data);enhance(data);
  assert.equal(children.length,2);
  const [scheme,cards]=children;
  assert.equal(scheme.className,'ac3950-home-scheme');
  scheme.click();assert.deepEqual(routes.splice(0),['evento-1']);
  assert.equal(cards.actions.length,2);
  assert.equal(icons.length,3);
  assert.ok(icons.every(i=>i.innerHTML.includes('<svg')===withArt));
  assert.equal(cards.innerHTML.includes('et-buddy'),withArt);
  assert.ok(!cards.innerHTML.includes('<b>Prueba'));
  assert.notEqual(cards.actions[0].dataset.smartAction,cards.actions[1].dataset.smartAction);
  cards.actions[1].click();
  assert.deepEqual(routes.splice(0),previous?.action==='training'?['cantos','course']:['cantos','teoria','training']);
  cards.actions[0].click();return routes;
}
assert.deepEqual(renderHome(false,null),['cantos','inicio']);
assert.deepEqual(renderHome(true,{type:'cantoral',title:'<b>Prueba</b>'}),['cantos','cantos']);
assert.deepEqual(renderHome(true,{action:'calendar'}),['ensayos']);
assert.deepEqual(renderHome(true,{action:'tuner'}),['afinador']);
assert.deepEqual(renderHome(true,{action:'schemes'}),['esquemas']);
assert.deepEqual(renderHome(true,{action:'training'}),['cantos','teoria','training']);
console.log('PASS: Inicio conserva los destinos, las tarjetas, los accesos y el esquema al volver a renderizar.');
