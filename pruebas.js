// Ejecutar con Node desde esta carpeta o desde pruebas.html
if(typeof document==='undefined'){
 const fs=require('node:fs'),vm=require('node:vm')
 const archivos=[...fs.readFileSync(__dirname+'/index.html','utf8').matchAll(/src="(.*?)"/g)].map(x=>x[1]).filter(x=>!['juego.js','identidades.js'].includes(x))
 const ctx=vm.createContext({console,localStorage:{setItem(k,v){this[k]=v},getItem(k){return this[k]},removeItem(k){delete this[k]}}})
 for(const a of archivos)vm.runInContext(fs.readFileSync(__dirname+'/'+a,'utf8'),ctx,{filename:a})
 vm.runInContext('('+probar.toString()+')()',ctx)
}else{
 async function interfaz(){
  probar()
  const rutas=new Set([...galeriaLPS.fondos,...galeriaLPS.imagenes.flatMap(tabla=>Object.values(tabla)),...Object.values(galeriaLPS.detalles).map(d=>d[1])])
  const porLeer=[...rutas]
  await Promise.all(Array.from({length:8},async()=>{while(porLeer.length){const img=new Image();img.src='galeria/'+porLeer.pop();try{await img.decode()}catch{throw Error('Imagen ilegible '+img.src)}}}))
  async function esperarTirada(){
   for(let i=0;i<60&&$('.girando');i++)await new Promise(resolve=>setTimeout(resolve,50))
  }
  nueva(['Uno','Dos']);pintar()
  $('.dado').click()
  await esperarTirada()
  if(!$('.poderes')||$('.girando'))throw Error('Animación del dado normal '+g.fase+' '+tiempoPregunta()+' '+main.innerText.slice(-200))
  if(!$('#relojPregunta')||tiempoPregunta()<18500)throw Error('La tirada consumió tiempo')
  const limite=g.vencePregunta
  $('.poderes button').click()
  if(g.vencePregunta!==limite)throw Error('Ayuda reinició el tiempo')
  g.vencePregunta=Date.now()+400
  guardar();continuar();pintar()
  if(!$('#relojPregunta.alerta'))throw Error('Aviso de tiempo')
  await new Promise(resolve=>setTimeout(resolve,850))
  if(g.fase!=='resultado'||actual().mal!==1||!main.textContent.includes('Tiempo agotado')||!main.textContent.includes(carta().respuestas[0]))throw Error('Vencimiento automático')
  pasar();pintar()
  $('.atacar').click();$('.rivales button').click();$('.modos button:nth-child(3)').click()
  $('.dado').click()
  await esperarTirada()
  if(!$('.oferta')||$('.girando')||actual().score!==0)throw Error('Animación del dado de ataque')
  $('.oferta button:last-child').click()
  if($('#relojPregunta')||tiempoPregunta()!=null)throw Error('Reloj de pregunta en ataque')
  $('.veredicto button').click()
  if(!$('.panel').textContent.includes('Balance del turno'))throw Error('Resultado del ataque')
  async function verificarImpacto(id,icono){
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
   const ficha=main.querySelector('[data-jugador="'+id+'"]')
   const efecto=main.querySelector('.proyectil')
   if(!efecto?.classList.contains(icono==='🚀'?'cohete':'espada')||!efecto.querySelector('svg')||ficha.querySelector('strong').textContent!==g.ps[id].score+costoAtaque+' pts')throw Error('Inicio del ataque '+icono)
   const animacion=efecto.getAnimations()[0]
   await new Promise((resolve,reject)=>{
    const limite=setTimeout(()=>reject(Error('Sin evento de impacto '+icono)),3000)
    animacion.addEventListener('finish',()=>{clearTimeout(limite);resolve()},{once:true})
    animacion.finish()
   })
   if(!ficha.classList.contains('baja')||ficha.querySelector('strong').textContent!==g.ps[id].score+' pts')throw Error('Impacto '+icono)
  }
  await verificarImpacto(g.obj,'🚀')
  pasar();pintar()
  $('.atacar').click();$('.rivales button').click();$('.modos button:last-child').click()
  $('.oferta button').click();$('.veredicto button:last-child').click()
  await verificarImpacto(g.t,'🗡️')
  pasar()
  g.vence=Date.now()+350
  pintar()
  await new Promise(resolve=>setTimeout(resolve,900))
  if(g.fase!=='fin'||!g.agotado||!main.textContent.includes('Tiempo agotado')||$('#relojSala'))throw Error('Cierre automático por tiempo')
  reiniciar()
  document.body.innerHTML='<h1>PRUEBAS OK</h1>'
 }
 interfaz().catch(e=>{document.body.innerText='PRUEBAS ERROR '+e.stack;throw e})
}
function probar(){
 let n=0
 function ok(v,m){if(!v)throw Error(m);n++}
 const browser=typeof document!=='undefined'
 for(const c of banco){
  const url=imagenDe(c.tema,c.respuestas[0])
  if(url)ok(+url.split('/')[1]===temas.indexOf(c.tema)+1,'imagen de otro juego '+c.id)
  if(+c.id.split('-')[1]>=290&&+c.id.split('-')[1]<315)ok(url,'foto de la ronda 9 '+c.id)
 }
 const nombres=['Ali','Bea','Ciro','Dani','Eli','Fran']
 function reset(){nueva(nombres)}
 function dibujar(){
  ok(guardar(),'guardar '+g.fase)
  const copia=recuperar()
  ok(JSON.stringify(copia)===JSON.stringify(g),'restaurar '+g.fase+' '+g.id)
  g=copia
  if(browser)pintar()
 }
 function atacar(modo,r=1){
  prepararAtaque();seleccionarRival(r);elegirModo(modo);tirarAtaque()
  ok([2,3].includes(g.ataque)&&g.oferta.length===Math.min(juegosDe(g.tipo).length,15)&&new Set(g.oferta).size===g.oferta.length,'dado de ataque')
  elegirTema(0)
  ok(g.du.ids.join()===g.t+','+r&&carta().tipo===modos[modo],'modalidad y rival')
 }
 validar()
 reset()
 const estilos=new Set()
 for(let figura=0;figura<personajes.length;figura++)for(let paleta=0;paleta<paletas.length;paleta++){
  g.ps[0].perfil={figura,paleta}
  estilos.add(avatar(0))
  ok(colorJugador(0)===paletas[paleta][1]&&perfilValido(g.ps[0].perfil),'estilo válido')
 }
 ok(estilos.size===personajes.length*paletas.length,'combinaciones distintas')
 dibujar()
 g.ps[0].perfil.figura=personajes.length
 ok(!validarEstado(g),'perfil inválido')
 reset()
 g.ps[0].perfil={figura:7,paleta:1}
 ok(!validarEstado(g),'bloquear color duplicado')
 g=leerEstado(JSON.stringify(g))
 ok(g.ps[0].perfil.paleta===1&&g.ps[1].perfil.paleta===0&&validarEstado(g),'corregir partida previa con colores repetidos')
 // Huellas de enunciados retirados. No se incluyen preguntas anteriores en el juego.
 const retiradas=new Set('mxcrbv 8u778g 1vjj4ss 2wj2y5 1ndvj4n i25paz vi5yyl 1amdt6r co5u5 oykd4b hytbcd 14ppowi ipk9wc 19pflrj yly9ai mgasyl njihkw vnc1mr 15h5t5e lpwoyp 73athe 7fetm1 qvuh8b jq2mhd znqqk7 1pugy5o 1ejxahg 18qu4xh 1x6el8z 1d486zs 1kh6csr z0ark4 cm4k6f bcguba 1q503u5 1s07khz 1442aat uqu4pg 7ravgq 1mqre8o sndaov aa5s6u wlvzpe 1vwbut5 gbayyq 1ux5fa5 tj6uge 12t1ukm 2dui2t 7678rf 1a0e01b oa8h3p 1oktuum 17lxgj8 vw9gnr lkpo24 oaf6b2 pomdsj kejvgk 1en9gkr 1k55o2m dpk9dj 1a3rf7v 1f153u8 ez1gcz 4nc9wy fdji26 1o8z0n3 fdy3ng 1cdoa6 coo463 1x5t0ki eff1q9 13yxh1j spm3zt 9l0g64 1qt2hx8 1fg84q9 to31om 1qwt4n8 161m9y3 h4ljg8 11n8c6v k1qg7q vu3na5 1jcre0a a1i4en 5x703y 141owuz 1w9ool5 z1jtuy 130005r 164uazo 14olw1f 1fh626t evqlo2 1yrpgzk 1td2kii a0cd4t 1jerrlz 1pzyl9y isaluj 1we42r0 1n17u61 1xsm5di r2p4il 1nitpia 1p2ihd0 166i72i 1dpytzq 1v8q0yf 45bndb 1w38wpy eof52o 5wgyjx jwxb6i yilu82 tdfy60 18ez6li au8uz0 afjac1 1ycdnib vkgkbf 5cr9qn 3d6at6 1jvgxxk 1pybqr xv0xj8 i9wknz zy6mjd vl8mqq 1l77t2l wkia23 1958fv6 1hayssx 2qucun z4r05p 1cyxz5m 138z5aq 11h9lsp 2op6xu dq9fz0 938mvh modmwv 1kh9kvy 1ph01bj 15vq1t3 17okeje 5rk5z7 1ikpbu0 1f7axh8 8g82dl puhb5x 14g0cqn k9rdt5 sghv9m kjcvlf kumzy1 manfvq xckcfh 1j7utnc fil2km 1dudsuq oe0byo 1dtqdgp djjpgr csoyeb 6c6aws pzip3m 1rl3pp7 1os7ccm 1unso6j 9y2sy7 1ebd0cd 1h5smv3 16eh5su 1ddmkrn 1svcgqc 22r063 1h0sz44 1j6t1b5 bd4awe 1mi5nyy 87bc9v gw4l50 1ymp08h zyrwlh wmpt47 1nwbvkp fxx72h 1aq2v6c 9zq47p 19ui82v 1ofe5ev xfade2 xtyzg1 1em0a7g ozsptd yw4q74 1ww4tcs yzox7m 1dmwe7u 76cjmo 1nf6nyq etq6j8 1wtkifw 1t85ij9 1hdbmod 1fceumf ihuze8 avf11c h8y0of gqdmqj 1vb0nvp 1km575j xyoxmx zqjcwt 1sxtro9 1523wk9 1i60iu6 1qqx7qs 1yn800y mhqun1 1et5ymz dnwt4u cj1yo1 1pt7jo6 1pichrx 1hxepp2 9ew6fg y3uraq 11sv9kl jg5u98 cg0nlm 1qgntro u48fls h2ifyh 15xeh4m xi3tpo 1qkghll 1j5z5au m0ox0k 1mi1v0b 1l6t538 1ikgita 5mx3jt 1uxcs7u vg642j 1mburz4 9imbts 1ilw256 nrba5i gpah7m i7f5ps u68sup 1w25v3s 1iccegb 14ijau 18qj65d wv2yif 1pisdxf 117915o b7ys2w 19a00z4 n643qe 12ujyfh okspm5 1y82zsq 2656dt 1ikc9lk ku532f 10142po 1ocqz1h 13iqvsa 1buemq0 1qjufxw 16d3ufl 13ypet7 y8shsa n0m1iy mcsfxa 2fkg2f 1ipykk4 1p5j65m 156byoj dbkf5f s18a7n d9sdc xqn0l7 55pmzm 1rahpgq rz63bq i0cv0p 19sb544 12jzq4o 117t47s 1qhhoy1 q37d62 1gwxmes 1bo9l4s 1tjpj9y 3lr5xk qmxxdu dcbv2y wllg8t 1cl999x 1awxb6p 1w7szxh 1c5uw9g 1k7ktd0 17w9i9q ubvnsw 1dq6la5 2ujvc8 16o3vei ngi7vv 1ipduye qool8k 4ulz9u 19922o0 52wlcy 14yrs9r yh235k 4s59u1 1u8tcwj 706qaz 159kvk9 152phz7 1dzhd2k 1vcwgnt vr0rk1 3kef60 wsrmv1 1v4f8o5 1fi7dsw 1jy38s7 1ihejbf yx0md6 irwt0u 4s0bao 19z3g3k hdcs6r tyjtxx 1owtr35 9hnu4i 1kx36so izb2ro 105rh9f 13fms3o 1lk9z90 1p188t8 g8tq7v dclshp v2g55i 1ma7nl7 6x7d0t gy6xkr 13wtesg w5a833 ge0ch2 1yxtfs5 1rbpv1v 8r5inq 18zi3gt 1f892er 1gcu7tc 1vpsv3b 1jc19mz 1svcnku 10je15d 10rxf84 1b4uc5h 1ukhhr3 1wiyskz 13k0hno 1s84n4u fpoaj5 ns2jmb 1u6hnfi l4o09c w307hs'.split(' '))
 for(const c of banco){
  let hash=2166136261
  for(const letra of norm(c.q).replace(/[^a-z0-9]/g,''))hash=Math.imul(hash^letra.charCodeAt(0),16777619)
  ok(!retiradas.has((hash>>>0).toString(36)),'pregunta anterior '+c.id)
 }
 for(const [cantidad,minutos] of [[2,30],[3,45],[4,60],[5,75],[6,90]]){
  const antes=Date.now()
  nueva(nombres.slice(0,cantidad))
  ok(g.vence>=antes+minutos*60000&&g.vence<=Date.now()+minutos*60000,'duración '+cantidad)
  ok(formatoSala(tiempoSala(antes))===minutos+':00','minutos de sala')
  ok(formatoSala(tiempoSala(g.vence-1))==='00:01'&&!vencerSala(g.vence-1),'último segundo')
  pausarSala()
  const ms=g.pausaMs
  ok(!vencerSala(g.vence+5000)&&tiempoSala()===ms,'pausa')
  g=leerEstado(JSON.stringify(g));reanudarSala()
  ok(g.pausaMs==null&&tiempoSala()<=ms&&tiempoSala()>=ms-1000,'continuar desde pausa')
  ok(vencerSala(g.vence)&&g.fase==='modalidad'&&g.finalistas.length===cantidad&&g.agotado,'desempate al vencer')
  ok(!vencerSala()&&validarEstado(g),'cierre único')
 }
 for(const fase of ['pregunta','resultado','temas','privado','serie','numero','igual']){
  reset()
  if(['pregunta','resultado'].includes(fase)){
   tirar()
   if(fase==='resultado')resolver(0,'')
  }else if(fase==='temas'){
   prepararAtaque();seleccionarRival(1);elegirModo(2);tirarAtaque()
  }else{
   atacar(fase==='privado'?1:fase==='serie'?2:0)
   if(fase==='serie'){g.fase='serie';g.ms=12000}
   if(fase==='igual'){estimar(0);estimar(0)}
  }
  const puntos=g.ps.map(p=>p.score).join()
  ok(g.fase===fase&&vencerSala(g.vence),'vencimiento en '+fase)
  ok((g.fase==='fin'||g.fase==='modalidad')&&!g.du&&!g.id&&g.ps.map(p=>p.score).join()===puntos&&validarEstado(g),'puntaje intacto '+fase)
 }
 reset()
 for(const d of [0,1,2,3])for(const multiple of [true,false]){
  reset()
  const c=banco.find(x=>x.d===d&&!!x.opciones===multiple)
  g.mazos[d].splice(g.mazos[d].indexOf(c.id),1)
  g.id=c.id;g.fase='pregunta';g.op=multiple?mezcla(c.opciones):null
  g.vencePregunta=Date.now()+duracionPregunta
  const limite=g.vencePregunta
  ok(tiempoPregunta(limite-20000)===20000&&!vencerPregunta(limite-1),'20 segundos completos')
  consumir(2);consumir(0)
  ok(g.vencePregunta===limite,'comodines sin prórroga')
  pausarSala()
  const ms=g.pausaPregunta
  ok(tiempoPregunta(limite+10000)===ms&&!vencerPregunta(limite+10000),'pausa de respuesta')
  g=leerEstado(JSON.stringify(g));reanudarSala()
  ok(tiempoPregunta()<=ms&&tiempoPregunta()>=ms-1000,'reanudar respuesta')
  ok(vencerPregunta(g.vencePregunta)&&!vencerPregunta()&&g.log.length===1,'vencimiento único')
  ok(actual().mal===1&&actual().score===0&&g.detalle.includes(c.respuestas[0])&&validarEstado(g),'error por tiempo')
  pasar();atacar(2,0)
  ok(tiempoPregunta()===null&&!vencerPregunta(limite+10000),'ataque sin plazo de pregunta')
 }
 reset()
 const previa={...g,version:2,total:banco.length}
 delete previa.vence
 ok(leerEstado(JSON.stringify(previa)).vence>Date.now(),'partida sin reloj')
 const vieja={...g,version:3,total:240,mazos:g.mazos.map(m=>m.filter(id=>Number(id.split('-')[1])<60))}
 delete vieja.ciclos;delete vieja.usadas
 const ampliada=leerEstado(JSON.stringify(vieja))
 ok(ampliada.mazos.every(m=>m.length===banco.length/4)&&ampliada.version===5,'migrar el banco anterior')
 ok(!nueva(['Solo'])&&!nueva([...nombres,'G'])&&!nueva(['José',' JOSE '])&&!nueva(['a',' ']),'nombres')
 const alphys=buscarCarta('1-126')
 for(const v of ['Alphis','alfys','Alpyhs','AlphysS','Alpys'])ok(evaluarRespuesta(alphys,v)==='variante','variante '+v)
 for(const v of ['Al','Alphys 2','Asriel','Alphzz','<b>Alphys</b>'])ok(evaluarRespuesta(alphys,v)==='incorrecta','respuesta incorrecta '+v)
 ok(evaluarRespuesta(buscarCarta('3-220'),'Alphis')==='incorrecta','las opciones siguen siendo exactas')
 ok(evaluarRespuesta({respuestas:['20']},'21')==='incorrecta','números exactos')
 ok(!compararRespuesta('<img src=x>','Alphys',false).includes('<img'),'respuesta escapada')
 ok(acepta(['José Luis'],' JOSE   luis ')&&!acepta(['Luis'],'Luiz'),'escrita')
 if(browser){
  reset();tirar();pintar()
  g.vence=Date.now()-1
  $('.poderes button').click()
  ok(g.fase==='modalidad'&&g.agotado&&g.log.length===0&&actual().stock[0]===10,'bloqueo tardío')
  ok(main.textContent.includes('elige el desempate')&&main.textContent.includes('Fran'),'empate al vencer')
  reset();pintar();ventana('Pausa')
  g.vence=Date.now()-1
  ok(!actualizarSala()&&modal.open&&g.fase==='mesa','pausa del reloj de sala')
  cerrar();ok(g.vence>Date.now(),'reanudar')
  reset();tirar();pintar()
  g.vencePregunta=Date.now()-1
  $('.poderes button').click()
  ok(g.fase==='resultado'&&actual().stock[0]===10&&actual().mal===1,'bloquear acción tardía')
  reset();tirar();g.vence=Date.now()-100;guardar();continuar();pintar()
  ok(g.fase==='modalidad'&&g.agotado,'recarga vencida')
  for(let j=2;j<=6;j++){
   reiniciar();pintar()
   $('#cantidad').value=j;$('#cantidad').dispatchEvent(new Event('change'))
   ok($('#duracion').textContent===j*15+' min','duración visible')
   document.querySelectorAll('#inicio input:enabled').forEach((x,i)=>x.value=nombres[i])
   $('.ficha button').click()
   ok(document.querySelectorAll('.tintas button:disabled').length===j-1,'paletas ocupadas')
   $('#sortear').click()
   ok(!$('.tintas [aria-pressed=true]').disabled,'sorteo de color libre')
   $('.figuras button:last-child').click()
   $('.tintas button:last-child').click()
   $('#listo').click()
   $('.ficha button').click()
   $('#sortear').click()
   $('.editor .acciones button').click()
   $('#inicio .primario').click()
   ok(g.ps[0].perfil.figura===17&&g.ps[0].perfil.paleta===paletas.length-1&&$('[data-jugador="0"] [data-figura="17"]'),'personalización')
   dibujar()
   ok(g.ps.length===j&&document.querySelectorAll('[data-jugador]').length===j,'alta '+j)
   ok($('#relojSala').textContent===j*15+':00','reloj visible')
   ok(!$('.poderes')&&!$('.mazos')&&$('.dado'),'turno')
  }
  $('.dado').click();dibujar()
  ok(g.fase==='pregunta'&&$('.poderes'),'tirar')
  reset();pintar();$('.atacar').click();$('.rivales button:last-child').click()
  ok($('.modos').children.length===4&&g.obj===5,'rival')
  $('.modos button').click();$('.dado').click();dibujar()
  ok($('.oferta').children.length===15&&actual().score===0,'juegos')
  $('.oferta button:last-child').click()
  function elegir(n){
   const cifras=document.querySelectorAll('#cifras select')
   cifras.forEach((sel,i)=>sel.value=String(n).padStart(5,'0')[i])
   cifras[4].dispatchEvent(new Event('change',{bubbles:true}))
   $('#cifras button').click()
  }
  elegir(0);elegir(0);dibujar()
  ok(g.fase==='igual','empate con selectores')
  $('.panel button').click();elegir(g.du.a);elegir(0)
  ok(g.fase==='resultado'&&actual().score===carta().p,'desempate')
  reset();atacar(2);g.fase='serie';g.ms=12200;dibujar()
  ventana('Pausa');const quedan=g.ms;reloj();ok(g.ms===quedan,'pausa');cerrar()
  continuar();pintar();ok(modal.open&&g.ms===quedan,'recarga en pausa');cerrar()
  g.ms=0;reloj();ok(g.fase==='serie','sin fallo automático')
  const limitePie=totalesPie[carta().q]
  for(let i=0;i<limitePie;i++){
   ok(g.fase==='serie'&&g.du.usados.length===i,'contador oral')
   pasarRespuestaOral()
  }
  ok(g.fase==='resultado'&&g.ps.every(p=>p.score===0),'empate oral al agotar la lista')
  reset();atacar(1);dibujar()
 const [a,b]=document.querySelectorAll('.mantener')
 ok(a&&b&&!$('.panel select')&&$('.centro').textContent.includes(carta().tema),'dos tarjetas y tema')
 const puntero=(boton,tipo,id)=>boton.dispatchEvent(new PointerEvent(tipo,{pointerId:id,bubbles:true}))
 puntero(a,'pointerdown',1);puntero(b,'pointerdown',2)
 ok(document.querySelectorAll('.foto.abierta').length===1&&$('.foto strong').textContent===carta().datos.lista[g.du.secretos[0]],'solo una identidad')
 puntero(a,'pointerup',1);ok(!$('.foto strong'),'soltar oculta')
 puntero(b,'pointerdown',3);puntero(b,'pointercancel',3);ok(!$('.abierta'),'cancelar oculta')
 b.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true}))
 ok($('.foto strong').textContent===carta().datos.lista[g.du.secretos[1]],'identidad derecha')
 window.dispatchEvent(new Event('blur'));ok(!$('.abierta'),'ocultar al salir')
 const claveRetrato=norm(carta().datos.lista[g.du.secretos[0]])
 retratos.set(claveRetrato,ilustracion(0))
 puntero(a,'pointerdown',5)
 const imagen=$('.foto.abierta img')
 ok(imagen&&!$('.foto.abierta svg')&&$('.foto.abierta strong'),'foto sin insignia')
 imagen.dispatchEvent(new Event('error'))
 ok(!$('.foto.abierta img')&&$('.foto.abierta svg'),'respaldo si falla el retrato')
 puntero(a,'pointerup',5)
 puntero(a,'pointerdown',6)
 const anteriorFoto=$('.foto.abierta img')
 puntero(a,'pointerup',6)
 anteriorFoto.dispatchEvent(new Event('error'))
 ok(!$('.foto svg')&&!$('.foto img')&&!$('.foto strong'),'un error tardío no revela el personaje')
 retratos.delete(claveRetrato)
 puntero(a,'pointerdown',4);continuar();pintar();ok(!$('.abierta')&&!pulsacion,'recarga privada')
 }

 reset();dibujar()
 const primera=JSON.stringify(g)
 tirar();dibujar()
 // El historial del navegador conserva la pregunta vista incluso al recuperar el turno anterior.
 const esperada=JSON.parse(primera)
 if(browser)esperada.historia.preguntas=[...new Set([...esperada.historia.preguntas,g.id])]
 localStorage.setItem(clave,'{')
 ok(JSON.stringify(recuperar())===JSON.stringify(esperada),'copia anterior')
 g=recuperar();guardar()
 localStorage.setItem(clave,primera+' ')
 ok(!guardar()&&localStorage.getItem(clave)===primera+' ','conflicto entre pestañas')
 g=recuperar()
 for(let cantidad=2;cantidad<=6;cantidad++){
  nueva(nombres.slice(0,cantidad));dibujar()
  prepararAtaque();dibujar();seleccionarRival(0);ok(g.fase==='rival','ataque propio')
  seleccionarRival(cantidad-1);dibujar();elegirModo(1);dibujar();cancelarAtaque()
  ok(g.fase==='mesa'&&!actual().ataques&&!actual().score,'cancelación gratis')
  g.ps[cantidad-1].bien=4
  g.ps[0].bien=5;g.ps[0].gana=3
  finalizar();dibujar()
  ok(g.t===cantidad-1&&g.fase==='modalidad','elige quien más preguntas acertó')
  const ganador=g.t
  for(let j=1;j<cantidad;j++){
   const modo=j%4
   if(browser)$('.modos').children[modo].click()
   else elegirModo(modo)
   dibujar()
   if(browser)$('.oferta button').click()
   else elegirTema(0)
   dibujar()
   if(modo===0){estimar(g.du.a);estimar(0)}
   else decidir(0)
   dibujar()
  }
  ok(g.rey===ganador&&g.fase==='fin'&&g.ps.every(p=>p.score===0),'campeón sin alterar puntos')
 }
 for(const modo of [0,1,2]){
  reset();prepararAtaque();seleccionarRival(1);elegirModo(modo);tirarAtaque();dibujar()
  const anterior=JSON.parse(JSON.stringify(g))
  anterior.total=banco.length
  delete anterior.version
  anterior.jugados={}
  anterior.ps[0].score=-15
  anterior.oferta=anterior.oferta.slice(0,3)
  const migrada=leerEstado(JSON.stringify(anterior))
  ok(migrada?.ps[0].score===0&&migrada.oferta.length===15,'devolución de anticipo')
  ok(leerEstado(JSON.stringify(migrada)).ps[0].score===0,'devolución única')
  const estado=JSON.stringify(g)
  const ofertaVieja=g.oferta.slice(0,10)
  const ampliacion=leerEstado(JSON.stringify({...g,oferta:ofertaVieja}))
  ok(ampliacion?.oferta.length===15&&ofertaVieja.every((t,i)=>ampliacion.oferta[i]===t),'conservar los diez temas guardados')
  for(let i=0;i<15;i++){
   g=leerEstado(estado)
   const elegido=g.oferta[i]
   elegirTema(i)
   ok(carta().tema===elegido&&validarEstado(g),'elección '+i+' en '+modos[modo])
  }
 }
 for(const modo of [0,1,2,3])for(const win of (modo?[0,1,null]:[0,1])){
  reset();atacar(modo,5);dibujar()
  const p=carta().p
  if(modo===3){
   ok(g.fase==='mentiroso'&&g.usadas.length===0&&tiempoPregunta()===null,'modo manual guardado')
   if(browser){
    const panelActual=$('main .panel')
    ok([...panelActual.querySelectorAll('button')].map(b=>b.textContent).join('|')==='Gana Ali|Empata|Gana Fran','tres resultados manuales')
    const texto='Nombrá cinco personajes\n</textarea><b>Extra</b> & más'
    const campo=$('#consigna')
    ok(!campo.value&&getComputedStyle(campo).textAlign==='center'&&$('.reto').textContent.includes('Ali'),'consigna centrada del atacante')
    campo.value=texto
    campo.dispatchEvent(new Event('input',{bubbles:true}))
    ok(recuperar().du.consigna===texto,'consigna guardada al escribir')
    dibujar()
    ok($('#consigna').value===texto&&!$('.reto b'),'consigna como texto al restaurar')
   }
  }
  tirarAtaque();consumir(1)
  ok(actual().score===0&&!g.mod,'tirada gratis sin comodines')
  if(modo===0){
   estimar(1);dibujar();estimar(1);dibujar()
   g.fase='numero';estimar(win===0?g.du.a:0);estimar(win===1?g.du.a:0)
  }else if(browser)document.querySelectorAll('.veredicto button')[win===null?1:win*2].click()
  else decidir(win)
  ok(actual().score===(win===null?0:win===0?p:-15)&&g.ps[5].score===(win===null?0:win===0?-15:p),'saldo duelo')
  ok(g.detalle.includes('Ali '+(actual().score>0?'+':'')+actual().score+' · Fran '+(g.ps[5].score>0?'+':'')+g.ps[5].score),'balance visible')
  dibujar();pasar();dibujar()
 }
 for(const d of [0,1,2,3])for(const ayuda of [null,'mitad','pista'])for(const m of [null,1,2]){
  reset()
  const c=banco.find(c=>c.d===d&&c.opciones)
  g.mazos[d].splice(g.mazos[d].indexOf(c.id),1)
  g.id=c.id;g.op=mezcla(c.opciones);g.fase='pregunta'
  if(m){consumir(m);consumir(m===1?2:1)}
  if(ayuda){consumir(0,ayuda);consumir(0)}
  ok(g.op.length===(ayuda==='mitad'?2:4)&&g.op.includes(c.respuestas[0]),'opciones')
  ok(actual().stock.join()===[ayuda?9:10,m===1?6:7,m===2?6:7].join(),'saldo comodines')
  dibujar()
  if(browser&&ayuda==='mitad')ok(document.querySelectorAll('#opciones input').length===2,'50/50 visible')
  const conPista=[[1,1,2],[2,4,6],[4,8,11],[8,14,21]]
  const pts=ayuda==='pista'?conPista[d][m??0]:Math.round(puntos[d]*(m?m+1:1)*(ayuda?2:3)/3)
  if(browser)ok($('.ayudas').textContent.includes('La pista suma')===(d>=2),'aviso por dificultad')
  resolver(g.t,'');resolver(g.t,'')
  ok(actual().score===pts&&actual().max===pts,'redondeo')
  dibujar()
 }
 for(const ayuda of ['mitad','pista']){
  nueva(['Ali','Bea'])
  const c=banco.find(c=>c.d===3&&c.opciones)
  g.mazos[3].splice(g.mazos[3].indexOf(c.id),1)
  g.id=c.id;g.op=mezcla(c.opciones);g.fase='pregunta'
  ok(premio(null,'pista')===8&&premio(null,'mitad')===7,'pista y mitad con premios distintos')
  if(browser)ok(poderes().includes('Premio +8 pts')&&poderes().includes('Premio +7 pts'),'precios visibles')
  consumir(0,ayuda);resolver(-1,'',true);dibujar();pasar()
  tirar();ok(disponible(0),'ayuda independiente por jugador')
  resolver(1,'');pasar()
  atacar(3);decidir(null);pasar()
  tirar();resolver(1,'');pasar()
  tirar();dibujar();consumir(0,'mitad');consumir(0)
  ok(!disponible(0)&&!g.ayuda&&actual().stock[0]===9&&disponible(1)&&disponible(2),'bloqueo tras duelo y recarga')
  resolver(0,'');pasar();tirar();resolver(1,'');pasar();tirar()
  ok(disponible(0),'recuperar ayuda después de una pregunta')
 }
 reset()
 g.ps[0].bien=4;g.ps[1].bien=3;g.ps[2].bien=2
 finalizar();elegirModo(2);elegirTema(0);dibujar()
 decidir(null);dibujar()
 ok(g.fase==='modalidad'&&g.t===0&&g.obj===1&&g.usadas.length===1,'empate oral en el desempate')
 elegirModo(1);elegirTema(0);decidir(1);dibujar()
 ok(g.t===1&&g.obj===2&&g.finalistas.length===5,'sigue el ganador y elige el siguiente duelo')
 reset()
 localStorage.removeItem(claveVistas)
 reset();tirar()
 const original={...g,version:4,op:['A','B','C','D'],ayuda:'mitad'}
 delete original.vistas
 const reabierta=leerEstado(JSON.stringify(original))
 ok(reabierta?.version===5&&reabierta.vence===original.vence,'pregunta pendiente de otra edición')
 ok(reabierta.op?reabierta.op.length===2&&reabierta.op.includes(carta().respuestas[0]):reabierta.ayuda==='pista','ayuda migrada')
 localStorage.removeItem(claveHistoria)
 reset()
 const ejemplo=banco.find(c=>c.tema==='VALORANT'&&c.respuestas[0]==='Jett')
 for(const tarde of [false,true]){
  reset()
  g.mazos[ejemplo.d].splice(g.mazos[ejemplo.d].indexOf(ejemplo.id),1)
  g.id=ejemplo.id;g.op=ejemplo.opciones;g.fase='pregunta'
  ok(!fotoDeResultado(ejemplo),'ocultar retrato antes del veredicto')
  resolver(-1,'',tarde);dibujar()
  ok(fotoDeResultado(ejemplo).includes('Jett'),'imagen al fallar o vencer el reloj')
  if(browser)ok($('.revelacion img')?.alt==='Jett','retrato visible al fallar')
 }
 localStorage.removeItem(claveHistoria)
 localStorage.removeItem(claveVistas)
 reset()
 const temasIniciales=new Set()
 for(let i=0;i<temas.length;i++){
  tirar();temasIniciales.add(carta().tema);resolver(-1,'');pasar()
 }
 ok(temasIniciales.size===temas.length,'cada tema se estrena antes de repetir')
 reset()
 g.porNivel=banco.length/4-25
 g.mazos=g.mazos.map(m=>m.filter(id=>Number(id.split('-')[1])<g.porNivel))
 tirar()
 const primeraId=g.id
 resolver(0,'');pasar()
 const saldo=g.ps[0].score
 g.historia.preguntas=banco.filter(c=>Number(c.id.split('-')[1])<g.porNivel).map(c=>c.id)
 const viejaCantidad=g.porNivel
 g=leerEstado(JSON.stringify(g))
 ok(g.t===1&&g.ps[0].score===saldo&&saldo>0&&g.historia.preguntas.includes(primeraId)&&!g.mazos.flat().includes(primeraId),'ampliar manteniendo historial, turno y saldo')
 ok(g.mazos.flat().length===banco.length-1&&avatar(0)===avatar(0,perfilBase(0)),'partida previa a la personalización')
 tirar()
 ok(Number(g.id.split('-')[1])>=viejaCantidad,'priorizar la última tanda')
 reset()
 const antiguas=banco.filter(c=>Number(c.id.split('-')[1])<90)
 g.mazos=g.mazos.map(m=>m.filter(id=>Number(id.split('-')[1])<90))
 g.historia.preguntas=antiguas.map(c=>c.id)
 tirar();g.vencePregunta=Date.now()+15000
 const pendiente=g.id,vence=g.vencePregunta
 g.ciclos=1
 g.log=Array(antiguas.length).fill('Turno anterior')
 delete g.completadas
 delete g.historia
 delete g.porNivel
 g=leerEstado(JSON.stringify(g))
 ok(g.id===pendiente&&g.vencePregunta===vence&&g.mazos.flat().length===banco.length-1,'ampliar sin perder el turno')
 resolver(-1,'');pasar()
 const nuevasDePartida=new Set(banco.filter(c=>Number(c.id.split('-')[1])>=90||esReemplazo(c.id)&&c.id!==pendiente).map(c=>c.id))
 while(nuevasDePartida.size){
  tirar()
  ok(nuevasDePartida.delete(g.id),'primero las ampliaciones y reemplazos sin estrenar')
  resolver(-1,'');pasar()
 }
 for(const tema of ['GOTY','Jujutsu Kaisen'])ok(banco.slice(1360,1460).filter(c=>c.tema===tema).length===50,'ronda 11 · '+tema)
 const prioritarios=[1,2,3,6,7,8,11,13,14,15,20]
 for(const v of variantes){
  const c=cartaElegida({tipo:v.tipo,variante:v.id,ataque:2})
  ok(c.q===(v.tipo===quien?v.tema:v.q),'título de duelo '+v.id)
 }
 const ronda17=banco.slice(1960,3000)
 for(let d=0;d<4;d++){
  const lote=ronda17.filter(c=>c.d===d)
  ok(lote.length===260&&lote.every((c,j)=>c.id===d+'-'+(490+j)),'ronda 17 e identificadores '+d)
  for(const tema of temas)ok([11,12].includes(lote.filter(c=>c.tema===tema).length),'ronda 17 por nivel '+tema)
 }
 for(const tema of temas)ok([47,48].includes(ronda17.filter(c=>c.tema===tema).length),'distribución ronda 17 '+tema)
 const ronda16=banco.slice(1860,1960)
 for(let d=0;d<4;d++){
  const lote=ronda16.filter(c=>c.d===d)
  ok(lote.length===25&&lote.every((c,j)=>c.id===d+'-'+(465+j)),'ronda 16 e identificadores '+d)
 }
 for(const tema of prioritarios){
  const cantidad=ronda16.filter(c=>c.tema===temas[tema-1]).length
  ok(cantidad===9||cantidad===10,'distribución ronda 16 '+tema)
 }
 const ronda15=banco.slice(1760,1860)
 for(let d=0;d<4;d++){
  const lote=ronda15.filter(c=>c.d===d)
  ok(lote.length===25&&lote.every((c,j)=>c.id===d+'-'+(440+j)),'ronda 15 e identificadores '+d)
 }
 for(const tema of prioritarios){
  const cantidad=ronda15.filter(c=>c.tema===temas[tema-1]).length
  ok(cantidad===9||cantidad===10,'distribución ronda 15 '+tema)
 }
 const ronda14=banco.slice(1660,1760)
 for(let d=0;d<4;d++){
  const lote=ronda14.filter(c=>c.d===d)
  ok(lote.length===25&&lote.every((c,j)=>c.id===d+'-'+(415+j)),'ronda 14 e identificadores '+d)
 }
 for(const tema of prioritarios){
  const cantidad=ronda14.filter(c=>c.tema===temas[tema-1]).length
  ok(cantidad===9||cantidad===10,'distribución ronda 14 '+tema)
 }
 const ronda13=banco.slice(1560,1660)
 for(let d=0;d<4;d++){
  const lote=ronda13.filter(c=>c.d===d)
  ok(lote.length===25&&lote.every((c,j)=>c.id===d+'-'+(390+j)),'ronda 13 e identificadores '+d)
 }
 for(const tema of prioritarios){
  const cantidad=ronda13.filter(c=>c.tema===temas[tema-1]).length
  ok(cantidad===9||cantidad===10,'distribución ronda 13 '+tema)
 }
 const ronda12=banco.slice(1460,1560)
 for(let d=0;d<4;d++){
  const lote=ronda12.filter(c=>c.d===d)
  ok(lote.length===25&&lote.every((c,j)=>c.id===d+'-'+(365+j)),'ronda 12 e identificadores '+d)
 }
 for(const tema of prioritarios){
  const cantidad=ronda12.filter(c=>c.tema===temas[tema-1]).length
  ok(cantidad===9||cantidad===10,'distribución ronda 12 '+tema)
 }
 const totales=temas.map(t=>banco.filter(c=>c.tema===t).length)
 ok(Math.min(...totales.filter((_,i)=>prioritarios.includes(i+1)))>Math.max(...totales.filter((_,i)=>!prioritarios.includes(i+1))),'balance entre grupos')
 ok(temas[18]==='Brawlhalla'&&totales[18]>=40,'reemplazo del tema 19')
 reset()
 const reemplazo=banco.find(c=>esReemplazo(c.id)&&c.opciones)
 g.mazos=g.mazos.map(m=>m.filter(id=>Number(id.split('-')[1])<265))
 g.porNivel=265
 g.historia={preguntas:[reemplazo.id,'0-0'],variantes:[22],manual:['Amnesia']}
 g.vistas=[reemplazo.id,'0-0']
 const migrada=leerEstado(JSON.stringify(g))
 ok(migrada.historia.preguntas.join()==='0-0'&&migrada.historia.brawlhalla.preguntasAnteriores.includes(reemplazo.id)&&!migrada.historia.variantes.length&&!migrada.historia.manual.length,'separar historial de Amnesia')
 g.mazos[reemplazo.d]=g.mazos[reemplazo.d].filter(id=>id!==reemplazo.id)
 Object.assign(g,{id:reemplazo.id,fase:'pregunta',op:['A','B','C','D'],ultimoTema:'Amnesia'})
 const abierta=leerEstado(JSON.stringify(g))
 ok(abierta.id===reemplazo.id&&abierta.op.includes(reemplazo.respuestas[0])&&abierta.historia.preguntas.includes(reemplazo.id),'actualizar opciones pendientes del tema 19')
 for(const modo of [0,1,2,3]){
  localStorage.removeItem(claveHistoria)
  reset();atacar(modo);dibujar()
  const tema=g.temaDuelo
  reset();prepararAtaque();seleccionarRival(1);elegirModo(modo);tirarAtaque()
  ok(!g.oferta.includes(tema),'juegos inéditos por modalidad')
  if(modo===3)continue
  const grupo=pendientes(g,g.tipo,tema)
  g.historia.variantes=grupo.slice(1).map(v=>v.id)
  g.oferta[0]=tema
  elegirTema(0)
  ok(g.variante===grupo[0].id,'última variante inédita')
 }
 localStorage.removeItem(claveHistoria)
 localStorage.removeItem(claveVistas)
 if(!browser){
  const historial=new Set()
  for(let i=0;i<banco.length;i++){
   if(i%23===0)reset()
   tirar()
   ok(!historial.has(g.id),'repetida entre partidas '+g.id)
   historial.add(g.id);guardar();resolver(-1,'');pasar()
  }
  ok(historial.size===banco.length,'banco entre partidas')
  reset();tirar()
  ok(g.vistas.length===1,'reiniciar el historial solo tras completar el banco')
 }
 localStorage.removeItem(claveVistas)
 reset()
 const vistas=new Set()
 while(vistas.size<banco.length){
  const t=g.t
  tirar();tirar()
  const c=carta()
  ok(g.fase==='pregunta'&&!c.datos&&!vistas.has(c.id),'pregunta única')
  vistas.add(c.id);dibujar()
  if(browser){
   ok(!$('.revelacion')&&!fotoDeResultado(c),'sin pistas visuales antes de confirmar')
   ok($('.panel').textContent.includes(c.tema)&&$('.paisaje img').getAttribute('src')===ilustracion(temas.indexOf(c.tema)),'tema')
   if(g.op)document.querySelectorAll('input[type=radio]')[g.op.indexOf(c.respuestas[0])].click()
   else $('#dato').value=c.respuestas[0]
   if(disponible(0)){
    $('.poderes button').click()
    ok($('.pista').textContent.includes(c.h),'pista de la pregunta')
   }
   if(disponible(2))$('.poderes button:last-child').click()
   if(!g.op)ok($('#dato').value===c.respuestas[0],'borrador')
   $('.panel form button').click()
  }else resolver(t,'')
  ok(g.fase==='resultado'&&g.ok,'respuesta '+c.id)
  const foto=imagenDe(c.tema,c.respuestas[0])
  if(foto){
   ok(fotoDeResultado(c).includes(foto),'retrato correcto '+c.id)
   if(browser)ok($('.revelacion img')?.getAttribute('src')===foto,'imagen visible al acertar')
  }
  dibujar();pasar()
 }
 ok(vistas.size===banco.length&&g.mazos.flat().length===0,'banco agotado');dibujar()
 const previo=g.ultimoTema
 tirar();dibujar()
 ok(g.ciclos===1&&g.fase==='pregunta'&&carta().tema!==previo,'nuevo ciclo')
 reset()
 for(const tipo of modosConBanco){
  while(juegosDe(tipo).length){
   const limite=tipo===num?10:5
   for(let i=0;i<limite;i++){
    prepararAtaque();seleccionarRival((g.t+1)%g.ps.length);elegirModo(modos.indexOf(tipo));tirarAtaque()
    const temaActivo=g.oferta[0]
    const opciones=pendientes(g,tipo,temaActivo)
    ok(opciones.length>0&&g.oferta.every(t=>pendientes(g,tipo,t).length>0),'solo se ofrecen juegos disponibles')
    elegirTema(0)
    ok(opciones.some(v=>v.id===g.variante)&&pendientes(g,tipo,temaActivo).length===opciones.length-1,'descontar variante')
    if(opciones.length===1){
     ok(!juegosDe(tipo).includes(temaActivo),'juego agotado')
     dibujar()
    }
    if(tipo===num){estimar(g.du.a);estimar(0)}else decidir(null)
    pasar()
    if(!juegosDe(tipo).length)break
   }
  }
  dibujar()
 }
 ok(g.fase==='mesa'&&g.usadas.length===variantes.length&&hayDuelos(),'sin variantes sigue Mentiroso')
 reset();g.usadas=variantes.map(v=>v.id)
 prepararAtaque();seleccionarRival(5)
 if(browser){pintar();$('.modos button:last-child').click()}else elegirModo(3)
 ok(g.fase==='temas'&&g.oferta.length===15&&actual().ataques===1&&[2,3].includes(g.ataque),'dado automático')
 const elegidoManual=g.oferta[14],valorManual=g.ataque
 dibujar()
 if(browser)$('.oferta button:last-child').click()
 else elegirTema(14)
 ok(g.fase==='mentiroso'&&carta().tema===elegidoManual&&g.ataque===valorManual,'juego manual')
 decidir(null);pasar();tirar();ok(g.fase==='pregunta','pregunta tras modo manual')
 reset();g.usadas=variantes.map(v=>v.id)
 finalizar();dibujar()
 ok(g.fase==='modalidad','desempate manual sin variantes')
 for(let i=0;i<5&&g.finalistas;i++){elegirModo(3);elegirTema(0);decidir(0)}
 ok(g.fase==='fin'&&g.ps.every(p=>p.score===0),'desempate sin puntos')
 if(!browser){
  for(let cantidad=2;cantidad<=6;cantidad++)for(const soloAtaques of [true,false]){
   nueva(nombres.slice(0,cantidad))
   const saldos=g.ps.map(()=>0)
   for(let i=0;i<400;i++){
    const t=i%cantidad,r=(t+1)%cantidad
    ok(g.t===t&&g.fase==='mesa','rotación')
    if((soloAtaques||i%4===0)&&hayDuelos()){
     atacar(juegosDe(modos[i%4]).length?i%4:modos.findIndex(m=>juegosDe(m).length),r)
     const p=carta().p
     if(i%2){saldos[t]-=15;saldos[r]+=p}
     else{saldos[t]+=p;saldos[r]-=15}
     if(carta().tipo===num){estimar(i%2?0:g.du.a);estimar(i%2?g.du.a:0)}
     else decidir(i%2)
    }else{
     tirar();consumir(i%2+1);consumir(0)
     if(i%5)saldos[t]+=Math.round(carta().p*(g.mod?g.mod+1:1)*(g.ayuda?2:3)/3)+Number(g.ayuda==='pista'&&carta().d>=2)
     resolver(i%5?t:-1,'')
    }
    ok(g.ps.every((p,j)=>p.score===saldos[j]),'balance '+i)
    if(i%11===0)dibujar()
    pasar()
   }
   finalizar()
   while(g.fase==='modalidad'){
    elegirModo(modos.findIndex(m=>juegosDe(m).length));elegirTema(0)
    if(g.tipo===num){estimar(g.du.a);estimar(0)}else decidir(0)
   }
   if(g.fase==='numero'){const k=g.du.ids.length;for(let j=0;j<k;j++)estimar(j?0:g.du.a)}
   ok(g.fase==='fin'&&g.ps[g.rey].score===Math.max(...saldos),'campeón de simulación');dibujar()
  }
 }
 if(browser){reiniciar();pintar()}
 console.log(n+' comprobaciones correctas')
}
