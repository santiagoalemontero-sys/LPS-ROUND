const fs=require('node:fs')
const {categorias,totalRespuestas}=require('../servidor/respuestas.cjs')
const totales=Object.fromEntries([...categorias.keys()].map(q=>[q,totalRespuestas(q)]))
fs.writeFileSync(__dirname+'/../totales.js','// Generado con node scripts/totales.cjs\nconst totalesPie='+JSON.stringify(totales,null,2)+'\n')
