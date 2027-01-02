// Servicios de prueba en memoria. No se carga en la aplicación.
function entorno(){
  const rows=[],events=[],links=[],schemes=[];
  const nombres={COR000001:'Coro A',COR000002:'Coro B'};
  const funciones={
    Utilities:{getUuid:()=>('plan-'+String(100000+rows.length))},
    LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
    SpreadsheetApp:{flush(){}},
    APPCORUS_CONFIG:{HOJAS:{EVENTOS:'eventos',RELACIONES:'relaciones'}},
    obtenerBaseDatos:()=>({getSheetByName:()=>rows.length?sheet:null,insertSheet:()=>sheet}),
    apiV38ValidarToken_:t=>{
      const [perfil,numero]=t.split('-');
      return {ok:t!=='caducada',usuario:{perfil,idCoro:'COR00000'+numero,idUsuario:'usuario'+numero}};
    },
    apiV38NombreCoro_:id=>nombres[id],
    apiV38EsSuper_:u=>u.perfil==='SUPERADMIN',
    apiV38EsAdmin_:u=>['COORDINADOR','SUPERADMIN','COORDINADOR_GENERAL'].includes(u.perfil),
    apiV38EsGeneral_:u=>['SUPERADMIN','COORDINADOR_GENERAL'].includes(u.perfil),
    apiV2FechaISO:v=>v,apiV2HoraVisible:v=>v,apiV2EsActivo:Boolean,apiV2NormalizarEstadoEvento:s=>s,apiV2Normalizar:s=>String(s).toLowerCase(),
    valorExisteEnCatalogo:()=>true,
    apiV2LeerTabla:(db,n)=>n==='eventos'?events:links,
    apiV2CrearActividadAdmin:(p,u)=>{
      if(u.perfil!=='COORDINADOR'||u.idCoro!==p.coroAsignado)throw Error('Alcance incorrecto');
      const add=(ev,rol)=>{
        const id='E'+(events.length+1);
        events.push({...ev,id_evento:id,activo:true,estado:'Programado',id_coro:u.idCoro,alcance:'CORO',rol_evento:rol,id_actividad:idAct});
        return id;
      };
      const idAct='A'+(events.length+1);
      return {ok:true,idEventoCelebracion:add(p.celebracion,'CELEBRACION'),idCoro:u.idCoro,alcance:'CORO',idsEnsayos:p.ensayos.map(v=>add(v,'ENSAYO'))};
    },
    apiV2CrearEsquemaAdminConAlcance:(p,u)=>{
      const idEsquema='ESQ'+(schemes.length+1);
      links.push({id_evento:p.idEventoCelebracion,activo:true,uso:'celebracion'});
      schemes.push({...p,idEsquema,idCoro:u.idCoro});return {ok:true,idEsquema};
    }
  };
  const sheet={getLastRow:()=>rows.length,getMaxRows:()=>2000,setFrozenRows(){},
    getRange:(fila,col,n)=>({setNumberFormat(){},getValues:()=>rows.slice(fila-1,fila-1+n),setValues:vals=>{vals.forEach((r,i)=>rows[fila-1+i]=r);}})};
  function appData(idCoro){
    const eventos=events.filter(v=>v.id_coro===idCoro).map(v=>({...v,idCoro,idEvento:v.id_evento,fechaISO:v.fecha,
      titulo:v.descripcion||'Ensayo',tipo:v.tipo||'Ensayo',rolEvento:v.rol_evento,idActividad:v.id_actividad}));
    const esquemas=schemes.filter(v=>v.idCoro===idCoro).flatMap(v=>{
      const ev=eventos.find(x=>x.idEvento===v.idEventoCelebracion);
      return v.detalles.map(d=>({...d,idCoro,idEsquema:v.idEsquema,idEvento:ev.idEvento,fecha:ev.fecha,fechaISO:ev.fecha,hora:ev.hora,descripcion:v.descripcion}));
    });
    return {meta:{ok:true,planificacion:3980,idCoro,nombreCoro:nombres[idCoro]},eventos,esquemas,ensayos:[],cantoral:[],cantos:[],
      catalogos:{tiposEvento:['Misa dominical','Misa','Ensayo'],lugares:['Parroquia','Salón'],tiposEsquema:['Misa'],
        momentosMisa:['Entrada','Señor ten piedad','Gloria','Salmo responsorial','Aleluya / Aclamación','Ofertorio','Santo','Cordero de Dios','Comunión','Salida','Canto adicional']}};
  }
  return {funciones,rows,events,links,schemes,appData};
}
if(typeof module!=='undefined')module.exports=entorno;
