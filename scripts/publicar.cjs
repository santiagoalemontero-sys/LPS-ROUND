// Solo se publica el juego y sus recursos. Los informes y las pruebas quedan en el repositorio.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
process.chdir(path.resolve(__dirname, '..'))

const leer = archivo => fs.readFileSync(archivo, 'utf8')
const archivos = new Set(['index.html','online.html','diccionario-LICENSE.txt'])
for (const [, ruta] of (leer('index.html')+leer('online.html')).matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (ruta === '/socket.io/socket.io.js' || ruta === 'index.html') continue
  assert(/^[\w.-]+\.(js|css)$/.test(ruta), 'Referencia inesperada en index.html: ' + ruta)
  archivos.add(ruta)
}

function incluirImagenes(dir) {
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    const ruta = dir + '/' + entrada.name
    if (entrada.isDirectory()) incluirImagenes(ruta)
    else if (entrada.isFile() && /\.(webp|png|jpe?g|svg|gif|avif)$/i.test(ruta)) archivos.add(ruta)
  }
}
for (const dir of ['arte', 'fotos', 'galeria']) incluirImagenes(dir)

for (const tipo of ['space-grotesk','outfit']) {
  archivos.add('arte/'+tipo+'.woff2')
  archivos.add('arte/'+tipo+'-LICENSE.txt')
}
const catalogo = vm.runInNewContext(leer('catalogo.js') + '\ngaleriaLPS')
const referencias = new Set([
  ...catalogo.fondos,
  ...catalogo.imagenes.flatMap(tabla => Object.values(tabla)),
  ...Object.values(catalogo.detalles).map(([, ruta]) => ruta)
])
for (const ruta of referencias) {
  assert(archivos.has('galeria/' + ruta), 'Falta una imagen del catálogo: ' + ruta)
}
for (const ruta of archivos) {
  const destino = path.join('dist', ruta)
  assert(fs.statSync(ruta).size > 0, 'Archivo vacío: ' + ruta)
  fs.mkdirSync(path.dirname(destino), { recursive: true })
  if(/^universo-\d+\.js$/.test(ruta))fs.writeFileSync(destino,require('./recursos.cjs').leerBanco(ruta))
  else fs.copyFileSync(ruta, destino)
}
console.log(archivos.size + ' archivos en dist, ' + referencias.size + ' imágenes del catálogo verificadas.')

// Una descarga al entrar evita una ráfaga de 15 solicitudes por jugador durante el duelo.
const portadas = {}
for (const fondo of catalogo.fondos) {
  const ruta = 'galeria/' + fondo
  portadas[ruta] = 'data:image/webp;base64,' + fs.readFileSync(ruta).toString('base64')
}
fs.writeFileSync('dist/online.js', leer('online.js').replace('const portadas={}', 'const portadas=' + JSON.stringify(portadas)))
