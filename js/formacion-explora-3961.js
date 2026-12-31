// AppCorus 3.9.7.3 · Biblioteca de aprendizaje por temas.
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
const Q=(text,choices,correct,explain,hint,audio=null)=>({text,choices,correct,explain,hint:hint===explain?"Busca esta idea en «Lo que necesitas saber» y compárala con el ejemplo de arriba.":hint,audio});
const P=(id,opts={})=>({id,opts});
const figure=(label,symbol,beats)=>{
 const total=beats>=.5?4:1, count=Math.round(total/beats);
 const caption=beats===.5?"½ pulso":beats===.25?"¼ pulso":beats===.125?"⅛ pulso":beats===.0625?"1/16 de pulso":beats+" "+(beats===1?"pulso":"pulsos");
 return {...tap(label,caption,Array.from({length:count},(_,i)=>E(60,label+" "+(i+1)+"/"+count,beats)),symbol),figureBeats:beats};
};
const NOTES7=noteTiles(M.slice(0,7),N.slice(0,7),["C","D","E","F","G","A","B"]);
const INTER=[
["Unísono justo",0,"Do – Do"],["2.ª menor",1,"Do – Re♭"],["2.ª mayor",2,"Do – Re"],["3.ª menor",3,"Do – Mi♭"],["3.ª mayor",4,"Do – Mi"],["4.ª justa",5,"Do – Fa"],["4.ª aumentada",6,"Do – Fa♯"],["5.ª disminuida",6,"Do – Sol♭"],["5.ª justa",7,"Do – Sol"],["6.ª menor",8,"Do – La♭"],["6.ª mayor",9,"Do – La"],["7.ª menor",10,"Do – Si♭"],["7.ª mayor",11,"Do – Si"],["8.ª justa",12,"Do – Do superior"]
];
const intTiles=(...inds)=>inds.map(i=>{const [name,dist,pairName]=INTER[i];return tap(name,pairName+" · "+dist+" semitonos",seq([60,60+dist],pairName.split(" – ")))});
const TOPICS=[
{id:"notes",ref:0,icon:"♪",title:"Notas musicales",description:"Reconoce y lee los sonidos.",concepts:[
 {title:"Grave y agudo",intro:"Escucha los dos sonidos. El agudo tiene una altura mayor; no significa que suene más fuerte.",tiles:noteTiles([48,72],["Grave","Agudo"],["Do3","Do5"]),model:seq([48,72,48],["Grave","Agudo","Grave"]),modelLabel:"Escuchar el cambio de altura",tryText:"Imita un sonido cómodo con tu voz. No fuerces los extremos.",learn:["Altura: un sonido grave es más bajo; uno agudo es más alto. Puedes cantar ambos suave o fuerte.","Si dos sonidos tienen la misma altura, repiten la misma nota. Si el segundo es más alto, subes; si es más bajo, bajas.","En los ejemplos, Do3 es más grave que Do5. El número identifica el registro u octava."],practice:"Escucha Grave y Agudo por separado. Después escucha el cambio de altura. Repite con una vocal cómoda, primero el grave y después el agudo.",questions:[
 Q("Escucha: ¿el segundo sonido sube o baja?",["Sube","Baja","Es igual"],0,"El segundo es más agudo que el primero.","Imagina dos escalones: el segundo está más alto.",seq([60,67],["Primero","Segundo"])),
 Q("¿El segundo sonido es más grave o agudo?",["Más grave","Más agudo","La misma altura"],0,"El sonido va de arriba hacia abajo.","En este ejemplo, el segundo escalón está más abajo.",seq([67,60],["Primero","Segundo"])),
 Q("Si repites la misma altura dos veces, ¿qué ocurre?",["Sube","Se mantiene","Baja"],1,"Repetir la nota mantiene la altura.","Repetir la nota mantiene la altura."),
 Q("¿Qué Do es más agudo?",["Do5","Do3","Ambos igual"],0,"Do5 está en un registro más alto que Do3.","Do5 está en un registro más alto que Do3."),
 Q("¿Un sonido agudo debe cantarse más fuerte?",["Sí","No"],1,"Altura y volumen son cualidades distintas.","Altura y volumen son cualidades distintas.")]},
 {title:"Las siete notas",intro:"Toca las tarjetas. Do, Re, Mi, Fa, Sol, La y Si son los siete nombres naturales. Después vuelve a Do, más agudo.",tiles:noteTiles(M,N,["C","D","E","F","G","A","B","C"]),model:P("natural"),modelLabel:"Escuchar las notas de ida y vuelta",tryText:"Canta los nombres en orden o pulsa las notas en el mismo orden.",learn:["Orden ascendente: Do, Re, Mi, Fa, Sol, La, Si, Do. El segundo Do tiene el mismo nombre, pero es más agudo.","En orden descendente vuelve al revés: Do, Si, La, Sol, Fa, Mi, Re, Do.","Estos son los siete nombres naturales. Las alteraciones se estudian después."],practice:"Toca las tarjetas en orden y canta cada nombre después de oírlo. Repite de regreso sin mirar las tarjetas si puedes.",questions:[
 Q("Do, Re, Mi, … ¿cuál sigue?",["Sol","Fa","La"],1,"La secuencia es Do, Re, Mi, Fa, Sol.","Mira el orden de las tarjetas de arriba."),
 Q("¿Qué viene después de Si al subir?",["Re","Mi","Do agudo"],2,"El siguiente Do está una octava arriba.","Los siete nombres vuelven a empezar en Do."),
 Q("¿Cuántos nombres naturales hay?",["Cinco","Ocho","Siete"],2,"Hay siete nombres; el Do final repite el primero.","Hay siete nombres; el Do final repite el primero."),
 Q("¿Cuál sigue al bajar desde Sol?",["Fa","La","Si"],0,"En descenso, Sol va seguido de Fa.","En descenso, Sol va seguido de Fa."),
 Q("Completa: Mi, Fa, ___, La.",["Si","Sol","Re"],1,"Sol está entre Fa y La.","Sol está entre Fa y La.")]},
 {title:"Do también se escribe C",intro:"En el cantoral verás letras para nombrar notas y acordes. Toca cada letra para relacionarla con su nombre.",tiles:NOTES7,model:seq(M.slice(0,7),N.slice(0,7)),modelLabel:"Escuchar Do a Si",tryText:"Busca las letras C, D y G en la letra de un canto. Una letra sola normalmente identifica un acorde mayor.",learn:["C = Do · D = Re · E = Mi · F = Fa · G = Sol · A = La · B = Si.","En una partitura o cantoral, una letra sola suele indicar un acorde mayor; aquí primero aprendemos el nombre de su nota de referencia.","La m pequeña después de una letra indica acorde menor. Ejemplo: Am = La menor."],practice:"Lee un nombre, busca su letra y escucha la nota. Después hazlo al revés: busca C, F y A y di sus nombres.",questions:[
 Q("¿Qué nombre corresponde a G?",["Sol","La","Re"],0,"G es Sol.","Busca Sol en la tarjeta con su letra."),
 Q("¿Qué nombre corresponde a D?",["Do","Re","Mi"],1,"D es Re.","C = Do; D es la siguiente letra."),
 Q("¿Qué letra corresponde a Mi?",["F","E","A"],1,"E corresponde a Mi.","E corresponde a Mi."),
 Q("¿Qué nombre corresponde a B?",["Si","Fa","Sol"],0,"B corresponde a Si.","B corresponde a Si."),
 Q("En el cantoral, ¿cómo se lee Am?",["Sol mayor","La mayor","La menor"],2,"A es La y m indica menor.","A es La y m indica menor.")]},
 {title:"Lee el pentagrama",intro:"La clave de Sol señala la segunda línea contando desde abajo. Toca una nota para ver su lugar y escuchar su altura.",staff:true,tiles:noteTiles([60,62,64,65,67,69,71,72,74,76,77],["Do","Re","Mi","Fa","Sol","La","Si","Do","Re","Mi","Fa"]),model:seq(M,N),modelLabel:"Escuchar Do a Do",tryText:"Las notas alternan línea y espacio. Mira dónde están Mi, Sol y Si; después explora las demás.",learn:["El pentagrama tiene cinco líneas y cuatro espacios. Se cuentan de abajo hacia arriba.","En clave de Sol, las líneas son Mi–Sol–Si–Re–Fa. Los espacios son Fa–La–Do–Mi.","Do4 queda en una línea adicional debajo del pentagrama; Re4 queda en el espacio justo encima de esa línea adicional."],practice:"Pulsa Mi, Sol y Si y cuenta sus líneas de abajo hacia arriba. Luego pulsa Fa y La para ver los espacios y vuelve a Do4.",questions:[
 Q("¿Qué nota ocupa la segunda línea, desde abajo?",["Mi","Sol","Si"],1,"La clave de Sol da nombre a esa línea: Sol.","Localiza Sol en el pentagrama y cuenta las líneas."),
 Q("¿Qué nota está en la primera línea, desde abajo?",["Mi","Fa","Re"],0,"La primera línea corresponde a Mi.","Observa las notas sobre los renglones."),
 Q("¿Cuántas líneas tiene un pentagrama?",["Cuatro","Cinco","Siete"],1,"Tiene cinco líneas y cuatro espacios.","Tiene cinco líneas y cuatro espacios."),
 Q("¿Qué nota ocupa el primer espacio desde abajo?",["Fa","Mi","Sol"],0,"El primer espacio es Fa, entre Mi y Sol.","El primer espacio es Fa, entre Mi y Sol."),
 Q("¿Qué nota ocupa la tercera línea?",["Re","La","Si"],2,"Las primeras tres líneas son Mi, Sol, Si.","Las primeras tres líneas son Mi, Sol, Si.")]},
]},
{id:"rhythm",ref:6,icon:"♩",title:"Pulso y ritmo",description:"Aprende a contar y entrar a tiempo.",concepts:[
 {title:"Pulso constante",intro:"Escucha los golpes y marca cada uno con el pie o con un toque. El pulso no debe acelerarse.",tiles:[],model:P("pulse"),modelLabel:"Escuchar ocho pulsos",pulse:true,tryText:"Al terminar, sigue contando 1, 2, 3, 4 sin audio.",learn:["Pulso = latido regular de la música, como el tic de un reloj. Ritmo = forma en que se distribuyen los sonidos sobre ese pulso.","Puedes contar 1, 2, 3, 4 y volver a 1. Cada número cae en un pulso.","Aunque una sílaba dure más o menos, mantén el mismo espacio de tiempo entre pulsos."],practice:"Escucha ocho golpes y cuenta 1, 2, 3, 4 dos veces. Toca Marcar pulso en cada golpe o usa el pie; luego sigue sin audio.",questions:[
 Q("Al cantar más rápido que el pulso, ¿qué conviene hacer?",["Acelerar más","Volver a seguir el pulso","Dejar de contar"],1,"El pulso es nuestra referencia para tocar juntos.","Escucha de nuevo los golpes regulares."),
 Q("¿El pulso debe cambiar porque hay varias sílabas?",["No, permanece regular","Sí, siempre","Solo en 4/4"],0,"Las sílabas se acomodan dentro del pulso.","Piensa en un reloj que sigue avanzando."),
 Q("¿Qué es el pulso?",["Un latido regular","Una nota aguda","El nombre de un acorde"],0,"El pulso es la referencia regular.","El pulso es la referencia regular."),
 Q("En una cuenta de cuatro, ¿qué sigue al 4?",["5","1","3"],1,"Al repetir el grupo, vuelves a contar desde 1.","Al repetir el grupo, vuelves a contar desde 1."),
 Q("¿Qué puedes hacer para mantener el pulso sin cantar?",["Dejar de escuchar","Acelerar","Marcarlo con el pie"],2,"El pie puede mantener un latido regular.","El pie puede mantener un latido regular.")]},
 {title:"Figuras musicales: duración",intro:"Toca cada figura. Cuando la negra vale un pulso, la blanca dura dos y la redonda cuatro.",tiles:[figure("Redonda","𝅝",4),figure("Blanca","𝅗𝅥",2),figure("Negra","𝅘𝅥",1),figure("Corchea","𝅘𝅥𝅮",.5)],model:P("values"),modelLabel:"Comparar sus duraciones",tryText:"Marca cuatro pulsos con el pie. Sostén una vocal durante los cuatro, luego prueba dos blancas o cuatro negras.",learn:["La figura indica cuánto dura una nota, no si es Do, Re o Mi. Si la negra vale un pulso, una redonda dura 4, una blanca 2, una negra 1 y una corchea ½.","En un compás de 4/4 caben cuatro pulsos de negra. Una redonda, dos blancas, cuatro negras u ocho corcheas llenan exactamente esos cuatro pulsos.","Mira la forma: redonda (óvalo vacío sin plica), blanca (óvalo vacío con plica), negra (óvalo relleno con plica) y corchea (rellena con plica y un corchete). Dos corcheas pueden unirse con una barra."],practice:"Marca cuatro pulsos con el pie. Selecciona Redonda: sostén «aaa» mientras pasan los cuatro. Con Blanca, cambia de sonido en 1 y 3. Con Negra, empieza un sonido en cada número; con Corchea, dos sonidos por número («1 y, 2 y…»).",questions:[
 Q("¿Cuántas negras duran lo mismo que una blanca?",["Una","Dos","Cuatro"],1,"Una blanca dura dos pulsos de negra.","Mira las duraciones de ambas tarjetas."),
 Q("Si la negra vale un pulso, ¿cuántos pulsos ocupa una redonda?",["Dos","Cuatro","Ocho"],1,"Ocupa cuatro pulsos de negra.","Escucha la tarjeta Redonda y cuenta hasta cuatro."),
 Q("¿Qué figura dura un pulso, en este ejemplo?",["Blanca","Negra","Redonda"],1,"La negra es nuestra unidad de un pulso.","La negra es nuestra unidad de un pulso."),
 Q("¿Cuántas corcheas caben en un pulso de negra?",["Una","Cuatro","Dos"],2,"Dos mitades completan un pulso.","Dos mitades completan un pulso."),
 Q("¿Qué figura tiene cabeza vacía y plica?",["Blanca","Negra","Corchea"],0,"La blanca tiene cabeza vacía y plica.","La blanca tiene cabeza vacía y plica.")]},
 {title:"Figuras cortas y puntillo",intro:"Un pulso se puede dividir en partes iguales. El puntillo añade la mitad de la duración de la figura.",tiles:[figure("Semicorchea","𝅘𝅥𝅯",.25),figure("Fusa","𝅘𝅥𝅰",.125),figure("Semifusa","𝅘𝅥𝅱",.0625),tap("Negra con puntillo","1½ pulsos",[E(60,"Negra con puntillo",1.5),rest(.5)],"𝅘𝅥·")],model:P("shortValues"),modelLabel:"Escuchar subdivisiones",tryText:"Comienza con semicorcheas: cuenta 1-e-y-a dentro de cada pulso. Las fusas y semifusas dividen todavía más; no necesitas dominarlas en tu primer ensayo.",learn:["La corchea divide una negra en 2; la semicorchea en 4; la fusa en 8; la semifusa en 16. Sus corchetes o barras son 1, 2, 3 y 4 respectivamente.","El puntillo añade la mitad: negra con puntillo = 1 + ½ = 1½ pulsos. Blanca con puntillo = 2 + 1 = 3.","No aceleres el pulso para tocar figuras pequeñas: distribuye más sonidos dentro del mismo tiempo."],practice:"Escucha las divisiones con el metrónomo. Practica primero cuatro semicorcheas en un pulso (1-e-y-a). Compara después la negra con puntillo con una negra normal. Las fusas y semifusas solo son referencia por ahora.",questions:[
 Q("¿Cuántas semicorcheas ocupan un pulso de negra?",["Dos","Cuatro","Ocho"],1,"Cuatro partes de ¼ completan un pulso.","Cada semicorchea ocupa la cuarta parte."),
 Q("¿Cuánto dura una negra con puntillo?",["Medio pulso","Un pulso y medio","Dos pulsos"],1,"El puntillo suma la mitad de un pulso.","1 + ½ = 1½."),
 Q("¿Cuántas fusas caben en un pulso de negra?",["Ocho","Cuatro","Dieciséis"],0,"Cada fusa ocupa ⅛ de ese pulso.","Cada fusa ocupa ⅛ de ese pulso."),
 Q("¿Cuántos corchetes tiene la semifusa?",["Dos","Tres","Cuatro"],2,"La semifusa tiene cuatro corchetes o cuatro barras al agruparse.","La semifusa tiene cuatro corchetes o cuatro barras al agruparse."),
 Q("¿Cuánto dura una blanca con puntillo?",["Tres pulsos","Dos pulsos","Cuatro pulsos"],0,"Dos pulsos más la mitad de dos: tres.","Dos pulsos más la mitad de dos: tres.")]},
 {title:"Silencios sin perder el pulso",intro:"Un silencio indica cuándo no sonar. Cuenta incluso cuando no oigas una nota.",tiles:[tap("Silencio de redonda","4 pulsos",[E(60,"Nota"),rest(4),E(60,"Nota")],"𝄻"),tap("Silencio de blanca","2 pulsos",[E(60,"Nota"),rest(2),E(60,"Nota")],"𝄼"),tap("Silencio de negra","1 pulso",[E(60,"Nota"),rest(1),E(60,"Nota")],"𝄽"),tap("Silencio de corchea","½ pulso",[E(60,"Nota",.5),rest(.5),E(60,"Nota")],"𝄾"),tap("Silencio de semicorchea","¼ pulso",[E(60,"Nota"),rest(.25),E(60,"Nota")],"𝄿"),tap("Silencio de fusa","⅛ pulso",[E(60,"Nota"),rest(.125),E(60,"Nota")],"𝅀"),tap("Silencio de semifusa","1/16 de pulso",[E(60,"Nota"),rest(.0625),E(60,"Nota")],"𝅁")],model:P("pulseRest"),modelLabel:"Escuchar un compás con silencios",tryText:"Marca el pulso con el pie. Da una palma solo cuando escuches el golpe.",learn:["El silencio es tiempo sin tocar ni cantar: las figuras de silencio tienen la misma duración que las notas equivalentes.","Con negra = 1: silencio de redonda 4, blanca 2, negra 1, corchea ½, semicorchea ¼, fusa ⅛ y semifusa 1/16. El silencio de redonda también puede indicar un compás completo en la partitura.","Mantén el conteo durante el silencio. En un 4/4, si callas en el pulso 3, vuelve a sonar en el 4."],practice:"Pulsa un silencio. Escucha la nota de inicio y el metrónomo mientras no suena la nota. Cuenta hasta la entrada siguiente. Después repite el compás de palmas dejando vacío el pulso marcado.",questions:[
 Q("En un silencio de negra, ¿qué haces?",["Sigo contando un pulso sin sonar","Dejo de contar","Acelero"],0,"El silencio dura un pulso, aunque no haya sonido.","El pie sigue marcando el tiempo."),
 Q("¿Un silencio de blanca vale lo mismo que dos silencios de negra?",["No","Sí","Depende del instrumento"],1,"Ambos ocupan dos pulsos de negra.","Compara las tarjetas de silencios."),
 Q("¿Cuánto dura un silencio de corchea en este ejemplo?",["Dos pulsos","Medio pulso","Cuatro pulsos"],1,"Tiene la misma duración que una corchea.","Tiene la misma duración que una corchea."),
 Q("Si callas durante el pulso 3 de 4/4, ¿cuándo regresas?",["En el 4","En el 2","Cuando quieras"],0,"El pulso sigue avanzando: después del 3 viene 4.","El pulso sigue avanzando: después del 3 viene 4."),
 Q("¿Qué diferencia hay entre una negra y su silencio?",["La duración","La altura","La negra suena y el silencio no"],2,"Ambos duran un pulso; solo la nota suena.","Ambos duran un pulso; solo la nota suena.")]},
 {title:"Compases",intro:"Escucha cómo se agrupan los pulsos. En 2/4, 3/4 y 4/4 cuenta negras; en 6/8 siente dos grupos de tres corcheas.",tiles:[tap("2/4","1 – 2",P("meter2")),tap("3/4","1 – 2 – 3",P("meter3")),tap("4/4","1 – 2 – 3 – 4",P("rhythm")),tap("6/8","1-2-3 · 4-5-6",P("rhythm68"))],model:P("rhythm"),modelLabel:"Practicar 4/4 con palmas",tryText:"Escucha un patrón dos veces y repítelo marcando los pulsos fuertes.",learn:["Un compás agrupa pulsos; la barra separa grupos. El primer número dice cuántas unidades hay y el segundo qué figura es la unidad escrita (4 = negra, 8 = corchea).","2/4: dos negras; 3/4: tres; 4/4: cuatro. El primer pulso suele ser fuerte; escucha el golpe distinto al iniciar cada grupo.","6/8: seis corcheas agrupadas habitualmente en dos pulsos grandes de tres corcheas (dos negras con puntillo). Cuenta 1-2-3, 4-5-6."],practice:"Escucha primero 2/4 y cuenta 1-2. Después prueba 3/4, 4/4 y 6/8; marca más fuerte el inicio del grupo. Repite los golpes del modelo de 4/4.",questions:[
 Q("¿Cuántos pulsos de negra tiene un compás de 3/4?",["Dos","Tres","Cuatro"],1,"3/4 contiene tres pulsos de negra.","El primer número indica cuántas unidades caben."),
 Q("¿Cómo se suele sentir 6/8?",["Dos grupos de tres corcheas","Seis negras","Tres grupos de dos negras"],0,"El 6/8 suele agruparse en dos pulsos de negra con puntillo.","Cuenta 1-2-3, 4-5-6."),
 Q("¿Cuántas negras caben en 2/4?",["Dos","Cuatro","Tres"],0,"El numerador 2 indica dos negras cuando el denominador es 4.","El numerador 2 indica dos negras cuando el denominador es 4."),
 Q("¿Qué figura representa el 8 de 6/8?",["Negra","Corchea","Blanca"],1,"El 8 representa la corchea.","El 8 representa la corchea."),
 Q("En un compás, ¿qué pulso suele llevar el acento principal?",["El último","Todos exactamente iguales","El primero"],2,"El acento principal suele estar en el primer pulso.","El acento principal suele estar en el primer pulso.")]},
]},
{id:"tones",ref:1,icon:"♯",title:"Tonos y semitonos",description:"Entiende la distancia mínima entre notas.",concepts:[
 {title:"Medio tono y un tono",intro:"Toca Do, Do♯ y Re. Cada paso de un traste en el mismo instrumento sube un semitono; dos pasos forman un tono.",tiles:noteTiles([60,61,62],["Do","Do♯","Re"],["Traste de referencia","+1 traste","+2 trastes"]),model:seq([60,61,62,61,60],["Do","Do♯","Re","Do♯","Do"]),modelLabel:"Escuchar dos semitonos",tryText:"Toca una cuerda al aire y avanza un traste cada vez.",learn:["Semitono = medio tono = un paso entre trastes consecutivos de la misma cuerda.","Dos semitonos forman un tono entero. Do → Do♯ es medio tono; Do → Re es un tono.","Al avanzar hacia el puente sube la altura; al retroceder hacia la cejuela baja."],practice:"Escucha Do, Do♯, Re. Toca cualquier cuerda al aire, en el primer traste y en el segundo. Luego vuelve al aire.",questions:[
 Q("Al avanzar dos trastes en una cuerda, ¿cuánto sube la nota?",["Medio tono","Un tono","Una octava"],1,"Dos semitonos forman un tono.","Cada traste equivale a medio tono."),
 Q("¿Cuántos trastes separan Do y Do♯ en una misma cuerda?",["Uno","Dos","Tres"],0,"Están separados por un semitono.","Mira Do y Do♯ en las tarjetas."),
 Q("¿Qué distancia hay de Do♯ a Re?",["Una octava","Medio tono","Un tono"],1,"Son sonidos cromáticos consecutivos.","Son sonidos cromáticos consecutivos."),
 Q("¿Cuántos semitonos tiene un tono?",["Dos","Uno","Cuatro"],0,"Un tono equivale a dos semitonos.","Un tono equivale a dos semitonos."),
 Q("Al retroceder un traste, ¿qué ocurre?",["Sube un tono","No cambia","Baja un semitono"],2,"Retroceder un traste reduce la altura un semitono.","Retroceder un traste reduce la altura un semitono.")]},
 {title:"Sostenidos y bemoles",intro:"♯ sube un semitono; ♭ baja uno. En la afinación habitual Do♯ y Re♭ suenan igual, pero tienen nombres distintos.",tiles:noteTiles([60,61,61,62,63,63],["Do","Do♯","Re♭","Re","Re♯","Mi♭"]),model:seq([60,61,61,62],["Do","Do♯","Re♭","Re"]),modelLabel:"Comparar Do♯ y Re♭",tryText:"Toca las dos tarjetas del mismo sonido. Fíjate en que cambia el nombre, no la altura.",learn:["Sostenido ♯: eleva un semitono. Bemol ♭: baja un semitono. Becuadro ♮: cancela una alteración en su contexto.","Do♯ (Do elevado) y Re♭ (Re descendido) coinciden en altura en temperamento igual; son nombres enarmónicos.","De igual forma, Re♯ y Mi♭ coinciden. La escritura depende de la función musical."],practice:"Escucha Do y Do♯, luego Re y Re♭. Compara las tarjetas Do♯ y Re♭: suenan igual.",questions:[
 Q("¿Qué hace un sostenido?",["Sube medio tono","Baja medio tono","Duplica la duración"],0,"Un sostenido eleva la nota un semitono.","♯ significa subir un paso de traste."),
 Q("¿Do♯ y Re♭ suenan igual en temperamento igual?",["Sí","No","Solo al cantar"],0,"Son enarmónicos: misma altura con diferente escritura.","Escucha las dos tarjetas."),
 Q("¿Qué hace un bemol?",["Baja un semitono","Sube un tono","Alarga una nota"],0,"El bemol baja un semitono.","El bemol baja un semitono."),
 Q("¿Cuál de estas parejas es enarmónica?",["Do y Re","Re♯ y Mi♭","Mi y Fa"],1,"Re♯ y Mi♭ coinciden en altura en temperamento igual.","Re♯ y Mi♭ coinciden en altura en temperamento igual."),
 Q("¿Qué signo cancela una alteración?",["♯","♭","♮"],2,"El becuadro cancela la alteración correspondiente.","El becuadro cancela la alteración correspondiente.")]},
 {title:"Las doce alturas",intro:"Entre Mi–Fa y Si–Do ya hay medio tono. Las demás parejas de notas naturales consecutivas están separadas por un tono.",tiles:noteTiles(Array.from({length:13},(_,i)=>60+i),["Do","Do♯/Re♭","Re","Re♯/Mi♭","Mi","Fa","Fa♯/Sol♭","Sol","Sol♯/La♭","La","La♯/Si♭","Si","Do"]),model:P("chromatic"),modelLabel:"Escuchar los doce sonidos",tryText:"Toca 12 trastes en una misma cuerda; al llegar al traste 12 tendrás el mismo nombre una octava arriba.",learn:["Do–Do♯–Re–Re♯–Mi–Fa–Fa♯–Sol–Sol♯–La–La♯–Si: doce alturas antes de repetir Do en la octava.","Entre Mi y Fa, y entre Si y Do, no hay otra altura cromática intermedia. Son semitonos naturales.","El traste 12 de una cuerda da la misma nota nominal que el aire, una octava más aguda."],practice:"Toca la secuencia cromática lentamente y vuelve por los mismos pasos. En tu instrumento, compara la cuerda al aire y el traste doce.",questions:[
 Q("¿Qué distancia hay entre Mi y Fa?",["Un tono","Un semitono","Dos tonos"],1,"Mi–Fa están separados por medio tono.","Busca dos notas consecutivas sin alteración intermedia."),
 Q("¿Cuántos semitonos hay en una octava?",["Siete","Doce","Ocho"],1,"Una octava abarca 12 semitonos.","Cada uno de estos pasos vale un semitono."),
 Q("¿Cuál es el otro par natural separado por semitono?",["Do–Re","Si–Do","Fa–Sol"],1,"Si y Do son consecutivos cromáticamente.","Si y Do son consecutivos cromáticamente."),
 Q("¿Qué ocurre en el traste 12 respecto al aire?",["Mismo nombre, octava superior","Misma altura exacta","Baja una octava"],0,"Doce semitonos equivalen a una octava superior.","Doce semitonos equivalen a una octava superior."),
 Q("¿Cuántas alturas distintas hay antes de repetir el nombre inicial?",["Siete","Ocho","Doce"],2,"Hay doce clases de altura cromática.","Hay doce clases de altura cromática.")]},
]},
{id:"intervals",ref:3,icon:"↕",title:"Intervalos",description:"Reconoce saltos y distancias musicales.",concepts:[
 {title:"Cuenta los nombres",intro:"Cuenta desde la primera nota incluyendo la última. Do–Re es una segunda; Do–Mi, una tercera. Luego cuenta los semitonos para conocer su calidad.",tiles:intTiles(0,1,2,3,4),model:seq([60,62,60,64,60,63],["Do","Re","Do","Mi","Do","Mi♭"]),modelLabel:"Escuchar segundas y terceras",tryText:"Canta las parejas una por una y después busca ambas notas en una cuerda.",learn:["Intervalo = distancia entre dos notas. Cuenta ambos nombres: Do–Do, unísono (0); Do–Re, segunda; Do–Mi, tercera.","El tipo de intervalo depende de sus semitonos: segunda menor 1, segunda mayor 2, tercera menor 3, tercera mayor 4.","Compara Do–Re♭ y Do–Re: ambas son segundas, pero la menor es más corta."],practice:"Escucha cada pareja y canta la primera nota, luego la segunda. Cuenta los nombres y mira los semitonos de la tarjeta.",questions:[
 Q("Do, Re, Mi: ¿qué intervalo forman Do y Mi?",["Segunda","Tercera","Cuarta"],1,"Son tres nombres, por eso es una tercera.","Cuenta Do (1), Re (2), Mi (3)."),
 Q("Do–Mi♭ tiene tres semitonos. ¿Qué clase de tercera es?",["Mayor","Menor","Justa"],1,"Tres semitonos forman una tercera menor.","Una tercera mayor tiene cuatro semitonos."),
 Q("¿Cuántos semitonos tiene una segunda menor?",["Uno","Dos","Tres"],0,"La segunda menor abarca un semitono.","La segunda menor abarca un semitono."),
 Q("Do–Re tiene dos semitonos. ¿Qué intervalo es?",["Tercera menor","Segunda mayor","Unísono"],1,"Dos nombres y dos semitonos: segunda mayor.","Dos nombres y dos semitonos: segunda mayor."),
 Q("¿Qué distancia hay entre Do y el mismo Do?",["Dos semitonos","Una octava","Cero semitonos"],2,"Es un unísono justo.","Es un unísono justo.")]},
 {title:"Cuartas y quintas",intro:"Escucha desde Do hasta Fa y Sol. Cuenta cuatro o cinco nombres, respectivamente. La cuarta justa tiene 5 semitonos y la quinta justa 7.",tiles:intTiles(5,6,7,8),model:seq([60,65,60,67,60,66],["Do","Fa","Do","Sol","Do","Fa♯"]),modelLabel:"Escuchar los saltos",tryText:"Repite primero Do–Fa, luego Do–Sol. El tritono (6 semitonos) puede escribirse como cuarta aumentada o quinta disminuida.",learn:["Cuarta justa = cuatro nombres y cinco semitonos (Do–Fa). Quinta justa = cinco nombres y siete semitonos (Do–Sol).","Seis semitonos forman el tritono: Do–Fa♯ es cuarta aumentada y Do–Sol♭ es quinta disminuida.","En temperamento igual, esos tritonos suenan igual aunque se escriben distinto."],practice:"Compara primero Do–Fa y Do–Sol. Escucha luego Do–Fa♯ y Do–Sol♭ y cuenta los semitonos.",questions:[
 Q("¿Qué intervalo es Do–Sol?",["Cuarta justa","Quinta justa","Sexta mayor"],1,"Do–Sol: cinco nombres y siete semitonos.","Cuenta Do, Re, Mi, Fa, Sol."),
 Q("¿Cuántos semitonos tiene una cuarta justa?",["Cuatro","Cinco","Siete"],1,"Una cuarta justa tiene cinco semitonos.","Mira la tarjeta Do–Fa."),
 Q("¿Cuántos semitonos tiene una quinta justa?",["Cinco","Siete","Seis"],1,"Do–Sol abarca siete semitonos.","Do–Sol abarca siete semitonos."),
 Q("Do–Fa♯ es una…",["Cuarta aumentada","Quinta justa","Tercera menor"],0,"Cuenta Do, Re, Mi, Fa: cuatro nombres; la distancia es seis semitonos.","Cuenta Do, Re, Mi, Fa: cuatro nombres; la distancia es seis semitonos."),
 Q("¿Cuántos semitonos tiene el tritono?",["Cinco","Siete","Seis"],2,"Cuarta aumentada y quinta disminuida tienen seis semitonos.","Cuarta aumentada y quinta disminuida tienen seis semitonos.")]},
 {title:"Sextas, séptimas y octavas",intro:"Son saltos más amplios. Escúchalos sin forzar la voz. La octava tiene doce semitonos y vuelve al mismo nombre.",tiles:intTiles(9,10,11,12,13),model:seq([60,69,60,71,60,72],["Do","La","Do","Si","Do","Do agudo"]),modelLabel:"Comparar saltos amplios",tryText:"Intenta identificar primero cuál salto es mayor. Prueba el registro que te quede cómodo en la consulta de intervalos.",learn:["Sexta menor = 8 semitonos (Do–La♭); sexta mayor = 9 (Do–La).","Séptima menor = 10 (Do–Si♭); séptima mayor = 11 (Do–Si).","Octava justa = 12 semitonos (Do–Do superior). Los nombres coinciden, pero la altura cambia."],practice:"Escucha y compara las dos sextas, luego las dos séptimas. Termina con la octava. Si algún salto vocal es incómodo, solo escucha o tócalo.",questions:[
 Q("Do–La abarca seis nombres y nueve semitonos. ¿Qué intervalo es?",["Sexta mayor","Séptima menor","Quinta justa"],0,"Es una sexta mayor.","Cuenta Do, Re, Mi, Fa, Sol, La."),
 Q("Do–Do superior es…",["Segunda","Octava justa","Séptima mayor"],1,"La octava equivale a doce semitonos.","El nombre se repite, pero cambia la altura."),
 Q("¿Cuántos semitonos tiene una sexta menor?",["Ocho","Nueve","Diez"],0,"Do–La♭ tiene ocho semitonos.","Do–La♭ tiene ocho semitonos."),
 Q("Do–Si♭ con diez semitonos es…",["Séptima mayor","Séptima menor","Sexta mayor"],1,"Do–Si♭ cuenta siete nombres y diez semitonos.","Do–Si♭ cuenta siete nombres y diez semitonos."),
 Q("¿Cuál salto es más amplio?",["Sexta mayor","Séptima mayor","Octava justa"],2,"La octava tiene doce semitonos.","La octava tiene doce semitonos.")]},
 {title:"Escucha y compara",intro:"Primero escucha los modelos. Dos notas sucesivas forman un intervalo melódico; juntas forman uno armónico.",tiles:[tap("Segunda mayor","Una después de otra",seq([60,62],["Do","Re"])),tap("Tercera mayor","Una después de otra",seq([60,64],["Do","Mi"])),tap("Quinta justa","Una después de otra",seq([60,67],["Do","Sol"])),tap("Tercera armónica","Ambas juntas",[E([60,64],"Do + Mi",2)])],model:P("allIntervals"),modelLabel:"Escuchar los 14 tipos",tryText:"Escucha la pregunta y compárala con los modelos. No hace falta reconocer una nota aislada de oído.",learn:["Intervalo melódico: dos sonidos sucesivos. Armónico: dos sonidos simultáneos.","Compara los tres modelos: segunda mayor = 2 semitonos (salto pequeño), tercera mayor = 4, quinta justa = 7 (salto más amplio).","No importa la nota de inicio: la distancia define el intervalo. Puedes volver a escuchar los modelos antes de responder."],practice:"Escucha cada modelo de arriba. Para las preguntas sonoras, escucha la pareja y vuelve a comparar con las tres referencias antes de elegir.",questions:[
 Q("¿Qué salto escuchas?",["Segunda mayor","Tercera mayor","Quinta justa"],1,"Es una tercera mayor: cuatro semitonos.","El segundo sonido está cuatro semitonos arriba.",seq([62,66],["Primero","Segundo"])),
 Q("¿Qué salto escuchas?",["Segunda mayor","Tercera mayor","Quinta justa"],2,"Es una quinta justa: siete semitonos.","El segundo sonido está siete semitonos arriba.",seq([65,72],["Primero","Segundo"])),
 Q("¿Qué salto escuchas?",["Segunda mayor","Tercera mayor","Quinta justa"],0,"Es una segunda mayor: dos semitonos.","El segundo sonido está un tono arriba.",seq([67,69],["Primero","Segundo"])),
 Q("Dos notas que suenan al mismo tiempo forman un intervalo…",["Melódico","Armónico","Rítmico"],1,"Un intervalo armónico suena simultáneamente.","Un intervalo armónico suena simultáneamente."),
 Q("¿Qué salto tiene cuatro semitonos?",["Tercera mayor","Quinta justa","Segunda mayor"],0,"La tercera mayor abarca cuatro semitonos.","La tercera mayor abarca cuatro semitonos.")]},
]},
{id:"scale",ref:2,icon:"↗",title:"Escalas y tonalidad",description:"Organiza las notas alrededor de una tónica.",concepts:[
 {title:"La escala mayor",intro:"La escala mayor tiene siete grados y repite el primero una octava arriba. Sus pasos son tono, tono, semitono, tono, tono, tono, semitono.",tiles:noteTiles(M,N,["1","2","3","4","5","6","7","8"]),formula:["T","T","S","T","T","T","S"],model:P("major"),modelLabel:"Escuchar Do mayor",tryText:"Canta las notas de ida y vuelta y observa dónde están los dos semitonos.",learn:["Escala = notas ordenadas por altura. Grado = posición de la nota. Tónica = primer grado y centro tonal.","Do mayor: Do–Re–Mi–Fa–Sol–La–Si–Do. El patrón de pasos es T, T, S, T, T, T, S (T = tono, S = semitono).","Los semitonos están entre grados 3–4 y 7–8. La última nota repite la tónica una octava arriba."],practice:"Escucha la escala completa de ida y vuelta. Canta los nombres, luego toca en una cuerda siguiendo T = dos trastes y S = uno.",questions:[
 Q("¿Dónde están los semitonos en Do mayor?",["Do–Re y Fa–Sol","Mi–Fa y Si–Do","Re–Mi y Sol–La"],1,"Mi–Fa y Si–Do son los pasos 3–4 y 7–8.","Mira la secuencia T–T–S–T–T–T–S."),
 Q("¿Cuál es la tónica de Do mayor?",["Do","Sol","Mi"],0,"Do es el primer grado y centro de referencia.","La tónica da nombre a la escala."),
 Q("¿Qué significa el primer grado de una escala?",["La tónica","La última nota distinta","El ritmo"],0,"El primer grado es la tónica.","El primer grado es la tónica."),
 Q("¿Cuántos grados distintos hay antes de repetir la tónica?",["Ocho","Siete","Doce"],1,"Siete grados distintos y la octava repite el primero.","Siete grados distintos y la octava repite el primero."),
 Q("¿Cuántos semitonos tiene un paso T?",["Uno","Tres","Dos"],2,"T representa un tono de dos semitonos.","T representa un tono de dos semitonos.")]},
 {title:"La escala menor",intro:"La menor natural usa otro patrón: tono, semitono, tono, tono, semitono, tono, tono. Escucha La menor natural.",tiles:noteTiles([57,59,60,62,64,65,67,69],["La","Si","Do","Re","Mi","Fa","Sol","La"],["1","2","3","4","5","6","7","8"]),formula:["T","S","T","T","S","T","T"],model:P("minor",{key:9,octave:3}),modelLabel:"Escuchar La menor",tryText:"Compara con Do mayor: las notas naturales coinciden pero el centro tonal es diferente.",learn:["La menor natural: La–Si–Do–Re–Mi–Fa–Sol–La. Patrón T–S–T–T–S–T–T.","La tónica es La. La tercera está a tres semitonos (La–Do), frente a cuatro en una escala mayor sobre la misma tónica.","Comparada con la mayor desde la misma tónica, la menor natural tiene los grados 3, 6 y 7 un semitono más bajos. Do mayor y La menor natural comparten notas, no tónica."],practice:"Escucha La menor de ida y vuelta; canta La–Si–Do primero. Compara la distancia de La a Do con Do a Mi de la escala mayor.",questions:[
 Q("¿Qué nota es el centro de La menor?",["Do","La","Mi"],1,"La es la tónica.","La escala comienza y vuelve a La."),
 Q("¿Qué grado de La menor está a tres semitonos de la tónica?",["La tercera","La tónica","La octava"],0,"La tercera de La menor es Do, a tres semitonos de La.","Compara los primeros tres grados de ambas escalas."),
 Q("¿Qué notas forman los tres primeros grados de La menor natural?",["La–Si–Do","La–Si–Do♯","La–Do–Mi"],0,"La, Si y Do son sus primeros grados.","La, Si y Do son sus primeros grados."),
 Q("¿Cuántos semitonos tiene La–Do?",["Cuatro","Tres","Cinco"],1,"Es una tercera menor, tres semitonos.","Es una tercera menor, tres semitonos."),
 Q("¿Do mayor y La menor natural tienen la misma tónica?",["Sí","Solo al cantar","No"],2,"Do y La son centros tonales distintos.","Do y La son centros tonales distintos.")]},
 {title:"Menor armónica",intro:"Para intensificar el regreso a la tónica, la menor armónica eleva un semitono el séptimo grado de la menor natural.",tiles:[tap("La menor natural","Sol → La",seq([67,69],["Sol","La"])),tap("La menor armónica","Sol♯ → La",seq([68,69],["Sol♯","La"]))],model:P("harmonicMinor",{key:9,octave:3}),modelLabel:"Escuchar La menor armónica",tryText:"Escucha Sol y Sol♯ antes de La. En la consulta completa encontrarás la escala de ida y vuelta en distintas tonalidades.",learn:["La menor natural termina Fa–Sol–La. La armónica modifica solo el séptimo grado: Fa–Sol♯–La.","Sol♯ queda a un semitono de La y crea una tensión que favorece el regreso a la tónica.","La distancia Fa–Sol♯ es de tres semitonos. La tónica y el sexto grado no cambian."],practice:"Escucha Sol–La y Sol♯–La. Después escucha la escala armónica completa; reconoce el Sol♯ antes de llegar a La.",questions:[
 Q("¿Qué cambia en La menor armónica?",["Sol sube a Sol♯","La baja a La♭","Mi sube a Fa"],0,"Sol♯ es el séptimo grado elevado.","La séptima de La menor natural es Sol."),
 Q("¿Cambia la nota tónica al formar La menor armónica?",["Sí","No"],1,"La tónica sigue siendo La.","Solo se eleva el séptimo grado."),
 Q("¿Qué grado se eleva un semitono?",["Quinto","Séptimo","Tercero"],1,"Se eleva el séptimo grado de la menor natural.","Se eleva el séptimo grado de la menor natural."),
 Q("¿Qué distancia hay entre Sol♯ y La?",["Un semitono","Un tono","Tres semitonos"],0,"Sol♯ está medio tono debajo de La.","Sol♯ está medio tono debajo de La."),
 Q("¿Qué nota sigue siendo el sexto grado?",["Sol♯","Mi","Fa"],2,"El sexto grado Fa no se modifica.","El sexto grado Fa no se modifica.")]},
 {title:"La misma escala en otro tono",intro:"Puedes empezar una escala mayor en otra nota si conservas las distancias. En Sol mayor aparece Fa♯.",tiles:noteTiles([67,69,71,72,74,76,78,79],["Sol","La","Si","Do","Re","Mi","Fa♯","Sol"],["1","2","3","4","5","6","7","8"]),model:P("major",{key:7,octave:4}),modelLabel:"Escuchar Sol mayor",tryText:"Compara con Do mayor. Cambian las alturas, no el patrón de tonos y semitonos.",learn:["Transponer significa mover todas las alturas conservando los intervalos. La escala mayor siempre conserva T–T–S–T–T–T–S.","Sol mayor: Sol–La–Si–Do–Re–Mi–Fa♯–Sol. Fa♯ permite que el paso entre los grados 7 y 8 sea un semitono.","Cambian los nombres de las notas y la tónica, no la distribución de tonos y semitonos."],practice:"Escucha Sol mayor y compara con Do mayor. Canta los nombres, luego toca desde otro traste conservando los mismos pasos.",questions:[
 Q("¿Cuál es la tónica de Sol mayor?",["Do","Sol","Fa♯"],1,"Sol es su primer grado.","Mira el número 1."),
 Q("¿Qué alteración aparece en Sol mayor?",["Fa♯","Mi♭","Do♯"],0,"Fa♯ conserva el patrón entre grado 7 y 8.","Fa♯ está medio tono debajo de Sol."),
 Q("¿Qué se conserva al transponer una escala mayor?",["El patrón de intervalos","La tónica original","Todas las alturas"],0,"La forma de la escala se conserva.","La forma de la escala se conserva."),
 Q("¿Qué nota es el séptimo grado de Sol mayor?",["Fa","Fa♯","Sol"],1,"Fa♯ precede a Sol medio tono.","Fa♯ precede a Sol medio tono."),
 Q("¿Cuántos semitonos hay entre Fa♯ y Sol?",["Dos","Tres","Uno"],2,"Se conserva el semitono entre los grados 7 y 8.","Se conserva el semitono entre los grados 7 y 8.")]},
]},
{id:"instrument",ref:4,icon:"♫",title:"Guitarra y mandolina",description:"Lleva las notas al instrumento.",concepts:[
 {title:"Cuerdas al aire",intro:"Selecciona tu instrumento. Pulsa las cuerdas para escuchar sus alturas reales. Traste 0 significa tocar la cuerda al aire, sin presionarla.",fret:"open",tiles:[],tryText:"Compara cada cuerda con tu instrumento afinado. En la mandolina cada orden suele tener dos cuerdas al unísono.",learn:["Guitarra estándar, de la cuerda 6 (grave) a la 1 (aguda): Mi2, La2, Re3, Sol3, Si3, Mi4.","Mandolina estándar, del orden 4 al 1: Sol3, Re4, La4, Mi5. Cada orden suele tener dos cuerdas afinadas a la misma altura.","Traste 0 significa pulsar sin presionar. Afina antes de comparar el sonido."],practice:"Selecciona guitarra o mandolina y escucha las cuerdas al aire. Repite en tu instrumento empezando desde la más grave. Usa el afinador si no coinciden.",questions:[
 Q("¿Qué significa traste 0?",["Pisar el traste 1","Tocar sin pisar la cuerda","No tocar la cuerda"],1,"Traste 0 = cuerda al aire.","No se presiona ningún traste."),
 Q("¿Cuántos órdenes tiene una mandolina de afinación estándar?",["Cuatro","Seis","Doce"],0,"Tiene cuatro órdenes: Sol, Re, La, Mi.","Prueba seleccionar Mandolina."),
 Q("¿Cuál es la cuerda más grave de guitarra estándar?",["Mi2","Si3","Mi4"],0,"La sexta es Mi2.","La sexta es Mi2."),
 Q("¿Qué nota tiene el orden 1 de mandolina?",["Sol3","Mi5","Re4"],1,"El primer orden es Mi5, el más agudo.","El primer orden es Mi5, el más agudo."),
 Q("En una guitarra estándar, ¿qué nota es la cuerda 5 al aire?",["Re","Sol","La"],2,"La quinta cuerda está afinada en La2.","La quinta cuerda está afinada en La2.")]},
 {title:"Encuentra notas en una cuerda",intro:"Elige una cuerda y toca sus trastes. Cada traste aumenta un semitono. Observa y escucha cómo cambia la nota.",fret:"board",tiles:[],tryText:"Busca primero las notas de una cuerda. Luego cambia a otra. Usa la opción de consulta completa para ver los doce trastes juntos.",learn:["Cada traste sube un semitono respecto al anterior. El aire es traste 0.","Ejemplo desde Mi: 0 Mi, 1 Fa, 2 Fa♯, 3 Sol. Desde Sol: 0 Sol, 1 Sol♯, 2 La.","En el traste 12 reaparece el nombre de la cuerda una octava superior."],practice:"Elige una cuerda y recorre los trastes 0 a 5. Escucha cada nota y búscala en el instrumento. Repite con una segunda cuerda.",questions:[
 Q("En una cuerda al aire Mi, ¿qué nota hay en el traste 1?",["Fa","Re","Sol"],0,"Mi–Fa están separados por un semitono.","Avanza una casilla desde Mi."),
 Q("En una cuerda al aire Sol, ¿qué hay en el traste 2?",["La","Sol♯","Fa"],0,"Dos semitonos por encima de Sol está La.","Sol, Sol♯, La."),
 Q("En Mi al aire, ¿qué nota encuentras en el traste 3?",["Sol","Fa","La"],0,"Mi–Fa–Fa♯–Sol: tres semitonos.","Mi–Fa–Fa♯–Sol: tres semitonos."),
 Q("En Sol al aire, ¿qué nota está en el traste 1?",["La","Sol♯","Fa♯"],1,"Un semitono por encima de Sol es Sol♯.","Un semitono por encima de Sol es Sol♯."),
 Q("¿Qué pasa en el traste 12?",["La altura no cambia","Baja una octava","Sube una octava"],2,"Doce semitonos equivalen a una octava.","Doce semitonos equivalen a una octava.")]},
 {title:"Una nota en lugares distintos",intro:"Do puede aparecer en diferentes cuerdas y octavas. Escucha dos posiciones de guitarra: cuerda 5, traste 3 es Do3; cuerda 2, traste 1 es Do4.",tiles:[tap("Guitarra · cuerda 5, traste 3","Do3",[E(48,"Do3")]),tap("Guitarra · cuerda 2, traste 1","Do4",[E(60,"Do4")]),tap("Mandolina · cuerda 4, traste 5","Do4",[E(60,"Do4")])],model:seq([48,60,60],["Do3","Do4","Do4"]),modelLabel:"Comparar las posiciones",tryText:"Busca una de estas notas en tu instrumento. Elige posiciones cómodas y no fuerces la mano.",learn:["Guitarra: cuerda 5, traste 3 = Do3; cuerda 2, traste 1 = Do4. Mandolina: orden 4, traste 5 = Do4.","Mismo nombre con distinta octava significa distinta altura. Do3 suena más grave que Do4.","Dos posiciones o instrumentos pueden producir exactamente la misma altura (si coinciden nota y octava), pero el timbre puede cambiar."],practice:"Escucha las tres tarjetas. Compara el Do3 con Do4 y luego los dos Do4. Busca esas posiciones en tu instrumento.",questions:[
 Q("¿Do3 y Do4 tienen la misma altura exacta?",["Sí","No, están a una octava"],1,"Comparten nombre pero Do4 es más agudo.","Escucha las dos primeras tarjetas."),
 Q("¿La guitarra y la mandolina pueden producir la misma altura?",["Sí","No"],0,"Ambas pueden producir Do4, por ejemplo.","Escucha las dos últimas tarjetas."),
 Q("¿Dónde se encuentra Do3 en guitarra?",["Cuerda 5, traste 3","Cuerda 2, traste 1","Cuerda 1 al aire"],0,"La quinta al aire es La2; tres semitonos arriba es Do3.","La quinta al aire es La2; tres semitonos arriba es Do3."),
 Q("¿Dónde hay un Do4 en mandolina?",["Orden 1, traste 0","Orden 4, traste 5","Orden 2, traste 0"],1,"El cuarto orden tiene Sol3; cinco semitonos arriba se llega a Do4.","El cuarto orden tiene Sol3; cinco semitonos arriba se llega a Do4."),
 Q("Si dos instrumentos tocan Do4, ¿qué comparten?",["El timbre exacto","El número de cuerdas","La altura"],2,"Comparten altura; su timbre puede ser diferente.","Comparten altura; su timbre puede ser diferente.")]},
]},
{id:"chords",ref:5,icon:"♬",title:"Acordes y armonía",description:"Comprende las notas que acompañan al canto.",concepts:[
 {title:"Tres notas forman una tríada",intro:"Una tríada tiene fundamental, tercera y quinta. Escucha Do, Mi y Sol separados (arpegio) y juntos (acorde).",tiles:noteTiles([60,64,67],["Do","Mi","Sol"],["Fundamental","Tercera","Quinta"]),model:P("majorTriad"),modelLabel:"Escuchar arpegio y acorde",tryText:"Busca Do mayor (C) en el cantoral y en la herramienta Acordes.",learn:["Una tríada se forma con tres notas distintas: fundamental (da nombre), tercera y quinta. Do mayor = Do–Mi–Sol.","La fundamental es Do, la tercera Mi y la quinta Sol. En una tríada mayor la tercera está a cuatro semitonos y la quinta justa a siete.","Arpegio: sonar las notas una tras otra. Acorde simultáneo: sonar las notas juntas."],practice:"Toca Do, Mi y Sol por separado y escucha el modelo completo. Después busca C en la herramienta Acordes y tócalo en tu instrumento.",questions:[
 Q("¿Qué notas forman Do mayor?",["Do–Re–Fa","Do–Mi–Sol","Mi–Fa–La"],1,"Do–Mi–Sol forman la tríada de Do mayor.","Busca fundamental, tercera y quinta."),
 Q("¿Cómo se llama tocar las notas de un acorde por separado?",["Arpegio","Silencio","Compás"],0,"Un arpegio hace sonar las notas sucesivamente.","Compara cómo empieza y termina el ejemplo."),
 Q("¿Cuántas notas distintas tiene una tríada?",["Tres","Dos","Cuatro"],0,"Una tríada contiene tres notas distintas.","Una tríada contiene tres notas distintas."),
 Q("¿Cuál es la fundamental de Do mayor?",["Mi","Do","Sol"],1,"Do da nombre al acorde.","Do da nombre al acorde."),
 Q("¿Cuál es la quinta de Do mayor?",["Fa","Mi","Sol"],2,"Do–Sol es la quinta justa.","Do–Sol es la quinta justa.")]},
 {title:"Mayor y menor",intro:"Compara Do mayor y Do menor: la tercera cambia de Mi a Mi♭. La fundamental y la quinta permanecen.",tiles:[tap("C · Do mayor","Do – Mi – Sol",[E([60,64,67],"Do mayor",2)]),tap("Cm · Do menor","Do – Mi♭ – Sol",[E([60,63,67],"Do menor",2)])],model:P("compareTriads"),modelLabel:"Comparar las tríadas",tryText:"Imita la tercera de cada acorde con la voz o instrumento. Luego toca los acordes con sus diagramas.",learn:["Do mayor (C): Do–Mi–Sol. Do menor (Cm): Do–Mi♭–Sol.","En mayor la tercera está a 4 semitonos; en menor está a 3. La quinta justa a 7 y la fundamental se conservan.","Una letra sola suele representar el acorde mayor; añadir m minúscula señala menor."],practice:"Escucha C y Cm. Canta o toca Mi y Mi♭ para reconocer el cambio. Luego escucha ambos arpegios y ambos acordes.",questions:[
 Q("¿Qué nota cambia al pasar de C a Cm?",["Do","Mi se convierte en Mi♭","Sol"],1,"La tercera baja un semitono.","Compara las notas escritas bajo las tarjetas."),
 Q("¿Qué significa Cm en un esquema?",["Do menor","Do mayor","Do sostenido"],0,"La m minúscula indica un acorde menor.","C es Do; m significa menor."),
 Q("¿Cuántos semitonos tiene la tercera de C?",["Tres","Cuatro","Siete"],1,"Do–Mi es una tercera mayor de cuatro semitonos.","Do–Mi es una tercera mayor de cuatro semitonos."),
 Q("¿Qué notas tiene Cm?",["Do–Mi♭–Sol","Do–Mi–Sol","Do–Re–Sol"],0,"La tercera de Do menor es Mi♭.","La tercera de Do menor es Mi♭."),
 Q("¿Qué notas se mantienen al pasar de C a Cm?",["Mi y Sol","Mi y Do","Do y Sol"],2,"Fundamental y quinta permanecen.","Fundamental y quinta permanecen.")]},
 {title:"I, IV y V: acompañar",intro:"Escucha una progresión en Do mayor: C–F–G–C. Sus acordes se construyen sobre los grados 1, 4 y 5.",tiles:[tap("I · C","Tónica",[E([60,64,67],"C",2)]),tap("IV · F","Subdominante",[E([65,69,72],"F",2)]),tap("V · G","Dominante",[E([67,71,74],"G",2)])],model:P("cadence"),modelLabel:"Escuchar C–F–G–C",tryText:"No tienes que cantar la fundamental de cada acorde. Sigue la melodía del canto mientras los acordes acompañan.",learn:["En Do mayor los grados 1 (Do), 4 (Fa) y 5 (Sol) son las bases de C, F y G: I, IV y V.","I es tónica o centro, IV subdominante, V dominante. Una progresión C–F–G–C crea movimiento y regreso a Do.","La melodía cantada y el acompañamiento no son lo mismo: la voz puede cantar otra nota mientras suena el acorde."],practice:"Escucha C–F–G–C y reconoce el regreso al primer acorde. Luego toca esos acordes lentamente, contando el pulso mientras otro integrante canta.",questions:[
 Q("¿Qué acorde es el V grado en Do mayor?",["C","F","G"],2,"G es el acorde construido sobre el quinto grado, Sol.","Cuenta Do, Re, Mi, Fa, Sol."),
 Q("¿Un acorde de guitarra es siempre la nota que debes cantar?",["Sí","No"],1,"El acorde acompaña a la melodía; la nota cantada puede ser otra.","En un acorde hay varias alturas."),
 Q("¿Qué acorde representa el I grado?",["C","F","G"],0,"I se construye sobre la tónica Do.","I se construye sobre la tónica Do."),
 Q("¿Qué grado ocupa Fa en Do mayor?",["V","IV","I"],1,"Fa es el cuarto grado.","Fa es el cuarto grado."),
 Q("¿A qué acorde regresa el ejemplo C–F–G–C?",["G","F","C"],2,"Regresa a C, la tónica.","Regresa a C, la tónica.")]},
]},
{id:"voice",ref:7,icon:"♫",title:"Canto en el coro",description:"Entona, recuerda y entra a tiempo.",concepts:[
 {title:"Imita cinco notas",intro:"Escucha la guía, luego repite con una vocal cómoda. No fuerces agudos ni graves. Una sílaba por cada nota.",tiles:noteTiles([48,50,52,53,55],["Do","Re","Mi","Fa","Sol"],["MA","ME","MI","MO","MU"]),model:P("vowels",{octave:3}),voice:true,modelLabel:"Escuchar vocalización completa",tryText:"El modelo comienza en Do y vuelve por las mismas notas. Ajusta la octava si necesitas otra altura. La voz guía es sintética.",learn:["Entonar es reproducir una altura con la voz. Escucha la nota antes de imitarla; subir de altura no exige cantar más fuerte.","Modelo: Do–Re–Mi–Fa–Sol y de vuelta Fa–Mi–Re–Do; MA–ME–MI–MO–MU, luego MO–MI–ME–MA.","Una sílaba por nota, con pulso regular. Usa el registro cómodo; la guía es sintética, no un cantante real."],practice:"Escoge un registro cómodo. Escucha las cinco notas; respira y repite cada una con MA–ME–MI–MO–MU. Escucha el modelo completo y cántalo de regreso.",questions:[
 Q("Si una nota queda fuera de tu registro cómodo, ¿qué haces?",["La fuerzo","Ajusto la altura o descanso","Canto más fuerte"],1,"Practica en un registro cómodo.","El objetivo es imitar sin tensión."),
 Q("Al cantar una escala ascendente, ¿qué cambia?",["La altura sube","El volumen siempre sube","El tempo se duplica"],0,"Las alturas suben, no necesariamente el volumen.","Recuerda grave y agudo."),
 Q("¿Qué debes hacer antes de imitar una nota?",["Escucharla","Cantar más fuerte","Adivinarla"],0,"Escuchar primero te da la altura de referencia.","Escuchar primero te da la altura de referencia."),
 Q("¿Cuál es la quinta nota de Do–Re–Mi–Fa–Sol?",["Fa","Sol","Mi"],1,"La quinta nota es Sol.","La quinta nota es Sol."),
 Q("Después de Sol, al regresar por las mismas notas, ¿qué sigue?",["La","Si","Fa"],2,"El descenso continúa por Fa.","El descenso continúa por Fa.")]},
 {title:"Memoria musical",intro:"Escucha una frase y repítela de memoria. Mantén el pulso y compara tu última nota con el modelo.",tiles:[],model:P("ear",{octave:3}),voice:true,modelLabel:"Escuchar la frase completa",tryText:"Primero escucha. Después canta Do–Re–Mi–Sol–Fa–Mi–Re–Do sin audio. Repítelo y compara.",learn:["Una frase musical es una secuencia breve con alturas y duraciones. La memoria se entrena escuchando y repitiendo partes pequeñas.","Modelo: Do (1 pulso), Re (½), Mi (½), Sol (2), Fa (1), Mi (1), Re (1), Do (2).","Primero escucha, luego canta sin audio, después compara. Si te equivocas, repite un fragmento sin acelerar."],practice:"Escucha la frase dos veces. Canta primero Do–Re–Mi–Sol respetando sus duraciones; luego Fa–Mi–Re–Do. Une ambos fragmentos sin audio y compara.",questions:[
 Q("¿Qué conviene hacer si aún no recuerdas la frase?",["Escuchar y probar nuevamente","Adivinar todas las notas","Cantar sin pulso"],0,"Repite el modelo y conserva el pulso.","La memoria musical se practica gradualmente."),
 Q("¿Qué debes conservar además de las alturas?",["El ritmo","El volumen máximo","La misma vocal siempre"],0,"El ritmo y las alturas construyen la melodía.","Recuerda las duraciones de las notas."),
 Q("¿Qué dos notas del modelo duran medio pulso al principio?",["Do y Sol","Re y Mi","Fa y Sol"],1,"Re y Mi duran medio pulso cada una.","Re y Mi duran medio pulso cada una."),
 Q("¿Con qué nota finaliza la frase?",["Do","Sol","Fa"],0,"La frase vuelve a Do.","La frase vuelve a Do."),
 Q("Si cuesta recordar toda la frase, ¿cómo puedes practicar?",["Más rápido","Solo los sonidos fuertes","Por fragmentos"],2,"Practicar fragmentos ayuda a fijar alturas y ritmo.","Practicar fragmentos ayuda a fijar alturas y ritmo.")]},
 {title:"Encuentra tu nota de entrada",intro:"Escucha el acorde de Do mayor, una pausa y una frase que comienza en Mi. La tonalidad no indica necesariamente la primera nota cantada.",tiles:[tap("Referencia · C","Do – Mi – Sol",[E([60,64,67],"Do mayor",2)]),tap("Primera nota · Mi","Nota de entrada",[E(64,"Mi",2)])],model:P("entry",{octave:4}),voice:true,modelLabel:"Escuchar referencia y entrada",tryText:"Pide al coordinador la nota inicial, cuenta el pulso y entra junto con el coro.",learn:["Tonalidad = centro tonal del canto; no obliga a que la primera nota de la melodía sea la tónica.","Modelo: acorde C (Do–Mi–Sol), silencio y frase inicial en Mi. Mi es el tercer grado de Do mayor.","Escucha la nota de entrada, espera la señal y el pulso marcado por el coordinador. Canta la altura de la melodía, no necesariamente la fundamental del acorde."],practice:"Escucha la referencia C y canta solo Mi cuando termine. Después escucha el modelo completo y repite la entrada tras la pausa. Pide la referencia en un ensayo real.",questions:[
 Q("Si un canto está en Do mayor, ¿siempre debes comenzar en Do?",["Sí","No"],1,"La melodía puede empezar en otra nota, como Mi.","Escucha el acorde y la primera nota."),
 Q("Antes de cantar, ¿qué te sirve como referencia?",["Solo el volumen","La nota inicial y el pulso","Cantar cualquier nota"],1,"La altura inicial y el pulso ayudan a entrar juntos.","Escucha la guía antes de imitarla."),
 Q("¿Qué nota inicia la melodía del modelo?",["Mi","Do","Sol"],0,"El modelo comienza en Mi después del acorde y la pausa.","El modelo comienza en Mi después del acorde y la pausa."),
 Q("¿Qué grado es Mi en Do mayor?",["Primero","Tercero","Quinto"],1,"Do–Re–Mi: Mi es el tercer grado.","Do–Re–Mi: Mi es el tercer grado."),
 Q("Si el acorde inicial es C, ¿debes cantar siempre Do?",["Sí","Solo si tocas guitarra","No"],2,"La nota inicial real depende de la melodía.","La nota inicial real depende de la melodía.")]},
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

// Modelos breves por concepto y pregunta. Las opciones abstractas no producen notas arbitrarias.
const natural=[0,2,4,5,7,9,11];
const musical=(m,beats=1)=>E(m,Array.isArray(m)?m.map(getNote).join(" · "):getNote(m),beats);
const line=(...notes)=>notes.map(m=>musical(m));
const bar=(n,accent=n,beats=.72)=>Array.from({length:n},(_,i)=>({notes:[],label:String(i+1),hit:true,accent:i%accent===0,beats}));
const chordAt=(b,minor=false)=>[b,b+(minor?3:4),b+7];
const cmj=chordAt(60),cmn=chordAt(60,true);
const groups=(...parts)=>parts.flatMap((part,i)=>i?[rest(.55),...part]:part);
const texNote=(m,flat=false)=> (flat?["Do","Re♭","Re","Mi♭","Mi","Fa","Sol♭","Sol","La♭","La","Si♭","Si"]:chrom)[m%12];
function questionMusic(t,j,index,A,octave){
 const c=t.concepts[j],q=c.questions[index],k=t.id+j;
 const melody=id=>audioEvents(id,A);
 const voice=12*(octave+1),vv=(...steps)=>line(...steps.map(s=>s+voice));
 const fig=(d,n=1)=>Array.from({length:n},()=>musical(60,d));
 const silent=d=>[musical(60),rest(d),musical(60)];
 const gap=(d,b=60)=>line(b,b+d);
 const scaleNotes=[60,62,64,65,67,69,71,72],la=[57,59,60,62,64,65,67,69],sol=[67,69,71,72,74,76,78,79];
 const chordLine=line(cmj,chordAt(65),chordAt(67),cmj);
 const phrase=()=>audioEvents(c.model,A,octave);
 let example,options,metronome=t.id==="rhythm";
 const jump=(distances,choices)=>{
   example=gap(distances[index]);
   options=choices[index]?.map(d=>d==null?null:gap(d));
 };
 switch(k){
  case "notes0":
   example=[null,null,line(64,64),line(48,72),line(60,72)][index];
   options=[[line(60,67),line(60,53),line(60,60)],[line(67,60),line(67,74),line(67,67)],[line(64,67),line(64,64),line(64,60)],[line(72),line(48),null]][index];break;
  case "notes1":
   example=[line(60,62,64),line(67,69,71),line(...scaleNotes.slice(0,7)),line(71,69,67),[musical(64),musical(65),rest(1),musical(69)]][index];break;
  case "notes2":
   example=line([67,62,64,71,chordAt(69,true)][index]);
   if(index===4)options=[line(chordAt(67)),line(chordAt(69)),line(chordAt(69,true))];break;
  case "notes3":
   example=[line(67),line(64),line(64,67,71,74,77),line(65),line(71)][index];break;
  case "rhythm0":example=bar(index===3?8:4,4,1);metronome=false;break;
  case "rhythm1":
   example=[[...fig(2),rest(1),...fig(1,2)],fig(4),fig(1,4),[...fig(1),rest(1),...fig(.5,2)],fig(2,2)][index];
   if(index===2||index===4)options=q.choices.map(v=>fig(({Blanca:2,Negra:1,Redonda:4,Corchea:.5})[v]));break;
  case "rhythm2":
   example=[fig(.25,4),[musical(60,1.5),musical(64,.5)],fig(.125,8),fig(.0625,16),fig(3)][index];break;
  case "rhythm3":
   example=[silent(1),silent(2),silent(.5),[musical(60),musical(62),rest(),musical(64)],silent(1)][index];break;
  case "rhythm4":
   example=[bar(6,3),bar(12,3,1/3),bar(4,2),bar(6,3,1/3),bar(8,4)][index];metronome=false;
   if(index===3)options=[fig(1),fig(.5),fig(2)];break;
  case "tones0":
   example=[gap(2),gap(1),gap(1,61),line(60,61,62),gap(-1,62)][index];
   if(index===4)options=[gap(2,62),gap(0,62),gap(-1,62)];
   if(index===0||index===2)options=q.choices.map(v=>gap(v==="Una octava"?12:v==="Un tono"?2:1,index===2?61:60));break;
  case "tones1":
   example=[line(60,61),line(61,61),line(62,61),line(63,63),line(61,60)][index];
   if(index===0)options=[gap(1),gap(-1),[musical(60),musical(60,2)]];
   if(index===2)options=[gap(-1,62),gap(2,62),[musical(62),musical(62,2)]];
   if(index===3)options=[line(60,62),line(63,63),line(64,65)];
   if(index===4)options=[line(60,61),line(60,59),line(61,60)];break;
  case "tones2":
   example=[line(64,65),gap(12),line(64,65),line(40,52),line(...Array.from({length:13},(_,i)=>60+i))][index];
   if(!index)options=[gap(2,64),gap(1,64),gap(4,64)];
   if(index===2)options=[line(60,62),line(71,72),line(65,67)];break;
  case "intervals0":jump([4,3,1,2,0],[[2,4,5],[4,3,null],[1,2,3],[3,2,0],[2,12,0]]);
   break;
  case "intervals1":jump([7,5,7,6,6],[[5,7,9],[4,5,7],[5,7,6],[6,7,3],[5,7,6]]);break;
  case "intervals2":jump([9,12,8,10,12],[[9,10,7],[2,12,11],[8,9,10],[11,10,9],[9,11,12]]);
   if(index===4)example=groups(...options);break;
  case "intervals3":{
   const start=q.audio?.[0].notes[0]??60;
   if(index===3){example=line([60,64]);options=[line(60,64),line([60,64]),null]}
   else {example=gap(4);options=q.choices.map(v=>gap({"Segunda mayor":2,"Tercera mayor":4,"Quinta justa":7}[v],start))}
   break;
  }
  case "scale0":example=index===4?line(60,62):line(...scaleNotes);
   if(!index)options=[groups(gap(2),gap(2,65)),groups(gap(1,64),gap(1,71)),groups(gap(2,62),gap(2,67))];break;
  case "scale1":
   example=[line(...la),line(57,60),line(...la.slice(0,3)),line(57,60),groups(line(60,62,64),line(57,59,60))][index];
   if(index===1)options=[gap(3,57),gap(0,57),gap(12,57)];
   if(index===3)options=[gap(4,57),gap(3,57),gap(5,57)];
   if(index===2)options=[line(57,59,60),line(57,59,61),line(57,60,64)];break;
  case "scale2":
   example=[groups(line(65,67,69),line(65,68,69)),groups(line(...la),line(...la.slice(0,6),68,69)),line(64,65,68,69),line(68,69),line(...la.slice(0,6),68,69)][index];
   if(index===2)options=[line(64),line(68),line(60)];
   if(index===3)options=[gap(1,68),gap(2,68),gap(3,68)];
   if(!index)options=[line(67,68),line(69,68),line(64,65)];break;
  case "scale3":example=index===2?groups(line(...scaleNotes),line(...sol)):index===4?line(78,79):line(...sol);
   if(index===4)options=[gap(2,78),gap(3,78),gap(1,78)];break;
  case "instrument0":example=[line(40),line(...TUNING.mandolina),line(...TUNING.guitarra),line(...TUNING.mandolina),line(45)][index];break;
  case "instrument1":example=[line(64,65),line(55,57),line(64,67),line(55,56),line(40,52)][index];break;
  case "instrument2":
   example=[line(48,60),line(60,60),line(48),line(60),line(60,60)][index];
   if(index===2)options=[48,60,64].map(x=>line(x));
   if(index===3)options=[76,60,69].map(x=>line(x));break;
  case "chords0":
   example=[line(cmj),line(...cmj),line(...cmj,cmj),line(cmj,60),line(...cmj)][index];
   if(!index)options=[[60,62,65],cmj,[64,65,69]].map(x=>line(...x,x));
   if(index===1)options=[line(...cmj),null,bar(4)];break;
  case "chords1":
   example=[line(cmj,cmn),line(cmn),gap(4),line(...cmn,cmn),line(cmj,cmn)][index];
   options=[[line(60),line(64,63),line(67)],[line(cmn),line(cmj),line(61)],[gap(3),gap(4),gap(7)],[line(...cmn,cmn),line(...cmj,cmj),line(60,62,67,[60,62,67])],[line(64,67),line(64,60),line(60,67)]][index];break;
  case "chords2":
   example=index===1?line(cmj,64):chordLine;
   if(index!==1)options=q.choices.map(v=>line(chordAt(({C:60,I:60,F:65,IV:65,G:67,V:67})[v])));break;
  case "voice0":example=index===4?vv(0,2,4,5,7):vv(0,2,4,5,7,5,4,2,0);break;
  case "voice1":
   example=phrase();if(index===2)options=[[0,7],[2,4],[5,7]].map(pair=>pair.map(x=>musical(voice+x,.5)));break;
  case "voice2":
   example=phrase();if(index===3)options=[vv(0),vv(4),vv(7)];break;
 }
 const asPitch=v=>{
   const name=v.replace(" agudo","").replace(/\d$/,"");
   const digit=v.match(/\d$/);
   let d=chrom.indexOf(name);
   if(d<0)d=({C:0,D:2,E:4,F:5,G:7,A:9,B:11,"Mi♭":3})[name];
   if(d==null)return null;
   const center=({notes1:index===1?72:null,instrument0:45,instrument1:[65,57,67,56,52][index],scale1:61,scale2:65,scale3:index?78:67,voice0:voice+7,voice1:voice+4,voice2:voice+4})[k];
   const pitch=digit?12*(1+Number(digit[0]))+d:v==="Do agudo"?72:center!=null?d+12*Math.round((center-d)/12):60+d;
   return line(pitch);
 };
 if(!options)options=q.choices.map(asPitch);
 return {example:q.audio?melody(q.audio):example,options,metronome,required:!!q.audio};
}

// Cada dictado usa alturas reales. Dos Do de octavas distintas tienen teclas distintas.
function dictation(t,j,version,octave){
 const first=12*(octave+1),k=t.id+j,n=version%3;
 if(t.id==="rhythm"){
   const patterns=[
    [[1,1,1,1],[1,1,1],[1,1,1,1,1]],
    [[2,1,1],[1,.5,.5,2],[1,2,1]],
    [[1.5,.5,1],[.5,1.5,1],[1,.5,1.5]],
    [[1,0,1,1],[1,1,0,1],[1,0,0,1]],
    [[2,2],[3,3],[4,4]]
   ];
   const values=patterns[j][n],items=[ [1],[.5,1,2],[.5,1,1.5],[1,0],[2,3,4] ][j];
   const units=v=>j===4?bar(v):v===0?[rest(1)]:j===0?bar(1):[musical(60,v)];
   const label=v=>j===4?v+"/4":j===0?"Pulso":({"0":"Pausa","0.5":"Corchea","1":"Negra","1.5":"Negra con puntillo","2":"Blanca"})[v];
   return {values,items,units,label,rhythm:true,metronome:j===3,count:j===0,
     hint:["Cuenta los clics y añade un pulso por cada uno.","Repite las duraciones en el mismo orden.","Escucha cuánto se sostiene cada nota.","Sigue los clics. Marca nota o pausa en cada pulso.","Cada golpe fuerte inicia un compás. Escoge los dos compases en orden."][j]};
 }
 const models={
  notes0:[[60,67],[67,60],[60,60]],notes1:[[60,62,64],[67,65,64],[64,65,67,69]],
  notes2:[[60,65],[67,64,62],[69,67,60]],notes3:[[64,67],[65,67,71],[60,64,67]],
  tones0:[[60,61,62],[62,61,60],[60,62,64]],tones1:[[60,61,60],[64,63,62],[62,61,62]],
  tones2:[[64,65,66],[67,68,69],[72,71,70]],
  intervals0:[[60,64],[60,61],[60,63]],intervals1:[[60,67],[60,65],[60,66]],
  intervals2:[[60,69],[60,70],[60,72]],intervals3:[[62,66],[65,72],[67,69]],
  scale0:[[60,62,64,65],[67,69,71,72],[67,65,64,62]],
  scale1:[[57,59,60,62],[64,65,67,69],[69,67,65,64]],
  scale2:[[65,68,69],[69,68,65],[64,65,68,69]],
  scale3:[[67,69,71,72],[76,78,79],[79,78,76,74]],
  instrument0:[[55,59,64],[55,62],[40,45,50]],
  instrument1:[[64,65,67],[55,56,57],[64,67,65]],
  instrument2:[[48,60],[60,60],[60,48]],
  chords0:[[60,64,67],[67,64,60],[60,67,64]],chords1:[[60,63,67],[60,64,67],[67,63,60]],
  chords2:[[60,65,67,60],[60,67,60],[60,65,60]],
  voice0:[[0,2,4],[4,5,7],[7,5,4]],voice1:[[0,2,4,7],[5,4,2,0],[0,2,4,7,5,4,2,0]],
  voice2:[[4,7,5],[4,2,0],[4,7,5,4,2,0]]
 };
 const values=models[k][n].map(x=>t.id==="voice"?x+first:x);
 const low=k==="instrument0"&&n===2?40:k==="instrument0"||k==="instrument1"?55:k==="instrument2"?48:
    t.id==="voice"?first:k==="scale1"||k==="scale2"?57:k==="scale3"?67:60;
 const items=Array.from({length:13},(_,i)=>i+low);
 const label=v=>texNote(v,["chords1","intervals2"].includes(k)||k==="intervals0"&&n===2);
 const duration=i=>k==="voice1"&&n!==1?[1,.5,.5,2,1,1,1,2][i]:k==="voice2"&&n===2&&i===5?2:1;
 return {values,items,label,units:(v,i)=>[musical(v,duration(i))],hint:`Empieza en ${label(values[0])}${Math.floor(values[0]/12)-1}. Toca las ${values.length} notas en orden, incluida la primera.`,
   prefix:k==="voice2"?[musical(chordAt(first),1.5),rest(1)]:[]};
}
function lessonPiano(d){
 const whites=d.items.filter(m=>natural.includes(m%12));
 return `<div class="lc-keys" role="group" aria-label="Piano del dictado" style="--count:${whites.length}">${d.items.map(m=>{
  const dark=!whites.includes(m),position=whites.filter(x=>x<m).length,octave=Math.floor(m/12)-1;
  return `<button type="button" class="${dark?"dark":"light"}" data-dict-key="${m}" style="--p:${position}" aria-label="${esc(d.label(m))} ${octave}">${esc(d.label(m))}${!dark&&(m===d.items[0]||m===d.items.at(-1)||m%12===0)?`<small>${octave}</small>`:""}</button>`;
 }).join("")}</div>`;
}
function tileHtml(t,i){const count=t.figureBeats?Math.round((t.figureBeats>=.5?4:1)/t.figureBeats):0;const preview=count?'<span class="ac3962-mini" aria-hidden="true">'+Array.from({length:count},()=>'<i></i>').join('')+'</span>':'';return '<button type="button" class="ac3961-sound-tile" data-x-tile="'+i+'" aria-label="Escuchar '+esc(t.label)+'"><span class="ac3961-tile-main">'+(t.display?'<span class="ac3961-glyph" aria-hidden="true">'+esc(t.display)+'</span>':'')+'<strong>'+esc(t.label)+'</strong></span>'+(t.caption?'<small>'+esc(t.caption)+'</small>':'')+preview+'<span class="ac3961-tile-play" aria-hidden="true">▷</span></button>'}
function staffHtml(m){
 const names=["Do","Re","Mi","Fa","Sol","La","Si"],nat=[0,2,4,5,7,9,11];
 const ix=nat.indexOf(m%12),oct=Math.floor(m/12)-1,step=(oct-4)*7+ix-2,y=85-7*step;
 return '<div class="ac3961-staff" role="img" aria-label="Clave de Sol, '+esc(names[ix]+oct)+'"><div class="ac3961-staff-lines"></div><span class="ac3961-clef" aria-hidden="true">𝄞</span>'+(step<=-2?'<i class="ac3961-ledger" style="--ledger:'+Math.max(0,85+14)+'px"></i>':'')+'<span class="ac3961-notehead" style="--pitch:'+y+'px;--stem:'+((step>=4)?"-1":"1")+'"></span></div><p class="ac3961-staff-name">'+esc(names[ix]+oct)+' · clave de Sol</p>';
}
function mount(host,options={}){
 if(!host)return;
 const A=root.AppCorusAudio3960,G=root.AppCorusGuia;
 const preview=options.preview;
 let slow=false;
 let p=read(),topic=-1,concept=0,qIndex=0,heard=false,answered=false,playing=null,renderToken=0,instrument=options.instrument==="mandolina"?"mandolina":"guitarra",stringIndex=0,tapCount=0,staffMidi=60,voiceOctave=3,quizScore=[],quizFinished=false,rhythmState=null;
 const $=s=>host.querySelector(s);
 const stop=()=>{playing=null;A?.stop?.()};
 function focus(){host.querySelector(".ac3961-heading")?.focus({preventScroll:true});host.scrollIntoView?.({block:"start",behavior:"instant"})}

 const art=root.AppCorusEntrenamiento?.art||{sticker:()=>"♫",buddy:()=>"",meterRing:()=>""};
 const pictures=["read","rhythm","free","ear","build","read","build","voice"];
 const badge=i=>`<span class="lc-icon">${art.sticker(pictures[i])}</span>`;
 const lock=`<svg width="19" height="21" viewBox="0 0 22 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="10" width="16" height="12" rx="3"/><path d="M6 10V7a5 5 0 0 1 10 0v3m-5 4v4"/></svg>`;
 function hub(scroll=true){
  stop();renderToken++;topic=-1;p=read();
  const next=Math.min(p.done.length,TOPICS.length-1),all=p.done.length===TOPICS.length;
  const last=p.last?TOPICS.findIndex(x=>x.id===p.last.id):-1;
  const ri=canOpen(p,last)&&(!p.done.includes(p.last.id)||all)?last:next;
  const cj=p.last?.id===TOPICS[ri].id?p.last.concept:0,t=TOPICS[ri];
  const count=TOPICS.reduce((a,v)=>a+v.concepts.length,0),seen=TOPICS.reduce((a,v)=>a+p.seen[v.id].length,0);
  const cards=TOPICS.map((x,i)=>{
    const done=p.done.includes(x.id),open=canOpen(p,i),v=p.seen[x.id].length;
    return `<button type="button" class="ac3961-topic ${done?"done":open?"available":"later"}" data-x-topic="${i}" ${open?"":'aria-disabled="true"'}>
     ${badge(i)}<span><strong>${esc(x.title)}</strong>
     <small>${done?"Tema completado":open?`${v} de ${x.concepts.length} actividades vistas`:`${x.concepts.length} actividades`}</small>
     <span class="lc-markers" aria-hidden="true">${x.concepts.map((_,n)=>`<i class="${p.seen[x.id].includes(n)?"visited":""}"></i>`).join("")}</span></span>
     <span class="lc-end">${done?"✓":open?"›":lock}</span>
     <small class="lc-blocked" hidden>Primero termina «${esc(TOPICS[i-1]?.title)}».</small></button>`;
  });
  host.innerHTML=`<section class="ac3961 lc73"><h3 class="ac3961-heading" tabindex="-1">Aprende desde cero</h3>
    <div class="et lc-summary"><div class="et-dash">
      <span class="et-dash-top"><b>Mi recorrido</b><span>${p.done.length} de ${TOPICS.length} temas</span></span>
      <span class="et-dash-mid">${art.meterRing(seen,count)}<span><strong>${seen} de ${count}</strong><small>Actividades vistas</small></span></span>
      ${art.buddy()}<span class="et-track"><span style="width:${seen/count*100}%"></span></span>
    </div></div>
    <button class="lc-resume" type="button" data-x-resume>${badge(ri)}<span><small>${all?"Repasar":p.last?"Continuar":"Empezar"} · Tema ${ri+1}</small>
    <strong>${esc(t.concepts[cj].title)}</strong></span><span class="lc-round">▶</span></button>
    <h4>Temas de teoría musical</h4>
    <div class="ac3961-path">${cards.join("")}</div>
    <button type="button" class="ac3961-text-button" data-x-reference>Consultar teoría y todos los audios</button></section>`;
  $("[data-x-resume]").onclick=()=>openTopic(ri,cj);
  host.querySelectorAll("[data-x-topic]").forEach(b=>b.onclick=()=>{
    const i=+b.dataset.xTopic;
    if(canOpen(p,i)){openTopic(i,0);return}
    const msg=b.querySelector(".lc-blocked");msg.hidden=!msg.hidden;
  });
  $("[data-x-reference]").onclick=()=>{stop();options.reference?.(TOPICS[next].ref)};
  if(scroll)focus();
 }
 function showSection(id,scroll=true){
   stop();
   for(const item of ["learn","dict","quiz"]){
     $(`[data-lc-tab="${item}"]`).setAttribute("aria-pressed",String(item===id));
     $(`[data-lc-panel="${item}"]`).hidden=item!==id;
   }
   if(scroll)$(".lc-tabs").scrollIntoView({block:"start",behavior:"instant"});
 }
 function coursePage(t,c,seen,ready,done,lab){
  const g=G?.guide(t.id,concept);
  return `<section class="ac3961 lc73">
    <div class="ac3961-head">${preview?`<div class="lc-top"><button type="button" data-mg-return>‹ ${esc(options.backLabel)}</button><span>Consulta</span></div>`:`<div class="lc-top"><button type="button" data-x-hub>‹ Temas</button><span>Tema ${topic+1} de ${TOPICS.length}</span></div>`}
      <div class="lc-band">${badge(topic)}<div><h3 class="ac3961-heading" tabindex="-1">${esc(t.title)}</h3><small>${esc(t.description)}</small></div></div>
      ${preview?`<h4>${esc(c.title)}</h4>`:`<details class="lc-menu"><summary><span><small>Actividad ${concept+1} de ${t.concepts.length}</small><strong>${esc(c.title)}</strong></span><span>⌄</span></summary>
      <div class="ac3961-concepts">${t.concepts.map((x,i)=>`<button type="button" data-x-concept="${i}" ${concept===i?'aria-current="page"':""}>${i+1}. ${esc(x.title)}${p.seen[t.id].includes(i)?" ✓":""}</button>`).join("")}</div></details>`}
    </div>
    <div class="lc-tabs" role="group" aria-label="Sección de la actividad">
      <button type="button" data-lc-tab="learn">Aprende</button><button type="button" data-lc-tab="dict">Repite</button><button type="button" data-lc-tab="quiz">Preguntas</button>
    </div>
    <article class="ac3961-content" data-lc-panel="learn">
      <div class="mg-idea"><h4>${c.fret?"Elige una cuerda":"Escucha y prueba"}</h4><p>${esc(g?.cue||c.intro)}</p>
      <button type="button" class="mg-speed" data-mg-slow aria-pressed="${slow}">${slow?"✓ Audio lento":"Audio lento"}</button></div>
      ${lab}
      <div class="mg-actions">
        <button type="button" data-lc-try class="ac3961-main-audio">Repetir lo que escuché →</button>
        ${g&&options.tool?`<button type="button" data-mg-tool>${esc(g.tool.label)}</button>`:""}
        ${options.practice?'<button type="button" data-mg-start>Practicar con 3 retos</button>':""}
      </div>
      ${learningHtml(c)}
    </article>
    <section data-lc-panel="dict" hidden><div class="lc-dict" data-lc-dict></div><button type="button" class="ac3961-text-button" data-lc-test>Ir a las preguntas →</button></section>
    <section class="ac3961-question" data-lc-panel="quiz" data-x-quiz hidden></section>
    ${preview?"":`<div class="ac3961-concept-nav"><button type="button" data-x-prev ${!concept?"disabled":""}>‹ Anterior</button>
    <button type="button" data-x-next ${concept===t.concepts.length-1?"disabled":""}>Siguiente actividad ›</button></div>
    <div class="ac3961-bottom"><small>${seen} de ${t.concepts.length} actividades vistas</small>
    ${ready&&!done?`<button type="button" class="ac3961-finish" data-x-finish>${topic===TOPICS.length-1?"Completar el curso":"Completar tema y continuar →"}</button>`:done?`<button type="button" class="ac3961-finish" data-x-done>${topic<TOPICS.length-1?"Ir al siguiente tema →":"Volver a temas"}</button>`:`<p>Visita las demás actividades para abrir el siguiente tema.</p>`}
    <button type="button" class="ac3961-text-button" data-x-reference>Teoría y ejemplos completos</button></div>`}</section>`;
 }
 function openTopic(i,j,scroll=true){
  p=read();if(preview?TOPICS[i]?.id!==preview.topic||j!==preview.index:!canOpen(p,i))return;const t=TOPICS[i];j=Math.max(0,Math.min(j,t.concepts.length-1));stop();renderToken++;
  topic=i;concept=j;qIndex=0;quizScore=[];quizFinished=false;rhythmState=null;heard=false;answered=false;tapCount=0;staffMidi=60;voiceOctave=t.concepts[j].model?.opts?.octave??3;
  if(!preview){
    p=write(visit(p,i,j));
    options.progress?.();
  }
  drawTopic(scroll);
 }
 function learningHtml(c){
  return '<details class="mg-extra" data-x-learn><summary>Explicación paso a paso</summary><section class="ac3962-learn"><h5>Lo que necesitas saber</h5><ul>'+c.learn.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></section><section class="ac3962-how"><h5>Cómo practicar</h5><p>'+esc(c.practice)+'</p></section></details>';
 }
 function rhythmGroup(sound,events,c){
  if(c.title==="Figuras cortas y puntillo")return events.reduce((n,e)=>n+e.beats,0)===2?2:1;
  if(sound?.id==="meter2")return 2;if(sound?.id==="meter3")return 3;if(sound?.id==="rhythm68")return 2;
  return 4;
 }
 function prepareRhythm(sound,events,label){
  if(topic<0||TOPICS[topic].id!=="rhythm"||!$("[data-x-rhythm]"))return;
  const c=TOPICS[topic].concepts[concept],group=rhythmGroup(sound,events,c);
  let position=0;const parts=events.map((e,i)=>{const start=position;position+=e.beats;return {...e,i,start,end:position}});
  rhythmState={label,group,total:position,parts,window:-1,compound:sound?.id==="rhythm68"};
  drawRhythm(0,-1,false);
 }
 function drawRhythm(at,index,active){
  const r=rhythmState,box=$("[data-x-rhythm]");if(!r||!box||!r.total)return;
  const win=Math.max(0,Math.min(Math.ceil((r.total-1e-7)/r.group)-1,Math.floor((at+1e-7)/r.group))),start=win*r.group;
  const width=Math.min(r.group,r.total-start),sub=r.compound?3:1,num=Math.ceil(width*sub),pulse=Math.floor((at-start)*sub+1e-6);
  if(r.window!==win){
   r.window=win;
   const parts=r.parts.filter(e=>e.end>start+1e-7&&e.start<start+width-1e-7);
   box.innerHTML='<div class="ac3962-rhythm-top"><strong>'+esc(r.label)+'</strong><small>'+(Math.ceil(r.total/r.group)>1?'Parte '+(win+1)+' de '+Math.ceil(r.total/r.group):'Sigue el conteo')+'</small><button type="button" class="ac3962-stop" data-x-rhythm-stop hidden>■ Detener</button></div><div class="ac3962-count" style="--pulses:'+num+'">'+Array.from({length:num},(_,i)=>'<span data-x-count="'+i+'">'+(i+1)+'</span>').join("")+'</div><div class="ac3962-track" role="img" aria-label="Duraciones de notas y silencios">'+parts.map(e=>{const w=(Math.min(e.end,start+width)-Math.max(start,e.start))/width*100;const silent=!e.notes.length&&!e.hit;return '<span data-x-segment="'+e.i+'" class="'+(silent?"silent":"sounding")+'" style="flex-basis:'+w+'%" title="'+esc(e.label)+'">'+(w>=12?(silent?"—":e.hit?"●":"♪"):"")+'</span>'}).join("")+'</div><div class="ac3962-key"><span><i></i> Sonido</span><span><i></i> Silencio</span></div><p class="ac3962-rhythm-now" data-x-rhythm-now></p>';
  }
  const halt=box.querySelector("[data-x-rhythm-stop]");if(halt){halt.hidden=!active;halt.onclick=stop}
  box.querySelectorAll("[data-x-count]").forEach(el=>el.classList.toggle("active",active&&+el.dataset.xCount===pulse));
  box.querySelectorAll("[data-x-segment]").forEach(el=>el.classList.toggle("active",active&&+el.dataset.xSegment===index));
  const current=r.parts[index];const now=box.querySelector("[data-x-rhythm-now]");
  const duration=current&&({0.5:"½ pulso",0.25:"¼ pulso",0.125:"⅛ pulso",0.0625:"1/16 de pulso",1.5:"1½ pulsos",1:"1 pulso"}[current.beats]||((r.compound&&Math.abs(current.beats-1/3)<1e-6)?"1 corchea":String(+current.beats.toFixed(3))+" pulsos"));
  now.textContent=active?(current?current.label+" · "+(!current.notes.length&&!current.hit?"sin tocar; sigue contando":duration):"Sigue contando"):"Pulsa un ejemplo para escuchar y ver su duración.";
 }
 function drawTopic(scroll){
  const t=TOPICS[topic],c=t.concepts[concept],seen=p.seen[t.id].length,ready=canFinish(p,topic),done=p.done.includes(t.id);
  const lab=''+(c.formula?'<div class="ac3961-formula"><span>T = tono · S = semitono</span><div>'+c.formula.map(x=>'<b>'+x+'</b>').join("")+'</div></div>':'')+(c.staff?'<div data-x-staff>'+staffHtml(staffMidi)+'</div>':'')+(c.fret?'<div data-x-fret></div>':'')+(c.tiles?.length?'<div class="ac3961-tiles '+(t.id==="rhythm"?"ac3962-rhythm-tiles":c.tiles.length>=7?"compact":"")+'">'+c.tiles.map(tileHtml).join("")+'</div>':'')+(t.id==="rhythm"?'<div class="ac3962-rhythm" data-x-rhythm></div>':'')+(c.voice?'<label class="ac3961-voice">Registro del ejemplo <select data-x-oct><option value="3" '+(voiceOctave===3?"selected":"")+'>Grave · octava 3</option><option value="4" '+(voiceOctave===4?"selected":"")+'>Medio · octava 4</option></select></label>':'')+(c.model?'<button type="button" class="ac3961-main-audio" data-x-model>▶ '+esc(c.modelLabel)+'</button>':'')+(c.pulse?'<div class="ac3961-pulse"><strong data-x-tap-count>0 pulsos marcados</strong><button type="button" data-x-tap>Marcar pulso</button><button type="button" data-x-reset>Reiniciar</button></div>':'')+'<p class="ac3961-sound-status" role="status" aria-live="polite"></p>';
  host.innerHTML=coursePage(t,c,seen,ready,done,lab);
  host.querySelectorAll("[data-lc-tab]").forEach(b=>b.onclick=()=>showSection(b.dataset.lcTab,false));
  $("[data-lc-try]").onclick=()=>showSection("dict");
  $("[data-lc-test]").onclick=()=>showSection("quiz");
  drawDictation();showSection("learn",false);
  const practice=()=>options.practice?.(t.id,concept,instrument);
  const training=$("[data-mg-start]"),tool=$("[data-mg-tool]"),speed=$("[data-mg-slow]");
  if(training)training.onclick=practice;
  if(tool)tool.onclick=()=>options.tool(G.guide(t.id,concept).tool,instrument);
  speed.onclick=()=>{
    stop();slow=!slow;speed.setAttribute("aria-pressed",String(slow));
    speed.textContent=slow?"✓ Audio lento":"Audio lento";
    $(".ac3961-sound-status").textContent=slow?"El ejemplo, el dictado y las preguntas sonarán más despacio.":"Velocidad normal.";
  };
  if(preview)$("[data-mg-return]").onclick=options.back;
  else{
  $("[data-x-hub]").onclick=()=>hub();
  host.querySelectorAll("[data-x-concept]").forEach(b=>b.onclick=()=>openTopic(topic,+b.dataset.xConcept));
  $("[data-x-prev]").onclick=()=>{if(concept>0)openTopic(topic,concept-1)};
  $("[data-x-next]").onclick=()=>{if(concept+1<t.concepts.length)openTopic(topic,concept+1)};
  $("[data-x-reference]").onclick=()=>{stop();options.reference?.(t.ref)};
  const complete=$("[data-x-finish]");if(complete)complete.onclick=()=>{p=write(finish(read(),topic));options.progress?.();if(topic+1<TOPICS.length&&canOpen(p,topic+1))openTopic(topic+1,0);else hub()};
  const nextTopic=$("[data-x-done]");if(nextTopic)nextTopic.onclick=()=>topic+1<TOPICS.length&&canOpen(read(),topic+1)?openTopic(topic+1,0):hub();
  }
  host.querySelectorAll("[data-x-tile]").forEach(b=>b.onclick=()=>{
   const tile=c.tiles[+b.dataset.xTile];
   if(c.staff){staffMidi=tile.events[0].notes[0];$("[data-x-staff]").innerHTML=staffHtml(staffMidi)}
   const shift=c.voice?12*(voiceOctave-(c.model?.opts?.octave??3)):0;
   const events=audioEvents(tile.events,A);
   if(t.id==="rhythm")listen(tile.events,b,false,false,tile.label);else listen(events.map(e=>({...e,notes:e.notes.map(m=>m+shift)})),b,false);
  });
  const model=$("[data-x-model]");if(model)model.onclick=()=>{if(c.pulse){tapCount=0;updateCount()}listen(c.model,model,false,c.voice,c.modelLabel)};
  const oct=$("[data-x-oct]");if(oct)oct.onchange=()=>{stop();voiceOctave=+oct.value;drawDictation();drawQuestion();$(".ac3961-sound-status").textContent="Registro cambiado."};
  if(c.fret)drawFret(c.fret);
  if(c.staff){
   const staff=$("[data-x-staff]");
   staff.setAttribute("role","button");staff.tabIndex=0;
   staff.setAttribute("aria-label","Oír la nota del pentagrama");
   staff.onclick=()=>listen([musical(staffMidi)],staff);
   staff.onkeydown=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();staff.click()}};
  }
  if(c.pulse){$("[data-x-tap]").onclick=()=>{tapCount++;updateCount()};$("[data-x-reset]").onclick=()=>{tapCount=0;updateCount()}}
  if(t.id==="rhythm"){const first=c.tiles[0],sound=first?.events||c.model;prepareRhythm(sound,audioEvents(sound,A),first?.label||c.modelLabel)}
  drawQuestion();if(scroll)focus();
 }
 function updateCount(){const x=$("[data-x-tap-count]");if(x)x.textContent=tapCount+" "+(tapCount===1?"pulso marcado":"pulsos marcados")}
 function drawFret(mode){
  const place=$("[data-x-fret]");if(!place)return;
  const notes=TUNING[instrument];stringIndex=Math.min(stringIndex,notes.length-1);
  place.innerHTML='<div class="ac3961-instruments">'+Object.keys(TUNING).map(id=>'<button type="button" data-x-inst="'+id+'" aria-pressed="'+(instrument===id)+'">'+(id==="guitarra"?"Guitarra":"Mandolina")+'</button>').join("")+'</div><div class="ac3961-strings">'+notes.map((m,i)=>'<button type="button" data-x-string="'+i+'" '+(stringIndex===i?'aria-pressed="true"':'aria-pressed="false"')+'><strong>'+getNote(m)+'</strong><small>'+(instrument==='mandolina'?'Par ':'Cuerda ')+(notes.length-i)+'</small></button>').join("")+'</div>'+(mode==="board"?'<div class="ac3961-frets">'+Array.from({length:13},(_,i)=>'<button type="button" data-x-fret-note="'+(notes[stringIndex]+i)+'"><strong>'+getNote(notes[stringIndex]+i)+'</strong><small>Traste '+i+'</small></button>').join("")+'</div>':'');
  place.querySelectorAll("[data-x-inst]").forEach(b=>b.onclick=()=>{stop();instrument=b.dataset.xInst;stringIndex=0;drawFret(mode)});
  place.querySelectorAll("[data-x-string]").forEach(b=>b.onclick=()=>{stop();stringIndex=+b.dataset.xString;drawFret(mode);const target=place.querySelector('[data-x-string="'+stringIndex+'"]');listen([E(notes[stringIndex],getNote(notes[stringIndex]),1.5)],target,false)});
  place.querySelectorAll("[data-x-fret-note]").forEach(b=>b.onclick=()=>{const m=+b.dataset.xFretNote;listen([E(m,getNote(m),1.5)],b,false)});
 }

 function followTiles(button,events){
  const c=TOPICS[topic].concepts[concept];
  if(!button.matches("[data-x-model]")||!c.tiles?.length||TOPICS[topic].id==="rhythm")return ()=>{};
  const shift=c.voice?12*(voiceOctave-(c.model?.opts?.octave??3)):0;
  const tiles=[...host.querySelectorAll("[data-x-tile]")].map(b=>({
    b,part:audioEvents(c.tiles[+b.dataset.xTile].events,A).map(e=>e.notes.map(m=>m+shift))
  }));
  const match=(pattern,ix)=>pattern.every((chord,j)=>{
    const audible=events[ix+j]?.notes;
    return audible&&chord.length>0&&chord.every(n=>audible.includes(n));
  });
  return ix=>{
    const offset=TOPICS[topic].id==="intervals"?(concept===3?ix%3:ix%2):0;
    for(const {b,part} of tiles){
      const lit=ix>=0&&part.length>0&&(TOPICS[topic].id==="intervals"?offset<part.length&&match(part,ix-offset):
        part.length===1?match(part,ix):part.some((_,i)=>match(part,ix-i)));
      b.classList.toggle("lc-follow",lit);
    }
  };
 }
 function listen(sound,button,quiz=false,voice=false,label=""){
  const status=quiz?$("[data-x-q-status]"):$(".ac3961-sound-status");
  if(!A){status.textContent="Audio no disponible. Consulta la representación visual.";return}
  if(playing===button){stop();return}
  stop();const token=renderToken,events=audioEvents(sound,A,voice?voiceOctave:null);
  if(!events.length){status.textContent="No se encontró este ejemplo.";return}
  const isRhythm=!quiz&&TOPICS[topic].id==="rhythm";if(isRhythm){prepareRhythm(sound,events,label||"Ejemplo");$("[data-x-rhythm]")?.scrollIntoView?.({block:"nearest",behavior:"smooth"})}
  playing=button;button.classList.add("playing");button.setAttribute("aria-busy","true");
  const original=button.textContent;if(button.matches("[data-x-model],[data-x-listen]"))button.textContent="■ Detener";
  status.textContent="Preparando audio…";
  const follow=followTiles(button,events);
  // El motor compartido genera alturas y ritmos exactos; no duplica los audios.
  try{let at=0,current=-1;A.play(events,{bpm:slow?48:68,timbre:voice?"voice":"piano",metronome:isRhythm&&(!events.some(e=>e.hit)||events.some(e=>!e.hit&&!e.notes.length))},{beat:(b)=>{if(token===renderToken&&isRhythm){const hit=rhythmState?.parts.find(x=>b>=x.start-1e-7&&b<x.end-1e-7);drawRhythm(b,hit?.i??current,true)}},step:(e,i)=>{if(token===renderToken){follow(i);status.textContent=quiz?"Escucha el ejemplo…":"Sonando: "+e.label;if(isRhythm){current=i;at=rhythmState?.parts[i]?.start||0;drawRhythm(at,i,true)}if(!quiz&&TOPICS[topic].concepts[concept].staff&&e.notes.length===1){const m=e.notes[0];staffMidi=m;$("[data-x-staff]").innerHTML=staffHtml(m)}}},done:ok=>{
   if(token!==renderToken)return;follow(-1);button.classList.remove("playing");button.removeAttribute("aria-busy");if(button.matches("[data-x-model],[data-x-listen]"))button.textContent=original;
   if(playing===button)playing=null;if(isRhythm&&rhythmState)drawRhythm(0,-1,false);status.textContent=ok?(quiz?"Ahora elige una opción.":"Puedes volver a escucharlo cuando quieras."):"Audio detenido.";
   
  },error:msg=>{if(token!==renderToken)return;follow(-1);button.classList.remove("playing");button.removeAttribute("aria-busy");if(button.matches("[data-x-model],[data-x-listen]"))button.textContent=original;playing=null;status.textContent=msg}})}catch(_){follow(-1);playing=null;button.classList.remove("playing");button.removeAttribute("aria-busy");if(button.matches("[data-x-model],[data-x-listen]"))button.textContent=original;status.textContent="No se pudo reproducir. Intenta de nuevo."}
 }

 // Los controles de escucha, selección y calificación tienen estados independientes.
 function audition(btn,events,status,params={}){
   if(playing===btn&&!params.key){stop();return}
   stop();
   if(!A||!events?.length){status.textContent="Este ejemplo no está disponible.";return}
   const token=renderToken,was=btn.innerHTML;
   playing=btn;btn.classList.add("playing");btn.setAttribute("aria-busy","true");
   if(btn.matches("[data-x-listen],[data-dict-play],[data-dict-replay],[data-dict-solution]"))btn.textContent="■ Detener";
   const restore=()=>{
     if(playing===btn)playing=null;
     btn.classList.remove("playing");btn.removeAttribute("aria-busy");
     if(btn.innerHTML!==was)btn.innerHTML=was;
     params.mark?.(-1);
   };
   if(!params.key)status.textContent="Escuchando…";
   const fail=msg=>{restore();if(renderToken===token)status.textContent=msg};
   try{
    A.play(events,{bpm:params.key&&!params.rhythm?112:slow?52:78,metronome:!!params.metronome},{
      step:(_,i)=>{if(token===renderToken)params.mark?.(i)},
      done:ok=>{
       restore();if(renderToken!==token||!btn.isConnected)return;
       if(!params.key)status.textContent=ok?(params.after||""):"Audio detenido.";
       if(ok)params.done?.();
      },error:fail});
   }catch(_){fail("No se pudo iniciar el audio. Inténtalo de nuevo.")}
 }
 function drawDictation(version=0){
  const box=$("[data-lc-dict]");
  const t=TOPICS[topic],d=dictation(t,concept,version,voiceOctave);
  const at=selector=>box.querySelector(selector);
  const all=selector=>[...box.querySelectorAll(selector)];
  const base=()=>d.values.flatMap(d.units);
  const spelled=v=>d.label(v)+(!d.rhythm&&d.items.some(x=>x!==v&&d.label(x)===d.label(v))?Math.floor(v/12)-1:"");
  const stimulus=[...(d.prefix||[]),...base()];
  const top=d.rhythm?"Repite el ritmo":"Repite las notas";
  const keys=d.rhythm?`<div class="lc-rhythm-input">${d.items.map(v=>`<button type="button" data-dict-key="${v}">${d.count?"+ 1 pulso":esc(d.label(v))}</button>`).join("")}</div>`:lessonPiano(d);
  box.innerHTML=`<div class="lc-band">${art.sticker(d.rhythm?"rhythm":"build")}<div><h4>${top}</h4><small>Práctica sin puntos · ${version%3+1} de 3</small></div></div>
    <p class="mg-hint">En un dictado, escuchas un ejemplo y lo repites aquí. Puedes oírlo las veces que quieras.</p>
    <p>${d.prefix?.length?"Espera el acorde y la pausa. ":""}${esc(d.hint)}</p>
    <button type="button" class="ac3961-main-audio" data-dict-play>▶ Escuchar dictado</button>
    <p class="lc-status" data-dict-status role="status">Escucha el ejemplo completo para empezar.</p>
    <div class="lc-entry" aria-live="polite"></div>
    ${keys}
    <div class="lc-actions"><button type="button" data-dict-undo>↶ Deshacer</button><button type="button" data-dict-replay>▶ Mi respuesta</button></div>
    <button type="button" data-dict-check class="ac3961-main-audio">Comprobar</button>
    <div class="lc-correction" role="status" hidden></div>
    <div class="lc-actions"><button data-dict-reset type="button">Reintentar</button><button data-dict-next type="button">Otro dictado →</button></div>`;
  const status=at("[data-dict-status]"),feedback=at(".lc-correction"),slots=at(".lc-entry");
  const submitted=[];
  let ready=false,checked=false,position=-1;
  const draw=()=>{
    const n=d.count?submitted.length:d.values.length;
    slots.innerHTML=d.count&&!n?'<small>Añade los pulsos que oíste</small>':Array.from({length:n},(_,i)=>{
      const value=submitted[i],active=(position<0?submitted.length:position)===i;
      return `<button type="button" data-index="${i}" ${checked||value==null?"disabled":""} class="${active?"current":""} ${checked?(d.values[i]===value?"ok":"miss"):""}">${d.count?i+1:value!=null?esc(spelled(value)):"?"}</button>`;
    }).join("");
    all("[data-index]").forEach(b=>b.onclick=()=>{
      if(checked)return;
      const i=Number(b.dataset.index);stop();
      if(d.count)submitted.splice(i,1);
      else {position=position===i?-1:i;status.textContent=position<0?"":d.rhythm?"Elige otro valor para esta casilla.":"Toca otra tecla para cambiar la nota."}
      draw();
    });
    const full=d.count?submitted.length>=8:submitted.length===n;
    all("[data-dict-key]").forEach(b=>b.disabled=!ready||checked||(position<0&&full));
    at("[data-dict-undo]").disabled=checked||submitted.length===0;
    at("[data-dict-replay]").disabled=submitted.length===0;
    at("[data-dict-check]").disabled=checked||!ready||position>=0||!(d.count?submitted.length:full);
  };
  const mark=(events,show)=>i=>{
    let elapsed=0,ix=-1;
    if(i>=0)for(let k=0;k<events.length;k++){
      elapsed+=d.units(events[k],k).length;
      if(i<elapsed){ix=k;break}
    }
    all("[data-index]").forEach(b=>b.classList.toggle("lit",+b.dataset.index===ix));
    all("[data-dict-key]").forEach(b=>b.classList.toggle("lit",show&&ix>=0&&+b.dataset.dictKey===events[ix]));
  };
  const preview=(b,values)=>audition(b,values.flatMap(d.units),status,{metronome:d.metronome,mark:mark(values,true)});
  at("[data-dict-play]").onclick=e=>audition(e.currentTarget,stimulus,status,{
    metronome:d.metronome,after:checked?"":"Ahora toca tu respuesta.",
    done:()=>{ready=true;draw();at("[data-dict-play]").textContent="↻ Repetir dictado"}
  });
  all("[data-dict-key]").forEach(b=>b.onclick=()=>{
   if(checked||!ready||b.disabled)return;
   const v=Number(b.dataset.dictKey),i=position<0?submitted.length:position;
   submitted[i]=v;position=-1;
   status.textContent=!d.count&&submitted.length===d.values.length?"Toca una casilla para corregirla o pulsa Comprobar.":"";
   draw();
   audition(b,d.units(v,i),status,{key:true,rhythm:d.rhythm,metronome:d.metronome});
  });
  at("[data-dict-undo]").onclick=()=>{stop();submitted.pop();position=-1;status.textContent="";draw()};
  at("[data-dict-replay]").onclick=e=>preview(e.currentTarget,submitted);
  at("[data-dict-reset]").onclick=()=>{stop();position=-1;checked=false;submitted.length=0;feedback.hidden=true;status.textContent=ready?"Prueba de nuevo.":"Escucha primero el dictado.";draw()};
  at("[data-dict-next]").onclick=()=>{stop();drawDictation(version+1)};
  at("[data-dict-check]").onclick=()=>{
    stop();checked=true;status.textContent="";
    const ok=submitted.length===d.values.length&&submitted.every((v,i)=>v===d.values[i]);
    draw();feedback.hidden=false;feedback.className="lc-correction "+(ok?"good":"");
    const answer=d.count?d.values.length+" pulsos":d.values.map(spelled).join(" · ");
    const hint=!ok&&G?G.firstDifference(d.values,submitted,spelled,d.count):"";
    feedback.innerHTML=`<b>${ok?"¡Lo lograste!":"Compara con el modelo"}</b>${hint?`<span>${esc(hint)}</span>`:""}<span>${esc(answer)}</span><button type="button" data-dict-solution>▶ Ver y oír la solución</button>`;
    at("[data-dict-solution]").onclick=e=>{at("[data-dict-play]").scrollIntoView({block:"start"});preview(e.currentTarget,d.values)};
    feedback.scrollIntoView({block:"nearest"});
  };
  draw();
 }

 function drawQuestion(){
  const t=TOPICS[topic],c=t.concepts[concept],h=$("[data-x-quiz]");if(!h)return;
  const total=c.questions.length,score=quizScore.filter(Boolean).length;
  if(quizFinished){
    h.innerHTML=`<div class="lc-band">${art.sticker("mixed")}<div><h4>Práctica terminada</h4><strong>${score} de ${total} aciertos</strong></div></div>
    <p>${score===total?"¡Excelente! Estás listo para seguir.":"Puedes repasar los ejemplos y volver a intentarlo."}</p>
    ${options.practice?'<button type="button" class="ac3961-main-audio" data-mg-practice>Entrenar con 3 retos de esta actividad →</button>':""}
    <button type="button" data-x-restart>Practicar de nuevo</button>
    <button type="button" data-x-review>Repasar explicación</button>`;
    const run=h.querySelector("[data-mg-practice]");if(run)run.onclick=()=>options.practice(t.id,concept,instrument);
    $("[data-x-restart]").onclick=()=>{stop();quizScore=[];qIndex=0;quizFinished=false;drawQuestion()};
    $("[data-x-review]").onclick=review;return;
  }
  const q=c.questions[qIndex],music=questionMusic(t,concept,qIndex,A,voiceOctave);
  heard=!music.required;answered=false;
  let choice=-1;
  const previews=music.options.some(a=>a?.length);
  const paint=()=>q.choices.map((x,i)=>`<button type="button" data-x-answer="${i}" aria-pressed="false" ${heard?"":"disabled"}>
    <span class="lc-letter">${String.fromCharCode(65+i)}</span><span>${esc(x)}</span>
    ${music.options[i]?.length?'<span class="lc-listen" aria-hidden="true">▶</span>':""}</button>`).join("");
  h.innerHTML=`<div class="ac3962-quiz-head"><h4>Comprueba lo aprendido</h4><span>${qIndex+1} de ${total}</span></div>
    <div class="ac3962-quiz-progress" aria-hidden="true">${c.questions.map((_,i)=>`<i class="${i<qIndex?(quizScore[i]?"correct":"review"):i===qIndex?"current":""}"></i>`).join("")}</div>
    <p class="ac3961-question-text">${esc(q.text)}</p>
    <button type="button" class="ac3961-listen-q" data-x-listen>▶ ${music.required?"Escuchar la pregunta":"Oír el ejemplo"}</button>
    <p class="lc-status" data-x-q-status role="status">${heard?(previews?"Toca una opción para escucharla antes de comprobar.":"Elige una respuesta y pulsa Comprobar."):"Escucha primero el ejemplo completo."}</p>
    <div class="ac3961-answers">${paint()}</div>
    <div class="ac3961-feedback" data-x-feedback role="status" hidden></div>
    <div class="ac3961-question-actions"><button type="button" class="ac3961-text-button" data-x-hint>Ver pista</button><button type="button" class="ac3961-text-button" data-x-review>Repasar explicación</button></div>
    <button type="button" class="ac3961-main-audio" data-x-check disabled>Comprobar</button>
    <button type="button" class="ac3961-main-audio" data-x-another hidden>${qIndex+1===total?"Ver resultado":"Siguiente pregunta →"}</button>
    <button type="button" class="ac3961-text-button" data-x-repeat>Reiniciar práctica</button>`;
  const status=$("[data-x-q-status]"),answers=[...h.querySelectorAll("[data-x-answer]")],check=$("[data-x-check]");
  const listenBtn=$("[data-x-listen]");
  listenBtn.onclick=()=>audition(listenBtn,music.example,status,{
    metronome:music.metronome,after:answered?"":previews?"Compara las opciones con el ejemplo.":"Elige una respuesta.",
    done:()=>{heard=true;answers.forEach((b,i)=>b.disabled=answered&&!music.options[i]);listenBtn.textContent="↻ Repetir ejemplo"}
  });
  function feedback(text,type){const box=$("[data-x-feedback]");box.hidden=false;box.className="ac3961-feedback "+type;box.textContent=text}
  answers.forEach((b,i)=>b.onclick=()=>{
    if(!heard)return;
    if(!answered){
      choice=i;answers.forEach((x,j)=>x.setAttribute("aria-pressed",String(i===j)));
      check.disabled=false;
    }
    if(music.options[i])audition(b,music.options[i],status,{metronome:music.metronome,after:answered?"":"Puedes cambiar de opción antes de comprobar."});
    else {stop();status.textContent=""}
  });
  check.onclick=()=>{
    if(answered||!heard||choice<0)return;
    stop();status.textContent="";
    const right=choice===q.correct;answered=true;quizScore[qIndex]=right;
    answers.forEach((b,i)=>{
      b.disabled=!music.options[i];b.classList.toggle("right",i===q.correct);b.classList.toggle("wrong",i===choice&&!right);
      if(i===q.correct||i===choice)b.firstElementChild.textContent=i===q.correct?"✓":"×";
    });
    h.querySelectorAll(".ac3962-quiz-progress i")[qIndex].className=right?"correct":"review";
    check.hidden=true;$("[data-x-hint]").hidden=true;
    feedback((right?"¡Correcto! ":"La respuesta es "+q.choices[q.correct]+". ")+q.explain,right?"good":"teach");
    $("[data-x-another]").hidden=false;
    $("[data-x-another]").scrollIntoView({block:"nearest"});
  };
  $("[data-x-hint]").onclick=()=>feedback(q.hint,"teach");
  $("[data-x-review]").onclick=review;
  $("[data-x-repeat]").onclick=()=>{stop();quizScore=[];qIndex=0;quizFinished=false;drawQuestion()};
  $("[data-x-another]").onclick=()=>{if(!answered)return;stop();if(qIndex+1===total)quizFinished=true;else qIndex++;drawQuestion();h.scrollIntoView({block:"start"})};
 }
 function review(){showSection("learn");const el=$("[data-x-learn]");el.open=true;el.querySelector("summary")?.focus({preventScroll:true});el?.scrollIntoView({block:"start"})}
 const prev=p.last?TOPICS.findIndex(t=>t.id===p.last.id):-1;
 if(preview)openTopic(TOPICS.findIndex(t=>t.id===preview.topic),preview.index,false);
 else if(options.resume&&canOpen(p,prev))openTopic(prev,p.last.concept,false);else hub(false);
}
root.AppCorusExplora3961={mount,summary,TOPICS,questionMusic,dictation,normalize,canOpen,visit,canFinish,finish,staffHtml,audioEvents};
})(typeof window!=="undefined"?window:globalThis);
