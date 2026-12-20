/* AppCorus Studio 3.9.4.4. Vista original de ensayo, aislada del Cantoral. */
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
  // Dos pistas independientes: una frase nunca corta un acorde sostenido.
  function splitTracks(blocks,marks){
    const letra=[],acordes=[];
    for(const m of (marks||[]).filter(m=>validMark(blocks,m))){
      const t={linea:m.linea,segundo:m.segundo,...(m.estimada?{estimada:true}:{})};
      if(!letra.length||letra[letra.length-1].linea!==m.linea)letra.push(t);
      const token=markChord(blocks,m);
      if(token)acordes.push({...t,acorde:token,...(m.indice===undefined?{}:{indice:m.indice})});
    }
    return {letra,acordes};
  }
  function legacyTracks(blocks,marks){
    const pistas=splitTracks(blocks,marks);
    // Las marcas mixtas antiguas no prueban cuándo comienza una frase.
    // Una marca de letra explícita sí puede conservar su precisión original.
    const source=(marks||[]).filter(m=>validMark(blocks,m));
    const lyrics=[];
    for(const m of source){
      const explicit=!markChord(blocks,m)&&m.indice===undefined;
      const candidate={linea:m.linea,segundo:m.segundo,...(!explicit||m.estimada?{estimada:true}:{})};
      if(explicit||!lyrics.length||lyrics[lyrics.length-1].linea!==m.linea)lyrics.push(candidate);
    }
    pistas.letra=lyrics;
    return pistas;
  }
  function confirmedLyrics(marks){return (marks||[]).filter(m=>!m.estimada);}
  function chordPalette(key,existing,written){
    const tonic=acorde(key),notes=tonic?.acc==="b"||tonic?.acc==="♭"?EB:EN;
    const offsets=tonic?.suffix==="m"?[0,7,5,3,8,10,2]:[0,7,9,5,2,4,11];
    const suffix=tonic?.suffix==="m"?["m","m","m","","","","dim"]:["","","m","","m","m","dim"];
    const defaults=tonic?offsets.map((n,i)=>notes[(tonic.pc+n)%12]+suffix[i]):["C","G","Am","F","D","Em","A","Dm","E","Bm","B","G7"];
    return [...new Set([...existing,...written,...defaults].filter(c=>acorde(c)))].slice(0,12);
  }
  const NOTES=["C","C#","Db","D","D#","Eb","E","F","F#","Gb","G","G#","Ab","A","A#","Bb","B"];
  const QUALITIES=[["","Mayor"],["m","Menor"],["7","Séptima (7)"],["m7","Menor 7"],["maj7","Mayor 7"],["sus2","Suspendido 2"],["sus4","Suspendido 4"],["dim","Disminuido"],["aug","Aumentado"],["6","Sexta"],["m6","Menor 6"],["m7b5","Semidisminuido"],["dim7","Disminuido 7"],["9","Novena"],["m9","Menor 9"],["maj9","Mayor 9"],["add9","Add9"],["7b9","7♭9"],["7#9","7♯9"],["11","Onceava"],["13","Treceava"]];
  function validKey(key){return typeof key==="string"&&/^[A-G](?:#|b)?m?$/.test(key);}
  function normalizeTones(marks){
    if(!Array.isArray(marks))return [];
    const result=[];
    for(const m of marks){if(m&&validKey(m.tonalidad)&&Number.isFinite(m.segundo)&&m.segundo>=0&&m.segundo<=7200){
      const segundo=Math.round(m.segundo*10)/10;if(!result.some(x=>x.segundo===segundo))result.push({segundo,tonalidad:m.tonalidad});
    }}
    return result.sort((a,b)=>a.segundo-b.segundo).slice(0,80);
  }
  function tonalidadAt(guide,source,time){
    const original=validKey(guide?.tonalidad)?guide.tonalidad:"";
    if(!["audio","youtube"].includes(source)||!Number.isFinite(time))return original;
    return activeMark(guide?.pistas?.[source]?.tonos||[],time)?.tonalidad||original;
  }
  function captureTone(marks,time,key,replace){
    const segundo=Math.round(time*10)/10;
    if(!validKey(key)||!Number.isFinite(segundo)||segundo<0||segundo>7200)throw new Error("Elige una tonalidad y un tiempo válidos.");
    const next=marks.filter(x=>x.segundo!==replace);
    if(next.some(x=>x.segundo===segundo))throw new Error("Ya hay un cambio de tono en ese tiempo.");
    if(next.length>=80)throw new Error("La guía admite hasta 80 cambios de tonalidad por medio.");
    return [...next,{segundo,tonalidad:key}].sort((a,b)=>a.segundo-b.segundo);
  }
  function formChord(root,quality,bass,custom=""){
    const token=String(custom).trim()||(NOTES.includes(root)&&QUALITIES.some(q=>q[0]===quality)&&(!bass||NOTES.includes(bass))?root+quality+(bass?"/"+bass:""):"");
    return token.length<=24&&acorde(token)?token:"";
  }
  function paletteForKey(key,previous,written,pinned,preferKey=false){
    const suggestions=chordPalette(key,[],[]);
    return chordPalette(key,[...pinned,...(preferKey?suggestions:[]),...previous],written);
  }
  function normalizeGuide(g,blocks){
    const pistas={};
    for(const medio of ["audio","youtube"]){
      const old=g?.pistas?.[medio];
      pistas[medio]={...(old?{letra:(old.letra||[]).filter(m=>validMark(blocks,m)),acordes:(old.acordes||[]).filter(m=>validMark(blocks,m)&&markChord(blocks,m))}:legacyTracks(blocks,g?.[medio])),tonos:normalizeTones(old?.tonos)};
    }
    return {formato:4,tonalidad:g?.tonalidad||"",pistas};
  }
  function captureTrack(marks,mark,replace){
    const t=Math.round(Number(mark.segundo)*10)/10;
    if(!Number.isFinite(t)||t<0||t>7200)throw new Error("Tiempo inválido.");
    const next=marks.filter(m=>m.segundo!==replace);
    if(next.some(m=>Math.abs(m.segundo-t)<.05))throw new Error("Ya hay una marca en ese instante. Corrígela o elige otro tiempo.");
    return markAt(next,mark.linea,t,mark.indice,mark.acorde);
  }
  function proposedChordMarks(blocks,duration,chords,lyrics){
    const refs=lyrics?.length?lyrics:splitTracks(blocks,estimate(blocks,duration)).letra;
    if(!refs.length)return [];
    let marks=[];
    for(const m of chords){
      const line=(activeMark(refs,m.segundo)||refs[0]).linea;
      marks=captureTrack(marks,{linea:line,segundo:m.segundo,acorde:m.acorde});
    }
    return marks.map(m=>({...m,estimada:true}));
  }
  const core={acorde,transpose,chordLine,parseInline,parseSong,activeMark,markAt,units,estimate,markChord,validMark,chordFrame,smoothChords,suggestionMarks,splitTracks,normalizeGuide,captureTrack,proposedChordMarks,legacyTracks,confirmedLyrics,chordPalette,tonalidadAt,captureTone,normalizeTones,formChord,paletteForKey};
  if(typeof module!=="undefined" && module.exports){module.exports=core;return;}

  // El resto solo se ejecuta en la app. Se usa una vista de práctica bajo demanda.
  let current=null,epoch=0,youtubePromise=null;
  const MAX=8*1024*1024;
  const byId=id=>document.getElementById(id);
  const q=(root,sel)=>root.querySelector(sel);
  const qa=(root,sel)=>Array.from(root.querySelectorAll(sel));
  const emptyGuide=()=>normalizeGuide({},[]);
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
    if(!data.ok){
      const message=data.error||"No fue posible completar la solicitud.";
      if(accion==="guardarStudioCantoral"&&/400 marcas por medio|guía no es válida/i.test(message)&&extras.guia?.pistas)throw new Error(message+" Si todavía usas el backend anterior a 3.9.4.2, actualízalo.");
      throw new Error(message);
    }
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
            <div class="st-mark-box" data-studio-mark-box hidden>
              <div class="st-source st-edit-mode" role="group" aria-label="Qué sincronizar">
                <button type="button" data-studio-mode="acordes" aria-pressed="true">Acordes</button>
                <button type="button" data-studio-mode="letra" aria-pressed="false">Letra</button>
              </div>
              <div class="st-speed"><label>Velocidad <select data-studio-speed><option value="1">Normal</option><option value=".75">75%</option><option value=".5">50%</option></select></label><small data-studio-progress></small></div>
              <label class="st-pause-choice"><input type="checkbox" data-studio-pause-mark> Pausar al marcar</label>
              <div class="st-quick-wrap" data-studio-quick-wrap hidden>
                <div class="st-quick-title st-quick-heading"><span data-studio-palette-key>Acordes sugeridos</span><button type="button" data-studio-mod-toggle>Cambiar tono</button></div>
                <div class="st-quick" data-studio-quick></div>
                <button type="button" data-studio-add class="st-more-chords">+ Otro acorde</button>
                <details class="st-used" data-studio-used-wrap hidden><summary>Otros acordes del canto</summary><div class="st-quick" data-studio-used></div></details>
                <section class="st-modulation" data-studio-mod-panel hidden>
                  <label class="st-label">Nueva tonalidad<select data-studio-mod-key aria-label="Nueva tonalidad"></select></label>
                  <div class="st-guide-tools st-mod-tools"><button type="button" data-studio-mod-step="1">+½ tono</button><button type="button" data-studio-mod-step="2">+1 tono</button><button type="button" class="st-primary" data-studio-mod-mark>Marcar cambio</button></div>
                  <div data-studio-mod-list></div><button type="button" data-studio-mod-undo hidden>Deshacer cambio tonal</button>
                </section>
              </div>
              <p class="st-guide-hint" data-studio-capture-hint>Reproduce y marca cuando escuches el cambio.</p><div class="st-guided"><div><small>Anterior</small><strong data-studio-prev>—</strong></div><div class="st-guided-current"><small>Marca ahora</small><strong data-studio-selected>—</strong></div><div><small>Siguiente</small><strong data-studio-upcoming>—</strong></div></div>
              <section class="st-builder" data-studio-manual-wrap hidden>
                <div class="st-builder-fields"><label class="st-label">Nota<select data-studio-root></select></label><label class="st-label">Tipo<select data-studio-quality></select></label><label class="st-label">Bajo<select data-studio-bass></select></label></div>
                <label class="st-label">O escribe otro acorde<input data-studio-manual type="text" maxlength="24" placeholder="Ej. F#7, Bbmaj7, D/F#" autocomplete="off"></label>
                <div class="st-builder-actions"><strong data-studio-built>—</strong><button type="button" data-studio-pin>Añadir a paleta</button><button type="button" data-studio-builder-cancel>Cancelar</button></div>
              </section>
              <button type="button" class="st-mark st-primary" data-studio-mark disabled>Marcar y avanzar</button>
              <div class="st-last-mark" data-studio-last-wrap hidden><span data-studio-last></span><div class="st-nudge"><button type="button" data-studio-resume hidden>▶ Continuar</button><button type="button" data-studio-nudge="-0.2" aria-label="Mover última marca 0.2 segundos antes">−0.2 s</button><button type="button" data-studio-nudge="0.2" aria-label="Mover última marca 0.2 segundos después">+0.2 s</button></div></div>
              <button type="button" data-studio-rebuild-lyrics class="st-rebuild" hidden>Preparar letra desde el inicio</button>
              <div class="st-guide-tools"><button type="button" data-studio-rewind>↶ 2 s</button><button type="button" data-studio-back>‹ Anterior</button><button type="button" data-studio-forward>Siguiente ›</button><button type="button" data-studio-undo>Deshacer</button></div>
              <details class="st-marks" data-studio-details><summary data-studio-marks-summary>Corregir marcas (0)</summary><div data-studio-marks></div><button type="button" data-studio-clear>Quitar marcas de esta pista</button></details>
              <button type="button" data-studio-detect class="st-detect" hidden>Proponer acordes del audio</button>
            </div>
            <details class="st-marks"><summary>Tonalidad original</summary><label class="st-label"><select data-studio-original aria-label="Tonalidad original"></select></label></details>
            <button type="button" data-studio-preview>Probar guía</button>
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
  function hasChord(s){return s.blocks.some(b=>b.chunks?.some(c=>c.chord))||tracks(s).acordes.length>0;}
  function currentKey(s){return tonalidadAt(s.editing?s.draft:s.guide,s.source,Number.isFinite(s.time)?s.time:mediaTime(s));}
  function refreshKeyLabel(s){
    const key=currentKey(s),label=q(s.dialog,"[data-studio-key-label]"),value=q(s.dialog,"[data-studio-key]");
    const name=key?originalLabel(transpose(key,s.shift)):(s.shift===0?"Original":(s.shift>0?"+":"")+s.shift+" semitonos");
    const title=key?(tracks(s).tonos?.length?"Tonalidad actual":"Tonalidad"):"Acordes";
    if(label.textContent!==title)label.textContent=title;
    if(value.textContent!==name)value.textContent=name;
    q(s.dialog,".st-key").hidden=!hasChord(s)&&!key;
    if(s.editing&&!s.preview&&s.mode==="acordes"&&s.source!=="letra"&&s.paletteKey!==s.source+":"+key)renderQuick(s);
  }
  function renderKey(s){
    refreshKeyLabel(s);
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
  function tracks(s){
    if(!["audio","youtube"].includes(s.source))return {letra:[],acordes:[],tonos:[]};
    const g=s.editing?s.draft:s.guide;
    return g?.pistas?.[s.source]||legacyTracks(s.blocks,g?.[s.source]);
  }
  function list(s){return tracks(s)[s.mode||"acordes"];}
  function effectiveTracks(s){
    const t=tracks(s),est=splitTracks(s.blocks,s.estimated||[]);
    return {letra:confirmedLyrics(t.letra),acordes:t.acordes.length?t.acordes:est.acordes};
  }
  function queue(s){
    const phrases=s.blocks.filter(b=>b.type==="phrase"&&b.chunks.some(c=>c.text.trim())).map(b=>({linea:b.line}));
    const marks=list(s);
    if(s.mode==="letra")return phrases;
    const written=units(s.blocks).filter(m=>m.indice!==undefined).map(m=>({...m,acorde:markChord(s.blocks,m)}));
    return written.length&&!marks.some(m=>m.indice===undefined)?written:marks.map(m=>({...m,replace:m.segundo}));
  }
  function targetLabel(s,m){return m?(s.mode==="acordes"?markChord(s.blocks,m):describe(s.blocks.find(b=>b.line===m.linea))):"—";}
  function matchingMark(s,m){if(m?.replace!==undefined)return list(s).find(x=>x.segundo===m.replace);
    const matches=list(s).filter(x=>x.linea===m?.linea&&(s.mode==="letra"||x.indice===m.indice));
    return matches.find(x=>!x.estimada)||matches[0];}
  function guideSelect(s,i){
    s.queue=queue(s);s.cursor=Math.max(0,Math.min(i,s.queue.length));s.manual=false;
    const m=s.queue[s.cursor];
    selection(s,m?.linea??null,m?.indice);
    if(m&&!s.preview)q(s.dialog,'[data-line="'+m.linea+'"]')?.scrollIntoView({block:"nearest",behavior:"smooth"});
    q(s.dialog,"[data-studio-manual-wrap]").hidden=true;q(s.dialog,"[data-studio-manual]").value="";
    q(s.dialog,"[data-studio-prev]").textContent=targetLabel(s,s.queue[s.cursor-1]);
    q(s.dialog,"[data-studio-selected]").textContent=targetLabel(s,m)||(s.mode==="letra"?"Frase":"Acorde");
    if(!m)q(s.dialog,"[data-studio-selected]").textContent=s.queue.length?"Listo":s.mode==="acordes"?"Agrega un acorde":"Sin frases";
    q(s.dialog,"[data-studio-upcoming]").textContent=targetLabel(s,s.queue[s.cursor+1]);
    q(s.dialog,"[data-studio-progress]").textContent=s.cursor===s.queue.length&&s.queue.length?"Lista":s.queue.length?(s.cursor+1)+" / "+s.queue.length:"";
    updateMarkButton(s);
  }
  function startQueue(s){
    const u=queue(s),i=u.findIndex(m=>{const x=matchingMark(s,m);return !x||x.estimada;});
    guideSelect(s,i<0?u.length:i);
  }
  function selection(s,line,indice){
    s.selected=line;s.selectedChord=indice;
    qa(s.dialog,"[data-line]").forEach(r=>{
      const on=Number(r.dataset.line)===line;
      r.classList.toggle("st-selected-line",on&&s.editing&&!s.preview);
      qa(r,"[data-chord-index]").forEach(c=>c.classList.toggle("st-chord-selected",on&&s.editing&&!s.preview&&Number(c.dataset.chordIndex)===indice));
    });
  }
  function selectLine(s,line,indice){
    if(s.saving||s.analyzing)return;
    if(s.editing&&!s.preview){
      const i=queue(s).findIndex(m=>m.linea===line&&(s.mode==="letra"||indice===undefined||m.indice===indice));
      if(i>=0)guideSelect(s,i);
      else if(s.mode==="acordes"){selection(s,line,undefined);addManual(s);}
      return;
    }
    const t=effectiveTracks(s),marks=(indice===undefined?t.letra:t.acordes).filter(m=>m.linea===line&&(indice===undefined||m.indice===indice));
    if(marks.length && s.ready){
      const t=marks.sort((a,b)=>Math.abs(a.segundo-(s.time||0))-Math.abs(b.segundo-(s.time||0)))[0].segundo;
      seek(s,t);
    }else if(s.source==="letra"){highlight(s,line,indice,false);refreshTrack(s);}
  }
  function highlight(s,line,indice,scroll,chordLine=line){
    const change=s.active!==line, changeChord=s.activeChord!==indice||s.activeChordLine!==chordLine;
    if(!change&&!changeChord)return;
    s.active=line;s.activeChord=indice;s.activeChordLine=chordLine;
    for(const row of qa(s.dialog,"[data-line]")){
      const on=line!==null && Number(row.dataset.line)===line;
      row.classList.toggle("st-active-line",on);
      qa(row,"[data-chord-index]").forEach(c=>c.classList.toggle("st-chord-playing",Number(row.dataset.line)===chordLine&&Number(c.dataset.chordIndex)===indice));
      if(on && change && scroll && (!s.editing||s.preview))row.scrollIntoView({block:"center",behavior:"smooth"});
    }
  }
  function refreshTrack(s){
    refreshKeyLabel(s);
    const t=effectiveTracks(s).acordes, playing=activeMark(t,Number.isFinite(s.time)?s.time:-1);
    const now=s.source==="letra"?markChord(s.blocks,{linea:s.active,indice:s.activeChord}):markChord(s.blocks,playing);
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
    const saved=tracks(s),hasLyrics=s.blocks.some(b=>b.type==="phrase"&&b.chunks.some(c=>c.text.trim()));
    const confirmed=confirmedLyrics(saved.letra);
    const total=s.blocks.filter(b=>b.type==="phrase"&&b.chunks.some(c=>c.text.trim())).length;
    const l=!confirmed.length?"Letra sin sincronizar":new Set(confirmed.map(m=>m.linea)).size<total||saved.letra.some(m=>m.estimada)?"Letra parcial":"Letra marcada";
    const c=saved.acordes.length?(saved.acordes.some(m=>m.estimada)?"Acordes estimados":"Acordes marcados"):"Acordes estimados";
    set("[data-studio-track-mode]",s.source==="letra"?"Acordes de la letra":[hasLyrics?l:"",hasChords?c:""].filter(Boolean).join(" · ")||"Sin guía");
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
    q(s.dialog,"[data-studio-follow-wrap]").hidden=!visible||!effectiveTracks(s).letra.length;
    refreshTrack(s);
  }
  function durationChanged(s,d){
    if(!Number.isFinite(d)||d<=0||s.duration===d)return;
    s.duration=d;s.estimated=estimate(s.blocks,d);updateFollow(s);
  }
  function tick(s,t){
    if(!live(s)||!Number.isFinite(t))return;
    s.time=t;updateMarkButton(s);
    const tracks=effectiveTracks(s),l=activeMark(tracks.letra,t),c=activeMark(tracks.acordes,t);
    highlight(s,s.follow?l?.linea??null:null,c?.indice,s.follow,c?.linea??null);
    refreshTrack(s);
  }
  function seek(s,t){
    if(!s.ready)return;
    try{if(s.audio)s.audio.currentTime=t;else if(s.yt)s.yt.seekTo(t,true);tick(s,t);}catch(_){}
  }
  function mediaTime(s){
    try{const t=s.audio?s.audio.currentTime:s.yt?s.yt.getCurrentTime():s.time;return Number.isFinite(t)?t:s.time;}catch(_){return s.time;}
  }
  function changeTrack(s,next){
    const key=s.source+":"+s.mode;
    s.history=s.history||{};
    const h=s.history[key]||(s.history[key]=[]);
    h.push(list(s).map(m=>({...m})));if(h.length>20)h.shift();
    s.draft.pistas[s.source][s.mode]=next;s.dirty=true;
    renderMarkers(s);renderKey(s);updateFollow(s);if(Number.isFinite(mediaTime(s)))tick(s,mediaTime(s));
  }
  function builtChord(s){
    const d=s.dialog;return formChord(q(d,"[data-studio-root]").value,q(d,"[data-studio-quality]").value,q(d,"[data-studio-bass]").value,q(d,"[data-studio-manual]").value);
  }
  function addManual(s){
    if(!s.editing||s.saving||s.analyzing||s.mode!=="acordes"||s.source==="letra")return;
    s.manual=true;
    q(s.dialog,"[data-studio-manual-wrap]").hidden=false;q(s.dialog,"[data-studio-manual]").value="";
    q(s.dialog,"[data-studio-selected]").textContent="Nuevo acorde";
    q(s.dialog,"[data-studio-prev]").textContent="—";q(s.dialog,"[data-studio-upcoming]").textContent="—";
    q(s.dialog,"[data-studio-root]").focus?.();updateMarkButton(s);
  }
  function pauseMedia(s){
    try{if(s.audio)s.audio.pause();else if(s.yt)s.yt.pauseVideo();}catch(_){}
  }
  function mediaPaused(s){
    try{return s.audio?!!s.audio.paused:s.yt?s.yt.getPlayerState()!==1:false;}catch(_){return false;}
  }
  function resumeMedia(s){
    if(!s.editing||s.saving||s.analyzing||!s.ready)return;
    try{
      if(s.audio){const p=s.audio.play();if(p?.catch)p.catch(()=>setEditStatus(s,"Pulsa reproducir en el control de audio."));}
      else if(s.yt)s.yt.playVideo();
      updateMarkButton(s);
    }catch(_){setEditStatus(s,"Pulsa reproducir en el control del medio.");}
  }
  function markKey(s){return s.source+":"+s.mode;}
  function getLast(s){return s.lastMarks?.[markKey(s)];}
  function pinChord(s,token){
    if(!s.editing||s.saving||s.analyzing||s.mode!=="acordes"||!acorde(token))return;
    s.pinned={...(s.pinned||{})};
    const pins=s.pinned[s.source]||[];
    s.pinned[s.source]=[token,...pins.filter(c=>c!==token)].slice(0,5);
    // No cambia el orden de los botones existentes, salvo el último espacio si es necesario.
    if(!s.palette?.includes(token)){
      if(!s.palette)s.palette=[];
      if(s.palette.length<12)s.palette.push(token);
      else{let i=s.palette.length-1;while(i>0&&s.pinned[s.source].includes(s.palette[i]))i--;s.palette[i]=token;}
    }
    renderQuick(s);
  }
  function renderQuick(s){
    const root=q(s.dialog,"[data-studio-quick]");
    if(!s.editing||s.mode!=="acordes"||s.source==="letra")return;
    const tone=currentKey(s),key=s.source+":"+tone;
    const used=list(s).map(m=>markChord(s.blocks,m)).filter(Boolean);
    const written=units(s.blocks).map(m=>markChord(s.blocks,m)).filter(Boolean);
    const pins=s.pinned?.[s.source]||[];
    if(s.paletteKey!==key){
      s.paletteKey=key;
      const isChange=!!tracks(s).tonos?.length;
      s.palette=paletteForKey(tone,used,written,pins,isChange);
    }else{
      for(const token of [...new Set(used)]){
        if(s.palette.includes(token))continue;
        if(s.palette.length<12)s.palette.push(token);
        else if(!tracks(s).tonos?.length){let i=s.palette.length-1;while(i>=0&&(used.includes(s.palette[i])||written.includes(s.palette[i])||pins.includes(s.palette[i])))i--;if(i>=0)s.palette[i]=token;}
      }
    }
    q(s.dialog,"[data-studio-palette-key]").textContent=tone?"Sugeridos · "+originalLabel(tone):"Acordes sugeridos";
    const draw=(el,tokens)=>{
      const signature=tokens.join("|");if(el.dataset.palette===signature)return;
      el.dataset.palette=signature;el.replaceChildren();
      for(const token of tokens){
        const b=document.createElement("button");b.type="button";b.textContent=token;b.dataset.quickChord=token;b.disabled=s.saving||s.analyzing||!s.ready;
        b.setAttribute("aria-label","Marcar "+token);b.addEventListener("click",()=>captureNow(s,token));el.appendChild(b);
      }
    };
    draw(root,s.palette);
    const extra=[...new Set([...used,...written,...pins])].filter(c=>!s.palette.includes(c));
    q(s.dialog,"[data-studio-used-wrap]").hidden=!extra.length;draw(q(s.dialog,"[data-studio-used]"),extra);
  }
  function tones(s){return tracks(s).tonos||[];}
  function updateTones(s,next,time=mediaTime(s)){
    s.toneHistory=s.toneHistory||{};
    const h=s.toneHistory[s.source]||(s.toneHistory[s.source]=[]);
    h.push(tones(s).map(m=>({...m})));if(h.length>20)h.shift();
    s.draft.pistas[s.source].tonos=next;s.dirty=true;
    s.time=time;s.paletteKey="";renderQuick(s);renderTones(s);refreshTrack(s);updateMarkButton(s);
  }
  function markTone(s){
    if(!s.editing||s.preview||s.saving||s.analyzing||!s.ready||s.source==="letra"||s.mode!=="acordes")return;
    try{
      if(s.backendFormat!==4)throw new Error("Actualiza el backend para guardar cambios de tono.");
      const time=mediaTime(s),key=q(s.dialog,"[data-studio-mod-key]").value;
      if(!Number.isFinite(time)||time<0||time>s.duration)throw new Error("Elige un tiempo dentro de la grabación.");
      const t=Math.min(Math.round(time*10)/10,Math.floor(s.duration*10)/10),existing=tones(s).find(x=>x.segundo===t);
      const next=captureTone(tones(s),t,key,existing?.segundo);
      if(q(s.dialog,"[data-studio-pause-mark]").checked){pauseMedia(s);seek(s,Math.min(t,s.duration));}
      updateTones(s,next,t);
      setEditStatus(s,"Cambio de tono · "+originalLabel(key)+" · "+clock(t)+".");
      q(s.dialog,"[data-studio-mod-panel]").hidden=true;
    }catch(e){setEditStatus(s,e.message);}
  }
  function renderTones(s){
    if(!s.editing||s.source==="letra")return;
    const root=q(s.dialog,"[data-studio-mod-list]");root.replaceChildren();
    for(const m of tones(s)){
      const row=document.createElement("div");row.className="st-mod-row";
      const jump=document.createElement("button");jump.type="button";jump.textContent=clock(m.segundo)+"."+Math.round(m.segundo*10)%10;jump.addEventListener("click",()=>{pauseMedia(s);seek(s,m.segundo);q(s.dialog,"[data-studio-mod-key]").value=m.tonalidad;});
      const label=document.createElement("span");label.textContent=originalLabel(m.tonalidad);
      const move=delta=>{if(s.saving||s.analyzing)return;try{
        const t=Math.round((m.segundo+delta)*10)/10;if(t<0||t>s.duration)throw new Error("Tiempo fuera de la grabación.");
        updateTones(s,captureTone(tones(s),t,m.tonalidad,m.segundo));setEditStatus(s,"Tiempo del cambio tonal ajustado.");
      }catch(e){setEditStatus(s,e.message);}};
      const make=(text,fn,aria)=>{const b=document.createElement("button");b.type="button";b.textContent=text;b.setAttribute("aria-label",aria);b.addEventListener("click",fn);return b;};
      row.append(jump,label,make("−.2",()=>move(-.2),"Mover cambio 0.2 segundos antes"),make("+.2",()=>move(.2),"Mover cambio 0.2 segundos después"),make("Quitar",()=>{if(!s.saving&&!s.analyzing){updateTones(s,tones(s).filter(x=>x.segundo!==m.segundo));setEditStatus(s,"Cambio tonal quitado.");}},"Quitar cambio tonal"));
      root.appendChild(row);
    }
    q(s.dialog,"[data-studio-mod-undo]").hidden=!s.toneHistory?.[s.source]?.length;
  }
  function captureNow(s,quickToken){
    if(!s.editing||s.preview||s.saving||!s.ready||s.analyzing||s.source==="letra")return;
    if(quickToken&&s.mode!=="acordes")return;
    try{
      const time=mediaTime(s);if(!Number.isFinite(time)||time<0||time>s.duration)return;
      const target=s.queue?.[s.cursor],manual=s.manual||!!quickToken;
      let m,old;
      if(manual){
        const chord=quickToken||builtChord(s);
        if(!acorde(chord))throw new Error("Escribe un acorde válido, por ejemplo Do, Lam o Sol7.");
        const l=activeMark(effectiveTracks(s).letra,time);
        m={linea:l?.linea??s.selected??s.blocks.find(b=>b.type==="phrase")?.line,acorde:chord,segundo:time};
      }else{
        if(!target)return;
        old=matchingMark(s,target);
        if(target.replace===undefined&&old&&!old.estimada&&Math.abs(old.segundo-time)>.05)old=undefined;
        m=s.mode==="letra"?{linea:target.linea,segundo:time}:{linea:target.linea,indice:target.indice,acorde:markChord(s.blocks,target),segundo:time};
      }
      // Si la marca heredada aproximada ocupa justo este tiempo, confirmar esa marca
      // en vez de impedir la captura. Nunca sustituir otra marca confirmada.
      let base=list(s);
      const same=base.find(x=>Math.abs(x.segundo-Math.round(time*10)/10)<.05);
      if(same?.estimada&&s.mode==="letra"){
        if(old&&old.segundo!==same.segundo)base=base.filter(x=>x!==same);
        else old=same;
      }
      const index=s.cursor,next=captureTrack(base,m,old?.segundo),saved=next.find(x=>x.segundo===Math.round(time*10)/10);
      s.lastMarks=s.lastMarks||{};s.lastMarks[markKey(s)]=saved;
      if(q(s.dialog,"[data-studio-pause-mark]").checked)pauseMedia(s);
      changeTrack(s,next);
      setEditStatus(s,"Marca registrada · "+clock(time)+".");
      if(manual){if(!quickToken||!s.palette?.includes(m.acorde))pinChord(s,m.acorde);startQueue(s);}else guideSelect(s,index+1);
      renderQuick(s);updateMarkButton(s);
    }catch(e){setEditStatus(s,e.message);}
  }
  function nudgeLast(s,delta){
    if(!s.editing||s.preview||s.saving||s.analyzing)return;
    const last=getLast(s);if(!last||!list(s).some(x=>x.segundo===last.segundo))return;
    const t=Math.round((last.segundo+delta)*10)/10;
    if(!Number.isFinite(s.duration)||t<0||t>s.duration){setEditStatus(s,"La marca debe estar dentro de la grabación.");return;}
    try{
      const marks=captureTrack(list(s),{...last,segundo:t},last.segundo);
      s.lastMarks[markKey(s)]=marks.find(m=>m.segundo===t);
      changeTrack(s,marks);setEditStatus(s,"Tiempo de la última marca ajustado.");
      // Mantiene el elemento siguiente seleccionado mientras se escucha.
      updateMarkButton(s);
    }catch(e){setEditStatus(s,e.message);}
  }
  function rebuildLyrics(s){
    if(!s.editing||s.preview||s.source==="letra"||s.saving||s.analyzing||s.mode!=="letra")return;
    if(list(s).length&&!confirm("¿Preparar la letra desde cero? Se conservan los acordes y podrás deshacer este cambio antes de guardar."))return;
    pauseMedia(s);
    if(list(s).length)changeTrack(s,[]);
    if(s.lastMarks)delete s.lastMarks[markKey(s)];
    seek(s,0);guideSelect(s,0);setEditStatus(s,"Pulsa reproducir. Marca cada frase justo cuando empieza a cantarse, dejando la introducción sin marca.");
  }
  function updateMarkButton(s){
    const busy=s.saving||s.analyzing,editing=s.editing&&!s.preview,mode=s.mode||"acordes";
    const detect=q(s.dialog,"[data-studio-detect]");
    detect.hidden=s.source!=="audio"||!editing||mode!=="acordes";
    detect.disabled=!s.ready||busy;
    const button=q(s.dialog,"[data-studio-mark]"),manual=builtChord(s);
    const available=editing&&!busy&&s.ready&&Number.isFinite(mediaTime(s))&&s.source!=="letra"&&(s.manual?!!manual:!!s.queue?.[s.cursor]);
    button.disabled=!available;
    const showGuide=mode==="letra"||s.manual||!!s.queue?.[s.cursor];
    q(s.dialog,".st-guided").hidden=!showGuide;
    button.hidden=!showGuide;
    q(s.dialog,"[data-studio-back]").hidden=mode==="acordes"&&!showGuide;
    q(s.dialog,"[data-studio-forward]").hidden=mode==="acordes"&&!showGuide;
    const label=s.manual?"Marcar acorde":mode==="letra"?"Marcar frase y avanzar":"Marcar acorde y avanzar";if(button.textContent!==label)button.textContent=label;
    const hint=q(s.dialog,"[data-studio-capture-hint]"),message=mode==="letra"?"Reproduce y marca al comenzar cada frase.":"Reproduce y marca al escuchar cada cambio.";if(hint.textContent!==message)hint.textContent=message;hint.hidden=mode==="acordes"&&!showGuide;
    const quick=q(s.dialog,"[data-studio-quick-wrap]");
    quick.hidden=!editing||mode!=="acordes"||s.source==="letra";
    qa(quick,"button").forEach(b=>b.disabled=busy||!s.ready);
    q(s.dialog,"[data-studio-rebuild-lyrics]").hidden=!editing||mode!=="letra"||s.source==="letra";
    q(s.dialog,"[data-studio-rebuild-lyrics]").disabled=busy||!s.ready;
    q(s.dialog,"[data-studio-rewind]").disabled=busy||!s.ready;
    const last=getLast(s);
    q(s.dialog,"[data-studio-last-wrap]").hidden=!editing||!last;
    const resume=q(s.dialog,"[data-studio-resume]");resume.hidden=!editing||!last||!q(s.dialog,"[data-studio-pause-mark]").checked||!mediaPaused(s);resume.disabled=busy||!s.ready;
    if(last){const el=q(s.dialog,"[data-studio-last]"),labelLast="Última: "+targetLabel(s,last)+" · "+clock(last.segundo)+"."+Math.round(last.segundo*10)%10;if(el.textContent!==labelLast)el.textContent=labelLast;}
    qa(s.dialog,"[data-studio-nudge]").forEach(b=>b.disabled=busy||!last);
    const built=q(s.dialog,"[data-studio-built]");
    if(built.textContent!==(manual||"—"))built.textContent=manual||"—";
    q(s.dialog,"[data-studio-pin]").disabled=busy||!manual;
    q(s.dialog,"[data-studio-mod-mark]").disabled=busy||!s.ready;
    q(s.dialog,"[data-studio-mod-toggle]").disabled=busy||!s.ready;
    q(s.dialog,"[data-studio-add]").hidden=mode!=="acordes";
    q(s.dialog,"[data-studio-add]").disabled=busy;
    q(s.dialog,"[data-studio-back]").disabled=busy||!(s.cursor>0);
    q(s.dialog,"[data-studio-forward]").disabled=busy||!(s.cursor<(s.queue?.length||0));
    q(s.dialog,"[data-studio-undo]").disabled=busy||!s.history?.[s.source+":"+mode]?.length;
  }
  function renderMarkers(s){
    const root=q(s.dialog,"[data-studio-marks]");root.replaceChildren();
    const marks=list(s);
    q(s.dialog,"[data-studio-marks-summary]").textContent="Corregir marcas ("+marks.length+")";
    if(!marks.length){const p=document.createElement("p");p.textContent="Reproduce y marca cuando escuches el inicio.";root.appendChild(p);}
    marks.forEach(m=>{
      const row=document.createElement("div");row.className="st-mark-row";
      const time=document.createElement("button");time.type="button";time.textContent=clock(m.segundo)+"."+Math.round(m.segundo*10)%10;time.title="Escuchar desde aquí";time.addEventListener("click",()=>seek(s,m.segundo));
      const label=document.createElement("span");label.textContent=(m.estimada?"≈ ":"")+targetLabel(s,m);
      const edit=document.createElement("button");edit.type="button";edit.textContent="Corregir";edit.addEventListener("click",()=>{
        if(s.saving||s.analyzing)return;seek(s,m.segundo);correction(s,row,m);
      });
      row.append(time,label,edit);root.appendChild(row);
    });
    updateMarkButton(s);
  }
  function correction(s,row,m){
    const root=q(s.dialog,"[data-studio-marks]");
    root.querySelectorAll(".st-correction").forEach(e=>e.remove());
    const panel=document.createElement("div");panel.className="st-correction";
    const t=document.createElement("input");t.type="number";t.min="0";t.max=String(s.duration||7200);t.step=".1";t.value=String(m.segundo);t.setAttribute("aria-label","Tiempo en segundos");
    const lab=document.createElement("label");lab.textContent="Tiempo (segundos)";lab.appendChild(t);panel.appendChild(lab);
    function btn(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",fn);return b;}
    const step=delta=>{t.value=String(Math.round(Math.max(0,Math.min(s.duration||7200,Number(t.value)+delta))*10)/10);seek(s,Number(t.value));};
    const controls=document.createElement("div");controls.className="st-guide-tools";controls.append(btn("−0.5 s",()=>step(-.5)),btn("+0.5 s",()=>step(.5)),btn("Usar tiempo actual",()=>{t.value=String(Math.round(mediaTime(s)*10)/10);}));
    panel.appendChild(controls);
    const v=document.createElement(s.mode==="acordes"?"input":"select");v.setAttribute("aria-label",s.mode==="acordes"?"Acorde":"Frase");
    if(s.mode==="acordes"){v.value=markChord(s.blocks,m);v.maxLength=24;}
    else{for(const b of s.blocks.filter(b=>b.type==="phrase")){const o=document.createElement("option");o.value=String(b.line);o.textContent=describe(b);v.appendChild(o);}v.value=String(m.linea);}
    panel.appendChild(v);
    const actions=document.createElement("div");actions.className="st-guide-tools";
    actions.append(btn("Aplicar",()=>{
      if(s.saving||s.analyzing)return;
      try{
        if(t.value===""||Number(t.value)>s.duration)throw new Error("Indica un tiempo dentro de la grabación.");
        const token=v.value.trim();
        if(s.mode==="acordes"&&!acorde(token))throw new Error("Escribe un acorde válido.");
        const next=s.mode==="acordes"?{...m,acorde:token,segundo:Number(t.value)}:{linea:Number(v.value),segundo:Number(t.value)};
        if(s.lastMarks)delete s.lastMarks[markKey(s)];changeTrack(s,captureTrack(list(s),next,m.segundo));startQueue(s);renderQuick(s);setEditStatus(s,"Marca corregida.");
      }catch(e){setEditStatus(s,e.message);}
    }),btn("Quitar",()=>{if(!s.saving&&!s.analyzing){if(s.lastMarks)delete s.lastMarks[markKey(s)];changeTrack(s,list(s).filter(x=>x.segundo!==m.segundo));startQueue(s);}}),btn("Cancelar",()=>panel.remove()));
    panel.appendChild(actions);row.after(panel);
  }
  function playbackSpeed(s,value=1){
    let rate=Number(value)||1;
    if(s.audio){s.audio.playbackRate=rate;try{s.audio.preservesPitch=true;}catch(_){}}
    if(s.yt){try{const rates=s.yt.getAvailablePlaybackRates();if(!rates.includes(rate))rate=1;s.yt.setPlaybackRate(rate);}catch(_){rate=1;}}
    q(s.dialog,"[data-studio-speed]").value=String(rate===1?1:rate===.5?".5":".75");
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
      audio.addEventListener("play",()=>{if(live(s)&&token===s.mediaEpoch)updateMarkButton(s);});
      audio.addEventListener("pause",()=>{if(live(s)&&token===s.mediaEpoch)updateMarkButton(s);});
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
    q(s.dialog,"[data-studio-preview]").hidden=id==="letra";
    if(s.editing){s.mode=s.mode||"acordes";q(s.dialog,"[data-studio-mod-panel]").hidden=true;startQueue(s);renderMarkers(s);renderQuick(s);renderTones(s);playbackSpeed(s);}
    if(id==="audio")loadAudio(s);
    else if(id==="youtube")loadVideo(s);
    else if(!s.blocks.some(b=>b.type==="phrase"))setStatus(s,"");
  }
  function editMode(s,on){
    if(!s.canEdit || s.saving||s.analyzing)return;
    if(on){
      s.editing=true;s.draft=normalizeGuide(s.guide,s.blocks);s.dirty=false;s.history={};s.toneHistory={};s.pinned={};s.lastMarks={};s.paletteKey="";s.mode="acordes";s.preview=false;s.shift=0;
      q(s.dialog,"[data-studio-original]").value=s.draft.tonalidad;
      qa(s.dialog,"[data-studio-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.studioMode===s.mode)));
      startQueue(s);renderQuick(s);renderTones(s);q(s.dialog,"[data-studio-mod-panel]").hidden=true;setEditStatus(s,s.backendFormat!==4?"Actualiza primero el backend de Apps Script a V3.9.4.4 para guardar.":"");q(s.dialog,"[data-studio-details]").open=false;
    }else{
      if(s.dirty&&!confirm("¿Descartar los cambios de la guía?"))return;
      s.editing=false;s.draft=null;s.dirty=false;s.preview=false;selection(s,null);playbackSpeed(s);
    }
    q(s.dialog,"[data-studio-preview]").textContent="Probar guía";
    q(s.dialog,"[data-studio-editor]").hidden=!s.editing;
    q(s.dialog,"[data-studio-edit]").hidden=s.editing;
    q(s.dialog,"[data-studio-mark-box]").hidden=s.source==="letra";
    q(s.dialog,"[data-studio-preview]").hidden=s.source==="letra";
    s.dialog.classList.toggle("st-is-editing",s.editing);
    s.dialog.classList.remove("st-previewing");
    renderKey(s);renderMarkers(s);updateFollow(s);updateMarkButton(s);
  }
  async function saveGuide(s){
    if(!s.editing||s.saving||s.analyzing)return;
    if(s.backendFormat!==4){setEditStatus(s,"Actualiza primero el backend de Apps Script a V3.9.4.4.");return;}
    if(["audio","youtube"].some(m=>["letra","acordes"].some(p=>s.draft.pistas[m][p].some(x=>x.estimada)))&&!confirm("La guía contiene posiciones o tiempos estimados. Los tiempos de letra estimados no se usarán para seguir la letra. ¿Guardar la guía?"))return;
    s.saving=true;
    const controls=qa(q(s.dialog,"[data-studio-editor]"),"button,select,input");
    controls.forEach(x=>x.disabled=true);setEditStatus(s,"Guardando guía…");
    try{
      const result=await api("guardarStudioCantoral",s.canto,{revision:s.revision,guia:s.draft});
      if(!live(s))return;
      if(result.studio?.formatoGuia!==4||!result.studio?.guia?.pistas?.audio?.tonos||!result.studio?.guia?.pistas?.youtube?.tonos)throw new Error("El backend no confirmó los cambios de tonalidad. Verifica la versión de Apps Script.");
      s.guide=normalizeGuide(result.studio.guia,s.blocks);s.revision=result.studio.revision;s.dirty=false;s.saving=false;
      editMode(s,false);setStatus(s,"Guía guardada. Está disponible para los integrantes con acceso al canto.");
    }catch(e){if(live(s))setEditStatus(s,e.message||"No se pudo guardar la guía.");}
    finally{if(live(s)){s.saving=false;controls.forEach(x=>x.disabled=false);updateMarkButton(s);}}
  }
  async function proposeAudio(s){
    if(!s.editing||s.mode!=="acordes"||s.saving||s.analyzing||s.source!=="audio"||!s.ready||!s.url)return;
    if(!Number.isFinite(s.duration)||s.duration<=0||s.duration>300){setEditStatus(s,"La propuesta funciona con grabaciones de hasta 5 minutos. Usa marcas manuales para este audio.");return;}
    if(list(s).length&&!confirm("¿Sustituir únicamente los acordes del audio? Se conservan las marcas de letra y del video."))return;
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
      const marks=proposedChordMarks(s.blocks,s.duration,chords,tracks(s).letra);
      if(!marks.length)throw new Error("Guarda primero la letra del canto.");
      if(!live(s)||token!==s.mediaEpoch)return;
      if(s.lastMarks)delete s.lastMarks[markKey(s)];s.paletteKey="";changeTrack(s,marks);startQueue(s);renderQuick(s);tick(s,s.time||0);
      setEditStatus(s,"Propuesta lista ("+chords.length+" cambios). Escucha y corrige los acordes; las marcas de letra no cambiaron.");
    }catch(e){if(live(s)&&token===s.mediaEpoch)setEditStatus(s,e.message||"No se pudo analizar la grabación.");}
    finally{try{await audioCtx?.close();}catch(_){}if(live(s)&&token===s.mediaEpoch){s.analyzing=false;updateMarkButton(s);}}
  }
  function bind(s){
    const d=s.dialog;
    q(d,"[data-studio-close]").addEventListener("click",()=>close());
    d.addEventListener("cancel",e=>{e.preventDefault();close();});
    qa(d,"[data-studio-step]").forEach(b=>b.addEventListener("click",()=>{s.shift=Math.max(-11,Math.min(11,s.shift+Number(b.dataset.studioStep)));renderKey(s);}));
    q(d,"[data-studio-reset]").addEventListener("click",()=>{s.shift=0;renderKey(s);});
    q(d,"[data-studio-follow]").addEventListener("change",e=>{s.follow=e.target.checked;if(Number.isFinite(s.time))tick(s,s.time);});
    q(d,"[data-studio-manual]").addEventListener("input",()=>updateMarkButton(s));
    q(d,"[data-studio-position]").addEventListener("toggle",()=>refreshTrack(s));
    q(d,"[data-studio-instrument]").addEventListener("change",()=>refreshTrack(s));
    q(d,"[data-studio-edit]").addEventListener("click",()=>editMode(s,true));
    q(d,"[data-studio-cancel]").addEventListener("click",()=>editMode(s,false));
    q(d,"[data-studio-save]").addEventListener("click",()=>saveGuide(s));
    q(d,"[data-studio-detect]").addEventListener("click",()=>proposeAudio(s));
    qa(d,"[data-studio-mode]").forEach(b=>b.addEventListener("click",()=>{
      if(s.saving||s.analyzing)return;
      s.mode=b.dataset.studioMode;
      qa(d,"[data-studio-mode]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
      q(d,"[data-studio-details]").open=false;q(d,"[data-studio-mod-panel]").hidden=true;startQueue(s);renderMarkers(s);renderQuick(s);renderTones(s);setEditStatus(s,"");
    }));
    q(d,"[data-studio-speed]").addEventListener("change",e=>playbackSpeed(s,e.target.value));
    q(d,"[data-studio-back]").addEventListener("click",()=>guideSelect(s,s.cursor-1));
    q(d,"[data-studio-forward]").addEventListener("click",()=>guideSelect(s,s.cursor+1));
    q(d,"[data-studio-resume]").addEventListener("click",()=>resumeMedia(s));
    q(d,"[data-studio-pause-mark]").addEventListener("change",()=>updateMarkButton(s));
    q(d,"[data-studio-rewind]").addEventListener("click",()=>seek(s,Math.max(0,mediaTime(s)-2)));
    qa(d,"[data-studio-nudge]").forEach(b=>b.addEventListener("click",()=>nudgeLast(s,Number(b.dataset.studioNudge))));
    q(d,"[data-studio-rebuild-lyrics]").addEventListener("click",()=>rebuildLyrics(s));
    q(d,"[data-studio-add]").addEventListener("click",()=>addManual(s));
    q(d,"[data-studio-builder-cancel]").addEventListener("click",()=>guideSelect(s,s.cursor));
    q(d,"[data-studio-pin]").addEventListener("click",()=>{const token=builtChord(s);if(token){pinChord(s,token);guideSelect(s,s.cursor);setEditStatus(s,token+" añadido a la paleta. Tócalo para marcar.");}});
    for(const sel of ["root","quality","bass"])q(d,"[data-studio-"+sel+"]").addEventListener("change",()=>{q(d,"[data-studio-manual]").value="";updateMarkButton(s);});
    q(d,"[data-studio-mod-toggle]").addEventListener("click",()=>{
      if(s.saving||s.analyzing)return;
      const p=q(d,"[data-studio-mod-panel]");p.hidden=!p.hidden;
      if(!p.hidden){q(d,"[data-studio-mod-key]").value=currentKey(s)||"C";renderTones(s);}
    });
    qa(d,"[data-studio-mod-step]").forEach(b=>b.addEventListener("click",()=>{const sel=q(d,"[data-studio-mod-key]");sel.value=transpose(sel.value||currentKey(s)||"C",Number(b.dataset.studioModStep));}));
    q(d,"[data-studio-mod-mark]").addEventListener("click",()=>markTone(s));
    q(d,"[data-studio-mod-undo]").addEventListener("click",()=>{
      if(s.saving||s.analyzing)return;
      const h=s.toneHistory?.[s.source];if(!h?.length)return;
      s.draft.pistas[s.source].tonos=h.pop();s.dirty=true;s.paletteKey="";renderQuick(s);renderTones(s);refreshTrack(s);setEditStatus(s,"Cambio tonal deshecho.");
    });
    q(d,"[data-studio-undo]").addEventListener("click",()=>{
      if(s.saving||s.analyzing)return;
      const h=s.history?.[s.source+":"+s.mode];if(!h?.length)return;
      s.draft.pistas[s.source][s.mode]=h.pop();if(s.lastMarks)delete s.lastMarks[markKey(s)];s.dirty=true;startQueue(s);renderMarkers(s);renderKey(s);updateFollow(s);if(Number.isFinite(mediaTime(s)))tick(s,mediaTime(s));setEditStatus(s,"Último cambio deshecho.");
    });
    q(d,"[data-studio-preview]").addEventListener("click",()=>{
      if(s.saving||s.analyzing)return;
      s.preview=!s.preview;
      d.classList.toggle("st-previewing",s.preview);
      q(d,"[data-studio-preview]").textContent=s.preview?"Volver a editar":"Probar guía";
      if(s.preview){pauseMedia(s);selection(s,null);playbackSpeed(s);seek(s,0);}else startQueue(s);
      updateFollow(s);updateMarkButton(s);
    });
    q(d,"[data-studio-clear]").addEventListener("click",()=>{
      if(!s.editing||s.saving||s.analyzing||s.source==="letra"||!list(s).length)return;
      if(!confirm("¿Quitar todas las marcas de esta pista?"))return;
      if(s.lastMarks)delete s.lastMarks[markKey(s)];changeTrack(s,[]);startQueue(s);
    });
    const select=q(d,"[data-studio-original]"),mod=q(d,"[data-studio-mod-key]");
    const option=(el,value,text)=>{const o=document.createElement("option");o.value=value;o.textContent=text;el.appendChild(o);};
    option(select,"","Sin definir");
    for(const n of NOTES)for(const m of ["","m"]){option(select,n+m,originalLabel(n+m));option(mod,n+m,originalLabel(n+m));}
    const root=q(d,"[data-studio-root]"),bass=q(d,"[data-studio-bass]"),quality=q(d,"[data-studio-quality]");
    option(bass,"","Normal");
    for(const n of NOTES){const a=acorde(n),name=(a.acc==="b"?SB:ES)[a.pc]+" ("+n+")";option(root,n,name);option(bass,n,name);}
    for(const [v,label] of QUALITIES)option(quality,v,label);
    root.value="C";quality.value="";bass.value="";mod.value="C";
    select.addEventListener("change",()=>{if(s.editing&&!s.saving){s.draft.tonalidad=select.value;s.dirty=true;renderKey(s);renderQuick(s);}});
    q(d,"[data-studio-mark]").addEventListener("click",()=>captureNow(s));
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
        s.guide=normalizeGuide(studio.guia,s.blocks);s.revision=studio.revision;s.backendFormat=studio.formatoGuia;s.canEdit=!!studio.puedeEditar && s.blocks.some(b=>b.type==="phrase");
        // Si una marca pertenece a una línea que no produce frase, no intentar destacarla.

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
