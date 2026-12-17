const $=s=>document.querySelector(s),modal=$('dialog'),main=$('main')
let aceptar,ultimo=0,timer,intervaloSala
const clavePerfiles=clave+'-perfiles'
const perfiles=(()=>{
 let datos
 try{datos=JSON.parse(localStorage.getItem(clavePerfiles))}catch{}
 return separarPaletas(colores.map((_,i)=>perfilValido(datos?.[i])?datos[i]:perfilBase(i)))
})()
function fichaJugador(p,i){
 return '<div class="ficha" style="--c:'+paletas[p.paleta][1]+'"><button type="button" aria-label="Personalizar jugador '+(i+1)+'" onclick="personalizar('+i+')">'+avatar(i,p)+'Editar</button><label><span>Jugador 0'+(i+1)+'<input required maxlength="20" autocomplete="off" placeholder="Tu nombre" aria-label="Jugador '+(i+1)+'"></span></label></div>'
}
function personalizar(i){
 const p={...perfiles[i]}
 const activos=perfiles.slice(0,Number($('#cantidad').value))
 const ocupante=j=>activos.findIndex((otro,k)=>k!==i&&otro.paleta===j)
 modal.innerHTML='<div class="editor"><small>Jugador 0'+(i+1)+'</small><div class="muestra"></div><h3>Personaje</h3><div class="figuras"></div><h3>Paleta</h3><div class="tintas"></div><div class="acciones"><button onclick="cerrar()">Cancelar</button><button id="sortear">Al azar</button><button class="primario" id="listo">Listo</button></div></div>'
 const opciones=(grupo,lista,campo)=>lista.map((v,j)=>{
  const b=document.createElement('button')
  b.title=campo==='figura'?v:v[0]
  b.setAttribute('aria-label',b.title)
  b.onclick=()=>{p[campo]=j;actualizar()}
  $(grupo).append(b)
  return b
 })
 const figuras=opciones('.figuras',personajes,'figura'),tintas=opciones('.tintas',paletas,'paleta')
 function actualizar(){
  $('.editor').style.setProperty('--c',paletas[p.paleta][1])
  $('.muestra').innerHTML=avatar(i,p)+'<strong>'+personajes[p.figura]+' · '+paletas[p.paleta][0]+'</strong>'
  figuras.forEach((b,j)=>{
   b.innerHTML=avatar(i,{...p,figura:j})
   b.setAttribute('aria-pressed',j===p.figura)
  })
  tintas.forEach((b,j)=>{
   const otro=ocupante(j)
   b.disabled=otro>=0
   if(b.disabled){
    b.title=paletas[j][0]+' · Jugador '+(otro+1)
    b.setAttribute('aria-label',b.title)
   }
   b.innerHTML='<i style="background:linear-gradient(125deg,'+paletas[j][1]+' 55%,'+paletas[j][2]+' 55%)"></i>'
   b.setAttribute('aria-pressed',j===p.paleta)
  })
 }
 $('#sortear').onclick=()=>{
  p.figura=(p.figura+1+Math.floor(Math.random()*(personajes.length-1)))%personajes.length
  p.paleta=mezcla(paletas.map((_,j)=>j).filter(j=>j!==p.paleta&&ocupante(j)<0))[0]
  actualizar()
 }
 $('#listo').onclick=()=>{
  if(ocupante(p.paleta)>=0)return
  perfiles[i]=p
  separarPaletas(perfiles)
  document.querySelectorAll('.ficha').forEach((el,k)=>{
   el.style.setProperty('--c',paletas[perfiles[k].paleta][1])
   el.querySelector('button').innerHTML=avatar(k,perfiles[k])+'Editar'
  })
  try{localStorage.setItem(clavePerfiles,JSON.stringify(perfiles))}catch{aviso('La personalización se conservará durante esta sesión.')}
  cerrar()
 }
 actualizar()
 modal.showModal()
 modal.scrollTop=0
}
function actualizarSala(){
 if(!enJuego())return false
 if(vencerSala()||vencerPregunta()){
  pintar()
  return true
 }
 mostrarTiempoPregunta()
 const reloj=$('#relojSala')
 if(reloj){
  const ms=tiempoSala(),texto=formatoSala(ms)
  if(reloj.textContent!==texto)reloj.textContent=texto
  reloj.classList.toggle('alerta',ms<=60000)
 }
 return false
}
function mostrarTiempoPregunta(){
 const ms=tiempoPregunta(),reloj=$('#relojPregunta')
 if(ms==null||!reloj)return
 const segundos=Math.ceil(ms/1000),valor=segundos+' s'
 const etiqueta=reloj.querySelector('b')
 if(etiqueta.textContent!==valor)etiqueta.textContent=valor
 reloj.classList.toggle('alerta',segundos<=5)
 reloj.style.setProperty('--restante',ms/duracionPregunta)
}
// Interceptar una acción tardía incluso si el navegador suspendió los intervalos.
for(const tipo of ['click','submit','pointerdown','keydown']){
 document.addEventListener(tipo,e=>{
  if(!modal.open&&actualizarSala()){e.preventDefault();e.stopImmediatePropagation()}
 },true)
}
function boton(txt,code,off=false,cl='',redibujar=true){
 return '<button type="button" class="'+cl+'" '+(off?'disabled':'')+' onclick="'+code+(redibujar?';pintar()':'')+'">'+txt+'</button>'
}
function ventana(html,descontar=true){
 if(actualizarSala())return
 ocultarIdentidad()
 if(descontar&&!modal.open&&g?.fase==='serie'&&$('progress')){
  reloj()
  if(g.fase!=='serie')return
  guardar()
 }
 if(enJuego()&&!modal.open){
  pausarSala()
  guardar()
  html+='<p>Tiempo de sala en pausa · '+formatoSala(g.pausaMs)+'</p>'
 }
 modal.innerHTML=html+'<p><button onclick="cerrar()">Volver</button></p>'
 if(!modal.open)modal.showModal()
}
function cerrar(){modal.close();if(g?.pausaMs!=null){reanudarSala();guardar()}if($('.girando'))pintar();ultimo=performance.now();if(g?.fase==='serie')$('#dato')?.focus()}
modal.oncancel=e=>{e.preventDefault();cerrar()}
function confirmar(txt,fn){
 aceptar=fn
 ventana('<h3>'+txt+'</h3>'+boton('Confirmar','cerrar();aceptar()',false,'primario'))
}
function reiniciar(){g=null;guardar()}
function reglas(){
 ventana(`<small>Manual de la arena</small><h2>Cómo jugar</h2>
 <p>De 2 a 6 personas juegan en orden de inscripción sin límite de turnos. Cada turno elegís entre una pregunta y un ataque. El dado normal sortea una dificultad entre las que aún tienen preguntas. Valen 1, 3, 5 o 10 puntos y se vuelven a mezclar al agotar todo el banco. En este navegador salen primero las que todavía no viste.</p>
 <p>En todos los niveles hay preguntas escritas y de opción múltiple. Se ignoran tildes, mayúsculas y espacios sobrantes. Tenés 20 segundos desde que aparece la pregunta. Si no confirmás a tiempo, cuenta como error y sumás cero. Los comodines no reinician el reloj. Este límite no se aplica a los ataques.</p>
  <h3>Comodines</h3><p>Podés combinar un ×2 o ×3 (7 de cada uno) con una de tus 10 ayudas. Ambas ayudas pagan dos tercios del premio multiplicado, redondeados al entero más cercano. La pista suma un punto extra solo en Difícil e Imposible. En escrita solo hay pista. Si usás cualquiera de las dos, ambas se bloquean en tu próxima pregunta individual, incluso si fallás. Los duelos no cuentan para ese bloqueo.</p>
 <h3>Ataques</h3><p>Elegí rival y modalidad. El dado de ataque sortea Difícil o Imposible. Elegí entre hasta 15 juegos. Cada juego ofrece 5 variantes de Quién es Quién, 5 categorías de Último en Pie o 10 aproximaciones según el modo. Al agotarse desaparece de ese modo. No hay comodines en duelos.</p>
 <p>Quien gana suma 5 o 10 puntos y quien pierde resta 15. Los saldos pueden ser negativos. Empatar mantiene los puntajes y las rachas.</p>
 <p><b>Mentiroso.</b> El dado sortea el premio automáticamente. Elegí el juego y escribí tu consigna en el centro. Pueden editarla durante el duelo, jugar en voz alta y marcar el resultado. En el desempate final solo se decide quién avanza.</p>
 <p><b>Aproximación.</b> Ingresen números en privado. Gana la menor distancia absoluta. Si empatan se repite con otra pregunta.</p>
 <p><b>Quién es Quién.</b> Cada uno mantiene pulsado su botón para ver su personaje mientras el rival aparta la vista. Soltá para ocultarlo. Cada categoría tiene su propia lista. Hagan las preguntas en voz alta y elijan el resultado.</p>
 <p><b>Último en Pie.</b> Digan respuestas en voz alta sin repetir. El reloj opcional marca 15 segundos por persona. Pulsen Pasar turno para reiniciarlo.</p><p>En ambos juegos marquen el resultado manualmente.</p>
 <p>El reloj de sala da 15 minutos por jugador. Al vencer el tiempo o finalizar manualmente, si empatan en puntos, quien más preguntas individuales acertó elige modalidad y juego. Si igualan en aciertos se sortea el orden. Con tres o más líderes, el ganador de cada duelo sigue contra el siguiente. Las jugadas pendientes se descartan. Los duelos con ganador cuentan como acierto y error para sus participantes. Se guarda en este navegador. Pausá antes de salir para detener el reloj.</p>`)
}
async function pantalla(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{ventana('El navegador bloqueó la pantalla completa. Probá con F11.')}
}
function cabecera(){
 $('header').innerHTML='<b class="marca">◈ LPS <em>Round</em></b>'+(enJuego()?'<span class="reloj-sala">Sala <span id="relojSala" role="timer" aria-label="Tiempo restante de la partida">'+formatoSala(tiempoSala())+'</span></span>':'')+'<nav>'+boton(sonido?'♫ Sonido sí':'♫ Sonido no','cambiarSonido()',false,'',false)+boton('Cómo jugar','reglas()')+boton('⛶ Pantalla completa','pantalla()',false,'',false)+(g?boton('Historial',"ventana('<h2>Historial</h2>'+g.log.join('<hr>'))")+(g.fase==='fin'?'':boton('Ⅱ Pausa',"ventana('<h2>En pausa</h2>')")+boton('Reiniciar',"confirmar('¿Borrar la partida y volver al inicio?',reiniciar)")+(g.du?.final||g.finalistas?'':boton('Finalizar',"confirmar('¿Finalizar ahora con los puntos actuales?',finalizar)"))):'')+'</nav>'
}
function continuar(){
 g=recuperar()
 if(!g)return
 reanudarSala()
 if(g.fase==='tablero')g.fase='privado'
 if(g.fase==='serie')g.reanudar=true
}
function inicio(){
 return '<section class="inicio"><small>TRIVIA GAMER &nbsp; / &nbsp; MULTIJUGADOR LOCAL</small><h1>LPS <em>Round</em></h1><div class="fila"><button class="primario" onclick="document.getElementById(&quot;cantidad&quot;).focus()">Modo offline</button><button onclick="location.href=&quot;online.html&quot;">Modo online ↗</button></div><p>2 a 6 jugadores &nbsp; ✦ &nbsp; Sin límite de turnos</p>'+portada()+(recuperar()?boton('Continuar partida guardada',"continuar()",false,'primario'):'')+'<form id="inicio"><label class="cantidad">Jugadores <select id="cantidad" onchange="ajustarJugadores()">'+[2,3,4,5,6].map(n=>'<option '+(n===6?'selected':'')+'>'+n+'</option>').join('')+'</select><span id="duracion">'+minutosSala(6)+' min</span></label><div class="entradas">'+perfiles.map(fichaJugador).join('')+'</div><p id="error" role="alert"></p><button class="primario">Iniciar partida →</button></form>'+cargadorRetratos()+'</section>'
}
function ajustarJugadores(){
 const n=Number($('#cantidad').value)
 $('#duracion').textContent=minutosSala(n)+' min'
 $('#inicio').style.setProperty('--cols',n===2||n===4?2:3)
 document.querySelectorAll('#inicio input').forEach((x,i)=>{
  x.disabled=i>=n
  x.closest('.ficha').hidden=x.disabled
 })
 $('#error').textContent=''
}
function marcadores(){
 return '<div class="grid jugadores" style="--n:'+g.ps.length+'">'+orden().map((p,i)=>'<article data-jugador="'+p.i+'" style="--c:'+colorJugador(p.i)+'" class="'+(p.i===g.t?'turno':'')+'"><small>'+(p.score===orden()[0].score?'♛ Líder':(i+1)+'º')+(p.i===g.t?' · TURNO':'')+'</small><h3>'+avatar(p.i)+nombre(p.i)+'</h3><strong>'+p.score+' pts</strong><div>💡 '+p.stock[0]+'　×2 '+p.stock[1]+'　×3 '+p.stock[2]+'</div></article>').join('')+'</div>'
}
function dado(ataque=false){
 const disponibles=ataque?[2,3]:nivelesDisponibles()
 const caras=niveles.map((x,d)=>'<span data-nivel="'+d+'" class="d'+d+'">'+('⚀⚁⚂⚃'[d])+' '+x+' · '+puntos[d]+'</span>')
 return boton('<b class="cubo" aria-hidden="true">⚃</b><strong>'+(ataque?'Tirar dado de ataque':'Tirar dado')+'</strong><div class="caras">'+caras.filter((_,d)=>disponibles.includes(d)).join('')+'</div>',ataque?'lanzar(true)':'lanzar()',false,'dado'+(ataque?' rojo':''),false)
}
function lanzar(ataque=false){
 if(g.fase!==(ataque?'dadoAtaque':'mesa'))return
 const b=$('.dado')
 if(ataque)tirarAtaque();else tirar()
 guardar()
 b.classList.add('girando')
 b.disabled=true
 main.querySelectorAll('.panel button').forEach(x=>x.disabled=true)
 tocar(ataque?'ataque':'carta')
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){pintar();return}
 const partida=g,fase=g.fase,d=carta().d
 const caras=b.querySelectorAll('.caras span'),cubo=b.querySelector('.cubo')
 let paso=0
 const animacion=setInterval(()=>{
  if(!b.isConnected||partida!==g||fase!==g.fase){clearInterval(animacion);return}
  const destino=paso===7
  const cara=destino?d:Number(caras[paso%caras.length].dataset.nivel)
  cubo.textContent='⚀⚁⚂⚃'[cara]
  caras.forEach(x=>x.classList.toggle('sorteada',Number(x.dataset.nivel)===cara))
  if(destino){
   clearInterval(animacion)
   b.querySelector('strong').textContent=niveles[d]+' · '+puntos[d]+' pts'
   setTimeout(()=>{if(g===partida&&g.fase===fase&&b.isConnected)pintar()},420)
  }
  paso++
 },75)
}
function rivales(fn){return g.ps.filter(p=>p.i!==g.t).map(p=>boton(avatar(p.i)+nombre(p.i),fn+p.i+')')).join('')}
function campo(t){
 return '<form id="respuesta"><input id="dato" required maxlength="90" autocomplete="off" '+(t==='number'?'type="password" inputmode="numeric" pattern="[0-9]{1,15}"':'')+' placeholder="Tu respuesta" aria-label="Respuesta"><button class="primario">Confirmar</button></form>'
}
function apuesta(c){
 if(g.finalistas)return '<p>Desempate · El ganador avanza sin alterar los puntos.</p>'
 if(g.ataque==null)return ''
 return '<p class="coste">Victoria +'+c.p+' pts · Derrota −15 pts · Empate 0 pts</p>'
}
function selectorDeJuego(c){
 const manual=g.tipo===mentiroso
 const encabezado=g.finalistas?'Desempate':manual?'<span class="dado-manual">'+'⚀⚁⚂⚃'[c.d]+'</span> Premio +'+c.p+' pts':niveles[c.d]
 const opciones=g.oferta.map((tema,i)=>{
  const cuenta=manual?'':'<small>'+pendientes(g,g.tipo,tema).length+' / '+(g.tipo===num?10:5)+'</small>'
  return boton('<img alt="" src="'+ilustracion(temas.indexOf(tema))+'"><strong>'+esc(tema)+cuenta+'</strong>','elegirTema('+i+')')
 }).join('')
 return '<small>'+encabezado+' · '+c.tipo+'</small><h2>'+nombre(g.t)+', elegí un juego</h2>'+
  (manual?'':'<small>Variantes restantes por juego</small>')+'<div class="oferta">'+opciones+'</div>'+apuesta(c)
}
function panel(){
 const c=carta(),volver=boton('Volver al turno','cancelarAtaque()')
 switch(g.fase){
 case 'mesa':return '<small>Turno '+(g.log.length+1)+'</small><h2>'+nombre(g.t)+', te toca</h2>'+dado()+'<p>'+boton('⚡ Atacar','prepararAtaque()',!hayDuelos(),'atacar')+'</p><small>'+(hayDuelos()?'Solo duelos':'Duelos agotados')+'</small>'
 case 'rival':return '<h2>¿A quién atacás?</h2><div class="rivales">'+rivales('seleccionarRival(')+'</div>'+volver
 case 'modalidad':return (g.finalistas?'<h2>'+nombre(g.t)+' elige el desempate</h2><p>'+aciertosIndividuales(actual())+' respuestas individuales correctas</p>':'')+'<small>'+nombre(g.t)+' vs. '+nombre(g.obj)+'</small><h2>Elegí el duelo</h2><div class="modos">'+modos.map((x,i)=>boton('<strong>'+x+'</strong><small>'+(juegosDe(x).length?['Acercate al número exacto','Adiviná la identidad','Respondan sin repetir','Jueguen en voz alta y marquen el resultado'][i]:'Agotado')+'</small>','elegirModo('+i+')',!juegosDe(x).length)).join('')+'</div>'+(g.finalistas?'':volver)
 case 'dadoAtaque':return '<small>'+nombre(g.t)+' vs. '+nombre(g.obj)+'</small><h2>'+g.tipo+'</h2>'+dado(true)+'<p>Si ganás, sumás 5 o 10 puntos. Solo perdés 15 si te gana tu rival. Empatar vale cero.</p>'+volver
 case 'temas':return selectorDeJuego(c)
 case 'mentiroso':return '<div class="reto"><small>'+esc(g.temaDuelo)+' · Consigna de '+nombre(g.t)+'</small><textarea id="consigna" rows="1" aria-label="Consigna de '+nombre(g.t)+'" placeholder="Escribí tu consigna…"></textarea></div>'+veredicto()
 case 'pregunta':return '<div id="relojPregunta" role="timer" aria-label="Tiempo para responder"><span>Para responder</span><i></i><b></b></div><h2>'+c.q+'</h2>'+(g.ayuda==='pista'?'<p class="pista">💡 '+esc(c.h)+'</p>':'')+poderes()+(g.op?'<form id="opciones"><div class="entradas">'+g.op.map((x,i)=>'<label><input type="radio" name="op" value="'+i+'" required>'+esc(x)+'</label>').join('')+'</div><button class="primario">Confirmar</button></form>':campo('text'))
 case 'resultado':return '<h2 class="'+(g.ok===null?'':g.ok?'bien':'mal')+'">'+g.titulo+'</h2>'+detalleFinal(c)+boton('Siguiente turno →','pasar()',false,'primario')
 default:return apuesta(c)+vistaDuelo()+([pie,quien].includes(c?.tipo)&&!g.du.final?veredicto():'')
 }}
