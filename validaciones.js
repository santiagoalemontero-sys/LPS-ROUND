const norm=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’‘]/g,"'").trim().replace(/\s+/g,' ')
const acepta=(arr,v)=>arr.some(x=>norm(x)===norm(v))
function validar(){
 function exigir(ok,m){if(!ok)throw Error(m)}
 exigir(banco.length>=3000&&(banco.length-3000)%100===0,'Total de preguntas')
 const excluidos=new Set([temas[8],temas[17]])
 exigir(banco.slice(860,1960).concat(banco.slice(3000)).every(c=>!excluidos.has(c.tema)),'Tema excluido desde la ronda 6 salvo la ampliación de todos los temas')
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

// Los alias conocidos tienen prioridad. La tolerancia de una letra solo se
// aplica a palabras suficientemente largas, nunca a cifras ni opciones.
const formaNombre=s=>norm(s).replace(/[’' ._‐‑–-]/g,'')
const variantesNombre=[
 ['Alphys','Alphis','Alfys','Alfis'],['Undyne','Undine'],['Papyrus','Papirus'],
 ['Mettaton','Metaton'],['Krillin','Krilin'],['Frieza','Freezer'],
 ['Kakarot','Kakaroto','Kakarotto'],['Atreus','Atreo'],['Athena','Atenea'],
 ['Gojo','Gojou'],['Yuji','Yuuji'],['Jotunheim','Jotunheimr']
].map(grupo=>grupo.map(formaNombre))
const canonNombre=s=>{
 const clave=formaNombre(s)
 return variantesNombre.find(grupo=>grupo.includes(clave))?.[0]||clave
}
const identidadesBanco=new Set(variantes.flatMap(v=>v.datos?.lista||[]).map(canonNombre))
const respuestasBanco=new Set(banco.flatMap(c=>c.opciones||c.respuestas).map(canonNombre))
function unaErrata(a,b){
 if(Math.abs(a.length-b.length)>1)return false
 let i=0
 while(i<a.length&&a[i]===b[i])i++
 if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)
 return a.slice(i+1)===b.slice(i+1)||
  (a[i]===b[i+1]&&b[i]===a[i+1]&&a.slice(i+2)===b.slice(i+2))
}
// Tolerancia para escritura libre. Las opciones, cantidades y códigos son exactos.
const vocabularioEscrito=new Set([...identidadesBanco,...banco.filter(c=>!c.opciones).flatMap(c=>c.respuestas.map(canonNombre))])
function coincideEscrita(valor,objetivos,otros=[]){
 const a=canonNombre(valor),aceptadas=new Set(objetivos.map(canonNombre))
 if(!a)return false
 if(aceptadas.has(a)&&/^[a-z]+$/.test(a))return true
 if(a.length<4||!/^[a-z]+$/.test(a)||respuestasBanco.has(a)||identidadesBanco.has(a))return false
 if(![...aceptadas].some(b=>b.length>=5&&/^[a-z]+$/.test(b)&&unaErrata(a,b)))return false
 for(const b of vocabularioEscrito)if(!aceptadas.has(b)&&unaErrata(a,b))return false
 return !otros.some(x=>{const b=canonNombre(x);return !aceptadas.has(b)&&(a===b||unaErrata(a,b))})
}
function coincideNombre(valor,objetivo){
 return coincideEscrita(valor,[objetivo])
}
function evaluarRespuesta(c,valor){
 if(acepta(c.respuestas,valor))return norm(valor)===norm(c.respuestas[0])?'exacta':'variante'
 if(!c.opciones&&!/\d/.test(c.respuestas[0])&&coincideEscrita(valor,c.respuestas))return 'variante'
 return 'incorrecta'
}
