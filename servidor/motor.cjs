const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

// Un solo banco en memoria. Cada operación de sala es síncrona y selecciona su partida.
const {leerBanco:leer}=require('../scripts/recursos.cjs')
const contexto = vm.createContext({})
for (const [, archivo] of leer('index.html').matchAll(/<script src="([\w.-]+\.js)"/g)) {
  if (['juego.js', 'identidades.js', 'ambiente.js', 'imagenes.js', 'estadisticas.js'].includes(archivo)) continue
  vm.runInContext(leer(archivo), contexto, {filename: archivo})
}
module.exports = vm.runInContext(`({
  usar(partida) { g = partida },
  crear(nombres) { nueva(nombres); return g },
  Todos, carta, tirar, pasar, finalizar, resolver, resolverFinal, rondaFinal, consumir, disponible, premio,
  prepararAtaque, seleccionarRival, cancelarAtaque, elegirModo, tirarAtaque, elegirTema,
  juegosDe, mezcla, nivelesDisponibles, puntos, niveles, modos, variantes, temas, norm, acepta, evaluarRespuesta, coincideNombre, perfilValido,
  preguntaValida:id=>typeof id==="string"&&porId.has(id),total: banco.length, fondos: galeriaLPS.fondos,
  foto(tema, nombre) {
    const tabla = galeriaLPS.imagenes[temas.indexOf(tema)]
    const clave = norm(nombre).replace(/[^a-z0-9]/g,'')
    return tabla && Object.hasOwn(tabla,clave) ? tabla[clave] : null
  },
  detalle(c) {return galeriaLPS.detalles[c.id]}
})`, contexto)
