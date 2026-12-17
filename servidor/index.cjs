const express=require('express')
const {Server}=require('socket.io')
const {createServer}=require('node:http')
const {randomInt}=require('node:crypto')
const {join}=require('node:path')
const {readFile}=require('node:fs/promises')
const {Sala,exigir}=require('./sala.cjs')

function crearServidor(){
  const app=express()
  const http=createServer(app)
  const salas=new Map()
  app.disable('x-powered-by')
  app.get('/salud',(_,res)=>res.json({ok:true}))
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
    transports:['websocket'],maxHttpBufferSize:4096,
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
  function emitir(sala){
    for(const j of sala.jugadores)if(j.socket)j.socket.emit('estado',sala.vista(j))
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
          ack({error:e.constructor===Error?e.message:'No se pudo procesar la jugada'})
          if(jugador?.socket===socket)socket.emit('estado',sala.vista(jugador))
        }
      })
    }
    escuchar('entrar',d=>{
      exigir(!jugador)
      const crear=d.crear===true
      exigir(!crear||salas.size<300,'Servidor completo')
      const nueva=crear?new Sala(codigo()):salas.get(d.codigo)
      exigir(nueva,'Sala inexistente o vencida')
      if(nueva.reloj())emitir(nueva)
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
      if(jugador?.socket!==socket)return
      sala.salir(jugador);emitir(sala)
    })
  })
  const timer=setInterval(()=>{
    for(const [id,sala] of salas){
      if(!sala.jugadores.some(p=>p.socket)){
        if(Date.now()-sala.ultima>600000)salas.delete(id)
      }else if(sala.reloj())emitir(sala)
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
