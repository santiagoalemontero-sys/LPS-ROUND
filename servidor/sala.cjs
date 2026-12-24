const {randomBytes} = require('node:crypto')
const m = require('./motor.cjs')
const {respuesta,adivina,totalRespuestas} = require('./respuestas.cjs')
const [NUM,QUIEN,PIE,MENT] = m.modos
const espera = 30000
const texto = (s,max=100) => typeof s==='string' && s.trim().length>0 && s.length<=max && !/[\x00-\x1f\u202a-\u202e]/.test(s)
const exigir = (ok,msg='Acción no permitida') => {if(!ok)throw new Error(msg)}
const clave = s => m.norm(s).normalize('NFKC').replace(/[\u200b-\u200f\ufeff]/g,'').trim()
const carpeta = tema => m.temas.indexOf(tema)
function fondo(tema){
  const i=carpeta(tema)
  return i===20?'arte/goty.svg':i===21?'arte/jujutsu.svg':'galeria/'+m.fondos[i]
}
class Sala {
  constructor(codigo){
    this.codigo=codigo
    this.jugadores=[]
    this.anfitrion=0
    this.epoca=1
    this.ultima=Date.now()
    this.mensajes=[]
  }
  unir(socket,d){
    const js=this.jugadores
    let j=js.find(p=>p.token===d.token)
    if(!j){
      exigir(!d.token,'No se pudo recuperar la sesión')
      exigir(!this.g && js.length<6,'La sala ya empezó o está llena')
      const {nombre,figura,paleta}=d
      exigir(texto(nombre,20)&&clave(nombre)&&m.perfilValido({figura,paleta}),'Revisá tu nombre, avatar y color')
      exigir(!js.some(p=>clave(p.nombre)===clave(nombre)),'Ese nombre ya está en uso')
      exigir(!js.some(p=>p.perfil.paleta===paleta),'Ese color ya está en uso')
      j={nombre:nombre.trim(),perfil:{figura,paleta},token:randomBytes(32).toString('hex'),seq:0}
      js.push(j)
    }
    if(!this.g&&Array.isArray(d.previas)){
      const validas=d.previas.slice(0,m.total).filter(m.preguntaValida)
      this.previas=[...new Set([...(this.previas||[]),...validas])]
    }
    const anterior=j.socket
    j.socket=socket
    j.ausente=null
    j.seq++
    if(anterior && anterior!==socket) anterior.disconnect(true)
    this.ultima=Date.now()
    this.arbitrar()
    return j
  }
  salir(j){
    j.socket=null
    j.ausente=Date.now()
    this.ultima=Date.now()
    this.arbitrar()
  }
  arbitrar(){
    const g=this.g
    if(g?.fase!=='mentiroso')return
    const disponible=i=>!!this.jugadores[i]?.socket&&!g.du.ids.includes(i)
    if(!disponible(g.du.arbitro))g.du.arbitro=this.jugadores.findIndex((_,i)=>disponible(i))
    g.du.sinArbitro=g.du.arbitro<0?(g.du.sinArbitro??Date.now()):null
  }
  iniciar(){
    exigir(this.jugadores.length>=2&&this.jugadores.every(p=>p.socket),'Se necesitan de 2 a 6 jugadores conectados')
    const historia=this.g?.historia
    this.g=m.crear(this.jugadores.map(j=>j.nombre))
    if(historia)this.g.historia=historia
    if(this.previas){
      this.g.historia.preguntas=[...new Set([...this.g.historia.preguntas,...this.previas])]
      delete this.previas
    }
    this.g.ps.forEach((p,i)=>p.perfil=this.jugadores[i].perfil)
    this.resultado=null
    this.mensajes=[]
    this.epoca++
  }
  modos(){
    return m.modos.map(tipo=>m.juegosDe(tipo).length>0 && (tipo!==MENT||this.jugadores.some((p,i)=>p.socket&&i!==this.g.t&&i!==this.g.obj)))
  }
  prepararDuelo(ahora){
    const g=this.g,u=g.du
    if(g.tipo===NUM){u.fin=ahora+20000;u.val=[null,null];u.historial=[g.variante]}
    if(g.tipo===QUIEN){u.intentos=[3,3];u.propuestas=[[],[]]}
    if(g.tipo===PIE){g.fase='serie';u.fin=ahora+25000}
    if(g.tipo===MENT){u.consigna='';this.arbitrar()}
    this.mensajes=[]
  }
  cerrar(ganador,info){
    const g=this.g,c=m.carta()
    this.resultado={ganador,tema:c.tema,pregunta:c.q,...info}
    if(info.secretos)this.resultado.propuestas=g.du.propuestas
    if(g.finalistas){
      m.resolverFinal(ganador,'')
      this.resultado.final=true
    }else m.resolver(ganador,'',!!info.tiempo)
    this.epoca++
  }
  individual(enviada,ahora=Date.now()){
    const tiempo=enviada===null
    const c=m.carta(),a=c.respuestas[0]
    const foto=m.foto(c.tema,a),detalle=m.detalle(c)
    const tipo=tiempo?'incorrecta':m.evaluarRespuesta(c,enviada)
    this.cerrar(tipo!=='incorrecta'?this.g.t:-1,{tiempo,enviada,autor:this.g.t,variante:tipo==='variante',correcta:a,explicacion:c.e,imagen:foto||detalle?.[1],etiqueta:foto?a:detalle?.[0]})
    this.g.auto=ahora+5000
  }
  numeros(ahora){
    const g=this.g,u=g.du
    const dif=u.val.map(n=>n===null?null:Math.abs(n-u.a))
    const informe={pregunta:u.q,correcta:u.a,valores:u.val.slice(),diferencias:dif,ids:u.ids.slice()}
    if(dif[0]!==dif[1]){
      const k=dif[1]===null||(dif[0]!==null&&dif[0]<dif[1])?0:1
      return this.cerrar(u.ids[k],informe)
    }
    let opciones=m.variantes.filter(v=>v.tipo===NUM&&v.tema===g.temaDuelo&&v.id!==g.variante)
    const nuevas=opciones.filter(v=>!u.historial.includes(v.id))
    if(!nuevas.length)u.historial=[g.variante]
    else opciones=nuevas
    const sinUsar=opciones.filter(v=>!g.usadas.includes(v.id))
    const v=m.mezcla(sinUsar.length?sinUsar:opciones).sort((a,b)=>Number(g.historia.variantes.includes(a.id))-Number(g.historia.variantes.includes(b.id)))[0]
    g.variante=v.id
    u.historial.push(v.id)
    if(!g.usadas.includes(v.id))g.usadas.push(v.id)
    if(!g.historia.variantes.includes(v.id))g.historia.variantes.push(v.id)
    Object.assign(u,{prev:informe,q:v.q,a:v.datos,fin:ahora+20000,val:[null,null]})
    this.epoca++
  }
  secretos(){
    const lista=m.carta().datos.lista
    return this.g.du.secretos.map(k=>lista[k])
  }
  // Una época por fase y una secuencia privada por jugador permiten respuestas simultáneas.
  accion(j,d,ahora=Date.now()){
    const i=this.jugadores.indexOf(j),g=this.g
    exigir(i>=0&&j.socket&&d&&d.epoca===this.epoca&&d.seq===j.seq,'La jugada ya cambió')
    const {tipo,valor:v}=d
    if(!g||g.fase==='fin'){
      exigir(i===this.anfitrion&&tipo==='iniciar')
      return this.iniciar()
    }
    m.usar(g)
    const u=g.du,k=u?.ids.indexOf(i),fase=g.fase
    if(fase==='todos'){
      exigir(tipo==='todos'&&v&&typeof v.accion==='string')
      const rev=g.evento.rev
      try{m.Todos.accion(g,i,v.accion,v.valor,ahora)}catch(e){throw new Error(e.name==='Error'?e.message:'Jugada inválida')}
      if(g.evento?.rev!==rev)this.epoca++
      j.seq++;return
    }
    if(tipo==='finalizar'){
      exigir(i===this.anfitrion&&fase==='mesa'&&!g.finalistas)
      m.finalizar();this.resultado=null;this.epoca++;return
    }
    if(tipo==='mensaje'){
      exigir(['privado','mentiroso'].includes(fase)&&k>=0&&texto(v,180))
      this.mensajes.push({i,texto:v.trim()})
      if(this.mensajes.length>40)this.mensajes.shift()
      j.seq++;return
    }
    if(fase==='numero'){
      exigir(tipo==='numero'&&k>=0&&u.val[k]===null&&Number.isSafeInteger(v)&&v>=0&&v<=99999)
      u.val[k]=v
      if(!u.val.includes(null))this.numeros(ahora)
    }else if(fase==='privado'){
      exigir(tipo==='adivinar'&&k>=0&&u.intentos[k]>0&&texto(v))
      const secretos=this.secretos()
      u.intentos[k]--
      u.propuestas[k].push(v)
      if(adivina(m.carta().datos.lista,secretos[1-k],v))this.cerrar(i,{secretos,ids:u.ids})
      else if(!u.intentos.some(Boolean))this.cerrar(null,{secretos,ids:u.ids})
    }else if(fase==='serie'){
      const q=m.carta().q
      let palabra
      if(tipo==='aceptarExtra'){
        exigir(k===1-u.k&&u.propuesta&&v===u.propuesta.id)
        palabra=u.propuesta.nombre
        u.extras=(u.extras||0)+1
      }else{
        exigir(k===u.k&&texto(v)&&['palabra','proponer'].includes(tipo))
        palabra=respuesta(q,v)
        if(!palabra&&tipo==='proponer'){
          const claveExtra=x=>m.norm(x).replace(/[^\p{L}\p{N}]/gu,'')
          exigir(claveExtra(v)&&!u.usados.some(x=>claveExtra(x)===claveExtra(v)),'Respuesta vacía o repetida')
          u.propuesta={nombre:v.trim(),id:++j.seq}
          return
        }
        exigir(palabra,'No figura en la lista. Podés proponerla al rival o probar otra.')
        exigir(!u.usados.includes(palabra),'Ya se usó esa respuesta')
      }
      delete u.propuesta
      u.usados.push(palabra)
      if(u.usados.length===totalRespuestas(q)+(u.extras||0))return this.cerrar(null,{agotadas:true,usados:u.usados})
      u.k=1-u.k;u.fin=ahora+25000;this.epoca++
    }else if(fase==='mentiroso'){
      if(tipo==='consigna'){
        exigir(i===g.t&&texto(v,180))
        u.consigna=v.trim()
      }else{
        exigir(tipo==='fallo'&&i===u.arbitro&&k===-1&&u.ids.includes(v))
        this.cerrar(v,{consigna:u.consigna})
      }
    }else{
      exigir(i===g.t)
      if(fase==='mesa'&&tipo==='tirar'){
        m.tirar(this.recientes)
        if(this.recientes){
          if(this.recientes.size>=m.total)this.recientes.clear()
          this.recientes.add(g.id)
        }
        // Ocho pasos de 75 ms y 420 ms para mostrar la cara antes de los 20 s.
        g.vencePregunta=ahora+21020;this.resultado=null
      }else if(fase==='mesa'&&tipo==='ataque')m.prepararAtaque()
      else if(fase==='rival'&&tipo==='rival'){
        exigir(Number.isInteger(v)&&v!==i&&this.jugadores[v]?.socket)
        m.seleccionarRival(v)
      }else if(fase==='modalidad'&&tipo==='modo'){
        exigir(Number.isInteger(v)&&this.modos()[v])
        m.elegirModo(v)
      }else if(fase==='dadoAtaque'&&tipo==='dado')m.tirarAtaque()
      else if(fase==='temas'&&tipo==='tema'){
        exigir(Number.isInteger(v)&&g.oferta[v])
        m.elegirTema(v);this.prepararDuelo(ahora)
      }else if(tipo==='cancelar'&&!g.finalistas&&['rival','modalidad','dadoAtaque'].includes(fase))m.cancelarAtaque()
      else if(fase==='pregunta'&&tipo==='poder'){
        const indice=v===3?0:v
        exigir(m.disponible(indice)&&(v!==3||g.op))
        m.consumir(indice,v===3?'mitad':'pista')
      }else if(fase==='pregunta'&&tipo==='responder'){
        exigir(texto(v,250)&&(!g.op||g.op.includes(v)))
        this.individual(v,ahora)
      }else if(fase==='resultado'&&tipo==='pasar'){m.Todos.siguiente(g,ahora);this.resultado=null}
      else exigir(false)
      if(fase!==g.fase)this.epoca++
    }
    j.seq++
  }
  reloj(ahora=Date.now()){
    const js=this.jugadores,g=this.g
    const ausente=i=>js[i]&&!js[i].socket&&ahora-js[i].ausente>=espera
    let cambio=false
    if(ausente(this.anfitrion)){
      const nuevo=js.findIndex(p=>p.socket)
      if(nuevo>=0){this.anfitrion=nuevo;cambio=true}
    }
    if(!g){
      const host=js[this.anfitrion]
      if(js.some((p,i)=>p.socket)&&js.some((_,i)=>ausente(i))){
        this.jugadores=js.filter((_,i)=>!ausente(i))
        this.anfitrion=this.jugadores.indexOf(host)
        this.epoca++;cambio=true
      }
      return cambio
    }
    if(g.fase==='fin')return cambio
    m.usar(g)
    const u=g.du
    if(!g.finalistas&&ahora>=g.vence){
      this.resultado=null;g.agotado=true;m.finalizar();this.epoca++
    }else if(m.Todos.reloj(g,ahora)){this.epoca++;this.resultado=null}
    else if(g.fase==='pregunta'&&ahora>=g.vencePregunta)this.individual(null,ahora)
    else if(g.fase==='numero'&&ahora>=u.fin)this.numeros(ahora)
    else if(g.fase==='serie'&&ahora>=u.fin)this.cerrar(u.ids[1-u.k],{tiempo:true,usados:u.usados})
    else if(g.fase==='mentiroso'&&u.sinArbitro!=null&&ahora-u.sinArbitro>=espera){
      this.cerrar(null,{motivo:'Sin árbitro disponible'})
    }else if(['privado','mentiroso'].includes(g.fase)&&u.ids.some(ausente)){
      this.cerrar(null,{motivo:'Duelo interrumpido por desconexión',...(g.fase==='privado'?{secretos:this.secretos(),ids:u.ids}:{})})
    }else if(g.finalistas&&[g.t,g.obj].some(ausente)&&g.fase==='modalidad'){
      m.resolverFinal(ausente(g.t)?g.obj:g.t,'');this.epoca++
    }else if(!g.auto&&!g.finalistas&&['mesa','resultado','rival','modalidad','dadoAtaque','temas'].includes(g.fase)&&ausente(g.t)&&js.some(j=>j.socket)){
      const completo=g.fase==='resultado';g.fase='resultado';m.Todos.siguiente(g,ahora,completo);this.resultado=null;this.epoca++
    }else return cambio
    return true
  }
  vista(j){
    const i=this.jugadores.indexOf(j),g=this.g
    const s={codigo:this.codigo,yo:i,host:this.anfitrion,epoca:this.epoca,seq:j.seq,ahora:Date.now(),
      jugadores:this.jugadores.map((p,k)=>({nombre:p.nombre,perfil:p.perfil,conectado:!!p.socket,stock:g?.ps[k].stock,score:g?.ps[k].score??0})),
      fase:g?.fase||'sala'}
    if(!g)return s
    m.usar(g)
    Object.assign(s,{turno:g.t,rival:g.obj,finSala:g.finalistas||g.fase==='fin'?null:g.vence,
      finalistas:g.finalistas,rey:g.rey,turnos:g.log.length,cantidad:g.completadas+m.total-g.mazos.flat().length,
      total:m.total,ciclo:g.ciclos+1,restan:g.mazos.flat().length,modo:g.tipo,ataque:g.ataque,resultado:this.resultado,historial:g.log.slice(0,12)})
    // Solo cada participante recibe sus propios intentos, después del cierre.
    if(s.resultado?.propuestas){
      const {propuestas,...publico}=s.resultado
      const k=publico.ids.indexOf(i)
      s.resultado=publico
      if(k>=0)s.resultado.misIntentos=propuestas[k]
    }
    if(g.fase==='todos'){s.evento=m.Todos.vista(g,i);return s}
    if(g.auto){s.auto=g.auto;s.refPregunta=g.id}
    if(g.fase==='fin'){s.estadisticas=g.ps;return s}
    if(g.fase==='modalidad')s.modos=this.modos()
    if(['mesa','dadoAtaque'].includes(g.fase)){
      s.dado={niveles:m.niveles,puntos:m.puntos,caras:g.fase==='mesa'?m.nivelesDisponibles():[2,3]}
    }
    if(g.fase==='temas'){s.temas=g.oferta;s.fondos=g.oferta.map(fondo)}
    if(g.fase==='pregunta'||g.fase==='resultado'||g.du){
      const c=m.carta()
      s.carta={d:c.d,tipo:c.tipo,tema:c.tema,fondo:fondo(c.tema),q:c.q,nivel:m.niveles[c.d],puntos:m.premio()}
    }
    if(g.fase==='pregunta'){
      s.fin=g.vencePregunta;s.opciones=g.op;s.stock=g.ps[g.t].stock
      s.poderes=[0,1,2].map(m.disponible)
      if(g.ayuda==='pista')s.pista=m.carta().h
    }
    // Nunca serializar g.du ni el banco: cada conexión recibe su propia proyección.
    if(!g.du||g.fase==='resultado')return s
    const u=g.du,k=u.ids.indexOf(i)
    s.ids=u.ids;s.fin=u.fin
    if(g.fase==='numero'){
      s.anterior=u.prev
      s.enviado=k>=0&&u.val[k]!==null
    }
    if(g.fase==='privado'&&k>=0){
      s.identidad=this.secretos()[k]
      s.retrato=m.foto(g.temaDuelo,s.identidad)
      s.intentos=u.intentos[k]
    }
    if(g.fase==='serie'){
      s.activo=u.ids[u.k]
      s.usados=u.usados
      s.totalRespuestas=totalRespuestas(m.carta().q)+(u.extras||0)
      if(k>=0)s.propuesta=u.propuesta
    }
    if(g.fase==='mentiroso'){s.arbitro=u.arbitro;s.consigna=u.consigna}
    if(['privado','mentiroso'].includes(g.fase))s.mensajes=this.mensajes
    return s
  }
}
module.exports={Sala,exigir}
