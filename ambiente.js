const paisajes=["god-of-war","valorant","league-of-legends","rocket-league","subnautica","resident-evil","fnaf","isaac","gta","detroit","ark","undertale","dragon-ball","naruto","minecraft","geometry-dash","counter-strike","mario","brawlhalla","creadores"]
const ilustracion=i=>i===20?'arte/goty.svg':i===21?'arte/jujutsu.svg':'galeria/'+galeriaLPS.fondos[i]
if(typeof document!=='undefined')document.addEventListener('error',e=>{
 const img=e.target
 if(img.tagName!=='IMG')return
 const i=paisajes.findIndex((_,j)=>'fotos/'+paisajes[j]+'.jpg'===img.getAttribute('src'))
 if(i>=0){
  const fondo={'counter-strike':'valorant',mario:'minecraft',brawlhalla:'geometry-dash',creadores:'geometry-dash'}
  img.src='arte/'+(fondo[paisajes[i]]||paisajes[i])+'.svg'
 }
},true)
function portada(){
 return '<div class="galeria" aria-hidden="true">'+[4,0,14,16,15,17,8,18].map((i,k)=>'<img style="--k:'+k+'" src="'+ilustracion(i)+'" alt="">').join('')+'</div>'
}
function paisaje(c){
 const tema=temaNumerico(g.du?.q)||c?.tema,i=temas.indexOf(tema)
 if(i<0||['privado','tablero'].includes(g.fase))return ''
 return '<div class="paisaje"><img class="foto-juego-'+i+'" src="'+ilustracion(i)+'" alt=""><div><small>'+(g.finalistas?'Desempate final':c?niveles[c.d]+'　/　'+c.tipo:'Desempate final')+'</small><h3 class="tema">'+tema+'</h3></div></div>'
}
function avance(){
 if(g.finalistas)return '<p class="definicion">Desempate por la victoria · '+g.finalistas.map(nombre).join(' · ')+'</p>'
 return '<div class="avance"><span>Turnos · '+g.log.length+'</span><i><b style="width:'+100*(1-g.mazos.flat().length/banco.length)+'%"></b></i><span>Ciclo '+(g.ciclos+1)+' · '+(banco.length-g.mazos.flat().length)+' / '+banco.length+' preguntas</span></div>'
}
const notas={
 inicio:[330,494,659,988],carta:[294,440,587],turno:[392,523],
 bien:[523,659,784,1047],mal:[294,220,147],empate:[392,392],
 poder:[440,659,880],ataque:[196,147,98,392,784],duelo:[220,330,220,494],
 marca:[720],alarma:[294,196,147],victoria:[392,523,659,784,659,784,1047,1319]
}
const claveAudio=(typeof clave==='undefined'?'lps-round-dados-v1':clave)+'-audio'
let sonido=false,audioCtx,canal,anterior
try{sonido=localStorage.getItem(claveAudio)==='si'}catch{}
function prepararAudio(){
 if(!sonido)return
 try{
  audioCtx??=new (window.AudioContext||window.webkitAudioContext)()
  if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})
  if(!canal){
   canal=audioCtx.createGain()
   canal.gain.value=.65
   canal.connect(audioCtx.destination)
  }
 }catch{sonido=false}
}
if(typeof document!=='undefined'){
 document.addEventListener('pointerdown',prepararAudio)
 document.addEventListener('keydown',prepararAudio)
}
function tocar(evento){
 prepararAudio()
 if(!sonido||!canal)return
 const ctx=audioCtx
 function voz(tipo,de,a,inicio,duracion,volumen){
  const t=ctx.currentTime+inicio,o=ctx.createOscillator(),v=ctx.createGain()
  o.type=tipo
  o.frequency.setValueAtTime(de,t)
  o.frequency.exponentialRampToValueAtTime(a,t+duracion)
  v.gain.setValueAtTime(.0001,t)
  v.gain.exponentialRampToValueAtTime(volumen,t+.009)
  v.gain.exponentialRampToValueAtTime(.0001,t+duracion)
  o.connect(v);v.connect(canal);o.start(t);o.stop(t+duracion+.01)
 }
 if(evento==='despegue')return voz('triangle',85,1300,0,.72,.22)
 if(evento==='filo'){
  voz('sine',1680,410,0,.43,.085)
  return voz('triangle',2100,840,.06,.38,.05)
 }
 if(evento==='impacto'){
  voz('triangle',300,37,0,.48,.32)
  return voz('sine',900,150,.012,.12,.16)
 }
 const paso=evento==='victoria'?.135:.083
 notas[evento]?.forEach((hz,i)=>{
  voz('sine',hz*1.01,hz,paso*i,.36,evento==='marca'?.04:.115)
  if(evento!=='marca')voz('triangle',hz/2,hz/2,paso*i,.25,.052)
 })
}
function cambiarSonido(){
 sonido=!sonido
 if(!sonido&&canal){canal.disconnect();canal=null}
 if(sonido)tocar('poder')
 try{localStorage.setItem(claveAudio,sonido?'si':'no')}catch{}
 cabecera()
}
function festejar(cantidad){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.hidden)return
 const capa=document.createElement('div')
 capa.className='papeles';capa.setAttribute('aria-hidden','true')
 for(let i=0;i<cantidad;i++){
  const x=document.createElement('i')
  x.style.cssText='left:'+Math.random()*100+'%;background:'+colores[i%colores.length]+';--dx:'+(Math.random()*180-90)+'px;animation-delay:'+Math.random()*.32+'s'
  capa.append(x)
 }
 document.body.append(capa)
 setTimeout(()=>capa.remove(),2100)
}
function efectos(){
 const prev=anterior
 anterior=g?{fase:g.fase,id:g.id,mod:g.mod,ayuda:g.ayuda,k:g.du?.k,saldos:g.ps.map(p=>p.score)}:null
 main.dataset.fase=g?.fase||'inicio'
 if(!g||!prev){
  if(g?.fase==='mesa'&&!g.log.length)tocar('inicio')
  return
 }
 const cambio=prev.fase!==g.fase
 if(cambio)main.querySelector('.panel')?.classList.add('entra')
 if(g.fase==='resultado'&&cambio){
  tocar(g.golpe?'ataque':g.ok===null?'empate':g.ok?'bien':'mal')
  if(g.ok&&carta().d===3)festejar(24)
  g.ps.forEach(p=>{
   const dif=p.score-prev.saldos[p.i]
   if(!dif)return
   const ficha=main.querySelector('[data-jugador="'+p.i+'"]')
   if(dif<0&&g.ataque!=null&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    animarAtaque(ficha,prev.saldos[p.i],dif,g.t,g.golpe)
    return
   }
   ficha.classList.add(dif>0?'sube':'baja')
   const etiqueta=document.createElement('span')
   etiqueta.className='delta';etiqueta.textContent=(dif>0?'+':'')+dif
   ficha.append(etiqueta)
  })
 }else if(g.fase==='fin'&&cambio){tocar('victoria');festejar(70)}
 else if(cambio&&g.fase==='mesa')tocar('turno')
 else if(cambio&&g.fase==='temas')tocar('duelo')
 else if(cambio&&g.fase==='pregunta')tocar('carta')
 else if(g.mod!==prev.mod||g.ayuda&&!prev.ayuda)tocar('poder')
 else if(g.fase==='igual'&&cambio)tocar('empate')
 else if(cambio||g.du?.k!==prev.k)tocar('turno')
}

