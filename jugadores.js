const colores=['#83f7d1','#bc9aff','#ff937d','#77c6ff','#ffcf68','#ff83cf']
const stockInicial=[10,7,7],costoAtaque=15
function jugador(nombre,i){return {nombre,i,score:0,cedido:0,stock:stockInicial.slice(),bien:0,mal:0,gana:0,pierde:0,ataques:0,recibe:0,por:[0,0,0,0],max:0,racha:0,mejor:0,imposibles:0,extra:0,exitos:0,sigue:0}}
const paletas=[
 ['Menta',colores[0],'#129fb0'],['Lavanda',colores[1],'#7851df'],['Coral',colores[2],'#e4426c'],
 ['Glaciar',colores[3],'#4065e4'],['Miel',colores[4],'#ed7828'],['Chicle',colores[5],'#a73fbe'],
 ['Lima','#d3ff67','#2ab566'],['Volcán','#ff826d','#ffbe36'],['Aurora','#66f4ff','#bd52ff'],
 ['Perla','#f2f6ff','#8595bd'],['Atardecer','#ffb770','#e451a8'],['Sandía','#ff91ac','#30bc94'],
 ['Cobalto','#809dff','#2b42c8'],['Mango','#ffad42','#ef543c'],['Bosque','#58e79d','#006654'],
 ['Órbita','#d194ff','#6b32dc'],['Cereza','#ff577a','#b41254'],['Océano','#30d4f6','#1558ba'],
 ['Ácido','#e6ff47','#75ad1b'],['Cobre','#eda77d','#883153'],['Niebla','#b3cce0','#51698f'],
 ['Neón','#ff62ed','#7d2cbb'],['Sol','#fff272','#ed9626'],['Turquesa','#32d3bd','#075e89']
]
const personajes=['Antena','Lince','Invasor','Androide','Corona','Centinela',
 'Conejo','Fantasma','Búho','Ninja','Pulpo','Rana','Astronauta','Dragón','Mago','Panda','Murciélago','Pingüino']
const perfilBase=i=>({figura:i,paleta:i})
function separarPaletas(lista){
 const reservadas=new Set(lista.map(p=>p.paleta)),ocupadas=new Set()
 for(const p of lista){
  if(ocupadas.has(p.paleta)){
   p.paleta=paletas.findIndex((_,j)=>!reservadas.has(j))
   reservadas.add(p.paleta)
  }
  ocupadas.add(p.paleta)
 }
 return lista
}
const perfilValido=p=>p&&Number.isInteger(p.figura)&&!!personajes[p.figura]&&Number.isInteger(p.paleta)&&!!paletas[p.paleta]
const perfilDe=i=>g?.ps[i]?.perfil??perfilBase(i)
const colorJugador=i=>paletas[perfilDe(i).paleta][1]
function avatar(i,perfil=perfilDe(i)){
 const [,luz,sombra]=paletas[perfil.paleta]
 const formas=['M3 8h4V4h3v4h4V4h3v4h4v11H3z','M2 4l6 4h8l6-4-2 14-8 4-8-4z','M1 10h4V6h4V3h6v3h4v4h4v8h-4v3h-4v-3H9v3H5v-3H1z','M5 3h14v4h3v10h-4v4H6v-4H2V7h3z','M2 5l6 2 4-6 4 6 6-2-2 15H4z','M3 9l4-6h10l4 6v9l-9 5-9-5z']
 // Silueta, detalles de color, máscara y brillos sobre una cuadrícula de 24.
 const ojos='M7 11h3v4H7zM14 11h3v4h-3z'
 const caras=formas.map(d=>[d,'M5 16h14v2H5z','M5 10h14v6H5z','M8 12h2v3H8zm6 0h2v3h-2z'])
 caras.push(
  ['M3 1h6v7h6V1h6v17h-3v3H6v-3H3z','M5 3h2v6H5zm12 0h2v6h-2zM9 17h6v2H9z',ojos],
  ['M2 22V8h2V5h3V3h10v2h3v3h2v14h-4v-3h-4v3h-4v-3H6v3z','M2 14h4v3H2zm16 0h4v3h-4z',ojos+'M10 15h4v2h-4z'],
  ['M2 2l7 4h6l7-4v14l-6 6H8l-6-6z','M9 15h6l-3 4z','M3 8h8v7H3zm10 0h8v7h-8z','M6 10h3v3H6zm9 0h3v3h-3z'],
  ['M3 7l5-5h8l5 5v11l-5 4H8l-5-4z','M2 7h20v4H2zM18 7l5-5v5z','M4 11h16v5H4z','M6 12l5 1v2H8zm12 0l-5 1v2h3z'],
  ['M2 10V7h3V4h3V2h8v2h3v3h3v9H2z','M2 15h20v5h-4v-3h-3v5H9v-5H6v3H2z',ojos+'M10 6h4v3h-4z'],
  ['M2 7V3h8v4h4V3h8v15h-3v3H5v-3H2z','M3 15h18v3H3z','M4 5h4v5H4zm12 0h4v5h-4zM7 14h10v2H7z','M4 5h2v2H4zm12 0h2v2h-2z'],
  ['M4 5h3V2h10v3h3v14h-4v3H8v-3H4z','M1 9h22v8H1z','M5 7h14v10H5z','M7 9h5v2H9v2H7zM15 14h2v1h-2z'],
  ['M2 2l7 5h6l7-5v13l-5 6H7l-5-6z','M8 13h8v8H8zM9 6l3-6 3 6z','M4 8l6 2v3H7zm16 0l-6 2v3h3zM9 16h2v2H9zm4 0h2v2h-2z'],
  ['M1 10h4l6-9h6l-1 4 4 5h3v3H1zM5 13h14l-7 10z','M6 7h12v3H6zM7 16h10l-5 6z','M5 13h14v4H5z','M8 14h2v2H8zm6 0h2v2h-2z'],
  ['M3 7h18v12h-4v3H7v-3H3z','M1 2h7v6H1zm15 0h7v6h-7z','M4 10h6v6H4zm10 0h6v6h-6zM10 17h4v2h-4z','M7 11h2v2H7zm8 0h2v2h-2z'],
  ['M5 3l5 5h4l5-5v14l-7 5-7-5z','M0 6l6 4v8l-3-4-3 1zm24 0l-6 4v8l3-4 3 1z',ojos,'M8 16h2v3l-2-1zm6 0h2v2l-2 1z'],
  ['M4 5h3V2h10v3h3v16H4z','M1 13h3v7H1zm19 0h3v7h-3zM8 15h8l-4 4z','M5 8h6v7H5zm8 0h6v7h-6z','M7 10h2v3H7zm8 0h2v3h-2z']
 )
 const piezas=caras[perfil.figura].map((d,j)=>'<path fill="'+[luz,sombra,'#111326','white'][j]+'" d="'+d+'"/>').join('')
 return '<svg viewBox="0 0 24 24" aria-hidden="true" data-figura="'+perfil.figura+'">'+piezas+'</svg>'
}
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const nombre=i=>esc(g.ps[i].nombre)
const orden=()=>g.ps.slice().sort((a,b)=>b.score-a.score||Number(b.i===g.rey)-Number(a.i===g.rey))

function compararRespuesta(enviada,correcta,variante,rotulo='Tu respuesta'){
 return '<p>'+esc(rotulo)+' · <b>'+esc(enviada??'Sin respuesta')+'</b></p>'+
  '<h3>Respuesta correcta · <b>'+esc(correcta)+'</b></h3>'+
  (variante?'<p>✓ Variante aceptada</p>':'')
}
