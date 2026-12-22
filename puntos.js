function resolver(win,detalle,fueraDeTiempo=false){
 if(!['pregunta','numero','tablero','serie','privado','listos','mentiroso'].includes(g.fase))return
 limpiarRelojPregunta()
 const c=carta(),p=actual(),w=g.ps[win],r=g.du?.ids[1]
 if(g.fase==='pregunta'){p.descansaAyuda=!!g.ayuda;g.auto=Date.now()+5000}
 const empate=win===null&&[pie,quien,mentiroso].includes(c.tipo)
 if(empate){
  for(const id of g.du.ids)g.ps[id].empates=(g.ps[id].empates||0)+1
  g.titulo='Empate · 0 pts'
  g.detalle=detalle+'<p>'+g.du.ids.map(nombre).join(' y ')+' empataron. Nadie suma ni pierde puntos.</p>'
  g.log.unshift(c.tema+' · '+c.tipo+' · '+g.du.ids.map(nombre).join(' vs. ')+' · Empate')
  g.fase='resultado';g.ok=null;g.golpe=false
  mostrarBalance()
  return
 }
 const pts=premio()
 const perdida=c.datos?nombre(win===g.t?r:g.t)+' · −'+costoAtaque+' pts':''
 for(const j of (c.datos?[p,g.ps[r]]:[p])){
 if(j===w){j.bien++;j.mejor=Math.max(j.mejor,++j.racha);if(c.datos)j.gana++}
 else{j.mal++;j.racha=0;if(c.datos){j.pierde++;j.score-=costoAtaque;j.cedido+=costoAtaque}}
 }
 if(w){
 w.score+=pts;w.por[c.d]+=pts;w.max=Math.max(w.max,pts);w.extra+=Math.max(0,pts-c.p)
 if(c.d===3)w.imposibles++
 if(c.tipo===pie)w.sigue++
 }
 g.golpe=!!c.datos&&w===p
 if(g.golpe){g.ps[g.obj].recibe++;p.exitos++}
 g.titulo=w?nombre(win)+' · +'+pts+' pts':fueraDeTiempo?'Tiempo agotado · 0 pts':'Respuesta incorrecta · 0 pts'
 g.detalle=detalle+(c.datos?'<p>'+perdida+'</p>':'')
 g.log.unshift(nombre(g.t)+' · '+niveles[c.d]+' · '+c.tema+' · '+c.tipo+' · '+g.titulo+(perdida?' · '+perdida:''))
 g.fase='resultado';g.ok=w===p
 mostrarBalance()
}
function mostrarBalance(){
 if(g.ataque==null)return
 const saldo=id=>{
  const puntos=g.ok===null?0:(id===g.t)===g.ok?carta().p:-costoAtaque
  return nombre(id)+' '+(puntos>0?'+':'')+puntos
 }
 g.detalle+='<p><b>Balance del turno</b> · '+saldo(g.t)+' · '+saldo(g.obj)+'</p>'
}