function animarAtaque(ficha,antes,dif,atacante,vuelo){
 const saldo=ficha.querySelector('strong')
 const final=saldo.textContent
 const centro=el=>{
  const r=el.getBoundingClientRect()
  return [r.left+r.width/2,r.top+r.height/2]
 }
 const [x,y]=centro(saldo)
 const [a,b]=centro(main.querySelector('[data-jugador="'+atacante+'"] h3'))
 const icono=document.createElement('span')
 icono.className='proyectil '+(vuelo?'cohete':'espada')
 icono.setAttribute('aria-hidden','true')
 icono.innerHTML=vuelo?
  '<svg viewBox="0 0 112 56"><path fill="#ff5851" d="M41 18 1 28l40 10 28-10Z"/><path fill="#ffe48c" d="M49 20 16 28l33 8Z"/><path fill="#fa4568" d="m69 15-32-14 8 20v14l-8 20 32-14Z"/><path fill="#ecf8ff" d="M42 18Q77 3 110 28 77 53 42 38Z"/><path fill="#8aa6d7" d="M42 31q31 12 68-3Q77 53 42 38Z"/><path fill="#ff4568" d="M89 16q13 4 21 12-8 8-21 12Z"/><circle cx="73" cy="27" r="9" fill="#1b2853"/><circle cx="73" cy="27" r="6" fill="#64ecff"/></svg>':
  '<svg viewBox="0 0 112 56"><path fill="#e4ffff" d="M32 18h57l22 10-22 10H32Z"/><path fill="#59aaff" d="M32 28h79L89 38H32Z"/><path stroke="#2672ed" stroke-width="3" d="M34 28h56"/><path stroke="#ffd37b" stroke-width="8" d="M4 28h28M24 4l10 14v20L24 52"/><path stroke="#683167" stroke-width="7" d="M8 28h17"/><circle fill="#fff" cx="32" cy="28" r="6"/></svg>'
 main.append(icono)
 const [ox,oy]=centro(icono)
 icono.style.left=x-ox+'px'
 icono.style.top=y-oy+'px'
 const dx=vuelo?a-x:54,dy=vuelo?b-y:-Math.max(110,Math.min(y,260))
 const paso=(u,v,r)=>({transform:'translate('+u+'px,'+v+'px) rotate('+r+'deg) translateX(-34px)'})
 const frames=Array.from({length:25},(_,i)=>{
  const t=i/24,h=vuelo?Math.min(75,Math.max(15,y*.35)):0
  return paso(dx*(1-t),dy*(1-t)-4*h*t*(1-t),Math.atan2(-dy-4*h*(1-2*t),-dx)*180/Math.PI+(vuelo?0:-120*(1-t)))
 })
 saldo.textContent=antes+' pts'
 tocar(vuelo?'despegue':'filo')
 icono.animate(frames,{duration:vuelo?680:510,easing:'ease-in',fill:'forwards'}).onfinish=()=>{
  if(!icono.isConnected)return
  icono.remove()
  saldo.textContent=final
  ficha.classList.add('baja','hit')
  tocar('impacto')
  const etiqueta=document.createElement('span')
  etiqueta.className='delta'
  etiqueta.textContent=dif
  ficha.append(etiqueta)
  for(let i=0;i<14;i++){
   const chispa=document.createElement('i')
   chispa.className='chispa'
   chispa.style.background=i%2?'white':vuelo?'#ffad46':'#67eaff'
   ficha.append(chispa)
   const r=i*360/14
   chispa.animate([{transform:'rotate('+r+'deg) translateX(4px)'},{transform:'rotate('+r+'deg) translateX('+(42+i%4*9)+'px)',opacity:0}],450).onfinish=()=>chispa.remove()
  }
 }
}

function versus(ids,jugadores,activo){
 const lado=i=>{
  const p=jugadores[i],perfil=p.perfil||perfilBase(i)
  return '<span style="--equipo:'+paletas[perfil.paleta][1]+'" class="'+(activo===i?'responde':'')+'">'+avatar(i,perfil)+esc(p.nombre)+'</span>'
 }
 return '<div class="versus">'+lado(ids[0])+'<b>VS</b>'+lado(ids[1])+'</div>'
}
