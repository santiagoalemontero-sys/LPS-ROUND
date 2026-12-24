const express=require('express')
const {Server}=require('socket.io')
const {createServer}=require('node:http')
const {randomInt,randomUUID}=require('node:crypto')
const {join}=require('node:path')
const {readFile}=require('node:fs/promises')
const {Sala,exigir}=require('./sala.cjs')

const {respaldos,vigencia}=require('./respaldo.cjs')

function crearServidor(secreto=process.env.SALAS_SECRET){
  const respaldo=respaldos(secreto)
  const guardada=new WeakMap()
  const app=express()
  const http=createServer(app)
  const salas=new Map()
  // Compartido por las salas activas de este servidor. No forma parte del respaldo.
  const recientes=new Set()
  app.disable('x-powered-by')
  app.get('/salud',(_,res)=>res.json({ok:true,recuperacion:!!respaldo}))
  // Una lectura por imagen incluso cuando toda la sala pide la misma carta.
  const lecturas=new Map()
  app.get(/^\/galeria\/(\d{2}\/[a-zA-Z0-9_-]+\.(?:webp|png))$/,async(req,res,next)=>{
    const ruta=req.params[0]
    if(!lecturas.has(ruta)){
      lecturas.set(ruta,readFile(join(__dirname,'../dist/galeria',ruta))
        .finally(()=>lecturas.delete(ruta)))
    }
    try{
      const imagen=await lecturas.get(ruta)
      res.set('Cache-Control','public, max-age=3600').type(ruta.endsWith('.png')?'png':'webp').send(imagen)
    }catch(e){if(e.code==='ENOENT')return res.sendStatus(404);next(e)}
  })
  app.use(express.static(join(__dirname,'..','dist'),{maxAge:0}))
  const io=new Server(http,{
    transports:['websocket'],maxHttpBufferSize:98304,
    allowRequest(req,cb){
      const origen=req.headers.origin
      cb(null,!origen||origen==='https://'+req.headers.host||origen==='http://'+req.headers.host)
    }
  })
  function codigo(){
    const letras='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    let id
    do{id=Array.from({length:8},()=>letras[randomInt(letras.length)]).join('')}while(salas.has(id))
    return id
  }
  function guardar(sala){
    if(!respaldo||!sala.jugadores.some(j=>j.socket))return
    const copia=respaldo.guardar(sala)
    guardada.set(sala,Date.now())
    for(const j of sala.jugadores)j.socket?.emit('respaldo',{codigo:sala.codigo,copia})
  }
  // Una credencial opaca por conexión. Revocar al ocultar el rol o cambiar de fase.
  const retratos=new Map()
  function revocar(socket){
    retratos.delete(socket.data.retrato)
    delete socket.data.retrato
  }
  function enviarEstado(sala,j){
    const vista=sala.vista(j),socket=j.socket,e=vista.evento
    const antes=retratos.get(socket.data.retrato)
    if(antes&&(antes.ruta!==e?.imagen||antes.rev!==e.rev))revocar(socket)
    if(e?.imagen){
      if(!socket.data.retrato){
        socket.data.retrato=randomUUID()
        retratos.set(socket.data.retrato,{sala,j,socket,ruta:e.imagen,rev:e.rev})
      }
      e.imagen='/retrato/'+socket.data.retrato
    }
    socket.emit('estado',vista)
  }
  app.get('/retrato/:clave',(req,res)=>{
    res.set('Cache-Control','private, no-store')
    const registro=retratos.get(req.params.clave)
    if(!registro)return res.sendStatus(403)
    const {sala,j,socket,ruta,rev}=registro
    if(j.socket!==socket)return res.sendStatus(403)
    const e=sala.vista(j).evento
    if(e?.imagen!==ruta||e.rev!==rev)return res.sendStatus(403)
    res.sendFile(ruta,{root:join(__dirname,'..','dist'),cacheControl:false})
  })
  function emitir(sala){
    for(const j of sala.jugadores)if(j.socket)enviarEstado(sala,j)
    guardar(sala)
  }
  io.on('connection',socket=>{
    let sala,jugador,inicio=Date.now(),operaciones=0
    function escuchar(nombre,fn){
      socket.on(nombre,(datos,ack)=>{
        if(typeof ack!=='function')return
        try{
          if(Date.now()-inicio>=2000){inicio=Date.now();operaciones=0}
          exigir(++operaciones<=18,'Esperá un momento')
          exigir(datos&&typeof datos==='object'&&!Array.isArray(datos))
          const extra=fn(datos)
          emitir(sala)
          ack({ok:true,...extra})
        }catch(e){
          if(e.constructor!==Error)console.error(e)
          ack({motivo:e.motivo,error:e.constructor===Error?e.message:'No se pudo procesar la jugada'})
          if(jugador?.socket===socket)enviarEstado(sala,jugador)
        }
      })
    }
    escuchar('entrar',d=>{
      exigir(!jugador)
      const crear=d.crear===true
      exigir(!crear||salas.size<300,'Servidor completo')
      const id=typeof d.codigo==='string'?d.codigo.toUpperCase().replace(/[\s-]/g,''):''
      exigir(crear||/^[A-HJ-NP-Z2-9]{8}$/.test(id),'Revisá el código de ocho caracteres')
      let nueva=crear?new Sala(codigo()):salas.get(id)
      // Una copia nunca reemplaza la sala activa ni permite saltarse la autenticación.
      if(!nueva&&d.token&&respaldo){
        exigir(salas.size<300,'Servidor completo')
        nueva=respaldo.recuperar(id,d.token,d.copia)
      }
      if(!nueva)throw Object.assign(new Error('La sala no está activa. Si estaban jugando, pedile a otro jugador que vuelva desde su pestaña original. Si no se recupera, creen una sala nueva.'),{motivo:'ausente'})
      if(nueva.reloj())emitir(nueva)
      if(!nueva.recientes)Object.defineProperty(nueva,'recientes',{value:recientes})
      jugador=nueva.unir(socket,d)
      sala=nueva
      salas.set(sala.codigo,sala)
      return {codigo:sala.codigo,token:jugador.token}
    })
    escuchar('accion',d=>{
      exigir(jugador?.socket===socket)
      const ahora=Date.now()
      if(sala.reloj(ahora))emitir(sala)
      sala.accion(jugador,d,ahora)
    })
    socket.on('reloj',ack=>{if(typeof ack==='function')ack(Date.now())})
    socket.on('disconnect',()=>{
      revocar(socket)
      if(jugador?.socket!==socket)return
      sala.salir(jugador);emitir(sala)
    })
  })
  const timer=setInterval(()=>{
    for(const [id,sala] of salas){
      if(!sala.jugadores.some(p=>p.socket)){
        if(Date.now()-sala.ultima>vigencia)salas.delete(id)
      }else if(sala.reloj())emitir(sala)
      else if(respaldo&&Date.now()-guardada.get(sala)>=30000)guardar(sala)
    }
  },150)
  http.on('close',()=>clearInterval(timer))
  return {http,io,salas}
}
if(require.main===module){
  const {http}=crearServidor()
  http.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('LPS Round online',http.address().port))
}
module.exports={crearServidor}
