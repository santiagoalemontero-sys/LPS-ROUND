const test=require('node:test')
const assert=require('node:assert/strict')
const {once}=require('node:events')
const {io}=require('socket.io-client')
const {crearServidor}=require('./servidor/index.cjs')
const {Sala}=require('./servidor/sala.cjs')
const m=require('./servidor/motor.cjs')
const {categorias,respuesta,adivina}=require('./servidor/respuestas.cjs')
const perfil=i=>({nombre:'Jugador '+i,figura:i,paleta:i})
test('la ronda 15 se juega también en las salas y no renumera las anteriores',()=>{
  const sala=new Sala('BANCO')
  for(let i=0;i<2;i++)sala.unir({},perfil(i))
  sala.iniciar()
  assert.ok(m.total>=1860)
  for(let d=0;d<4;d++){
    const mazo=sala.g.mazos[d]
    for(let i=365;i<465;i++)assert.ok(mazo.includes(d+'-'+i))
  }
})
const esperar=async f=>{
  for(let i=0;i<300;i++){
    if(f())return
    await new Promise(r=>setTimeout(r,10))
  }
  assert.fail('No se recibió el estado esperado')
}

test('cuatro dispositivos, privacidad, turnos y cuatro duelos',{timeout:30000},async t=>{
  const app=crearServidor(),clientes=[],estados=[],sesiones=[]
  app.http.listen(0,'127.0.0.1')
  await once(app.http,'listening')
  const url='http://127.0.0.1:'+app.http.address().port
  t.after(()=>{clientes.forEach(c=>c.close());app.io.close()})
  async function conectar(i){
    const c=io(url,{transports:['websocket'],forceNew:true,reconnection:false})
    c.on('estado',s=>estados[i]=s)
    clientes[i]=c
    await once(c,'connect')
    return c
  }
  const enviar=(i,evento,d)=>clientes[i].timeout(3000).emitWithAck(evento,d)
  const accion=(i,tipo,valor)=>enviar(i,'accion',{tipo,valor,seq:estados[i].seq,epoca:estados[i].epoca})
  async function jugar(i,tipo,v){
    const viejo=estados[i],r=await accion(i,tipo,v)
    assert.ok(r.ok,tipo+': '+r.error)
    await esperar(()=>estados[i].seq!==viejo.seq||estados[i].epoca!==viejo.epoca)
    await esperar(()=>estados.every((s,k)=>!clientes[k].connected||s.epoca===estados[i].epoca))
  }
  for(let i=0;i<4;i++){
    await conectar(i)
    const datos={crear:i===0,codigo:sesiones[0]?.codigo,...perfil(i)}
    if(i===1){
      assert.ok((await enviar(i,'entrar',{...datos,nombre:'JUGADÓR 0'})).error)
      assert.ok((await enviar(i,'entrar',{...datos,paleta:0})).error)
    }
    sesiones[i]=await enviar(i,'entrar',datos)
    assert.ok(sesiones[i].token)
  }
  await esperar(()=>estados.every(s=>s.jugadores.length===4))
  const sala=app.salas.get(sesiones[0].codigo)
  assert.ok((await accion(1,'iniciar')).error)
  await jugar(0,'iniciar')
  assert.ok((await accion(1,'tirar')).error)
  await jugar(0,'tirar')
  assert.equal(new Set(estados.map(s=>s.fin)).size,1)
  assert.equal(estados[1].carta.respuestas,undefined)
  assert.equal(estados[1].carta.datos,undefined)
  const limite=estados[0].fin
  await jugar(0,'poder',1)
  assert.equal(estados[0].fin,limite)
  m.usar(sala.g)
  const c=m.carta()
  await jugar(0,'responder',c.respuestas[0])
  await esperar(()=>estados.every(s=>s.jugadores[0].score===c.p*2))
  assert(estados.every(s=>s.resultado.enviada===c.respuestas[0]&&s.resultado.correcta===c.respuestas[0]))
  await jugar(0,'pasar')
  async function duelo(i,j,modo){
    await jugar(i,'ataque')
    await jugar(i,'rival',j)
    await jugar(i,'modo',modo)
    if(modo!==3)await jugar(i,'dado')
    await jugar(i,'tema',0)
  }
  await duelo(1,2,0)
  assert.ok((await accion(0,'numero',25)).error)
  const primero=estados[1].carta.q
  await jugar(1,'numero',77777)
  assert(!JSON.stringify(estados[2]).includes('77777'))
  assert.ok((await accion(1,'numero',8)).error)
  await jugar(2,'numero',77777)
  assert.notEqual(estados[1].carta.q,primero)
  assert.equal(estados[1].anterior.pregunta,primero)
  assert.equal(estados[1].carta.tema,estados[2].carta.tema)
  const a=sala.g.du.a
  await Promise.all([jugar(1,'numero',a),jugar(2,'numero',0)])
  await esperar(()=>estados.every(s=>s.fase==='resultado'))
  assert.equal(estados[3].resultado.ganador,1)
  assert.equal(estados[3].jugadores[2].score,-15)
  await jugar(1,'pasar')
  await duelo(2,3,1)
  assert.notEqual(estados[2].identidad,estados[3].identidad)
  assert(!estados[0].identidad&&!estados[1].retrato&&!estados[2].secretos)
  assert.ok((await accion(0,'adivinar',estados[2].identidad)).error)
  const identidad=estados[3].identidad
  clientes[3].close()
  await esperar(()=>!estados[0].jugadores[3].conectado)
  await conectar(3)
  assert.ok((await enviar(3,'entrar',sesiones[3])).ok)
  await esperar(()=>estados.every(s=>s.jugadores[3].conectado))
  assert.equal(estados[3].identidad,identidad)
  await jugar(2,'adivinar','zzzzzzzz')
  assert.equal(estados[2].intentos,2)
  await jugar(2,'adivinar',identidad)
  assert.equal(estados[2].resultado.ganador,2)
  assert.deepEqual(estados[2].resultado.misIntentos,['zzzzzzzz',identidad])
  assert(estados.every(s=>!s.resultado.propuestas))
  assert(!estados[0].resultado.misIntentos)
  await jugar(2,'pasar')
  await duelo(3,0,2)
  const q=estados[3].carta.q
  const palabra=[...categorias.get(q).keys()][0],fin=estados[3].fin
  assert.ok((await accion(3,'palabra','noexiste000')).error)
  assert.equal(estados[3].fin,fin)
  await jugar(3,'palabra',palabra)
  assert.equal(estados[3].activo,0)
  assert.ok((await accion(0,'palabra',palabra)).error)
  sala.g.du.fin=Date.now()-1
  await esperar(()=>estados.every(s=>s.fase==='resultado'))
  assert.equal(estados[3].resultado.ganador,3)
  await jugar(3,'pasar')
  await duelo(0,1,3)
  await jugar(0,'consigna','Cinco ejemplos')
  assert.ok((await accion(0,'fallo',0)).error)
  assert.equal(estados[0].arbitro,2)
  clientes[2].close()
  await esperar(()=>estados[3].arbitro===3)
  await jugar(3,'fallo',1)
  await esperar(()=>estados[0].resultado?.ganador===1)
  assert.deepEqual(estados[3].jugadores,estados[0].jugadores)
  clientes[0].close()
  await esperar(()=>!estados[1].jugadores[0].conectado)
  sala.jugadores[0].ausente-=31000
  await esperar(()=>estados[1].host===1&&estados[1].turno===1)
})

