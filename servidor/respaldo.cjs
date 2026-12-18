const {randomBytes,createHash,createCipheriv,createDecipheriv}=require('node:crypto')
const {deflateRawSync,inflateRawSync}=require('node:zlib')
const {Sala}=require('./sala.cjs')
const m=require('./motor.cjs')
const vigencia=600000

// El navegador transporta una copia opaca. La clave nunca sale del servidor.
function respaldos(secreto){
  if(!secreto||secreto.length<32)return null
  const key=createHash('sha256').update('lps-salas-v1:').update(secreto).digest()
  function guardar(sala,ahora=Date.now()){
    const datos=JSON.stringify({ahora,sala},(k,v)=>k==='socket'?undefined:v)
    if(Buffer.byteLength(datos)>1048576)return null
    const iv=randomBytes(12)
    const cifrar=createCipheriv('aes-256-gcm',key,iv)
    cifrar.setAAD(Buffer.from(sala.codigo))
    const cuerpo=cifrar.update(deflateRawSync(datos,{level:1}))
    const copia=Buffer.concat([iv,cuerpo,cifrar.final(),cifrar.getAuthTag()]).toString('base64url')
    return copia.length<=90000?copia:null
  }
  function recuperar(codigo,token,copia,ahora=Date.now()){
    if(typeof copia!=='string'||copia.length>90000||!token)return null
    try{
      const bytes=Buffer.from(copia,'base64url')
      const abrir=createDecipheriv('aes-256-gcm',key,bytes.subarray(0,12))
      abrir.setAAD(Buffer.from(codigo))
      abrir.setAuthTag(bytes.subarray(-16))
      const bloque=Buffer.concat([abrir.update(bytes.subarray(12,-16)),abrir.final()])
      const datos=JSON.parse(inflateRawSync(bloque,{maxOutputLength:1048576}).toString())
      const sala=datos.sala
      if(sala.codigo!==codigo||datos.ahora>ahora+5000||ahora-datos.ahora>vigencia||
         !sala.jugadores.some(j=>j.token===token))return null
      for(const j of sala.jugadores){j.socket=null;j.ausente=ahora}
      const g=sala.g
      if(g){
        if(g.version!==5||g.porNivel>m.total/4)return null
        for(let d=0;d<4;d++){
          for(let i=g.porNivel;i<m.total/4;i++)g.mazos[d].push(d+'-'+i)
        }
        g.porNivel=m.total/4
      }
      sala.epoca++
      sala.ultima=ahora
      return Object.assign(new Sala(codigo),sala)
    }catch{return null}
  }
  return {guardar,recuperar}
}
module.exports={respaldos,vigencia}
