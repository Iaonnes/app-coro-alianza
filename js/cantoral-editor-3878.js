/* Editor de presentación: conserva el textarea original y sus validaciones.
 * No escribe datos ni llama al backend. El formulario existente guarda la letra.
 */
(() => {
  'use strict';
  function button(label, action) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
    b.addEventListener('click', action); return b;
  }
  function enhanceEditor(area) {
    if (area.closest('.ac-music-editor')) return;
    const shell = document.createElement('div'); shell.className = 'ac-music-editor';
    const bar = document.createElement('div'); bar.className = 'ac-music-toolbar';
    const preview = document.createElement('pre'); preview.className = 'ac-music-preview';
    preview.setAttribute('aria-label','Vista previa de letra y acordes');
    const panel = document.createElement('div'); panel.className = 'ac-music-panels';
    const note = document.createElement('small'); note.textContent = 'Conserva los espacios y saltos de línea. Desliza horizontalmente para consultar líneas largas. Los cantos históricos conservan su PDF original.';
    area.before(shell); shell.append(bar,panel,note); panel.append(area,preview);
    area.wrap = 'off'; area.spellcheck = false;
    const sync = () => { preview.textContent = area.value.trim(); };
    area.addEventListener('input',sync); sync();
    let size = 16;
    const zoom = delta => { size = Math.max(12,Math.min(24,size+delta)); shell.style.setProperty('--ac-music-size',size+'px'); };
    const mode = button('Vista previa', () => { const active = shell.classList.toggle('ac-preview-only'); mode.textContent = active ? 'Editar' : 'Vista previa'; if (!active) area.focus(); });
    const expand = button('Pantalla completa', () => { const active = shell.classList.toggle('ac-editor-expanded'); expand.textContent = active ? 'Cerrar pantalla completa' : 'Pantalla completa'; });
    bar.append(mode,button('A−',()=>zoom(-1)),button('A+',()=>zoom(1)),expand);
    shell.addEventListener('keydown', e => { if(e.key==='Escape' && shell.classList.contains('ac-editor-expanded')) { e.preventDefault(); expand.click(); expand.focus(); } });
    // Si el formulario se rellena después de crearse, sincronizar al entrar al editor.
    area.addEventListener('focus',sync); mode.addEventListener('click',sync); expand.addEventListener('click',sync);
  }
  function enhanceViewer() {
    const actions = document.querySelector('#cantoralVisor .cantoral-acciones-canto');
    if (!actions) return;
    // Editar permanece visible; solo agrupamos acciones secundarias ya autorizadas.
    const admin = [...actions.querySelectorAll(':scope > button')].filter(b => /Nuevo canto|Eliminar|Restaurar original/.test(b.textContent));
    if (!admin.length) return;
    let menu = actions.querySelector('.ac-music-admin');
    if (!menu) { menu = document.createElement('details'); menu.className='ac-music-admin'; const summary=document.createElement('summary'); summary.textContent='Más opciones'; menu.append(summary); actions.append(menu); }
    admin.forEach(b=>menu.append(b));
  }
  function scan() { const area=document.getElementById('adminCantoLetra'); if(area) enhanceEditor(area); enhanceViewer(); }
  // Solo observar inserciones: no modificar atributos ni interceptar el guardado.
  let queued=false;
  new MutationObserver(()=>{ if(!queued){queued=true; requestAnimationFrame(()=>{queued=false;scan();});} }).observe(document.body,{childList:true,subtree:true});
  scan();
})();
