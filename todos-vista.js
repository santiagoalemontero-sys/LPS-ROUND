const PantallaTodos=(()=>{
 let local=null,privado=false
 const reloj=(t=Date.now())=>{
  for(const el of document.querySelectorAll('[data-hasta]'))el.textContent=Math.max(0,Math.ceil((Number(el.dataset.hasta)-t)/1000))+' s'
 }
 const cuenta=t=>'<strong data-hasta="'+t+'" role="timer"></strong>'
 function rueda(lista,k,inicio,t){
  const paso=360/lista.length
  const labels=lista.map((x,i)=>'<span style="--a:'+i*paso+'deg">'+esc(x)+'</span>').join('')
  return '<div class="disco"><div style="--giro:'+(1440-k*paso)+'deg;--paso:'+paso+'deg;animation-delay:-'+Math.max(0,t-inicio)+'ms">'+labels+'</div></div><h2 class="elegido" style="animation-delay:-'+Math.max(0,t-inicio)+'ms">'+esc(lista[k])+'</h2>'
 }
 function vista(e,ps,yo,t=Date.now()){
  const casa=yo==null,n=i=>esc(ps[i].nombre),p=e.paso
  const btn=(a,label,i,v='',off=false)=>'<button type="button" data-tct="'+a+'" data-i="'+i+'" data-v="'+v+'" '+(off?'disabled':'')+'>'+label+'</button>'
  const formulario=(a,i,label)=>'<form data-tct="'+a+'" data-accion="tct" data-i="'+i+'"><input maxlength="80" autocapitalize="off" autocomplete="off" spellcheck="false" required aria-label="'+label+'" placeholder="'+label+'"><button class="primario">Confirmar</button></form>'
  const bloque=x=>'<div class="tct"><small>Partida '+e.ronda+' de '+(e.modo===1?2:3)+' · Sala ×0,5</small>'+x+'<div role="alert" id="errorTodos"></div></div>'
  if(p==='portada')return bloque('<h1>TODOS CONTRA TODOS</h1>')
  if(p==='modos')return bloque('<h3>Modalidad</h3>'+rueda(e.opciones.map(i=>e.modos[i]),e.opciones.indexOf(e.modo),e.inicio,t))
  if(p==='juegos')return bloque('<h3>'+e.modos[e.modo]+' · Universo</h3>'+rueda(e.juegos,e.juego,e.inicio,t))
  let h='<h2>'+e.modos[e.modo]+(e.juego==null?'':' · '+esc(e.juegos[e.juego]))+'</h2>'
  const retrato=()=>e.imagen
   ?'<img class="retratoTodos" alt="Retrato de '+esc(e.entidad)+'" src="'+esc(e.imagen)+'" referrerpolicy="no-referrer">'
   :'<div class="silueta reservaTodos" role="img" aria-label="Imagen no disponible"></div>'
  const orden='<div class="filaTodos">'+e.orden.map(i=>'<span class="'+(!e.vidas[i]?'fuera':i===e.turno&&['bomba','palabra'].includes(p)?'activo':'')+'">'+n(i)+(e.modo===1?' '+'♥'.repeat(e.vidas[i])+'♡'.repeat(3-e.vidas[i]):'')+(!e.vidas[i]?' · fuera':'')+(ps[i].conectado===false?' · sin conexión':'')+'</span>').join('')+'</div>'
  if(e.aviso)h+='<div class="'+(e.aviso.boom?'boom':e.aviso.fuera?'expulsion':'mensajeTodos')+'">'+(e.aviso.i!=null?n(e.aviso.i)+' · ':'')+esc(e.aviso.m)+'</div>'
  const palabras=e.texto.map(x=>'<span>'+n(x.i)+' · '+esc(x.v)+'</span>').join('')
  if(p==='balance'){
   h+='<h2 class="victoriaTodos">'+(e.ganan.length?'🏆 '+e.ganan.map(n).join(' · '):'Sin ganador')+'</h2>'
   if(e.infiltrado!=null)h+='<p>Impostor · '+n(e.infiltrado)+'</p>'
   if(e.entidad)h+='<h3>'+esc(e.entidad)+'</h3>'+retrato()
   h+='<ol>'+e.orden.slice().sort((i,j)=>ps[j].score-ps[i].score).map(i=>'<li>'+n(i)+' · '+(e.saldo[i]>0?'+':'')+e.saldo[i]+' pts · Total '+ps[i].score+'</li>').join('')+'</ol>'
   const continuar=e.ronda>=(e.modo===1?2:3)?'VOLVER AL DADO':'SIGUIENTE PARTIDA'
   if(casa)return bloque(h+btn('continuar',continuar,''))
   h+='<p>'+e.listos.length+' de '+ps.length+' listos</p>'+e.orden.map(i=>'<div>'+n(i)+(e.listos.includes(i)?' ✓':i===yo?btn('listo',continuar,i):' · esperando')+'</div>').join('')
   return bloque(h)
  }
  if(p==='roles'||p==='votar'){
   const rol=p==='roles'
   if(casa&&!privado)return bloque(h+'<p>Pasale el dispositivo a</p><h2>'+n(local)+'</h2>'+btn('abrir',rol?'Ver mi rol':'Votar en privado',local))
   if(rol)return bloque(h+(e.listos.includes(yo)?'<p>Esperando al resto · '+e.listos.length+'/'+ps.length+'</p>':'<h2>'+(e.impostor?'SOS EL IMPOSTOR':esc(e.entidad))+'</h2>'+(e.impostor?'':retrato())+btn('listo','Ocultar y continuar',casa?local:yo)))
   h+=orden+'<div class="filaTodos">'+palabras+'</div><h3>Votación anónima · '+e.cantidad+' votos</h3>'
   const i=casa?local:yo
   return bloque(h+(!e.vidas[i]||e.votado?'Esperando votos…':e.candidatos.filter(j=>j!==i).map(j=>btn('votar',n(j),i,j)).join('')))
  }
  h+=orden
  if(p==='cuenta')return bloque(h+'<p>Escribí una palabra que contenga las letras seguidas. Las letras cambian cada 3 turnos. Al pasar la bomba quedan al menos 7 segundos.</p><h1>'+cuenta(e.fin)+'</h1>')
  if(p==='pistas'){
   h+='<div class="dosTodos"><div><div class="silueta" aria-label="Identidad oculta"></div><h2>+'+(11-e.n)+' pts</h2></div><ol>'+Array.from({length:10},(_,k)=>'<li>'+esc(e.pistas[k]||'•••')+'</li>').join('')+'</ol></div>'
   h+='<div class="filaTodos">'+palabras+'</div><p>Un solo intento. Si fallás perdés 3 puntos.</p>'
   for(const i of e.orden)if(e.vidas[i]){
    h+='<div>'+n(i)+(e.pasan.includes(i)?' · pasó':'')+((casa||yo===i)?btn('paso','PASAR',i,'',e.pasan.includes(i))+(casa?btn('elegir','Responder',i):'')+((!casa||local===i)?formulario('acierto',i,'Tu respuesta'):''):'')+'</div>'
   }
   return bloque(h)
  }
  if(p==='bomba')h+='<div class="bombaTodos">💣 '+cuenta(e.fin)+'</div><h1>'+esc(e.letras.toUpperCase())+'</h1><small>Turno '+(e.uso||1)+' de 3 con estas letras</small>'
  else h+='<div class="filaTodos">'+palabras+'</div>'
  return bloque(h+'<h3>Turno de '+n(e.turno)+'</h3>'+((casa||yo===e.turno)?formulario(p,e.turno,'Una palabra'):''))
 }
 function offline(){
  const e=g.evento
  if(e.paso==='roles')local=e.orden.find(i=>!e.listos.includes(i))
  else if(e.paso==='votar')local=e.orden.find(i=>e.vidas[i]&&!Object.hasOwn(e.votos,i))
  else if(e.paso!=='pistas')local=null
  return vista(Todos.vista(g,local),g.ps,null)
 }
 function conectar(root,enviar){
  function evento(el,v){
   const {tct:a,i}=el.dataset
   if(a==='acierto'&&!confirm('Solo tenés un intento. ¿Confirmás tu respuesta?'))return
   if(enviar)return enviar(a,v)
   if(actualizarSala())return
   try{
    if(a==='abrir')privado=true
    else if(a==='elegir')local=+i
    else if(a==='continuar'){Todos.avanzarBalance(g);local=null;privado=false}
    else{Todos.accion(g,+i,a,v);local=null;privado=false}
    pintar()
   }catch(err){root.querySelector('#errorTodos').textContent=err.message;root.querySelector('form[data-tct] input')?.select()}
  }
  root.addEventListener('error',ev=>{
   if(ev.target.matches?.('img.retratoTodos'))ev.target.outerHTML='<div class="silueta reservaTodos" role="img" aria-label="Imagen no disponible"></div>'
  },true)
  root.addEventListener('click',ev=>{
   const b=ev.target.closest('button[data-tct]')
   if(b&&root.contains(b))evento(b,Number(b.dataset.v))
  })
  root.addEventListener('submit',ev=>{
   if(!ev.target.matches('form[data-tct]'))return
   ev.preventDefault();ev.stopImmediatePropagation()
   if(root.contains(ev.target))evento(ev.target,ev.target.querySelector('input').value)
  },true)
  if(!enviar)document.addEventListener('visibilitychange',()=>{if(document.hidden&&privado){privado=false;pintar()}})
 }
 return {reloj,cuenta,vista,offline,conectar}
})()