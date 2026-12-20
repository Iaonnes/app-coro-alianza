/* AppCorus Studio 3.9.4.1. Vista original de ensayo, aislada del Cantoral. */
(function(){
  "use strict";
  const EN=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
  const EB=["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"];
  const ES=["Do","Do#","Re","Re#","Mi","Fa","Fa#","Sol","Sol#","La","La#","Si"];
  const SB=["Do","Reb","Re","Mib","Mi","Fa","Solb","Sol","Lab","La","Sib","Si"];
  const RAICES={C:0,D:2,E:4,F:5,G:7,A:9,B:11,DO:0,RE:2,MI:4,FA:5,SOL:7,LA:9,SI:11};
  const ROOT="(?:Sol|Do|Re|Mi|Fa|La|Si|[A-G])";
  // Reconoce raíces y sufijos musicales explícitos, no palabras de la letra.
  const CHORD=new RegExp("^("+ROOT+")([#b♯♭]?)((?:maj|min|Maj|M|m|dim|aug|sus[24]?|add|omit|no|ø|°|º|[+\u2212-]|[0-9]+|[#b♯♭][0-9]+|[()])*)(?:/("+ROOT+")([#b♯♭]?))?$","i");
  function acorde(token){
    const m=String(token||"").match(CHORD);
    if(!m)return null;
    const root=m[1],acc=m[2],suffix=m[3],bass=m[4],bassAcc=m[5]||"";
    if((root.length===1 && root!==root.toUpperCase()) || (bass?.length===1 && bass!==bass.toUpperCase()))return null;
    const nota=(r,a)=>((RAICES[r.toUpperCase()]+(a==="#"||a==="♯"?1:a==="b"||a==="♭"?-1:0))+12)%12;
    return {root,acc,suffix,bass,bassAcc,pc:nota(root,acc),bassPc:bass?nota(bass,bassAcc):null,es:root.length>1};
  }
  function transpose(token,semitones){
    const a=acorde(token);if(!a || !semitones)return token;
    const shift=(pc)=>(pc+semitones%12+12)%12;
    const nombres=(es,flat)=>es?(flat?SB:ES):(flat?EB:EN);
    const flat=a.acc==="b"||a.acc==="♭"||a.bassAcc==="b"||a.bassAcc==="♭";
    return nombres(a.es,flat)[shift(a.pc)]+a.suffix+(a.bass?"/"+nombres(a.bass.length>1,flat)[shift(a.bassPc)]:"");
  }
  function chordLine(line){
    const tokens=[];const regex=/\S+/g;let match;
    while((match=regex.exec(line))){
      const raw=match[0],trim=raw.replace(/^[|,:;]+|[|,:;]+$/g,"");
      if(!trim || /^[|:;,.-]+$/.test(trim))continue;
      if(!acorde(trim))return null;
      tokens.push({part:trim,at:match.index+raw.indexOf(trim)});
    }
    if(!tokens.length)return null;
    return tokens;
  }
  function parseInline(line){
    const chunks=[],regex=/\[([^\]\r\n]{1,24})\]/g;let match,start=0,current="";
    while((match=regex.exec(line))){
      if(!acorde(match[1]))continue;
      const text=line.slice(start,match.index);
      if(text||current)chunks.push({chord:current,text});
      current=match[1];start=regex.lastIndex;
    }
    if(!current)return null;
    chunks.push({chord:current,text:line.slice(start)});
    return chunks;
  }
  function parseSong(letra){
    const lines=String(letra||"").replace(/\r\n?/g,"\n").replace(/\t/g,"    ").split("\n"),blocks=[];
    for(let i=0;i<lines.length;i++){
      const line=lines[i];
      if(!line.trim()){if(blocks.length && blocks[blocks.length-1].type!=="gap")blocks.push({type:"gap",line:i});continue;}
      if(/^\s*(?:\[?(?:coro|estribillo|estrofa(?:\s+\d+)?|verso(?:\s+\d+)?|puente|intro|interludio|final)\]?\s*:?)\s*$/i.test(line)){
        blocks.push({type:"heading",line:i,text:line.trim().replace(/^\[|\]$/g,"")});continue;
      }
      const inline=parseInline(line);
      if(inline){blocks.push({type:"phrase",line:i,chunks:inline});continue;}
      const chords=chordLine(line);
      if(chords){
        const first=i,next=lines[i+1];
        // Una palabra como «La» o «Si» sola puede ser letra. Reconócese como acorde
        // únicamente cuando aparece junto a otros acordes o con sufijo explícito.
        if(chords.length===1 && /^(la|si|do|re|mi|fa|sol)$/i.test(chords[0].part) && !/^\s+/.test(line) && line.trim()!==line.trim().toUpperCase()){
          blocks.push({type:"phrase",line:i,chunks:[{chord:"",text:line}]});continue;
        }
        const useNext=next && next.trim() && !chordLine(next) && !parseInline(next) &&
          !/^\s*\[?(?:coro|estribillo|estrofa(?:\s+\d+)?|verso(?:\s+\d+)?|puente|intro|interludio|final)\]?\s*:?\s*$/i.test(next);
        const lyric=useNext?next:"",chunks=[];
        if(useNext && chords[0].at>0)chunks.push({chord:"",text:lyric.slice(0,chords[0].at)});
        chords.forEach((x,j)=>chunks.push({chord:x.part,text:lyric.slice(x.at,chords[j+1]?.at??lyric.length)}));
        if(useNext)i++;
        blocks.push({type:"phrase",line:first,chunks});
      }else blocks.push({type:"phrase",line:i,chunks:[{chord:"",text:line}]});
    }
    return blocks;
  }
  function activeMark(marcas,sec){
    let lo=0,hi=marcas.length-1,found=-1;
    while(lo<=hi){const mid=(lo+hi)>>1;if(marcas[mid].segundo<=sec+0.015){found=mid;lo=mid+1;}else hi=mid-1;}
    return found>=0?marcas[found]:null;
  }
  function markAt(marcas,linea,segundo,indice,manual){
    const t=Math.round(segundo*10)/10;
    if(!Number.isFinite(t)||t<0||t>7200||!Number.isInteger(linea)||linea<0)throw new Error("Tiempo o frase inválidos.");
    const next=marcas.filter(m=>Math.abs(m.segundo-t)>0.05);
    if(next.length>=400)throw new Error("La guía admite hasta 400 marcas por medio.");
    if(indice!==undefined && (!Number.isInteger(indice)||indice<0))throw new Error("Acorde inválido.");
    if(manual && (!acorde(manual)||String(manual).length>24))throw new Error("Escribe un acorde válido, por ejemplo Do, Lam o Sol7.");
    return [...next,{linea,segundo:t,...(indice===undefined?{}:{indice}),...(manual?{acorde:manual}:{})}].sort((a,b)=>a.segundo-b.segundo);
  }
  function units(blocks){
    return blocks.filter(b=>b.type==="phrase").flatMap(b=>{
      const c=b.chunks.map((x,i)=>({...x,indice:i})).filter(x=>x.chord);
      if(!c.length)return [{linea:b.line,peso:Math.max(3,b.chunks.map(x=>x.text).join("").trim().length)}];
      return c.map(x=>({linea:b.line,indice:x.indice,peso:Math.max(3,x.text.trim().length)}));
    });
  }
  function estimate(blocks,duration){
    if(!Number.isFinite(duration)||duration<=0)return [];
    const u=units(blocks),total=u.reduce((sum,m)=>sum+m.peso,0);
    let t=0;
    return u.map(({peso,...m})=>{const mark={...m,segundo:t};t+=duration*peso/total;return mark;});
  }
  function markChord(blocks,mark){
    if(!mark)return "";
    if(mark.acorde&&acorde(mark.acorde))return mark.acorde;
    if(mark.indice===undefined)return "";
    return blocks.find(b=>b.line===mark.linea)?.chunks?.[mark.indice]?.chord||"";
  }
  function validMark(blocks,m){
    return blocks.some(b=>b.type==="phrase"&&b.line===m.linea&&(m.indice===undefined||!!b.chunks[m.indice]?.chord)&&(!m.acorde||!!acorde(m.acorde)));
  }
  function chordFrame(samples,offset,rate){
    const N=8192,re=new Float64Array(N),im=new Float64Array(N);
    let power=0;
    for(let i=0;i<N;i++){
      const v=samples[offset+i]||0;power+=v*v;
      re[i]=v*(.5-.5*Math.cos(2*Math.PI*i/(N-1)));
    }
    if(power/N<.000003)return "";
    for(let i=1,j=0;i<N;i++){let bit=N>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){const v=re[i];re[i]=re[j];re[j]=v;}}
    for(let n=2;n<=N;n<<=1){
      const angle=-2*Math.PI/n,cs=Math.cos(angle),sn=Math.sin(angle);
      for(let k=0;k<N;k+=n){let wr=1,wi=0;for(let j=0;j<n/2;j++){const a=k+j,b=a+n/2,rr=re[b]*wr-im[b]*wi,ii=re[b]*wi+im[b]*wr;re[b]=re[a]-rr;im[b]=im[a]-ii;re[a]+=rr;im[a]+=ii;const t=wr*cs-wi*sn;wi=wr*sn+wi*cs;wr=t;}}
    }
    const lo=Math.ceil(65*N/rate),hi=Math.min(N/2-2,Math.floor(1600*N/rate));
    const mag=new Float64Array(hi+2);let peak=0;
    for(let k=lo-1;k<=hi+1;k++){mag[k]=Math.hypot(re[k],im[k]);peak=Math.max(peak,mag[k]);}
    if(!peak)return "";
    const chroma=Array(12).fill(0),bass=Array(12).fill(0);
    for(let k=lo;k<=hi;k++){
      const v=mag[k];if(v<peak*.035||v<=mag[k-1]||v<mag[k+1])continue;
      const l=mag[k-1],r=mag[k+1],den=l-2*v+r;
      const delta=den?Math.max(-.5,Math.min(.5,.5*(l-r)/den)):0;
      const hz=(k+delta)*rate/N,note=69+12*Math.log2(hz/440),nearest=Math.round(note);
      if(Math.abs(note-nearest)>.43)continue;
      const pc=(nearest%12+12)%12,w=Math.pow(v/peak,.8)*Math.pow(160/Math.max(65,hz),.3);
      chroma[pc]+=w;if(hz<330)bass[pc]+=w;
    }
    const sum=chroma.reduce((a,b)=>a+b,0);if(!sum)return "";
    const scores=[];
    for(let r=0;r<12;r++)for(const minor of [false,true]){
      const third=(r+(minor?3:4))%12,fifth=(r+7)%12;
      const coverage=(chroma[r]+chroma[third]+chroma[fifth])/sum;
      const balance=Math.min(chroma[r],chroma[third],chroma[fifth])/sum;
      const score=coverage+.45*balance+.12*bass[r]/(bass.reduce((a,b)=>a+b,0)||1);
      scores.push({score,coverage,balance,name:EN[r]+(minor?"m":"")});
    }
    scores.sort((a,b)=>b.score-a.score);
    const first=scores[0],second=scores[1];
    return first.coverage>.52&&first.balance>.018&&first.score-second.score>.022?first.name:"";
  }
  function smoothChords(frames){
    const out=[];let previous="",pending="",count=0,started=0;
    for(const f of frames){
      if(!f.acorde){pending="";count=0;continue;}
      if(f.acorde===pending)count++;else{pending=f.acorde;started=f.segundo;count=1;}
      if(count>=2&&pending!==previous){out.push({acorde:pending,segundo:started});previous=pending;}
    }
    return out;
  }
  function suggestionMarks(blocks,duration,chords){
    const est=estimate(blocks,duration);
    if(!est.length||!chords.length)return [];
    // Solo una referencia aproximada de letra, independiente de la detección armónica.
    const phraseStarts=est.filter((m,i)=>i===0||m.linea!==est[i-1].linea).map(m=>({...m,segundo:Math.round(m.segundo*10)/10}));
    const times=[...new Set([...phraseStarts.map(m=>Math.round(m.segundo*10)/10),...chords.map(m=>Math.round(m.segundo*10)/10)])].sort((a,b)=>a-b);
    if(times.length>400)throw new Error("Demasiados cambios para una sola guía. Prepara las marcas manualmente.");
    return times.map(t=>{
      const phrase=activeMark(phraseStarts,t)||phraseStarts[0],chord=activeMark(chords,t);
      return {linea:phrase.linea,segundo:t,...(chord?{acorde:chord.acorde}:{}),estimada:true};
    });
  }
  const core={acorde,transpose,chordLine,parseInline,parseSong,activeMark,markAt,units,estimate,markChord,validMark,chordFrame,smoothChords,suggestionMarks};
  if(typeof module!=="undefined" && module.exports){module.exports=core;return;}

  // El resto solo se ejecuta en la app. Se usa una vista de práctica bajo demanda.
  let current=null,epoch=0,youtubePromise=null;
  const MAX=8*1024*1024;
  const byId=id=>document.getElementById(id);
  const q=(root,sel)=>root.querySelector(sel);
  const qa=(root,sel)=>Array.from(root.querySelectorAll(sel));
  const emptyGuide=()=>({tonalidad:"",audio:[],youtube:[]});
  function ctx(){
    const session=appCorusV38LeerSesion();
    if(!session?.sessionToken)throw new Error("Inicia sesión para abrir Studio.");
    return {sessionToken:session.sessionToken,idCoro:String(session.idCoroActual || session.usuario?.idCoro || "").trim().toUpperCase()};
  }
  async function api(accion,canto,extras={}){
    const c=ctx();
    const resp=await fetch(URL_API,{method:"POST",cache:"no-store",body:JSON.stringify({accion,...c,codigo:canto.codigo,
      alcance:String(canto.alcance||"").trim().toUpperCase(),idCoroCanto:String(canto.idCoro||"").trim().toUpperCase(),...extras})});
    const data=await resp.json();
    if(!data.ok)throw new Error(data.error || "No fue posible completar la solicitud.");
    const actual=ctx();if(c.sessionToken!==actual.sessionToken || c.idCoro!==actual.idCoro)throw new Error("La sesión cambió. Vuelve a abrir el canto.");
    return data;
  }
  function youtubeId(url){
    try{
      const u=new URL(url),parts=u.pathname.split("/").filter(Boolean),h=u.hostname.toLowerCase();
      if(u.protocol!=="https:" && u.protocol!=="http:")return "";
      const id=h==="youtu.be"?parts[0]:["youtube.com","www.youtube.com","m.youtube.com"].includes(h)?(u.searchParams.get("v")||(["embed","shorts","live"].includes(parts[0])?parts[1]:"")):"";
      return /^[\w-]{11}$/.test(id||"")?id:"";
    }catch(_){return "";}
  }
  function youtubeAPI(){
    if(window.YT?.Player)return Promise.resolve(window.YT);
    if(youtubePromise)return youtubePromise;
    youtubePromise=new Promise((resolve,reject)=>{
      const started=Date.now();
      let tag=byId("ac3940YoutubeAPI");
      if(!tag){tag=document.createElement("script");tag.id="ac3940YoutubeAPI";tag.src="https://www.youtube.com/iframe_api";tag.async=true;document.head.appendChild(tag);}
      const check=setInterval(()=>{
        if(window.YT?.Player){clearInterval(check);resolve(window.YT);}
        else if(Date.now()-started>15000){clearInterval(check);reject(new Error("No se pudo conectar con el control de YouTube."));}
      },150);
    }).catch(e=>{youtubePromise=null;byId("ac3940YoutubeAPI")?.remove();throw e;});
    return youtubePromise;
  }
  const clock=sec=>Number.isFinite(sec)?Math.floor(Math.max(0,sec)/60)+":"+String(Math.floor(Math.max(0,sec)%60)).padStart(2,"0"):"—";
  const describe=b=>b?b.chunks?.map(c=>c.text).join("").trim()||b.chunks?.map(c=>c.chord).filter(Boolean).join(" ")||"Frase":"Selecciona una frase";
  const live=s=>current===s && s.dialog.isConnected;
  function setStatus(s,msg){q(s.dialog,"[data-studio-status]").textContent=msg;}
  function setEditStatus(s,msg){q(s.dialog,"[data-studio-edit-status]").textContent=msg;}
  function stopMedia(s){
    s.mediaEpoch++;
    if(s.timer){clearInterval(s.timer);s.timer=0;}
    if(s.audio){try{s.audio.pause();s.audio.removeAttribute("src");s.audio.load();}catch(_){}s.audio=null;}
    if(s.yt){try{s.yt.destroy();}catch(_){}s.yt=null;}
    if(s.url){URL.revokeObjectURL(s.url);s.url="";}
    s.ready=false;s.time=NaN;s.duration=NaN;s.estimated=[];s.analyzing=false;s.lastTimeline=null;
    q(s.dialog,"[data-studio-media]").replaceChildren();
  }
  function close(force=false){
    const s=current;if(!s)return;
    if(!force && s.dirty && !confirm("Hay cambios de guía sin guardar. ¿Salir de Studio?"))return;
    current=null;epoch++;stopMedia(s);
    if(s.dialog.open && typeof s.dialog.close==="function"){try{s.dialog.close();}catch(_){}}
    s.dialog.remove();document.body.classList.remove("ac3940-studio-open");
    if(!force && s.previous?.isConnected)s.previous.focus?.();
  }
  function crearDialog(canto){
    const d=document.createElement("dialog");
    d.className="ac3940-studio";
    d.setAttribute("aria-labelledby","ac3940-title");
    d.innerHTML=`
      <div class="st-top">
        <button type="button" class="st-back" data-studio-close aria-label="Volver al canto">‹ <span>Cantoral</span></button>
        <div class="st-title-wrap"><span class="st-brand">AppCorus Studio</span><h2 id="ac3940-title"></h2></div>
        <button type="button" class="st-edit-trigger" data-studio-edit hidden>Editar guía</button>
      </div>
      <div class="st-workspace">
        <aside class="st-controls" aria-label="Controles de práctica">
          <div class="st-source" data-studio-source></div>
          <div class="st-media" data-studio-media></div>
          <p class="st-status" role="status" data-studio-status>Cargando canto…</p>
          <div class="st-key">
            <div><small data-studio-key-label>Transposición</small><strong data-studio-key></strong></div>
            <div class="st-stepper" role="group" aria-label="Transponer acordes">
              <button type="button" data-studio-step="-1" aria-label="Bajar un semitono">−</button>
              <button type="button" data-studio-reset aria-label="Restaurar tonalidad">Original</button>
              <button type="button" data-studio-step="1" aria-label="Subir un semitono">+</button>
            </div>
          </div>
          <p class="st-key-help" data-studio-key-help hidden>Los acordes cambian; la grabación conserva su tono.</p>
          <div class="st-tracking" data-studio-tracking hidden>
            <div class="st-track-meta"><span data-studio-track-mode>Seguimiento</span><span data-studio-clock>0:00</span></div>
            <div class="st-current-next" data-studio-chord-track hidden><div class="st-current"><small data-studio-now-label>Ahora</small><strong data-studio-now>—</strong></div><div class="st-next"><small>Sigue</small><strong data-studio-next>—</strong></div></div>
            <label class="st-follow" data-studio-follow-wrap hidden><input type="checkbox" data-studio-follow checked> Seguir letra</label>
          </div>
          <details class="st-position" data-studio-position hidden><summary>Posición del acorde</summary><div class="st-position-body"><select data-studio-instrument aria-label="Instrumento"><option value="guitarra">Guitarra</option><option value="mandolina">Mandolina</option></select><div data-studio-diagram></div></div></details>
          <section class="st-editor" data-studio-editor hidden>
            <label class="st-label">Tonalidad original<select data-studio-original></select></label>
            <div class="st-mark-box" data-studio-mark-box hidden>
              <span class="st-selected" data-studio-selected>Toca un acorde o una frase.</span>
              <button type="button" data-studio-detect class="st-detect" hidden>Proponer acordes del audio</button>
              <label class="st-label" data-studio-manual-wrap hidden>Acorde (opcional)<input data-studio-manual type="text" maxlength="24" placeholder="Do, Lam, Sol7" autocomplete="off"></label>
              <button type="button" class="st-mark" data-studio-mark disabled>Marcar y avanzar</button>
              <details class="st-marks" data-studio-details><summary data-studio-marks-summary>Marcas (0)</summary><div data-studio-marks></div><button type="button" data-studio-clear>Quitar marcas de este medio</button></details>
            </div>
            <p class="st-edit-status" role="status" data-studio-edit-status></p>
            <div class="st-edit-actions"><button type="button" data-studio-cancel>Cancelar</button><button type="button" class="st-primary" data-studio-save>Guardar guía</button></div>
          </section>
        </aside>
        <div class="st-song" role="region" aria-label="Letra y acordes">
          <div class="st-song-body" data-studio-song></div>
        </div>
      </div>`;
    q(d,"h2").textContent=canto.titulo || "Canto";
    return d;
  }
  function renderSources(s){
    const root=q(s.dialog,"[data-studio-source]");root.replaceChildren();
    const items=[];
    if(s.audioMeta)items.push(["audio","Audio"]);
    if(youtubeId(s.video))items.push(["youtube","Video"]);
    if(items.length)items.push(["letra","Solo letra"]);
    root.hidden=!items.length;
    for(const [id,label] of items){
      const btn=document.createElement("button");btn.type="button";btn.textContent=label;btn.dataset.source=id;
      btn.setAttribute("aria-pressed",String(s.source===id));
      btn.addEventListener("click",()=>switchSource(s,id));root.appendChild(btn);
    }
  }
  function originalLabel(key){
    if(!key)return "";
    const a=acorde(key);if(!a)return key;
    const notes=(a.acc==="b"||a.acc==="♭")?SB:ES;
    return notes[a.pc]+(a.suffix==="m"?" menor":" mayor");
  }
  function hasChord(s){return s.blocks.some(b=>b.chunks?.some(c=>c.chord))||list(s).some(m=>!!markChord(s.blocks,m));}
  function renderKey(s){
    const key=(s.editing?s.draft:s.guide).tonalidad;
    q(s.dialog,".st-key").hidden=!hasChord(s);
    q(s.dialog,"[data-studio-key-label]").textContent=key?"Tonalidad":"Acordes";
    q(s.dialog,"[data-studio-key]").textContent=key?originalLabel(transpose(key,s.shift)):(s.shift===0?"Original":(s.shift>0?"+":"")+s.shift+" semitonos");
    q(s.dialog,"[data-studio-key-help]").hidden=s.shift===0;
    q(s.dialog,'[data-studio-step="-1"]').disabled=s.shift<=-11;
    q(s.dialog,'[data-studio-step="1"]').disabled=s.shift>=11;
    qa(s.dialog,"[data-studio-chord]").forEach(el=>el.textContent=transpose(el.dataset.studioChord,s.shift));
    refreshTrack(s);
  }
  function renderSong(s){
    const root=q(s.dialog,"[data-studio-song]");root.replaceChildren();
    if(!s.blocks.some(b=>b.type==="phrase")){
      const info=document.createElement("p");info.className="st-empty";
      info.textContent="Este canto todavía no tiene letra en texto. Puedes consultarlo en el Cantoral y solicitar al coordinador que prepare su ficha.";
      root.appendChild(info);return;
    }
    for(const b of s.blocks){
      if(b.type==="gap"){const gap=document.createElement("div");gap.className="st-gap";root.appendChild(gap);continue;}
      if(b.type==="heading"){const h=document.createElement("h3");h.className="st-section";h.textContent=b.text;root.appendChild(h);continue;}
      const row=document.createElement("div");row.tabIndex=0;row.className="st-phrase";row.dataset.line=b.line;
      row.setAttribute("aria-label",describe(b));
      for(const [index,chunk] of b.chunks.entries()){
        const group=document.createElement("span");group.className="st-chunk";
        const chord=document.createElement(chunk.chord?"button":"span");chord.className="st-chord";
        if(chunk.chord){chord.type="button";chord.dataset.studioChord=chunk.chord;chord.dataset.chordIndex=index;chord.textContent=transpose(chunk.chord,s.shift);
          chord.addEventListener("click",e=>{e.stopPropagation();selectLine(s,b.line,index);});}
        else chord.textContent=" ";
        const text=document.createElement("span");text.className="st-lyric";text.textContent=chunk.text;
        group.append(chord,text);row.appendChild(group);
      }
      if(!b.chunks.some(x=>x.chord))row.classList.add("st-no-chords");
      row.addEventListener("click",()=>selectLine(s,b.line));row.addEventListener("keydown",e=>{if(e.target===row&&(e.key==="Enter"||e.key===" ")){e.preventDefault();selectLine(s,b.line);}});root.appendChild(row);
    }
  }
  function list(s){return s.source==="audio" || s.source==="youtube"?(s.editing?s.draft:s.guide)[s.source]:[];}
  function timeline(s){
    const saved=list(s);
    return saved.length?saved:s.estimated||[];
  }
  function selection(s,line,indice){
    s.selected=line;s.selectedChord=indice;
    qa(s.dialog,"[data-line]").forEach(r=>{
      const on=Number(r.dataset.line)===line;
      r.classList.toggle("st-selected-line",on&&s.editing);
      qa(r,"[data-chord-index]").forEach(c=>c.classList.toggle("st-chord-selected",on&&s.editing&&Number(c.dataset.chordIndex)===indice));
    });
    if(s.editing){
      const b=s.blocks.find(b=>b.line===line);
      const token=markChord(s.blocks,{linea:line,indice});
      q(s.dialog,"[data-studio-selected]").textContent=token?token+" · "+(b.chunks[indice].text.trim()||"Acorde"):describe(b);
      q(s.dialog,"[data-studio-manual-wrap]").hidden=indice!==undefined;
      q(s.dialog,"[data-studio-manual]").value="";
      updateMarkButton(s);
    }
    if(s.editing || s.source==="letra")refreshTrack(s);
  }
  function selectLine(s,line,indice){
    if(s.saving||s.analyzing)return;
    selection(s,line,indice);
    if(s.editing)return;
    const marks=timeline(s).filter(m=>m.linea===line&&(indice===undefined||m.indice===indice));
    if(marks.length && s.ready){
      const t=marks.sort((a,b)=>Math.abs(a.segundo-(s.time||0))-Math.abs(b.segundo-(s.time||0)))[0].segundo;
      seek(s,t);
    }else{highlight(s,line,indice,false);refreshTrack(s);}
  }
  function highlight(s,line,indice,scroll){
    const change=s.active!==line, changeChord=s.activeChord!==indice;
    if(!change&&!changeChord)return;
    s.active=line;s.activeChord=indice;
    for(const row of qa(s.dialog,"[data-line]")){
      const on=line!==null && Number(row.dataset.line)===line;
      row.classList.toggle("st-active-line",on);
      qa(row,"[data-chord-index]").forEach(c=>c.classList.toggle("st-chord-playing",on&&Number(c.dataset.chordIndex)===indice));
      if(on && change && scroll && !s.editing)row.scrollIntoView({block:"center",behavior:"smooth"});
    }
  }
  function refreshTrack(s){
    const t=timeline(s), playing=activeMark(t,Number.isFinite(s.time)?s.time:-1);
    const now=s.editing?markChord(s.blocks,{linea:s.selected,indice:s.selectedChord})||markChord(s.blocks,playing):s.source==="letra"?markChord(s.blocks,{linea:s.active,indice:s.activeChord}):markChord(s.blocks,playing);
    const next=t.find(m=>m.segundo>(s.time||0)+.015&&markChord(s.blocks,m)&&markChord(s.blocks,m)!==now);
    const upcoming=markChord(s.blocks,next);
    const hasChords=hasChord(s);
    const set=(sel,val)=>{const el=q(s.dialog,sel);if(el.textContent!==val)el.textContent=val;};
    q(s.dialog,"[data-studio-chord-track]").hidden=!hasChords;
    q(s.dialog,"[data-studio-clock]").hidden=s.source==="letra";
    q(s.dialog,".st-next").hidden=s.source==="letra";
    q(s.dialog,"[data-studio-position]").hidden=!hasChords;
    set("[data-studio-now-label]",s.source==="letra"?"Acorde":"Ahora");
    set("[data-studio-now]",now?transpose(now,s.shift):"—");
    set("[data-studio-next]",upcoming?transpose(upcoming,s.shift):"—");
    set("[data-studio-clock]",clock(s.time)+" / "+clock(s.duration));
    const saved=list(s);
    set("[data-studio-track-mode]",s.source==="letra"?"Acordes de la letra":saved.length?(saved.some(m=>m.estimada)?"Guía con tiempos estimados":saved.some(m=>m.indice!==undefined||m.acorde)?"Guía del coro":"Guía por frases"):(s.estimated?.length?"Seguimiento estimado":"Preparando seguimiento"));
    const detail=q(s.dialog,"[data-studio-position]");
    if(detail.open){
      const inst=q(s.dialog,"[data-studio-instrument]").value;
      const a=acorde(transpose(now||upcoming,s.shift));
      const name=a?(a.acc==="b"||a.acc==="♭"?EB:EN)[a.pc]+a.suffix+(a.bass?"/"+EN[a.bassPc]:""):"";
      const signature=inst+":"+name, root=q(s.dialog,"[data-studio-diagram]");
      if(root.dataset.signature!==signature){
        root.dataset.signature=signature;
        if(name && typeof appCorusDiagramaAcordeNombre==="function")root.innerHTML=appCorusDiagramaAcordeNombre(inst,name,true);
        else root.textContent="Toca un acorde o inicia la reproducción.";
      }
    }
  }
  function updateFollow(s){
    const visible=s.source!=="letra"&&s.blocks.some(b=>b.type==="phrase");
    q(s.dialog,"[data-studio-tracking]").hidden=!visible && !hasChord(s);
    q(s.dialog,"[data-studio-follow-wrap]").hidden=!visible||!timeline(s).length;
    refreshTrack(s);
  }
  function durationChanged(s,d){
    if(!Number.isFinite(d)||d<=0||s.duration===d)return;
    s.duration=d;s.estimated=estimate(s.blocks,d);updateFollow(s);
  }
  function tick(s,t){
    if(!live(s)||!Number.isFinite(t))return;
    s.time=t;updateMarkButton(s);
    const m=activeMark(timeline(s),t);
    if(m)highlight(s,m.linea,m.indice,s.follow);
    else if(s.active!==null&&!s.editing)highlight(s,null,undefined,false);
    refreshTrack(s);
  }
  function seek(s,t){
    if(!s.ready)return;
    try{if(s.audio)s.audio.currentTime=t;else if(s.yt)s.yt.seekTo(t,true);tick(s,t);}catch(_){}
  }
  function updateMarkButton(s){
    const detect=q(s.dialog,"[data-studio-detect]");
    detect.hidden=s.source!=="audio"||!s.editing;
    detect.disabled=!s.ready||s.saving||s.analyzing;
    const button=q(s.dialog,"[data-studio-mark]");
    const available=s.editing && !s.saving && !s.analyzing && s.ready && Number.isFinite(s.time) && s.selected!==null && s.source!=="letra";
    button.disabled=!available;
    const manual=q(s.dialog,"[data-studio-manual]").value.trim();
    button.textContent=available?(manual?"Marcar acorde en ":"Marcar y avanzar · ")+clock(s.time):"Marcar y avanzar";
  }
  function renderMarkers(s){
    const root=q(s.dialog,"[data-studio-marks]");root.replaceChildren();
    const marks=list(s);
    q(s.dialog,"[data-studio-marks-summary]").textContent="Marcas ("+marks.length+")";
    if(!marks.length){const p=document.createElement("p");p.textContent="Sin marcas. Reproduce, selecciona una frase y marca su inicio.";root.appendChild(p);}
    marks.forEach((m,i)=>{
      const row=document.createElement("div");row.className="st-mark-row";
      const time=document.createElement("button");time.type="button";time.textContent=clock(m.segundo);time.title="Ir a la marca";time.addEventListener("click",()=>{selection(s,m.linea,m.indice);seek(s,m.segundo);});
      const label=document.createElement("span");label.textContent=(m.estimada?"≈ ":"")+(markChord(s.blocks,m)?markChord(s.blocks,m)+" · ":"")+describe(s.blocks.find(b=>b.line===m.linea));
      const remove=document.createElement("button");remove.type="button";remove.textContent="×";remove.setAttribute("aria-label","Quitar marca "+clock(m.segundo));remove.addEventListener("click",()=>{
        if(s.saving||s.analyzing)return;
        s.draft[s.source]=s.draft[s.source].filter((_,j)=>j!==i);s.dirty=true;renderMarkers(s);renderKey(s);updateFollow(s);
      });
      row.append(time,label,remove);root.appendChild(row);
    });
  }
  async function loadAudio(s){
    const token=s.mediaEpoch,root=q(s.dialog,"[data-studio-media]");
    setStatus(s,"Cargando grabación…");
    try{
      const data=await api("obtenerAudioCantoral",s.canto,s.revision?{studioRevision:s.revision}:{});
      if(!live(s)||token!==s.mediaEpoch)return;
      if(!data.base64||!data.audio||data.audio.bytes>MAX)throw new Error("Grabación no disponible.");
      const decoded=atob(data.base64);if(decoded.length!==data.audio.bytes)throw new Error("La grabación está incompleta.");
      s.url=URL.createObjectURL(new Blob([Uint8Array.from(decoded,x=>x.charCodeAt(0))],{type:data.audio.mime}));
      const audio=document.createElement("audio");s.audio=audio;audio.controls=true;audio.preload="metadata";audio.src=s.url;
      audio.setAttribute("aria-label","Reproducir grabación");
      audio.addEventListener("loadedmetadata",()=>{if(live(s)&&token===s.mediaEpoch){s.ready=true;s.time=audio.currentTime;durationChanged(s,audio.duration);setStatus(s,"");updateFollow(s);tick(s,audio.currentTime);}});
      audio.addEventListener("durationchange",()=>{if(live(s)&&token===s.mediaEpoch)durationChanged(s,audio.duration);});
      audio.addEventListener("timeupdate",()=>{if(live(s)&&token===s.mediaEpoch)tick(s,audio.currentTime);});
      audio.addEventListener("seeked",()=>{if(live(s)&&token===s.mediaEpoch)tick(s,audio.currentTime);});
      audio.addEventListener("error",()=>{if(live(s)&&token===s.mediaEpoch){s.ready=false;setStatus(s,"No se puede reproducir esta grabación en el dispositivo.");updateMarkButton(s);}});
      root.appendChild(audio);setStatus(s,"Pulsa reproducir.");
    }catch(e){if(live(s)&&token===s.mediaEpoch)setStatus(s,e.message || "No se pudo cargar la grabación.");}
  }
  async function loadVideo(s){
    const token=s.mediaEpoch,root=q(s.dialog,"[data-studio-media]"),id=youtubeId(s.video);
    if(!id)return;
    const frame=document.createElement("iframe");frame.id="ac3940VideoFrame";frame.title="Video del canto";
    const src=new URL("https://www.youtube-nocookie.com/embed/"+id);src.searchParams.set("enablejsapi","1");src.searchParams.set("playsinline","1");
    if(/^https?:$/.test(location.protocol))src.searchParams.set("origin",location.origin);
    frame.src=src.toString();frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";
    const link=document.createElement("a");link.href="https://youtu.be/"+id;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Abrir en YouTube ↗";link.className="st-youtube-link";
    root.append(frame,link);setStatus(s,"Conectando con YouTube…");
    try{
      const YT=await youtubeAPI();
      if(!live(s)||token!==s.mediaEpoch)return;
      s.yt=new YT.Player(frame.id,{events:{
        onReady:()=>{if(live(s)&&token===s.mediaEpoch){s.ready=true;try{durationChanged(s,s.yt.getDuration());}catch(_){}tick(s,0);setStatus(s,"");updateFollow(s);}},
        onError:()=>{if(live(s)&&token===s.mediaEpoch){s.ready=false;setStatus(s,"Este video no permite reproducirse aquí. Usa el enlace de YouTube.");updateMarkButton(s);}}
      }});
      const started=Date.now();
      s.timer=setInterval(()=>{
        if(!live(s)||token!==s.mediaEpoch)return;
        if(!s.ready){if(Date.now()-started>15000)setStatus(s,"No se pudo activar el seguimiento del video. Puedes intentar reproducirlo o abrirlo en YouTube.");return;}
        try{durationChanged(s,s.yt.getDuration());tick(s,s.yt.getCurrentTime());}catch(_){}
      },250);
    }catch(e){if(live(s)&&token===s.mediaEpoch)setStatus(s,"El video puede reproducirse, pero no se pudo activar el seguimiento.");}
  }
  function switchSource(s,id){
    if(!live(s)||s.saving||s.analyzing||s.source===id)return;
    stopMedia(s);s.source=id;s.selected=null;s.selectedChord=undefined;highlight(s,null,undefined,false);
    qa(s.dialog,"[data-line]").forEach(r=>{r.classList.remove("st-selected-line");qa(r,"[data-chord-index]").forEach(c=>c.classList.remove("st-chord-selected"));});
    renderSources(s);setStatus(s,"");renderKey(s);updateFollow(s);
    q(s.dialog,"[data-studio-mark-box]").hidden=id==="letra";
    if(s.editing){q(s.dialog,"[data-studio-selected]").textContent="Toca un acorde o una frase.";q(s.dialog,"[data-studio-manual-wrap]").hidden=true;q(s.dialog,"[data-studio-manual]").value="";renderMarkers(s);updateMarkButton(s);}
    if(id==="audio")loadAudio(s);
    else if(id==="youtube")loadVideo(s);
    else if(!s.blocks.some(b=>b.type==="phrase"))setStatus(s,"");
  }
  function editMode(s,on){
    if(!s.canEdit || s.saving||s.analyzing)return;
    if(on){
      s.editing=true;s.draft=JSON.parse(JSON.stringify(s.guide));s.dirty=false;s.selected=null;s.selectedChord=undefined;
      q(s.dialog,"[data-studio-original]").value=s.draft.tonalidad;
      q(s.dialog,"[data-studio-selected]").textContent="Toca un acorde o una frase.";
      q(s.dialog,"[data-studio-manual-wrap]").hidden=true;q(s.dialog,"[data-studio-manual]").value="";
      setEditStatus(s,"");
    }else{
      if(s.dirty&&!confirm("¿Descartar los cambios de la guía?"))return;
      s.editing=false;s.draft=null;s.dirty=false;s.selected=null;s.selectedChord=undefined;setEditStatus(s,"");
    }
    q(s.dialog,"[data-studio-editor]").hidden=!s.editing;
    q(s.dialog,"[data-studio-edit]").hidden=s.editing;
    q(s.dialog,"[data-studio-mark-box]").hidden=s.source==="letra";
    s.dialog.classList.toggle("st-is-editing",s.editing);
    qa(s.dialog,"[data-line]").forEach(r=>{r.classList.remove("st-selected-line");qa(r,"[data-chord-index]").forEach(c=>c.classList.remove("st-chord-selected"));});
    renderKey(s);renderMarkers(s);updateFollow(s);updateMarkButton(s);
  }
  async function saveGuide(s){
    if(!s.editing||s.saving||s.analyzing)return;
    if(["audio","youtube"].some(m=>s.draft[m].some(x=>x.estimada))&&!confirm("La guía contiene posiciones o tiempos estimados. ¿Guardarla como propuesta visible para los integrantes?"))return;
    s.saving=true;
    const controls=qa(q(s.dialog,"[data-studio-editor]"),"button,select,input");
    controls.forEach(x=>x.disabled=true);setEditStatus(s,"Guardando guía…");
    try{
      const result=await api("guardarStudioCantoral",s.canto,{revision:s.revision,guia:s.draft});
      if(!live(s))return;
      s.guide=result.studio.guia;s.revision=result.studio.revision;s.dirty=false;s.saving=false;
      editMode(s,false);setStatus(s,"Guía guardada. Está disponible para los integrantes con acceso al canto.");
    }catch(e){if(live(s))setEditStatus(s,e.message||"No se pudo guardar la guía.");}
    finally{if(live(s)){s.saving=false;controls.forEach(x=>x.disabled=false);updateMarkButton(s);}}
  }
  async function proposeAudio(s){
    if(!s.editing||s.saving||s.analyzing||s.source!=="audio"||!s.ready||!s.url)return;
    if(!Number.isFinite(s.duration)||s.duration<=0||s.duration>300){setEditStatus(s,"La propuesta funciona con grabaciones de hasta 5 minutos. Usa marcas manuales para este audio.");return;}
    if(list(s).length&&!confirm("¿Sustituir las marcas de este audio por una nueva propuesta estimada? No se modifica la letra ni el video."))return;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio){setEditStatus(s,"Este navegador no permite analizar audio. Puedes preparar las marcas manualmente.");return;}
    const token=s.mediaEpoch;let audioCtx;
    s.analyzing=true;s.audio?.pause();updateMarkButton(s);setEditStatus(s,"Analizando acordes mayores y menores…");
    try{
      audioCtx=new Audio();
      const data=await fetch(s.url).then(r=>r.arrayBuffer());
      const decoded=await audioCtx.decodeAudioData(data);
      if(!live(s)||token!==s.mediaEpoch)return;
      if(decoded.duration>300)throw new Error("La grabación supera 5 minutos.");
      const factor=Math.max(1,Math.floor(decoded.sampleRate/11025)),rate=decoded.sampleRate/factor;
      const channels=Array.from({length:Math.min(decoded.numberOfChannels,2)},(_,i)=>decoded.getChannelData(i));
      const samples=new Float32Array(Math.floor(decoded.length/factor));
      for(let i=0;i<samples.length;i++){
        let sum=0;for(let j=0;j<factor;j++)for(const channel of channels)sum+=channel[i*factor+j]||0;
        samples[i]=sum/(factor*channels.length);
      }
      const frames=[],step=Math.max(1,Math.round(rate*.5));
      for(let k=0;k<samples.length;k+=step){
        if(k% (step*12)===0){
          if(!live(s)||token!==s.mediaEpoch)return;
          setEditStatus(s,"Analizando audio… "+Math.min(99,Math.round(k/samples.length*100))+"%");
          await new Promise(resolve=>setTimeout(resolve,0));
        }
        frames.push({segundo:k/rate,acorde:chordFrame(samples,k,rate)});
      }
      const chords=smoothChords(frames);
      if(!chords.length)throw new Error("No se reconocieron acordes con suficiente confianza. Puedes marcarlos manualmente.");
      const marks=suggestionMarks(s.blocks,s.duration,chords);
      if(!marks.length)throw new Error("Guarda primero la letra del canto.");
      if(!live(s)||token!==s.mediaEpoch)return;
      s.draft.audio=marks;s.dirty=true;renderMarkers(s);renderKey(s);updateFollow(s);tick(s,s.time||0);
      setEditStatus(s,"Propuesta lista ("+chords.length+" cambios). Escucha y corrige; la letra y los acordes son estimados.");
    }catch(e){if(live(s)&&token===s.mediaEpoch)setEditStatus(s,e.message||"No se pudo analizar la grabación.");}
    finally{try{await audioCtx?.close();}catch(_){}if(live(s)&&token===s.mediaEpoch){s.analyzing=false;updateMarkButton(s);}}
  }
  function bind(s){
    const d=s.dialog;
    q(d,"[data-studio-close]").addEventListener("click",()=>close());
    d.addEventListener("cancel",e=>{e.preventDefault();close();});
    qa(d,"[data-studio-step]").forEach(b=>b.addEventListener("click",()=>{s.shift=Math.max(-11,Math.min(11,s.shift+Number(b.dataset.studioStep)));renderKey(s);}));
    q(d,"[data-studio-reset]").addEventListener("click",()=>{s.shift=0;renderKey(s);});
    q(d,"[data-studio-follow]").addEventListener("change",e=>{s.follow=e.target.checked;});
    q(d,"[data-studio-manual]").addEventListener("input",()=>updateMarkButton(s));
    q(d,"[data-studio-position]").addEventListener("toggle",()=>refreshTrack(s));
    q(d,"[data-studio-instrument]").addEventListener("change",()=>refreshTrack(s));
    q(d,"[data-studio-edit]").addEventListener("click",()=>editMode(s,true));
    q(d,"[data-studio-cancel]").addEventListener("click",()=>editMode(s,false));
    q(d,"[data-studio-save]").addEventListener("click",()=>saveGuide(s));
    q(d,"[data-studio-detect]").addEventListener("click",()=>proposeAudio(s));
    q(d,"[data-studio-clear]").addEventListener("click",()=>{
      if(!s.editing||s.saving||s.analyzing||s.source==="letra"||!list(s).length)return;
      if(!confirm("¿Quitar todas las marcas de este medio?"))return;
      s.draft[s.source]=[];s.dirty=true;renderMarkers(s);renderKey(s);updateFollow(s);
    });
    const select=q(d,"[data-studio-original]");const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="Sin definir";select.appendChild(placeholder);
    ["C","C#","Db","D","D#","Eb","E","F","F#","Gb","G","G#","Ab","A","A#","Bb","B"].forEach(n=>["","m"].forEach(m=>{const opt=document.createElement("option");opt.value=n+m;opt.textContent=originalLabel(n+m);select.appendChild(opt);}));
    select.addEventListener("change",()=>{if(s.editing&&!s.saving){s.draft.tonalidad=select.value;s.dirty=true;renderKey(s);}});
    q(d,"[data-studio-mark]").addEventListener("click",()=>{
      if(!s.editing||s.saving||!s.ready||s.selected===null||s.analyzing||!Number.isFinite(s.time)||s.source==="letra")return;
      try{
        const manual=s.selectedChord===undefined?q(d,"[data-studio-manual]").value.trim():"";
        s.draft[s.source]=markAt(s.draft[s.source],s.selected,s.time,s.selectedChord,manual);s.dirty=true;setEditStatus(s,"Marca añadida en "+clock(s.time)+".");renderMarkers(s);renderKey(s);updateFollow(s);
        if(manual){q(d,"[data-studio-manual]").value="";updateMarkButton(s);return;}
        const u=units(s.blocks);const i=u.findIndex(m=>m.linea===s.selected&&m.indice===s.selectedChord);
        const next=i>=0?u[i+1]:u.find(m=>m.linea>=s.selected);
        if(next){selection(s,next.linea,next.indice);q(s.dialog,'[data-line="'+next.linea+'"]')?.scrollIntoView({block:"nearest",behavior:"smooth"});}
      }catch(e){setEditStatus(s,e.message);}
    });
  }
  let historicalIndex=null;
  async function historicalText(canto){
    const page=Number(canto.paginaPdf);
    if(!page || APPCORUS_CANTORAL.filter(c=>Number(c.paginaPdf)===page).length!==1)return "";
    if(typeof appCorusCantoralObtenerPaginas==="function"&&appCorusCantoralObtenerPaginas(canto).length!==1)return "";
    try{
      if(!historicalIndex){
        const r=await fetch("./assets/cantoral/cantoral_texto.json",{cache:"force-cache"});
        if(!r.ok)return "";
        historicalIndex=(await r.json()).paginas||{};
      }
      const entry=historicalIndex[String(page)];
      if(String(entry?.codigo||"").trim().toUpperCase()!==String(canto.codigo).toUpperCase())return "";
      const normalize=x=>String(x||"").trim().normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
      const title=normalize(canto.titulo);
      return String(entry.texto||"").split("\n").filter(l=>{
        const n=normalize(l);return n!==title && n!==String(canto.codigo).toLowerCase()&&!n.startsWith("cantoral nueva alianza")&&!n.startsWith("tiempo liturgico");
      }).join("\n").trim();
    }catch(_){return "";}
  }
  async function open(codigo){
    let canto=APPCORUS_CANTORAL.find(c=>String(c.codigo)===String(codigo));if(!canto)return;
    close(true);window.appCorusCantoralDetenerMedia?.();
    const d=crearDialog(canto),s={dialog:d,canto:{...canto},previous:document.activeElement,source:"letra",audioMeta:canto.audio||null,video:canto.urlVideo||"",
      guide:emptyGuide(),draft:null,revision:"",canEdit:false,editing:false,dirty:false,saving:false,shift:0,follow:true,time:NaN,active:null,activeChord:undefined,selected:null,selectedChord:undefined,duration:NaN,estimated:[],
      blocks:parseSong(canto.letra),mediaEpoch:0,url:"",audio:null,yt:null,timer:0,ready:false};
    current=s;const requested=++epoch;
    document.body.appendChild(d);document.body.classList.add("ac3940-studio-open");
    if(typeof d.showModal==="function"){try{d.showModal();}catch(_){d.setAttribute("open","");}}else{d.setAttribute("open","");d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");}
    bind(s);renderSong(s);renderKey(s);
    if(canto.alcance){
      try{
        const result=await api("obtenerStudioCantoral",s.canto);
        if(!live(s)||requested!==epoch)return;
        const studio=result.studio;
        s.blocks=parseSong(studio.letra);s.audioMeta=studio.audio||null;s.video=studio.urlVideo||"";
        s.guide=studio.guia||emptyGuide();s.revision=studio.revision;s.canEdit=!!studio.puedeEditar && s.blocks.some(b=>b.type==="phrase");
        // Si una marca pertenece a una línea que no produce frase, no intentar destacarla.
        for(const medio of ["audio","youtube"])s.guide[medio]=(s.guide[medio]||[]).filter(m=>validMark(s.blocks,m));
        renderSong(s);renderKey(s);
      }catch(e){if(!live(s)||requested!==epoch)return;q(d,"[data-studio-status]").textContent="Guía no disponible. Puedes consultar la letra: "+e.message;}
    }
    if(!live(s)||requested!==epoch)return;
    if(!s.blocks.some(b=>b.type==="phrase")&&canto.paginaPdf){
      const texto=await historicalText(canto);
      if(!live(s)||requested!==epoch)return;
      if(texto){s.blocks=parseSong(texto);s.canEdit=false;renderSong(s);renderKey(s);}
    }
    q(d,"[data-studio-edit]").hidden=!s.canEdit;
    // La grabación se solicita solamente cuando se abre Studio; nunca desde el índice.
    const initial=s.audioMeta?"audio":youtubeId(s.video)?"youtube":"letra";
    if(initial!=="letra"){switchSource(s,initial);}else{renderSources(s);updateFollow(s);if(!q(d,"[data-studio-status]").textContent.startsWith("Guía no disponible"))setStatus(s,"");}
  }
  window.appCorusStudioAbrir=open;
  window.appCorusStudioCerrar=close;
})();
