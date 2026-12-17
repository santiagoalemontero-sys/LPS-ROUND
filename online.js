'use strict'
const $=s=>document.querySelector(s)
const main=$('main'), aviso=t=>$('#aviso').textContent=t||''
const url=new URL(location.href)
const codigo=(url.searchParams.get('sala')||'').trim().toUpperCase()
const modosRed=['Aproximación','Quién es Quién','Último en Pie','Mentiroso']
const socket=typeof io==='function'?io({transports:['websocket']}):null
let s,delta=0,ocupado=false,activo=false
const btn=(tipo,label,v='',estilo='')=>'<button type="button" class="'+estilo+'" data-tipo="'+tipo+'" data-valor="'+esc(v)+'">'+esc(label)+'</button>'
const n=i=>esc(s.jugadores[i]?.nombre||'—')
const nombreSala=cod=>'lps-online-'+cod
function entrada(){
  main.innerHTML=`<section class="inicio"><small>Multijugador online · 2 a 6 personas</small>
    <h1>LPS <em>Round</em></h1><section class="panel"><h2>Tu perfil</h2>
    <form id="perfil"><div class="elegir"><span id="avatar"></span>
    <input name="nombre" aria-label="Nombre" placeholder="Tu nombre" maxlength="20" required autocomplete="nickname">
    <select name="figura" aria-label="Avatar">${personajes.map((p,i)=>'<option value="'+i+'">'+p+'</option>').join('')}</select>
    <select name="paleta" aria-label="Color">${paletas.map(([p],i)=>'<option value="'+i+'">'+p+'</option>').join('')}</select></div>
    <div class="elegir"><input name="codigo" aria-label="Código" maxlength="8" placeholder="Código de sala" autocomplete="off" value="${esc(codigo)}">
    <button value="unir" class="primario">Unirme</button></div>
    <button value="crear">Crear sala privada</button></form>
    <p>Compartí solo el enlace de invitación. Cada persona juega desde su dispositivo.</p></section></section>`
  const f=$('#perfil')
  f.elements.paleta.value=Math.floor(Math.random()*paletas.length)
  f.onchange=()=>$('#avatar').innerHTML=avatar(0,{figura:+f.elements.figura.value,paleta:+f.elements.paleta.value})
  f.onchange()
}
function pedir(evento,datos,hecho){
  if(!socket?.connected)return aviso('Sin conexión con el servidor')
  if(ocupado)return
  ocupado=true
  socket.timeout(8000).emit(evento,datos,(err,r)=>{
    ocupado=false
    if(err){aviso('No se recibió confirmación. Reconectando…');socket.disconnect().connect();return}
    if(r.error){aviso(r.error);if(evento==='entrar'){activo=false;entrada()}return}
    aviso('')
    hecho?.(r)
  })
}
function entrar(datos){
  pedir('entrar',datos,r=>{
    activo=true
    url.searchParams.set('sala',r.codigo)
    history.replaceState(null,'',url)
    try{sessionStorage.setItem(nombreSala(r.codigo),r.token)}catch{aviso('El navegador bloqueó la recuperación al recargar')}
    socket.authLocal=r
  })
}
function sincronizar(){
  if(!socket?.connected)return
  const t=Date.now()
  socket.timeout(5000).emit('reloj',(err,servidor)=>{if(!err)delta=servidor-(Date.now()+t)/2})
}
function formato(fin){
  const t=Math.max(0,Math.ceil((fin-Date.now()-delta)/1000))
  return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
}
function tick(){
  if($('#salaTiempo'))$('#salaTiempo').textContent=formato(s.finSala)
  if($('#tiempoRed'))$('#tiempoRed').textContent=formato(s.fin)
}
function campo(tipo,boton,ayuda,num=false,max=100){
  return '<form data-accion="'+tipo+'"><input required name="valor" autocomplete="off" aria-label="'+ayuda+'" placeholder="'+ayuda+'" maxlength="'+max+'" '+(num?'inputmode="numeric" pattern="[0-9]{1,5}"':'')+'><button class="primario">'+boton+'</button></form>'
}
function resultado(r){
  if(!r)return ''
  let h='<article class="ronda"><small>'+esc(r.tema)+'</small><h3>'+esc(r.pregunta)+'</h3>'
  if(r.ganador!==undefined)h+='<b>'+(r.ganador===null?'Empate':r.ganador<0?(r.tiempo?'Tiempo agotado':'Respuesta incorrecta'):'Ganó '+n(r.ganador))+'</b>'
  if(r.correcta!==undefined)h+='<p>Correcta · <b>'+esc(r.correcta)+'</b></p>'
  if(r.explicacion)h+='<p>'+esc(r.explicacion)+'</p>'
  if(r.imagen)h+='<img class="fotoRed" alt="'+esc(r.etiqueta)+'" src="galeria/'+esc(r.imagen)+'">'
  if(r.valores)h+=r.ids.map((id,k)=>'<p>'+n(id)+' · '+(r.valores[k]===null?'Sin respuesta':r.valores[k]+' · Diferencia '+r.diferencias[k])+'</p>').join('')
  if(r.secretos)h+=r.ids.map((id,k)=>'<p>'+n(id)+' · '+esc(r.secretos[k])+'</p>').join('')
  if(r.usados)h+='<p>'+r.usados.map(esc).join(' · ')+'</p>'
  if(r.motivo||r.consigna)h+='<p>'+esc(r.motivo||r.consigna)+'</p>'
  return h+'</article>'
}
function charla(){
  return '<div class="charla">'+s.mensajes.map(x=>'<p><b>'+n(x.i)+'</b> '+esc(x.texto)+'</p>').join('')+'</div>'+
    (s.ids.includes(s.yo)?campo('mensaje','Enviar','Mensaje público del duelo',false,180):'')
}
function panel(){
  const propio=s.turno===s.yo,host=s.host===s.yo,participa=s.ids?.includes(s.yo)
  const espera='<p>Esperando a '+n(s.turno)+'…</p>'
  const volver=s.finalistas?'':btn('cancelar','Volver')
  const iniciar=host&&s.jugadores.length>=2&&s.jugadores.every(j=>j.conectado)?btn('iniciar','Iniciar partida','','primario'):'<p>Esperando a que el anfitrión reúna al grupo e inicie la partida.</p>'
  const grupo=a=>'<div class="grupo">'+a.join('')+'</div>'
  switch(s.fase){
    case 'sala':return '<small>Sala privada</small><div class="codigo">'+s.codigo+'</div><p>Compartí el código o enviá este enlace</p><input id="enlace" aria-label="Invitación" readonly value="'+esc(url.href)+'">'+btn('copiar','Copiar enlace')+'<p>'+s.jugadores.length+' / 6 · Anfitrión '+n(s.host)+'</p>'+iniciar
    case 'mesa':return (propio?'<h2>Es tu turno</h2>'+btn('tirar','⚄ Tirar dado','','primario')+btn('ataque','⚡ Atacar'):espera)+(host?'<p>'+btn('finalizar','Finalizar partida')+'</p>':'')
    case 'rival':return '<h2>Elegir rival</h2>'+(propio?s.jugadores.map((p,i)=>i!==s.yo&&p.conectado?btn('rival',p.nombre,i):'').join('')+volver:espera)
    case 'modalidad':return '<h2>Elegir duelo</h2>'+(propio?grupo(modosRed.map((t,i)=>s.modos[i]?btn('modo',t,i):''))+(!s.modos[3]?'<p>Mentiroso requiere un tercer jugador conectado.</p>':'')+volver:espera)
    case 'dadoAtaque':return propio?btn('dado','⚄ Tirar dado de ataque','','primario')+volver:espera
    case 'temas':return '<h2>Elegir tema</h2>'+grupo(s.temas.map((t,i)=>'<button data-tipo="tema" data-valor="'+i+'" '+(propio?'':'disabled')+'>'+esc(t)+'</button>'))
    case 'pregunta':return (s.pista?'<p>Pista · '+esc(s.pista)+'</p>':'')+
      (s.opciones?grupo(s.opciones.map(x=>propio?btn('opcion',x,x):'<article>'+esc(x)+'</article>')):propio?campo('responder','Confirmar','Tu respuesta',false,250):espera)+
      (propio?'<p>'+['Pista','Doble','Triple','50/50'].map((x,i)=>s.poderes[i%3]&&(i!==3||s.opciones)?btn('poder',x+' · '+s.stock[i%3],i):'').join('')+'</p>':'')
    case 'numero':return (participa?(s.enviado?'<p>Respuesta guardada. Esperando al rival.</p>':campo('numero','Confirmar','Entero de 0 a 99999',true,5)):'<p>Respuestas ocultas hasta el cierre.</p>')+(s.anterior?'<h3>Empate · Ronda anterior</h3>'+resultado(s.anterior):'')
    case 'privado':return (participa?'<small>Solo vos ves tu identidad</small><h2>'+esc(s.identidad)+'</h2>'+(s.retrato?'<img class="fotoRed" alt="" src="galeria/'+esc(s.retrato)+'">':'')+'<p>Intentos restantes · '+s.intentos+'</p>'+(s.intentos?campo('adivinar','Adivinar','Personaje del rival'):'<p>Sin intentos. Esperando a tu rival.</p>'):'<p>Identidades privadas</p>')+charla()
    case 'serie':return '<h3>Responde '+n(s.activo)+'</h3>'+(s.activo===s.yo?campo('palabra','Enviar','Sin repetir · Español o inglés'):'')+'<p>Respuestas aceptadas · '+s.usados.length+'</p><p>'+s.usados.map(esc).join(' · ')+'</p>'
    case 'mentiroso':return '<p>Árbitro · '+(s.arbitro<0?'Buscando reemplazo…':n(s.arbitro))+'</p><h2>'+esc(s.consigna||'Consigna libre')+'</h2>'+(propio?campo('consigna','Publicar','Escribí la consigna',false,180):'')+(s.arbitro===s.yo?s.ids.map(i=>btn('fallo','Ganó '+s.jugadores[i].nombre,i)).join(''):'')+charla()
    case 'resultado':return resultado(s.resultado)+'<p>'+esc(s.historial[0])+'</p>'+(propio?btn('pasar','Siguiente turno','','primario'):espera)
    case 'fin':return '<h2>🏆 '+n(s.rey)+'</h2>'+s.estadisticas.slice().sort((a,b)=>b.score-a.score).map(p=>'<p>'+n(p.i)+' · '+p.score+' pts · '+(p.bien-p.gana)+' aciertos · '+p.gana+' duelos ganados</p>').join('')+iniciar
  }
}
function dibujar(nuevo){
  url.searchParams.set('sala',nuevo.codigo)
  const igual=s?.epoca===nuevo.epoca
  const campos=igual?[...main.querySelectorAll('form[data-accion] input')].map(el=>[el.form.dataset.accion,el.value,el===document.activeElement]):[]
  if(!igual)aviso('')
  s=nuevo
  const gente=s.jugadores.map((p,i)=>'<article class="'+(i===s.turno?'turno ':'')+(p.conectado?'':'ausente')+'" style="--jugador:'+paletas[p.perfil.paleta][1]+'">'+avatar(i,p.perfil)+'<div>'+n(i)+(i===s.yo?' (vos)':'')+(s.host===i?' ♛':'')+'<br>'+(p.conectado?s.fase==='sala'?'En línea':p.score+' pts':'Desconectado · '+p.score+' pts')+'</div></article>').join('')
  const c=s.carta
  const tiempos=s.fase==='sala'||s.fase==='fin'?'':'<div class="tiempos">'+(s.finSala?'Sala <b id="salaTiempo"></b> · ':'Desempate final · ')+n(s.turno)+(s.rival!=null?' vs. '+n(s.rival):' juega')+(s.fin?' · <strong id="tiempoRed"></strong>':'')+'</div>'
  const cabecera=c&&s.fase!=='resultado'?'<div class="temaRed" style="--fondo:url(&quot;'+esc(c.fondo)+'&quot;)"><small>'+esc(c.tema)+' · '+c.nivel+(s.finalistas?'':' · +'+c.puntos+' pts')+'</small><h2>'+esc(c.q)+'</h2></div>':''
  main.innerHTML=tiempos+'<div class="gente">'+gente+'</div><section class="panel">'+(s.modo&&s.fase!=='fin'?'<small>'+esc(s.modo)+(s.ataque&&!s.finalistas?' · +'+(s.ataque===2?5:10)+' / −15 pts':'')+(s.ids&&!s.ids.includes(s.yo)&&s.arbitro!==s.yo?' · Espectador':'')+'</small>':'')+cabecera+panel()+'</section>'+
    (s.resultado?.final?resultado(s.resultado):'')+(s.historial?'<details><summary>Sala '+s.codigo+' · '+s.turnos+' turnos · '+s.cantidad+' preguntas</summary>'+s.historial.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':'')
  for(const [tipo,v,foco] of campos){
    const el=$('form[data-accion="'+tipo+'"] input')
    if(el){el.value=v;if(foco)el.focus({preventScroll:true})}
  }
  if($('.charla'))$('.charla').scrollTop=$('.charla').scrollHeight
  tick()
}
function jugar(tipo,valor){
  if(!activo||!s)return aviso('Esperando reconexión')
  pedir('accion',{tipo,valor,epoca:s.epoca,seq:s.seq},()=>{
    const input=$('form[data-accion="'+tipo+'"] input')
    if(input)input.value=''
  })
}
main.onsubmit=e=>{
  e.preventDefault()
  const f=e.target,v=Object.fromEntries(new FormData(f))
  if(f.id==='perfil'){
    const crear=e.submitter?.value==='crear'
    if(!crear&&!v.codigo.trim())return aviso('Ingresá un código de sala')
    entrar({crear,codigo:v.codigo.trim().toUpperCase(),nombre:v.nombre.trim(),figura:+v.figura,paleta:+v.paleta})
  }else jugar(f.dataset.accion,f.dataset.accion==='numero'?Number(v.valor):v.valor.trim())
}
main.onclick=async e=>{
  const b=e.target.closest('button[data-tipo]')
  if(!b)return
  const {tipo,valor}=b.dataset
  if(tipo==='copiar'){
    try{await navigator.clipboard.writeText(url.href);aviso('Enlace copiado')}
    catch{$('#enlace').select();aviso('Copiá el enlace seleccionado')}
    return
  }
  if(tipo==='finalizar'&&!confirm('¿Finalizar para toda la sala?'))return
  if(tipo==='opcion')jugar('responder',valor)
  else jugar(tipo,valor===''?null:Number(valor))
}
entrada()
if(!socket){
  $('#conexion').textContent='Sin servidor'
  aviso('El modo online necesita la URL del servidor de LPS Round. Podés jugar offline desde el menú.')
}else{
  socket.on('connect',()=>{
    $('#conexion').textContent='En línea'
    aviso('')
    sincronizar()
    let sesion=socket.authLocal
    if(!sesion&&codigo){
      try{const token=sessionStorage.getItem(nombreSala(codigo));if(token)sesion={codigo,token}}catch{}
    }
    if(sesion)entrar(sesion)
    else main.querySelectorAll('button').forEach(b=>b.disabled=false)
  })
  socket.on('estado',dibujar)
  socket.on('disconnect',razon=>{
    activo=false;ocupado=false
    $('#conexion').textContent='Sin conexión'
    aviso(razon==='io server disconnect'?'Sesión abierta en otra pestaña':'Reconectando con la sala…')
    if(s?.fase==='privado')main.innerHTML='<p>Identidad oculta hasta reconectar.</p>'
    main.querySelectorAll('button').forEach(b=>b.disabled=true)
  })
  socket.on('connect_error',()=>aviso('No hay conexión. Reintentando…'))
  setInterval(tick,200)
  setInterval(sincronizar,15000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sincronizar()})
}
