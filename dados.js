function interiorDado(ataque,disponibles,niveles,puntos){
 const caras=niveles.map((x,d)=>'<span data-nivel="'+d+'" class="d'+d+'">'+('⚀⚁⚂⚃'[d])+' '+x+' · '+puntos[d]+'</span>')
 return '<b class="cubo" aria-hidden="true">⚃</b><strong>'+(ataque?'Tirar dado de ataque':'Tirar dado')+'</strong><div class="caras">'+caras.filter((_,d)=>disponibles.includes(d)).join('')+'</div>'
}
function animarDado(b,d,niveles,puntos,vigente,fin){
 const caras=b.querySelectorAll('.caras span'),cubo=b.querySelector('.cubo')
 let paso=0
 const animacion=setInterval(()=>{
  if(!b.isConnected||!vigente()){clearInterval(animacion);return}
  const destino=paso===7
  const cara=destino?d:Number(caras[paso%caras.length].dataset.nivel)
  cubo.textContent='⚀⚁⚂⚃'[cara]
  caras.forEach(x=>x.classList.toggle('sorteada',Number(x.dataset.nivel)===cara))
  if(destino){
   clearInterval(animacion)
   b.querySelector('strong').textContent=niveles[d]+' · '+puntos[d]+' pts'
   setTimeout(()=>{if(vigente()&&b.isConnected)fin()},420)
  }
  paso++
 },75)
}
