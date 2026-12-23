# Imágenes de Impostor y 10 Pistas

Revisión local del 23 de diciembre de 2026. Este recuento actualiza la sección de imágenes de INFORME-TODOS.md. Una ficha compartida por ambas modalidades cuenta una sola vez.

| Universo | WebP copiados | WebP nuevos en uso | Reutilizadas | Pendientes | Fichas con imagen |
|---|---:|---:|---:|---:|---:|
| League of Legends | 0 | 0 | 0 | 0 | 51 |
| VALORANT | 0 | 0 | 0 | 0 | 51 |
| Minecraft | 1 | 1 | 0 | 0 | 51 |
| The Binding of Isaac | 5 | 5 | 0 | 0 | 51 |
| Counter-Strike | 39 | 39 | 0 | 0 | 51 |
| God of War | 10 | 6 | 3 | 3 | 48 |
| Resident Evil | 9 | 9 | 0 | 0 | 51 |
| Five Nights at Freddy’s | 5 | 5 | 0 | 2 | 49 |
| ARK | 40 | 37 | 0 | 5 | 46 |
| Dragon Ball | 0 | 0 | 0 | 0 | 51 |
| Naruto | 1 | 1 | 0 | 0 | 51 |
| Jujutsu Kaisen | 19 | 19 | 0 | 0 | 51 |
| Brawlhalla | 0 | 0 | 0 | 0 | 51 |
| **Total** | **129** | **122** | **3** | **10** | **653 de 663** |

Las tres fotos anteriores elegidas muestran a Hermes, Gná e Hildisvíni. El archivo del paquete para Hildisvíni muestra su forma de jabalí. Se prefirió el retrato humano existente. Se conservaron sin enlazar los tres archivos alternativos y cuatro referencias dudosas. Los recursos se copiaron en galeria/ y la compilación local los replica en dist/. No se publicó el contenido.

## Pendientes

| ID | Nombre | Ruta sugerida | Motivo |
|---|---|---|---|
| u5-10 | Artemisa | galeria/01/todos_u5-10.webp | No se consiguió una imagen verificable y accesible de esta entidad exacta. |
| u5-15 | Lysandra | galeria/01/todos_u5-15.webp | La referencia de Pinterest carece de atribución fiable para el modelo de Lysandra. |
| u5-22 | Átropos | galeria/01/todos_u5-22.webp | No se consiguió una imagen verificable y accesible de esta entidad exacta. |
| u7-15 | Jeremy Fitzgerald | galeria/07/todos_u7-15.webp | No se localizó un retrato canónico verificable; evitar ilustraciones de fans presentadas como oficiales. |
| u7-16 | Fritz Smith | galeria/07/todos_u7-16.webp | No se localizó un retrato canónico verificable; evitar ilustraciones de fans presentadas como oficiales. |
| u8-33 | Aberrant Raptor | galeria/11/todos_u8-33.webp | La captura muestra criaturas con aspecto de Rock Drake. No acredita Aberrant Raptor. |
| u8-40 | Aberrant Spino | galeria/11/todos_u8-40.webp | La silueta del Spino no confirma la variante aberrante. |
| u8-43 | Aberrant Ankylosaurus | galeria/11/todos_u8-43.webp | No se consiguió una imagen verificable y accesible de esta entidad exacta. |
| u8-48 | Aberrant Diplodocus | galeria/11/todos_u8-48.webp | No se consiguió una imagen verificable y accesible de esta entidad exacta. |
| u8-50 | Aberrant Baryonyx | galeria/11/todos_u8-50.webp | El montaje comercial y el color mutado no bastan para verificar la variante. |

Para los dos guardias de FNAF 2 se mantiene la silueta sin inventar un rostro. Una alternativa es una tarjeta de empleado sin foto, identificada como diseño del juego. Para las criaturas se necesita una captura en la que se pueda verificar la variante, por ejemplo en la interfaz del juego. Las fichas de [Aberrant Ankylosaurus](https://ark.wiki.gg/wiki/Aberrant_Ankylosaurus) y [Aberrant Diplodocus](https://ark.wiki.gg/wiki/Aberrant_Diplodocus) sirven como referencia. No usar una criatura base para cubrir una variante.

## Procedencia y límites

[Registro de los 135 IDs](registro-imagenes-todos.json) y [pendientes actuales](todos-imagenes-pendientes.json). El campo estado conserva el dato del ZIP. El campo resultado describe la decisión local. La ruta efectiva figura en imagen. Las observaciones y enlaces de origen se conservan fuera de la interfaz y de dist/.

El CSV no aporta licencias verificadas para ninguno de los 129 archivos. La mención de la fuente no documenta autorización. Antes de publicar, revisar por archivo los derechos del juego, artista, fotógrafo o sitio, las [condiciones de HLTV](https://www.hltv.org/terms) cuando corresponda y los créditos exigidos. Conseguir los permisos o sustituir por material autorizado. No distribuir la compilación actual sin completar esa revisión, incluidos los siete archivos sin enlazar que también copia el compilador.

## Verificación

- Se compararon el identificador, juego, categoría, nombre, ruta y estado con los registros anteriores y los datos del paquete. Se verificaron WebP, dimensiones, SHA-256, duplicados binarios y las imágenes en hojas de contacto. Los nombres de los jugadores profesionales se cotejaron con las fuentes del paquete. La inspección visual no certifica autoría ni derechos.
- Las 2.237 rutas de la galería respondieron por HTTP local con contenido idéntico. El navegador decodificó las imágenes de las fichas a 390 y 1280 píxeles de ancho. Se probaron el rol privado, la ocultación, la reserva neutra y el desenlace de 10 Pistas con y sin ganador.
- El servidor restringe las vistas y emite enlaces opacos de uso temporal. Al desaparecer la autorización, el enlace anterior deja de funcionar. El modo online no descarga el manifiesto. Los archivos estáticos del juego local se pueden consultar por separado y no indican qué entidad fue sorteada en una sala. En un único dispositivo la privacidad es visual. El banco y los guardados son inspeccionables por quien controla ese dispositivo.
- Se mantuvieron las reglas, preguntas, alias, puntos e IDs. Los cambios de Bomb Party y ronda20.js ya estaban en el árbol de trabajo antes de esta integración.

## Versión pública

Las cifras anteriores describen la instalación local. Git excluye los 129 WebP del complemento mientras no se acrediten derechos de distribución. En una compilación limpia se usan las 531 fichas con recursos anteriores y la silueta neutra para las otras 132. El servidor conserva todas las entidades y pistas.
