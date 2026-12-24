'use strict'
const $=s=>document.querySelector(s)
const main=$('main'), aviso=t=>$('#aviso').textContent=t||''
const url=new URL(location.href)
function codigoSala(valor){
  let texto=valor.trim()
  if(/^https?:/i.test(texto)){
    try{texto=new URL(texto).searchParams.get('sala')||''}catch{return ''}
  }
  const id=texto.replace(/[\s-]/g,'').toUpperCase()
  return /^[A-HJ-NP-Z2-9]{8}$/.test(id)?id:''
}
let codigo=codigoSala(url.searchParams.get('sala')||'')
let respaldoLocal
function recibirRespaldo(datos){
  respaldoLocal=datos
  try{
    const k=nombreSala(datos.codigo)+'-copia'
    if(datos.copia)sessionStorage.setItem(k,datos.copia)
    else sessionStorage.removeItem(k)
  }catch{}
}
function falloEntrada(datos,r){
  activo=false
  if(r.motivo==='ausente'){
    const clave=nombreSala(datos.codigo)
    try{sessionStorage.removeItem(clave);sessionStorage.removeItem(clave+'-copia')}catch{}
    respaldoLocal=null
    socket.authLocal=null
    codigo=''
    url.searchParams.delete('sala')
    history.replaceState(null,'',url)
  }
  if(!$('#perfil')){
    const anterior=s?.jugadores[s.yo]
    s=null
    entrada()
    if(anterior){
      const f=$('#perfil')
      f.elements.nombre.value=anterior.nombre
      f.elements.paleta.value=anterior.perfil.paleta
      f.elements.figura.value=anterior.perfil.figura
      f.elements.paleta.dispatchEvent(new Event('change'))
    }
  }
  const campo=$('#perfil').elements.codigo
  campo.focus()
  campo.select()
}
const portadas={}
const modosRed=['Aproximación','Quién es Quién','Último en Pie','Mentiroso']
const socket=typeof io==='function'?io({transports:['websocket']}):null
let s,delta=0,ocupado=false,activo=false
const btn=(tipo,label,v='',estilo='')=>'<button type="button" class="'+estilo+'" data-tipo="'+tipo+'" data-valor="'+esc(v)+'">'+esc(label)+'</button>'
const n=i=>esc(s.jugadores[i]?.nombre||'—')
const nombreSala=cod=>'lps-online-'+cod
function entrada(){
  main.dataset.fase='perfil'
  main.innerHTML=`<section class="acceso"><small>Online · 2 a 6 jugadores</small><h1>LPS <em>Round</em></h1>
   <form id="perfil"><section class="panel identidad">
    <div class="vistaPerfil"><span id="avatar"></span><div><small>Tu perfil</small><h2 id="resumen"></h2></div></div>
    <input name="nombre" aria-label="Nombre" placeholder="Tu nombre" maxlength="20" required autocomplete="nickname">
    <div class="atributo"><label for="figura">Avatar</label><select id="figura" name="figura">${personajes.map((p,i)=>'<option value="'+i+'">'+p+'</option>').join('')}</select></div>
    <div class="figuras"></div>
    <div class="atributo"><label for="paleta">Color</label><select id="paleta" name="paleta">${paletas.map(([p],i)=>'<option value="'+i+'">'+p+'</option>').join('')}</select></div>
    <div class="tintas"></div>
   </section>
   <section class="panel partida"><small>Partida privada</small><h2>Jugá con tu grupo</h2>
    <p>Creá una sala y compartí el enlace con tus amigos.</p>
    <button value="crear" class="primario">Crear sala privada</button>
    <div class="separador">o ingresá con código</div>
    <input name="codigo" aria-label="Código" maxlength="512" placeholder="Código o enlace" autocomplete="off" value="${esc(codigo)}">
    <button value="unir">Unirme</button>
   </section></form></section>`
  const f=$('#perfil')
  f.elements.codigo.addEventListener('input',e=>{
    const id=codigoSala(e.target.value)
    if(id)e.target.value=id
  })
  f.elements.paleta.value=Math.floor(Math.random()*paletas.length)
  function actualizar(){
    const figura=+f.elements.figura.value,paleta=+f.elements.paleta.value
    f.style.setProperty('--perfil',paletas[paleta][1])
    $('#avatar').innerHTML=avatar(0,{figura,paleta})
    $('#resumen').textContent=personajes[figura]+' · '+paletas[paleta][0]
    const boton=(tipo,i,nombre,contenido,actual)=>'<button type="button" data-campo="'+tipo+'" data-i="'+i+'" aria-label="'+esc(nombre)+'" title="'+esc(nombre)+'" aria-pressed="'+(i===actual)+'">'+contenido+'</button>'
    $('.figuras').innerHTML=personajes.map((p,i)=>boton('figura',i,p,avatar(0,{figura:i,paleta}),figura)).join('')
    $('.tintas').innerHTML=paletas.map(([p,a,b],i)=>boton('paleta',i,p,'<i style="background:linear-gradient(125deg,'+a+','+b+')"></i>',paleta)).join('')
  }
  f.addEventListener('click',e=>{
    const b=e.target.closest('[data-campo]')
    if(!b)return
    const {campo,i}=b.dataset
    f.elements[campo].value=i
    actualizar()
    f.querySelector('[data-campo="'+campo+'"][data-i="'+i+'"]').focus({preventScroll:true})
    tocar('marca')
  })
  f.onchange=e=>{if(e.target.tagName==='SELECT')actualizar()}
  f.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&e.target.tagName==='INPUT'){
      e.preventDefault()
      f.requestSubmit(f.querySelector(f.elements.codigo.value.trim()?'[value="unir"]':'[value="crear"]'))
    }
  })
  actualizar()
}
function pedir(evento,datos,hecho){
  if(!socket?.connected)return aviso('Sin conexión con el servidor')
  if(ocupado)return
  ocupado=true
  socket.timeout(8000).emit(evento,datos,(err,r)=>{
    ocupado=false
    if(err){aviso('No se recibió confirmación. Reconectando…');socket.disconnect().connect();return}
    if(r.error){aviso(r.error);if(evento==='entrar')falloEntrada(datos,r);return}
    aviso('')
    hecho?.(r)
  })
}
// El banco local comparte sólo identificadores con las salas. Nunca se envían respuestas.
const historialRed='lps-round-dados-v1-historia'
function previasRed(id){
 try{
  const h=JSON.parse(localStorage.getItem(historialRed)||'{}')
  const previas=Array.isArray(h.preguntas)?h.preguntas.filter(x=>typeof x==='string'&&/^[0-3]-[0-9]{1,5}$/.test(x)):[]
  if(id&&!previas.includes(id)){
   if(!h.preguntas)h.brawlhalla={preguntasAnteriores:[],variantesAnteriores:[],manualAnterior:false}
   h.preguntas=[...previas,id]
   localStorage.setItem(historialRed,JSON.stringify(h))
  }
  return previas
 }catch{return []}
}
function entrar(datos){
  if(!datos.token)datos={...datos,previas:previasRed()}
  if(datos.token){
    let copia=respaldoLocal?.codigo===datos.codigo?respaldoLocal.copia:null
    try{copia??=sessionStorage.getItem(nombreSala(datos.codigo)+'-copia')}catch{}
    datos={...datos,copia}
  }
  pedir('entrar',datos,r=>{
    codigo=r.codigo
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
  PantallaTodos.reloj(Date.now()+delta)
  const barra=$('#relojPregunta')
  if(barra){
    const segundos=Math.max(0,(s.fin-Date.now()-delta)/1000)
    barra.style.setProperty('--restante',Math.min(1,segundos/(s.fase==='serie'?25:20)))
    barra.classList.toggle('alerta',segundos<=5)
    barra.querySelector('b').textContent=Math.ceil(segundos)+' s'
  }
  if($('#salaTiempo'))$('#salaTiempo').textContent=formato(s.evento?(s.finSala+Date.now()+delta)/2:s.finSala)
  if($('#tiempoRed'))$('#tiempoRed').textContent=formato(s.fin)
}
function campo(tipo,boton,ayuda,num=false,max=100){
  return '<form data-accion="'+tipo+'"><input required name="valor" autocomplete="off" aria-label="'+ayuda+'" placeholder="'+ayuda+'" maxlength="'+max+'" '+(num?'inputmode="numeric" pattern="[0-9]{1,5}"':'')+'><button class="primario">'+boton+'</button>'+(tipo==='palabra'?'<button value="proponer">Proponer al rival</button>':'')+'</form>'
}
function resultado(r){
  if(!r)return ''
  let h='<article class="ronda"><small>'+esc(r.tema)+'</small>'+(r.secretos?'':'<h3>'+esc(r.pregunta)+'</h3>')
  if(r.ganador!==undefined)h+='<b>'+(r.ganador===null?'Empate':r.ganador<0?(r.tiempo?'Tiempo agotado':'Respuesta incorrecta'):'Ganó '+n(r.ganador))+'</b>'
  if(r.autor!==undefined)h+='<div class="comparacion">'+compararRespuesta(r.enviada,r.correcta,r.variante,r.autor===s.yo?'Tu respuesta':'Respuesta de '+s.jugadores[r.autor].nombre)+'</div>'
  else if(r.correcta!==undefined)h+='<p>Correcta · <b>'+esc(r.correcta)+'</b></p>'
  if(r.explicacion)h+='<p>'+esc(r.explicacion)+'</p>'
  if(r.imagen)h+='<img class="fotoRed" alt="'+esc(r.etiqueta)+'" src="galeria/'+esc(r.imagen)+'">'
  if(r.valores)h+=r.ids.map((id,k)=>'<p>'+n(id)+' · '+(r.valores[k]===null?'Sin respuesta':r.valores[k]+' · Diferencia '+r.diferencias[k])+'</p>').join('')
  if(r.misIntentos){
    const rival=r.secretos[1-r.ids.indexOf(s.yo)]
    h+='<div class="comparacion">'+compararRespuesta(r.misIntentos.join(' · ')||null,rival,r.ganador===s.yo&&r.misIntentos.at(-1)?.toLowerCase()!==rival.toLowerCase(),'Tus intentos')+'</div>'
  }
  if(r.secretos)h+=r.ids.map((id,k)=>'<p>'+n(id)+' · '+esc(r.secretos[k])+'</p>').join('')
  if(r.agotadas)h+='<p>Empate · Se dijeron las '+r.usados.length+' respuestas posibles.</p>'
  if(r.usados)h+='<p>'+r.usados.map(esc).join(' · ')+'</p>'
  if(r.motivo||r.consigna)h+='<p>'+esc(r.motivo||r.consigna)+'</p>'
  return h+'</article>'
}
function charla(){
  return '<div class="charla">'+s.mensajes.map(x=>'<p><b>'+n(x.i)+'</b> '+esc(x.texto)+'</p>').join('')+'</div>'+
    (s.ids.includes(s.yo)?campo('mensaje','Enviar','Mensaje público del duelo',false,180):'')
}
const dadoRed=ataque=>{
  const {caras,niveles,puntos}=s.dado
  return '<button class="dado'+(ataque?' rojo':'')+'" data-tipo="'+(ataque?'dado':'tirar')+'" data-valor="" '+(s.yo===s.turno?'':'disabled')+'>'+interiorDado(ataque,caras,niveles,puntos)+'</button>'
}
function tablero(){
  if(s.fase==='sala')return ''
  const orden=s.jugadores.map((p,i)=>({...p,i})).sort((a,b)=>b.score-a.score)
  const fichas=orden.map(({i,perfil,score,stock,conectado},k)=>
    '<article data-jugador="'+i+'" style="--c:'+paletas[perfil.paleta][1]+'" class="'+(i===s.turno?'turno ':'')+(conectado?'':'ausente')+'">'+
    '<small>'+(score===orden[0].score?'♛ Líder':(k+1)+'º')+(i===s.turno?' · TURNO':'')+(i===s.yo?' · Vos':'')+'</small>'+
    '<h3>'+avatar(i,perfil)+n(i)+'</h3><strong>'+score+' pts</strong><div>'+
    (conectado?'💡 '+stock[0]+'　×2 '+stock[1]+'　×3 '+stock[2]:'Desconectado')+'</div></article>').join('')
  const usadas=s.total-s.restan
  return '<div class="grid jugadores" style="--n:'+orden.length+'">'+fichas+'</div>'+
    '<div class="avance"><span>Turnos · '+s.turnos+'</span><i><b style="width:'+100*usadas/s.total+'%"></b></i><span>Ciclo '+s.ciclo+' · '+usadas+' / '+s.total+' preguntas</span></div>'
}
const descripciones=['Dos números secretos · 20 s','Identidades privadas · 3 intentos','Por turnos · 25 s sin repetir','Consigna libre · Decide un árbitro']
let pendiente
function recibir(nuevo){
  if(nuevo.refPregunta)previasRed(nuevo.refPregunta)
  if(!s)delta=nuevo.ahora-Date.now()
  const b=$('.dado')
  const d=nuevo.fase==='pregunta'?nuevo.carta.d:nuevo.fase==='temas'?nuevo.ataque:null
  if(pendiente&&pendiente.epoca===nuevo.epoca){pendiente=nuevo;return}
  pendiente=null
  if(!b||d==null||!s?.dado||matchMedia('(prefers-reduced-motion: reduce)').matches)return dibujar(nuevo)
  pendiente=nuevo
  tocar(nuevo.fase==='temas'?'ataque':'carta')
  b.classList.add('girando')
  main.querySelectorAll('button').forEach(x=>x.disabled=true)
  animarDado(b,d,s.dado.niveles,s.dado.puntos,()=>pendiente?.epoca===nuevo.epoca,()=>{
    const estado=pendiente
    pendiente=null
    dibujar(estado)
  })
}
function panel(){
  const propio=s.turno===s.yo,host=s.host===s.yo,participa=s.ids?.includes(s.yo)
  const espera='<p>Esperando a '+n(s.turno)+'…</p>'
  const volver=s.finalistas?'':btn('cancelar','Volver')
  const iniciar=host&&s.jugadores.length>=2&&s.jugadores.every(j=>j.conectado)?btn('iniciar','Iniciar partida','','primario'):'<p>Esperando a que el anfitrión reúna al grupo e inicie la partida.</p>'
  const grupo=a=>'<div class="grupo">'+a.join('')+'</div>'
  switch(s.fase){
    case 'sala':return '<small>Sala privada</small><div class="codigo">'+s.codigo+'</div><p>Compartí el código o enviá este enlace</p><input id="enlace" aria-label="Invitación" readonly value="'+esc(url.href)+'">'+btn('copiar','Copiar enlace')+'<p>'+s.jugadores.length+' / 6 · Anfitrión '+n(s.host)+'</p>'+iniciar
    case 'mesa':return '<small>Turno '+(s.turnos+1)+'</small><h2>'+n(s.turno)+(propio?', te toca':' está jugando')+'</h2>'+dadoRed(false)+(propio?'<p>'+btn('ataque','⚡ Atacar','','atacar')+'</p><small>Solo duelos</small>':espera)+(host?'<p>'+btn('finalizar','Finalizar partida')+'</p>':'')
    case 'rival':return '<h2>¿A quién atacás?</h2><div class="rivales">'+s.jugadores.map((p,i)=>i!==s.turno&&p.conectado?'<button data-tipo="rival" data-valor="'+i+'" '+(propio?'':'disabled')+'>'+avatar(i,p.perfil)+n(i)+'</button>':'').join('')+'</div>'+(propio?volver:espera)
    case 'modalidad':return '<h2>Elegí el duelo</h2><div class="modos">'+modosRed.map((t,i)=>'<button data-tipo="modo" data-valor="'+i+'" '+(propio&&s.modos[i]?'':'disabled')+'><strong>'+t+'</strong><span>'+descripciones[i]+'</span></button>').join('')+'</div>'+(!s.modos[3]?'<p>Mentiroso requiere un tercer jugador conectado.</p>':'')+(propio?volver:espera)
    case 'dadoAtaque':return '<h2>'+esc(s.modo)+'</h2>'+dadoRed(true)+'<p>Si ganás, sumás 5 o 10 puntos. Solo perdés 15 si te gana tu rival. Empatar vale cero.</p>'+(propio?volver:espera)
    case 'temas':return '<h2>Elegí el juego</h2><div class="grid mazos">'+s.temas.map((t,i)=>'<button data-tipo="tema" data-valor="'+i+'" '+(propio?'':'disabled')+'><img loading="lazy" alt="" src="'+esc(portadas[s.fondos[i]]||s.fondos[i])+'">'+esc(t)+'</button>').join('')+'</div>'
    case 'pregunta':return (s.pista?'<p class="pista">💡 '+esc(s.pista)+'</p>':'')+
      (s.opciones?grupo(s.opciones.map(x=>propio?btn('opcion',x,x):'<article>'+esc(x)+'</article>')):propio?campo('responder','Confirmar','Español o inglés',false,250):espera)+
      (propio?'<div class="poderes">'+['Pista','Doble','Triple','50/50'].map((x,i)=>s.poderes[i%3]&&(i!==3||s.opciones)?btn('poder',x+' · '+s.stock[i%3],i):'').join('')+'</div>':'')
    case 'numero':return (participa?(s.enviado?'<p class="guardada">✓ Respuesta guardada. Esperando al rival.</p>':campo('numero','Confirmar','Entero de 0 a 99999',true,5)):'<p>Respuestas ocultas hasta el cierre.</p>')+(s.anterior?'<h3>Empate · Ronda anterior</h3>'+resultado(s.anterior):'')
    case 'privado':return (participa?'<small>Solo vos ves tu identidad</small><h2>'+esc(s.identidad)+'</h2>'+(s.retrato?'<img class="fotoRed" alt="" src="galeria/'+esc(s.retrato)+'">':'')+'<p class="vidas">Intentos restantes · '+s.intentos+' <span aria-hidden="true">'+'◆'.repeat(s.intentos)+'◇'.repeat(3-s.intentos)+'</span></p>'+(s.intentos?campo('adivinar','Adivinar','Personaje del rival'):'<p>Sin intentos. Esperando a tu rival.</p>'):'<p>Identidades privadas</p>')+charla()
    case 'serie':{
      const quedan=s.totalRespuestas-s.usados.length
      let h='<h3>Responde '+n(s.activo)+'</h3>'
      if(s.activo===s.yo)h+=campo('palabra','Enviar','Sin repetir · Español o inglés')
      if(s.propuesta){
        h+='<p>Fuera de la lista · '+esc(s.propuesta.nombre)+'</p>'
        h+=s.activo===s.yo?'<p>El reloj sigue. Podés probar otra respuesta.</p>':btn('aceptarExtra','Aceptar como válida',s.propuesta.id)
      }
      return h+'<p>'+s.usados.length+' de '+s.totalRespuestas+' respuestas registradas · '+(quedan===1?'Queda 1':'Quedan '+quedan)+'</p><div class="palabras">'+s.usados.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>'
    }
    case 'mentiroso':return '<p class="arbitro">Árbitro · '+(s.arbitro<0?'Buscando reemplazo…':n(s.arbitro))+'</p><h2>'+esc(s.consigna||'Consigna libre')+'</h2>'+(propio?campo('consigna','Publicar','Escribí la consigna',false,180):'')+(s.arbitro===s.yo?s.ids.map(i=>btn('fallo','Ganó '+s.jugadores[i].nombre,i)).join(''):'')+charla()
    case 'todos':return PantallaTodos.vista(s.evento,s.jugadores,s.yo,Date.now()+delta)
    case 'resultado':return resultado(s.resultado)+'<p>'+esc(s.historial[0])+'</p>'+(s.auto?'<p>Siguiente turno en '+PantallaTodos.cuenta(s.auto)+'</p>':'')+(propio?btn('pasar','Siguiente Turno','','primario'):s.auto?'':espera)
    case 'fin':return '<h2>🏆 '+n(s.rey)+'</h2>'+s.estadisticas.slice().sort((a,b)=>b.score-a.score).map(p=>'<p>'+n(p.i)+' · '+p.score+' pts · '+(p.bien-p.gana)+' aciertos · '+p.gana+' duelos ganados</p>').join('')+iniciar
  }
}
function efectosRed(prev){
  if(!prev||prev.codigo!==s.codigo||s.epoca===prev.epoca)return
  if(s.fase==='fin'){tocar('victoria');festejar(50);return}
  if(s.fase==='resultado'){
    const ganador=s.resultado?.ganador
    tocar(ganador===null?'empate':ganador<0?'mal':'bien')
    s.jugadores.forEach((p,i)=>{
      const antes=prev.jugadores[i].score,dif=p.score-antes
      if(!dif)return
      const ficha=main.querySelector('[data-jugador="'+i+'"]')
      if(dif<0&&s.ataque!=null&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        animarAtaque(ficha,antes,dif,s.turno,ganador===s.turno)
      }else{
        ficha.classList.add(dif>0?'sube':'baja')
        const etiqueta=document.createElement('span')
        etiqueta.className='delta'
        etiqueta.textContent=(dif>0?'+':'')+dif
        ficha.append(etiqueta)
      }
    })
  }else tocar(s.fase==='mesa'?(prev.fase==='sala'?'inicio':'turno'):s.fase==='pregunta'?'carta':s.fase==='temas'?'duelo':'marca')
}
function cabecera(){
  $('#audioRed').textContent=sonido?'♫ Sonido sí':'♫ Sonido no'
  $('#audioRed').setAttribute('aria-pressed',String(sonido))
}
$('#audioRed').onclick=()=>{
  const activar=!sonido
  cambiarSonido()
  if(activar&&!sonido)aviso('Este navegador no permite activar el audio.')
}
cabecera()
function dibujar(nuevo){
  url.searchParams.set('sala',nuevo.codigo)
  const igual=s?.epoca===nuevo.epoca
  const campos=igual?[...main.querySelectorAll('form[data-accion] input')].map(el=>[el.form.dataset.accion,el.value,el===document.activeElement]):[]
  if(!igual)aviso('')
  const previo=s
  s=nuevo
  main.dataset.fase=s.fase
  const gente=s.jugadores.map((p,i)=>'<article class="'+(i===s.turno?'turno ':'')+(p.conectado?'':'ausente')+'" style="--jugador:'+paletas[p.perfil.paleta][1]+'">'+avatar(i,p.perfil)+'<div>'+n(i)+(i===s.yo?' (vos)':'')+(s.host===i?' ♛':'')+'<br>'+(p.conectado?s.fase==='sala'?'En línea':p.score+' pts':'Desconectado · '+p.score+' pts')+'</div></article>').join('')
  const c=s.carta
  const tiempos=s.evento?'<div class="tiempos">Sala <b id="salaTiempo"></b></div>':s.fase==='sala'||s.fase==='fin'?'':'<div class="tiempos">'+(s.finSala?'Sala <b id="salaTiempo"></b> · ':'Desempate final · ')+n(s.turno)+(s.rival!=null?' vs. '+n(s.rival):' juega')+(s.fin?' · <strong id="tiempoRed"></strong>':'')+'</div>'
  const cabecera=c&&s.fase!=='resultado'?'<div class="paisaje temaRed"><img alt="" src="'+esc(c.fondo)+'"><div><small>'+esc(c.nivel)+(s.modo?'':' · '+esc(c.tipo))+'</small><h3 class="tema">'+esc(c.tema)+'</h3></div></div>'+(s.finalistas?'':'<small class="valor">+'+c.puntos+' pts</small>'):''
  const reloj=s.fin?'<div id="relojPregunta" role="timer"><span>Tiempo restante</span><i></i><b></b></div>':''
  const pregunta=c&&!['resultado','mentiroso','privado'].includes(s.fase)?'<h2>'+esc(c.q)+'</h2>':''
  main.innerHTML=tiempos+(s.evento?'':s.fase==='sala'?'<div class="gente">'+gente+'</div>':tablero())+'<section class="panel '+(igual?'':'entra ')+(c?'d'+c.d:'')+'">'+cabecera+(s.modo&&!['fin','dadoAtaque'].includes(s.fase)?'<small>'+esc(s.modo)+(s.ataque&&!s.finalistas?' · +'+(s.ataque===2?5:10)+' / −15 pts':'')+(s.ids&&!s.ids.includes(s.yo)&&s.arbitro!==s.yo?' · Espectador':'')+'</small>':'')+(s.ids&&s.fase!=='resultado'?versus(s.ids,s.jugadores,s.activo):'')+reloj+pregunta+panel()+'</section>'+
    (s.resultado?.final?resultado(s.resultado):'')+(s.historial?'<details><summary>Sala '+s.codigo+' · '+s.turnos+' turnos · '+s.cantidad+' preguntas</summary>'+s.historial.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':'')
  for(const [tipo,v,foco] of campos){
    const el=$('form[data-accion="'+tipo+'"] input')
    if(el){el.value=v;if(foco)el.focus({preventScroll:true})}
  }
  if($('.charla'))$('.charla').scrollTop=$('.charla').scrollHeight
  tick()
  if(!igual&&s.evento)main.querySelector('form[data-tct] input')?.focus({preventScroll:true})
  efectosRed(previo)
}
function jugar(tipo,valor){
  if(!activo||!s)return aviso('Esperando reconexión')
  pedir('accion',{tipo,valor,epoca:s.epoca,seq:s.seq},()=>{
    const input=$('form[data-accion="'+tipo+'"] input')
    if(input)input.value=''
  })
}
PantallaTodos.conectar(main,(accion,valor)=>jugar('todos',{accion,valor}))
main.onsubmit=e=>{
  e.preventDefault()
  const f=e.target,v=Object.fromEntries(new FormData(f))
  if(f.id==='perfil'){
    const crear=e.submitter?.value==='crear'
    if(!crear&&!codigoSala(v.codigo))return aviso('Pegá el enlace de invitación o el código de ocho caracteres')
    entrar({crear,codigo:codigoSala(v.codigo),nombre:v.nombre.trim(),figura:+v.figura,paleta:+v.paleta})
   }else jugar(f.dataset.accion==='palabra'&&e.submitter?.value==='proponer'?'proponer':f.dataset.accion,f.dataset.accion==='numero'?Number(v.valor):v.valor.trim())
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
  socket.on('respaldo',recibirRespaldo)
  socket.on('estado',recibir)
  socket.on('disconnect',razon=>{
    pendiente=null;activo=false;ocupado=false
    $('#conexion').textContent='Sin conexión'
    aviso(razon==='io server disconnect'?'Sesión abierta en otra pestaña':'Reconectando con la sala…')
    if(s?.evento||s?.fase==='privado')main.innerHTML='<p>Identidad oculta hasta reconectar.</p>'
    main.querySelectorAll('button').forEach(b=>b.disabled=true)
  })
  socket.on('connect_error',()=>aviso('No hay conexión. Reintentando…'))
  setInterval(tick,200)
  setInterval(sincronizar,15000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sincronizar()})
}
