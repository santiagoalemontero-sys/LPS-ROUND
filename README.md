# LPS Round

Abrí `index.html`, elegí de 2 a 6 jugadores e ingresá nombres distintos. La partida termina al agotar el tiempo, sin límite de turnos. El botón Finalizar permite cerrar antes.

En la ficha de cada jugador, tocá **Editar** para combinar 18 personajes y 24 paletas de colores. Los personajes se pueden repetir. Cada jugador tiene una paleta exclusiva y el sorteo solo usa colores libres. Podés cancelar o confirmar con **Listo**. El navegador recuerda la elección por posición de jugador. Si una partida anterior tiene colores repetidos, el primer jugador que usa cada color lo conserva y los demás reciben colores libres.

## Modo online

Abrí la URL del **Web Service** y elegí **Modo online**. Elegí nombre, color y avatar. Creá una sala privada y compartí el enlace o el código de ocho caracteres. El anfitrión puede empezar con 2 a 6 personas conectadas. Los demás ven la partida y solo pueden intervenir cuando les corresponde. No compartas el código fuera de tu grupo.

El servidor decide el turno, las cartas, las ayudas, los tiempos y los puntajes. El chat de los duelos es visible para la sala. Usá el campo de adivinanza para responder en privado. El modo online conserva el banco del juego local, que es público. El servidor filtra las vistas por participante, pero no puede impedir que alguien consulte el banco offline por separado.

- **Quién es Quién.** Cada participante ve su identidad y tiene tres intentos para adivinar la del rival. Las identidades se revelan al finalizar.
- **Aproximación.** Ambos responden en 20 segundos. El empate y la falta de respuestas generan otra pregunta del mismo tema. Si solo responde uno, gana.
- **Último en Pie.** Cada turno dura 25 segundos. Se muestran las respuestas usadas, el total registrado y las restantes. Si falta una respuesta, usá «Proponer al rival». Solo el rival puede aceptarla. El reloj sigue mientras decide. Los aportes valen para ese duelo. Al agotar la lista se declara empate.
- Las 110 listas de `servidor/categorias.txt` separan conceptos con `|` y equivalencias con `/`, salvo el nombre KAY/O. Ejecutá `node scripts/totales.cjs` tras editar las listas para actualizar los totales del modo oral. Las categorías abiertas pueden tener omisiones.

#### Referencias del repertorio

