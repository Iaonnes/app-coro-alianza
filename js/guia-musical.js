// Orientación común. El curso, los retos y los diagramas usan los mismos ejemplos.
(function(root){
  "use strict";
  const A=root.AppCorusAudio3960;
  const natural=["Do","Re","Mi","Fa","Sol","La","Si"];
  const rhythm=["pulse","values","shortValues","pulseRest","meter3"];
  const cues={
    notes:[
      "Imagina una escalera. Mueve la mano hacia arriba al oír el sonido más agudo y hacia abajo al oír el grave. Mantén el mismo volumen.",
      "Di Do, Re, Mi y toca las tres tarjetas. Sigue con Fa. Al bajar, recorre el mismo camino al revés.",
      "Busca C en un canto. Di «Do» y escucha cómo suena. Sigue con D y E. Cada letra representa un nombre.",
      "Busca la línea de abajo. Allí está Mi. Sube al espacio siguiente para encontrar Fa y a la segunda línea para Sol."
    ],
    rhythm:[
      "Da un toque por cada clic. Cuenta uno, dos, tres, cuatro. Cuando pare el sonido, sigue otros cuatro a la misma velocidad.",
      "Marca cuatro pasos. Prueba una nota larga en los cuatro pasos y luego una nota corta en cada paso.",
      "Di «ta» en un paso y luego «ta ta ta ta» durante otro paso igual de largo. El pie mantiene la misma velocidad.",
      "Cuenta en voz alta mientras das palmas. Cuando llegue la pausa, sigue contando con las manos separadas.",
      "Da una palma más fuerte al empezar cada grupo. Cuenta cuántos golpes pasan hasta que empieza el siguiente."
    ],
    tones:[
      "Pulsa una cuerda al aire y después en el primer traste. Ese pequeño cambio es medio tono. Avanza un traste más para completar un tono.",
      "Imagina dos teclas blancas, Do y Re. La negra que comparten se llama Do sostenido al subir o Re bemol al bajar.",
      "Recorre todas las teclas, incluidas las negras. De Mi a Fa y de Si a Do pasas directamente a la blanca siguiente."
    ],
    intervals:[
      "Cuenta los nombres incluyendo el inicio y el final. De Do a Mi pasas por Do, Re y Mi. Tres nombres forman una tercera.",
      "Canta Do y señala la nota de llegada. Para Fa cuenta cuatro nombres y para Sol cuenta cinco. Escucha cuál salto es mayor.",
      "Compara el Do grave con el Do siguiente. Tienen el mismo nombre y distinta altura. Esa distancia es una octava.",
      "Escucha el inicio de cada sonido. Si empiezan juntos, el intervalo es armónico. Si oyes uno después del otro, es melódico."
    ],
    scale:[
      "Canta Do, Re, Mi y avanza hasta el siguiente Do. Cada lugar de la escala se llama grado. Do ocupa el primero.",
      "Empieza en La y usa las teclas blancas hasta el siguiente La. Vuelve a cantar solo La, Si y Do.",
      "Compara Fa, Sol, La con Fa, Sol sostenido, La. Escucha cómo el segundo Sol queda más cerca de La.",
      "Canta Do, Re, Mi. Ahora empieza en Sol y conserva los pasos. Obtienes Sol, La, Si. Eso es transportar."
    ],
    instrument:[
      "Pulsa una cuerda sin pisar ningún traste. Así suena al aire. En la mandolina, las dos cuerdas de cada par comparten la nota.",
      "Elige una cuerda, escucha el traste cero y avanza un traste por vez. Cada paso sube medio tono.",
      "Busca el mismo Do en dos posiciones. El número junto al nombre te permite comprobar si también coinciden en altura."
    ],
    chords:[
      "Escucha Do, Mi y Sol por separado y después juntos. Juntos forman el acorde de Do mayor. Por separado hacen un arpegio.",
      "Deja Do y Sol en su sitio. Baja solo Mi medio tono hasta Mi bemol. Escucha el cambio de Do mayor a Do menor.",
      "Escucha Do, Fa, Sol y Do. Marca cuatro pulsos por acorde. Reconoce cuándo vuelve el acorde del inicio."
    ],
    voice:[
      "Escucha una nota y respóndele con «ma» a una altura cómoda. Luego une dos notas y después las cinco.",
      "Repite solo el comienzo de la frase. Añade el final cuando recuerdes el principio. Mantén el pulso con el pie.",
      "Espera a que termine el acorde. Escucha la primera nota tras la pausa y repite solo esa nota antes de cantar la frase."
    ]
  };
  function toolFor(topic,index,question){
    const tool={section:"scales",root:"Do",quality:"mayor"};
    if(topic==="rhythm")return {section:"pulse",pattern:rhythm[index],label:"Practicar el pulso"};
    if(topic==="tones"||topic==="intervals"||topic==="notes"&&index===0){
      return {section:"listen",group:topic==="tones"&&index===2?"notes":topic,pattern:topic==="tones"?["semitones","semitones","chromatic"][index]:
        topic==="intervals"?["3M","5J","8J","3M"][index]:"octaves",label:topic==="intervals"?"Comparar intervalos":"Comparar alturas"};
    }
    if(topic==="voice"&&index!==2)return {section:"listen",group:"voice",pattern:index?"ear":"vowels",label:"Ensayar con voz guía"};
    if(topic==="scale"){
      if(index===1||index===2){tool.root="La";tool.quality="menor";tool.harmonic=index===2}
      if(index===3)tool.root="Sol";
    }
    if(topic==="instrument"&&question?.board)tool.instrument=question.board.count===4?"mandolina":"guitarra";
    if(topic==="chords"||topic==="voice"||topic==="notes"&&index===2){
      tool.section="chords";
      if(topic==="chords"&&index===2)return {...tool,section:"circles",cadence:true,label:"Tocar la progresión"};
      if(topic==="chords"){
        const triad=question?.sound||question?.solution;
        const notes=triad?.at(-1)?.notes?.length===3?triad.at(-1).notes:triad?.flatMap(e=>e.notes);
        const name=notes?.length?A.note(notes[0]).replace(/\d+$/,""):"Do";
        if(natural.includes(name))tool.root=name;
        if(notes?.length?notes[1]-notes[0]===3:index===1)tool.quality="menor";
      }
    }
    tool.label=tool.section==="chords"?"Ver acorde de "+tool.root+" "+tool.quality:
      topic==="instrument"?"Explorar el diapasón":"Ver escala de "+tool.root+" "+tool.quality+(tool.harmonic?" armónica":"");
    return tool;
  }
  function guide(topic,index,question){
    const cue=cues[topic]?.[index];
    if(!cue)return null;
    return {topic,index,cue,tool:toolFor(topic,index,question)};
  }
  function scaleId(lib){
    return lib.quality==="menor"?lib.harmonic?"harmonicMinor":"minor":"major";
  }
  function chordEvent(symbol){
    const m=symbol.replace(/♯/g,"#").replace(/♭/g,"b").match(/^([A-G])([#b]?)(m|7)?$/);
    if(!m)throw new Error("Acorde desconocido");
    const base=60+({C:0,D:2,E:4,F:5,G:7,A:9,B:11})[m[1]]+(m[2]==="#"?1:m[2]==="b"?-1:0);
    return {notes:[base,base+(m[3]==="m"?3:4),base+7,...(m[3]==="7"?[base+10]:[])],beats:4,label:symbol};
  }
  // Práctica de transferencia. La respuesta se obtiene del modelo visible, no de un sorteo en otra tonalidad.
  function material(lib,progression){
    const key=A.KEYS.findIndex(k=>k[0]===lib.root);
    const chord=lib.section==="chords",circle=lib.section==="circles",minor=lib.quality==="menor";
    const id=chord?(minor?"minorTriad":"majorTriad"):scaleId(lib);
    const events=circle?progression.map(chordEvent):A.pattern(id,{key,octave:4}).slice(0,chord?3:7);
    const labels=events.map(e=>circle?e.label:e.label.replace(/\d+$/,""));
    const title=lib.root+" "+lib.quality+(id==="harmonicMinor"?" armónica":"");
    const topic=circle||chord?"chords":"scale",index=circle?2:chord?Number(minor):minor?(id==="harmonicMinor"?2:1):key===0?0:3;
    const action=chord?"Toca una nota a la vez. Después escucha las tres juntas y busca dónde poner los dedos.":
      circle?"Marca cuatro pulsos por acorde. Empieza por los dos primeros y añade los demás cuando puedas cambiar a tiempo.":
      "Toca las tres primeras notas en orden. Luego vuelve a la primera. Busca esas mismas notas en una cuerda.";
    const explain=chord?"La primera nota da nombre al acorde. La segunda es su tercera y la última es su quinta.":
      circle?"Una progresión es una serie de acordes. Cuenta cada cambio, aunque se repita un acorde.":
      "Cada nota ocupa un lugar en la escala. Cuenta desde la primera, que se llama tónica.";
    const positions=circle?[1,2,3]:chord?[0,1,2]:[1,2,6];
    const choices=[...new Set(labels)];
    function make(n){
      const at=positions[n],answer=labels[at];
      const prompt=circle?"¿Qué acorde suena en el lugar "+(at+1)+" de la progresión?":
        chord?"¿Qué nota es la "+["fundamental (primera)","tercera (segunda del ejemplo)","quinta (última del ejemplo)"][at]+" de "+title+"?":
        "¿Qué nota ocupa el lugar "+(at+1)+" en la escala de "+title+"?";
      // Cambiar el orden evita que baste pulsar el mismo número que pide el reto.
      const offered=choices.slice();
      for(let i=offered.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [offered[i],offered[j]]=[offered[j],offered[i]];
      }
      if(offered.every((v,i)=>v===choices[i]))offered.push(offered.shift());
      const options=offered.map(label=>({...events[labels.indexOf(label)],beats:1.25}));
      const sound=events.map(e=>({...e,beats:circle?2:1}));
      return {tool:true,prompt,answer:[answer],choices:offered,options,sound,solution:[options[offered.indexOf(answer)]],
        detail:labels.join(" · ")+". En el lugar "+(at+1)+" suena "+answer+". "+explain};
    }
    return {title,topic,index,events,labels,action,explain,make};
  }
  function firstDifference(values,submitted,label,count=false){
    if(count){
      const d=values.length-submitted.length;
      if(!d)return "";
      return (Math.abs(d)===1?(d>0?"Falta un pulso":"Sobra un pulso"):(d>0?"Faltan ":"Sobran ")+Math.abs(d)+" pulsos")+". Vuelve a contar un toque por clic.";
    }
    const i=values.findIndex((v,k)=>submitted[k]!==v);
    return i<0?"":"En la casilla "+(i+1)+" elegiste "+label(submitted[i])+". Escucha de nuevo y busca "+label(values[i])+".";
  }
  root.AppCorusGuia={guide,material,scaleId,chordEvent,firstDifference};
})(typeof window!=="undefined"?window:globalThis);
