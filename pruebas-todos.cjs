const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {Sala}=require('./servidor/sala.cjs'),{respaldos}=require('./servidor/respaldo.cjs')
const {io}=require('socket.io-client'),{crearServidor}=require('./servidor/index.cjs')
const m=require('./servidor/motor.cjs'),T=m.Todos
const ctx=vm.createContext({console})
for(const [,f] of fs.readFileSync('index.html','utf8').matchAll(/<script src="([\w.-]+\.js)"/g)){
 if(!['juego.js','identidades.js','imagenes.js','ambiente.js'].includes(f))vm.runInContext(require('./scripts/recursos.cjs').leerBanco(f),ctx)
}
const {datos,palabras,cargar,local}=vm.runInContext('({datos:bancoTodos,palabras:lexicoTodos.split(" "),cargar:leerEstado,local:Todos})',ctx)
const perfil=i=>({nombre:'Persona '+i,figura:i,paleta:i})
function sala(n){
 const a=new Sala('ABCD1234')
 for(let i=0;i<n;i++)a.unir({},perfil(i))
 a.iniciar()
 return a
}
function jugar(a,i,tipo,valor,t=Date.now()){
 const j=a.jugadores[i]
 a.accion(j,{tipo,valor,seq:j.seq,epoca:a.epoca},t)
}
function evento(n,modo,juego=0){
 const a=sala(n),s=a.g
 s.turnosTodos=T.cuota(n)-1
 jugar(a,0,'tirar')
 a.reloj(s.vencePregunta)
 a.reloj(s.auto)
 const e=s.evento
 e.modo=modo;e.juego=modo===1?null:juego
 while(['portada','modos','juegos'].includes(e.paso))a.reloj(e.fin)
 return a
}
const act=(a,i,accion,valor,t)=>jugar(a,i,'todos',{accion,valor},t??a.g.evento.inicio+1)
function pasarTodos(a){
 for(let j=0;j<a.jugadores.length;j++)act(a,j,'listo')
}
const entidad=e=>datos[e.juego].fichas[e.indice]
const check=a=>assert.ok(cargar(JSON.stringify(a.g)),a.g.fase+' '+a.g.evento?.paso)
test('Banco de los trece universos y diccionario',()=>{
 const all=new Set()
 assert.equal(datos.length,13)
 for(const b of datos){
  assert.equal(b.fichas.length,51)
  assert.equal(new Set(b.fichas.map(f=>f.pistas[0])).size,b.fichas.length,b.juego)
  const claves=new Map()
  for(const f of b.fichas){
   assert(!all.has(f.id));all.add(f.id)
   assert.equal(new Set(f.pistas).size,10,f.nombre)
   assert(f.pistas.every(p=>p.length>4&&!p.includes('undefined')&&!p.toLowerCase().includes(f.nombre.toLowerCase())),f.nombre)
   if(f.imagen)assert(fs.statSync(f.imagen).size>0)
   for(const x of [f.nombre,...f.alias]){
    const k=T.canon(x).replace(/\s+/g,'')
    if(claves.has(k))assert.equal(claves.get(k),f.nombre,k)
    claves.set(k,f.nombre)
   }
  }
 }
 assert.equal(all.size,663)
 assert(T.combinaciones()>50)
 for(let p of ['trabajo','contrato','entrada','niño'])assert(palabras.includes(p))
})
test('Frecuencias, límite de cinco segundos y separación de turnos',()=>{
 for(let n=2;n<=6;n++){
  const a=sala(n),s=a.g,cuota=[0,0,20,24,32,30,30][n]
  assert.equal(T.cuota(n),cuota)
  assert.equal(T.disponibles(n).includes(0),n>=4)
  const fin=s.vence
  for(let ronda=0;ronda<2;ronda++){
   for(let k=1;k<=cuota;k++){
    const i=s.t
    if(k===1){
     jugar(a,i,'ataque');jugar(a,i,'rival',(i+1)%n);jugar(a,i,'modo',0);jugar(a,i,'dado');jugar(a,i,'tema',0)
     a.cerrar(i,{})
     assert(!s.auto);jugar(a,i,'pasar')
    }else{
     jugar(a,i,'tirar')
     const t=Date.now()
     jugar(a,i,'responder',m.carta().respuestas[0],t)
     assert.equal(s.auto,t+5000)
     assert.throws(()=>jugar(a,(i+1)%n,'pasar'))
     a.reloj(t+4999);assert.equal(s.fase,'resultado')
     if(ronda===1){jugar(a,i,'pasar',null,t+4999);assert(!s.auto)}
     a.reloj(t+5000)
    }
    assert.equal(s.fase,k<cuota?'mesa':'todos')
    assert.equal(s.t,(i+1)%n)
   }
   const e=s.evento
   if(n<4)assert.notEqual(e.modo,0)
   check(a)
   e.modo=2;e.juego=1
   a.reloj(e.fin);a.reloj(e.fin);a.reloj(e.fin)
   const usados=new Set()
   for(let j=1;j<=3;j++){
    assert.equal(e.ronda,j);assert(!usados.has(entidad(e).nombre));usados.add(entidad(e).nombre)
    act(a,0,'acierto',entidad(e).nombre)
    check(a);pasarTodos(a)
   }
   assert(s.vence>fin);assert.equal(s.fase,'mesa');assert.equal(s.turnosTodos,0);check(a)
  }
 }
})
test('Vistas privadas, voto único, desempate repetido y ambas victorias',()=>{
 for(const gana of [true,false]){
  const a=evento(4,0),e=a.g.evento,malo=e.infiltrado
  const resto=e.orden.filter(i=>i!==malo),[x,y,z]=resto
  for(let i of e.orden){
   const v=a.vista(a.jugadores[i]).evento
   assert.equal(v.entidad,i===malo?undefined:entidad(e).nombre)
   assert(!('indice' in v||'infiltrado'in v))
   assert.equal(v.imagen,i===malo?undefined:entidad(e).imagen)
  }
  pasarTodos(a)
  const palabras=()=>{
   assert.throws(()=>act(a,e.turno,'palabra','dos palabras'))
   for(let i of e.orden.filter(k=>e.vidas[k])){assert.equal(e.turno,i);act(a,i,'palabra','río')}
   check(a);assert.equal(e.paso,'votar')
  }
  palabras()
  for(let k=0;k<2;k++){
   assert.throws(()=>act(a,x,'votar',x))
   act(a,x,'votar',y);assert.throws(()=>act(a,x,'votar',y))
   assert(!('votos'in a.vista(a.jugadores[y]).evento))
   act(a,y,'votar',x);act(a,z,'votar',y);act(a,malo,'votar',x)
  }
  palabras()
  for(let i of e.orden)act(a,i,'votar',i===x?y:x)
  assert.equal(e.vidas[x],0);palabras()
  assert.throws(()=>act(a,x,'votar',y))
  const pierde=gana?malo:y
  for(let i of [malo,y,z])act(a,i,'votar',i===pierde?z:pierde)
  assert.equal(e.paso,'balance')
  for(const i of [malo,null]){
   const fin=T.vista(a.g,i)
   assert(!('imagen' in fin||'entidad' in fin))
  }
  assert.equal(e.saldo[x],gana?0:-5);assert.equal(e.saldo[malo],gana?-5:15)
  assert.equal(e.saldo[z],gana?5:-5);check(a)
 }
})
test('Bomb Party comparte el reloj y cobra una sola vez por explosión',()=>{
 const a=evento(3,1),e=a.g.evento
 for(let r=1;r<=1;r++){
  assert.equal(e.paso,'cuenta');assert.equal(e.fin-e.inicio,10000)
  assert.equal(e.juego,null);assert(!e.usadas.length);a.reloj(e.fin)
  assert(e.fin-e.inicio>=10000&&e.fin-e.inicio<=20000)
  let t=e.fin,i=e.turno
  assert.equal(e.letras.length,2);assert.equal(e.uso,1);assert.equal(e.ronda,r)
  e.letras=e.anterior='ra'
  assert.throws(()=>act(a,i,'bomba','t r a'))
  assert.throws(()=>act(a,i,'bomba','trazzzzzzz'))
  assert.equal(e.fin,t);act(a,i,'bomba','TRABAJO')
  assert.equal(e.fin,t);assert.equal(e.letras,'ra');assert.equal(e.uso,2)
  assert.throws(()=>act(a,e.turno,'bomba','trabajo'))
  act(a,e.turno,'bomba','entrada',t-100)
  assert.equal(e.fin,t+6900);assert.equal(e.letras,"ra");assert.equal(e.uso,3);check(a)
  while(e.paso==='bomba'){
   const k=e.turno,t=e.fin,l=e.vidas[k],prev=e.letras,u=e.uso
   a.reloj(t);a.reloj(t);assert.equal(e.vidas[k],l-1)
   if(e.paso==="bomba"){assert.equal(e.uso,u%3+1);assert.equal(e.letras===prev,u<3)}
  }
  assert.equal(e.saldo[e.ganan[0]],3)
  for(const i of e.orden)if(!e.vidas[i])assert.equal(e.saldo[i],-3)
  check(a);pasarTodos(a)
 }
 assert.equal(a.g.fase,'mesa')
})
test('Pistas, penalizaciones, pases, décima pista y primera respuesta válida',()=>{
 const a=evento(3,2,10),e=a.g.evento
 const view=()=>a.vista(a.jugadores[0]).evento
 assert.equal(view().pistas.length,1);assert(!view().entidad&&!view().imagen)
 act(a,0,'acierto','X');assert.throws(()=>act(a,0,'paso'));assert.throws(()=>act(a,0,'acierto','a'))
 act(a,1,'paso');act(a,2,'paso')
 assert.equal(e.n,2);assert.equal(e.saldo[0],-3)
 const v=entidad(e).nombre.toUpperCase().replaceAll(' ','   ')
 act(a,1,'acierto',v);assert.throws(()=>act(a,2,'acierto',v))
 assert.equal(e.saldo[1],9);assert.equal(e.saldo[2],0)
 act(a,1,'listo');act(a,2,'listo');assert.equal(e.paso,'balance');act(a,0,'listo')
 for(let k=1;k<=10;k++){assert.equal(view().pistas.length,k);for(let i of e.orden)act(a,i,'paso')}
 assert.equal(e.paso,'balance');assert(view().entidad);assert.equal(view().imagen,entidad(e).imagen);pasarTodos(a)
 for(let i of e.orden)act(a,i,'acierto','fallo')
 assert.equal(e.paso,'balance');assert(e.saldo.every(x=>x===-3));pasarTodos(a);check(a)
})
test('Restauración de un rol, salida temporal y cierre de sala',()=>{
 const a=evento(4,0),r=respaldos('x'.repeat(40)),i=a.g.evento.infiltrado
 const j=a.jugadores[i],data=r.guardar(a)
 const b=r.recuperar(a.codigo,j.token,data)
 b.unir({},{token:j.token})
 assert(b.vista(b.jugadores[i]).evento.impostor)
 b.salir(b.jugadores[i]);b.reloj(Date.now()+35000)
 assert.equal(b.g.fase,'todos');assert.equal(b.jugadores.length,4)
 b.reloj(b.g.vence);assert(!b.g.evento);assert.notEqual(b.g.fase,'todos')
})
test('Cuatro clientes Socket.IO, privacidad, reconexión y aciertos simultáneos',async t=>{
 const app=crearServidor('s'.repeat(48)),clientes=[],estados=[],tokens=[]
 app.http.listen(0,'127.0.0.1')
 await require('events').once(app.http,'listening')
 t.after(()=>{for(const c of clientes)c.close();app.io.close()})
 const url='http://127.0.0.1:'+app.http.address().port
 const espera=async f=>{
  for(let n=0;n<300;n++){if(f())return;await new Promise(r=>setTimeout(r,10))}
  assert.fail('Se agotó el tiempo de sincronización')
 }
 async function entrar(i){
  const c=io(url,{transports:['websocket'],forceNew:true,reconnection:false})
  c.on('estado',s=>estados[i]=s)
  clientes[i]=c
  await require('events').once(c,'connect')
  const r=await c.timeout(3000).emitWithAck('entrar',{...perfil(i),crear:!tokens.length,codigo:tokens[0]?.codigo,token:tokens[i]?.token})
  assert(r.ok);tokens[i]=r
 }
 for(let i=0;i<4;i++)await entrar(i)
 const a=app.salas.get(tokens[0].codigo)
 a.iniciar()
 const s=a.g
 s.turnosTodos=31
 jugar(a,0,'tirar');jugar(a,0,'responder',m.carta().respuestas[0])
 a.reloj(s.auto);const e=s.evento
 e.modo=0;e.juego=0
 a.reloj(e.fin);a.reloj(e.fin);e.fin=Date.now()
 await espera(()=>estados.every(v=>v.evento?.paso==='roles'))
 const j=e.infiltrado
 assert(estados[j].evento.impostor)
 assert(!JSON.stringify(estados[j].evento).includes(entidad(e).nombre))
 assert(estados.every((v,i)=>i===j||v.evento.entidad===entidad(e).nombre))
 assert(!('imagen' in estados[j].evento))
 const ruta=estados[(j+1)%4].evento.imagen
 assert.match(ruta,/^\/retrato\/[a-f0-9-]{36}$/)
 const foto=await fetch(url+ruta)
 assert.equal(foto.status,200)
 assert.match(foto.headers.get('cache-control'),/no-store/)
 assert.deepEqual(Buffer.from(await foto.arrayBuffer()),fs.readFileSync(entidad(e).imagen))
 clientes[j].disconnect();await espera(()=>!a.jugadores[j].socket)
 await entrar(j);assert(estados[j].evento.impostor)
 assert.equal(new Set(estados.map(v=>v.finSala)).size,1)
 const send=(i,accion,valor)=>clientes[i].timeout(3000).emitWithAck('accion',{tipo:'todos',epoca:estados[i].epoca,seq:estados[i].seq,valor:{accion,valor}})
 assert((await send(j,'acierto','intento')).error)
 // Adelantar el fixture hasta el segundo sorteo sin esperar a otra partida completa.
 e.modo=2;e.paso='juegos';e.fin=Date.now()
 await espera(()=>estados.every(v=>v.evento?.paso==='pistas'))
 for(const v of estados){
  assert.equal(v.evento.pistas.length,1)
  for(const k of ['indice','serie','imagen','entidad','infiltrado','votos'])assert(!(k in v.evento))
 }
 assert.equal((await fetch(url+ruta)).status,403)
 const scores=s.ps.map(p=>p.score)
 const results=await Promise.all([0,1].map(i=>send(i,'acierto',entidad(e).nombre)))
 assert.equal(results.filter(r=>r.ok).length,1)
 await espera(()=>estados.every(v=>v.evento?.paso==='balance'))
 assert.equal(s.ps.reduce((r,p,i)=>r+p.score-scores[i],0),10)
 assert(estados.every(v=>v.evento.imagen&&v.evento.entidad===entidad(e).nombre))
 assert(estados.every(v=>v.evento.ganan[0]===e.ganan[0]))
})
test('Retratos y privacidad en las 663 fichas compartidas',()=>{
 const pendientes=JSON.parse(fs.readFileSync('todos-imagenes-pendientes.json','utf8'))
 const faltan=new Set(pendientes.map(r=>r.id))
 for(const r of require('./registro-imagenes-todos.json')){
  if(r.resultado==='incorporada'&&!fs.existsSync(r.rutaSugerida))faltan.add(r.id)
 }
 const rutas=new Set(fs.readdirSync('galeria',{recursive:true}).map(r=>'galeria/'+r.replaceAll('\\','/')))
 const s={ps:[{},{},{},{}],evento:{listos:[],infiltrado:1}}
 const e=s.evento
 for(const [j,b] of datos.entries())for(const [k,f] of b.fichas.entries()){
  assert.equal(faltan.has(f.id),!f.imagen,f.id)
  if(f.imagen)assert(rutas.has(f.imagen),f.id)
  else faltan.delete(f.id)
  Object.assign(e,{modo:0,juego:j,indice:k,paso:'roles'})
  for(const fase of ['roles','balance']){
   e.paso=fase
   const privado=T.vista(s,1),inocente=T.vista(s,0)
   assert(!('imagen' in privado||'entidad' in privado||'indice' in privado))
   assert.equal(inocente.imagen,f.imagen)
   assert.equal(inocente.entidad,f.nombre)
  }
  Object.assign(e,{modo:2,paso:'pistas',n:1})
  for(;e.n<=10;e.n++){
   const v=T.vista(s,1)
   assert(!('imagen' in v||'entidad' in v||'indice' in v))
   assert.equal(v.pistas.length,e.n)
  }
  e.paso='balance'
  assert.equal(T.vista(s,1).imagen,f.imagen)
 }
 assert.equal(faltan.size,0)
})

