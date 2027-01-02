// AppCorus 3.9.8.0. Calendario pastoral mexicano, sin crear actividades.
// Los cálculos usan días civiles en UTC. No se convierte una medianoche local a ISO.
(function (root) {
  'use strict';
  const DIA = 86400000;
  const fecha = n => new Date(n * DIA).toISOString().slice(0,10);
  const indice = s => Date.parse(s + 'T00:00:00Z') / DIA;
  const semana = n => ((n+4)%7+7)%7;
  const domingo = n => n+(7-semana(n))%7;
  const sumar = (s,n) => fecha(indice(s)+n);
  const valido = s => /^\d{4}-\d\d-\d\d$/.test(s) && Number.isInteger(indice(s)) && fecha(indice(s)) === s;
  const fuentes = {
    reglas: 'https://www.liturgiapapal.org/attachments/article/563/Nuevas%20Normas%20Universales%20Calendario.pdf',
    nacional: 'https://diocesisdeveracruz.org.mx/calendario-liturgico/',
    anual: 'https://desdelafe.mx/noticias/iglesia-en-el-mundo/calendario-de-la-iglesia-catolica-2027-fiestas-viajes-del-papa-y-encuentros-pastorales/',
    enero: 'https://desdelafe.mx/noticias/sabias-que/cuando-quitan-arboles-navidad-nacimiento-y-adornos-navidenos/',
    precedente: 'https://cem.org.mx/wp-content/uploads/2023/12/CEM_X_2028-2021_Web.pdf#page=33'
  };
  // Se contrastaron solo estas fechas. Una coincidencia con un decreto anterior
  // no se registra como una autorización vigente.
  const contrastadas = new Set(['01-01','02-10','03-21','03-25','03-26','03-27','03-28','04-05',
    '05-09','05-16','05-17','05-23','05-27','06-04','08-15','09-08','11-01','11-02','11-21','11-28','12-08','12-25']);
  const existentes = new Map();
  function romano(n) {
    let r='';
    for (const [k,v] of [[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]) while(n>=k){r+=v;n-=k;}
    return r;
  }
  function pascua(y) {
    const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,
      f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,
      i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),
      n=h+l-7*m+114;
    return Date.UTC(y,Math.floor(n/31)-1,n%31+1)/DIA;
  }
  function construir(y) {
    if(!Number.isInteger(y)||y<1900||y>2199) throw Error('Selecciona un año entre 1900 y 2199.');
    const fijo=(m,d)=>Date.UTC(y,m-1,d)/DIA;
    const p=pascua(y),adv=domingo(fijo(11,27)),epi=domingo(fijo(1,2)),
      baut=epi+(epi>=fijo(1,7)?1:7),nav=fijo(12,25),tabla=new Map();
    function anotar(d,nombre,color,nota='',tema='') {
      tabla.set(d,{nombre,color,nota,tema});
    }
    const blanco=(d,n,nota,tema)=>anotar(d,n,'Blanco',nota,tema);
    const rojo=(d,n,nota)=>anotar(d,n,'Rojo',nota);
    const morado=(d,n,nota)=>anotar(d,n,'Morado',nota);
    // Fiestas del Señor, solemnidades y una selección del propio mexicano.
    blanco(fijo(1,1),'Santa María, Madre de Dios');
    blanco(epi,'Epifanía del Señor');
    blanco(baut,'Bautismo del Señor');
    blanco(fijo(2,2),'Presentación del Señor');
    if (semana(fijo(2,5)) && fijo(2,5)<p-46) rojo(fijo(2,5),'San Felipe de Jesús');
    const jose=fijo(3,19),anun=fijo(3,25);
    const trasladar=d=>d>=p-7 && d<=p+7 ? p+8 : semana(d)===0 ? d+1 : d;
    const sanJose=jose>=p-7 && jose<p?p-8:trasladar(jose);
    blanco(sanJose,'San José, esposo de la Virgen María',sanJose!==jose?'Traslado calculado. Consulta la agenda diocesana.':'');
    blanco(trasladar(anun),'Anunciación del Señor',trasladar(anun)!==anun?'Trasladada del 25 de marzo.':'');
    if (fijo(5,21)>p+7 && semana(fijo(5,21))) rojo(fijo(5,21),'Santos Cristóbal Magallanes y compañeros mártires');
    if (semana(fijo(5,31))) blanco(fijo(5,31),'Visitación de la Virgen María');
    blanco(fijo(6,24),'Natividad de san Juan Bautista');
    rojo(fijo(6,29),'San Pedro y san Pablo');
    blanco(fijo(8,6),'Transfiguración del Señor');
    blanco(fijo(8,15),'Asunción de la Virgen María','','Fiestas marianas');
    if(semana(fijo(9,8))) blanco(fijo(9,8),'Natividad de la Virgen María');
    rojo(fijo(9,14),'Exaltación de la Santa Cruz');
    blanco(fijo(11,1),'Todos los Santos');
    morado(fijo(11,2),'Conmemoración de los fieles difuntos');
    blanco(fijo(11,9),'Dedicación de la basílica de Letrán');
    const inmaculada=fijo(12,8);
    blanco(trasladar(inmaculada),'Inmaculada Concepción de la Virgen María',semana(inmaculada)?'':'Traslado calculado. Confirma la disposición mexicana.','Fiestas marianas');
    if (semana(fijo(12,9)) && !tabla.has(fijo(12,9))) blanco(fijo(12,9),'San Juan Diego Cuauhtlatoatzin');
    if (semana(fijo(12,12))) blanco(fijo(12,12),'Santa María de Guadalupe','','Fiestas marianas');
    blanco(nav,'Natividad del Señor');
    rojo(nav+1,'San Esteban');blanco(nav+2,'San Juan, apóstol y evangelista');rojo(nav+3,'Santos Inocentes');
    blanco(semana(nav)===0?nav+5:domingo(nav+1),'Sagrada Familia');
    morado(p-46,'Miércoles de Ceniza');
    rojo(p-7,'Domingo de Ramos de la Pasión del Señor');
    ['Lunes Santo','Martes Santo','Miércoles Santo'].forEach((n,i)=>morado(p-6+i,n));
    blanco(p-3,'Jueves Santo · Cena del Señor','El Triduo comienza con la Misa vespertina.');
    rojo(p-2,'Viernes Santo · Pasión del Señor','Celebración de la Pasión. No se celebra Misa.');
    blanco(p-1,'Sábado Santo · Vigilia Pascual','El blanco corresponde a la Vigilia, después del anochecer. Durante el día no hay Misa.');
    blanco(p,'Domingo de Resurrección');
    blanco(p+7,'II Domingo de Pascua · Divina Misericordia');
    blanco(p+42,'Ascensión del Señor');
    rojo(p+49,'Domingo de Pentecostés');
    blanco(p+50,'María, Madre de la Iglesia');
    blanco(p+53,'Jesucristo, Sumo y Eterno Sacerdote');
    blanco(p+56,'Santísima Trinidad');
    blanco(p+60,'El Cuerpo y la Sangre de Cristo · Corpus Christi');
    if (p+68===fijo(6,24)) blanco(p+67,'Natividad de san Juan Bautista','Confirma la precedencia local con el Sagrado Corazón.');
    blanco(p+68,'Sagrado Corazón de Jesús');
    blanco(adv-7,'Jesucristo, Rey del Universo','','Cristo Rey');
    const dias=new Map();
    for(let i=fijo(1,1);i<fijo(13,1);i++) {
      const iso=fecha(i), dia=iso.slice(5), esDomingo=semana(i)===0;
      const anio=y+Number(i>=adv), ciclo=['C','A','B'][anio%3], ferial=anio%2?'I':'II';
      let tiempo='Tiempo Ordinario', color='Verde', numero, nota='',tema='';
      if(i<=baut||i>=nav){tiempo='Navidad';color='Blanco';}
      else if(i>=adv){tiempo='Adviento';color='Morado';numero=1+Math.floor((i-adv)/7);}
      else if(i>=p && i<=p+49){tiempo='Pascua';color='Blanco';numero=1+Math.floor((i-p)/7);}
      else if(i>=p-3 && i<p){tiempo='Triduo Pascual';tema='Semana Santa / Triduo';}
      else if(i>=p-46 && i<p-3){tiempo='Cuaresma';color='Morado';numero=1+Math.floor((i-p+42)/7);if(i>=p-7)tema='Semana Santa / Triduo';}
      else numero=i<p?2+Math.floor((i-domingo(baut+1))/7):34+Math.floor((i-adv+7)/7);
      let nombre=esDomingo&&numero?romano(numero)+' Domingo '+(tiempo==='Tiempo Ordinario'?'del ':'de ')+tiempo:tiempo;
      if(i===p-21||i===adv+14){nombre+=i===p-21?' · Laetare':' · Gaudete';color='Morado o rosa';}
      if(i===p+49)tema='Pentecostés';
      const especial=tabla.get(i);
      if(especial){nombre=especial.nombre;color=especial.color;nota=especial.nota;tema=especial.tema||tema;}
      let estado='Calculada', fuente=fuentes.reglas;
      if (y===2027 && (contrastadas.has(dia)||i===epi||i===baut)) {
        estado='Contrastada'; fuente=fuentes.anual;
      }
      if(i===nav-1) {
        nota='Durante el día sigue el Adviento. Para la Misa vespertina elige el repertorio de Navidad (blanco).';
        if(!esDomingo)nombre='24 de diciembre · Nochebuena';
      }
      if (i===fijo(12,12)&&esDomingo) {
        estado='Por confirmar';fuente=fuentes.precedente;
        nota='Coincide con Santa María de Guadalupe. Confirma la disposición de la CEM para '+y+'. El decreto de 2021 es solo un antecedente.';
      }
      dias.set(iso,Object.freeze({fecha:iso,nombre,color,tiempo,tema:tema||tiempo,ciclo,ferial,nota,estado,fuente,
        destacada:!!especial||esDomingo||i===nav-1,domingo:esDomingo,anio}));
    }
    return dias;
  }
  function dia(iso,registros=[]) {
    if(!valido(iso)) throw Error('Fecha civil inválida.');
    const y=Number(iso.slice(0,4));
    if(!existentes.has(y)) existentes.set(y,construir(y));
    const base=existentes.get(y).get(iso);
    const ajustes=registros.filter(a=>a.fecha===iso);
    const revision=ajustes.map(a=>a.ambito+'-'+a.version).sort().join('|');
    const aplicado=ajustes.filter(a=>!a.retirada).sort((a,b)=>Number(a.ambito==='MX')-Number(b.ambito==='MX'))[0];
    if(!aplicado) return {...base,revision};
    const {nombre,color,tiempo,nota,fuente,estado,ambito}=aplicado;
    return {...base,nombre,color,tiempo,tema:tiempo,nota,fuente,estado,ambito,revision,destacada:true};
  }
  function agenda(y,registros=[]) {
    const enero=String(y)+'-01-01';
    dia(enero);
    return Array.from(existentes.get(+y).keys(),s=>dia(s,registros)).filter(d=>d.destacada);
  }
  function temaDeColor(c) {
    return ({'Verde':'ordinario','Morado':'morado','Morado o rosa':'rosa','Blanco':'blanco','Rojo':'rojo','Rosa':'rosa'})[c]||'marca';
  }
  const api=Object.freeze({dia,agenda,sumar,valido,temaDeColor,fuentes});
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else root.CalendarioMX=api;
})(globalThis);
