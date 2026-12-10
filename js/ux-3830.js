// ======================================================
// APPCORUS V3.8.3.11 · UX SIMPLIFICADA Y ESCALABLE
// Capa no destructiva sobre la base funcional.
// ======================================================
(function appCorusV3830UX(){
  "use strict";

  const VERSION = "3.8.3.11";
  window.APPCORUS_REVISION = VERSION;

  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));
  const texto = value => String(value ?? "").trim();

  // ------------------------------------------------------
  // TOASTS: feedback corto, consistente y no intrusivo.
  // ------------------------------------------------------
  function asegurarToasts(){
    let host = document.getElementById("appCorusToasts");
    if (host) return host;
    host = document.createElement("div");
    host.id = "appCorusToasts";
    host.className = "v3830-toasts";
    host.setAttribute("aria-live", "polite");
    host.setAttribute("aria-atomic", "true");
    document.body.appendChild(host);
    return host;
  }

  window.appCorusToast = function(mensaje, tipo="ok", duracion=2600){
    const limpio = texto(mensaje).replace(/\s+/g," ");
    if (!limpio) return;
    const host = asegurarToasts();
    const toast = document.createElement("div");
    toast.className = `v3830-toast ${tipo}`;
    toast.innerHTML = `<span>${tipo === "error" ? "!" : tipo === "info" ? "i" : "✓"}</span><p></p>`;
    toast.querySelector("p").textContent = limpio;
    host.appendChild(toast);
    requestAnimationFrame(()=>toast.classList.add("visible"));
    setTimeout(()=>{
      toast.classList.remove("visible");
      setTimeout(()=>toast.remove(),220);
    },duracion);
  };

  // Convierte mensajes de éxito nuevos en feedback ligero. El mensaje inline
  // permanece como respaldo de accesibilidad y se compacta visualmente por CSS.
  const observerMensajes = new MutationObserver(registros => {
    for (const registro of registros) {
      for (const nodo of registro.addedNodes) {
        if (!(nodo instanceof Element)) continue;
        const candidatos = nodo.matches?.(".admin-exito") ? [nodo] : $$(".admin-exito", nodo);
        candidatos.forEach(el => {
          if (el.dataset.v3830Toast === "1") return;
          el.dataset.v3830Toast = "1";
          const msg = texto(el.textContent).replace(/^✅\s*/,"");
          if (msg) window.appCorusToast(msg, "ok");
        });
      }
    }
  });
  observerMensajes.observe(document.documentElement,{subtree:true,childList:true});

  // ------------------------------------------------------
  // AYUDA CONTEXTUAL REUTILIZABLE.
  // ------------------------------------------------------
  function ayuda(campo, contenido){
    if (!campo || campo.querySelector(":scope > .v3830-help")) return;
    const label = campo.querySelector(":scope > label");
    if (!label) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "v3830-help";
    btn.setAttribute("aria-label","Ayuda");
    btn.textContent = "?";
    btn.dataset.tip = contenido;
    label.appendChild(btn);
  }

  // ------------------------------------------------------
  // MÁS OPCIONES: lo secundario no ocupa espacio hasta pedirlo.
  // ------------------------------------------------------
  function envolverOpcionales(form, elementos, titulo="Más opciones"){
    const validos = elementos.filter(Boolean).filter(el=>!el.closest(".v3830-more"));
    if (!form || !validos.length) return;
    const details = document.createElement("details");
    details.className = "v3830-more";
    details.innerHTML = `<summary>＋ ${titulo}</summary><div class="v3830-more-body"></div>`;
    const primero = validos[0];
    primero.parentElement.insertBefore(details, primero);
    const body = $(".v3830-more-body", details);
    validos.forEach(el=>body.appendChild(el));
  }

  // ------------------------------------------------------
  // EVENTOS / ACTIVIDADES: ayudas y opciones secundarias.
  // ------------------------------------------------------
  function mejorarFormularioEvento(){
    const form = document.getElementById("formNuevoEvento") || document.getElementById("formEditarEvento");
    if (!form || form.dataset.v3830 === "1") return;
    form.dataset.v3830 = "1";

    const esEdicion = form.id === "formEditarEvento";
    const prefijo = esEdicion ? "editarEvento" : "evento";
    const tiempo = document.getElementById(prefijo+"TiempoLiturgico");
    const coro = document.getElementById(prefijo+"CoroAsignado");
    const referencia = document.getElementById(prefijo+"Referencia")?.closest(".admin-form-campo");
    const activo = document.getElementById(prefijo+"Activo")?.closest(".admin-form-activo");
    const lugar = document.getElementById(prefijo+"Lugar");

    ayuda(tiempo?.closest(".admin-form-campo"),
      "Este dato se reutiliza para sugerir los cantos del esquema. No tendrás que capturarlo otra vez.");
    ayuda(coro?.closest(".admin-form-campo"),
      "Define qué coro preparará la celebración cuando el evento sea global.");
    envolverOpcionales(form,[referencia,activo],"Notas y visibilidad");

    if (lugar && !lugar.parentElement.querySelector(".v3830-inline-add")) {
      const boton = document.createElement("button");
      boton.type="button";
      boton.className="v3830-inline-add";
      boton.textContent="＋ Agregar ubicación";
      boton.addEventListener("click",()=>{
        lugar.value="__NUEVO_LUGAR__";
        lugar.dispatchEvent(new Event("change",{bubbles:true}));
      });
      lugar.insertAdjacentElement("afterend",boton);
    }
  }

  // ------------------------------------------------------
  // MIEMBROS: lista primero; alta rápida bajo + Agregar.
  // ------------------------------------------------------
  function mejorarMiembros(){
    const pantalla = $("#administracion .appcorus-v38-miembros");
    const form = document.getElementById("v38MiembroForm");
    if (!pantalla || !form || form.dataset.v3830 === "1") return;
    form.dataset.v3830="1";

    const grid = $(".appcorus-v38-member-grid", pantalla);
    if (!grid) return;
    grid.classList.add("v3830-member-grid");

    // El formulario se abre sólo cuando se necesita.
    const tituloLista = $(".appcorus-v38-member-title", grid);
    if (tituloLista && !document.getElementById("v3830AddMember")) {
      const boton = document.createElement("button");
      boton.id="v3830AddMember";
      boton.type="button";
      boton.className="v3830-add-primary";
      boton.textContent="＋ Agregar miembro";
      tituloLista.appendChild(boton);
      boton.addEventListener("click",()=>{
        form.hidden=false;
        form.classList.add("v3830-open");
        document.getElementById("v38MNombre")?.focus();
        form.scrollIntoView({behavior:"smooth",block:"nearest"});
      });
    }

    form.hidden=true;
    const h3 = $("h3",form);
    if (h3) h3.textContent="Nuevo miembro";
    const submit = $("button[type='submit']",form);
    if (submit) submit.textContent="Agregar miembro";

    // Notas es secundaria.
    const notas = document.getElementById("v38MObs")?.closest("label");
    envolverOpcionales(form,[notas],"Agregar notas");

    if (!form.querySelector(".v3830-form-cancel")) {
      const cancelar = document.createElement("button");
      cancelar.type="button";
      cancelar.className="v3830-form-cancel";
      cancelar.textContent="Cancelar";
      cancelar.addEventListener("click",()=>{
        form.reset();
        form.hidden=true;
        form.classList.remove("v3830-open");
      });
      submit?.insertAdjacentElement("beforebegin",cancelar);
    }

    // Tras alta correcta volvemos a la lista sin dejar el formulario abierto.
    const msg = document.getElementById("v38MiembrosMensaje");
    if (msg && !msg.dataset.v3830Observe) {
      msg.dataset.v3830Observe="1";
      new MutationObserver(()=>{
        if (msg.querySelector(".admin-exito")) {
          form.hidden=true;
          form.classList.remove("v3830-open");
        }
      }).observe(msg,{childList:true,subtree:true});
    }
  }

  // ------------------------------------------------------
  // CANTORAL: búsqueda siempre visible, filtros bajo demanda.
  // ------------------------------------------------------
  function mejorarFiltrosCantoral(){
    const panel = document.getElementById("cantoralPanelIndice");
    const filtros = $(".cantoral-accesos",panel||document);
    if (!panel || !filtros || filtros.dataset.v3830 === "1") return;
    filtros.dataset.v3830="1";
    filtros.hidden=true;
    filtros.classList.add("v3830-filters-panel");

    const buscador = $(".cantoral-buscador",panel);
    if (!buscador) return;
    const fila = document.createElement("div");
    fila.className="v3830-search-actions";
    const boton=document.createElement("button");
    boton.type="button";
    boton.className="v3830-filter-toggle";
    boton.innerHTML="⚙ Filtros <span></span>";
    fila.appendChild(boton);
    buscador.insertAdjacentElement("afterend",fila);

    const actualizarConteo=()=>{
      const tiempo=document.getElementById("cantoralTiempo")?.value;
      const momento=document.getElementById("cantoralMomento")?.value;
      const n=[tiempo,momento].filter(Boolean).length;
      const badge=$("span",boton);
      if(badge){badge.textContent=n?String(n):"";badge.hidden=!n;}
      boton.classList.toggle("activo",!filtros.hidden||n>0);
    };
    boton.addEventListener("click",()=>{
      filtros.hidden=!filtros.hidden;
      boton.setAttribute("aria-expanded",String(!filtros.hidden));
      actualizarConteo();
    });
    ["cantoralTiempo","cantoralMomento"].forEach(id=>document.getElementById(id)?.addEventListener("change",actualizarConteo));
    actualizarConteo();
  }

  // ------------------------------------------------------
  // ADMIN: contexto y orientación sin saturar.
  // ------------------------------------------------------
  function mejorarPanelAdmin(){
    const panel = $("#administracion .admin-panel");
    const opciones = $(".admin-opciones",panel||document);
    if (!panel || !opciones || panel.dataset.v3830 === "1") return;
    panel.dataset.v3830="1";

    if (!panel.querySelector(".v3830-admin-intro")) {
      const intro=document.createElement("div");
      intro.className="v3830-admin-intro";
      intro.innerHTML=`<div><span>ADMINISTRACIÓN</span><strong>¿Qué quieres hacer?</strong><small>AppCorus sólo muestra las herramientas disponibles para tu perfil.</small></div>`;
      opciones.insertAdjacentElement("beforebegin",intro);
    }
    $$(".admin-card",opciones).forEach(btn=>btn.classList.add("v3830-action-card"));
  }

  // ------------------------------------------------------
  // ESQUEMAS: dejar visible el contexto que AppCorus ya conoce.
  // ------------------------------------------------------
  function mejorarFormularioEsquema(){
    const form = document.getElementById("formNuevoEsquema") || document.getElementById("formEditarEsquema");
    if (!form || form.dataset.v3830 === "1") return;
    form.dataset.v3830="1";
    const celebracion=document.getElementById("nuevoEsquemaCelebracion") || document.getElementById("editarEsquemaCelebracion");
    if (celebracion) {
      const campo=celebracion.closest(".admin-form-campo") || celebracion.parentElement;
      ayuda(campo,"Al elegir la celebración, AppCorus reutiliza su fecha y tiempo litúrgico para ayudarte a escoger el repertorio.");
    }
  }

  // ------------------------------------------------------
  // CONTEXTO: recordar última sección pública durante la sesión.
  // No sobreescribe deep links ni fuerza Administración.
  // ------------------------------------------------------
  const baseMostrar = window.mostrarSeccion;
  if (typeof baseMostrar === "function" && !baseMostrar.__v3830) {
    const envuelta=function(id){
      const resultado=baseMostrar.apply(this,arguments);
      if (["inicio","esquemas","afinador","ensayos","cantos"].includes(id)) {
        try{sessionStorage.setItem("appcorus-seccion",id);}catch(_){ }
      }
      setTimeout(mejorarTodo,0);
      return resultado;
    };
    envuelta.__v3830=true;
    window.mostrarSeccion=envuelta;
  }

  // ------------------------------------------------------
  // + AGREGAR UNIVERSAL: normaliza el lenguaje visual.
  // ------------------------------------------------------
  function normalizarBotonesAgregar(){
    $$('button').forEach(btn=>{
      if (btn.dataset.v3830Label === "1") return;
      const t=texto(btn.textContent);
      if (!t) return;
      if (/^(agregar|añadir)\b/i.test(t) && !/^[＋+]/.test(t)) {
        btn.dataset.v3830Label="1";
        btn.textContent="＋ "+t;
      }
    });
  }

  // ------------------------------------------------------
  // UNA SOLA ACCIÓN PRIMARIA: marca semántica para CSS.
  // ------------------------------------------------------
  function normalizarAccionesForm(){
    $$('form').forEach(form=>{
      if(form.dataset.v3830Actions==="1") return;
      form.dataset.v3830Actions="1";
      const submits=$$('button[type="submit"],input[type="submit"]',form);
      if(submits.length) submits[0].classList.add("v3830-primary-action");
    });
  }

  function mejorarTodo(){
    mejorarFormularioEvento();
    mejorarMiembros();
    mejorarFiltrosCantoral();
    mejorarPanelAdmin();
    mejorarFormularioEsquema();
    normalizarBotonesAgregar();
    normalizarAccionesForm();
  }

  // Las vistas de Administración se renderizan dinámicamente.
  const observerUI = new MutationObserver(()=>{
    clearTimeout(observerUI.__timer);
    observerUI.__timer=setTimeout(mejorarTodo,30);
  });
  observerUI.observe(document.body,{childList:true,subtree:true});

  document.addEventListener("DOMContentLoaded",mejorarTodo,{once:true});
  mejorarTodo();

  // En una recarga dentro de la misma sesión conservamos la sección pública.
  // Deep links del Cantoral tienen prioridad y Administración nunca se restaura sola.
  window.addEventListener("load",()=>{
    setTimeout(()=>{
      try{
        const params=new URLSearchParams(location.search);
        if(params.get("canto")||location.hash)return;
        const ultima=sessionStorage.getItem("appcorus-seccion");
        if(ultima && ultima!=="inicio" && document.getElementById(ultima)) window.mostrarSeccion?.(ultima);
      }catch(_){ }
    },500);
  },{once:true});

  console.log("✅ AppCorus V"+VERSION+" · UX simplificada y escalable activa");
})();
