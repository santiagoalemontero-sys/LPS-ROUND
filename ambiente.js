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
let sonido=false,audioCtx,canal,anterior
try{sonido=localStorage.getItem(clave+'-audio')==='si'}catch{}
function tocar(evento){
 if(!sonido)return
 try{
  audioCtx??=new AudioContext()
  const ctx=audioCtx
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  if(!canal){canal=ctx.createGain();canal.connect(ctx.destination)}
  const paso=evento==='victoria'?.126:.078
  notas[evento].forEach((frecuencia,i)=>{
   const t=ctx.currentTime+paso*i,o=ctx.createOscillator(),v=ctx.createGain()
   o.type=['mal','ataque','duelo'].includes(evento)?'triangle':'sine'
   o.frequency.setValueAtTime(frecuencia,t)
   v.gain.setValueAtTime(.0001,t)
   v.gain.exponentialRampToValueAtTime(evento==='marca'?.032:.085,t+.012)
   v.gain.exponentialRampToValueAtTime(.0001,t+paso*2.8)
   o.connect(v);v.connect(canal);o.start(t);o.stop(t+paso*3)
  })
 }catch{sonido=false}
}
function cambiarSonido(){
 sonido=!sonido
 if(!sonido&&canal){canal.disconnect();canal=null}
 if(sonido)tocar('poder')
 try{localStorage.setItem(clave+'-audio',sonido?'si':'no')}catch{}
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
    animarAtaque(ficha,prev.saldos[p.i],dif)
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

function animarAtaque(ficha,antes,dif){
 const saldo=ficha.querySelector('strong')
 const final=saldo.textContent
 saldo.textContent=antes+' pts'
 const centro=el=>{
  const r=el.getBoundingClientRect()
  return [r.left+r.width/2,r.top+r.height/2]
 }
 const [x,y]=centro(saldo)
 const [a,b]=centro(main.querySelector('[data-jugador="'+g.t+'"] h3'))
 const vuelo=g.golpe
 const dx=vuelo?a-x:0,dy=vuelo?b-y:-Math.max(y,180)-50
 const icono=document.createElement('span')
 icono.className='proyectil'
 icono.setAttribute('aria-hidden','true')
 icono.textContent=vuelo?'🚀':'🗡️'
 main.append(icono)
 const [ox,oy]=centro(icono)
 icono.style.left=x-ox+'px'
 icono.style.top=y-oy+'px'
 const giro=vuelo?Math.atan2(-dy,-dx)*180/Math.PI+45:45
 const paso=(u,v,r)=>({transform:'translate('+u+'px,'+v+'px) rotate('+r+'deg)'})
 const trayectoria=[paso(dx,dy,giro)]
 if(vuelo)trayectoria.push(paso(dx/2,dy/2-38,giro))
 trayectoria.push(paso(0,0,giro))
 icono.animate(trayectoria,{duration:650,easing:'ease-in'}).onfinish=()=>{
  if(!icono.isConnected)return
  saldo.textContent=final
  ficha.classList.add('baja','hit')
  icono.textContent=vuelo?'💥':'✨'
  icono.animate([{transform:'scale(.5)'},{transform:'scale(2)'},{transform:'scale(2.6)',opacity:0}],420).onfinish=()=>icono.remove()
  const etiqueta=document.createElement('span')
  etiqueta.className='delta'
  etiqueta.textContent=dif
  ficha.append(etiqueta)
 }
}