test('Local permite continuar una vez por balance, incluso con confirmaciones antiguas',()=>{
 for(const modo of [0,1,2]){
  const a=evento(4,modo),s=a.g,e=s.evento,total=modo===1?1:3
  for(let r=1;r<=total;r++){
   e.paso='balance';e.fin=null;e.listos=[0]
   const t=e.inicio+1
   T.avanzarBalance(s,t)
   assert.throws(()=>T.avanzarBalance(s,t))
   if(r<total)assert.equal(e.ronda,r+1)
  }
  assert.equal(s.fase,'mesa');assert(!s.evento)
 }
})

test('El dado combina historiales de navegadores y prioriza las inéditas del servidor',()=>{
 const a=new Sala('MEMORIA1')
 const ids=vm.runInContext('banco.map(c=>c.id)',ctx)
 const [x,y]=ids.splice(0,2)
 a.unir({},{...perfil(0),previas:ids.slice(0,1500)})
 a.unir({},{...perfil(1),previas:[...ids.slice(1500),'no-existe',null]})
 a.recientes=new Set([x])
 a.iniciar()
 assert.equal(a.g.historia.preguntas.length,m.total-2)
 jugar(a,0,'tirar')
 assert.equal(a.g.id,y)
 assert(a.recientes.has(y))
 a.reloj(a.g.vencePregunta)
 assert.equal(a.vista(a.jugadores[0]).refPregunta,y)
 jugar(a,0,'pasar');jugar(a,1,'tirar')
 assert.equal(a.g.id,x)
})
test('Español, inglés y erratas acotadas sin confundir códigos ni nombres',()=>{
 const banco=vm.runInContext('banco',ctx)
 const evaluar=(r,s)=>m.evaluarRespuesta(banco.find(c=>!c.opciones&&c.respuestas[0]===r),s)
 for(const [r,s] of [['Escudo','shield'],['Escudo','sheild'],['Escudo','escuddo'],['Pólvora','gunpowder'],['Balón','ball'],['Cama','bed'],['Guitarra','guitar']])assert.equal(evaluar(r,s),'variante',s)
 for(const [r,s] of [['Escudo','shald'],['Cama','cana'],['DCM','DMC'],['Guitarra','gtrra']])assert.equal(evaluar(r,s),'incorrecta',s)
 assert.equal(m.evaluarRespuesta({respuestas:['16','sixteen']},'sixten'),'incorrecta')
 assert.equal(m.evaluarRespuesta({respuestas:['Escudo'],opciones:['Escudo','Espada']},'Escuddo'),'incorrecta')
 const a=evento(2,2,2),e=a.g.evento
 e.indice=47
 act(a,0,'acierto','Wither Skelton')
 assert.equal(e.paso,'balance')
})

