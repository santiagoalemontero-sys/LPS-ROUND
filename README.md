# LPS Round

Abrí `index.html`, elegí de 2 a 6 jugadores e ingresá nombres distintos. La partida termina al agotar el tiempo, sin límite de turnos. El botón Finalizar permite cerrar antes.

En la ficha de cada jugador, tocá **Editar** para combinar 18 personajes y 12 paletas de colores. Los personajes se pueden repetir. Cada jugador tiene una paleta exclusiva y el sorteo solo usa colores libres. Podés cancelar o confirmar con **Listo**. El navegador recuerda la elección por posición de jugador. Si una partida anterior tiene colores repetidos, el primer jugador que usa cada color lo conserva y los demás reciben colores libres.

## Tiempo de sala

Cada jugador aporta 15 minutos. Con 2, 3, 4, 5 o 6 jugadores, el reloj comienza en 30, 45, 60, 75 o 90 minutos respectivamente. Los diálogos de pausa, instrucciones, historial y confirmación detienen el reloj. Si cerrás el navegador durante el juego, el tiempo sigue corriendo. Pausá antes de salir para conservar el tiempo disponible. Las partidas guardadas sin reloj reciben la duración completa al continuar.

Al llegar a cero se descarta la jugada pendiente. Si hay empate en el primer puesto, tanto por tiempo como por cierre manual, el líder con más preguntas individuales acertadas elige la modalidad y el juego. Las victorias en duelos quedan fuera de ese recuento. Si también empatan en aciertos, se sortea el orden entre ellos. Con tres o más líderes se juega por eliminación, en orden decreciente de aciertos. El ganador de cada duelo continúa frente al siguiente. Los empates orales obligan a elegir de nuevo. Mentiroso sigue disponible aunque se agoten las demás modalidades. Los desempates finales no alteran el puntaje ni las estadísticas.

## Dado normal

Tenés 20 segundos para confirmar cada respuesta desde que aparece la pregunta. La pausa detiene ambos relojes. Los comodines y las recargas no reinician el plazo. Si se acaba, se registra un error con cero puntos y se muestra la respuesta correcta. El límite no afecta a los ataques ni a los desempates.

El banco tiene 1460 preguntas, 365 por dificultad. El dado sortea entre los niveles que tienen contenido inédito. Primero aparecen los temas nunca jugados y después las demás preguntas nuevas. Una vez agotadas, continúa la rotación sin límite de turnos. Las ampliaciones se incorporan a las partidas en curso.

El navegador conserva el historial entre partidas mientras el almacenamiento local esté habilitado y no se borren los datos. En cada modalidad de duelo se ofrecen primero juegos que nadie eligió antes y luego los que tienen variantes sin estrenar. Al elegir un juego se priorizan sus variantes inéditas. Mentiroso recuerda los juegos elegidos y permite repetirlos.

| Dificultad | Premio base | Pista | 50/50 | Opción múltiple | Escritas |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fácil | 1 | 1 | 1 | 252 | 113 |
| Normal | 3 | 2 | 2 | 269 | 96 |
| Difícil | 5 | 4 | 3 | 236 | 129 |
| Imposible | 10 | 8 | 7 | 230 | 135 |

Después de leer la pregunta podés gastar un multiplicador y una ayuda. Tenés siete dobles, siete triples y diez ayudas. En opción múltiple podés elegir entre una pista y descartar dos respuestas incorrectas con el 50/50. En las escritas solo hay pista. Ambas ayudas bloquean el uso de cualquiera de las dos en tu próxima pregunta individual. Los turnos ajenos y los duelos no afectan ese bloqueo.

El juego calcula dos tercios del premio multiplicado y redondea al entero más cercano. La pista suma un punto al resultado solo en Difícil e Imposible. Una imposible con doble vale 14 puntos con pista o 13 con 50/50. Fallar o quedarse sin tiempo vale cero y consume los comodines activados.

La ronda 11 suma 50 preguntas de GOTY (The Game Awards de 2014 a 2025) y 50 de Jujutsu Kaisen (incluye la película 0 y las dos primeras temporadas).

## Dado de ataque

En lugar de una pregunta, podés elegir un rival y una de las cuatro modalidades. Tirar es gratis. El dado sortea Difícil o Imposible. Se ofrecen hasta quince juegos elegidos al azar entre los disponibles. Cada una de las 22 temáticas tiene cinco grupos de identidades, cinco categorías orales y diez preguntas de aproximación. Son 440 variantes. Al elegir un juego se sortea una de las variantes pendientes y se guarda su uso. Cuando se agota una modalidad para ese juego, desaparece de esa selección hasta iniciar otra partida. Mentiroso se juega sin consumir variantes.

Quien gana suma 5 o 10 puntos según el dado y quien pierde resta 15. En caso de empate oral ambos mantienen sus puntos. Los duelos no consumen preguntas individuales ni admiten comodines.

- En Mentiroso se tira automáticamente el dado de ataque. Elegí el juego y escribí la consigna en el centro, encima de los tres botones de resultado. Es opcional, editable y se guarda con el duelo en curso. No hay reloj de respuesta ni límite de usos. En el desempate final se omite la tirada porque no se disputan puntos.
- En Aproximación gana el número más cercano. Se usan selectores de cifras en los ataques.
- En Último en Pie se juega en voz alta. El reloj opcional se reinicia al pasar el turno.
- En Quién es Quién mantené pulsado para revelar tu identidad. En algunas temáticas se adivinan autos, mapas o niveles. Si querés usar retratos propios, cargalos antes de empezar con el nombre que figura en `especiales.js` o `variantes.js`, por ejemplo `Lamar Davis.png`. Los archivos quedan en la pestaña hasta recargar. Sin archivo se usa una insignia con el nombre.

El navegador guarda la partida y una copia de respaldo. Las partidas anteriores con dados conservan sus resultados y reciben las preguntas nuevas. El registro de variantes comienza con esta actualización e incluye el duelo abierto si lo hubiera. Si había un ataque pendiente, se devuelve el anticipo al continuar. Los recursos del ZIP se usan sin conexión desde `galeria/`. Las carpetas numeradas y `catalogo.js` mantienen separados los juegos. Las preguntas usan fondos difuminados que no dependen de la respuesta. Los retratos y objetos se revelan al acertar, fallar o vencer el tiempo. «En la pregunta» identifica al sujeto del enunciado cuando la respuesta es otro dato. Los retratos importados manualmente tienen prioridad en Quién es Quién. Los fondos anteriores de `fotos/` y `arte/` sirven de respaldo.

## Pruebas

Abrí `pruebas.html` para ejecutar las pruebas de interfaz con un guardado independiente. Con Node también podés correr `node pruebas.js` desde esta carpeta para probar el motor y simular partidas completas con errores, ataques, duelos y desempates.

En Quién es Quién, el retrato se muestra con el nombre. La insignia solo aparece si falta la foto o falla la carga.
