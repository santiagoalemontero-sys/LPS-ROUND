const norm=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’‘]/g,"'").trim().replace(/\s+/g,' ')
const acepta=(arr,v)=>arr.some(x=>norm(x)===norm(v))
function validar(){
 function exigir(ok,m){if(!ok)throw Error(m)}
 exigir(banco.length>=1460&&(banco.length-360)%100===0,'Total de preguntas')
 const excluidos=new Set([temas[8],temas[17]])
 exigir(banco.slice(860).every(c=>!excluidos.has(c.tema)),'Tema excluido desde la ronda 6')
 exigir(banco.slice(860,1060).every(c=>c.tema!==temas[19]&&c.tema!==temas[18]),'Exclusiones de rondas 6 y 7')
 for(const key of ['id','q'])exigir(new Set(banco.map(c=>norm(c[key]))).size===banco.length,key)
 niveles.forEach((nivel,d)=>{
  const grupo=banco.filter(c=>c.d===d)
  exigir(grupo.length===banco.length/4&&grupo.filter(c=>!c.opciones).length>=15,nivel)
  for(const tema of temas)exigir(grupo.filter(c=>c.tema===tema).length>=4,nivel+' · '+tema)
 })
 for(const c of banco){
  exigir(c.q&&c.p===puntos[c.d]&&c.e&&c.h&&c.respuestas.every(x=>norm(x)),c.id)
  if(c.opciones)exigir(c.opciones.length===4&&new Set(c.opciones.map(norm)).size===4&&c.opciones.filter(x=>acepta(c.respuestas,x)).length===1,c.id)
 }
 exigir(extras.every(([q,a,t])=>temas.includes(t)&&Number.isSafeInteger(a)&&a>0&&a<=99999),'Desempates')
 const preguntas=[...banco,...variantes].map(c=>c.q).concat(extras.map(([q])=>q))
 exigir(new Set(preguntas.map(norm)).size===preguntas.length,'Enunciado repetido')
 for(const tipo of modosConBanco){
  const grupo=variantes.filter(v=>v.tipo===tipo)
  const juegos=new Set(grupo.map(v=>v.tema))
  exigir(juegos.size===temas.length&&juegos.size>=juegosPorDuelo,tipo)
  for(const juego of juegos)exigir(grupo.filter(v=>v.tema===juego).length===(tipo===num?10:5),tipo+' · '+juego)
  for(const v of grupo){
   exigir(temas.includes(v.tema)&&v.q,'Tema inválido')
   if(tipo===pie)exigir(v.q.length<=30,v.q)
   if(tipo===quien)exigir(v.datos.lista.length>=6&&new Set(v.datos.lista.map(norm)).size===v.datos.lista.length,v.tema)
   if(tipo===num)exigir(Number.isInteger(v.datos)&&v.datos>0&&v.datos<=99999,v.tema)
  }
 }
}
validar()