const fichasMinas=vm.runInContext('fichasMinas',ctx)
const retos=vm.runInContext('consignasMinas',ctx)
test('Cada universo admite 50 retos distintos sin entidades duplicadas',()=>{
 assert.equal(retos.length,13)
 for(const [g,b] of retos.entries()){
  assert.equal(new Set(b.map(r=>r.mal.join())).size,50)
  assert.equal(new Set(b.map(r=>r.texto)).size,50)
  for(const r of b){
   assert(!/evit|excepto|^elegí|^no elijas/i.test(r.texto))
   assert(r.mal.length>=6&&r.bien.length>=19)
   const ids=[...r.mal,...r.bien]
   assert.equal(new Set(ids.map(i=>fichasMinas(g)[i].nombre)).size,ids.length)
  }
 }
})
for(let n=2;n<=6;n++)test('Buscaminas con '+n+' participantes',()=>{
 for(let g=0;g<13;g++){
  const a=evento(n,3,g),s=a.g,e=s.evento
  let previo
  for(let ronda=1;ronda<=2;ronda++){
   check(a)
   assert.equal(e.ronda,ronda)
   assert.notEqual(e.reto,previo)
   const grupos=r=>r.texto.split(" · ").length
   assert.equal(grupos(retos[g][e.reto]),Math.min(...retos[g].filter((_,i)=>i!==previo).map(grupos)))
   previo=e.reto
   assert(e.vidas.every(Boolean))
   assert.equal(e.faltan,[0,0,14,13,16,15,19][n])
   const mina=p=>retos[g][e.reto].mal.includes(e.tablero[p])
   const pos=b=>e.tablero.findIndex((_,i)=>!e.abiertas[i]&&mina(i)===b)
   const i=e.turno
   assert.throws(()=>act(a,(i+1)%n,'casilla',pos(false)))
   const p=pos(false)
   act(a,i,'casilla',p)
   assert.throws(()=>act(a,e.turno,'casilla',p))
   assert(e.saldo.every(v=>v===0))
   if(ronda===2){
    const fin=e.fin,j=e.turno
    a.reloj(fin);a.reloj(fin)
    assert.equal(e.saldo[j],-3)
    assert.throws(()=>act(a,j,'casilla',pos(true),fin))
    while(e.vidas.filter(Boolean).length>(g%2)){
     act(a,e.turno,'casilla',pos(true))
     check(a)
    }
   }
   while(e.paso==='minas'){
    assert.equal(e.fin-e.inicio,20000)
    act(a,e.turno,'casilla',pos(false))
   }
   check(a)
   assert.equal(e.ganan.length,ronda===1?n:g%2)
   e.saldo.forEach((v,i)=>assert.equal(v,e.vidas[i]?5:-3))
   pasarTodos(a)
  }
  assert.notEqual(s.fase,'todos')
 }
})
test('Categorías afirmativas y revelación gradual de las fichas',()=>{
 for(const [g,nombre,ejemplo,trampa] of [[9,'Saiyajines','Goku','Freezer'],[3,'Objetos pasivos','The Sad Onion','The D6']]){
  const r=retos[g].find(x=>x.texto===nombre)
  assert(r.bien.some(i=>fichasMinas(g)[i].nombre===ejemplo))
  assert(r.mal.some(i=>fichasMinas(g)[i].nombre===trampa))
 }
 for(const [juego,b] of datos.entries()){
  const a=evento(2,2,juego),e=a.g.evento
  for(const [indice,f] of b.fichas.entries()){
   assert(!/«|^Así se escribe|^La inicial/.test(f.pistas[0]))
   assert(f.pistas[9].includes('_'))
   e.indice=indice
   for(e.n=1;e.n<=10;e.n++){
    const v=T.vista(a.g,0)
    assert.deepEqual(Array.from(v.pistas),Array.from(f.pistas.slice(0,e.n)))
    assert(!v.entidad&&!v.imagen)
   }
  }
 }
})
test('Una partida de Buscaminas anterior conserva sus minas y pasa al nuevo banco',()=>{
 const a=evento(2,3,0),e=a.g.evento
 const [,mal]=vm.runInContext('tablerosAnteriores[0][0]',ctx)
 delete e.categorias
 delete a.g.categoriasMinas
 e.serie=[0];e.reto=0
 e.tablero=[...mal.slice(0,2),...datos[0].fichas.map((_,i)=>i).filter(i=>!mal.includes(i)).slice(0,14)]
 check(a)
 act(a,e.turno,'casilla',0)
 act(a,e.turno,'casilla',1)
 assert.equal(e.ganan.length,0)
 pasarTodos(a)
 assert(e.categorias&&e.reto!==0)
 check(a)
})
