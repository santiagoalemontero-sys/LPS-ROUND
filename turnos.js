let g=null
const minutosSala=n=>15*n
const duracionSala=n=>minutosSala(n)*60000
const duracionPregunta=20000
function tiempoPregunta(ahora=Date.now()){
 if(g?.fase!=='pregunta'||g.vencePregunta==null)return null
 return g.pausaPregunta??Math.max(0,Math.min(duracionPregunta,g.vencePregunta-ahora))
}
function vencerPregunta(ahora=Date.now()){
 if(tiempoPregunta(ahora)!==0)return false
 const c=carta()
 resolver(-1,compararRespuesta(null,c.respuestas[0],false)+'<p>'+c.e+'</p>',true)
 return true
}
function limpiarRelojPregunta(){
 delete g.vencePregunta
 delete g.pausaPregunta
}
const enJuego=()=>g&&g.fase!=='fin'&&!g.du?.final&&!g.finalistas
function tiempoSala(ahora=Date.now()){
 return g.pausaMs??Math.max(0,Math.min(duracionSala(g.ps.length),Math.ceil((g.vence-ahora)/(g.evento?2:1))))
}
function pausarSala(){
 if(!enJuego())return
 const ahora=Date.now()
 g.pausaMs=tiempoSala(ahora)
 const restante=tiempoPregunta(ahora)
 if(restante!=null)g.pausaPregunta=restante
}
function reanudarSala(){
 if(!enJuego()||g.pausaMs==null)return
 const ahora=Date.now()
 g.vence=ahora+g.pausaMs*(g.evento?2:1)
 if(g.pausaPregunta!=null)g.vencePregunta=ahora+g.pausaPregunta
 delete g.pausaPregunta
 delete g.pausaMs
}
function vencerSala(ahora=Date.now()){
 if(!enJuego()||tiempoSala(ahora)>0)return false
 g.agotado=true
 finalizar()
 return true
}
function formatoSala(ms){
 const segundos=Math.ceil(ms/1000)
 return [Math.floor(segundos/60),segundos%60].map(x=>String(x).padStart(2,'0')).join(':')
}
function mezcla(a){
 a=a.slice()
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[j],a[i]]=[a[i],a[j]]}
 return a
}
const carta=()=>cartaElegida(g),actual=()=>g.ps[g.t]
const barajarBanco=()=>niveles.map((_,d)=>mezcla(banco.filter(c=>c.d===d).map(c=>c.id)))
const aciertosIndividuales=p=>p.bien-p.gana
function nueva(nombres){
 if(nombres.length<2||nombres.length>colores.length||nombres.some(n=>!norm(n))||new Set(nombres.map(norm)).size!==nombres.length)return false
 g={ayuda:null,obj:null,ataque:null,version:5,vistas:leerVistas(),usadas:[],ciclos:0,vence:Date.now()+duracionSala(nombres.length),ps:nombres.map(jugador),t:0,mazos:barajarBanco(),fase:'mesa',log:[],mod:null,aux:0,desafios:mezcla(extras.map((_,i)=>i))}
 g.porNivel=banco.length/4
 g.completadas=0
 g.historia=historiaLocal(g.vistas,[])
 return true
}
function candidatas(recientes){
 const vistas=new Set(g.vistas),anteriores=new Set(g.historia.preguntas)
 const temasVistos=new Set(g.historia.preguntas.map(id=>buscarCarta(id).tema))
 const todas=g.mazos.flat()
 const ineditas=todas.filter(id=>!anteriores.has(id))
 const globales=recientes?.size?ineditas.filter(id=>!recientes.has(id)):ineditas
 const nuevas=globales.length?globales:ineditas
 const temasNuevos=nuevas.filter(id=>!temasVistos.has(buscarCarta(id).tema))
 const pendientes=todas.filter(id=>!vistas.has(id))
 return temasNuevos.length?temasNuevos:nuevas.length?nuevas:pendientes.length?pendientes:todas
}
function nivelesDisponibles(ids=candidatas()){
 if(!g.mazos.some(m=>m.length))return niveles.map((_,i)=>i)
 return [...new Set(ids.map(id=>buscarCarta(id).d))]
}
function tirar(recientes){
 if(g.fase!=='mesa')return
 if(!g.mazos.some(m=>m.length)){g.mazos=barajarBanco();g.ciclos++;g.completadas+=banco.length}
 const ids=candidatas(recientes),libres=new Set(ids)
 const d=mezcla(nivelesDisponibles(ids))[0],mazo=g.mazos[d]
 let i=mazo.findLastIndex(id=>libres.has(id)&&buscarCarta(id).tema!==g.ultimoTema)
 if(i<0)i=mazo.findLastIndex(id=>libres.has(id))
 g.id=mazo.splice(i,1)[0]
 if(g.vistas.includes(g.id))g.vistas=[]
 g.vistas.push(g.id)
 if(!g.historia.preguntas.includes(g.id))g.historia.preguntas.push(g.id)
 const c=carta()
 g.ultimoTema=c.tema
 g.op=c.opciones?mezcla(c.opciones):null
 g.fase='pregunta'
}
function prepararAtaque(){
 if(g.fase==='mesa'&&hayDuelos())g.fase='rival'
}
function seleccionarRival(i){
 if(g.fase!=='rival'||!Number.isInteger(i)||i===g.t||!g.ps[i])return
 g.obj=i
 g.fase='modalidad'
}
function elegirModo(i){
 if(g.fase!=='modalidad'||!Number.isInteger(i)||!modos[i]||!juegosDe(modos[i]).length)return
 g.tipo=modos[i]
 if(g.finalistas){g.ataque=3;ofrecerTemas(g)}
 else{
  g.fase='dadoAtaque'
  if(g.tipo===mentiroso)tirarAtaque()
 }
}
function cancelarAtaque(){
 if(g.finalistas||!['rival','modalidad','dadoAtaque'].includes(g.fase))return
 g.tipo=null;g.obj=null;g.fase='mesa'
}
function tirarAtaque(){
 if(g.fase!=='dadoAtaque')return
 actual().ataques++
 g.ataque=2+Math.floor(Math.random()*2)
 ofrecerTemas(g)
}
function limpiarTurno(){
 limpiarRelojPregunta()
 Object.assign(g,{mod:null,id:null,variante:null,temaDuelo:null,oferta:null,du:null,ayuda:null,op:null,obj:null,tipo:null,ataque:null})
}
function pasar(){
 if(g.fase!=='resultado')return
 g.t=(g.t+1)%g.ps.length
 delete g.auto;limpiarTurno();g.fase='mesa'
}
function finalizar(){
 if(!enJuego())return
 limpiarTurno()
 delete g.evento;delete g.auto
 delete g.pausaMs
 const ranking=orden()
 const lideres=ranking.filter(p=>p.score===ranking[0].score)
 if(lideres.length===1){g.rey=lideres[0].i;g.fase='fin';return}
 // Sortear solo entre quienes igualaron también los aciertos individuales.
 g.finalistas=mezcla(lideres).sort((a,b)=>aciertosIndividuales(b)-aciertosIndividuales(a)).map(p=>p.i)
 rondaFinal()
}
function rondaFinal(){
 limpiarTurno()
 if(g.finalistas.length===1){
  g.rey=g.finalistas[0]
  delete g.finalistas
  g.fase='fin'
  return
 }
 g.t=g.finalistas[0]
 g.obj=g.finalistas[1]
 g.fase='modalidad'
}
function resolverFinal(id,detalle){
 if(id!==null){
  g.desempate=detalle
  const perdedor=id===g.t?g.obj:g.t
  g.finalistas=g.finalistas.filter(i=>i!==perdedor)
 }
 rondaFinal()
}
