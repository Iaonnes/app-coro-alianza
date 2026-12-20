// ======================================================
// APPCORUS V3.8.4.3 · TESORERÍA V1
// Frontend aislado del núcleo de AppCorus.
// ======================================================

(function(){
"use strict";

// Versión del contrato financiero, independiente de la versión visual.
const TES_VERSION="3.9.1.3";
let tesData=null;
let tesLoadSeq=0;
let tesIdCoro="";
let tesTipoMovimiento="ENTRADA";
let tesFiltroMov="MES";
let tesFiltroCustom={desde:"",hasta:""};

const $=s=>document.querySelector(s);
const h=v=>typeof window.escaparHtml==="function"?window.escaparHtml(String(v??"")):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const money=v=>new Intl.NumberFormat("es-MX",{style:"currency",currency:"MXN",minimumFractionDigits:2}).format(Number(v||0));
const dateLabel=iso=>{if(!iso)return "";const p=String(iso).slice(0,10).split("-");if(p.length!==3)return iso;return `${p[2]}/${p[1]}/${p[0]}`;};
const todayIso=()=>{const d=new Date();const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,"0"),day=String(d.getDate()).padStart(2,"0");return `${y}-${m}-${day}`;};
const uuid=()=>"TES-"+(crypto?.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random().toString(16).slice(2));

function tesSesion(){return typeof window.appCorusV38LeerSesion==="function"?window.appCorusV38LeerSesion():null;}
function tesToken(){return tesSesion()?.sessionToken||window.adminCredential||"";}
function tesSeccion(){return document.getElementById("administracion");}

async function api(accion,payload={}){
  const token=tesToken();
  if(!token) throw new Error("Tu sesión no está disponible. Vuelve a iniciar sesión.");
  const endpoint=(typeof URL_API!=="undefined"?URL_API:window.URL_API);
  const r=await fetch(endpoint,{method:"POST",body:JSON.stringify({accion,sessionToken:token,idCoro:tesIdCoro||tesSesion()?.idCoroActual||"",...payload})});
  let data;try{data=await r.json();}catch(e){throw new Error("El servidor devolvió una respuesta no válida.");}
  if(!data?.ok) {const err=new Error(data?.error||"No fue posible completar la operación.");err.data=data;throw err;}
  return data;
}

function toast(msg,tipo="ok"){
  document.querySelectorAll(".tes-toast").forEach(x=>x.remove());
  const el=document.createElement("div");el.className=`tes-toast ${tipo}`;el.textContent=msg;document.body.appendChild(el);setTimeout(()=>el.remove(),3200);
}
function errorUI(err){console.error(err);toast(err?.message||"Ocurrió un error.","error");}
function loading(texto="Cargando Tesorería…"){
  const s=tesSeccion();if(!s)return;s.innerHTML=`<div class="tes-app"><div class="tes-loading"><div><div class="tes-spinner"></div><strong>${h(texto)}</strong></div></div></div>`;
}
function btnBack(){return `<button class="tes-back" type="button" data-tes-back aria-label="Volver">←</button>`;}
function topbar(titulo,subtitulo,extra=""){
  return `<div class="tes-topbar">${btnBack()}<div class="tes-topbar-title"><h2>${h(titulo)}</h2><p>${h(subtitulo||tesData?.nombreCoro||"")}</p></div>${extra}</div>`;
}
function bindBack(fn){document.querySelector("[data-tes-back]")?.addEventListener("click",fn||renderDashboard);}

function statusInfo(m){
  if(!m.activo)return {txt:"Baja",cls:"gray"};
  if(m.vencidas>0)return {txt:`${m.vencidas} vencida${m.vencidas===1?"":"s"}`,cls:"red"};
  if(m.pendiente>0)return {txt:`Pendiente ${money(m.pendiente)}`,cls:"orange"};
  if(m.adelantadas>0)return {txt:`Al corriente · ${m.adelantadas} adelantada${m.adelantadas===1?"":"s"}`,cls:"green"};
  return {txt:"Al corriente",cls:"green"};
}

function adminPanelEnhance(){
  const original=window.mostrarPanelAdministracion;
  if(typeof original!=="function"||original.__tesWrapped)return;
  const wrapped=function(usuario){
    original(usuario);
    setTimeout(async()=>{
      const panel=document.querySelector("#administracion .admin-panel");if(!panel)return;
      const perfil=String(usuario?.perfil||"").toUpperCase();
      const rol=String(usuario?.rol||"").toLowerCase();
      const legadoTesorero=perfil==="TESORERO"||rol.includes("tesorero");
      let permitido=false;
      try{
        const idCoro=tesSesion()?.idCoroActual||usuario?.idCoro||"";
        const d=await api("tesoreriaObtener",{idCoro});
        permitido=Boolean(d?.permisos?.consultar||d?.permisos?.operar||d?.permisos?.configurar);
      }catch(e){ permitido=false; }
      if(!permitido||!panel.isConnected||panel.querySelector("#btnAdminTesoreriaV3818"))return;

      const card=document.createElement("button");
      card.id="btnAdminTesoreriaV3818";card.type="button";card.className="admin-card";
      card.innerHTML=`<span class="admin-card-icono">💰</span><div><strong>Tesorería</strong><small>Cuotas, ingresos, gastos y movimientos</small></div><span>›</span>`;
      card.addEventListener("click",()=>abrirTesoreria(tesSesion()?.idCoroActual));

      if(legadoTesorero){
        const intro=panel.querySelector(".v3816-admin-intro");const sections=panel.querySelector(".v3816-admin-sections");
        if(intro)intro.innerHTML=`<div><h3>Administración</h3><p>Tu acceso financiero se conserva. Al actualizar tu usuario quedará como Coordinador con permiso de Tesorería.</p></div>`;
        if(sections){sections.innerHTML="";const sec=document.createElement("section");sec.className="v3816-admin-section";sec.innerHTML=`<div class="v3816-admin-section-head"><span>💰</span><div><h3>Tesorería</h3><p>Cuotas semanales y recursos económicos del coro.</p></div></div><div class="v3816-admin-cards"></div>`;sec.querySelector(".v3816-admin-cards").appendChild(card);sections.appendChild(sec);}
        else {const opts=panel.querySelector(".admin-opciones");if(opts){opts.innerHTML="";opts.appendChild(card);}}
        return;
      }

      const sections=panel.querySelector(".v3816-admin-sections");
      if(sections){
        const sec=document.createElement("section");sec.className="v3816-admin-section";sec.innerHTML=`<div class="v3816-admin-section-head"><span>💰</span><div><h3>Tesorería</h3><p>Cuotas semanales y recursos económicos del coro.</p></div></div><div class="v3816-admin-cards"></div>`;sec.querySelector(".v3816-admin-cards").appendChild(card);sections.insertBefore(sec,sections.firstChild);
      }else panel.querySelector(".admin-opciones")?.appendChild(card);
    },0);
  };
  wrapped.__tesWrapped=true;window.mostrarPanelAdministracion=wrapped;
}

async function abrirTesoreria(idCoro,vista="inicio",volver=null){
  const seq=++tesLoadSeq;
  try{
    window.mostrarSeccion?.("administracion");loading();tesData=null;tesIdCoro=idCoro||tesSesion()?.idCoroActual||tesSesion()?.usuario?.idCoro||"";
    const d=await api("tesoreriaObtener",{idCoro:tesIdCoro});if(seq!==tesLoadSeq)return false;tesData=d;tesIdCoro=d.idCoro;
    if(vista==="encargados"){
      if(d.versionTesoreria!==TES_VERSION||!d.permisos?.configurar)throw new Error("No tienes permiso para asignar encargados o falta actualizar el backend.");
      renderResponsables(volver||renderDashboard);
    }else renderDashboard();return true;
  }catch(e){
    if(seq!==tesLoadSeq)return false;
    const s=tesSeccion();if(s)s.innerHTML=`<div class="tes-app">${topbar("Tesorería","")}<div class="tes-banner tes-banner-danger"><strong>No fue posible abrir Tesorería</strong>${h(e.message)}</div></div>`;bindBack(volver||(()=>window.mostrarSeccion?.("inicio")));return false;
  }
}

function coroSelector(){
  const coros=tesData?.corosDisponibles||[];if(coros.length<=1)return `<button class="tes-icon-btn" type="button" data-tes-refresh title="Actualizar">↻</button>`;
  return `<select class="tes-select-coro" data-tes-coro aria-label="Coro">${coros.map(c=>`<option value="${h(c.idCoro)}" ${c.idCoro===tesIdCoro?"selected":""}>${h(c.nombreCoro)}</option>`).join("")}</select>`;
}
async function cambiarCoroTesoreria(idCoro){
  const destino=String(idCoro||"").trim().toUpperCase();
  if(!destino)return;
  try{
    if(typeof window.appCorusV38CambiarCoroActivo==="function"){
      await window.appCorusV38CambiarCoroActivo(destino,{recargar:true});
    }
    await abrirTesoreria(destino);
  }catch(error){
    errorUI(error);
    await abrirTesoreria(tesIdCoro);
  }
}

function bindCommonTop(){
  document.querySelector("[data-tes-refresh]")?.addEventListener("click",()=>abrirTesoreria(tesIdCoro));
  document.querySelector("[data-tes-coro]")?.addEventListener("change",e=>cambiarCoroTesoreria(e.target.value));
}

function renderDashboard(){
  const s=tesSeccion();if(!s||!tesData)return;const k=tesData.indicadores||{};const p=tesData.permisos||{}; if(tesData.versionTesoreria!==TES_VERSION){p.operar=false;p.configurar=false;}
  s.innerHTML=`<div class="tes-app">
    ${topbar("Tesorería",tesData.nombreCoro,coroSelector())}
    <div class="tes-identity"><strong>${h(tesData.usuario?.nombre||"")}</strong><span>${h(tesData.cargo||"Consulta")} · ${h(tesData.nombreCoro)}</span></div>
    ${tesData.versionTesoreria!==TES_VERSION?`<div class="tes-banner tes-banner-danger">Actualiza y publica el backend V3.9.1.3 antes de registrar dinero.</div>`:""}
    ${!tesData.moduloActivo?`<div class="tes-banner"><strong>El módulo está desactivado</strong>${p.configurar?"Actívalo desde Configuración para comenzar a registrar cuotas y movimientos.":"El Coordinador debe activar Tesorería antes de registrar movimientos."}</div>`:""}
    <div class="tes-kpis">
      <div class="tes-kpi tes-kpi-principal"><span>Dinero disponible <b class="tes-help" title="Saldo inicial + entradas - salidas activas">i</b></span><strong>${money(k.saldoDisponible)}</strong><small>Saldo actual del coro</small></div>
      <div class="tes-kpi"><span>Cuotas esta semana</span><strong>${money(k.recaudadoSemana)}</strong><small>Pagos recibidos</small></div>
      <div class="tes-kpi"><span>Cuotas pendientes</span><strong>${money(k.pendiente)}</strong><small>${Number(k.pendientesPersonas||0)} integrante(s)</small></div>
      <div class="tes-kpi"><span>Ingresos del mes</span><strong>${money(k.ingresosMes)}</strong><small>Incluye cuotas</small></div>
      <div class="tes-kpi"><span>Gastos del mes</span><strong>${money(k.gastosMes)}</strong><small>Salidas registradas</small></div>
    </div>
    <div class="tes-actions">
      <button class="tes-action" data-act="cobrar" ${(!tesData.moduloActivo||!p.operar)?"disabled":""}><span class="tes-action-icon">💵</span><div><strong>Cobrar cuota</strong><small>Registrar un pago en pocos pasos</small></div></button>
      <button class="tes-action" data-act="rapido" ${!p.operar?"disabled":""}><span class="tes-action-icon">✓</span><div><strong>Cobro grupal</strong><small>Marca a quienes pagaron esta semana</small></div></button>
      <button class="tes-action" data-act="integrantes"><span class="tes-action-icon">👥</span><div><strong>Integrantes y adeudos</strong><small>Estado de cuenta por persona</small></div></button>
      <button class="tes-action" data-act="movimiento" ${!p.operar?"disabled":""}><span class="tes-action-icon">➕</span><div><strong>Registrar ingreso o gasto</strong><small>Donaciones, material, transporte y más</small></div></button>
      <button class="tes-action" data-act="historial"><span class="tes-action-icon">📋</span><div><strong>Consultar movimientos</strong><small>Semana, mes, año o periodo</small></div></button>
      <button class="tes-action" data-act="metas"><span class="tes-action-icon">◎</span><div><strong>Metas de ahorro</strong><small>Reservas y objetivos del coro</small></div></button>
    </div>
    ${p.configurar?`<div class="tes-section"><div class="tes-section-head"><div><h3>Configuración</h3><p>Cuota semanal, día de cobro, saldo inicial y responsable.</p></div><div class="tes-report-actions"><button class="tes-secondary" type="button" data-act="responsables">Encargados</button><button class="tes-secondary" type="button" data-act="config">Configurar</button></div></div></div>`:""}
  </div>`;
  bindBack(()=>window.mostrarSeccion?.("inicio"));bindCommonTop();
  s.querySelectorAll("[data-act]").forEach(b=>b.addEventListener("click",()=>({cobrar:renderCobros,integrantes:renderIntegrantes,movimiento:renderMovimiento,historial:renderMovimientos,config:renderConfig,rapido:renderCobroRapido,metas:renderMetas,responsables:renderResponsables}[b.dataset.act]?.())));
}

function memberCard(m,mode){const st=statusInfo(m);return `<div class="tes-member" data-member="${h(m.idMiembro)}"><div class="tes-member-main"><div class="tes-member-name">${h(m.nombre)}</div><div class="tes-member-meta"><span>${h(m.funcion||"Integrante")}</span><span class="tes-status tes-status-${st.cls}">${h(st.txt)}</span></div></div><div class="tes-member-actions">${mode==="cobro"?(m.activo&&tesData.permisos.operar?`<button class="tes-success" type="button" data-cobrar="${h(m.idMiembro)}">Cobrar</button>`:`<button class="tes-secondary" type="button" disabled>Solo consulta</button>`):`<button class="tes-secondary" type="button" data-cuenta="${h(m.idMiembro)}">Ver cuenta</button>`}</div></div>`;}

function filterMembers(q){q=norm(q);return (tesData.miembros||[]).filter(m=>!q||norm(`${m.nombre} ${m.funcion}`).includes(q));}
function renderCobros(){const s=tesSeccion();s.innerHTML=`<div class="tes-app">${topbar("Cobrar cuota",tesData.nombreCoro)}<div class="tes-section"><div class="tes-section-head"><div><h3>¿Quién va a pagar?</h3><p>Toca Cobrar. Puedes elegir semanas atrasadas, actuales o adelantadas.</p></div></div><input class="tes-search" data-search placeholder="Buscar integrante…"><div class="tes-list" data-list></div></div></div>`;bindBack(renderDashboard);const draw=q=>{s.querySelector("[data-list]").innerHTML=filterMembers(q).map(m=>memberCard(m,"cobro")).join("")||empty("No hay integrantes","Agrega integrantes desde Administración.");s.querySelectorAll("[data-cobrar]").forEach(b=>b.addEventListener("click",()=>openPago(b.dataset.cobrar)));};draw("");s.querySelector("[data-search]").addEventListener("input",e=>draw(e.target.value));}

function empty(title,txt){return `<div class="tes-empty"><span>♪</span><strong>${h(title)}</strong><div>${h(txt||"")}</div></div>`;}

function openPago(idMiembro){
  const m=tesData.miembros.find(x=>x.idMiembro===idMiembro);if(!m)return;const opciones=m.opcionesCobro||[];if(!opciones.length)return toast("Este integrante no tiene semanas disponibles para cobrar.","ok");
  const modal=document.createElement("div");modal.className="tes-modal";const pagoKey=uuid(),coroPago=tesIdCoro;
  modal.innerHTML=`<div class="tes-modal-card"><div class="tes-modal-head"><div><h3>${h(m.nombre)}</h3><p>Selecciona las semanas y ajusta el importe si será un abono parcial.</p></div><button class="tes-modal-close" type="button">×</button></div><div class="tes-checks">${opciones.map((w,i)=>`<label class="tes-check-row"><input type="checkbox" data-week="${h(w.semana)}" ${i===0?"checked":""}><div class="tes-check-info"><strong>${dateLabel(w.semana)} · ${labelEstado(w.estado)}</strong><small>Cuota ${money(w.importe)} · Restan ${money(w.saldo)}</small></div><input type="number" min="0.01" step="0.01" max="${Number(w.saldo||0)}" value="${Number(w.saldo||0).toFixed(2)}" data-amount="${h(w.semana)}" ${i===0?"":"disabled"}></label>`).join("")}</div><div class="tes-field" style="margin-top:12px"><span>Observaciones (opcional)</span><input data-obs placeholder="Ej. pagó dos semanas"></div><div class="tes-modal-actions"><button class="tes-secondary" type="button" data-exentar>Exentar semana</button><button class="tes-success" type="button" data-confirm>Registrar pago</button></div></div>`;
  document.body.appendChild(modal);const close=()=>modal.remove();modal.querySelector(".tes-modal-close").onclick=close;modal.addEventListener("click",e=>{if(e.target===modal)close();});
  modal.querySelectorAll("[data-week]").forEach(ch=>ch.addEventListener("change",()=>{const inp=modal.querySelector(`[data-amount="${CSS.escape(ch.dataset.week)}"]`);if(inp)inp.disabled=!ch.checked;}));
  modal.querySelector("[data-confirm]").onclick=async()=>{
    const aplicaciones=[...modal.querySelectorAll("[data-week]:checked")].map(ch=>({semana:ch.dataset.week,importe:Number(modal.querySelector(`[data-amount="${CSS.escape(ch.dataset.week)}"]`)?.value||0)})).filter(a=>a.importe>0);
    if(!aplicaciones.length)return toast("Selecciona al menos una semana y un importe.","error");const b=modal.querySelector("[data-confirm]");b.disabled=true;modal.querySelector("[data-exentar]").disabled=true;b.textContent="Guardando…";
    try{const r=await api("tesoreriaRegistrarPago",{pago:{idCoro:tesIdCoro,idMiembro,fechaPago:todayIso(),aplicaciones,observaciones:modal.querySelector("[data-obs]").value.trim(),claveIdempotencia:pagoKey},idCoro:coroPago});close();toast(r.mensaje||"Pago registrado.");if(await abrirTesoreria(coroPago))renderCobros();}catch(e){b.disabled=false;modal.querySelector("[data-exentar]").disabled=false;b.textContent="Registrar pago";errorUI(e);}
  };
  modal.querySelector("[data-exentar]").onclick=async()=>{
    const checked=[...modal.querySelectorAll("[data-week]:checked")];if(checked.length!==1)return toast("Para exentar, selecciona una sola semana.","error");const motivo=prompt("Motivo de la exención:","");if(!motivo)return;
    try{await api("tesoreriaExentarSemana",{idCoro:tesIdCoro,idMiembro,semana:checked[0].dataset.week,motivo});close();toast("Cuota exentada.");if(await abrirTesoreria(coroPago))renderCobros();}catch(e){errorUI(e);}
  };
}

function labelEstado(e){return ({PAGADA:"Pagada",ADELANTADA:"Adelantada",VENCIDA:"Vencida",PARCIAL:"Abono parcial",FUTURA:"Próxima",PENDIENTE:"Pendiente",EXENTA:"Exenta"}[e]||e);}
function estadoCls(e){return ["PAGADA","ADELANTADA","EXENTA"].includes(e)?"green":e==="VENCIDA"?"red":["PARCIAL","PENDIENTE","FUTURA"].includes(e)?"orange":"gray";}

function renderIntegrantes(){const s=tesSeccion();s.innerHTML=`<div class="tes-app">${topbar("Integrantes y adeudos",tesData.nombreCoro)}<div class="tes-section"><input class="tes-search" data-search placeholder="Buscar integrante…"><div class="tes-list" data-list></div></div></div>`;bindBack(renderDashboard);const draw=q=>{s.querySelector("[data-list]").innerHTML=filterMembers(q).map(m=>memberCard(m,"cuenta")).join("")||empty("Sin integrantes","");s.querySelectorAll("[data-cuenta]").forEach(b=>b.addEventListener("click",()=>renderCuenta(b.dataset.cuenta)));};draw("");s.querySelector("[data-search]").addEventListener("input",e=>draw(e.target.value));}

async function renderCuenta(idMiembro){
  try{loading("Cargando estado de cuenta…");const d=await api("tesoreriaEstadoCuenta",{idCoro:tesIdCoro,idMiembro});const r=d.resumen||{};const s=tesSeccion();s.innerHTML=`<div class="tes-app">${topbar(d.miembro.nombre,d.miembro.funcion||"Estado de cuenta")}<div class="tes-account-kpis"><div class="tes-account-kpi"><span>Total aportado</span><strong>${money(r.totalAportado)}</strong></div><div class="tes-account-kpi"><span>Saldo pendiente</span><strong>${money(r.saldoPendiente)}</strong></div><div class="tes-account-kpi"><span>Semanas pagadas</span><strong>${r.semanasPagadas||0}</strong></div><div class="tes-account-kpi"><span>Semanas pendientes</span><strong>${r.semanasPendientes||0}</strong></div><div class="tes-account-kpi"><span>Adelantadas</span><strong>${r.semanasAdelantadas||0}</strong></div></div><div class="tes-section"><div class="tes-section-head"><div><h3>Semanas</h3><p>${d.miembro.activo?"Historial y próximas cuotas.":"Integrante dado de baja. Conserva historial y ya no genera cuotas nuevas."}</p></div></div><div class="tes-week-list">${(d.semanas||[]).slice().reverse().map(w=>`<div class="tes-week"><span class="tes-week-date">${dateLabel(w.semana)}</span><div><span class="tes-status tes-status-${estadoCls(w.estado)}">${h(labelEstado(w.estado))}</span>${w.motivoExencion?`<small> · ${h(w.motivoExencion)}</small>`:""}</div><span class="tes-week-money">${w.exenta?"—":money(w.aplicado||0)}</span></div>`).join("")}</div></div><div class="tes-section"><div class="tes-section-head"><div><h3>Pagos registrados</h3><p>Los pagos cancelados no se cuentan en este resumen.</p></div></div><div class="tes-mov-list">${(d.pagos||[]).map(p=>`<div class="tes-mov"><span class="tes-mov-fecha">${dateLabel(p.fecha)}</span><div class="tes-mov-main"><strong>Pago de cuota · ${h(p.idPago||"")}</strong><small>${h(p.estado||"")} · ${h(p.observaciones||p.usuario||"")}</small>${String(p.estado||"").toUpperCase()!=="CANCELADO"?`<button class="tes-secondary" type="button" data-recibo="${h(p.idPago)}">Comprobante</button>`:""}</div><span class="tes-mov-importe tes-entrada">+${money(p.importe)}</span></div>`).join("")||empty("Sin pagos registrados","")}</div></div></div>`;bindBack(renderIntegrantes);s.querySelectorAll("[data-recibo]").forEach(b=>b.onclick=()=>reciboPago(d,d.pagos.find(p=>p.idPago===b.dataset.recibo)));
  }catch(e){errorUI(e);if(await abrirTesoreria(tesIdCoro))renderIntegrantes();}
}

function renderMovimiento(){
  if(!tesData.permisos.operar)return toast("Tu perfil es de consulta y no puede registrar movimientos.","error");const s=tesSeccion();tesTipoMovimiento="ENTRADA";const movimientoKey=uuid();
  const catsIngreso=["Donación","Aportación extraordinaria","Cooperación especial","Otro ingreso"],catsGasto=["Compra de instrumentos","Mantenimiento de instrumentos","Material musical","Convivio","Transporte","Otro gasto"];
  const cats=()=>tesTipoMovimiento==="ENTRADA"?catsIngreso:catsGasto;
  const drawCats=()=>{const sel=s.querySelector("[data-cat]");if(sel)sel.innerHTML=cats().map(x=>`<option>${h(x)}</option>`).join("");};
  s.innerHTML=`<div class="tes-app">${topbar("Registrar ingreso o gasto",tesData.nombreCoro)}<div class="tes-section"><div class="tes-toggle"><button type="button" data-tipo="ENTRADA" class="activo">Ingreso</button><button type="button" data-tipo="SALIDA">Gasto</button></div><div class="tes-grid-2"><label class="tes-field"><span>Concepto</span><input data-concepto placeholder="Ej. Donación de familia"></label><label class="tes-field"><span>Importe</span><input data-importe type="number" min="0.01" step="0.01" inputmode="decimal" placeholder="0.00"></label></div><div class="tes-grid-2"><label class="tes-field"><span>Categoría</span><select data-cat></select></label><label class="tes-field"><span>Fecha</span><input data-fecha type="date" value="${todayIso()}"></label></div><label class="tes-field"><span>Observaciones <small>(opcional)</small></span><textarea data-obs placeholder="Algún detalle útil"></textarea></label><label class="tes-field"><span>Foto del comprobante <small>(opcional, máx. 1.5 MB)</small></span><input data-file type="file" accept="image/png,image/jpeg,image/webp" capture="environment"></label><button class="tes-primary" type="button" data-save style="width:100%">Guardar ingreso</button></div></div>`;bindBack(renderDashboard);drawCats();
  s.querySelectorAll("[data-tipo]").forEach(b=>b.onclick=()=>{tesTipoMovimiento=b.dataset.tipo;s.querySelectorAll("[data-tipo]").forEach(x=>x.classList.toggle("activo",x===b));drawCats();s.querySelector("[data-save]").textContent=tesTipoMovimiento==="SALIDA"?"Guardar gasto":"Guardar ingreso";});
  s.querySelector("[data-save]").onclick=async()=>{const btn=s.querySelector("[data-save]");const importe=Number(s.querySelector("[data-importe]").value||0),concepto=s.querySelector("[data-concepto]").value.trim();if(!concepto||importe<=0)return toast("Escribe concepto e importe.","error");let comprobante=null;const file=s.querySelector("[data-file]").files?.[0];if(file){if(file.size>1500000)return toast("La foto pesa más de 1.5 MB.","error");comprobante={nombre:file.name,dataUrl:await readFile(file)};}const mov={idCoro:tesIdCoro,tipo:tesTipoMovimiento,categoria:s.querySelector("[data-cat]").value,concepto,importe,fecha:s.querySelector("[data-fecha]").value,observaciones:s.querySelector("[data-obs]").value.trim(),comprobante,claveIdempotencia:movimientoKey};btn.disabled=true;btn.textContent="Guardando…";try{let r;try{r=await api("tesoreriaRegistrarMovimiento",{movimiento:mov});}catch(e){if(e.data?.codigo==="SALDO_INSUFICIENTE"||e.data?.requiereConfirmacion){const ok=confirm(`Este gasto (${money(importe)}) supera el saldo disponible (${money(e.data.saldoDisponible)}). ¿Deseas registrarlo de todos modos?`);if(!ok)throw new Error("Registro cancelado.");mov.confirmarSaldoInsuficiente=true;r=await api("tesoreriaRegistrarMovimiento",{movimiento:mov});}else throw e;}toast(r.mensaje||"Movimiento guardado.");await abrirTesoreria(tesIdCoro);}catch(e){errorUI(e);btn.disabled=false;btn.textContent=tesTipoMovimiento==="SALIDA"?"Guardar gasto":"Guardar ingreso";}};
}
function readFile(file){return new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=()=>rej(new Error("No se pudo leer la imagen."));fr.readAsDataURL(file);});}

