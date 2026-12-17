// Los nombres se buscan únicamente dentro de la carpeta del juego actual.
function imagenDe(tema,nombre){
 const tabla=galeriaLPS.imagenes[temas.indexOf(tema)]
 const clave=norm(nombre).replace(/[^a-z0-9]/g,'')
 return tabla&&Object.hasOwn(tabla,clave)?'galeria/'+tabla[clave]:null
}
function fotoDeResultado(c){
 if(g?.fase!=='resultado'||!c?.respuestas||c.datos)return ''
 const respuesta=c.respuestas[0]
 const exacta=imagenDe(c.tema,respuesta)
 const contexto=galeriaLPS.detalles[c.id]
 if(!exacta&&!contexto)return ''
 const ruta=exacta||'galeria/'+contexto[1]
 const etiqueta=exacta?respuesta:contexto[0]
 const pixel=ruta.startsWith('galeria/08/')||ruta.startsWith('galeria/15/')
 return '<figure class="revelacion'+(pixel?' pixel':'')+'"><img alt="'+esc(etiqueta)+'" src="'+ruta+'"><figcaption><small>'+(exacta?'Respuesta correcta':'En la pregunta')+'</small><strong>'+esc(etiqueta)+'</strong></figcaption></figure>'
}
if(typeof document!=='undefined')document.addEventListener('error',e=>{
 const img=e.target
 if(img.tagName!=='IMG')return
 const ruta=img.getAttribute('src')
 if(!ruta?.startsWith('galeria/'))return
 const tarjeta=img.closest('.revelacion')
 if(tarjeta){tarjeta.remove();return}
 if(img.closest('.foto'))return // La tarjeta gestiona su propio respaldo.
 const i=galeriaLPS.fondos.indexOf(ruta.slice(8))
 if(i>=0)img.src='fotos/'+paisajes[i]+'.jpg'
},true)

function detalleFinal(c){
 const imagen=fotoDeResultado(c)
 if(c?.respuestas&&g.detalle.startsWith('<p>Tu respuesta · <b>'))return '<div class="comparacion">'+g.detalle+'</div>'+imagen
 if(!imagen)return g.detalle
 const titulo='<h3>Correcta · '+esc(c.respuestas[0])+'</h3>'
 const detalle=imagenDe(c.tema,c.respuestas[0])?g.detalle.replace(titulo,''):g.detalle
 return imagen+'<div class="explicacion">'+detalle+'</div>'
}
