// La identidad visible existe solo durante la pulsación. Nunca se guarda.
const retratos=new Map()
let pulsacion=null
function cargadorRetratos(){
 return '<details class="cargar"><summary>Quién es Quién · Personalizar retratos</summary><p>Seleccioná archivos con el nombre del personaje, por ejemplo Lamar Davis.png. Se usan solo en esta pestaña hasta recargar.</p><input type="file" multiple accept="image/png,image/jpeg,image/webp" onchange="importarRetratos(this)"><p id="importados"></p></details>'
}
function importarRetratos(input){
 const validos=new Set(variantes.filter(c=>c.tipo===quien).flatMap(c=>c.datos.lista.map(norm)))
 for(const f of input.files){
  const clave=norm(f.name.replace(/\.[^.]+$/,''))
  if(!validos.has(clave)||!['image/png','image/jpeg','image/webp'].includes(f.type))continue
  if(retratos.has(clave))URL.revokeObjectURL(retratos.get(clave))
  retratos.set(clave,URL.createObjectURL(f))
 }
 document.querySelector('#importados').textContent='Retratos disponibles en esta pestaña · '+retratos.size
}
function identidades(c,u){
 const tarjeta=k=>'<div class="persona j'+u.ids[k]+'"><h3>'+nombre(u.ids[k])+'</h3><div class="foto"><span aria-hidden="true">?</span></div><button type="button" class="mantener" data-lado="'+k+'" aria-label="Mantener para ver el personaje de '+nombre(u.ids[k])+'">Mantener para ver</button></div>'
 return '<div class="identidades">'+tarjeta(0)+'<div class="centro"><small>Quién es Quién</small><img alt="" src="'+ilustracion(temas.indexOf(c.tema))+'"><h2>'+c.tema+'</h2><p>Soltá para ocultar</p></div>'+tarjeta(1)+'</div>'
}
function insignia(i){
 const tono=i*137%360
 const orejas=['M12 36V9L33 28H67L88 9V36','M22 29V13H39V25H61V13H78V29','M25 29L50 5 75 29','M12 32L5 17 50 27 95 17 88 32'][i%4]
 const ojos=['M28 46H40V59H28ZM60 46H72V59H60Z','M24 43L43 49V58H30ZM76 43L57 49V58H70Z','M25 50H43V56H25ZM57 50H75V56H57Z','M28 44H37V60H28ZM63 44H72V60H63Z'][Math.floor(i/4)%4]
 return '<svg aria-hidden="true" viewBox="0 0 100 100" style="color:hsl('+tono+' 90% 72%)"><g fill="currentColor"><path d="'+orejas+'"/><path d="M9 35L24 23H76L91 35V68L67 87H33L9 68Z"/></g><path fill="#12152a" d="M15 44L26 35H74L85 44V60L73 69H27L15 60Z"/><path fill="white" d="'+ojos+'"/><path fill="#151729" d="M38 74H62V79H38Z"/><path fill="#ffffff55" d="M9 35L24 23H76L68 31H21L9 50Z"/></svg>'
}
function mostrarIdentidad(b,origen){
 if(!b||pulsacion||g?.fase!=='privado'||document.querySelector('dialog').open)return
 const k=Number(b.dataset.lado),idx=g.du.secretos[k],c=carta(),persona=c.datos.lista[idx]
 const foto=b.previousElementSibling
 pulsacion={b,origen,foto}
 foto.classList.add('abierta')
 foto.innerHTML='<strong>'+esc(persona)+'</strong>'
 const respaldo=()=>foto.insertAdjacentHTML('afterbegin',insignia(temas.indexOf(c.tema)*8+idx))
 const url=retratos.get(norm(persona))||imagenDe(c.tema,persona)
 if(url){
  const img=new Image()
  img.alt='';img.draggable=false;img.onerror=()=>{
   if(img.parentElement!==foto)return
   img.remove()
   respaldo()
  }
  foto.prepend(img);img.src=url
 }else respaldo()
 b.textContent='Soltá para ocultar'
}
function ocultarIdentidad(){
 if(!pulsacion)return
 const {b,foto}=pulsacion
 pulsacion=null
 foto.classList.remove('abierta')
 foto.innerHTML='<span aria-hidden="true">?</span>'
 b.textContent='Mantener para ver'
}
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('.mantener')
 if(!b||e.button!==0||pulsacion)return
 e.preventDefault()
 if(b.hasPointerCapture&&e.isTrusted)b.setPointerCapture(e.pointerId)
 mostrarIdentidad(b,e.pointerId)
})
for(const evento of ['pointerup','pointercancel','lostpointercapture']){
 window.addEventListener(evento,e=>{if(pulsacion?.origen===e.pointerId)ocultarIdentidad()},true)
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')ocultarIdentidad()
 if(!e.target.matches?.('.mantener')||![' ','Enter'].includes(e.key))return
 e.preventDefault()
 if(!e.repeat)mostrarIdentidad(e.target,e.key)
})
document.addEventListener('keyup',e=>{if(pulsacion?.origen===e.key)ocultarIdentidad()})
document.addEventListener('focusout',e=>{if(pulsacion?.b===e.target)ocultarIdentidad()})
document.addEventListener('contextmenu',e=>{if(e.target.closest('.identidades'))e.preventDefault()})
window.addEventListener('blur',ocultarIdentidad)
window.addEventListener('pagehide',ocultarIdentidad)
