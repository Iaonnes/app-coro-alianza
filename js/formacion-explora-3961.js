// AppCorus 3.9.6.1 · Biblioteca de aprendizaje por temas.
// Navegación libre dentro de cada tema; orden de prerrequisitos sin exámenes obligatorios.
(function(root){
"use strict";
const KEY="appcorus_explora_musica_3961";
const N=["Do","Re","Mi","Fa","Sol","La","Si","Do"], M=[60,62,64,65,67,69,71,72];
const E=(notes,label,beats=1)=>({notes:Array.isArray(notes)?notes:[notes],label,beats});
const rest=(beats=1)=>({notes:[],label:"Silencio",beats});
const seq=(p,n)=>p.map((m,i)=>E(m,n?.[i]||String(i+1)));
const tap=(label,caption,events,display)=>({label,caption,events,display});
const noteTiles=(p,n,sub=[])=>p.map((m,i)=>tap(n[i],sub[i]||"",[E(m,n[i],1.5)]));
const pair=(name,p,caption)=>tap(name,caption,seq(p,caption.split(" – ")));
const Q=(text,choices,correct,explain,hint,audio=null)=>({text,choices,correct,explain,hint,audio});
const P=(id,opts={})=>({id,opts});
const figure=(label,symbol,beats)=>tap(label,beats===.5?"½ pulso":beats===.25?"¼ pulso":beats===.125?"⅛ pulso":beats===.0625?"1/16 de pulso":beats+" "+(beats===1?"pulso":"pulsos"),[E(60,label,beats),rest(.3)],symbol);
const NOTES7=noteTiles(M.slice(0,7),N.slice(0,7),["C","D","E","F","G","A","B"]);
const INTER=[
["Unísono justo",0,"Do – Do"],["2.ª menor",1,"Do – Re♭"],["2.ª mayor",2,"Do – Re"],["3.ª menor",3,"Do – Mi♭"],["3.ª mayor",4,"Do – Mi"],["4.ª justa",5,"Do – Fa"],["4.ª aumentada",6,"Do – Fa♯"],["5.ª disminuida",6,"Do – Sol♭"],["5.ª justa",7,"Do – Sol"],["6.ª menor",8,"Do – La♭"],["6.ª mayor",9,"Do – La"],["7.ª menor",10,"Do – Si♭"],["7.ª mayor",11,"Do – Si"],["8.ª justa",12,"Do – Do superior"]
];
const intTiles=(...inds)=>inds.map(i=>{const [name,dist,pairName]=INTER[i];return tap(name,pairName+" · "+dist+" semitonos",seq([60,60+dist],pairName.split(" – ")))});
const TOPICS=[
{id:"notes",ref:0,icon:"♪",title:"Notas musicales",description:"Reconoce y lee los sonidos.",concepts:[
 {title:"Grave y agudo",intro:"Escucha los dos sonidos. El agudo tiene una altura mayor; no significa que suene más fuerte.",tiles:noteTiles([48,72],["Grave","Agudo"],["Do3","Do5"]),model:seq([48,72,48],["Grave","Agudo","Grave"]),modelLabel:"Escuchar el cambio de altura",tryText:"Imita un sonido cómodo con tu voz. No fuerces los extremos.",questions:[
 Q("Escucha: ¿el segundo sonido sube o baja?",["Sube","Baja","Es igual"],0,"El segundo es más agudo que el primero.","Imagina dos escalones: el segundo está más alto.",seq([60,67],["Primero","Segundo"])),
 Q("¿El segundo sonido es más grave o agudo?",["Más grave","Más agudo","La misma altura"],0,"El sonido va de arriba hacia abajo.","En este ejemplo, el segundo escalón está más abajo.",seq([67,60],["Primero","Segundo"]))]},
 {title:"Las siete notas",intro:"Toca las tarjetas. Do, Re, Mi, Fa, Sol, La y Si son los siete nombres naturales. Después vuelve a Do, más agudo.",tiles:noteTiles(M,N,["C","D","E","F","G","A","B","C"]),model:P("natural"),modelLabel:"Escuchar las notas de ida y vuelta",tryText:"Canta los nombres en orden o pulsa las notas en el mismo orden.",questions:[
 Q("Do, Re, Mi, … ¿cuál sigue?",["Sol","Fa","La"],1,"La secuencia es Do, Re, Mi, Fa, Sol.","Mira el orden de las tarjetas de arriba."),
 Q("¿Qué viene después de Si al subir?",["Re","Mi","Do agudo"],2,"El siguiente Do está una octava arriba.","Los siete nombres vuelven a empezar en Do.")]},
 {title:"Do también se escribe C",intro:"En el cantoral verás letras para nombrar notas y acordes. Toca cada letra para relacionarla con su nombre.",tiles:NOTES7,model:seq(M.slice(0,7),N.slice(0,7)),modelLabel:"Escuchar Do a Si",tryText:"Busca las letras C, D y G en la letra de un canto. Una letra sola normalmente identifica un acorde mayor.",questions:[
 Q("¿Qué nombre corresponde a G?",["Sol","La","Re"],0,"G es Sol.","Busca Sol en la tarjeta con su letra."),
 Q("¿Qué nombre corresponde a D?",["Do","Re","Mi"],1,"D es Re.","C = Do; D es la siguiente letra.")]},
 {title:"Lee el pentagrama",intro:"La clave de Sol señala la segunda línea contando desde abajo. Toca una nota para verla y escucharla.",staff:true,tiles:noteTiles([60,62,64,65,67,69,71,72,74,76,77],["Do","Re","Mi","Fa","Sol","La","Si","Do","Re","Mi","Fa"]),model:seq(M,N),modelLabel:"Escuchar Do a Do",tryText:"Las notas alternan línea y espacio. Mira dónde están Mi, Sol y Si; después explora las demás.",questions:[
 Q("¿Qué nota ocupa la segunda línea, desde abajo?",["Mi","Sol","Si"],1,"La clave de Sol da nombre a esa línea: Sol.","Localiza Sol en el pentagrama y cuenta las líneas."),
 Q("¿Qué nota está en la primera línea, desde abajo?",["Mi","Fa","Re"],0,"La primera línea corresponde a Mi.","Observa las notas sobre los renglones.")]},
]},
{id:"rhythm",ref:6,icon:"♩",title:"Pulso y ritmo",description:"Aprende a contar y entrar a tiempo.",concepts:[
 {title:"Pulso constante",intro:"Escucha los golpes y marca cada uno con el pie o con un toque. El pulso no debe acelerarse.",tiles:[],model:P("pulse"),modelLabel:"Escuchar ocho pulsos",pulse:true,tryText:"Al terminar, sigue contando 1, 2, 3, 4 sin audio.",questions:[
 Q("Al cantar más rápido que el pulso, ¿qué conviene hacer?",["Acelerar más","Volver a seguir el pulso","Dejar de contar"],1,"El pulso es nuestra referencia para tocar juntos.","Escucha de nuevo los golpes regulares."),
 Q("¿El pulso debe cambiar porque hay varias sílabas?",["No, permanece regular","Sí, siempre","Solo en 4/4"],0,"Las sílabas se acomodan dentro del pulso.","Piensa en un reloj que sigue avanzando.")]},
 {title:"Figuras largas y cortas",intro:"Toca cada figura. Cuando la negra vale un pulso, la blanca dura dos y la redonda cuatro.",tiles:[figure("Redonda","𝅝",4),figure("Blanca","𝅗𝅥",2),figure("Negra","𝅘𝅥",1),figure("Corchea","𝅘𝅥𝅮",.5)],model:P("values"),modelLabel:"Comparar sus duraciones",tryText:"Marca cuatro pulsos con el pie. Sostén una vocal durante los cuatro, luego prueba dos blancas o cuatro negras.",questions:[
 Q("¿Cuántas negras duran lo mismo que una blanca?",["Una","Dos","Cuatro"],1,"Una blanca dura dos pulsos de negra.","Mira las duraciones de ambas tarjetas."),
 Q("En 4/4, ¿cuántos pulsos ocupa una redonda?",["Dos","Cuatro","Ocho"],1,"Ocupa cuatro pulsos de negra.","Escucha la tarjeta Redonda y cuenta hasta cuatro.")]},
 {title:"Subdivisiones y puntillo",intro:"Un pulso se puede dividir en partes iguales. El puntillo añade la mitad de la duración de la figura.",tiles:[figure("Semicorchea","𝅘𝅥𝅯",.25),figure("Fusa","𝅘𝅥𝅰",.125),figure("Semifusa","𝅘𝅥𝅱",.0625),tap("Negra con puntillo","1½ pulsos",[E(60,"Negra con puntillo",1.5),rest(.5)],"𝅘𝅥·")],model:P("shortValues"),modelLabel:"Escuchar subdivisiones",tryText:"Comienza con semicorcheas: cuenta 1-e-y-a dentro de cada pulso. Las fusas y semifusas dividen todavía más; no necesitas dominarlas en tu primer ensayo.",questions:[
 Q("¿Cuántas semicorcheas ocupan un pulso de negra?",["Dos","Cuatro","Ocho"],1,"Cuatro partes de ¼ completan un pulso.","Cada semicorchea ocupa la cuarta parte."),
 Q("¿Cuánto dura una negra con puntillo?",["Medio pulso","Un pulso y medio","Dos pulsos"],1,"El puntillo suma la mitad de un pulso.","1 + ½ = 1½.")]},
 {title:"Silencios sin perder el pulso",intro:"Un silencio indica cuándo no sonar. Cuenta incluso cuando no oigas una nota.",tiles:[tap("Silencio de redonda","4 pulsos",[E(60,"Nota"),rest(4),E(60,"Nota")],"𝄻"),tap("Silencio de blanca","2 pulsos",[E(60,"Nota"),rest(2),E(60,"Nota")],"𝄼"),tap("Silencio de negra","1 pulso",[E(60,"Nota"),rest(1),E(60,"Nota")],"𝄽"),tap("Silencio de corchea","½ pulso",[E(60,"Nota",.5),rest(.5),E(60,"Nota")],"𝄾"),tap("Silencio de semicorchea","¼ pulso",[E(60,"Nota"),rest(.25),E(60,"Nota")],"𝄿"),tap("Silencio de fusa","⅛ pulso",[E(60,"Nota"),rest(.125),E(60,"Nota")],"𝅀"),tap("Silencio de semifusa","1/16 de pulso",[E(60,"Nota"),rest(.0625),E(60,"Nota")],"𝅁")],model:P("pulseRest"),modelLabel:"Escuchar un compás con silencios",tryText:"Marca el pulso con el pie. Da una palma solo cuando escuches el golpe.",questions:[
 Q("En un silencio de negra, ¿qué haces?",["Sigo contando un pulso sin sonar","Dejo de contar","Acelero"],0,"El silencio dura un pulso, aunque no haya sonido.","El pie sigue marcando el tiempo."),
 Q("¿Un silencio de blanca vale lo mismo que dos silencios de negra?",["No","Sí","Depende del instrumento"],1,"Ambos ocupan dos pulsos de negra.","Compara las tarjetas de silencios.")]},
 {title:"Compases",intro:"Escucha cómo se agrupan los pulsos. En 2/4, 3/4 y 4/4 cuenta negras; en 6/8 siente dos grupos de tres corcheas.",tiles:[tap("2/4","1 – 2",P("meter2")),tap("3/4","1 – 2 – 3",P("meter3")),tap("4/4","1 – 2 – 3 – 4",P("rhythm")),tap("6/8","1-2-3 · 4-5-6",P("rhythm68"))],model:P("rhythm"),modelLabel:"Practicar 4/4 con palmas",tryText:"Escucha un patrón dos veces y repítelo marcando los pulsos fuertes.",questions:[
 Q("¿Cuántos pulsos de negra tiene un compás de 3/4?",["Dos","Tres","Cuatro"],1,"3/4 contiene tres pulsos de negra.","El primer número indica cuántas unidades caben."),
 Q("¿Cómo se suele sentir 6/8?",["Dos grupos de tres corcheas","Seis negras","Tres grupos de dos negras"],0,"El 6/8 suele agruparse en dos pulsos de negra con puntillo.","Cuenta 1-2-3, 4-5-6.")]},
]},
{id:"tones",ref:1,icon:"♯",title:"Tonos y semitonos",description:"Entiende la distancia mínima entre notas.",concepts:[
 {title:"Medio tono y un tono",intro:"Toca Do, Do♯ y Re. Cada paso de un traste en el mismo instrumento sube un semitono; dos pasos forman un tono.",tiles:noteTiles([60,61,62],["Do","Do♯","Re"],["Traste de referencia","+1 traste","+2 trastes"]),model:seq([60,61,62,61,60],["Do","Do♯","Re","Do♯","Do"]),modelLabel:"Escuchar dos semitonos",tryText:"Toca una cuerda al aire y avanza un traste cada vez.",questions:[
 Q("Al avanzar dos trastes en una cuerda, ¿cuánto sube la nota?",["Medio tono","Un tono","Una octava"],1,"Dos semitonos forman un tono.","Cada traste equivale a medio tono."),
 Q("¿Cuántos trastes separan Do y Do♯ en una misma cuerda?",["Uno","Dos","Tres"],0,"Están separados por un semitono.","Mira Do y Do♯ en las tarjetas.")]},
 {title:"Sostenidos y bemoles",intro:"♯ sube un semitono; ♭ baja uno. En la afinación habitual Do♯ y Re♭ suenan igual, pero tienen nombres distintos.",tiles:noteTiles([60,61,61,62,63,63],["Do","Do♯","Re♭","Re","Re♯","Mi♭"]),model:seq([60,61,61,62],["Do","Do♯","Re♭","Re"]),modelLabel:"Comparar Do♯ y Re♭",tryText:"Toca las dos tarjetas del mismo sonido. Fíjate en que cambia el nombre, no la altura.",questions:[
 Q("¿Qué hace un sostenido?",["Sube medio tono","Baja medio tono","Duplica la duración"],0,"Un sostenido eleva la nota un semitono.","♯ significa subir un paso de traste."),
 Q("¿Do♯ y Re♭ suenan igual en temperamento igual?",["Sí","No","Solo al cantar"],0,"Son enarmónicos: misma altura con diferente escritura.","Escucha las dos tarjetas.")]},
 {title:"Las doce alturas",intro:"Entre Mi–Fa y Si–Do ya hay medio tono. Las demás parejas de notas naturales consecutivas están separadas por un tono.",tiles:noteTiles(Array.from({length:13},(_,i)=>60+i),["Do","Do♯/Re♭","Re","Re♯/Mi♭","Mi","Fa","Fa♯/Sol♭","Sol","Sol♯/La♭","La","La♯/Si♭","Si","Do"]),model:P("chromatic"),modelLabel:"Escuchar los doce sonidos",tryText:"Toca 12 trastes en una misma cuerda; al llegar al traste 12 tendrás el mismo nombre una octava arriba.",questions:[
 Q("¿Qué distancia hay entre Mi y Fa?",["Un tono","Un semitono","Dos tonos"],1,"Mi–Fa están separados por medio tono.","Busca dos notas consecutivas sin alteración intermedia."),
 Q("¿Cuántos semitonos hay en una octava?",["Siete","Doce","Ocho"],1,"Una octava abarca 12 semitonos.","Cada uno de estos pasos vale un semitono.")]},
]},
{id:"intervals",ref:3,icon:"↕",title:"Intervalos",description:"Reconoce saltos y distancias musicales.",concepts:[
 {title:"Cuenta los nombres",intro:"Cuenta desde la primera nota incluyendo la última. Do–Re es una segunda; Do–Mi, una tercera. Luego cuenta los semitonos para conocer su calidad.",tiles:intTiles(0,1,2,3,4),model:seq([60,62,60,64,60,63],["Do","Re","Do","Mi","Do","Mi♭"]),modelLabel:"Escuchar segundas y terceras",tryText:"Canta las parejas una por una y después busca ambas notas en una cuerda.",questions:[
 Q("Do, Re, Mi: ¿qué intervalo forman Do y Mi?",["Segunda","Tercera","Cuarta"],1,"Son tres nombres, por eso es una tercera.","Cuenta Do (1), Re (2), Mi (3)."),
 Q("Do–Mi♭ tiene tres semitonos. ¿Qué clase de tercera es?",["Mayor","Menor","Justa"],1,"Tres semitonos forman una tercera menor.","Una tercera mayor tiene cuatro semitonos.")]},
 {title:"Cuartas y quintas",intro:"Escucha desde Do hasta Fa y Sol. Cuenta cuatro o cinco nombres, respectivamente. La cuarta justa tiene 5 semitonos y la quinta justa 7.",tiles:intTiles(5,6,7,8),model:seq([60,65,60,67,60,66],["Do","Fa","Do","Sol","Do","Fa♯"]),modelLabel:"Escuchar los saltos",tryText:"Repite primero Do–Fa, luego Do–Sol. El tritono (6 semitonos) puede escribirse como cuarta aumentada o quinta disminuida.",questions:[
 Q("¿Qué intervalo es Do–Sol?",["Cuarta justa","Quinta justa","Sexta mayor"],1,"Do–Sol: cinco nombres y siete semitonos.","Cuenta Do, Re, Mi, Fa, Sol."),
 Q("¿Cuántos semitonos tiene una cuarta justa?",["Cuatro","Cinco","Siete"],1,"Una cuarta justa tiene cinco semitonos.","Mira la tarjeta Do–Fa.")]},
 {title:"Sextas, séptimas y octavas",intro:"Son saltos más amplios. Escúchalos sin forzar la voz. La octava tiene doce semitonos y vuelve al mismo nombre.",tiles:intTiles(9,10,11,12,13),model:seq([60,69,60,71,60,72],["Do","La","Do","Si","Do","Do agudo"]),modelLabel:"Comparar saltos amplios",tryText:"Intenta identificar primero cuál salto es mayor. Prueba el registro que te quede cómodo en la consulta de intervalos.",questions:[
 Q("Do–La abarca seis nombres y nueve semitonos. ¿Qué intervalo es?",["Sexta mayor","Séptima menor","Quinta justa"],0,"Es una sexta mayor.","Cuenta Do, Re, Mi, Fa, Sol, La."),
 Q("Do–Do superior es…",["Segunda","Octava justa","Séptima mayor"],1,"La octava equivale a doce semitonos.","El nombre se repite, pero cambia la altura.")]},
 {title:"Escucha y compara",intro:"Primero escucha los modelos. Dos notas sucesivas forman un intervalo melódico; juntas forman uno armónico.",tiles:[tap("Segunda mayor","Una después de otra",seq([60,62],["Do","Re"])),tap("Tercera mayor","Una después de otra",seq([60,64],["Do","Mi"])),tap("Quinta justa","Una después de otra",seq([60,67],["Do","Sol"])),tap("Tercera armónica","Ambas juntas",[E([60,64],"Do + Mi",2)])],model:P("allIntervals"),modelLabel:"Escuchar los 14 tipos",tryText:"Escucha la pregunta y compárala con los modelos. No hace falta reconocer una nota aislada de oído.",questions:[
 Q("¿Qué salto escuchas?",["Segunda mayor","Tercera mayor","Quinta justa"],1,"Es una tercera mayor: cuatro semitonos.","El segundo sonido está cuatro semitonos arriba.",seq([62,66],["Primero","Segundo"])),
 Q("¿Qué salto escuchas?",["Segunda mayor","Tercera mayor","Quinta justa"],2,"Es una quinta justa: siete semitonos.","El segundo sonido está siete semitonos arriba.",seq([65,72],["Primero","Segundo"])),
 Q("¿Qué salto escuchas?",["Segunda mayor","Tercera mayor","Quinta justa"],0,"Es una segunda mayor: dos semitonos.","El segundo sonido está un tono arriba.",seq([67,69],["Primero","Segundo"]))]},
]},
{id:"scale",ref:2,icon:"↗",title:"Escalas y tonalidad",description:"Organiza las notas alrededor de una tónica.",concepts:[
 {title:"La escala mayor",intro:"La escala mayor tiene siete grados y repite el primero una octava arriba. Sus pasos son tono, tono, semitono, tono, tono, tono, semitono.",tiles:noteTiles(M,N,["1","2","3","4","5","6","7","8"]),formula:["T","T","S","T","T","T","S"],model:P("major"),modelLabel:"Escuchar Do mayor",tryText:"Canta las notas de ida y vuelta y observa dónde están los dos semitonos.",questions:[
 Q("¿Dónde están los semitonos en Do mayor?",["Do–Re y Fa–Sol","Mi–Fa y Si–Do","Re–Mi y Sol–La"],1,"Mi–Fa y Si–Do son los pasos 3–4 y 7–8.","Mira la secuencia T–T–S–T–T–T–S."),
 Q("¿Cuál es la tónica de Do mayor?",["Do","Sol","Mi"],0,"Do es el primer grado y centro de referencia.","La tónica da nombre a la escala.")]},
 {title:"La escala menor",intro:"La menor natural usa otro patrón: tono, semitono, tono, tono, semitono, tono, tono. Escucha La menor natural.",tiles:noteTiles([57,59,60,62,64,65,67,69],["La","Si","Do","Re","Mi","Fa","Sol","La"],["1","2","3","4","5","6","7","8"]),formula:["T","S","T","T","S","T","T"],model:P("minor",{key:9,octave:3}),modelLabel:"Escuchar La menor",tryText:"Compara con Do mayor: las notas naturales coinciden pero el centro tonal es diferente.",questions:[
 Q("¿Qué nota es el centro de La menor?",["Do","La","Mi"],1,"La es la tónica.","La escala comienza y vuelve a La."),
 Q("¿Qué grado distingue la escala menor natural de la mayor, entre otros?",["La tercera","La tónica","La octava"],0,"La tercera es menor en la escala menor natural.","Compara los primeros tres grados de ambas escalas.")]},
 {title:"Menor armónica",intro:"Para intensificar el regreso a la tónica, la menor armónica eleva un semitono el séptimo grado de la menor natural.",tiles:[tap("La menor natural","Sol → La",seq([67,69],["Sol","La"])),tap("La menor armónica","Sol♯ → La",seq([68,69],["Sol♯","La"]))],model:P("harmonicMinor",{key:9,octave:3}),modelLabel:"Escuchar La menor armónica",tryText:"Escucha Sol y Sol♯ antes de La. En la consulta completa encontrarás la escala de ida y vuelta en distintas tonalidades.",questions:[
 Q("¿Qué cambia en La menor armónica?",["Sol sube a Sol♯","La baja a La♭","Mi sube a Fa"],0,"Sol♯ es el séptimo grado elevado.","La séptima de La menor natural es Sol."),
 Q("¿Cambia la nota tónica al formar La menor armónica?",["Sí","No"],1,"La tónica sigue siendo La.","Solo se eleva el séptimo grado.")]},
 {title:"La misma escala en otro tono",intro:"Puedes empezar una escala mayor en otra nota si conservas las distancias. En Sol mayor aparece Fa♯.",tiles:noteTiles([67,69,71,72,74,76,78,79],["Sol","La","Si","Do","Re","Mi","Fa♯","Sol"],["1","2","3","4","5","6","7","8"]),model:P("major",{key:7,octave:4}),modelLabel:"Escuchar Sol mayor",tryText:"Compara con Do mayor. Cambian las alturas, no el patrón de tonos y semitonos.",questions:[
 Q("¿Cuál es la tónica de Sol mayor?",["Do","Sol","Fa♯"],1,"Sol es su primer grado.","Mira el número 1."),
 Q("¿Qué alteración aparece en Sol mayor?",["Fa♯","Mi♭","Do♯"],0,"Fa♯ conserva el patrón entre grado 7 y 8.","Fa♯ está medio tono debajo de Sol.")]},
]},
{id:"instrument",ref:4,icon:"♫",title:"Guitarra y mandolina",description:"Lleva las notas al instrumento.",concepts:[
 {title:"Cuerdas al aire",intro:"Selecciona tu instrumento. Pulsa las cuerdas para escuchar sus alturas reales. Traste 0 significa tocar la cuerda al aire, sin presionarla.",fret:"open",tiles:[],tryText:"Compara cada cuerda con tu instrumento afinado. En la mandolina cada orden suele tener dos cuerdas al unísono.",questions:[
 Q("¿Qué significa traste 0?",["Pisar el traste 1","Tocar sin pisar la cuerda","No tocar la cuerda"],1,"Traste 0 = cuerda al aire.","No se presiona ningún traste."),
 Q("¿Cuántos órdenes tiene una mandolina de afinación estándar?",["Cuatro","Seis","Doce"],0,"Tiene cuatro órdenes: Sol, Re, La, Mi.","Prueba seleccionar Mandolina.")]},
 {title:"Encuentra notas en una cuerda",intro:"Elige una cuerda y toca sus trastes. Cada traste aumenta un semitono. Observa y escucha cómo cambia la nota.",fret:"board",tiles:[],tryText:"Busca primero las notas de una cuerda. Luego cambia a otra. Usa la opción de consulta completa para ver los doce trastes juntos.",questions:[
 Q("En una cuerda al aire Mi, ¿qué nota hay en el traste 1?",["Fa","Re","Sol"],0,"Mi–Fa están separados por un semitono.","Avanza una casilla desde Mi."),
 Q("En una cuerda al aire Sol, ¿qué hay en el traste 2?",["La","Sol♯","Fa"],0,"Dos semitonos por encima de Sol está La.","Sol, Sol♯, La.")]},
 {title:"Una nota en lugares distintos",intro:"Do puede aparecer en diferentes cuerdas y octavas. Escucha dos posiciones de guitarra: cuerda 5, traste 3 es Do3; cuerda 2, traste 1 es Do4.",tiles:[tap("Guitarra · cuerda 5, traste 3","Do3",[E(48,"Do3")]),tap("Guitarra · cuerda 2, traste 1","Do4",[E(60,"Do4")]),tap("Mandolina · cuerda 4, traste 5","Do4",[E(60,"Do4")])],model:seq([48,60,60],["Do3","Do4","Do4"]),modelLabel:"Comparar las posiciones",tryText:"Busca una de estas notas en tu instrumento. Elige posiciones cómodas y no fuerces la mano.",questions:[
 Q("¿Do3 y Do4 tienen la misma altura exacta?",["Sí","No, están a una octava"],1,"Comparten nombre pero Do4 es más agudo.","Escucha las dos primeras tarjetas."),
 Q("¿La guitarra y la mandolina pueden producir la misma altura?",["Sí","No"],0,"Ambas pueden producir Do4, por ejemplo.","Escucha las dos últimas tarjetas.")]},
]},
{id:"chords",ref:5,icon:"♬",title:"Acordes y armonía",description:"Comprende las notas que acompañan al canto.",concepts:[
 {title:"Tres notas forman una tríada",intro:"Una tríada tiene fundamental, tercera y quinta. Escucha Do, Mi y Sol separados (arpegio) y juntos (acorde).",tiles:noteTiles([60,64,67],["Do","Mi","Sol"],["Fundamental","Tercera","Quinta"]),model:P("majorTriad"),modelLabel:"Escuchar arpegio y acorde",tryText:"Busca Do mayor (C) en el cantoral y en la herramienta Acordes.",questions:[
 Q("¿Qué notas forman Do mayor?",["Do–Re–Fa","Do–Mi–Sol","Mi–Fa–La"],1,"Do–Mi–Sol forman la tríada de Do mayor.","Busca fundamental, tercera y quinta."),
 Q("¿Cómo se llama tocar las notas de un acorde por separado?",["Arpegio","Silencio","Compás"],0,"Un arpegio hace sonar las notas sucesivamente.","Compara cómo empieza y termina el ejemplo.")]},
 {title:"Mayor y menor",intro:"Compara Do mayor y Do menor: la tercera cambia de Mi a Mi♭. La fundamental y la quinta permanecen.",tiles:[tap("C · Do mayor","Do – Mi – Sol",[E([60,64,67],"Do mayor",2)]),tap("Cm · Do menor","Do – Mi♭ – Sol",[E([60,63,67],"Do menor",2)])],model:P("compareTriads"),modelLabel:"Comparar las tríadas",tryText:"Imita la tercera de cada acorde con la voz o instrumento. Luego toca los acordes con sus diagramas.",questions:[
 Q("¿Qué nota cambia al pasar de C a Cm?",["Do","Mi se convierte en Mi♭","Sol"],1,"La tercera baja un semitono.","Compara las notas escritas bajo las tarjetas."),
 Q("¿Qué significa Cm en un esquema?",["Do menor","Do mayor","Do sostenido"],0,"La m minúscula indica un acorde menor.","C es Do; m significa menor.")]},
 {title:"I, IV y V: acompañar",intro:"Escucha una progresión en Do mayor: C–F–G–C. Sus acordes se construyen sobre los grados 1, 4 y 5.",tiles:[tap("I · C","Tónica",[E([60,64,67],"C",2)]),tap("IV · F","Subdominante",[E([65,69,72],"F",2)]),tap("V · G","Dominante",[E([67,71,74],"G",2)])],model:P("cadence"),modelLabel:"Escuchar C–F–G–C",tryText:"No tienes que cantar la fundamental de cada acorde. Sigue la melodía del canto mientras los acordes acompañan.",questions:[
 Q("¿Qué acorde es el V grado en Do mayor?",["C","F","G"],2,"G es el acorde construido sobre el quinto grado, Sol.","Cuenta Do, Re, Mi, Fa, Sol."),
 Q("¿Un acorde de guitarra es siempre la nota que debes cantar?",["Sí","No"],1,"El acorde acompaña a la melodía; la nota cantada puede ser otra.","En un acorde hay varias alturas.")]},
]},
{id:"voice",ref:7,icon:"♫",title:"Canto en el coro",description:"Entona, recuerda y entra a tiempo.",concepts:[
 {title:"Imita cinco notas",intro:"Escucha la guía, luego repite con una vocal cómoda. No fuerces agudos ni graves. Una sílaba por cada nota.",tiles:noteTiles([48,50,52,53,55],["Do","Re","Mi","Fa","Sol"],["MA","ME","MI","MO","MU"]),model:P("vowels",{octave:3}),voice:true,modelLabel:"Escuchar vocalización completa",tryText:"El modelo comienza en Do y vuelve por las mismas notas. Ajusta la octava si necesitas otra altura. La voz guía es sintética.",questions:[
 Q("Si una nota queda fuera de tu registro cómodo, ¿qué haces?",["La fuerzo","Ajusto la altura o descanso","Canto más fuerte"],1,"Practica en un registro cómodo.","El objetivo es imitar sin tensión."),
 Q("Al cantar una escala ascendente, ¿qué cambia?",["La altura sube","El volumen siempre sube","El tempo se duplica"],0,"Las alturas suben, no necesariamente el volumen.","Recuerda grave y agudo.")]},
 {title:"Memoria musical",intro:"Escucha una frase y repítela de memoria. Mantén el pulso y compara tu última nota con el modelo.",tiles:[],model:P("ear",{octave:3}),voice:true,modelLabel:"Escuchar la frase completa",tryText:"Primero escucha. Después canta Do–Re–Mi–Sol–Fa–Mi–Re–Do sin audio. Repítelo y compara.",questions:[
 Q("¿Qué conviene hacer si aún no recuerdas la frase?",["Escuchar y probar nuevamente","Adivinar todas las notas","Cantar sin pulso"],0,"Repite el modelo y conserva el pulso.","La memoria musical se practica gradualmente."),
 Q("¿Qué debes conservar además de las alturas?",["El ritmo","El volumen máximo","La misma vocal siempre"],0,"El ritmo y las alturas construyen la melodía.","Recuerda las duraciones de las notas.")]},
 {title:"Encuentra tu nota de entrada",intro:"Escucha el acorde de Do mayor, una pausa y una frase que comienza en Mi. La tonalidad no indica necesariamente la primera nota cantada.",tiles:[tap("Referencia · C","Do – Mi – Sol",[E([60,64,67],"Do mayor",2)]),tap("Primera nota · Mi","Nota de entrada",[E(64,"Mi",2)])],model:P("entry",{octave:4}),voice:true,modelLabel:"Escuchar referencia y entrada",tryText:"Pide al coordinador la nota inicial, cuenta el pulso y entra junto con el coro.",questions:[
 Q("Si un canto está en Do mayor, ¿siempre debes comenzar en Do?",["Sí","No"],1,"La melodía puede empezar en otra nota, como Mi.","Escucha el acorde y la primera nota."),
 Q("Antes de cantar, ¿qué te sirve como referencia?",["Solo el volumen","La nota inicial y el pulso","Cantar cualquier nota"],1,"La altura inicial y el pulso ayudan a entrar juntos.","Escucha la guía antes de imitarla.")]},
]},
];

const esc=v=>String(v??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const chrom=["Do","Do♯","Re","Re♯","Mi","Fa","Fa♯","Sol","Sol♯","La","La♯","Si"];
const TUNING={guitarra:[40,45,50,55,59,64],mandolina:[55,62,69,76]};
const getNote=m=>chrom[((m%12)+12)%12]+(Math.floor(m/12)-1);
let fallback={done:[],seen:{},last:null};
function normalize(raw){
 const p={done:[],seen:{},last:null};
 for(let i=0;i<TOPICS.length;i++){const t=TOPICS[i];p.seen[t.id]=[...new Set((Array.isArray(raw?.seen?.[t.id])?raw.seen[t.id]:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<t.concepts.length))];if(raw?.done?.includes?.(t.id)&&p.done.length===i&&p.seen[t.id].length===t.concepts.length)p.done.push(t.id)}
 if(raw?.last&&TOPICS.some((t,i)=>i<=p.done.length&&t.id===raw.last.id&&Number.isInteger(raw.last.concept)&&raw.last.concept>=0&&raw.last.concept<t.concepts.length))p.last={id:raw.last.id,concept:raw.last.concept};
 return p;
}
function read(){try{const raw=JSON.parse(root.localStorage.getItem(KEY)||"null");if(raw)return normalize(raw)}catch(_){}return normalize(fallback)}
function write(p){fallback=normalize(p);try{root.localStorage.setItem(KEY,JSON.stringify(fallback))}catch(_){}return fallback}
function canOpen(p,i){return Number.isInteger(i)&&i>=0&&i<TOPICS.length&&i<=p.done.length}
function visit(p,i,j){if(!canOpen(p,i)||!Number.isInteger(j)||j<0||j>=TOPICS[i].concepts.length)return p;const t=TOPICS[i];p=normalize(p);if(!p.seen[t.id].includes(j))p.seen[t.id].push(j);p.last={id:t.id,concept:j};return p}
function canFinish(p,i){return canOpen(p,i)&&p.seen[TOPICS[i].id]?.length===TOPICS[i].concepts.length}
function finish(p,i){if(!canFinish(p,i))return p;p=normalize(p);const t=TOPICS[i];if(!p.done.includes(t.id)&&p.done.length===i)p.done.push(t.id);return p}
function summary(){const p=read(),i=Math.min(p.done.length,TOPICS.length-1);return {done:p.done.length,total:TOPICS.length,last:p.last,title:TOPICS[i].title}}
function audioEvents(model,A,octave){
 if(Array.isArray(model))return model;
 if(model?.id&&A)return A.pattern(model.id,{...(model.opts||{}),...(octave!=null?{octave}: {})});
 return [];
}
function tileHtml(t,i){return '<button type="button" class="ac3961-sound-tile" data-x-tile="'+i+'" aria-label="Escuchar '+esc(t.label)+'"><span class="ac3961-tile-main">'+(t.display?'<span class="ac3961-glyph" aria-hidden="true">'+esc(t.display)+'</span>':'')+'<strong>'+esc(t.label)+'</strong></span>'+(t.caption?'<small>'+esc(t.caption)+'</small>':'')+'<span class="ac3961-tile-play" aria-hidden="true">▷</span></button>'}
function staffHtml(m){
 const names=["Do","Re","Mi","Fa","Sol","La","Si"],nat=[0,2,4,5,7,9,11];
 const ix=nat.indexOf(m%12),oct=Math.floor(m/12)-1,step=(oct-4)*7+ix-2,y=85-7*step;
 return '<div class="ac3961-staff" role="img" aria-label="Clave de Sol, '+esc(names[ix]+oct)+'"><div class="ac3961-staff-lines"></div><span class="ac3961-clef" aria-hidden="true">𝄞</span>'+(step<=-2?'<i class="ac3961-ledger" style="--ledger:'+Math.max(0,85+14)+'px"></i>':'')+'<span class="ac3961-notehead" style="--pitch:'+y+'px;--stem:'+((step>=4)?"-1":"1")+'"></span></div><p class="ac3961-staff-name">'+esc(names[ix]+oct)+' · clave de Sol</p>';
}
function mount(host,options={}){
 if(!host)return;
 const A=root.AppCorusAudio3960;
 let p=read(),topic=-1,concept=0,qIndex=0,heard=false,answered=false,playing=null,renderToken=0,instrument="guitarra",stringIndex=0,tapCount=0,staffMidi=60,voiceOctave=3;
 const $=s=>host.querySelector(s);
 const stop=()=>{playing=null;A?.stop?.()};
 function focus(){host.querySelector(".ac3961-heading")?.focus({preventScroll:true});host.scrollIntoView?.({block:"start",behavior:"instant"})}
 function hub(scroll=true){
  stop();renderToken++;topic=-1;p=read();
  const next=Math.min(p.done.length,TOPICS.length-1),t=TOPICS[next],all=p.done.length===TOPICS.length;
  const resume=p.last&&TOPICS.findIndex(x=>x.id===p.last.id);
  const ri=Number.isInteger(resume)&&canOpen(p,resume)?resume:next;
  const cj=p.last?.id===TOPICS[ri].id?p.last.concept:0;
  host.innerHTML='<section class="ac3961"><header class="ac3961-head"><h3 class="ac3961-heading" tabindex="-1">Aprende música</h3><p>Explora los temas en orden y practica a tu ritmo. Puedes volver a los anteriores cuando quieras.</p></header><div class="ac3961-resume"><div><small>'+ (all?"Todos los temas disponibles":p.done.length+" de "+TOPICS.length+" temas recorridos")+'</small><strong>'+esc(TOPICS[ri].title)+'</strong><span>'+esc(TOPICS[ri].concepts[cj].title)+'</span></div><button type="button" data-x-resume>'+ (all?"Repasar":p.last?"Continuar":"Empezar")+' →</button></div><div class="ac3961-path" aria-label="Temas en orden de aprendizaje">'+TOPICS.map((x,i)=>{const open=canOpen(p,i),done=p.done.includes(x.id);return '<button type="button" class="ac3961-topic '+(done?"done":open?"available":"later")+'" data-x-topic="'+i+'" '+(open?"":'aria-disabled="true"')+'><span class="ac3961-topic-icon" aria-hidden="true">'+(done?"✓":esc(x.icon))+'</span><span><strong>'+esc(x.title)+'</strong><small>'+esc(open?x.description:"Primero: "+TOPICS[i-1].title)+'</small></span><span class="ac3961-topic-end">'+(done?"Repasar":open?"›":"🔒")+'</span></button>'}).join("")+'</div><p class="ac3961-message" role="status"></p><button type="button" class="ac3961-text-button" data-x-reference>Consultar teoría y todos los audios</button></section>';
  $("[data-x-resume]").onclick=()=>openTopic(ri,cj);
  host.querySelectorAll("[data-x-topic]").forEach(b=>b.onclick=()=>{const i=+b.dataset.xTopic;if(canOpen(p,i))openTopic(i,0);else $(".ac3961-message").textContent="Antes explora "+TOPICS[i-1].title+". Los temas se habilitan al confirmar que los has recorrido."});
  $("[data-x-reference]").onclick=()=>{stop();options.reference?.(TOPICS[next].ref)};
  if(scroll)focus();
 }
 function openTopic(i,j,scroll=true){
  p=read();if(!canOpen(p,i))return;const t=TOPICS[i];j=Math.max(0,Math.min(j,t.concepts.length-1));stop();renderToken++;
  topic=i;concept=j;qIndex=0;heard=false;answered=false;tapCount=0;staffMidi=60;voiceOctave=t.concepts[j].model?.opts?.octave??3;
  p=write(visit(p,i,j));drawTopic(scroll);
 }
 function drawTopic(scroll){
  const t=TOPICS[topic],c=t.concepts[concept],seen=p.seen[t.id].length,ready=canFinish(p,topic),done=p.done.includes(t.id);
  host.innerHTML='<section class="ac3961"><header class="ac3961-head"><button type="button" class="ac3961-text-button" data-x-hub>← Temas</button><h3 class="ac3961-heading" tabindex="-1">'+esc(t.title)+'</h3><p>'+esc(t.description)+'</p><div class="ac3961-concepts" aria-label="Conceptos de este tema">'+t.concepts.map((x,i)=>'<button type="button" data-x-concept="'+i+'" '+(concept===i?'aria-current="page"':'')+'>'+esc(x.title)+(p.seen[t.id].includes(i)&&concept!==i?'<span aria-hidden="true"> ✓</span>':'')+'</button>').join("")+'</div></header><article class="ac3961-content"><h4>'+esc(c.title)+'</h4><p class="ac3961-intro">'+esc(c.intro)+'</p>'+(c.formula?'<div class="ac3961-formula"><span>T = tono · S = semitono</span><div>'+c.formula.map(x=>'<b>'+x+'</b>').join("")+'</div></div>':'')+(c.staff?'<div data-x-staff>'+staffHtml(staffMidi)+'</div>':'')+(c.fret?'<div data-x-fret></div>':'')+(c.tiles?.length?'<div class="ac3961-tiles '+(c.tiles.length>=7?"compact":"")+'">'+c.tiles.map(tileHtml).join("")+'</div>':'')+(c.voice?'<label class="ac3961-voice">Registro del ejemplo <select data-x-oct><option value="3" '+(voiceOctave===3?"selected":"")+'>Grave · octava 3</option><option value="4" '+(voiceOctave===4?"selected":"")+'>Medio · octava 4</option></select></label>':'')+(c.model?'<button type="button" class="ac3961-main-audio" data-x-model>▶ '+esc(c.modelLabel)+'</button>':'')+(c.pulse?'<div class="ac3961-pulse"><strong data-x-tap-count>0 pulsos marcados</strong><button type="button" data-x-tap>Marcar pulso</button><button type="button" data-x-reset>Reiniciar</button></div>':'')+'<p class="ac3961-sound-status" role="status" aria-live="polite"></p>'+(c.tryText?'<div class="ac3961-practice-tip"><strong>Pruébalo tú</strong><p>'+esc(c.tryText)+'</p></div>':'')+'</article><section class="ac3961-question" data-x-quiz></section><div class="ac3961-concept-nav"><button type="button" data-x-prev '+(concept===0?"disabled":"")+'>← Anterior</button><button type="button" data-x-next '+(concept===t.concepts.length-1?"disabled":"")+'>Otro concepto →</button></div><div class="ac3961-bottom"><small>'+seen+' de '+t.concepts.length+' conceptos visitados</small>'+(ready&&!done?'<button type="button" class="ac3961-finish" data-x-finish>'+(topic===TOPICS.length-1?"Ya lo exploré · terminar":"Ya lo exploré · siguiente tema →")+'</button>':done?'<button type="button" class="ac3961-finish" data-x-done>'+(topic<TOPICS.length-1?"Ir al siguiente tema →":"Volver a temas")+'</button>':'<p>Explora los otros conceptos para habilitar el siguiente tema.</p>')+'<button type="button" class="ac3961-text-button" data-x-reference>Teoría y ejemplos completos de este tema</button></div></section>';
  $("[data-x-hub]").onclick=()=>hub();
  host.querySelectorAll("[data-x-concept]").forEach(b=>b.onclick=()=>openTopic(topic,+b.dataset.xConcept));
  $("[data-x-prev]").onclick=()=>{if(concept>0)openTopic(topic,concept-1)};
  $("[data-x-next]").onclick=()=>{if(concept+1<t.concepts.length)openTopic(topic,concept+1)};
  $("[data-x-reference]").onclick=()=>{stop();options.reference?.(t.ref)};
  const complete=$("[data-x-finish]");if(complete)complete.onclick=()=>{p=write(finish(read(),topic));options.progress?.();if(topic+1<TOPICS.length&&canOpen(p,topic+1))openTopic(topic+1,0);else hub()};
  const nextTopic=$("[data-x-done]");if(nextTopic)nextTopic.onclick=()=>topic+1<TOPICS.length&&canOpen(read(),topic+1)?openTopic(topic+1,0):hub();
  host.querySelectorAll("[data-x-tile]").forEach(b=>b.onclick=()=>{
   const tile=c.tiles[+b.dataset.xTile];
   if(c.staff){staffMidi=tile.events[0].notes[0];$("[data-x-staff]").innerHTML=staffHtml(staffMidi)}
   const shift=c.voice?12*(voiceOctave-(c.model?.opts?.octave??3)):0;
   const events=audioEvents(tile.events,A);
   listen(events.map(e=>({...e,notes:e.notes.map(m=>m+shift)})),b,false);
  });
  const model=$("[data-x-model]");if(model)model.onclick=()=>{if(c.pulse){tapCount=0;updateCount()}listen(c.model,model,false,c.voice)};
  const oct=$("[data-x-oct]");if(oct)oct.onchange=()=>{stop();voiceOctave=+oct.value;$(".ac3961-sound-status").textContent="Registro cambiado."};
  if(c.fret)drawFret(c.fret);
  if(c.pulse){$("[data-x-tap]").onclick=()=>{tapCount++;updateCount()};$("[data-x-reset]").onclick=()=>{tapCount=0;updateCount()}}
  drawQuestion();if(scroll)focus();
 }
 function updateCount(){const x=$("[data-x-tap-count]");if(x)x.textContent=tapCount+" "+(tapCount===1?"pulso marcado":"pulsos marcados")}
 function drawFret(mode){
  const place=$("[data-x-fret]");if(!place)return;
  const notes=TUNING[instrument];stringIndex=Math.min(stringIndex,notes.length-1);
  place.innerHTML='<div class="ac3961-instruments">'+Object.keys(TUNING).map(id=>'<button type="button" data-x-inst="'+id+'" aria-pressed="'+(instrument===id)+'">'+(id==="guitarra"?"Guitarra":"Mandolina")+'</button>').join("")+'</div><div class="ac3961-strings">'+notes.map((m,i)=>'<button type="button" data-x-string="'+i+'" '+(stringIndex===i?'aria-pressed="true"':'aria-pressed="false"')+'><strong>'+getNote(m)+'</strong><small>Cuerda '+(notes.length-i)+'</small></button>').join("")+'</div>'+(mode==="board"?'<div class="ac3961-frets">'+Array.from({length:6},(_,i)=>'<button type="button" data-x-fret-note="'+(notes[stringIndex]+i)+'"><strong>'+getNote(notes[stringIndex]+i)+'</strong><small>Traste '+i+'</small></button>').join("")+'</div>':'');
  place.querySelectorAll("[data-x-inst]").forEach(b=>b.onclick=()=>{stop();instrument=b.dataset.xInst;stringIndex=0;drawFret(mode)});
  place.querySelectorAll("[data-x-string]").forEach(b=>b.onclick=()=>{stop();stringIndex=+b.dataset.xString;drawFret(mode);const target=place.querySelector('[data-x-string="'+stringIndex+'"]');listen([E(notes[stringIndex],getNote(notes[stringIndex]),1.5)],target,false)});
  place.querySelectorAll("[data-x-fret-note]").forEach(b=>b.onclick=()=>{const m=+b.dataset.xFretNote;listen([E(m,getNote(m),1.5)],b,false)});
 }
 function listen(sound,button,quiz=false,voice=false){
  const status=quiz?$("[data-x-q-status]"):$(".ac3961-sound-status");
  if(!A){status.textContent="Audio no disponible. Consulta la representación visual.";return}
  if(playing===button){stop();return}
  stop();const token=renderToken,events=audioEvents(sound,A,voice?voiceOctave:null);
  if(!events.length){status.textContent="No se encontró este ejemplo.";return}
  playing=button;button.classList.add("playing");button.setAttribute("aria-busy","true");
  const original=button.textContent;if(button.matches("[data-x-model],[data-x-listen]"))button.textContent="■ Detener";
  status.textContent="Preparando audio…";
  // El motor compartido genera alturas y ritmos exactos; no duplica los audios.
  try{A.play(events,{bpm:68,timbre:voice?"voice":"piano"},{step:(e,i)=>{if(token===renderToken){status.textContent=quiz?"Escucha el ejemplo…":"Sonando: "+e.label;if(!quiz&&TOPICS[topic].concepts[concept].staff&&e.notes.length===1){const m=e.notes[0];$("[data-x-staff]").innerHTML=staffHtml(m)}}},done:ok=>{
   if(token!==renderToken)return;button.classList.remove("playing");button.removeAttribute("aria-busy");if(button.matches("[data-x-model],[data-x-listen]"))button.textContent=original;
   if(playing===button)playing=null;status.textContent=ok?(quiz?"Ahora elige una opción.":"Puedes volver a escucharlo cuando quieras."):"Audio detenido.";
   if(quiz&&ok){heard=true;enableAnswers()}
  },error:msg=>{if(token!==renderToken)return;button.classList.remove("playing");button.removeAttribute("aria-busy");if(button.matches("[data-x-model],[data-x-listen]"))button.textContent=original;playing=null;status.textContent=msg}})}catch(_){playing=null;button.classList.remove("playing");button.removeAttribute("aria-busy");if(button.matches("[data-x-model],[data-x-listen]"))button.textContent=original;status.textContent="No se pudo reproducir. Intenta de nuevo."}
 }
 function enableAnswers(){host.querySelectorAll("[data-x-answer]").forEach(b=>b.disabled=!heard||answered)}
 function drawQuestion(){
  const c=TOPICS[topic].concepts[concept],q=c.questions[qIndex%c.questions.length],h=$("[data-x-quiz]");if(!h)return;
  heard=!q.audio;answered=false;
  h.innerHTML='<h4>Prueba lo aprendido</h4><p class="ac3961-question-text">'+esc(q.text)+'</p>'+(q.audio?'<button type="button" class="ac3961-listen-q" data-x-listen>▶ Escuchar la pregunta</button><p class="ac3961-sound-status" data-x-q-status role="status">Escucha primero, luego elige una opción.</p>':'')+'<div class="ac3961-answers">'+q.choices.map((x,i)=>'<button type="button" data-x-answer="'+i+'" '+(heard?"":"disabled")+'>'+esc(x)+'</button>').join("")+'</div><div class="ac3961-feedback" data-x-feedback role="status" hidden></div><div class="ac3961-question-actions"><button type="button" class="ac3961-text-button" data-x-hint>Ver pista</button><button type="button" class="ac3961-text-button" data-x-repeat>Repetir</button><button type="button" class="ac3961-text-button" data-x-another>Otra pregunta →</button></div>';
  const btn=$("[data-x-listen]");if(btn)btn.onclick=()=>listen(q.audio,btn,true);
  function feedback(text,type){const box=$("[data-x-feedback]");box.hidden=false;box.className="ac3961-feedback "+type;box.textContent=text}
  host.querySelectorAll("[data-x-answer]").forEach(b=>b.onclick=()=>{
   if(!heard||answered)return;
   const right=+b.dataset.xAnswer===q.correct;answered=true;
   host.querySelectorAll("[data-x-answer]").forEach(x=>{x.disabled=true;if(+x.dataset.xAnswer===q.correct)x.classList.add("right")});
   if(!right)b.classList.add("wrong");
   feedback((right?"Correcto. ":"Aprendamos de este ejemplo. ")+q.explain,right?"good":"teach");
  });
  $("[data-x-hint]").onclick=()=>{feedback(q.hint,"teach");if(q.audio){heard=true;enableAnswers();if(answered)host.querySelectorAll("[data-x-answer]").forEach(b=>b.disabled=true)}};
  $("[data-x-repeat]").onclick=()=>{stop();drawQuestion()};
  $("[data-x-another]").onclick=()=>{stop();qIndex=(qIndex+1)%c.questions.length;drawQuestion()};
 }
 const prev=p.last?TOPICS.findIndex(t=>t.id===p.last.id):-1;
 if(options.resume&&canOpen(p,prev))openTopic(prev,p.last.concept,false);else hub(false);
}
root.AppCorusExplora3961={mount,summary,TOPICS,normalize,canOpen,visit,canFinish,finish,staffHtml,audioEvents};
})(typeof window!=="undefined"?window:globalThis);