function pintar(){
 ocultarIdentidad()
 if(modal.open)return
 clearInterval(intervaloSala)
 // La animación del dado no consume tiempo de respuesta.
 if(!vencerSala()&&g?.fase==='pregunta'){
  g.vencePregunta??=Date.now()+duracionPregunta
  vencerPregunta()
 }
 const conservar=g?.fase==='pregunta'&&main.dataset.carta===g.id
 const borrador=conservar?$('#dato')?.value:null
 const seleccion=conservar?$('input[name="op"]:checked')?.parentElement.textContent:null
 main.dataset.carta=g?.id||''
 clearInterval(timer)
 cabecera()
 if(enJuego())intervaloSala=setInterval(actualizarSala,200)
 if(g)guardar()
 let c=g&&carta()
 const escena=g&&!['fin','temas','mentiroso'].includes(g.fase)?paisaje(c):''
 const rotulo=c&&!escena&&!['privado','temas','mentiroso'].includes(g.fase)?'<small>'+c.tema+' · '+c.tipo+'</small>':''
 main.innerHTML=!g?inicio():g.fase==='fin'?finalHTML():marcadores()+avance()+'<section class="panel '+(c?'d'+c.d:'')+'">'+escena+rotulo+(c&&!g.finalistas&&!['mentiroso','resultado'].includes(g.fase)&&!(g.tipo===mentiroso&&g.fase==='temas')?'<small class="valor">+'+premio()+' pts</small>':'')+panel()+'</section>'
 mostrarTiempoPregunta()
 efectos()
 if(g?.fase==='mentiroso'){
  const campo=$('#consigna')
  campo.value=g.du.consigna??''
  const ajustar=()=>{
   campo.style.height='auto'
   campo.style.height=(campo.scrollHeight+2)+'px'
  }
  ajustar()
  campo.oninput=()=>{
   ajustar()
   g.du.consigna=campo.value
   guardar()
  }
 }
 if(g?.fase==='serie'){
  ultimo=performance.now();timer=setInterval(reloj,80)
  if(g.reanudar){delete g.reanudar;ventana('<h2>Último en Pie en pausa</h2><p>Responde '+nombre(g.du.ids[g.du.k])+' · '+Math.ceil(g.ms/1000)+' s restantes</p>',false)}
 }
 if(borrador&&$('#dato'))$('#dato').value=borrador
 if(seleccion)for(const radio of main.querySelectorAll('input[name="op"]'))radio.checked=radio.parentElement.textContent===seleccion
 $('#dato')?.focus({preventScroll:true})
}
function reloj(){
 let ahora=performance.now()
 if(g?.fase!=='serie'||modal.open){ultimo=ahora;return}
 let prev=g.ms;const transcurrido=Math.max(0,Math.floor(ahora-ultimo))
 g.ms=Math.max(0,g.ms-transcurrido);ultimo+=transcurrido
 $('progress').classList.toggle('urgente',g.ms<=3000)
 if(g.ms>0&&g.ms<=3000&&Math.ceil(prev/1000)!==Math.ceil(g.ms/1000))tocar('marca')
 $('progress').value=g.ms;$('#tiempo').textContent=Math.ceil(g.ms/1000)+' s'
 if(Math.ceil(prev/500)!==Math.ceil(g.ms/500))guardar()
 if(!g.ms){clearInterval(timer);$('#tiempo').textContent='Tiempo agotado';if(prev>0)tocar('alarma')}
}
// Evitar que un doble clic confirme también el botón de la pantalla siguiente.
let ultimoBoton=null
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||!e.isTrusted)return
 if(e.detail>1&&ultimoBoton&&!ultimoBoton.isConnected){
  e.preventDefault();e.stopImmediatePropagation();return
 }
 ultimoBoton=b
},true)
main.addEventListener('change',e=>{
 if(e.target.form?.id==='cifras'){
  const f=e.target.form
  f.querySelector('button').disabled=!f.querySelector('select:last-of-type').value
 }
})
main.onsubmit=e=>{
 e.preventDefault()
 if(modal.open||!main.contains(e.target))return
 let f=e.target
 if(f.id==='inicio'){
 let nombres=[...f.querySelectorAll('input:enabled')].map(x=>x.value.trim())
 if(nombres.some(n=>!norm(n))||new Set(nombres.map(norm)).size!==nombres.length){$('#error').textContent='Usá nombres distintos y completos.';return}
 const iniciar=()=>{nueva(nombres);g.ps.forEach(p=>p.perfil={...perfiles[p.i]});pintar()}
 if(recuperar())confirmar('¿Reemplazar la partida guardada?',iniciar);else iniciar()
 return
 }
 const v=f.id==='cifras'?[...f.querySelectorAll('select')].map(x=>x.value).join(''):$('#dato')?.value.trim()
 if(f.id==='cifras'&&v.length!==5)return
 if(g.fase==='pregunta'){
 let c=carta(),x=g.op?g.op[+new FormData(f).get('op')]:v
 if(!x){$('#dato')?.focus();return}
 resolver(acepta(c.respuestas,x)?g.t:-1,'<p>Tu respuesta · '+esc(x)+'</p><h3>Correcta · '+esc(c.respuestas[0])+'</h3>'+c.e)
 }else if(g.fase==='numero')estimar(Number(v))

 pintar()
}
document.addEventListener('visibilitychange',()=>{
 if(actualizarSala()||!document.hidden||!g)return
 ocultarIdentidad()
 if(g.fase==='serie'&&!modal.open){
  reloj()
  if(g.fase==='serie'){guardar();ventana('<h2>En pausa</h2>',false)}
 }
})
window.addEventListener('pageshow',actualizarSala)
window.addEventListener('pagehide',()=>{if(g)guardar()})
pintar()
