const clave=typeof window!=='undefined'&&location.pathname.endsWith('/pruebas.html')?'lps-round-dados-test':'lps-round-dados-v1'
const respaldo=clave+'-anterior',claveVistas=clave+'-preguntas-5'
const esReemplazo=id=>buscarCarta(id)?.tema===temas[18]
function leerVistas(){
 try{
  const datos=JSON.parse(localStorage.getItem(claveVistas))
  const actual=JSON.parse(localStorage.getItem(claveHistoria))?.brawlhalla
  if(Array.isArray(datos))return [...new Set(datos.filter(id=>buscarCarta(id)&&(actual||!esReemplazo(id))))]
 }catch{}
 return []
}
const claveHistoria=clave+'-historia'
function historiaLocal(vistas,usadas){
 let previa
 try{previa=JSON.parse(localStorage.getItem(claveHistoria))}catch{}
 const unir=(k,ids,valida)=>[...new Set([...(Array.isArray(previa?.[k])?previa[k]:[]),...ids].filter(valida))]
 const historia={preguntas:unir('preguntas',vistas,id=>buscarCarta(id)),
  variantes:unir('variantes',usadas,id=>Number.isInteger(id)&&variantes[id]),
  manual:unir('manual',[],t=>temas.includes(t))}
 if(previa?.brawlhalla)historia.brawlhalla=previa.brawlhalla
 else migrarHistoria(historia,previa?.manual?.includes?.('Amnesia'))
 return historia
}
// Los mismos identificadores ahora apuntan a contenido distinto.
function migrarHistoria(h,manual=false){
 if(h.brawlhalla)return
 const reemplazada=id=>variantes[id]?.tema===temas[18]
 h.brawlhalla={preguntasAnteriores:h.preguntas.filter(esReemplazo),
  variantesAnteriores:h.variantes.filter(reemplazada),manualAnterior:manual||h.manual.includes('Amnesia')}
 h.preguntas=h.preguntas.filter(id=>!esReemplazo(id))
 h.variantes=h.variantes.filter(id=>!reemplazada(id))
 h.manual=h.manual.filter(t=>t!=='Amnesia')
}
function migrarTema(s){
 const cambio=t=>t==='Amnesia'?temas[18]:t
 if(s.oferta)s.oferta=s.oferta.map(cambio)
 if(s.ultimoTema==='Amnesia')delete s.ultimoTema
 if(s.temaDuelo==='Amnesia')s.temaDuelo=temas[18]
 if(s.historia)migrarHistoria(s.historia)
 if(s.vistas)s.vistas=s.vistas.filter(id=>!esReemplazo(id))
 if(esReemplazo(s.id)){
  const c=buscarCarta(s.id)
  s.op=!c.opciones?null:s.ayuda==='mitad'?mezcla([c.opciones[0],mezcla(c.opciones.slice(1))[0]]):mezcla(c.opciones)
  if(s.fase==='pregunta'){
   s.vistas?.push(s.id)
   s.historia?.preguntas.push(s.id)
  }
 }
 const u=s.du
 if(u&&['numero','igual'].includes(s.fase)&&/Amnesia|Machine for Pigs|Brennenburg|The Bunker|Cassandra en Rebirth|Daniel en (The Dark Descent|la bodega)/i.test(u.q)){
  const v=variantes[s.variante]
  const [q,a]=u.q.includes('The Dark Descent para PC')?extras[5]:[v.q,v.datos]
  Object.assign(u,{q,a,k:0,val:[]})
 }
 if(s.temaDuelo===temas[18]&&u&&s.fase!=='resultado'){
  if(s.tipo===quien){u.k=0;s.fase='privado'}
  if(s.tipo===pie){u.usados=[];s.fase='listos'}
  if(s.tipo===mentiroso)u.consigna=''
 }
}
let ultimaLectura, recuperada=false
function aviso(texto){
 if(typeof document!=='undefined')document.querySelector('footer').textContent=texto
}
function validarEstado(s){
 const entero=Number.isSafeInteger
 const persona=i=>entero(i)&&i>=0&&i<s.ps.length
 const lista=(a,n)=>Array.isArray(a)&&a.length===n
 const unicos=a=>Array.isArray(a)&&new Set(a).size===a.length
 const seguro=x=>typeof x==='string'&&!x.replace(/<\/?(?:p|b|h3|h2|br)>|<h2 class="hit">/g,'').includes('<')
 if(!s||s.version!==5||!Array.isArray(s.ps)||s.ps.length<2||s.ps.length>colores.length||!persona(s.t)||!lista(s.mazos,4)||!Array.isArray(s.log)||!s.log.every(seguro))return false
 if(!unicos(s.vistas)||!s.vistas.every(id=>buscarCarta(id)))return false
 const h=s.historia
 if(!h||!unicos(h.preguntas)||!h.preguntas.every(id=>buscarCarta(id))||!unicos(h.variantes)||!h.variantes.every(id=>entero(id)&&variantes[id])||!unicos(h.manual)||!h.manual.every(t=>temas.includes(t)))return false
 if(!entero(s.vence)||s.vence<0)return false
 if(s.vencePregunta!=null&&(s.fase!=='pregunta'||!entero(s.vencePregunta)||s.vencePregunta<0))return false
 if(s.pausaPregunta!=null&&(s.pausaMs==null||s.vencePregunta==null||!entero(s.pausaPregunta)||s.pausaPregunta<0||s.pausaPregunta>duracionPregunta))return false
 if(s.pausaMs!=null&&(!entero(s.pausaMs)||s.pausaMs<0||s.pausaMs>duracionSala(s.ps.length)))return false
 if(s.agotado!==undefined&&(s.agotado!==true||s.fase!=='fin'&&!s.finalistas))return false
 if(![null,1,2].includes(s.mod)||!entero(s.aux)||s.aux<0)return false
 if(![null,'mitad','pista'].includes(s.ayuda))return false
 for(const [i,p] of s.ps.entries()){
  if(p?.descansaAyuda!==undefined&&typeof p.descansaAyuda!=='boolean')return false
  if(p?.perfil!==undefined&&!perfilValido(p.perfil))return false
  if(!p||p.i!==i||typeof p.nombre!=='string'||!norm(p.nombre)||!lista(p.stock,stockInicial.length)||!lista(p.por,4))return false
  if(!p.stock.every((n,j)=>entero(n)&&n>=0&&n<=stockInicial[j])||!p.por.every(n=>entero(n)&&n>=0))return false
  for(const [k,v] of Object.entries(jugador('',i)))if(typeof v==='number'&&!entero(p[k]))return false
  if(p.cedido<0)return false
  if(!entero(p.todos??0)||p.score!==p.por.reduce((a,b)=>a+b,0)-p.cedido+(p.todos??0))return false
 }
 if(!unicos(s.ps.map(p=>norm(p.nombre))))return false
 if(!unicos(s.ps.map((p,i)=>p.perfil?.paleta??i)))return false
 const cartas=s.mazos.flat(),c=cartaElegida(s),u=s.du
 if(!unicos(cartas)||cartas.includes(s.id)||!s.mazos.every((a,d)=>Array.isArray(a)&&a.every(id=>buscarCarta(id)?.d===d)))return false
 const f=s.fase,fin=f==='fin'||(['igual','numero'].includes(f)&&u?.final)
 if(!entero(s.ciclos)||s.ciclos<0||!unicos(s.usadas)||!s.usadas.every(i=>entero(i)&&variantes[i]))return false
 const desempate=!!s.finalistas
 if(desempate){
  const ids=s.finalistas
  if(!unicos(ids)||ids.length<2||!ids.every(i=>persona(i)&&s.ps[i].score===Math.max(...s.ps.map(p=>p.score))))return false
  if(!fin&&(s.t!==ids[0]||s.obj!==ids[1]||!['modalidad','temas','numero','igual','privado','listos','serie','mentiroso'].includes(f)))return false
 }
 if(!lista(s.desafios,extras.length)||!unicos(s.desafios)||!s.desafios.every(i=>entero(i)&&extras[i]))return false
 const ataques=s.ps.reduce((n,p)=>n+p.ataques,0)
 if(!entero(s.completadas)||s.completadas<360*s.ciclos||s.completadas>banco.length*s.ciclos)return false
 const jugadas=s.completadas+banco.length-cartas.length+ataques-s.log.length
 if(s.auto!=null&&(!entero(s.auto)||f!=='resultado'||s.ataque!=null))return false
 if((f==='todos')!==!!s.evento)return false
 if(s.evento&&!Todos.valida(s))return false
 const previo=['todos','mesa','rival','modalidad','dadoAtaque'].includes(f)
 if(fin||desempate){
  if(s.id!=null||fin&&s.ataque!=null||![0,1].includes(jugadas))return false
 }else if(jugadas!==(previo||f==='resultado'?0:1)||s.t!==(s.log.length-Number(f==='resultado'))%s.ps.length)return false
 const rival=persona(s.obj)&&s.obj!==s.t
 if(!s.id&&(s.mod!==null||s.ayuda))return false
 if(previo)return !s.id&&s.ataque==null&&!s.du&&
  (['todos','mesa','rival'].includes(f)||rival&&(f==='modalidad'||modos.includes(s.tipo)))
 if(f==='fin')return persona(s.rey)&&s.ps.every(p=>p.score<=s.ps[s.rey].score)&&(!s.desempate||seguro(s.desempate))
 if(!fin){
  if(s.ataque!=null){
   if(![2,3].includes(s.ataque)||!modos.includes(s.tipo)||!rival||s.id||!desempate&&!s.ps[s.t].ataques)return false
   if(f==='temas')return !s.temaDuelo&&lista(s.oferta,Math.min(juegosPorDuelo,juegosDe(s.tipo,s).length))&&s.oferta.length>0&&unicos(s.oferta)&&s.oferta.every(t=>juegosDe(s.tipo,s).includes(t))
   if(s.tipo===mentiroso){
    if(!temas.includes(s.temaDuelo)||s.variante!=null||!['mentiroso','resultado'].includes(f))return false
   }else if(!c.datos||c.tema!==s.temaDuelo||c.tipo!==s.tipo||!s.usadas.includes(s.variante))return false
  }else{
   if(!c||!['pregunta','resultado'].includes(f)||s.du)return false
   if(c.opciones?!(lista(s.op,s.ayuda==='mitad'?2:4)&&unicos(s.op)&&s.op.includes(c.respuestas[0])&&s.op.every(x=>c.opciones.includes(x))):s.op!==null||s.ayuda==='mitad')return false
   if(f==='pregunta')return true
  }
  if(f==='resultado')return seguro(s.titulo)&&seguro(s.detalle)
 }
 if(!u||!unicos(u.ids)||!u.ids.every(persona)||u.ids.length<2||!entero(u.k)||u.k<0||u.k>=u.ids.length)return false
 if(!fin&&(u.ids.length!==2||u.ids[0]!==s.t||u.ids[1]!==s.obj))return false
 if(f==='numero'||f==='igual')return !!(fin||c.tipo===num)&&seguro(u.q)&&((!fin&&c.q===u.q&&c.datos===u.a)||extras.some(([q,a])=>q===u.q&&a===u.a))&&seguro(u.prev)&&entero(u.a)&&lista(u.val,u.k)&&u.val.every(entero)
 if(f==='mentiroso')return !fin&&c.tipo===mentiroso&&u.k===0&&(u.consigna===undefined||typeof u.consigna==='string')
 if(f==='listos'||f==='serie')return c.tipo===pie&&unicos(u.usados)&&(f==='listos'||(entero(s.ms)&&s.ms>=0&&s.ms<=15000))
 if(!['privado','tablero'].includes(f)||c.tipo!==quien)return false
 const valido=i=>entero(i)&&!!c.datos.lista[i]
 return lista(u.secretos,2)&&unicos(u.secretos)&&u.secretos.every(valido)
}
function leerEstado(texto){
 try{
  const s=JSON.parse(texto)
  if(s&&!s.historia?.brawlhalla&&(s.porNivel??90)<=265)migrarTema(s)
  if(s?.version===undefined&&s?.jugados){
   // Conservar los resultados ya cerrados y devolver el anticipo de un duelo pendiente.
   for(const p of s.ps)p.cedido=(p.cedido??0)+costoAtaque*(p.ataques+p.recibe)
   if(s.ataque!=null&&s.fase!=='resultado'){
    s.ps[s.t].score+=costoAtaque
    s.ps[s.t].cedido-=costoAtaque

   }
   delete s.jugados
   s.version=2
  }
  if(s?.version===2){
   s.vence=Date.now()+duracionSala(s.ps.length)
   s.version=3
  }
  if(s?.version===3){
   s.usadas=[]
   s.ciclos=0
   if(s.total!==banco.length){
    for(const c of banco)if(Number(c.id.split('-')[1])>=60)s.mazos[c.d].push(c.id)
    s.porNivel=banco.length/4
    s.mazos=s.mazos.map(mezcla)
   }
   if(s.fase==='temas')ofrecerTemas(s)
   else if(s.temaDuelo){
    s.variante=variantes.find(v=>v.tema===s.temaDuelo&&v.tipo===s.tipo).id
    s.usadas.push(s.variante)
   }
   delete s.total
   s.version=4
  }
  if(s?.version===4){
   s.version=5
   s.vistas=leerVistas()
   if(s.id){
    const c=buscarCarta(s.id)
    if(!c)return null
    // Las opciones del banco anterior no corresponden a las preguntas nuevas.
    if(s.ayuda==='mitad'&&!c.opciones)s.ayuda='pista'
    s.op=!c.opciones?null:s.ayuda==='mitad'?mezcla([c.opciones[0],mezcla(c.opciones.slice(1))[0]]):mezcla(c.opciones)
    if(s.fase==='pregunta'&&!s.vistas.includes(c.id))s.vistas.push(c.id)
   }
  }
  if(s?.version===5){
   if(s.fase==='temas'&&s.oferta?.length===10&&modos.includes(s.tipo)){
    const anteriores=s.oferta
    ofrecerTemas(s)
    s.oferta=anteriores.concat(s.oferta.filter(t=>!anteriores.includes(t))).slice(0,juegosPorDuelo)
   }
   if(!Array.isArray(s.ps)||s.ps.length>colores.length)return null
   const estilos=s.ps.map((p,i)=>p.perfil===undefined?perfilBase(i):p.perfil)
   if(!estilos.every(perfilValido))return null
   separarPaletas(estilos).forEach((p,i)=>{if(p.paleta!==i)s.ps[i].perfil=p})
   if(s.fase==='resultado'&&s.ayuda&&s.ps[s.t])s.ps[s.t].descansaAyuda=true
   const antes=s.porNivel??90
   s.completadas??=s.ciclos*antes*4
   if(!Number.isInteger(antes)||antes<90||antes>banco.length/4)return null
   if(antes<banco.length/4){
    for(const c of banco)if(Number(c.id.split('-')[1])>=antes)s.mazos[c.d].push(c.id)
    s.mazos=s.mazos.map(mezcla)
   }
   s.porNivel=banco.length/4
   if(Array.isArray(s.historia?.preguntas)&&typeof window!=='undefined'){
    s.historia.preguntas=[...new Set([...s.historia.preguntas,...historiaLocal([],[]).preguntas])]
   }
   if(!s.historia){
    const quedan=new Set(s.mazos.flat())
    const jugadas=banco.filter(c=>!quedan.has(c.id)||s.ciclos>0&&Number(c.id.split('-')[1])<antes).map(c=>c.id)
    s.historia=historiaLocal([...s.vistas,...jugadas],s.usadas)
    if(s.tipo===mentiroso&&s.temaDuelo&&!s.historia.manual.includes(s.temaDuelo))s.historia.manual.push(s.temaDuelo)
   }
  }
  return validarEstado(s)?s:null
 }catch{return null}
}
function recuperar(){
 try{
  ultimaLectura=localStorage.getItem(clave)
  recuperada=false
  const s=leerEstado(ultimaLectura)
  if(s){
   if(!JSON.parse(ultimaLectura).historia){
    try{localStorage.setItem(claveHistoria,JSON.stringify(s.historia))}catch{aviso('No se pudo guardar el historial.')}
   }
   return s
  }
  const anterior=localStorage.getItem(respaldo)
  const copia=leerEstado(anterior)
  recuperada=!!copia
  if(copia)aviso('El último guardado estaba dañado. Podés continuar desde la copia anterior.')
  else if(ultimaLectura||anterior)aviso('No se encontró una copia válida. Podés iniciar otra partida.')
  return copia
 }catch{aviso('El navegador bloqueó el guardado local.');return null}
}
function guardar(){
 try{
  const previo=localStorage.getItem(clave)
  if(ultimaLectura!==undefined&&previo!==ultimaLectura){
   aviso('Otra pestaña cambió la partida. Esta pestaña dejó de guardar. Recargá para recuperar el último estado.')
   return false
  }
  if(!g){
   localStorage.removeItem(respaldo);localStorage.removeItem(clave)
   ultimaLectura=null;recuperada=false;aviso('');return true
  }
  const texto=JSON.stringify(g)
  if(texto===previo)return true
  const anterior=previo&&!recuperada&&leerEstado(previo)
  // La tirada y la primera aparición de la pregunta forman un solo paso.
  const iniciaReloj=anterior?.fase==='pregunta'&&anterior.id===g.id&&anterior.vencePregunta==null&&g.vencePregunta!=null
  if(anterior&&!iniciaReloj){
   try{localStorage.setItem(respaldo,previo)}catch{localStorage.removeItem(respaldo)}
  }
  localStorage.setItem(clave,texto)
  ultimaLectura=texto;recuperada=false;aviso('')
  if(g.fase==='pregunta')localStorage.setItem(claveVistas,JSON.stringify(g.vistas))
  if(!anterior||g.fase==='pregunta'||g.temaDuelo)localStorage.setItem(claveHistoria,JSON.stringify(g.historia))
  return true
 }catch{aviso('No se pudo guardar. Mantené esta pestaña abierta y revisá el almacenamiento local.');return false}
}