- [Agentes de Riot](https://playvalorant.com/en-us/agents/), [habilidades de VALORANT](https://valorant-api.com/v1/agents?isPlayableCharacter=true) y [mapas](https://valorant-api.com/v1/maps).
- Data Dragon 16.24.1 para [campeones](https://ddragon.leagueoflegends.com/cdn/16.24.1/data/en_US/champion.json) y [objetos](https://ddragon.leagueoflegends.com/cdn/16.24.1/data/en_US/item.json).
- [Minecraft Java 1.21.11](https://github.com/PrismarineJS/minecraft-data/tree/master/data/pc/1.21.11), [leyendas de Brawlhalla](https://www.brawlhalla.com/legends) y [objetos y cartas de Isaac](https://tboi.com/).
- [Índice de PCSX2](https://github.com/PCSX2/pcsx2/blob/master/bin/resources/GameIndex.yaml), [vehículos de GTA V](https://github.com/DurtyFree/gta-v-data-dumps/blob/master/vehicles.json) y [Demonlist](https://pointercrate.com/demonlist/). Son selecciones de estos repertorios, sin actualización automática.
- **Mentiroso.** Requiere dos rivales y un árbitro conectado. El atacante elige el tema y puede publicar la consigna. Solo el árbitro decide el ganador. Si se desconecta, otra persona disponible lo reemplaza. Sin reemplazo durante 30 segundos el duelo termina sin puntos.

Si se corta la conexión, mantené abierta la misma pestaña o recargala. El token privado queda en el almacenamiento de sesión y nunca se agrega al enlace. El anfitrión conserva el puesto durante 30 segundos de desconexión. Los relojes continúan. Después del margen de reconexión se saltean los turnos ausentes y se cierran los duelos sin reloj interrumpidos. Una revancha en la misma sala conserva la prioridad del contenido inédito.

Las salas activas viven en una sola instancia. Cada pestaña conserva el token de su jugador y, si está configurada SALAS_SECRET, una copia cifrada y autenticada con AES-256-GCM. Se actualiza en cada cambio y cada 30 segundos mientras hay jugadores conectados. Si el servidor se reinicia, volvé desde la pestaña original dentro de los diez minutos. El primer participante que vuelve con una copia válida recupera la sala. Otra copia nunca reemplaza una sala activa. Se mantienen los plazos del servidor y puede vencer un turno durante el corte. Las partidas anteriores a esta mejora carecen de copia. Los guardados offline siguen en su navegador de origen.

En Render, el Blueprint genera SALAS_SECRET una vez. Para un servicio creado a mano, agregá SALAS_SECRET en Environment con un valor aleatorio privado de al menos 32 caracteres. Mantenelo estable entre despliegues. La ruta /salud muestra recuperacion en true si está habilitada. Sin clave solo se puede reconectar al proceso original. No publiques el secreto ni lo guardes en Git. Las copias dejan de ser válidas al cambiar la clave, cerrar la pestaña o superar diez minutos desde el último respaldo.

### Ejecutar y desplegar

Con Node.js 24, ejecutá `npm ci --include=dev`, `npm run build`, `npm test` y `npm start`. Abrí `http://localhost:3000` en sesiones separadas. El servidor usa `PORT` si se define. El build copia los recursos públicos a `dist/`. El servidor, las pruebas y el repertorio de validación quedan fuera de esa carpeta.

Para publicar, en Render elegí **New → Blueprint**, conectá el repositorio de GitHub, seleccioná `main`, mantené `render.yaml` en la raíz y confirmá **Deploy Blueprint**. Revisá que cree un Web Service gratuito de Node y mantené Auto-Deploy en **On Commit**. Usá la URL HTTPS que Render asigne a ese servicio. Un sitio estático anterior no ejecuta el servidor de salas. La ruta `/salud` permite comprobar el servicio.

Para jugar offline sin servidor ni Internet, conservá la carpeta local con el código y los recursos y abrí `index.html`. No se necesitan las dependencias de Node para el modo local.

## Tiempo de sala

Cada jugador aporta 15 minutos. Con 2, 3, 4, 5 o 6 jugadores, el reloj comienza en 30, 45, 60, 75 o 90 minutos respectivamente. Los diálogos de pausa, instrucciones, historial y confirmación detienen el reloj. Si cerrás el navegador durante el juego, el tiempo sigue corriendo. Pausá antes de salir para conservar el tiempo disponible. Las partidas guardadas sin reloj reciben la duración completa al continuar.

Al llegar a cero se descarta la jugada pendiente. Si hay empate en el primer puesto, tanto por tiempo como por cierre manual, el líder con más preguntas individuales acertadas elige la modalidad y el juego. Las victorias en duelos quedan fuera de ese recuento. Si también empatan en aciertos, se sortea el orden entre ellos. Con tres o más líderes se juega por eliminación, en orden decreciente de aciertos. El ganador de cada duelo continúa frente al siguiente. Los empates orales obligan a elegir de nuevo. Mentiroso sigue disponible aunque se agoten las demás modalidades. Los desempates finales no alteran el puntaje ni las estadísticas.

## Todos contra todos

Cada pregunta del dado y cada ataque resuelto cuentan como un turno, incluso si el duelo termina empatado. Quien respondió puede pulsar **Siguiente Turno** o esperar los cinco segundos del avance automático. Los ataques conservan el avance manual.

| Jugadores | 2 | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|---:|
| Turnos por evento | 20 | 24 | 32 | 30 | 30 |

Buscaminas Gamer dura dos partidas del mismo universo con consignas distintas. Cada jugador tiene 20 segundos. Una mina o agotar el reloj elimina al jugador y resta 3 puntos. Al despejar el tablero cada sobreviviente suma 5 puntos. Todos vuelven para la segunda partida. Hay 50 categorías o combinaciones por universo. El sorteo prioriza las categorías individuales inéditas y después las combinaciones más breves sin jugar. Cada casilla válida pertenece a cualquiera de los grupos del título. Los tableros ya iniciados conservan su solución. Dragon Ball incorpora 15 saiyajines exclusivos de este modo. En 10 Pistas cada ficha comienza con un indicio individual amplio y termina con una parte del nombre. Las imágenes pendientes se detallan en minas-imagenes-pendientes.json.

Bomb Party tiene un 10 % de probabilidad. El resto se reparte por igual entre Buscaminas Gamer, 10 Pistas e Impostor (desde cuatro jugadores). Los dos últimos duran tres partidas. Bomb Party dura una partida y usa 86 pares de letras frecuentes. Cada par dura tres turnos, incluidas las explosiones. Una respuesta válida deja al menos siete segundos al siguiente jugador. El reloj de sala corre a media velocidad durante el evento y la partida termina si llega a cero. Los relojes propios de los desafíos avanzan en tiempo real. En local basta una pulsación de **Siguiente partida** o **Volver al dado**. En línea deben confirmar todos, incluidos los eliminados. Tras la última se retoma el dado.

[Ver reglas, cobertura y pruebas](INFORME-TODOS.md)

## Historial y respuestas

Al formar una sala se combinan los identificadores de preguntas vistas en los navegadores participantes. Se priorizan las inéditas para el grupo y, entre ellas, las que no salieron en otras salas del mismo proceso del servidor. Reiniciar Render vacía esa memoria compartida. El historial del navegador se conserva entre partidas en el mismo sitio con almacenamiento habilitado. Las preguntas online se guardan en el navegador al mostrar el resultado.

Se admiten equivalencias en español e inglés definidas en idiomas.js y en el banco. Para respuestas escritas de cinco letras o más se admite una errata simple o dos letras contiguas invertidas si no hay ambigüedad. Las cantidades y los códigos deben ser exactos.

## Dado normal

Tenés 20 segundos para confirmar cada respuesta desde que aparece la pregunta. La pausa detiene ambos relojes. Los comodines y las recargas no reinician el plazo. Si se acaba, se registra un error con cero puntos y se muestra la respuesta correcta. El límite no afecta a los ataques ni a los desempates.

Al cerrar una pregunta se comparan la respuesta enviada y la correcta. Las respuestas escritas admiten alias como Alphis para Alphys y una errata en nombres del repertorio de al menos seis letras cuando la coincidencia es única. Se mantienen exactas las opciones y las cifras. En Quién es Quién, al final cada participante ve sus propios intentos junto a la identidad rival.

El banco tiene 3700 preguntas, 925 por dificultad. La ronda 24 agrega 100 preguntas repartidas entre los once temas prioritarios. El dado sortea entre los niveles que tienen contenido inédito. Primero aparecen los temas nunca jugados y después las demás preguntas nuevas. Una vez agotadas, continúa la rotación sin límite de turnos. Las ampliaciones se incorporan a las partidas en curso.

El navegador conserva el historial entre partidas mientras el almacenamiento local esté habilitado y no se borren los datos. En cada modalidad de duelo se ofrecen primero juegos que nadie eligió antes y luego los que tienen variantes sin estrenar. Al elegir un juego se priorizan sus variantes inéditas. Mentiroso recuerda los juegos elegidos y permite repetirlos.

| Dificultad | Premio base | Pista | 50/50 | Opción múltiple | Escritas |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fácil | 1 | 1 | 1 | 678 | 247 |
| Normal | 3 | 2 | 2 | 640 | 285 |
| Difícil | 5 | 4 | 3 | 580 | 345 |
| Imposible | 10 | 8 | 7 | 496 | 429 |

Después de leer la pregunta podés gastar un multiplicador y una ayuda. Tenés siete dobles, siete triples y diez ayudas. En opción múltiple podés elegir entre una pista y descartar dos respuestas incorrectas con el 50/50. En las escritas solo hay pista. Ambas ayudas bloquean el uso de cualquiera de las dos en tu próxima pregunta individual. Los turnos ajenos y los duelos no afectan ese bloqueo.

El juego calcula dos tercios del premio multiplicado y redondea al entero más cercano. La pista suma un punto al resultado solo en Difícil e Imposible. Una imposible con doble vale 14 puntos con pista o 13 con 50/50. Fallar o quedarse sin tiempo vale cero y consume los comodines activados.

La ronda 11 suma 50 preguntas de GOTY (The Game Awards de 2014 a 2025) y 50 de Jujutsu Kaisen (incluye la película 0 y las dos primeras temporadas).

La ronda 17 incorpora 1040 preguntas en ambos modos, 260 por dificultad y 47 o 48 por cada uno de los 22 temas, incluidos Grand Theft Auto y Super Mario. Conserva los identificadores de las primeras 1960 cartas.

El perfil ofrece 18 avatares y 24 colores. El audio es opcional y se genera en el dispositivo con Web Audio. Las fuentes Outfit y Space Grotesk se distribuyen localmente con sus licencias en arte.

Ambos modos comparten el dado y la animación de dados.js. En las salas, el servidor determina la cara y reserva 1,02 segundos para la animación antes de los 20 segundos de respuesta. Las portadas de selección se incluyen al compilar para evitar descargas simultáneas durante el duelo.

## Dado de ataque

En lugar de una pregunta, podés elegir un rival y una de las cuatro modalidades. Tirar es gratis. El dado sortea Difícil o Imposible. Se ofrecen hasta quince juegos elegidos al azar entre los disponibles. Cada una de las 22 temáticas tiene cinco grupos de identidades, cinco categorías orales y diez preguntas de aproximación. Son 440 variantes. Al elegir un juego se sortea una de las variantes pendientes y se guarda su uso. Cuando se agota una modalidad para ese juego, desaparece de esa selección hasta iniciar otra partida. Mentiroso se juega sin consumir variantes.

Quien gana suma 5 o 10 puntos según el dado y quien pierde resta 15. En caso de empate oral ambos mantienen sus puntos. Los duelos no consumen preguntas individuales ni admiten comodines.

- En Mentiroso se tira automáticamente el dado de ataque. Elegí el juego y escribí la consigna en el centro, encima de los tres botones de resultado. Es opcional, editable y se guarda con el duelo en curso. No hay reloj de respuesta ni límite de usos. En el desempate final se omite la tirada porque no se disputan puntos.
- En Aproximación gana el número más cercano. Se usan selectores de cifras en los ataques.
- En Último en Pie se juega en voz alta. Pasar turno cuenta un acierto y reinicia el reloj. Al alcanzar el total registrado se empata.
- En Quién es Quién se muestra solo el juego o anime, sin pistas sobre el grupo de personajes. En el modo local mantené pulsado para revelar tu identidad. En algunas temáticas se adivinan autos, mapas o niveles. Si querés usar retratos propios, cargalos antes de empezar con el nombre que figura en `especiales.js` o `variantes.js`, por ejemplo `Lamar Davis.png`. Los archivos quedan en la pestaña hasta recargar. Sin archivo se usa una insignia con el nombre.

El navegador guarda la partida y una copia de respaldo. Las partidas anteriores con dados conservan sus resultados y reciben las preguntas nuevas. El registro de variantes comienza con esta actualización e incluye el duelo abierto si lo hubiera. Si había un ataque pendiente, se devuelve el anticipo al continuar. Los recursos del ZIP se usan sin conexión desde `galeria/`. Las carpetas numeradas y `catalogo.js` mantienen separados los juegos. Las preguntas usan fondos difuminados que no dependen de la respuesta. Los retratos y objetos se revelan al acertar, fallar o vencer el tiempo. «En la pregunta» identifica al sujeto del enunciado cuando la respuesta es otro dato. Los retratos importados manualmente tienen prioridad en Quién es Quién. Los fondos anteriores de `fotos/` y `arte/` sirven de respaldo.

## Pruebas

Abrí `pruebas.html` para ejecutar las pruebas de interfaz con un guardado independiente. Con Node también podés correr `node pruebas.js` desde esta carpeta para probar el motor y simular partidas completas con errores, ataques, duelos y desempates.

En Quién es Quién, el retrato se muestra con el nombre. La insignia solo aparece si falta la foto o falla la carga.
