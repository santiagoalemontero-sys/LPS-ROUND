function enfrentar(r){
 if(g.fase!=='temas'||!g.temaDuelo||r!==g.obj||!Number.isInteger(r)||!g.ps[r]||r===g.t)return
 let ids=[g.t,r],c=carta()
 g.du={ids,k:0,usados:[]}
 if(c.tipo===mentiroso){g.fase='mentiroso';return}
 if(c.tipo===num)return aproximar(ids,false,true)
 if(c.tipo===quien){
 // Al menos una identidad sale del grupo más difícil.
 const indices=c.datos.lista.map((_,i)=>i)
 const secundario=mezcla(indices.slice(-4))[0]
 const otro=mezcla(indices.filter(i=>i!==secundario))[0]
 g.du.secretos=mezcla([secundario,otro])
 g.fase='privado'
 }else g.fase='listos'
}
function aproximar(ids,final,original=false,prev=''){
 let [q,a]=original?[carta().q,carta().datos]:extras[g.desafios[g.aux++%extras.length]]
 g.du={ids,final,q,a,prev,val:[],k:0};g.fase='numero'
}
function estimar(v){
 let u=g.du
 if(g.fase!=='numero'||!Number.isSafeInteger(v)||v<0)return
 u.val.push(v)
 if(++u.k<u.ids.length)return
 const dif=u.val.map(x=>Math.abs(x-u.a)),ids=u.ids.filter((_,i)=>dif[i]===Math.min(...dif))
 const info='<p>'+u.q+'</p>'+u.ids.map((id,i)=>nombre(id)+' → '+u.val[i]+' (diferencia '+dif[i]+')').join('<br>')+'<p>Valor exacto <b>'+u.a+'</b></p>'
 if(ids.length>1){aproximar(ids,u.final,false,info);g.du.anterior=u.q;g.fase='igual';return}
 if(u.final){delete g.finalistas;g.rey=ids[0];g.desempate=info;g.fase='fin';return}
 if(g.finalistas)return resolverFinal(ids[0],info)
 resolver(ids[0],info)
}
function decidir(indice){
 if(!['privado','tablero','listos','serie','mentiroso'].includes(g.fase)||![0,1,null].includes(indice))return
 const c=carta(),u=g.du
 const secretos=c.tipo===quien?'<p>'+u.ids.map((id,k)=>nombre(id)+' tenía '+c.datos.lista[u.secretos[k]]).join(' · ')+'</p>':''
 const win=indice===null?null:u.ids[indice]
 if(g.finalistas)return resolverFinal(win,c.q+secretos)
 resolver(win,c.q+secretos)
}
function veredicto(){
 const [a,b]=g.du.ids
 const manual=g.fase==='mentiroso'
 const ganador=(id,k)=>boton((manual?'Gana ':'Ganó ')+nombre(id),'decidir('+k+')',false,'ganador j'+id)
 return '<div class="veredicto">'+ganador(a,0)+boton(manual?'Empata':'Empate','decidir(null)')+ganador(b,1)+'</div>'
}
function elegirNumero(){
 const opciones=Array.from({length:10},(_,n)=>'<option>'+n+'</option>').join('')
 const cifras=['Decenas de mil','Miles','Centenas','Decenas','Unidades']
 return '<form id="cifras"><p>Elegí las cifras de tu número en privado. Dejá ceros a la izquierda.</p>'+
 cifras.map((titulo,i)=>'<select aria-label="'+titulo+'" autocomplete="off">'+(i===4?'<option value="" selected disabled>–</option>':'')+opciones+'</select>').join('')+
 '<p><button class="primario" disabled>Confirmar</button></p></form>'
}
function pasarRespuestaOral(){
 if(g.fase!=='serie')return
 const u=g.du
 u.usados.push(u.usados.length)
 if(u.usados.length>=totalesPie[carta().q])return decidir(null)
 u.k=1-u.k
 g.ms=15000
}
function vistaDuelo(){
 const u=g.du,c=carta(),k=u.k,id=u.ids[k],vs=versus(u.ids,g.ps,id)
 const turno='<h2>'+nombre(id)+'</h2>'
 switch(g.fase){
 case 'igual':return vs+'<h2>Empate</h2>'+u.prev+boton('Desempatar',"g.fase='numero'")
 case 'numero':return vs+'<small>'+(u.final?'Desempate por la victoria':num)+'</small>'+turno+'<small>'+temaNumerico(u.q)+'</small><h3>'+u.q+'</h3>'+(c?.d>=2?elegirNumero():'<p>Entero positivo o cero. Los demás deben mirar hacia otro lado.</p>'+campo('number'))
 case 'listos':return vs+'<h2>'+c.q+'</h2><p>Empieza '+nombre(id)+'. Jueguen en voz alta, sin repetir.</p>'+boton('Iniciar reloj de 15 s',"g.ms=15000;g.fase='serie'")
 case 'serie':return vs+'<h2>'+c.q+'</h2>'+turno+'<progress max="15000" value="'+g.ms+'"></progress> <b id="tiempo">'+Math.ceil(g.ms/1000)+' s</b><p>'+boton('Pasar turno','pasarRespuestaOral()')+boton('Reiniciar reloj','g.ms=15000')+'</p><p>'+u.usados.length+' de '+totalesPie[c.q]+' respuestas registradas · Restantes: '+(totalesPie[c.q]-u.usados.length)+'</p>'
 case 'privado':return identidades(c,u)
 }
}
