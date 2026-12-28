const PantallaTodos=(()=>{
 let local=null,privado=false
 const reloj=(t=Date.now())=>{
  for(const el of document.querySelectorAll('[data-hasta]')){
   const ms=Math.max(0,Number(el.dataset.hasta)-t)
   el.textContent=Math.ceil(ms/1000)+' s'
   const bomba=el.closest('.bombaTodos')
   if(bomba){
    bomba.style.setProperty('--resto',Math.min(100,100*ms/Number(bomba.dataset.duracion))+'%')
    bomba.classList.toggle('urgenteT',ms<=3000)
   }
  }
 }
 const cuenta=t=>'<strong data-hasta="'+t+'" role="timer"></strong>'
 function rueda(lista,k,inicio,t,modos=false){
  const paso=360/lista.length
  const anchos=lista.map((x,i)=>modos?(x==='Bomb Party'?36:324/(lista.length-1)):paso)
  let offset=0
  const angulos=anchos.map(a=>{const inicio=offset;offset+=a;return inicio+a/2})
  const fondo=anchos.map((a,i)=>['#5037a5','#8d402f','#176273','#455797'][i%4]+' '+(angulos[i]-a/2)+'deg '+(angulos[i]+a/2-.6)+'deg,#c8b8ff '+(angulos[i]+a/2)+'deg').join(',')
  const labels=lista.map((x,i)=>'<span style="--a:'+angulos[i]+'deg">'+esc(x)+'</span>').join('')
  return '<div class="disco"><div style="background:conic-gradient(from 90deg,'+fondo+');--giro:'+(1440-angulos[k])+'deg;--paso:'+paso+'deg;animation-delay:-'+Math.max(0,t-inicio)+'ms">'+labels+'</div></div><h2 class="elegido" style="animation-delay:-'+Math.max(0,t-inicio)+'ms">'+esc(lista[k])+'</h2>'
 }
 // Ilustraciones independientes de la entidad sorteada.
 function emblema(m){
  const arte=[
   '<path fill="#251738" d="M12 25 38 30 48 37 58 30 84 25 79 56 63 70 54 65 48 55 42 65 33 70 17 56Z"/><path fill="currentColor" d="m14 26 26 8 8 7 8-7 26-8-5 17-16 14-13-6-13 6L19 43Z"/><path fill="#18152d" stroke="none" d="m25 38 17 7Q34 55 25 38m46 0-17 7q8 10 17-7"/><path d="M48 25v-9m-8 10-6-8m22 8 6-8"/>',
   '<path d="M53 30Q48 9 72 18" stroke="#ffe0a3"/><path fill="#353453" d="m39 30 5-12 19 8-5 12"/><circle cx="42" cy="56" r="29" fill="#221c3e"/><path d="M23 53Q25 40 37 38" stroke="white" stroke-width="5"/><path fill="currentColor" stroke="none" d="m48 37-16 23 11-1-4 16 17-24-11 2Z"/><path class="chispaT" stroke="#ffe8a2" d="m74 6 1 6m11 2-6 3m3 9-5-4m-9 6 3-5"/>',
   '<path d="m57 58 24 24" stroke-width="15"/><path d="m58 59 23 23" stroke-width="7" stroke="#1a223a"/><circle cx="39" cy="39" r="29" fill="#172a40"/><path d="M21 38q2-13 13-16" stroke="white"/><path d="M36 33q2-9 11-5t-1 13q-4 2-4 6m0 7v1" stroke-width="5"/>',
   '<path d="M48 9v78M9 48h78M20 20l56 56M20 76l56-56"/><circle cx="48" cy="48" r="26" fill="#102233"/><path d="M33 43a15 15 0 0 1 15-11" stroke="#fff" stroke-width="6"/><circle cx="57" cy="58" r="6" fill="currentColor"/>',
   '<path fill="#2a2155" d="M48 5 87 29 74 73 48 90 22 73 9 29Z"/><path fill="currentColor" d="m25 35 14 7 9-17 9 17 14-7-6 23H31Z"/><path d="M34 66h28"/>'
  ]
  return '<svg aria-hidden="true" class="selloT" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+arte[m]+'</svg>'
 }
 function tablero(e,habilitado){
  const cols=e.casillas.length===16?4:5
  const cartas=e.casillas.map(({nombre,imagen,estado},pos)=>{
   const clase=estado===1?'segura':estado===-1?'mina':''
   const animar=pos===e.aviso?.pos?' reciente':''
   const foto=imagen?'<img src="'+esc(imagen)+'" alt="">':''
   return '<button type="button" class="baldosa '+clase+animar+'" data-tct="casilla" data-v="'+pos+'" data-i="'+e.turno+'" '+(estado||!habilitado?'disabled':'')+'><span class="arteMina"><i aria-hidden="true">'+esc(nombre[0])+'</i>'+foto+'</span><b>'+esc(nombre)+'</b>'+(estado?'<strong>'+(estado>0?'✓':'✸')+'</strong>':'')+'</button>'
  }).join('')
  return '<div class="campoMinas" style="--cols:'+cols+'">'+cartas+'</div>'
 }

 function vista(e,ps,yo,t=Date.now()){
  const casa=yo==null,p=e.paso,perfil=i=>ps[i].perfil||perfilBase(i)
  const color=i=>paletas[perfil(i).paleta][1]
  const n=i=>'<span class="firmaT" style="--tinta:'+color(i)+'"><span class="insigniaT">'+avatar(i,perfil(i))+'</span><b>'+esc(ps[i].nombre)+'</b></span>'
  const turno=(i,label)=>'<div class="turnoT" style="--tinta:'+color(i)+'"><small>'+label+'</small>'+n(i)+'</div>'
  const btn=(a,label,i,v='',off=false)=>'<button type="button" data-tct="'+a+'" data-i="'+i+'" data-v="'+v+'" '+(off?'disabled':'')+'>'+label+'</button>'
  const formulario=(a,i,label)=>'<form data-tct="'+a+'" data-accion="tct" data-i="'+i+'"><input maxlength="80" autocapitalize="off" autocomplete="off" spellcheck="false" required aria-label="'+label+'" placeholder="'+label+'"><button class="primario">Confirmar</button></form>'
  const sorteo=p==='portada'||p==='modos',total=[3,1,3,2][e.modo]
  const tramo=sorteo?ps.length+' jugadores':'Partida '+e.ronda+' de '+total
  const pasos=sorteo?'':Array.from({length:total},(_,k)=>'<i class="'+(k<e.ronda?'hechoT':'')+'"></i>').join('')
  const bloque=x=>'<div class="tct modoT'+(sorteo?3:e.modo)+' faseT-'+p+'"><div class="barraT"><b>✦ LPS ROUND</b><span>'+tramo+pasos+'</span><span>Sala ×0,5</span></div>'+x+'<div role="alert" id="errorTodos"></div></div>'
  if(p==='portada')return bloque('<div class="introT">'+emblema(4)+'<h1>TODOS <em>CONTRA</em> TODOS</h1><div class="equipoT">'+ps.map((_,i)=>n(i)).join('')+'</div></div>')
  if(p==='modos')return bloque('<h3>Sorteo de modalidad</h3>'+rueda(e.opciones.map(i=>e.modos[i]),e.opciones.indexOf(e.modo),e.inicio,t,true))
  if(p==='juegos')return bloque('<h3>'+e.modos[e.modo]+' · Sorteo de universo</h3>'+rueda(e.juegos,e.juego,e.inicio,t))
  // Sólo depende del universo público, nunca de la ficha secreta.
  const fondos=['03/350','02/102','15/4798','08/2275','17/6902','01/35','06/1498','07/1845','11/3907','13/4286','14/4445',null,'19/7725']
  const ruta=fondos[e.juego]?'galeria/'+fondos[e.juego]+'.webp':e.juego===11?'arte/jujutsu.svg':null
  const fondo=ruta?(typeof portadas!=='undefined'&&portadas[ruta]||ruta):''
  let h='<div class="cabT">'+(fondo?'<img class="fondoT" alt="" src="'+esc(fondo)+'">':'')+emblema(e.modo)+'<div><small>'+(e.juego==null?'Desafío de palabras':esc(e.juegos[e.juego]))+'</small><h2>'+esc(e.modos[e.modo])+'</h2></div></div>'

  const retrato=()=>e.imagen
   ?'<img class="retratoTodos" alt="Retrato de '+esc(e.entidad)+'" src="'+esc(e.imagen)+'" referrerpolicy="no-referrer">'
   :'<div class="silueta reservaTodos" role="img" aria-label="Imagen no disponible"></div>'
  const orden='<div class="filaTodos">'+e.orden.map(i=>'<span style="--tinta:'+color(i)+'" class="'+(!e.vidas[i]?'fuera':i===e.turno&&['bomba','palabra','minas'].includes(p)?'activo':'')+'">'+n(i)+(e.modo===1?'<b class="vidasT">'+'♥'.repeat(e.vidas[i])+'♡'.repeat(3-e.vidas[i])+'</b>':'')+(!e.vidas[i]?' · fuera':'')+(ps[i].conectado===false?' · sin conexión':'')+'</span>').join('')+'</div>'
  if(p==='minas'&&!e.aviso)h+='<div class="mensajeTodos">Elegí una casilla para empezar</div>'
  if(e.aviso)h+='<div class="'+(e.aviso.boom?'boom':e.aviso.fuera?'expulsion':'mensajeTodos')+'">'+(e.aviso.i!=null?n(e.aviso.i)+' · ':'')+esc(e.aviso.m)+'</div>'
  const palabras=e.texto.map(x=>'<span>'+n(x.i)+' · '+esc(x.v)+'</span>').join('')
  if(p==='balance'){
   h+='<h2 class="victoriaTodos">'+(e.ganan.length?'🏆 '+e.ganan.map(n).join(' · '):'Sin ganador')+'</h2>'
   if(e.infiltrado!=null)h+='<p>Impostor · '+n(e.infiltrado)+'</p>'
   if(e.entidad)h+='<h3>'+esc(e.entidad)+'</h3>'+retrato()
   h+='<ol class="rankingT">'+e.orden.slice().sort((i,j)=>ps[j].score-ps[i].score).map(i=>'<li><b>#'+(1+e.orden.filter(j=>ps[j].score>ps[i].score).length)+'</b>'+n(i)+'<strong class="'+(e.saldo[i]<0?'pierdeT':'')+'">'+(e.saldo[i]>0?'+':'')+e.saldo[i]+' pts</strong><small>Total '+ps[i].score+'</small></li>').join('')+'</ol>'
   if(e.modo===3)h+='<p>'+esc(e.consigna)+'</p><details '+(e.aviso?.pos!=null?'open':'')+'><summary>Tablero · '+e.faltan+' por descubrir</summary>'+tablero(e,false)+'</details>'
   const continuar=e.ronda>=total?'VOLVER AL DADO':'SIGUIENTE PARTIDA'
   if(casa)return bloque(h+btn('continuar',continuar,''))
   h+='<p>'+e.listos.length+' de '+ps.length+' listos</p>'+e.orden.map(i=>'<div>'+n(i)+(e.listos.includes(i)?' ✓':i===yo?btn('listo',continuar,i):' · esperando')+'</div>').join('')
   return bloque(h)
  }
  if(p==='roles'||p==='votar'){
   const rol=p==='roles'
   if(casa&&!privado)return bloque(h+'<div class="relevoT">'+turno(local,'Pasale el dispositivo a')+btn('abrir',rol?'Ver mi rol':'Votar en privado',local)+'</div>'+orden)
   h+=turno(casa?local:yo,rol?'Tu identidad privada':'Tu voto')
   if(rol)return bloque(h+(e.listos.includes(yo)?'<p>Esperando al resto · '+e.listos.length+'/'+ps.length+'</p>':'<h2>'+(e.impostor?'SOS EL IMPOSTOR':esc(e.entidad))+'</h2>'+(e.impostor?'':retrato())+btn('listo','Ocultar y continuar',casa?local:yo)))
   h+=orden+'<div class="filaTodos">'+palabras+'</div><h3>Votación anónima · '+e.cantidad+' votos</h3>'
   const i=casa?local:yo
   return bloque(h+(!e.vidas[i]||e.votado?'Esperando votos…':e.candidatos.filter(j=>j!==i).map(j=>btn('votar',n(j),i,j)).join('')))
  }
  if(p==='minas'){
   const habilitado=casa||yo===e.turno
   return bloque(h+'<div class="misionM"><small>'+(e.consigna.startsWith('Minas · ')?'Tablero anterior':e.consigna.includes(' · ')?'Vale cualquiera de estas categorías':'Categoría')+'</small><h3>'+esc(e.consigna)+'</h3><small>Faltan '+e.faltan+' · Sobrevivir +5 · Mina o tiempo −3</small></div><div class="zonaM">'+tablero(e,habilitado)+'<aside>'+turno(e.turno,'Turno de')+'<div class="bombaTodos" data-duracion="20000">'+cuenta(e.fin)+'</div>'+orden+'</aside></div>')
  }
  h+=orden
  if(p==='cuenta')return bloque(h+'<p>Escribí una palabra que contenga las letras seguidas. Las letras cambian cada 3 turnos. Al pasar la bomba quedan al menos 7 segundos.</p><h1>'+cuenta(e.fin)+'</h1>')
  if(p==='pistas'){
   h+='<div class="dosTodos"><div class="misterioT"><small>Pista '+e.n+' de 10</small><div class="silueta" aria-label="Identidad oculta"></div><h2>+'+(11-e.n)+' pts</h2></div><ol>'+Array.from({length:10},(_,k)=>'<li value="'+(k+1)+'" class="'+(k===e.n-1?'nuevaT':k>=e.n?'ocultaT':'')+'">'+esc(e.pistas[k]||String(k+1))+'</li>').join('')+'</ol></div>'
   h+='<div class="filaTodos">'+palabras+'</div><p>Un solo intento. Si fallás perdés 3 puntos.</p>'
   for(const i of e.orden)if(e.vidas[i]){
    h+='<div class="respuestaT">'+n(i)+(e.pasan.includes(i)?' · pasó':'')+((casa||yo===i)?btn('paso','PASAR',i,'',e.pasan.includes(i))+(casa?btn('elegir','Responder',i):'')+((!casa||local===i)?formulario('acierto',i,'Español o inglés'):''):'')+'</div>'
   }
   return bloque(h)
  }
  if(p==='bomba')h+='<div class="retoT"><div class="bombaTodos" data-duracion="'+(e.fin-e.inicio)+'">'+cuenta(e.fin)+'</div><h1>'+esc(e.letras.toUpperCase())+'</h1></div><small>Turno '+(e.uso||1)+' de 3 con estas letras</small>'
  else h+='<div class="filaTodos">'+palabras+'</div>'
  return bloque(h+turno(e.turno,'Turno de')+((casa||yo===e.turno)?formulario(p,e.turno,'Una palabra'):''))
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
   if(ev.target.matches?.('.arteMina img'))ev.target.remove()
   if(ev.target.matches?.('img.retratoTodos'))ev.target.outerHTML='<div class="silueta reservaTodos" role="img" aria-label="Imagen no disponible"></div>'
  },true)
  root.addEventListener('click',ev=>{
   const b=ev.target.closest('button[data-tct]')
   if(b&&root.contains(b)&&!b.disabled){
    if(b.dataset.tct==='casilla'&&ev.detail>1)return
    evento(b,Number(b.dataset.v))
   }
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
