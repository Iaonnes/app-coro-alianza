// Ejecutar desde la raíz. Comprueba la lógica real de Calendario y los colores
// declarados. tests/interfaz.html comprueba además los estilos ya calculados.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const test=require("node:test");
const css=fs.readFileSync("css/appcorus-ui.css","utf8").replace(/\/\*[\s\S]*?\*\//g,"");
const exp=fs.readFileSync("js/experience-3860.js","utf8");
const before=exp.indexOf("function renderAltCalendar("),after=exp.indexOf("const baseCal=",before);
assert.ok(before>0&&after>before);
function chip(dataset){
  const classes=new Set(),attributes={};
  return {dataset,attributes,classes,style:{},setAttribute(n,v){attributes[n]=v},
    classList:{toggle(k,v){if(v)classes.add(k);else classes.delete(k)}},
    addEventListener(n,fn){this[n]=fn},querySelector:()=>null};
}
test("La semana cambia entre diciembre y enero y el filtro mensual conserva la fecha",()=>{
  const views=["month","week","agenda"].map(calView=>chip({calView}));
  const filters=["all","ensayo"].map(calFilter=>chip({calFilter}));
  const mes=chip({day:"31"});mes.classes.add("selected");
  const alt={dias:[],set innerHTML(html){
    this.html=html;
    this.dias=Array.from(html.matchAll(/data-cal-day="([^"]+)" aria-pressed="([^"]+)"/g),m=>{
      const b=chip({calDay:m[1]});b.setAttribute("aria-pressed",m[2]);return b;
    });
  },querySelectorAll(sel){return sel==="[data-cal-day]"?this.dias:[]}};
  const panel={querySelector:sel=>sel===".calendar-grid"?{style:{}}:alt,querySelectorAll:()=>[mes]};
  const ctx=vm.createContext({
    document:{querySelector:()=>panel,querySelectorAll:sel=>sel==="[data-cal-view]"?views:filters},
    calView:"week",calFilter:"all",appCorusCalendarioDiaSeleccionado:"2026-12-31",añoActual:2026,mesActual:11,
    isoLocal:d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-"),
    events:()=>[],esc:String,mostrarEventosDia:()=>{}
  });
  vm.runInContext(exp.slice(before,after),ctx);
  ctx.renderAltCalendar({});
  const marcados=()=>alt.dias.filter(x=>x.attributes["aria-pressed"]==="true").map(x=>x.dataset.calDay);
  assert.deepEqual(marcados(),["2026-12-31"]);
  assert.match(alt.html,/class="appcorus-week-date" data-cal-day="2026-12-31" aria-pressed="true"><span>[^<]+<\/span><strong>31<\/strong><span>[^<]+<\/span>/);
  assert.equal(views[1].attributes["aria-pressed"],"true");
  alt.dias.find(b=>b.dataset.calDay==="2027-01-01").click();
  assert.deepEqual(marcados(),["2027-01-01"]);
  assert.equal(ctx.añoActual,2027);
  assert.equal(ctx.mesActual,0);
  ctx.calView="month";ctx.calFilter="ensayo";ctx.renderAltCalendar({});
  assert.ok(mes.classes.has("selected")&&mes.classes.has("sin-coincidencia"));
  assert.equal(mes.style.opacity,undefined);
  assert.equal(filters[1].attributes["aria-pressed"],"true");
  ctx.calFilter="all";ctx.renderAltCalendar({});
  assert.ok(!mes.classes.has("sin-coincidencia"));
});
function luminancia(hex) {
  let s=hex.slice(1);
  if(s.length===3)s=s.replace(/./g,c=>c+c);
  const [r,g,b]=s.match(/../g).map(c=>parseInt(c,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b;
}
function contraste(a,b) {
  const x=luminancia(a),y=luminancia(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
const exigir=(a,b)=>assert.ok(contraste(a,b)>=4.5,a+" / "+b);
function valor(selector){
  const i=css.indexOf(selector);
  assert.ok(i>=0,selector);
  return css.slice(i,css.indexOf("}",i));
}
const variable=nombre=>css.match(new RegExp("--ac-"+nombre+":\\s*(#[a-f0-9]+)","i"))[1];
test("Día, número y mes destacan en ambos extremos del degradado",()=>{
  const regla=valor("#ensayos .appcorus-week-date[aria-pressed=true] > :is(span,strong)");
  assert.match(regla,/color:\s*#fff\s*!important/);
  assert.match(regla,/\.calendar-day\.selected :is\(\.appcorus-calendario-numero,\.appcorus-calendario-mas\)/);
  const fondo=valor("#ensayos .calendar-day.selected, #ensayos .appcorus-week-date[aria-pressed=true]");
  assert.match(fondo,/opacity:\s*1\s*!important/);
  assert.ok(fondo.includes("var(--ac-button)"));
  const colores=css.match(/--ac-button:\s*linear-gradient\(([^)]+)\)/)[1].match(/#[\da-f]{6}/ig);
  assert.equal(colores.length,2);
  for(const color of colores)exigir("#fff",color);
  console.log("Contraste mínimo de la fecha",Math.min(...colores.map(c=>contraste("#fff",c))).toFixed(2));
  exigir(variable("sub"),"#f6f1f1");
});
test("Selección nativa, filtros y etiquetas distinguen texto y fondo",()=>{
  const regla=valor("::selection");
  const fg=regla.match(/\scolor:\s*(#[0-9a-f]+)/i)[1],bg=regla.match(/background-color:\s*(#[0-9a-f]+)/i)[1];
  exigir(fg,bg);
  console.log("Contraste de texto marcado",contraste(fg,bg).toFixed(2));
  exigir("#fff",variable("red"));exigir("#fff",variable("wine"));
  exigir(variable("wine"),variable("blush"));
  assert.match(valor(".v3829-modal .v3829-option.selected > b"),/color: #fff !important/);
  assert.match(valor("#cantos .lc73 .ac3961-strings button[aria-pressed=true] :is(strong,small)"),/color: inherit !important/);
  assert.ok(css.includes("#cantos .et .et-keyboard button.et-black[aria-pressed=true]"));
});
