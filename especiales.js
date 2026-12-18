const num='Aproximación', quien='Quién es Quién', pie='Último en Pie'
const mentiroso='Mentiroso'
const variantes=[],modosConBanco=[num,quien,pie],modos=[...modosConBanco,mentiroso]
function grupo(tipo,filas){
 filas.forEach(([i,q,dato])=>{
  const datos=tipo===quien?{lista:dato.split(';')}:dato??true
  const variante={id:variantes.length,tipo,tema:temas[i],q,datos}
  variantes.push(variante)
 })
}
grupo(num,[
 [8,'¿Cuántos grafitis de bandas rivales se pueden cubrir en Los Santos en GTA: San Andreas?',100],
 [16,'¿Cuántas rondas como máximo tenía una partida competitiva larga de CS:GO en formato MR15 sin prórroga?',30],
 [17,'¿Cuántas estrellas de poder se pueden conseguir en Super Mario 64 para Nintendo 64?',120],
 [14,'En Minecraft Java 1.21, ¿cuántas bolas de nieve caben como máximo en una sola pila normal del inventario?',16],
 [2,'¿Con cuántos campeones se lanzó oficialmente League of Legends en octubre de 2009?',40],
 [5,'¿Cuántos medallones azules hay en total entre la granja y el cementerio de Resident Evil 4 de 2005?',15],
 [0,'En God of War (2018), ¿contra cuántas valquirias podés luchar contando a la reina?',9],
 [7,'¿Cuántos desafíos numerados traía The Binding of Isaac: Rebirth sin expansiones?',20],
 [6,'¿Cuántos dólares cobra Mike en el cheque de la quinta noche del primer Five Nights at Freddy’s?',120],
 [4,'¿Qué límite de profundidad tiene en metros el Seamoth sin mejoras en Subnautica?',200]
])
grupo(pie,[
 [16,'Mapas de Counter-Strike'],[8,'Autos de GTA V'],[14,'Bloques de Minecraft'],[7,'Jefes de Isaac'],
 [17,'Personajes de Mario'],[2,'Regiones de Runaterra'],[1,'Mapas de VALORANT'],[0,'Dioses de God of War'],
 [11,'Personajes de Undertale'],[10,'Mapas de ARK']
])
grupo(quien,[
 [8,'Habitantes de GTA','Niko Bellic;Lamar Davis;Trevor Philips;Lance Vance;Ryder;Catalina;Big Smoke;Roman Bellic;Ken Rosenberg;Phil Cassidy;Johnny Klebitz;Wu Zi Mu'],
 [17,'Reino Champiñón y alrededores','Wario;Waluigi;Daisy;Rosalina;Birdo;Kamek;Boo;Toadette;Ludwig;Iggy;Nabbit;Morton'],
 [18,'Valhalla','Bödvar;Cassidy;Orion;Hattori;Teros;Nix;Mako;Thor;Magyar;Ada;Fait;Tezca'],
 [6,'Animatrónicos','Toy Bonnie;Toy Chica;Springtrap;Mangle;Foxy;Ballora;Circus Baby;Puppet;Ennard;Lefty;Lolbit;Funtime Freddy'],
 [7,'Enemigos finales de Isaac','Monstro;Larry Jr.;Duke of Flies;Gurdy;Hush;Delirium;Mega Satan;The Lamb;Rag Man;The Haunt;The Bloat;The Adversary'],
 [10,'Criaturas de ARK','Rex;Spino;Raptor;Argentavis;Dodo;Wyvern;Therizinosaur;Giganotosaurus;Baryonyx;Tapejara;Troodon;Thylacoleo'],
 [4,'Fauna de Subnautica','Peeper;Reaper Leviathan;Stalker;Gasopod;Reefback;Sea Dragon Leviathan;Ghost Leviathan;Bladderfish;Mesmer;Crabsquid;Boneshark;Spadefish'],
 [14,'Criaturas de Minecraft','Bruja;Enderman;Ajolote;Warden;Blaze;Ghast;Piglin;Shulker;Vex;Evocador;Strider;Sniffer'],
 [13,'Shinobi de Naruto','Kisame;Itachi;Deidara;Sasori;Konan;Kakuzu;Hidan;Nagato;Shisui;Yamato;Kankurō;Chōji'],
 [12,'Rivales de Dragon Ball','Raditz;Nappa;Freezer;Cell;Majin Buu;Vegeta;Ginyu;Zarbon;Dodoria;Jeice;Burter;Recoome']
])
const extras=[
 ['¿En qué año se publicó el primer Half-Life para PC?',1998,temas[19]],
 ['¿Cuántas palomas hay que eliminar para completar el desafío de ratas voladoras de GTA IV?',200,temas[8]],
 ['¿En qué año debutó Super Mario Bros. en la Famicom japonesa?',1985,temas[17]],
 ['¿Cuántas rondas reglamentarias como máximo tiene un partido de Counter-Strike 2 en MR12 antes de la prórroga?',24,temas[16]],
 ['En Minecraft Java 1.21, ¿cuántos casilleros de almacenamiento tiene un cofre doble?',54,temas[14]],
 ['¿En qué año fue el lanzamiento completo de Brawlhalla para PC?',2017,temas[18]],
 ['En Rocket League, ¿cuántos segundos dura el tiempo reglamentario de un partido estándar sin prórroga?',300,temas[3]],
 ['¿En qué año se lanzó Resident Evil 2 originalmente en PlayStation en Japón?',1998,temas[5]]
]
function temaNumerico(q){return extras.find(([texto])=>texto===q)?.[2]||''}
// Cada variante queda registrada con un identificador que sobrevive a las recargas.
const juegosPorDuelo=15
function cartaElegida(s){
 if(s.ataque==null)return buscarCarta(s.id)
 if(s.tipo===mentiroso)return {tipo:mentiroso,tema:s.temaDuelo,q:s.temaDuelo,datos:true,d:s.ataque,p:puntos[s.ataque]}
 const v=variantes[s.variante]
 // El grupo solo sirve para sortear las identidades. Su nombre daría una pista.
 const c={tipo:s.tipo,...v,d:s.ataque,p:puntos[s.ataque]}
 if(c.tipo===quien)c.q=c.tema
 return c
}
function pendientes(s,tipo,tema){
 return variantes.filter(v=>v.tipo===tipo&&v.tema===tema&&!s.usadas.includes(v.id))
}
function juegosDe(tipo,s=g){
 if(tipo===mentiroso)return temas.slice()
 return [...new Set(variantes.filter(v=>v.tipo===tipo&&!s.usadas.includes(v.id)).map(v=>v.tema))]
}
function hayDuelos(s=g){return modos.some(tipo=>juegosDe(tipo,s).length)}
function ofrecerTemas(s){
 const vistos=new Set(s.historia.variantes)
 const prioridad=tema=>{
  if(s.tipo===mentiroso)return Number(s.historia.manual.includes(tema))
  const grupo=variantes.filter(v=>v.tipo===s.tipo&&v.tema===tema)
  if(!grupo.some(v=>vistos.has(v.id)))return 0
  return grupo.some(v=>!vistos.has(v.id))?1:2
 }
 s.oferta=mezcla(juegosDe(s.tipo,s)).map(tema=>({tema,p:prioridad(tema)}))
  .sort((a,b)=>a.p-b.p).slice(0,juegosPorDuelo).map(x=>x.tema)
 s.fase='temas'
}
function elegirTema(i){
 if(g.fase!=='temas'||!Number.isInteger(i)||!g.oferta[i])return
 const tema=g.oferta[i]
 if(g.tipo!==mentiroso){
  const opciones=mezcla(pendientes(g,g.tipo,tema))
  const v=opciones.find(v=>!g.historia.variantes.includes(v.id))||opciones[0]
  if(!v)return
  g.variante=v.id
  g.usadas.push(v.id)
  if(!g.historia.variantes.includes(v.id))g.historia.variantes.push(v.id)
 }else if(!g.historia.manual.includes(tema))g.historia.manual.push(tema)
 g.temaDuelo=tema
 g.oferta=null
 enfrentar(g.obj)
}
