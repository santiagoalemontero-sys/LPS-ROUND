function finalHTML(){
 const ranking=orden()
 const motivo=g.agotado?'Tiempo agotado · 00:00':'Fin de la partida'
 const filas=[['Puntos','score'],['Preguntas acertadas',aciertosIndividuales],['Aciertos con duelos','bien'],['Errores','mal'],['Precisión',p=>(100*p.bien/(p.bien+p.mal||1)).toFixed(1)+' %'],['Duelos ganados','gana'],['Duelos perdidos','pierde'],['Puntos perdidos en duelos','cedido'],['Duelos empatados',p=>p.empates||0],['Comodines usados',p=>stockInicial.reduce((a,b)=>a+b)-p.stock.reduce((a,b)=>a+b)],...mods.map((m,i)=>[m,p=>stockInicial[i]-p.stock[i]]),['Ataques realizados','ataques'],['Ataques exitosos','exitos'],['Ataques recibidos','recibe'],...niveles.map((x,i)=>['Puntos · '+x,p=>p.por[i]]),['Récord por carta','max'],['Mejor racha','mejor']]
 return '<small>'+motivo+'</small><h1>🏆 '+nombre(g.rey)+'</h1>'+(g.desempate||'')+'<div class="grid">'+ranking.map((p,i)=>'<article style="color:'+colorJugador(p.i)+'">'+avatar(p.i)+'<h3>'+(i+1)+'º '+nombre(p.i)+'</h3>'+p.score+' pts</article>').join('')+'</div><div class="scroll"><table><tr><th>Estadísticas</th>'+ranking.map(p=>'<th>'+nombre(p.i)+'</th>').join('')+'</tr>'+filas.map(([x,f])=>'<tr><td>'+x+'</td>'+ranking.map(p=>'<td>'+(typeof f==='string'?p[f]:f(p))+'</td>').join('')+'</tr>').join('')+'</table></div><div class="premios">'+Object.entries({'Maestro del conocimiento':'bien','Leyenda gamer':'imposibles','El estratega':'extra','El verdugo':'exitos','Rey de los duelos':'gana','El superviviente':'sigue'}).map(([x,f])=>{
 let max=Math.max(...ranking.map(p=>p[f]))
 return '<article>'+x+'<h3>'+(max?ranking.filter(p=>p[f]===max).map(p=>nombre(p.i)).join(' · ')+' ('+max+')':'Sin otorgar')+'</h3></article>'
 }).join('')+'</div>'+boton('Nueva partida','reiniciar()')
}
