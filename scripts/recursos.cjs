const fs=require('node:fs')
const path=require('node:path')

// El ZIP es opcional. En una instalación sin él, conservar las fichas con reserva neutra.
function leerBanco(archivo){
  const texto=fs.readFileSync(path.join(__dirname,'..',archivo),'utf8')
  if(!/^universo-\d+\.js$/.test(archivo))return texto
  return texto.replace(/"galeria\/\d{2}\/todos_u\d+-\d+\.webp"/g, original=>{
    const ruta=JSON.parse(original)
    return fs.existsSync(path.join(__dirname,'..',ruta))?original:'null'
  })
}
module.exports={leerBanco}
