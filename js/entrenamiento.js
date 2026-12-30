// AppCorus V3.9.7.0 · Entrenamiento en Biblioteca
(function (root) {
  "use strict";

  const R=root.AppCorusRetos, A=root.AppCorusAudio3960, topics=root.AppCorusExplora3961?.TOPICS;
  if(!R||!topics)return;
  const modes={
    ear:["Oído","Intervalos, acordes y melodías","M4 13v-2a8 8 0 1 1 16 0v6a2 2 0 0 1-2 2h-2v-8h4M4 11h4v8H6a2 2 0 0 1-2-2z"],
    rhythm:["Ritmo","Pulso, figuras y silencios","M2 12h4l3-8 5 16 3-8h5"],
    read:["Lectura","Pentagrama, cifrado y cuerdas","M3 5h18M3 9h18M3 13h18M3 17h18M14 15V3M14 15a3 2 0 1 1-6 0 3 2 0 1 1 6 0"],
    build:["Construcción","Escalas, acordes y trastes","M3 4h18v16H3zM9 13v7m6-7v7M8 4h2v9H8zM14 4h2v9h-2z"],
    voice:["Afinación","Canta con el micrófono","M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8"],
    free:["Práctica libre","Combina tus temas","M3 6h6m4 0h8M3 12h12m4 0h2M3 18h3m4 0h11M9 4v4m6 2v4M6 16v4"]
  };
  const icon=path=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const pct=(n,d)=>d?Math.round(n*100/d)+"%":"Sin intentos";
  const btn=(action,text,style="",attrs="")=>`<button type="button" data-go="${action}" class="${style}" ${attrs}>${text}</button>`;
  const art=`<svg class="et-art" viewBox="0 0 168 132" fill="none" aria-hidden="true">
    ${[0,1,2,3,4].map(i=>`<path d="M0 ${87+i*9} C68 ${104+i*9} 87 ${5+i*9} 179 ${29+i*9}" stroke="#f6d287" stroke-width="1" opacity=".56"/>`).join("")}
    <g transform="translate(44 41) rotate(-13)" fill="#fff2ca"><path d="M0 58V9l59-9v50h-4V11L4 19v39z"/>
    <ellipse cx="-6" cy="58" rx="11" ry="8"/><ellipse cx="49" cy="50" rx="11" ry="8"/></g>
    <path d="M130 17v16m-8-8h16M28 44v10m-5-5h10" stroke="#ffe4a7" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  function staff(positions){
    const notes=positions.map((p,i)=>{
      const x=64+(i+1)*204/(positions.length+1),h=96-p*7,down=p>=6;
      return `${p===0?`<path d="M${x-14} 96h28" stroke="currentColor" stroke-width="1.5"/>`:""}
        <ellipse cx="${x}" cy="${h}" rx="9" ry="6.4" transform="rotate(-18 ${x} ${h})" fill="currentColor"/>
        <path d="M${x+(down?-8:8)} ${h}v${down?34:-34}" stroke="currentColor" stroke-width="2.1"/>`;
    }).join("");
    return `<svg class="et-staff" viewBox="0 0 280 120" role="img" aria-label="Clave de Sol. ${positions.map(p=>p===0?"Línea adicional inferior":p===1?"Debajo de la primera línea":p%2?"Espacio "+((p-1)/2):"Línea "+p/2).join(", ")}">
      ${[0,1,2,3,4].map(i=>`<path d="M6 ${26+14*i}H274" stroke="currentColor"/>`).join("")}
      <text x="14" y="83" class="et-clef" fill="currentColor">𝄞</text>${notes}</svg>`;
  }
  function board({count,string,fret}){
    const first=Math.max(0,Math.min(7,fret-4));
    return `<svg class="et-board" viewBox="0 0 280 112" role="img" aria-label="Posición ${string}, traste ${fret}">
      <rect x="25" y="7" width="251" height="78" rx="6" fill="#f5ebdd"/>
      ${Array.from({length:6},(_,i)=>`<path d="M${66+i*42} 7v78" stroke="#b29372" stroke-width="${i===0&&!first?4:1}"/><text x="${45+i*42}" y="103">${first+i}</text>`).join("")}
      ${Array.from({length:count},(_,i)=>`<text x="10" y="${17+65*i/(count-1)}">${i+1}</text><path d="M25 ${13+65*i/(count-1)}H276" stroke="#816e62" stroke-width="${.9+i*.28}"/>`).join("")}
      <circle cx="${45+42*(fret-first)}" cy="${13+65*(string-1)/(count-1)}" r="7" fill="#9a1837"/></svg>`;
  }
  function profile(){
    let session;
    try{session=root.appCorusV38LeerSesion?.()}catch(_){}
    const u=session?.usuario;
    if(!u)return "local";
    const user=u.idUsuario||u.idMiembro||u.idIntegrante||u.email||u.correo||u.nombre;
    if(!user)return null;
    // El identificador evita guardar el correo o las credenciales junto al historial.
    let id=2166136261;
    for(const c of JSON.stringify([session.idCoroActual||u.idCoro,String(user).trim().toLowerCase()]))
      id=Math.imul(id^c.charCodeAt(0),16777619);
    return (id>>>0).toString(36);
  }
  function history(){
    const who=profile(),key=`appcorus_practica_v1_${who}`;
    let data={stats:{},sessions:[],metrics:{}},local=!!who;
    try{
      const saved=local&&JSON.parse(root.localStorage.getItem(key));
      if(saved?.stats&&saved.metrics&&Array.isArray(saved.sessions))data=saved;
    }catch(_){local=false}
    return {data,label:()=>local?"Progreso guardado en este navegador.":"El progreso solo durará esta sesión.",
      write(){
        if(!local||who!==profile()){local=false;return}
        try{root.localStorage.setItem(key,JSON.stringify(data))}catch(_){local=false}
      }};
  }
  const topicTitle=key=>topics.find(t=>t.id===key).title;
  let cancelMedia=()=>{};
  function stop(){
    cancelMedia();
    cancelMedia=()=>{};
    A.stop();
  }
  root.addEventListener("pagehide",stop);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});

  function mount(host,options={}) {

    stop();
    const store=history(), {stats,metrics,sessions}=store.data;
    let mode,rounds,index,spec,q,level,answers,heard,results,graded,locked;
    let register=0, selection=[], count=5;
    const $=s=>host.querySelector(s);
    const button=id=>$(`[data-go="${id}"]`);
    const on=(id,cb)=>{const b=button(id);if(b)b.onclick=cb};
    const pending=()=>R.plan("review",stats);
    const total=()=>Object.values(stats).reduce((s,x)=>({n:s.n+x.n,ok:s.ok+x.ok}),{n:0,ok:0});
    function screen(html,scroll=true) {
      stop();
      host.innerHTML=`<section class="et" aria-label="Entrenamiento musical">${html}</section>`;
      const heading=$("h3");
      if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
      if(scroll)host.scrollIntoView({block:"start",behavior:"instant"});
      on("home",()=>home(true));
    }
    const bar=title=>`<div class="et-line">${btn("home","‹ Entrenamiento","et-link")}<span>${title}</span></div>`;
    function home(scroll=false){
      const p=total(),miss=pending().length;
      screen(`<div class="et-line"><h3>Entrenamiento</h3>${btn("stats","Mi progreso","et-link")}</div>
        <div class="et-hero">
          ${art}<div class="et-eyebrow">8 retos · 8 temas</div>
          <h4>Desafío musical</h4><p>Lee, escucha y construye música en una sola sesión.</p>
          ${btn("mixed","Comenzar desafío &nbsp; →","et-start")}
        </div>
        ${miss?btn("review",`<span>Reforzar mis errores</span><span>${miss} pendiente${miss===1?"":"s"} ›</span>`,"et-review"):""}
        <h4>Practica a tu manera</h4>
        <div class="et-modes">${Object.entries(modes).map(([key,[title,sub,path]])=>btn(key,
          `<span class="et-icon">${icon(path)}</span><span><b>${title}</b><small>${sub}</small></span>`,"et-mode")).join("")}</div>
        <div class="et-end">${btn("prep","Preparación vocal &nbsp; ›","et-link")}<small>${p.n?`${p.ok} de ${p.n} al primer intento`:"Respiración y calentamiento"}</small></div>`,scroll);
      on("stats",progress);
      on("prep",()=>{stop();options.prepare()});
      for(const k of ["mixed","review",...Object.keys(modes)])on(k,()=>k==="free"?free():start(k));
    }
    function free(){
      screen(`${bar("Práctica libre")}<h3>Elige qué practicar</h3>
        <div class="et-picks">${topics.map(t=>btn(t.id,esc(t.title),"",`aria-pressed="${selection.includes(t.id)}"`)).join("")}</div>
        <h4>Retos por sesión</h4><div class="et-row">${[5,8,12].map(n=>btn(n,n,"",`aria-pressed="${n===count}"`)).join("")}</div>
        ${btn("begin","Comenzar práctica","et-primary",selection.length?"":"disabled")}`);
      for(const t of topics)on(t.id,()=>{
        selection=selection.includes(t.id)?selection.filter(x=>x!==t.id):[...selection,t.id];
        button(t.id).setAttribute("aria-pressed",String(selection.includes(t.id)));
        button("begin").disabled=!selection.length;
      });
      for(const n of [5,8,12])on(n,()=>{
        count=n;
        for(const b of [5,8,12])button(b).setAttribute("aria-pressed",String(count===b));
      });
      on("begin",()=>start("free"));
    }
    function progress(){
      const {ok,n}=total(),miss=pending();
      screen(`${bar("Resultados")}<h3>Mi progreso</h3>
        <div class="et-inset"><b>${n?`${ok} de ${n} al primer intento · ${pct(ok,n)}`:"Aún no hay respuestas"}</b>
        <p>${Object.keys(stats).length} de 29 actividades practicadas. ${store.label()}</p></div>
        <div class="et-stats">${topics.map(t=>{
          const values=t.concepts.map((c,i)=>R.progress(stats,t.id+"."+i));
          const attempts=values.reduce((sum,x)=>sum+x.n,0),right=values.reduce((sum,x)=>sum+x.ok,0);
          return `<div><div class="et-line"><b>${esc(t.title)}</b><small>${attempts?`${right}/${attempts} · ${pct(right,attempts)}`:"Sin intentos"}</small></div>
            <progress max="${attempts||1}" value="${right}"></progress></div>`;
        }).join("")}</div>
        ${["rhythm","voice"].filter(k=>metrics[k]).map(k=>`<p>${k==="rhythm"?"Golpes a tiempo":"Notas afinadas"} · ${metrics[k].ok}/${metrics[k].n}</p>`).join("")}
        ${miss.length?`<h4>Vuelve a practicar</h4><p>${miss.map(s=>esc(s.title)).join(" · ")}</p>${btn("review","Reforzar mis errores","et-primary")}`:""}
        ${sessions.length?`<h4>Sesiones recientes</h4>${sessions.map(s=>`<div class="et-line"><small>${new Date(s.at).toLocaleDateString("es-MX")} · ${esc(s.title)}</small><b>${Number(s.ok)}/${Number(s.n)}</b></div>`).join("")}`:""}
        ${btn("mixed","Comenzar desafío",miss.length?"":"et-primary")}`);
      on("review",()=>start("review"));on("mixed",()=>start("mixed"));
    }
    function start(k){
      mode=k;
      rounds=R.plan(k,stats,selection,k==="free"?count:k==="voice"?3:5);
      if(!rounds.length){home();return}
      index=0;results=[];
      next();
    }
    function next(){
      spec=rounds[index];
      level=R.levelFor(stats,spec.key);
      q=spec.make(level);
      graded=false;
      exercise();
    }
    function exercise(){
      answers=[];heard=false;locked=false;
      const extra=q.tap?tapHtml():q.targets?voiceHtml():choiceHtml();
      screen(`${bar(`${index+1} de ${rounds.length}`)}
        <progress aria-label="Avance" max="${rounds.length}" value="${index+1}"></progress>
        <div class="et-line"><small>${esc(topicTitle(spec.topic))}</small><small>${["Inicial","Intermedio","Avanzado"][level]}</small></div>
        <h3>${esc(q.prompt)}</h3>
        ${q.cue?`<div class="et-cue">${esc(q.cue)}</div>`:""}
        ${q.staff?staff(q.staff):""}${q.board?board(q.board):""}
        ${q.glyph?`<div class="et-glyph">${q.glyph.endsWith("·")?q.glyph.slice(0,-1)+' <i class="et-dot"></i>':q.glyph}</div>`:""}
        ${extra}<p class="et-status" role="status"></p>
        <div class="et-feedback" tabindex="-1" hidden></div>
        ${q.targets||q.sound||q.tap?btn("skip","Omitir sin puntuar","et-link"):""}`);
      on("skip",()=>{if(!graded)results.push({skip:true});advance()});
      if(q.tap)setupTap();
      else if(q.targets)setupVoice();
      else setupChoices();
    }
    function choiceHtml(){
      const many=q.answer.length>1;
      return `${q.sound?btn("play","▶ Escuchar","et-play"):""}
        ${many?`<div class="et-slots" aria-live="polite"></div>
          <div class="et-line"><small>Elige ${q.answer.length} en orden</small>${btn("undo","↶ Deshacer","et-link","disabled")}</div>`:""}
        <div class="et-choices ${q.choices.some(c=>c.length>7)?"long":""}">
          ${q.choices.map((c,i)=>btn("answer"+i,esc(c),"",q.sound?"disabled":"")).join("")}
        </div>${many?btn("check","Comprobar","et-primary","disabled"):""}`;
    }
    const status=text=>{const e=$(".et-status");if(e)e.textContent=text};
    function play(b,events,after,opts={}){
      if(b.dataset.playing){A.stop();return}
      stop();
      const original=b.innerHTML;
      b.dataset.playing="1";b.textContent="■ Detener";
      const reset=()=>{delete b.dataset.playing;b.innerHTML=original};
      A.play(events,{bpm:88,...opts},{
        done(ok){reset();if(ok&&b.isConnected)after?.()},
        error(message){reset();status(message)}
      });
    }
    function setupChoices(){
      const many=q.answer.length>1;
      function draw(){
        const ready=!q.sound||heard;
        if(many){
          let i=0;
          $(".et-slots").innerHTML=(q.slots||q.answer.map(()=>null)).map(x=>{
            if(x!==null)return `<span>${esc(x)}</span>`;
            const value=answers[i++];
            return `<b class="${i===answers.length+1?"current":""}">${value!=null?esc(value):"…"}</b>`;
          }).join("");
          button("undo").disabled=!answers.length;
          button("check").disabled=answers.length!==q.answer.length;
        }
        q.choices.forEach((c,i)=>button("answer"+i).disabled=!ready||answers.length===q.answer.length);
      }
      const evaluate=()=>finish(answers.every((a,i)=>a===q.answer[i]),`Tu respuesta · ${answers.join(" – ")}`);
      on("play",()=>play(button("play"),q.sound,()=>{heard=true;if(!locked)draw()},{metronome:!!q.metronome}));
      on("undo",()=>{answers.pop();draw()});
      on("check",evaluate);
      q.choices.forEach((c,i)=>on("answer"+i,()=>{
        if(locked||q.sound&&!heard)return;
        answers.push(c);
        if(!many){button("answer"+i).setAttribute("aria-pressed","true");evaluate()}
        else draw();
      }));
      draw();
    }


    function tapHtml(){
      const t=q.tap;
      const legend=t.grid.includes("𝄽")?" Salta el silencio 𝄽.":"";
      return `<div class="et-beats">${t.grid.map((g,i)=>`<div><span class="et-glyph">${g}</span><small>${i+1}</small></div>`).join("")}</div>
        <p>${t.bpm} pulsos por minuto. Espera cuatro clics y toca el botón o usa la barra espaciadora.${legend}</p>
        <div class="et-row">${btn("model","Oír palmas","et-play")}${btn("begin","Empezar","et-primary")}</div>
        ${btn("tap","Toca aquí","et-pad","disabled")}`;
    }
    function setupTap(){
      const pattern=q.tap,ms=60000/pattern.bpm,pad=button("tap");
      const tiles=[...host.querySelectorAll(".et-beats>div")];
      let running=false,zero=null,times=[],timer;
      function mark(i){tiles.forEach((e,n)=>e.classList.toggle("current",i===n))}
      function pulse(e){
        if(e.type==="keydown"&&e.code!=="Space")return;
        if(e.type==="keydown"){e.preventDefault();if(e.repeat)return}
        if(!running||zero===null)return;
        e.preventDefault();
        const at=performance.now()-zero;
        if(at< -pattern.tolerance||at>=4*ms)return;
        times.push(at);
        pad.classList.add("hit");
        clearTimeout(timer);timer=setTimeout(()=>pad.classList.remove("hit"),100);
        pad.textContent=`Golpes · ${times.length}`;
      }
      pad.onpointerdown=pulse;
      pad.onclick=e=>{if(e.detail===0)pulse(e)};
      function reset(){
        running=false;zero=null;
        document.removeEventListener("keydown",pulse);
        clearTimeout(timer);mark(-1);
        pad.disabled=true;pad.classList.remove("hit");pad.textContent="Toca aquí";
        button("begin").textContent="Empezar";
        button("model").disabled=false;
        status("");
      }
      function run(){
        if(running){stop();return}
        stop();running=true;times=[];
        cancelMedia=reset;
        button("model").disabled=true;button("begin").textContent="Detener";
        document.addEventListener("keydown",pulse);
        const events=pattern.grid.map((g,i)=>({notes:[],beats:1,hit:true,accent:i===0}));
        A.play(events,{bpm:pattern.bpm,countIn:true},{
          count(n){
            if(n===1)zero=performance.now()+ms*4;
            pad.disabled=false;
            status(`Prepárate · ${n} de 4`);
          },
          beat(i){
            if(!i){zero=performance.now();status("¡Ahora!")}
            mark(i);
          },
          done(ok){
            if(!ok||!running)return;
            const r=R.gradeTaps(pattern,times);
            const extra=r.extras?` · ${r.extras} fuera de lugar`:"";
            const deviation=r.error===null?"":` · Desfase medio de ${r.error} ms`;
            finish(r.ok,`${r.count}/${pattern.hits.length} golpes a tiempo${extra}${deviation}.`,{key:"rhythm",ok:r.count,n:pattern.hits.length+r.extras});
          },
          error(msg){stop();status(msg)}
        });
      }
      on("begin",run);
      on("model",async()=>{
        if(button("model").dataset.playing){stop();return}
        stop();
        const b=button("model");
        let ctx,ended=false,finalTimer;
        b.dataset.playing="1";b.textContent="Detener";
        cancelMedia=()=>{
          ended=true;
          clearTimeout(finalTimer);
          ctx?.close().catch(()=>{});
          delete b.dataset.playing;b.textContent="Oír palmas";
        };
        try{
          ctx=new (root.AudioContext||root.webkitAudioContext)();
          await ctx.resume();
          const res=await fetch("./assets/audio/training/clap_1.wav");
          const buf=await ctx.decodeAudioData(await res.arrayBuffer());
          if(ended)return;
          const begin=ctx.currentTime+.1;
          for(const hit of pattern.hits){
            const node=ctx.createBufferSource();node.buffer=buf;
            node.connect(ctx.destination);node.start(begin+hit*ms/1000);
          }
          finalTimer=setTimeout(stop,ms*4+180);
        }catch(_){
          if(ended)return;
          stop();
          const events=pattern.hits.map((h,i)=>({notes:[],hit:true,beats:(pattern.hits[i+1]??4)-h}));
          play(b,events,null,{bpm:pattern.bpm});
        }
      });
    }

    function voiceHtml(){
      return `<div class="et-row">${btn("low","Registro grave","",`aria-pressed="${register===-12}"`)}
        ${btn("mid","Registro medio","",`aria-pressed="${register===0}"`)}</div>
        <div class="et-slots">${q.targets.map(m=>`<b>${R.name(m+register)}</b>`).join("")}</div>
        <p>Sostén cada nota hasta que se marque. El micrófono se usa aquí, sin guardar ni enviar audio.</p>
        ${btn("play","▶ Escuchar referencia","et-play")}
        ${btn("mic","Cantar con micrófono","et-primary","disabled")}
        ${btn("alternative","Practicar sin micrófono","et-link")}`;
    }
    function setupVoice(){
      const targets=q.targets.map(m=>m+register);
      const tiles=[...host.querySelectorAll(".et-slots>b")];
      const tolerance=[45,35,25][level];
      const ref=R.seq(targets);
      if(q.entry)ref.unshift(R.sound([60,64,67].map(m=>m+register),1.5),R.sound([],1));
      on("low",()=>{register=-12;exercise()});
      on("mid",()=>{register=0;exercise()});
      on("play",()=>play(button("play"),ref,()=>{heard=true;if(!locked)button("mic").disabled=false}));
      if(graded)button("alternative").hidden=true;
      on("alternative",()=>{
        const replacement=R.bank.find(s=>s.key===spec.key&&s.mode!=="voice");
        stop();
        rounds[index]=replacement;
        next();
      });
      const mic=button("mic");
      on("mic",async()=>{
        if(mic.dataset.active){stop();return}
        if(!heard||locked)return;
        stop();
        if(!navigator.mediaDevices?.getUserMedia||typeof root.detectarFrecuencia!=="function"){
          status("El micrófono requiere HTTPS y un navegador compatible. Puedes practicar sin él.");return;
        }
        let stream,ctx,timer,cancelled=false;
        mic.dataset.active="1";mic.textContent="Detener micrófono";
        button("play").disabled=true;
        status("Esperando permiso para usar el micrófono…");
        const closeStream=s=>s?.getTracks().forEach(track=>track.stop());
        cancelMedia=()=>{
          cancelled=true;
          clearInterval(timer);
          closeStream(stream);
          ctx?.close().catch(()=>{});
          delete mic.dataset.active;mic.textContent="Cantar con micrófono";
          button("play").disabled=false;
          status("");
        };
        try{
          ctx=new (root.AudioContext||root.webkitAudioContext)();
          await ctx.resume();
          if(cancelled)return;
          stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,autoGainControl:false,noiseSuppression:false}});
          if(cancelled){closeStream(stream);return}
          const node=ctx.createMediaStreamSource(stream),analyser=ctx.createAnalyser();
          analyser.fftSize=4096;node.connect(analyser);
          const buffer=new Float32Array(analyser.fftSize);
          let i=0,stable=0,readings=0,start=performance.now(),lastCents=0;
          const show=()=>{
            tiles.forEach((tile,j)=>{tile.className=j<i?"done":i===j?"current":""});
            status(`Canta ${R.name(targets[i])} · margen de ±${tolerance} cents`);
          };
          show();
          timer=setInterval(()=>{
            if(!mic.isConnected||document.hidden){stop();return}
            if(performance.now()-start>7000){
              if(readings<5){stop();status("No se detectó una nota clara. Acércate al micrófono y vuelve a probar.");return}
              finish(false,`${i}/${targets.length} notas afinadas. En ${R.name(targets[i])} ${Math.abs(lastCents)<=tolerance?"sostén la nota un poco más":lastCents<0?"sube la altura":"baja la altura"}.`,
                {key:"voice",ok:i,n:i+1});return;
            }
            analyser.getFloatTimeDomainData(buffer);
            const f=root.detectarFrecuencia(buffer,ctx.sampleRate);
            if(!f){stable=0;return}
            readings++;
            lastCents=Math.round(1200*Math.log2(f/A.hz(targets[i])));
            const good=Math.abs(lastCents)<=tolerance;
            stable=good?stable+1:0;
            status(`${R.name(targets[i])} · ${good?"Mantén":lastCents<0?"Sube":"Baja"} · ${lastCents>0?"+":""}${lastCents} cents`);
            if(stable<6)return;
            tiles[i].className="done";
            i++;stable=0;readings=0;start=performance.now();
            if(i===targets.length)finish(true,`${i}/${i} notas afinadas con margen de ±${tolerance} cents.`,{key:"voice",ok:i,n:i});
            else show();
          },65);
        }catch(_){
          if(cancelled)return;
          stop();status("No se pudo iniciar el micrófono. Revisa el permiso o elige practicar sin micrófono.");
        }
      });
    }


    function finish(ok,summary,metric){
      if(locked)return;
      locked=true;
      stop();
      const repeated=graded;
      if(!graded){
        graded=true;
        results.push({ok,title:spec.title});
        R.record(stats,spec,ok);
        if(metric){
          const row=metrics[metric.key]||{ok:0,n:0};
          metrics[metric.key]={ok:row.ok+metric.ok,n:row.n+metric.n};
        }
        store.write();
      }
      host.querySelectorAll("[data-go]").forEach(b=>{
        if(!["play","model","home"].includes(b.dataset.go))b.disabled=true;
        if(["skip","alternative","check","undo","mic","begin","tap"].includes(b.dataset.go))b.hidden=true;
      });
      const box=$(".et-feedback");
      box.hidden=false;
      box.classList.toggle("good",ok);
      box.innerHTML=`<h4>${ok?repeated?"¡Ya te salió!":"¡Correcto!":"Vamos a corregirlo"}</h4>
        <p>${esc(summary)}</p>
        ${!ok&&q.answer?`<b>Solución · ${q.answer.map(esc).join(" – ")}</b>`:""}
        ${!ok?`<p>${esc(q.detail)}</p>`:""}
        ${q.solution?btn("solution","▶ Oír solución","et-link"):""}
        ${!ok?btn("lesson",`Repasar «${esc(spec.title)}»`,"et-link"):""}
        ${repeated?`<small>Se conserva el resultado del primer intento.</small>`:""}
        <div class="et-row">${ok?"":btn("retry","Reintentar")}${btn("next",index+1===rounds.length?"Ver resultado":"Siguiente →","et-primary")}</div>`;
      on("solution",()=>play(button("solution"),q.solution));
      on("retry",exercise);
      on("next",advance);
      on("lesson",()=>{
        stop();
        options.lesson(spec.topic,spec.index);
      });
      box.focus({preventScroll:true});
      box.scrollIntoView({block:"nearest",behavior:"instant"});
    }
    function advance(){
      stop();
      if(++index<rounds.length){next();return}
      const n=results.filter(v=>!v.skip).length,ok=results.filter(v=>v.ok).length;
      const misses=results.filter(v=>!v.skip&&!v.ok);
      const title=modes[mode]?.[0]||(mode==="mixed"?"Desafío musical":"Refuerzo");
      if(n){
        sessions.unshift({ok,n,title,at:Date.now()});
        sessions.splice(6);
        store.write();
      }
      screen(`${bar(esc(title))}<h3>${n?`${ok} de ${n} al primer intento`:"Sin respuestas evaluadas"}</h3>
        ${n?`<progress aria-label="Aciertos" max="${n}" value="${ok}"></progress>`:""}
        <p>${n<rounds.length?`Retos omitidos sin puntuar · ${rounds.length-n}. `:""}${store.label()}</p>
        ${misses.length?`<div class="et-inset"><b>Para reforzar</b><p>${[...new Set(misses.map(m=>esc(m.title)))].join(" · ")}</p></div>`:""}
        ${pending().length?btn("review","Reforzar mis errores","et-primary"):""}
        ${mode==="review"?btn("mixed","Desafío musical"):btn("again","Nueva sesión",pending().length?"":"et-primary")}
        ${btn("progress","Mi progreso","et-link")}`);
      on("review",()=>start("review"));on("mixed",()=>start("mixed"));
      on("again",()=>start(mode));on("progress",progress);
    }
    home();
  }
  root.AppCorusEntrenamiento={mount,stop};
})(window);
