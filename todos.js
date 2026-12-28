// Motor síncrono compartido. Solo vista() cruza la conexión.
const Todos=(()=>{
 const modos=['Impostor','Bomb Party','10 Pistas','Buscaminas Gamer']
 const cuota=n=>[0,0,20,24,32,30,30][n]
 const sortear=a=>a[Math.floor(Math.random()*a.length)]
 const exigir=(ok,msg='Ya cambió el turno')=>{if(!ok)throw Error(msg)}
 const canon=s=>s.normalize('NFKC').toLowerCase().replace(/[áéíóúü]/g,c=>'aeiouu'['áéíóúü'.indexOf(c)])
 const clave=s=>canon(s).replace(/\s+/g,'')
 const bancos=Object.values(bancoTodos)
 const juegos=bancos.map(b=>b.juego)
 const ficha=e=>bancos[e.juego].fichas[e.indice]
 function aciertaFicha(e,valor){
  const f=ficha(e),nombres=x=>[x.nombre,...x.alias,...equivalentesLPS(juegos[e.juego],x.nombre)]
  const aceptadas=nombres(f)
  if(aceptadas.some(x=>clave(x)===clave(valor)))return true
  const otras=bancos[e.juego].fichas.filter(x=>x.nombre!==f.nombre).flatMap(nombres)
  if(otras.some(x=>clave(x)===clave(valor)))return false
  return coincideEscrita(valor,aceptadas,otras)
 }
 const activos=e=>e.orden.filter(i=>e.vidas[i]>0)
 const disponibles=n=>n>=4?[0,1,2,3]:[1,2,3]
 const partidas=modo=>[3,1,3,2][modo]
 const elegirModo=n=>Math.random()<.1?1:sortear(disponibles(n).filter(x=>x!==1))
 let palabras,grupos
 function preparar(){
  if(palabras)return
  palabras=new Set(lexicoTodos.split(' '))
  grupos='ca co cu ce ci ma me mi mo mu pa pe pi po pu la le li lo lu ta te ti to tu sa se si so su ra re ri ro ru na ne ni no nu ba be bi bo bu da de di do du fa fe fi fo fu ga ge gi go gu va ve vi vo al an ar as en er es el in ir is on or os un ad ac am at ol om op'.split(' ')
 }
 function fase(e,p,ahora,duracion=0){
  e.rev++;e.paso=p;e.inicio=ahora;e.fin=duracion?ahora+duracion:null
 }
 function iniciar(s,ahora){
  const modo=elegirModo(s.ps.length)
  s.vence+=Math.max(0,s.vence-ahora)
  const e=s.evento={modo,rev:0,ronda:1,juego:modo===1?null:Math.floor(Math.random()*bancos.length),serie:[]}
  s.fase='todos'
  fase(e,'portada',ahora,1800)
 }
 function siguiente(s,ahora=Date.now(),contar=true){
  if(s.fase!=='resultado')return
  pasar()
  delete s.auto
  if(contar&&(s.turnosTodos=(s.turnosTodos||0)+1)>=cuota(s.ps.length))iniciar(s,ahora)
 }
 function variar(s,e){
  const b=bancos[e.juego],hist=s.histTodos??={}
  let usadas=hist[e.juego]??=[]
  let opciones=b.fichas.map((f,i)=>i).filter(i=>!e.serie.includes(b.fichas[i].nombre))
  let nuevas=opciones.filter(i=>!usadas.includes(b.fichas[i].nombre))
  if(!nuevas.length){
   hist[e.juego]=usadas=e.serie.slice()
   nuevas=opciones
  }
  const vistas=s.configTodos??=[]
  const libres=nuevas.filter(i=>!vistas.includes(b.fichas[i].id))
  e.indice=sortear(libres.length?libres:nuevas)
  const f=ficha(e)
  if(!libres.length)s.configTodos=vistas.filter(id=>!b.fichas.some(o=>o.nombre===f.nombre&&o.id===id))
  s.configTodos.push(f.id)
  usadas.push(f.nombre);e.serie.push(f.nombre)
 }
 function ronda(s,t){
  const e=s.evento,ids=s.ps.map((_,i)=>i)
  Object.assign(e,{orden:mezcla(ids),vidas:ids.map(()=>e.modo===1?3:1),saldo:ids.map(()=>0),listos:[],texto:[],votos:{},pasan:[],aviso:null,ganan:[],candidatos:[],usadas:[],letras:[],uso:0,n:1})
  e.turno=e.orden[0]
  if(e.modo===1){preparar();fase(e,'cuenta',t,10000);return}
  if(e.modo===3){prepararMinas(s,e,t);return}
  variar(s,e)
  if(e.modo===0){e.infiltrado=sortear(ids);fase(e,'roles',t)}
  else fase(e,'pistas',t)
 }
 // El tablero conserva sólo índices estables y el estado de cada casilla.
 function prepararMinas(s,e,t){
  if(!s.categoriasMinas){s.histMinas={};s.categoriasMinas=true}
  e.categorias=true
  if(!s.histMinas||typeof s.histMinas!=='object'||Array.isArray(s.histMinas))s.histMinas={}
  const historial=s.histMinas
  if(!Array.isArray(historial[e.juego]))historial[e.juego]=[]
  const banco=consignasMinas[e.juego]
  let usadas=historial[e.juego]??=[]
  let opciones=banco.map((_,i)=>i).filter(i=>!usadas.includes(i)&&!e.serie.includes(i))
  if(!opciones.length){
   historial[e.juego]=usadas=e.serie.slice()
   opciones=banco.map((_,i)=>i).filter(i=>!usadas.includes(i))
  }
  // Agotar primero las categorías individuales y luego las uniones más breves.
  const cantidad=i=>banco[i].texto.split(" · ").length
  const minimo=Math.min(...opciones.map(cantidad))
  e.reto=sortear(opciones.filter(i=>cantidad(i)===minimo))
  usadas.push(e.reto);e.serie.push(e.reto)
  const n=s.ps.length,total=tamano(n)
  const {bien,mal}=banco[e.reto]
  const elegir=(ids,k)=>mezcla(ids).slice(0,k)
  e.tablero=mezcla([...elegir(bien,total-n),...elegir(mal,n)])
  e.abiertas=Array(total).fill(0)
  e.faltan=total-n
  fase(e,'minas',t,20000)
 }
 function resolverMina(s,pos,t){
  const e=s.evento,i=e.turno
  const expira=pos===null
  if(!expira){
   exigir(Number.isInteger(pos)&&e.abiertas[pos]===0,'Elegí una casilla sin descubrir')
   e.abiertas[pos]=retoMinas(e).mal.includes(e.tablero[pos])?-1:1
  }
  if(expira||e.abiertas[pos]===-1){
   e.vidas[i]=0;puntos(s,i,-3)
   e.aviso={i,m:(expira?'Se acabó el tiempo':'¡Mina!')+' · −3 puntos',boom:true,pos}
  }else{
   e.faltan--;e.aviso={i,m:'Acierto · '+fichaMina(e,pos).nombre,pos}
  }
  const vivos=activos(e)
  if(!e.faltan||!vivos.length){
   for(const j of vivos)puntos(s,j,5)
   cerrar(e,t,vivos)
  }else{
   mover(e);fase(e,'minas',t,20000)
  }
 }
 const tamano=n=>n<4?16:n<6?20:25
 const fichaMina=(e,pos)=>fichasMinas(e.juego)[e.tablero[pos]]
 function retoMinas(e){
  if(e.categorias)return consignasMinas[e.juego]?.[e.reto]
  const anterior=tablerosAnteriores[e.juego]?.[e.reto]
  if(!anterior)return
  const [texto,mal]=anterior
  const bien=bancos[e.juego].fichas.map((_,i)=>i).filter(i=>i<(e.juego===1?30:51)&&!mal.includes(i))
  return {texto,bien,mal}
 }
 function validaMinas(e,n){
  const reto=retoMinas(e)
  if(!reto||!Number.isInteger(e.reto)||e.ronda>2||e.serie.length!==e.ronda||e.serie.at(-1)!==e.reto||new Set(e.serie).size!==e.ronda)return false
  if(!Array.isArray(e.tablero)||e.tablero.length!==tamano(n)||new Set(e.tablero).size!==tamano(n)||!Array.isArray(e.abiertas)||e.abiertas.length!==tamano(n))return false
  let minas=0,faltan=0
  for(const [pos,id] of e.tablero.entries()){
   const mina=reto.mal.includes(id),estado=e.abiertas[pos]
   if(!mina&&!reto.bien.includes(id)||estado!==0&&estado!==(mina?-1:1))return false
   if(mina)minas++
   else if(!estado)faltan++
  }
  if(minas!==n||faltan!==e.faltan||e.vidas.some(x=>x>1))return false
  const fin=!faltan||!activos(e).length
  return fin===(e.paso==='balance')&&(fin||e.vidas[e.turno]===1)&&e.saldo.every((v,i)=>v===(!e.vidas[i]?-3:fin?5:0))
 }

 function bomba(e,t,nueva){
  preparar()
  // Un turno empieza tanto al pasar la bomba como después de una explosión.
  if(!e.uso||e.uso===3){
   if(!e.uso&&e.bolsa?.some(x=>!grupos.includes(x)))e.bolsa=[]
   do{
    if(!e.bolsa?.length)e.bolsa=mezcla(grupos)
    e.letras=e.bolsa.pop()
   }while(e.letras===e.anterior)
   e.anterior=e.letras
   e.uso=1
  }else e.uso++
  fase(e,'bomba',t,nueva?10000+1000*Math.floor(Math.random()*11):Math.max(7000,e.fin-t))
 }
 function puntos(s,i,d){
  const p=s.ps[i];p.score+=d;p.todos=(p.todos||0)+d;s.evento.saldo[i]+=d
 }
 function cerrar(e,t,ganan=[]){
  e.ganan=ganan;e.listos=[];e.votos={}
  fase(e,'balance',t)
 }
 function mover(e){
  const k=e.orden.indexOf(e.turno)
  e.turno=e.orden.slice(k+1).concat(e.orden).find(i=>e.vidas[i])
 }
 function reloj(s,t=Date.now()){
  if(s.fase==='resultado'&&s.auto&&s.auto<=t){siguiente(s,t);return true}
  const e=s.evento
  if(!e||!e.fin||t<e.fin)return false
  const a=e.fin
  switch(e.paso){
   case 'portada':fase(e,'modos',a,3900);break
   case 'modos':if(e.modo===1)ronda(s,a);else fase(e,'juegos',a,3900);break
   case 'juegos':ronda(s,a);break
   case 'cuenta':bomba(e,a,true);break
   case 'minas':resolverMina(s,null,t);break
   case 'bomba':{
    const i=e.turno
    e.vidas[i]--;puntos(s,i,-1);e.aviso={i,m:'¡Explosión! −1 punto',boom:true}
    const quedan=activos(e)
    if(quedan.length===1){puntos(s,quedan[0],5);cerrar(e,a,quedan)}
    else{mover(e);bomba(e,a,true)}
    break
   }
   default:return false
  }
  return true
 }
 function votar(s,e,i,v,t){
  const vivos=activos(e)
  exigir(!Object.hasOwn(e.votos,i)&&v!==i&&e.candidatos.includes(v))
  e.votos[i]=v
  if(Object.keys(e.votos).length!==vivos.length)return
  const totales=e.candidatos.map(j=>Object.values(e.votos).filter(k=>j===k).length)
  const arriba=e.candidatos.filter((_,k)=>totales[k]===Math.max(...totales))
  e.votos={}
  if(arriba.length>1&&!e.segunda){
   e.segunda=true;e.candidatos=arriba;e.aviso={m:'Empate · voten entre los candidatos empatados'}
   fase(e,'votar',t);return
  }
  if(arriba.length===1){
   const j=arriba[0],malo=j===e.infiltrado
   e.vidas[j]=0;e.aviso={i:j,m:'Eliminado · '+(malo?'IMPOSTOR':'INOCENTE'),fuera:true}
   if(malo||activos(e).length===2){
    const ganan=malo?activos(e):[e.infiltrado]
    e.orden.forEach(k=>puntos(s,k,malo?(k===j?-5:e.vidas[k]*5):(k===e.infiltrado?15:-5)))
    cerrar(e,t,ganan);return
   }
  }else e.aviso={m:'Nuevo empate · nadie queda eliminado'}
  e.turno=activos(e)[0];fase(e,'palabra',t)
 }
 function avanzarBalance(s,t=Date.now()){
  const e=s.evento
  exigir(s.fase==='todos'&&e?.paso==='balance'&&t<s.vence)
  if(e.ronda<partidas(e.modo)){e.ronda++;ronda(s,t)}
  else{
   s.vence=t+Math.ceil((s.vence-t)/2);s.turnosTodos=0;delete s.evento;s.fase='mesa'
  }
 }
 function accion(s,i,tipo,v,t=Date.now()){
  const e=s.evento
  exigir(e&&s.fase==='todos'&&e.orden?.includes(i)&&(!e.fin||t<e.fin)&&t<s.vence)
  if(tipo==='listo'){
   exigir(['roles','balance'].includes(e.paso)&&!e.listos.includes(i))
   e.listos.push(i)
   if(e.listos.length!==s.ps.length)return
   if(e.paso==='roles'){e.listos=[];fase(e,'palabra',t)}
   else avanzarBalance(s,t)
   return
  }
  exigir(e.vidas[i]>0)
  if(e.paso==='minas'){
   exigir(tipo==='casilla'&&i===e.turno&&Number.isInteger(v)&&t>=e.inicio)
   resolverMina(s,v,t);return
  }
  if(tipo==='votar'&&e.paso==='votar')return votar(s,e,i,v,t)
  if(tipo!=='paso'){
   exigir(typeof v==='string'&&v.length<=80&&v.trim()&&!/[\p{C}]/u.test(v),'Revisá tu respuesta')
   v=v.normalize('NFC').trim()
  }
  if(e.paso==='pistas'){
   exigir(tipo==='paso'||tipo==='acierto')
   if(tipo==='paso'){
    exigir(!e.pasan.includes(i));e.pasan.push(i)
   }else if(aciertaFicha(e,v)){
    puntos(s,i,11-e.n);cerrar(e,t,[i]);return
   }else{
    e.texto.push({i,v});e.vidas[i]=0;puntos(s,i,-3)
   }
   const vivos=activos(e)
   if(vivos.every(k=>e.pasan.includes(k))){
    if(!vivos.length||e.n===10)cerrar(e,t)
    else{e.n++;e.pasan=[];fase(e,'pistas',t)}
   }
   return
  }
  exigir(i===e.turno&&tipo===e.paso&&['palabra','bomba'].includes(tipo))
  exigir(/^\p{L}+$/u.test(v),'Escribí una sola palabra')
  if(tipo==='bomba'){
   preparar()
   const p=canon(v)
   exigir(p.includes(e.letras),'Falta la secuencia '+e.letras.toUpperCase())
   exigir(palabras.has(p),'No figura en el diccionario')
   exigir(!e.usadas.includes(p),'Palabra repetida')
   e.usadas.push(p);e.aviso={i,m:'✓ '+v};mover(e);bomba(e,t,false)
  }else{
   e.texto.push({i,v});e.aviso=null
   mover(e)
   if(e.turno===activos(e)[0]){e.candidatos=activos(e);e.segunda=false;fase(e,'votar',t)}
   else fase(e,'palabra',t)
  }
 }
 // Lista blanca, sin índices de entidad, votos, mazos ni pistas futuras.
 function vista(s,i){
  const e=s.evento
  const r={juegos,modos,opciones:disponibles(s.ps.length)}
  for(const k of ['modo','ronda','paso','inicio','fin','rev','orden','vidas','turno','listos','texto','pasan','aviso','n','uso','letras','saldo','ganan'])r[k]=e[k]
  if(!['portada','modos'].includes(e.paso))r.juego=e.juego
  const participante=Number.isInteger(i)&&i>=0&&i<s.ps.length
  if(e.paso==='roles'&&participante&&!e.listos.includes(i)){
   if(e.infiltrado===i)r.impostor=true
   else {r.entidad=ficha(e).nombre;r.imagen=ficha(e).imagen}
  }
  if(e.paso==='votar'){
   r.candidatos=e.candidatos;r.votado=Object.hasOwn(e.votos,i);r.cantidad=Object.keys(e.votos).length
  }
  if(e.paso==='pistas')r.pistas=ficha(e).pistas.slice(0,e.n)
  if(e.modo===3&&['minas','balance'].includes(e.paso)){
   r.consigna=retoMinas(e).texto
   r.faltan=e.faltan
   r.casillas=e.tablero.map((_,k)=>{
    const {nombre,imagen}=fichaMina(e,k)
    return {nombre,imagen,estado:e.abiertas[k]}
   })
  }
  if(e.paso==='balance'&&(e.modo===0||e.modo===2)){
   if(e.modo===0)r.infiltrado=e.infiltrado
   if(e.modo===2||(participante&&i!==e.infiltrado)){
    r.entidad=ficha(e).nombre;r.imagen=ficha(e).imagen
   }
  }
  return r
 }
 function valida(s){
  const e=s.evento,n=s.ps.length
  const id=i=>Number.isInteger(i)&&i>=0&&i<n
  const ids=v=>Array.isArray(v)&&v.every(id)&&new Set(v).size===v.length
  if(!disponibles(n).includes(e.modo)||!Number.isInteger(e.rev)||!Number.isSafeInteger(e.inicio)||![1,2,3].includes(e.ronda))return false
  if(e.modo===1?e.juego!==null:!Number.isInteger(e.juego)||!bancos[e.juego])return false
  if(!Array.isArray(e.serie)||!['portada','modos','juegos','roles','palabra','votar','cuenta','bomba','pistas','minas','balance'].includes(e.paso))return false
  const gira=['portada','modos','juegos'].includes(e.paso)
  if((gira||['cuenta','bomba','minas'].includes(e.paso))?!Number.isSafeInteger(e.fin):e.fin!==null)return false
  if(gira)return e.ronda===1&&(e.paso!=='juegos'||e.modo!==1)
  if(e.paso!=='balance'&&!['roles palabra votar','cuenta bomba','pistas','minas'][e.modo].split(' ').includes(e.paso))return false
  if(!ids(e.orden)||e.orden.length!==n||!id(e.turno)||!ids(e.listos)||!ids(e.pasan)||!ids(e.ganan)||!ids(e.candidatos))return false
  if(!Array.isArray(e.vidas)||e.vidas.length!==n||e.vidas.some(v=>!Number.isInteger(v)||v<0||v>3))return false
  if(!Array.isArray(e.saldo)||e.saldo.length!==n||!e.saldo.every(Number.isSafeInteger)||!Array.isArray(e.texto)||e.texto.some(x=>!id(x.i)||typeof x.v!=='string'))return false
  if(e.modo===3)return validaMinas(e,n)
  if(e.modo!==1&&(!ficha(e)||!Number.isInteger(e.n)||e.n<1||e.n>10))return false
  if(e.modo===0&&(!id(e.infiltrado)||!e.votos||!Object.values(e.votos).every(id)))return false
  return e.modo!==1||Array.isArray(e.usadas)&&(!e.bolsa||Array.isArray(e.bolsa))&&(e.paso!=='bomba'||((e.uso==null&&gruposTodos.includes(e.letras))||([1,2,3].includes(e.uso)&&(preparar(),grupos.includes(e.letras)))))
 }
 return {partidas,avanzarBalance,valida,cuota,siguiente,accion,reloj,vista,disponibles,canon,preparar,combinaciones(){preparar();return grupos.length}}
})()