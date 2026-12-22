# LPS Round · Informe de implementación

## Todos contra todos

Cada pregunta del dado y cada ataque resuelto cuentan como un turno, incluso si el duelo termina empatado. El resultado del dado avanza solo a los cinco segundos. Los ataques conservan el avance manual.

| Jugadores | 2 | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|---:|
| Turnos por evento | 20 | 24 | 32 | 30 | 30 |

La ruleta elige entre Bomb Party, 10 Pistas e Impostor (desde cuatro jugadores). El universo sorteado se mantiene durante tres partidas. Bomb Party usa un diccionario sin universo. El reloj de sala corre a media velocidad durante el evento y la partida termina si llega a cero. Los relojes propios de los desafíos avanzan en tiempo real. Después de cada partida todos deben confirmar, incluidos los eliminados. Tras la tercera se retoma el dado.


- **Impostor**. En local se pasa el dispositivo para revelar el rol y votar. En línea cada cliente recibe su propia vista. Se juega por palabras, con voto secreto y desempate entre los más votados. Si expulsan al impostor pierde 5 y cada inocente activo gana 5. Los ya eliminados quedan en cero. Si quedan dos con el impostor, gana 15 y todos los inocentes pierden 5.
- **Bomb Party**. Tres vidas, diez segundos iniciales y bomba compartida de 10 a 20 segundos con un mínimo de cinco al pasarla. Enter envía una palabra nueva que debe contener la secuencia. Cada explosión resta una vida y un punto. El superviviente suma cinco. El [diccionario español](https://github.com/words/an-array-of-spanish-words) incluye 636.598 formas normalizadas. Se usan 2.722 secuencias con al menos 80 soluciones. Puede faltar vocabulario regional.
- **10 Pistas**. Un intento por jugador. El primer acierto suma de 10 a 1 según la pista. Un error resta tres y elimina al jugador de esa partida. Todos los habilitados deben pasar para avanzar.

## Contenido compartido por Impostor y 10 Pistas

| Universo | Nombres | Impostor | 10 Pistas | Pistas | Con foto | Sin foto |
|---|---:|---:|---:|---:|---:|---:|
| League of Legends | 51 | 51 | 51 | 510 | 51 | 0 |
| VALORANT | 30 | 51 | 51 | 510 | 51 | 0 |
| Minecraft | 51 | 51 | 51 | 510 | 50 | 1 |
| The Binding of Isaac | 51 | 51 | 51 | 510 | 46 | 5 |
| Counter-Strike | 51 | 51 | 51 | 510 | 12 | 39 |
| God of War | 51 | 51 | 51 | 510 | 39 | 12 |
| Resident Evil | 51 | 51 | 51 | 510 | 42 | 9 |
| Five Nights at Freddy’s | 51 | 51 | 51 | 510 | 44 | 7 |
| ARK | 51 | 51 | 51 | 510 | 9 | 42 |
| Dragon Ball | 51 | 51 | 51 | 510 | 51 | 0 |
| Naruto | 51 | 51 | 51 | 510 | 50 | 1 |
| Jujutsu Kaisen | 51 | 51 | 51 | 510 | 32 | 19 |
| Brawlhalla | 51 | 51 | 51 | 510 | 51 | 0 |
| Total | 642 | 663 | 663 | 6630 | 528 | 135 |

Se cuentan fichas con foto, no archivos únicos. Ambos modos usan las mismas fichas. VALORANT tiene 30 agentes y 21 variantes de pistas. En Impostor las variantes del mismo agente comparten identidad y foto. ARK incluye variantes de dinosaurios. Algunas pistas de categoría y ortografía se repiten entre fichas. Las pistas no cuentan como preguntas del dado. La ronda 19 incorpora 100 preguntas y lleva el banco a 3200, 800 por nivel.

[Inventario de imágenes pendientes](todos-imagenes-pendientes.json). Se muestra el nombre cuando falta la foto. La ruta sugerida permite incorporar la imagen luego y completar el campo imagen en el archivo universo correspondiente.

## Archivos y estado

Modificados — index.html, pruebas.html, online.html, juego.js, online.js, guardado.js, puntos.js, turnos.js, servidor/motor.cjs, servidor/sala.cjs, scripts/publicar.cjs, pruebas-online.cjs, package.json, README.md.

Nuevos — todos.js, todos-vista.js, todos.css, universos.js, universo-0.js, universo-1.js, universo-2.js, universo-3.js, universo-4.js, universo-5.js, universo-6.js, universo-7.js, universo-8.js, universo-9.js, universo-10.js, universo-11.js, universo-12.js, diccionario.js, diccionario-LICENSE.txt, pruebas-todos.cjs, ronda19.js, INFORME-TODOS.md, todos-imagenes-pendientes.json.

Imágenes incorporadas desde los recursos del usuario (38) — galeria/15/todos_panda.webp, galeria/15/todos_aldeano.webp, galeria/15/todos_golemdehierro.webp, galeria/15/todos_golemdenieve.webp, galeria/15/todos_camello.webp, galeria/15/todos_cabra.webp, galeria/15/todos_tortuga.webp, galeria/15/todos_slime.webp, galeria/15/todos_saqueador.webp, galeria/15/todos_enderdragon.webp, galeria/15/todos_wither.webp, galeria/08/todos_thebible.webp, galeria/08/todos_thepoop.webp, galeria/08/todos_yumheart.webp, galeria/01/todos_magni.webp, galeria/06/todos_ethanwinters.webp, galeria/07/todos_witheredchica.png, galeria/07/todos_witheredfreddy.png, galeria/14/todos_tenten.webp, galeria/14/todos_kushinauzumaki.webp, galeria/02/todos_tejo.webp, galeria/02/todos_miks.webp, galeria/02/todos_hush.webp, galeria/02/todos_veto.webp, galeria/02/todos_waylay.webp, galeria/19/todos_jhala.webp, galeria/19/todos_kor.webp, galeria/19/todos_val.webp, galeria/19/todos_ragnir.webp, galeria/19/todos_mirage.webp, galeria/19/todos_mordex.webp, galeria/19/todos_yumiko.webp, galeria/19/todos_caspian.webp, galeria/19/todos_isaiah.webp, galeria/19/todos_jiro.webp, galeria/19/todos_linfei.webp, galeria/19/todos_zariel.webp, galeria/19/todos_vector.webp.

No hay migración de base de datos. La partida guarda contador, vencimientos, historial, estado del evento y saldo por participante. Se reutilizan el guardado del navegador y los respaldos de sala. Las partidas anteriores arrancan el contador nuevo en cero. Una desconexión no equivale a votar ni a confirmar. El reloj sigue corriendo. El banco local es público y puede consultarse por separado. La privacidad en el dispositivo compartido depende de pasar la pantalla al destinatario.

## Comprobaciones y alcance

Se controlaron los umbrales de 2 a 6, las tres partidas, el retorno al dado, el reloj y los puntajes. Las pruebas cubren votos, empates, explosiones, palabras repetidas, pases y respuestas simultáneas. Se evitó avanzar dos veces durante la espera y se separó la vista privada del estado de sala. Se probó la reconexión con cuatro clientes Socket.IO y la interfaz local en Edge a 390 y 1280 px, incluida la decodificación de las fotos vinculadas. Las comprobaciones estructurales y de carga no certifican por sí solas la exactitud de cada pista o foto. No se probó en producción.

## Ejecución y despliegue

Abrir index.html para jugar localmente. Para una sala online usar Node 24 desde la carpeta del proyecto. Ejecutar npm ci --include=dev, npm run build, npm test y npm start en ese orden. Para la regresión visual abrir pruebas.html. En GitHub incluir los archivos y las imágenes listados, sin node_modules ni credenciales. Render usa render.yaml en main. Mantener SALAS_SECRET estable para recuperar respaldos y comprobar /salud después del despliegue.

## Resultado de la validación local

Node completó 48.109 comprobaciones. Pasaron las 14 pruebas de sala y del evento, y pruebas.html terminó con PRUEBAS OK en Edge. La compilación generó 2.215 archivos y verificó 2.070 imágenes del catálogo anterior.