function periodRange(){const now=new Date();let desde,hasta=new Date(now.getFullYear(),now.getMonth(),now.getDate());if(tesFiltroMov==="SEMANA"){const day=now.getDay(),diff=day===0?-6:1-day;desde=new Date(now);desde.setDate(now.getDate()+diff);}else if(tesFiltroMov==="MES")desde=new Date(now.getFullYear(),now.getMonth(),1);else if(tesFiltroMov==="ANO")desde=new Date(now.getFullYear(),0,1);else return {desde:tesFiltroCustom.desde||"0000-01-01",hasta:tesFiltroCustom.hasta||"9999-12-31"};return {desde:localIso(desde),hasta:localIso(hasta)};}
function localIso(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function filteredMovs(){const r=periodRange();return (tesData.movimientos||[]).filter(m=>m.fecha>=r.desde&&m.fecha<=r.hasta);}
function renderMovimientos(){
  const s=tesSeccion();s.innerHTML=`<div class="tes-app">${topbar("Movimientos",tesData.nombreCoro)}<div class="tes-section"><div class="tes-section-head"><div><h3>Historial</h3><p>Entradas, salidas, saldo y usuario que registró cada movimiento.</p></div></div><div class="tes-filter">${[["SEMANA","Semana"],["MES","Mes"],["ANO","Año"],["CUSTOM","Periodo"]].map(([v,t])=>`<button type="button" data-period="${v}" class="${tesFiltroMov===v?"activo":""}">${t}</button>`).join("")}</div><div class="tes-custom-period" data-custom ${tesFiltroMov==="CUSTOM"?"":"hidden"}><input type="date" data-desde value="${h(tesFiltroCustom.desde)}"><input type="date" data-hasta value="${h(tesFiltroCustom.hasta)}"></div><div data-resumen class="tes-report-summary"></div><div class="tes-mov-list" data-movs></div><div class="tes-report-actions"><button class="tes-secondary" data-csv type="button">Excel (CSV)</button><button class="tes-secondary" data-share type="button">WhatsApp</button><button class="tes-secondary" data-print type="button">Imprimir</button><button class="tes-secondary" data-pdf type="button">Exportar PDF</button></div></div></div>`;bindBack(renderDashboard);
  const draw=()=>{const list=s.querySelector("[data-movs]");const arr=filteredMovs();const activos=arr.filter(m=>m.estado!=="CANCELADO");const ent=activos.filter(m=>m.tipo==="ENTRADA").reduce((a,m)=>a+Number(m.importe),0),sal=activos.filter(m=>m.tipo==="SALIDA").reduce((a,m)=>a+Number(m.importe),0);s.querySelector("[data-resumen]").innerHTML=`<h3>Resumen · ${h(tesData.nombreCoro)}</h3><p>${h(dateLabel(periodRange().desde))} – ${h(dateLabel(periodRange().hasta))}</p><div class="tes-grid-2"><strong>Ingresos ${money(ent)}</strong><strong>Salidas ${money(sal)}</strong><strong>Resultado ${money(ent-sal)}</strong></div>`;list.innerHTML=arr.map(m=>{const cancel=String(m.estado).toUpperCase()==="CANCELADO";const cls=m.tipo==="ENTRADA"?"tes-entrada":"tes-salida";return `<div class="tes-mov ${cancel?"tes-cancelado":""}" data-mov="${h(m.idMovimiento)}"><span class="tes-mov-fecha">${dateLabel(m.fecha)}</span><div class="tes-mov-main"><strong>${h(m.concepto)}</strong><small>${h(m.categoria)} · ${h(m.usuario||"Sin usuario")}${cancel?` · Cancelado: ${h(m.motivoCancelacion||"")}`:m.revertido?" · Pago revertido":""}${m.comprobanteUrl?` · <a href="${h(m.comprobanteUrl)}" target="_blank" rel="noopener">Comprobante</a>`:""}</small></div><div class="tes-mov-importe ${cls}">${m.tipo==="ENTRADA"?"+":"−"}${money(m.importe)}<span class="tes-mov-saldo">Saldo ${money(m.saldo)}</span></div>${!cancel&&!m.revertido&&tesData.permisos.operar&&["CUOTA","INGRESO","GASTO"].includes(m.clase)?`<div class="tes-mov-tools"><button type="button" data-cancel="${h(m.idMovimiento)}" data-ref="${h(m.idReferencia||"")}" data-cat="${h(m.categoria||"")}">${String(m.categoria).toUpperCase()==="CUOTA"?"Corregir / cancelar pago":"Cancelar movimiento"}</button></div>`:""}</div>`;}).join("")||empty("No hay movimientos en este periodo","");list.querySelectorAll("[data-cancel]").forEach(b=>b.onclick=()=>cancelMov(b));};
  draw();s.querySelectorAll("[data-period]").forEach(b=>b.onclick=()=>{tesFiltroMov=b.dataset.period;s.querySelectorAll("[data-period]").forEach(x=>x.classList.toggle("activo",x===b));s.querySelector("[data-custom]").hidden=tesFiltroMov!=="CUSTOM";draw();});s.querySelector("[data-desde]")?.addEventListener("change",e=>{tesFiltroCustom.desde=e.target.value;draw();});s.querySelector("[data-hasta]")?.addEventListener("change",e=>{tesFiltroCustom.hasta=e.target.value;draw();});
  s.querySelector("[data-csv]").onclick=exportMovs;s.querySelector("[data-share]").onclick=shareSummary;s.querySelector("[data-print]").onclick=()=>window.print();s.querySelector("[data-pdf]").onclick=()=>{toast("En la ventana de impresión elige “Guardar como PDF”.");setTimeout(()=>window.print(),250);};
}
async function cancelMov(btn){const motivo=prompt("Motivo de la corrección o cancelación:","");if(!motivo)return;try{if(String(btn.dataset.cat).toUpperCase()==="CUOTA")await api("tesoreriaCancelarPago",{idCoro:tesIdCoro,idPago:btn.dataset.ref,motivo});else await api("tesoreriaCancelarMovimiento",{idCoro:tesIdCoro,idMovimiento:btn.dataset.cancel,motivo});toast("Registro cancelado; el historial se conserva.");if(await abrirTesoreria(tesIdCoro))renderMovimientos();}catch(e){errorUI(e);}}
function shareSummary(){const k=tesData.indicadores||{},r=periodRange(),arr=filteredMovs().filter(m=>String(m.estado||"").toUpperCase()!=="CANCELADO"),entradas=arr.filter(m=>m.tipo==="ENTRADA").reduce((s,m)=>s+Number(m.importe||0),0),salidas=arr.filter(m=>m.tipo==="SALIDA").reduce((s,m)=>s+Number(m.importe||0),0),txt=`AppCorus · Tesorería\n${tesData.nombreCoro}\nPeriodo: ${dateLabel(r.desde)} a ${dateLabel(r.hasta)}\n\nEntradas del periodo: ${money(entradas)}\nSalidas del periodo: ${money(salidas)}\nResultado del periodo: ${money(entradas-salidas)}\nDinero disponible actual: ${money(k.saldoDisponible)}\nCuotas pendientes actuales: ${money(k.pendiente)}\n\nResumen generado en AppCorus.`;window.open("https://wa.me/?text="+encodeURIComponent(txt),"_blank","noopener");}

function renderConfig(){
  if(!tesData.permisos.configurar)return toast("No tienes permiso para cambiar la configuración.","error");const c=tesData.config||{},s=tesSeccion(),dias=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
  const users=tesData.usuariosFinancieros||[];const members=(tesData.miembros||[]).filter(m=>m.activo||(c.exentosPermanentes||[]).includes(m.idMiembro));const ex=new Set(c.exentosPermanentes||[]);
  s.innerHTML=`<div class="tes-app">${topbar("Configuración de Tesorería",tesData.nombreCoro)}<div class="tes-section"><label class="tes-switch"><div><strong>Activar Tesorería</strong><small>Al desactivarla se conservan todos los datos.</small></div><input data-active type="checkbox" ${c.activo?"checked":""}></label><div class="tes-grid-2"><label class="tes-field"><span>Cuota semanal</span><input data-cuota type="number" min="0" step="0.01" value="${Number(c.cuotaSemanal||0).toFixed(2)}"><small>Si cambia, las semanas anteriores conservan su importe.</small></label><label class="tes-field"><span>Día de cobro</span><select data-dia ${tesData.tieneMovimientos?"disabled":""}>${dias.map((d,i)=>`<option value="${i+1}" ${Number(c.diaCobro)===i+1?"selected":""}>${d}</option>`).join("")}</select></label></div><div class="tes-grid-2"><label class="tes-field"><span>Fecha de inicio</span><input data-inicio type="date" value="${h(c.fechaInicio||todayIso())}" ${tesData.tieneMovimientos?"disabled":""}><small>${tesData.tieneMovimientos?"Bloqueada para proteger el historial.":"Desde cuándo se empiezan a generar cuotas."}</small></label><label class="tes-field"><span>Saldo inicial</span><input data-saldo type="number" step="0.01" value="${Number(c.saldoInicial||0).toFixed(2)}" ${tesData.tieneMovimientos?"disabled":""}><small>${tesData.tieneMovimientos?"Usa un ingreso/gasto de ajuste si necesitas corregirlo.":"Dinero existente al comenzar el control."}</small></label></div><label class="tes-switch"><div><strong>Cuota obligatoria</strong><small>Si es voluntaria, AppCorus muestra pendientes sin tratarlos como adeudos vencidos.</small></div><input data-oblig type="checkbox" ${c.cuotaObligatoria?"checked":""}></label><div class="tes-field"><span>Encargados de Tesorería</span><button class="tes-secondary" type="button" data-responsables>Asignar titular y suplente</button><small>Acceso individual por cuenta de Google.</small></div><label class="tes-switch"><div><strong>Permitir consulta al Coordinador General</strong><small>Solo consulta; no podrá registrar ni modificar movimientos.</small></div><input data-general type="checkbox" ${c.autorizaGeneral?"checked":""}></label><div class="tes-field"><span>Integrantes exentos</span><small>Las exenciones permanentes quedan bloqueadas al existir movimientos, para proteger el historial. Usa Exentar semana.</small><div class="tes-config-exentos">${members.map(m=>`<label class="tes-config-member"><input type="checkbox" data-exento ${tesData.tieneMovimientos?"disabled":""} value="${h(m.idMiembro)}" ${ex.has(m.idMiembro)?"checked":""}><span>${h(m.nombre)} · ${h(m.funcion)}</span></label>`).join("")||"<small>No hay integrantes activos.</small>"}</div></div><button class="tes-primary" type="button" data-save style="width:100%">Guardar configuración</button></div>${tesData.permisos.cargarPruebas?`<div class="tes-section tes-danger-zone"><div class="tes-section-head"><div><h3>Datos de prueba</h3><p>Crea un escenario de cobro completo únicamente si Tesorería todavía no tiene movimientos.</p></div></div><button class="tes-secondary" type="button" data-demo>Cargar escenario de prueba</button></div>`:""}</div>`;bindBack(renderDashboard);
  s.querySelector("[data-responsables]").onclick=()=>renderResponsables(renderConfig);
  s.querySelector("[data-save]").onclick=async()=>{const btn=s.querySelector("[data-save]");btn.disabled=true;btn.textContent="Guardando…";const cfg={idCoro:tesIdCoro,activo:s.querySelector("[data-active]").checked,cuotaSemanal:Number(s.querySelector("[data-cuota]").value||0),diaCobro:Number(s.querySelector("[data-dia]").value||1),fechaInicio:s.querySelector("[data-inicio]").value,saldoInicial:Number(s.querySelector("[data-saldo]").value||0),cuotaObligatoria:s.querySelector("[data-oblig]").checked,tesoreroEmail:c.tesoreroEmail||"",autorizaGeneral:s.querySelector("[data-general]").checked,exentosPermanentes:[...s.querySelectorAll("[data-exento]:checked")].map(x=>x.value)};try{const r=await api("tesoreriaGuardarConfig",{config:cfg});toast(r.mensaje||"Configuración guardada.");await abrirTesoreria(tesIdCoro);}catch(e){errorUI(e);btn.disabled=false;btn.textContent="Guardar configuración";}};
  s.querySelector("[data-demo]")?.addEventListener("click",async()=>{if(!confirm("Se cargarán datos ficticios sobre integrantes reales del coro para probar pagos, abonos, adelantos, ingreso y gasto. Solo funciona si Tesorería está vacía. ¿Continuar?"))return;try{const r=await api("tesoreriaCargarDatosPrueba",{idCoro:tesIdCoro});toast(r.mensaje||"Datos cargados.");await abrirTesoreria(tesIdCoro);}catch(e){errorUI(e);}});
}

function patchLoginUI(){
  // V3.8.2.6: ajuste de texto de una sola pasada.
  // Antes se observaba TODO el documento con MutationObserver y el propio
  // ajuste de textContent generaba una nueva mutación, provocando un bucle
  // infinito que congelaba la página en el login.
  document.querySelectorAll('[data-v38-tab="google"]').forEach(b=>{
    if(String(b.textContent||"").trim()!=="Coordinador / Tesorero"){
      b.textContent="Coordinador / Tesorero";
    }
  });
  document.querySelectorAll(".appcorus-v38-google-info strong").forEach(x=>{
    const actual=String(x.textContent||"").trim();
    if(
      actual!=="Coordinadores y tesoreros registrados" &&
      /Coordinadores|Tesoreros|coordinación|Tesorería/i.test(actual)
    ){
      x.textContent="Coordinadores y tesoreros registrados";
    }
  });
}

function patchFrontendRole(){
  const original=window.appCorusV38EsAdmin;
  if(typeof original==="function"&&!original.__tesWrapped){
    const f=function(usuario=window.appCorusUsuarioActual){const perfil=String(usuario?.perfil||"").trim().toUpperCase();const rol=String(usuario?.rol||"").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");return perfil==="TESORERO"||rol==="tesorero"||original(usuario);};f.__tesWrapped=true;window.appCorusV38EsAdmin=f;
    // Re-sincroniza globals si el usuario ya estaba logueado antes de cargar este módulo.
    window.appCorusV38SincronizarGlobals?.();
  }
}

function reciboPago(d,p){if(!p)return;const s=tesSeccion();s.innerHTML=`<div class="tes-app">${topbar("Comprobante de cuota",tesData.nombreCoro)}<div class="tes-section tes-receipt"><h2>AppCorus · ${h(tesData.nombreCoro)}</h2><p>Comprobante interno de pago · No fiscal</p><p>Folio: ${h(p.idPago)}</p><p>Integrante: ${h(d.miembro.nombre)}</p><p>Fecha: ${h(dateLabel(p.fecha))}</p><h3>${money(p.importe)}</h3><p>Registró: ${h(p.usuario||"")}</p><button class="tes-primary tes-report-actions" data-imprimir>Imprimir / guardar PDF</button></div></div>`;bindBack(()=>renderCuenta(d.miembro.idMiembro));s.querySelector("[data-imprimir]").onclick=()=>window.print();}
function norm(v){return String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function csvCell(v){let t=String(v??"");if(/^[\s]*[=+@-]/.test(t)&&!/^[-+]?\d+(\.\d+)?$/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"';}
function exportMovs(){const rows=[["Fecha","Folio","Concepto","Categoría","Entrada","Salida","Saldo","Estado","Usuario","Motivo"],...filteredMovs().map(m=>[m.fecha,m.idMovimiento,m.concepto,m.categoria,m.tipo==="ENTRADA"?m.importe:"",m.tipo==="SALIDA"?m.importe:"",m.saldo,m.revertido?"REVERTIDO":m.estado,m.usuario,m.motivoCancelacion])];downloadBlob(new Blob(["\ufeff"+rows.map(r=>r.map(csvCell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}),`Tesoreria-${tesIdCoro}-${todayIso()}.csv`);}
function renderCobroRapido(){
  if(!tesData?.permisos.operar)return;const s=tesSeccion(),coro=tesIdCoro;
  const semanas=(tesData.miembros||[]).flatMap(m=>(m.obligaciones||[]).filter(w=>w.semana<=todayIso()).map(w=>w.semana));const semana=semanas.sort().at(-1);
  const rows=(tesData.miembros||[]).filter(m=>m.activo).map(m=>({m,w:(m.opcionesCobro||[]).find(w=>w.semana===semana),key:uuid()})).filter(x=>x.w);
  s.innerHTML=`<div class="tes-app">${topbar("Cobro grupal",tesData.nombreCoro)}<div class="tes-section"><h3>Semana ${h(dateLabel(semana))}</h3><p>Marca solo a quienes ya entregaron el dinero. Se cobra el saldo completo de esta semana. Los abonos y adelantos se registran en Cobrar cuota.</p><div class="tes-list">${rows.map((x,i)=>`<label class="tes-check-row tes-quick-row"><input type="checkbox" data-quick="${i}"><strong>${h(x.m.nombre)}</strong><span>${money(x.w.saldo)}</span></label>`).join("")||empty("Sin cuotas por cobrar","No hay saldos de la última semana.")}</div><p data-total aria-live="polite">Total: $0.00</p><button class="tes-primary" data-submit ${rows.length?"":"disabled"}>Registrar seleccionados</button><p data-result role="status"></p></div></div>`;bindBack(renderDashboard);
  const seleccion=()=>[...s.querySelectorAll("[data-quick]:checked:not(:disabled)")].map(b=>({b,...rows[Number(b.dataset.quick)]}));
  const total=()=>{s.querySelector("[data-total]").textContent="Total: "+money(seleccion().reduce((a,x)=>a+Number(x.w.saldo),0));};s.querySelectorAll("[data-quick]").forEach(b=>b.onchange=total);
  const btn=s.querySelector("[data-submit]");btn.onclick=async()=>{const items=seleccion();if(!items.length)return toast("Selecciona al menos un integrante.","error");if(!confirm(`¿Registrar ${items.length} pagos por ${money(items.reduce((a,x)=>a+Number(x.w.saldo),0))}?`))return;btn.disabled=true;const back=s.querySelector("[data-tes-back]");back.disabled=true;const checks=[...s.querySelectorAll("[data-quick]")];const prev=checks.map(b=>b.disabled);checks.forEach(b=>b.disabled=true);let ok=0,errores=[];for(const x of items){try{await api("tesoreriaRegistrarPago",{idCoro:coro,pago:{idMiembro:x.m.idMiembro,fechaPago:todayIso(),aplicaciones:[{semana,importe:x.w.saldo}],claveIdempotencia:x.key}});ok++;x.b.checked=false;x.b.dataset.done="1";}catch(e){errores.push(x.m.nombre+": "+e.message);}if(!s.contains(btn))break;}if(!s.contains(btn))return;checks.forEach((b,i)=>b.disabled=prev[i]||b.dataset.done==="1");s.querySelector("[data-result]").textContent=`${ok} registrados. ${errores.length} no confirmados. ${errores.join(" · ")}`;back.disabled=false;btn.disabled=false;total();if(!errores.length){toast(`${ok} pagos registrados.`);if(await abrirTesoreria(coro))renderCobroRapido();}};
}
function renderResponsables(volver=renderDashboard){
 if(tesData?.versionTesoreria!==TES_VERSION||!tesData?.permisos.configurar)return;const s=tesSeccion(),coro=tesIdCoro,c=tesData.config||{},users=tesData.usuariosFinancieros||[];
 const fields=(key,title,id)=>{const u=users.find(x=>x.idUsuario===id);return `<fieldset class="tes-responsable"><legend>${title}</legend><label class="tes-field"><span>Cuenta existente (opcional)</span><select data-pick="${key}"><option value="">Elegir o escribir correo</option>${users.map(x=>`<option value="${h(x.email)}" ${x.idUsuario===id?"selected":""}>${h(x.nombre)} · ${h(x.email)}</option>`).join("")}</select></label><label class="tes-field"><span>Nombre</span><input data-name="${key}" value="${h(u?.nombre||"")}"></label><label class="tes-field"><span>Correo de Google</span><input type="email" data-email="${key}" value="${h(u?.email||"")}" placeholder="persona@gmail.com"></label><small>Deja el correo vacío para retirar la asignación.</small></fieldset>`;};
 s.innerHTML=`<div class="tes-app">${topbar("Encargados de Tesorería",tesData.nombreCoro)}<div class="tes-section"><p>Asigna a una persona por su correo Google. Si ya tiene cuenta de este coro, conserva su perfil. Si es nueva, tendrá acceso financiero individual.</p>${!c.responsablesGestionados?`<div class="tes-banner">Primera asignación: al guardar se reemplazan los accesos antiguos de tesoreros. Revisa a quién debes conservar.</div>`:""}${fields("titular","Tesorero titular",c.tesoreroId)}${fields("suplente","Tesorero suplente",c.suplenteId)}<button class="tes-primary" type="button" data-save>Guardar encargados</button><p data-message role="status" aria-live="polite"></p></div></div>`;bindBack(volver);
 for(const key of ["titular","suplente"]){s.querySelector(`[data-pick="${key}"]`).onchange=e=>{const u=users.find(x=>x.email===e.target.value);s.querySelector(`[data-name="${key}"]`).value=u?.nombre||"";s.querySelector(`[data-email="${key}"]`).value=u?.email||"";};}
 s.querySelector("[data-save]").onclick=async e=>{const b=e.currentTarget;if(!confirm("¿Actualizar los responsables de este coro?"))return;const responsables={};for(const key of ["titular","suplente"])responsables[key]={nombre:s.querySelector(`[data-name="${key}"]`).value,email:s.querySelector(`[data-email="${key}"]`).value};b.disabled=true;const mensaje=s.querySelector("[data-message]");mensaje.textContent="Guardando…";let guardado=false;
 try{const r=await api("tesoreriaAsignarResponsables",{idCoro:coro,responsables});guardado=true;if(!s.contains(b))return;const d=await api("tesoreriaObtener",{idCoro:coro});if(!s.contains(b))return;tesData=d;tesIdCoro=d.idCoro;renderResponsables(volver);s.querySelector("[data-message]").textContent=r.mensaje||"Encargados guardados.";toast(r.mensaje||"Encargados guardados.");}catch(err){if(s.contains(b)){mensaje.textContent=guardado?"Asignación guardada. No se pudo refrescar; vuelve a abrir Encargados.":err.message;b.disabled=guardado;}}};
}
function renderMetas(){const s=tesSeccion(),metas=tesData.metas||[],operar=tesData.permisos.operar,coro=tesIdCoro;const activas=metas.filter(m=>m.estado==="ACTIVA"),reservado=activas.reduce((a,m)=>a+Number(m.reservado),0),saldo=Number(tesData.indicadores.saldoDisponible||0);
 s.innerHTML=`<div class="tes-app">${topbar("Metas de ahorro",tesData.nombreCoro)}<div class="tes-section"><p>Las reservas son informativas: no generan movimientos ni bloquean gastos.</p><strong>Reservado: ${money(reservado)} · Sin reservar: ${money(saldo-reservado)}</strong>${reservado>saldo?`<div class="tes-banner">Las reservas superan el saldo actual. Ajusta las metas.</div>`:""}${operar?`<button class="tes-primary" data-new>Nueva meta</button>`:""}<div class="tes-list">${metas.map(m=>`<article class="tes-meta"><strong>${h(m.nombre)}</strong><small>${h(m.estado)} · ${money(m.reservado)} de ${money(m.objetivo)}</small><progress max="${Number(m.objetivo)||1}" value="${Number(m.reservado)||0}"></progress>${operar?`<button class="tes-secondary" data-meta="${h(m.id)}">Editar / archivar</button>`:""}</article>`).join("")||empty("Sin metas","Crea un objetivo de ahorro.")}</div><div data-form></div></div></div>`;bindBack(renderDashboard);
 const edit=(m={})=>{const f=s.querySelector("[data-form]");f.innerHTML=`<div class="tes-section"><h3>${m.id?"Editar meta":"Nueva meta"}</h3><label class="tes-field"><span>Nombre</span><input data-n value="${h(m.nombre||"")}"></label><label class="tes-field"><span>Objetivo</span><input data-o type="number" min="0.01" step=".01" value="${m.objetivo||""}"></label><label class="tes-field"><span>Reserva informativa</span><input data-r type="number" min="0" step=".01" value="${m.reservado||0}"></label><label><input data-a type="checkbox" ${m.estado==="ARCHIVADA"?"checked":""}> Archivada</label><button class="tes-primary" data-save>Guardar meta</button><p data-msg role="status"></p></div>`;f.querySelector("[data-save]").onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{await api("tesoreriaGuardarMeta",{idCoro:coro,meta:{id:m.id||"",nombre:f.querySelector("[data-n]").value,objetivo:Number(f.querySelector("[data-o]").value),reservado:Number(f.querySelector("[data-r]").value),estado:f.querySelector("[data-a]").checked?"ARCHIVADA":"ACTIVA"}});if(await abrirTesoreria(coro))renderMetas();}catch(err){f.querySelector("[data-msg]").textContent=err.message;b.disabled=false;}};};s.querySelector("[data-new]")?.addEventListener("click",()=>edit());s.querySelectorAll("[data-meta]").forEach(b=>b.onclick=()=>edit(metas.find(m=>m.id===b.dataset.meta)));
}
function installTreasuryAccess(){
 const base=window.abrirAccesoAdministracion;if(typeof base==="function")window.abrirAccesoAdministracion=function(...args){if(String(tesSesion()?.usuario?.perfil||"").toUpperCase()==="TESORERO")return abrirTesoreria(tesSesion()?.idCoroActual);return base.apply(this,args);};
 const old=window.abrirAdminUsuariosV3819;
 const open=function(...args){const u=tesSesion()?.usuario;if(String(u?.perfil||"").toUpperCase()==="COORDINADOR")return abrirEncargados();return old?.apply(this,args);};
 window.abrirAdminUsuariosV3819=open;window.abrirAdminUsuariosV3818=open;window.abrirAdminEstructuraV3801=open;
 const panel=window.mostrarPanelAdministracion;if(typeof panel==="function")window.mostrarPanelAdministracion=function(...args){panel.apply(this,args);setTimeout(()=>{const b=document.getElementById("btnAdminEstructuraV3801");if(b&&String(tesSesion()?.usuario?.perfil||"").toUpperCase()==="COORDINADOR")b.onclick=e=>{e.preventDefault();e.stopPropagation();open();};},40);};
 const sync=()=>{const perfil=String(tesSesion()?.usuario?.perfil||"").toUpperCase();const nav=document.querySelector(".bottom-nav");if(!nav)return;let b=nav.querySelector("[data-tes-direct]");if(perfil!=="TESORERO"){b?.remove();return;}if(!b){b=document.createElement("button");b.type="button";b.className="nav-item";b.dataset.tesDirect="1";b.innerHTML=`<span aria-hidden="true">💰</span><span>Tesorería</span>`;b.onclick=()=>abrirTesoreria(tesSesion()?.idCoroActual);nav.appendChild(b);}};sync();window.addEventListener("focus",sync);document.addEventListener("click",()=>setTimeout(sync,100));setInterval(sync,2000);
}
window.abrirTesoreria=abrirTesoreria;
function abrirEncargados(){return abrirTesoreria(tesSesion()?.idCoroActual,"encargados",()=>window.mostrarPanelAdministracion?.(tesSesion()?.usuario));}
window.appCorusTesoreria={version:TES_VERSION,abrir:abrirTesoreria,abrirEncargados};
adminPanelEnhance();patchLoginUI();installTreasuryAccess();
console.log("✅ AppCorus V"+TES_VERSION+" · Tesorería V1 cargada");

})();
