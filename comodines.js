const mods=['💡 Ayuda','×2 Doble','×3 Triple']
function premio(mod=g.mod,ayuda=g.ayuda){
 const c=carta(),total=c.p*(mod===null?1:mod+1)
 return ayuda?Math.round(total*2/3)+Number(ayuda==='pista'&&c.d>=2):total
}
function disponible(i){
 return g.fase==='pregunta'&&[0,1,2].includes(i)&&actual().stock[i]>0&&(i===0?!g.ayuda&&!actual().descansaAyuda:g.mod===null)
}
function consumir(i,modo='pista'){
 if(!disponible(i))return
 if(i===0){
  if(modo==='mitad'&&g.op){
   const a=carta().respuestas[0],b=mezcla(g.op.filter(x=>x!==a))[0]
   g.op=g.op.filter(x=>x===a||x===b)
  }else if(modo!=='pista')return
  g.ayuda=modo
 }else g.mod=i
 actual().stock[i]--
}
function poderes(){
 const poder=(i,titulo,modo='pista')=>{
  const activo=i===0?g.ayuda===modo:g.mod===i
  const cambio=i===0?premio(g.mod,modo):premio(i)
  return boton('<strong>'+titulo+' · '+actual().stock[i]+'</strong><small>'+(activo?'Activado':disponible(i)?'Premio +'+cambio+' pts':actual().stock[i]?'Bloqueado':'Agotado')+'</small>',"consumir("+i+",'"+modo+"')",!disponible(i),activo?'activo':'')
 }
 const aviso=actual().descansaAyuda?'Usaste ayuda en tu pregunta anterior · Esta vez jugás sin ayuda':'Ayuda · ⅔ del premio redondeado'+(carta().d>=2?' · La pista suma 1 punto más':'')
 return '<aside class="ayudas"><small>'+aviso+'</small><div class="grid poderes">'+poder(0,'💡 Pista')+(g.op?poder(0,'💡 50/50','mitad'):'')+poder(1,mods[1])+poder(2,mods[2])+'</div></aside>'
}
