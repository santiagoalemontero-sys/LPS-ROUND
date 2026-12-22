const fs = require('node:fs')
const m = require('./motor.cjs')
const normal = s => s === '???' ? 'bluebaby' : m.norm(s).replace(/[^a-z0-9]/g, '')
const lineas = fs.readFileSync(__dirname + '/categorias.txt','utf8').trim().split(/\r?\n/)
const categorias = new Map()
for (const linea of lineas) {
  const [titulo, ...entradas] = linea.split('|')
  const mapa = new Map()
  for (const entrada of entradas) {
    const nombres = entrada==='KAY/O' ? [entrada] : entrada.split('/')
    for (const n of nombres) mapa.set(normal(n), nombres[0])
  }
  categorias.set(titulo,mapa)
}
const grupos = m.variantes.filter(v=>v.tipo===m.modos[1])
for (const v of m.variantes.filter(v=>v.tipo===m.modos[2])) {
  if (!categorias.has(v.q)) throw Error('Falta el repertorio de '+v.q)
}
function ampliar(titulo,tema,indices) {
  const mapa=categorias.get(titulo)
  const listas=grupos.filter(v=>v.tema===m.temas[tema])
  for(const i of indices) for(const n of listas[i].datos.lista) {
    if(!mapa.has(normal(n))) mapa.set(normal(n),n)
  }
}


ampliar('Autos de Rocket League',3,[0,1,2,3,4])
ampliar('Animatrónicos de FNAF',6,[0,1,2,3,4])
ampliar('Personajes de Undertale',11,[0,1,2,3,4])
ampliar('Mobs de Minecraft',14,[0,1,2,3,4])
ampliar('Leyendas de Brawlhalla',18,[0,1,2,3,4])

function respuesta(titulo,texto){
  let n=normal(texto)
  if(!n)return
  if(categorias.get(titulo).has(n))return categorias.get(titulo).get(n)
  if(titulo==='Juegos de Resident Evil') n=n.replace(/^(residentevil|re)(?=.)/,'')
  if(titulo==='Juegos de FNAF') n=n.replace(/^(fivenightsatfreddys|fnaf)(?=.)/,'')
  const mapa=categorias.get(titulo)
  const exacta=mapa.get(n) || mapa.get(n.replace(/^(el|la|los|las|the)/,'')) || mapa.get('the'+n)
  if(exacta||!/^(Personajes|Ninjas|Jefes|Dioses|Agentes|Campeones|Animatrónicos|Leyendas) de /.test(titulo))return exacta
  const posibles=new Set([...mapa].filter(([nombre])=>m.coincideNombre(texto,nombre)).map(([,valor])=>valor))
  if(posibles.size===1)return [...posibles][0]
}
const alias = [
 'CJ|Carl Johnson','Goku|Son Goku|Kakaroto|Kakarotto','Freezer|Frieza','Krillin|Krilin','Atreus|Atreo',
 'Athena|Atenea','Heracles|Hércules','Puppet|The Puppet|Marioneta','Balloon Boy|BB','Blue Baby|???',
 'Gojo|Satoru Gojo|Gojo Satoru|Gojou','Yuji|Yuji Itadori|Itadori','Megumi|Megumi Fushiguro',
 'Nobara|Nobara Kugisaki|Kugisaki','Toge|Toge Inumaki|Inumaki','Maki|Maki Zenin','Geto|Suguru Geto',
 'Toji|Toji Fushiguro','Todo|Aoi Todo','Nanami|Kento Nanami','Mechamaru|Kokichi Muta',
 'Naruto|Naruto Uzumaki','Kakashi|Kakashi Hatake','Pain|Nagato','Tobi|Obito|Obito Uchiha',
 'Leon|Leon Kennedy|Leon S Kennedy','Chris|Chris Redfield','Jill|Jill Valentine','Dust II|Dust2|de_dust2',
 'T Rex|Rex|Tyrannosaurus','Steve|Esteban','Cubo|Cube','Nave|Ship','Onda|Wave','Bola|Ball','Araña|Spider',
 'Zombi|Zombie','Aldeano|Villager','Esqueleto|Skeleton','Gato|Cat','Cerdo|Pig','Vaca|Cow','Oveja|Sheep',
 'Dragón del End|Ender Dragon','Pollo|Gallina|Chicken','Lobo|Wolf','Estela|Rosalina','Peach|Princess Peach|Princesa Peach'
].map(x=>x.split('|').map(normal))
function adivina(lista,objetivo,texto) {
  const n=normal(texto)
  if(!n)return false
  const directos=lista.filter(x=>normal(x)===n)
  if(directos.length)return directos.includes(objetivo)
  const candidatos=lista.filter(x=>alias.some(a=>a.includes(n)&&a.includes(normal(x)))||
    (n.length>=3 && x.split(/\s+/).some(p=>normal(p)===n)&&!['the','toy','mr','super','phantom','nightmare','withered','shadow','king'].includes(n)))
  if(!candidatos.length)candidatos.push(...lista.filter(x=>m.coincideNombre(texto,x)))
  return candidatos.length===1 && candidatos[0]===objetivo
}
const totales = new Map([...categorias].map(([q,mapa])=>[q,new Set(mapa.values()).size]))
function totalRespuestas(q){return totales.get(q)}
module.exports={totalRespuestas,respuesta,adivina,categorias}