test('desempates, reloj, aislamiento y límites de intentos',()=>{
  const sala=new Sala('PRUEBA')
  const js=[0,1].map(i=>sala.unir({},perfil(i)))
  const jugar=(i,tipo,valor)=>sala.accion(js[i],{tipo,valor,epoca:sala.epoca,seq:js[i].seq})
  sala.iniciar()
  const g=sala.g
  jugar(0,'tirar')
  sala.reloj(g.vencePregunta)
  assert.equal(g.fase,'resultado')
  assert.equal(g.ps[0].score,0)
  jugar(0,'pasar')
  jugar(1,'ataque');jugar(1,'rival',0)
  assert.throws(()=>jugar(1,'modo',3))
  jugar(1,'modo',1);jugar(1,'dado');jugar(1,'tema',0)
  for(let i=0;i<3;i++)jugar(0,'adivinar','zzzzzzz')
  assert.throws(()=>jugar(0,'adivinar','zzzzzzz'))
  for(let i=0;i<3;i++)jugar(1,'adivinar','zzzzzzz')
  assert.equal(g.ok,null)
  jugar(1,'pasar')
  jugar(0,'ataque');jugar(0,'rival',1);jugar(0,'modo',0);jugar(0,'dado');jugar(0,'tema',0)
  const tema=g.temaDuelo,q=g.du.q
  sala.reloj(g.du.fin)
  assert.equal(tema,g.temaDuelo)
  assert.notEqual(q,g.du.q)
  jugar(1,'numero',0)
  sala.reloj(g.du.fin)
  assert.equal(sala.resultado.ganador,1)
  g.ps.forEach(p=>p.score=0)
  sala.reloj(g.vence)
  assert.equal(g.fase,'modalidad')
  jugar(g.t,'modo',0);jugar(g.t,'tema',0)
  jugar(0,'numero',g.du.a);jugar(1,'numero',0)
  assert.equal(g.rey,0)
  assert.equal(g.ps[0].score,0)
  assert.equal(g.fase,'fin')
  assert.equal(respuesta('Mobs de Minecraft','ZOMBIE'),respuesta('Mobs de Minecraft','zombi'))
  assert(adivina(['Satoru Gojo','Yuta'],'Satoru Gojo','GOJŌ'))
  assert.equal(categorias.size,110)
})

test('Alphis se acepta como variante de Alphys y conserva la respuesta enviada',()=>{
  const sala=new Sala('NOMBRES')
  const js=[0,1].map(i=>sala.unir({},perfil(i)))
  sala.iniciar()
  const j=js[0],g=sala.g
  const accion=(tipo,valor)=>sala.accion(j,{tipo,valor,epoca:sala.epoca,seq:j.seq})
  g.historia.preguntas=g.mazos.flat().filter(id=>id!=='1-126')
  accion('tirar')
  assert.equal(sala.vista(j).resultado,null)
  accion('responder','Alphis')
  const r=sala.vista(j).resultado
  assert.equal(r.enviada,'Alphis')
  assert.equal(r.correcta,'Alphys')
  assert.equal(r.variante,true)
  assert.equal(g.ps[0].score,3)
  assert(adivina(['Alphys','Undyne'],'Alphys','Alphis'))
  assert(!adivina(['Alphys','Undyne'],'Alphys','Undine'))
  assert.equal(respuesta('Personajes de Undertale','Alphis'),'Alphys')
})
