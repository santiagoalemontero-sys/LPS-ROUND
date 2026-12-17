const temas=['God of War','VALORANT','League of Legends','Rocket League','Subnautica','Resident Evil','Five Nights at Freddy’s','The Binding of Isaac','Grand Theft Auto','Detroit: Become Human','ARK','Undertale','Dragon Ball','Naruto','Minecraft','Geometry Dash','Counter-Strike','Super Mario','Brawlhalla','Historia y creadores']
temas.push('GOTY','Jujutsu Kaisen')
const niveles=['Fácil','Normal','Difícil','Imposible'],puntos=[1,3,5,10],banco=[]
const porId=new Map()
const buscarCarta=id=>porId.get(id)
function cargar(d,texto,cantidad=90){
 const filas=texto.trim().split('\n')
 if(filas.length!==cantidad)throw Error(niveles[d]+' · '+filas.length+' preguntas')
 const inicio=banco.filter(c=>c.d===d).length
 filas.forEach((linea,k)=>{
 const j=inicio+k
 const [i,q,a,h,e]=linea.split('|')
 const opciones=a.includes(';')?a.split(';'):null
 const respuestas=opciones?[opciones[0]]:a.split('/')
 banco.push({id:d+'-'+j,d,p:puntos[d],tema:temas[i],q,opciones,respuestas,e,h,tipo:opciones?'Opción múltiple':'Escrita',categoria:temas[i]})
  porId.set(d+'-'+j,banco.at(-1))
 })
}
cargar(0,`
0|¿Qué monstruo de varias cabezas enfrenta Kratos en los barcos al inicio de God of War de 2005?|Hidra/La hidra/Hydra|Es una serpiente marina mitológica.|La batalla ocurre en el mar Egeo.
0|¿Qué color destaca en el tatuaje que cruza la cara de Kratos adulto?|Rojo;Azul;Negro;Dorado|Es el color de la sangre.|La marca continúa por su cuerpo.
0|¿A qué ciudad viaja Kratos para detener la invasión de Ares en el primer juego?|Atenas;Esparta;Rodas;Corinto|Su patrona es la diosa de la sabiduría.|Atenea le encomienda salvar su ciudad.
0|En la aventura de 2018, ¿qué parte de Mimir lleva Kratos en el cinturón?|La cabeza;El brazo;La mano;El corazón|Le permite hablar durante el viaje.|Mimir sirve de guía y narrador.
1|¿Qué duelista surcoreana puede impulsarse rápidamente con Viento de Cola?|Jett|Su temática es el viento.|Tailwind es su desplazamiento rápido.
1|¿Qué agente usa un dron con forma de búho para reconocer el terreno?|Sova;Skye;Fade;Cypher|Es un iniciador ruso.|El dron forma parte del equipo de reconocimiento de Sova.
1|¿Qué agente puede regresar al punto de partida de su definitiva Run It Back?|Phoenix;Yoru;Iso;Neon|Es un duelista británico.|Su definitiva deja una marca de retorno.
1|¿Qué agente puede colocar el dispositivo que despliega la Pantalla Tóxica?|Viper;Clove;Astra;Fade|Es una química estadounidense.|Una hilera de emisores genera una pared verde.
2|¿Qué campeón de League of Legends lanza un gancho con su brazo robótico para atraer a un rival?|Blitzcrank/Blitz|Es un gólem amarillo de Zaun.|Su Q se llama Rocket Grab en inglés.
2|¿Qué campeona de LoL tiene nueve colas y usa un orbe mágico?|Ahri;Nami;Xayah;Neeko|Está inspirada en un zorro.|Su habilidad de encanto lleva un corazón.
2|¿Cuál de estos campeones viaja acompañado por el yeti Willump?|Nunu;Annie;Milio;Ziggs|Es un niño del Fréljord.|El nombre completo del campeón incluye a los dos amigos.
2|En LoL, ¿qué criatura gigante del río otorga un beneficio que potencia a los súbditos aliados cercanos?|Barón Nashor;Dragón infernal;Cangrejo escurridizo;Heraldo de la Grieta|Su guarida está en la mitad superior del río.|La Mano del Barón potencia a los súbditos.
3|En Rocket League, ¿qué estudio desarrolló el juego original?|Psyonix|Su nombre empieza por Psy.|El estudio también desarrolló el antecesor de Rocket League.
3|¿Qué acción se registra como asistencia en Rocket League?|Dar el último pase de gol;Despejar la pelota;Detener un tiro;Ganar el saque|Otro compañero tiene que anotar.|El juego reconoce la contribución previa al gol.
3|¿Qué rango de Rocket League sigue a Oro III al subir de categoría?|Platino I;Diamante I;Plata I;Campeón I|Es otro metal precioso.|Platino separa Oro de Diamante.
3|¿Qué cambia al activar Ball Cam en Rocket League?|La cámara sigue la pelota;La cámara sigue al rival;Se amplía el campo;Se fija la vista al arco|Fijate en el nombre inglés.|La pelota pasa a ser el centro de la vista.
4|¿En qué planeta oceánico transcurre Subnautica?|4546B/4546 B/Planeta 4546B|Es un código de cuatro cifras y una letra.|Below Zero vuelve al mismo planeta.
4|¿Qué equipo de la cápsula transforma materiales en herramientas?|Fabricador;Modificador de vehículos;Banco de datos;Constructor de hábitats|También permite preparar comida.|Es la estación básica de elaboración.
4|¿Qué pez del primer Subnautica se reconoce por su enorme ojo amarillo?|Peeper;Bladderfish;Boomerang;Hoverfish|Su nombre inglés se relaciona con mirar.|Es muy común en los Bajíos Seguros.
4|¿Qué vehículo del primer Subnautica puede transportar un Seamoth en su interior?|Cyclops;Prawn;Seaglide;Neptune|Es el submarino más grande pilotable.|Tiene una bahía interna de atraque.
5|En Resident Evil 4, ¿cuál es el nombre de pila de la hija del presidente a quien buscan en Europa?|Ashley/Ashley Graham|Su apellido es Graham.|El rescate motiva la misión de Leon.
5|¿Qué espía de Resident Evil suele vestir de rojo y se cruza con Leon en Raccoon City?|Ada Wong;Jill Valentine;Helena Harper;Sheva Alomar|Su nombre de pila es un palíndromo.|Ada regresa también en la cuarta entrega.
5|¿Dónde despierta Jill al comienzo de la historia del remake de Resident Evil 3?|En su departamento;En un tren;En una iglesia;En un barco|Es su vivienda en la ciudad.|El primer ataque la obliga a salir del edificio.
5|¿Qué comerciante de gran tamaño ofrece productos en Resident Evil Village?|El Duque;El Buhonero;El Alcalde;El Barón|Su título es nobiliario.|También prepara recetas con ingredientes.
6|¿Qué animal representa el cantante principal de Freddy Fazbear’s Pizza?|Oso/Un oso/Oso pardo|El animal aparece en su apellido inglés.|Freddy es el oso de la banda.
6|En FNAF 1, ¿qué dispositivo usás para alternar entre las vistas del local?|Monitor;Radio;Teléfono;Linterna|Se levanta frente al escritorio.|El mapa de cámaras está en el monitor.
6|¿Qué accesorio negro lleva Freddy en la cabeza en el primer juego?|Galera;Gorra;Corona;Boina|Es un sombrero alto.|También lleva un moño negro.
6|¿Qué objeto acompaña a Chica en su bandeja en el primer FNAF?|Un cupcake;Una pizza;Un helado;Una hamburguesa|Tiene una vela.|El pastelito tiene ojos.
7|¿Qué lanza Isaac de forma predeterminada al empezar una partida de Rebirth sin objetos extra?|Lágrimas/Lagrimas/Una lágrima|Le salen de los ojos.|Los objetos pueden modificar su aspecto.
7|¿Qué atributo de Isaac representa el icono de una bota en las estadísticas de Repentance?|Velocidad de movimiento;Alcance;Suerte;Daño|Afecta el desplazamiento por la sala.|Es distinto de la velocidad de las lágrimas.
7|¿Cómo cambian los precios normales de la tienda al recoger una copia de Steam Sale en Rebirth?|Bajan;Suben;Cambian a corazones;Se duplican los objetos|El objeto representa un descuento.|Una copia reduce los precios a la mitad con redondeo.
7|¿Qué aspecto tiene el jefe Monstro en Isaac?|Cabeza saltarina;Gusano segmentado;Araña gigante;Mosca con corona|Salta hacia el jugador.|Monstro carece de cuerpo visible.
8|¿Cómo se llama el perro de Lamar que Franklin puede pasear en GTA V?|Chop|Es un rottweiler.|Franklin puede jugar con él en el parque.
8|¿Quién organiza la parte técnica de los grandes golpes del modo historia de GTA V?|Lester Crest;Wade Hebert;Jimmy De Santa;Simeon Yetarian|Su casa está llena de computadoras.|Lester ayuda a estudiar los objetivos.
8|¿Qué color identifica a los Ballas en GTA San Andreas?|Morado;Verde;Amarillo;Azul|Es el color opuesto al amarillo en la rueda tradicional.|Los Ballas visten tonos violeta.
8|¿Qué ciudad real inspira el paisaje de Vice City?|Miami;Las Vegas;San Francisco;Nueva York|Está en Florida.|Las playas y el art déco son dos referencias.
9|¿Qué color tiene normalmente el LED de un androide estable en Detroit: Become Human?|Azul;Rojo;Amarillo;Verde|Es un tono frío.|El indicador puede cambiar de color según el estado.
9|¿Qué animal puede salvar Connor del suelo al entrar al departamento en La rehén?|Pez/Un pez/Pescado/Un pescado/Gurami enano/Dwarf gourami|Su recipiente está roto.|Es una decisión opcional al entrar.
9|¿Qué disciplina artística practica Carl Manfred en Detroit?|Pintura;Escultura;Fotografía;Danza|Su estudio tiene lienzos.|Markus lo ayuda en el taller.
9|¿Qué forma tiene el indicador luminoso que llevan los androides en la sien?|Círculo;Triángulo;Cuadrado;Rombo|Parece un anillo.|Los androides pueden retirarlo para pasar por humanos.
10|¿Qué criatura de ARK tiene tres cuernos en la cabeza y un gran escudo óseo?|Triceratops/Trike|Su nombre empieza por Tri.|Es un herbívoro habitual de las playas.
10|¿Para qué sirve principalmente un saco de dormir colocado en ARK?|Reaparecer una vez;Guardar comida;Cambiar de mapa;Subir de nivel|Se usa tras morir.|Se consume al elegirlo para reaparecer.
10|¿Qué recurso deja normalmente un árbol de The Island junto con madera?|Paja;Sílex;Cristal;Obsidiana|Sirve para las construcciones más básicas.|Thatch es su nombre en inglés.
10|¿Qué símbolo suele aparecer en la interfaz cuando el personaje tiene frío en ARK?|Copo de nieve;Llama;Gota verde;Sol|Es un símbolo invernal.|El frío extremo se indica con un cubo de hielo.
11|En Undertale, ¿qué figura representa al alma del jugador durante un combate?|Corazón/Un corazón|Suele verse de color rojo.|Se mueve dentro del cuadro de combate.
11|¿Qué ingrediente acompaña a la canela en la tarta que recibe el protagonista en las Ruinas?|Caramelo de mantequilla;Chocolate;Limón;Manzana|En inglés se llama butterscotch.|Toriel pregunta por ambos sabores.
11|¿En qué localidad de Undertale está el restaurante de Grillby?|Snowdin;Hotland;New Home;Temmie Village|La zona está nevada.|Los hermanos esqueletos viven allí.
11|¿Qué acción de combate permite interactuar con el enemigo en vez de atacarlo en la versión inglesa?|ACT;ITEM;FIGHT;MERCY|Son tres letras.|Contiene acciones que cambian según el monstruo.
12|¿Cómo se llama la nube amarilla que permite volar a Goku de niño?|Nube voladora/Nube Kinton/Kinton/Kintoun/Nimbus/Nube mágica/Nube voladora Kinton/Nube Kintōn/Kintōn/Nube de Goku/Nube voladora de Goku/Nube voladora Kintoun|Roshi se la regala al protagonista.|Solo pueden montarla personas de corazón puro.
12|¿Qué animal es Oolong en Dragon Ball?|Cerdo;Gato;Perro;Conejo|Tiene un hocico rosado.|Además puede cambiar de forma.
12|¿Qué compañía aparece en la ropa y los vehículos de la familia de Bulma?|Capsule Corporation;Red Ribbon;Satan City;Galactic Patrol|Fabrica objetos que caben en cápsulas.|La fundó el padre de Bulma.
12|En Dragon Ball, ¿qué nombre tiene el ejército del comandante Red que va tras las esferas?|Patrulla Roja;Ejército de Pilaf;Fuerzas Ginyu;Patrulla Galáctica|Sus insignias tienen dos letras R.|En inglés se lo conoce como Red Ribbon Army.
12|¿Qué transformación provoca la luna llena en un saiyajin con cola en la serie original?|Gran mono;Super Saiyajin;Super Saiyajin Dios;Ultra Instinto|El cuerpo aumenta mucho de tamaño.|La transformación se llama Ōzaru.
12|¿Quién viaja desde el futuro para advertir a Goku sobre los androides?|Trunks;Goten;Gohan;Bardock|Lleva una chaqueta de Capsule Corporation.|También trae un remedio para Goku.
13|¿Cómo se llama el perro que acompaña a Kiba en Naruto?|Akamaru|Su nombre empieza con Aka.|Es su compañero de combate desde cachorro.
13|¿Qué comida suele pedir Naruto en Ichiraku?|Ramen;Dango;Sushi;Onigiri|Se sirve en un tazón con caldo.|Su dueño es Teuchi.
13|¿Quién es el hermano mayor de Sasuke Uchiha?|Itachi;Shisui;Madara;Izuna|Forma parte de Akatsuki.|Fue miembro de los ANBU.
13|¿Qué elemento controla Gaara desde pequeño para protegerse?|Arena;Hielo;Madera;Lava|Lo lleva en una calabaza.|Puede formar una defensa automática.
13|¿Qué accesorio usa Naruto para llevar el símbolo de su aldea en la frente?|Protector ninja;Máscara ANBU;Sombrero de Kage;Collar de cuentas|Tiene una placa metálica.|Iruka le entrega el suyo al graduarse.
13|¿Qué técnica permite a Naruto crear copias físicas que pueden actuar independientemente?|Clones de sombra;Transformación;Sustitución;Invocación|En japonés empieza con Kage.|El chakra se reparte entre las copias.
14|¿Qué bloque de Minecraft permite fijar tu punto de reaparición al dormir en el mundo normal?|Cama/Una cama|Se fabrica con lana y tablones.|También permite saltar la noche.
14|¿Qué animal de Minecraft se puede domesticar dándole huesos?|Lobo;Gato;Zorro;Ocelote|Tras domesticarlo lleva collar.|El collar se puede teñir.
14|¿Qué herramienta de Minecraft permite recoger lana de una oveja sin matarla?|Tijeras;Azada;Pala;Cepillo|Se fabrica con dos lingotes de hierro.|La oveja puede volver a producir lana.
14|¿Qué alimento de Minecraft se fabrica con tres unidades de trigo en una fila?|Pan;Galleta;Pastel;Tarta de calabaza|No necesita azúcar.|La receta utiliza una fila completa.
15|¿Qué recompensa con forma de astro obtenés al completar por primera vez un nivel oficial clásico de Geometry Dash?|Estrellas/Estrella/Stars/Star|Su icono tiene cinco puntas.|En los niveles de plataformas se consiguen lunas.
15|¿Qué obstáculo triangular destruye al icono al tocarlo en una partida clásica?|Pincho;Orbe;Portal;Plataforma|Termina en punta.|Los pinchos aparecen desde el primer recorrido.
15|¿Qué elemento hay que activar con un toque en el aire para obtener un impulso en el modo cubo?|Orbe de salto;Portal de tamaño;Moneda secreta;Punto de control|Tiene forma de anillo.|No se activa automáticamente al rozarlo.
15|¿Qué ocurre si chocás contra un pincho al 90 % en modo normal clásico?|Volvés al inicio;Reaparecés al 50 %;Conservás el 90 % como punto de control;Perdés una estrella|No hay puntos de control normales.|Se registra tu mejor progreso.
16|¿Cómo se llama la competición de mayor categoría patrocinada por Valve en Counter-Strike?|Major/Majors/CS Major/Un Major/Major Championship/Major de Counter-Strike/Counter-Strike Major Championships|Su nombre en inglés empieza con M.|El primero de CS:GO se celebró en Suecia.
16|¿Qué función tiene la tabla de puntuación durante una partida de Counter-Strike?|Consultar estadísticas;Cambiar de región;Modificar el mapa;Guardar una repetición|Muestra datos de ambos equipos.|Permite ver el rendimiento de los jugadores.
16|¿Qué término usa la comunidad de Counter-Strike para un jugador que consigue las cinco eliminaciones rivales en una ronda de cinco contra cinco?|Ace;Clutch;Eco;Timeout|También significa as en inglés.|Un mismo jugador consigue las cinco bajas.
16|¿Qué plataforma distribuye oficialmente Counter-Strike 2 en PC?|Steam;GOG;Epic Games Store;Battle.net|Pertenece a Valve.|CS2 se distribuye de forma gratuita allí.
17|¿Qué objeto vuelve temporalmente invencible a Mario en Super Mario Bros. de NES?|Estrella/Superestrella/Super estrella/Star/Starman|Tiene cinco puntas.|La música cambia mientras dura su efecto.
17|¿Qué objeto permite a Mario crecer desde su forma pequeña en Super Mario Bros. de NES?|Superchampiñón;Flor de hielo;Hoja;Pluma|Tiene sombrero con manchas.|Al crecer puede romper ladrillos.
17|¿Qué enemigo marrón del primer Super Mario Bros. avanza a pie y carece de caparazón?|Goomba;Koopa Troopa;Buzzy Beetle;Lakitu|Aparece al comienzo de 1-1.|Tiene grandes cejas.
17|¿Qué parte de su ropa arroja Mario para capturar enemigos en Super Mario Odyssey?|Gorra;Guante;Zapato;Peto|La lleva en la cabeza.|La captura permite controlar otras criaturas.
18|Brawlhalla · ¿Quién lleva el título «The God of Thunder»?|Thor;Orion;Lucien;Jaeyun|Combina Hammer y Orb.|Thor, «The God of Thunder», usa Hammer y Orb.
18|Brawlhalla · ¿Quién lleva el título «The Minotaur»?|Teros|Combina Axe y Hammer.|Teros, «The Minotaur», usa Axe y Hammer.
18|Brawlhalla · ¿Quién lleva el título «The Shark»?|Mako;Hattori;Ember;Artemis|Combina Greatsword y Katars.|Mako, «The Shark», usa Greatsword y Katars.
18|Brawlhalla · ¿Quién lleva el título «The Vampire King»?|Volkov;Scarlet;Azoth;Nix|Combina Axe y Scythe.|Volkov, «The Vampire King», usa Axe y Scythe.
19|¿Qué erizo azul protagoniza la saga de plataformas de Sega que empezó en 1991?|Sonic/Sonic the Hedgehog|Recoge anillos dorados.|Su rasgo distintivo es la velocidad.
19|¿Qué tipo elemental único tiene Pikachu en Pokémon Rojo y Azul?|Eléctrico;Normal;Fuego;Acero|Almacena energía en las mejillas.|Es la evolución de Pichu en las generaciones posteriores.
19|¿Cómo se llama la princesa que da nombre a la saga de aventuras de Hyrule?|Zelda|Su nombre empieza por Z.|En varias entregas es portadora de la Trifuerza de la Sabiduría.
19|¿Cómo se llama el hermano de Joel en The Last of Us?|Tommy;Bill;Henry;David|Vive cerca de Jackson.|Trabajó con las Luciérnagas.
19|¿Qué animal sirve de montura principal a Arthur en Red Dead Redemption 2?|Caballo;Bisonte;Alce;Lobo|Se puede ensillar.|El vínculo mejora al cuidarlo.
19|¿Qué figura geométrica tiene el compañero con corazones en Portal?|Cubo;Esfera;Pirámide;Cilindro|Tiene seis caras cuadradas.|El Companion Cube aparece en la cámara 17.
19|En Dark Souls, ¿qué lugares iluminados permiten descansar y recuperar usos del frasco de Estus?|Hogueras;Fuentes;Altares de pacto;Santuarios de dragón|Se pueden avivar.|Descansar también hace reaparecer enemigos comunes.
19|¿En qué perspectiva se controla normalmente a Gordon en Half-Life 2?|Primera persona;Vista cenital;Tercera persona fija;Isométrica|Ves por los ojos del protagonista.|La cámara permanece en primera persona durante la acción.
19|¿Qué tipo de estructura espacial da nombre al primer Halo?|Anillo;Cubo;Pirámide;Esfera sólida|Tiene una extensa superficie interior.|La instalación tiene forma de aro.
19|¿Quién protagoniza la saga Tomb Raider desde 1996?|Lara Croft;Jill Valentine;Chun-Li;Samus Aran|Es una arqueóloga británica.|La primera aventura fue desarrollada por Core Design.
`)
cargar(1,`
0|¿Qué objeto busca Kratos en el templo del primer God of War para obtener poder contra un dios?|Caja de Pandora/La caja de Pandora/Caja de Pándora|Comparte nombre con un recipiente de la mitología griega.|El templo lleva el nombre de Pandora.
0|¿En qué isla comienza God of War II con un coloso que cobra vida?|Rodas;Creta;Ítaca;Delos|Su estatua figuraba entre las siete maravillas antiguas.|El coloso ataca a Kratos en la ciudad.
0|En God of War III, ¿qué dios provoca una inundación mundial al morir?|Poseidón;Helios;Hermes;Hades|Gobierna el mar.|El agua cubre las tierras bajas al comienzo del juego.
0|En Ragnarök, ¿qué joven gigante se encuentra con Atreus en el Bosque de Hierro?|Angrboda;Thrúd;Sif;Gná|Pinta escenas del futuro.|Le muestra el destino de los gigantes.
1|¿Qué mapa de VALORANT conecta zonas con dos teletransportadores de un solo sentido?|Bind|Se ambienta en Marruecos.|Los portales trasladan al jugador entre lados del mapa.
1|¿Quién despliega una torreta y un bot de alarma en VALORANT?|Killjoy;Deadlock;Vyse;Cypher|Es una inventora alemana.|Ambos dispositivos forman parte de su kit de centinela.
1|¿Qué duelista filipina combina velocidad y electricidad?|Neon;Jett;Reyna;Raze|Su definitiva en inglés se llama Overdrive.|Puede deslizarse mientras corre.
1|¿En qué mapa se ven contenedores de carga en una instalación nevada?|Icebox;Breeze;Abyss;Pearl|Se encuentra en territorio ruso.|El complejo de Kingdom está en una isla ártica.
2|¿Cuál es el nombre del oso que Annie invoca con su definitiva?|Tibbers|También es su peluche.|Annie lo hace aparecer con su magia de fuego.
2|¿Quién empuña una espada rúnica rota y fue soldado de Noxus?|Riven;Fiora;Irelia;Leona|Su título es la Exiliada.|Puede reconstruir su espada con la definitiva.
2|¿Qué campeón de LoL se divide en varias partes para intentar revivir al morir?|Zac;Nautilus;Dr. Mundo;Singed|Tiene cuerpo gelatinoso.|Las partes intentan reunirse con División Celular.
2|¿Qué campeón protege un área de la muerte con la definitiva Respiro de Cordera?|Kindred;Bard;Zilean;Taric|Lo representan una cordera y un lobo.|La zona impide que las unidades mueran mientras está activa.
3|¿Qué palabra completa el título del juego para móviles Rocket League…?|Sideswipe/Side swipe/Rocket League Sideswipe|Se juega desde una vista lateral.|Sideswipe adapta los partidos a dos dimensiones.
3|¿Qué arena de Rocket League tiene una playa y una rueda de la fortuna?|Salty Shores;Farmstead;Urban Central;Beckwith Park|El nombre alude al mar.|Se estrenó con una ambientación veraniega.
3|¿Qué maniobra se conoce como half flip?|Giro de 180° para retroceder y salir de frente;Salto desde el techo;Rebote sobre la pelota;Pase de pared a pared|Permite cambiar de dirección.|Se usa para recuperar velocidad en sentido contrario.
3|¿Qué rango se encuentra entre Diamante y Gran Campeón?|Campeón;Leyenda supersónica;Platino;Maestro|Comparte una palabra con el rango superior.|Campeón tiene tres subdivisiones numeradas.
4|¿Cuál es el nombre de pila de la protagonista de Below Zero?|Robin/Robin Ayou|Busca a su hermana Sam.|Ayou es su apellido.
4|¿Qué recurso se obtiene al recoger los cristales blancos usados para fabricar vidrio?|Cuarzo;Sal;Diamante;Magnetita|Es un mineral de sílice.|Dos unidades forman vidrio.
4|¿Para qué sirve la Moonpool en una base de Subnautica?|Atracar y recargar vehículos;Cultivar algas;Obtener agua potable;Transmitir mensajes|Se entra desde abajo.|Es una sala con acceso al agua.
4|¿Qué criatura suele acumular restos metálicos entre las algas del Kelp Forest?|Stalker;Boneshark;Crabsquid;Gasopod|Deja caer dientes al jugar.|El metal atrae a los Stalkers.
5|¿Qué apellido lleva el antagonista Albert, antiguo capitán de S.T.A.R.S.?|Wesker/Albert Wesker|Usa gafas oscuras.|Dirigía el equipo Alfa.
5|¿Qué criatura acuática enfrenta Leon desde una lancha en Resident Evil 4?|Del Lago;El Gigante;Verdugo;Regenerador|Habita un gran embalse.|El enfrentamiento ocurre antes de cruzar el lago.
5|¿En qué medio de transporte comienza la acción de Resident Evil Zero?|Tren;Ferri;Avión;Teleférico|Lleva el nombre Ecliptic Express.|Rebecca investiga los vagones.
5|¿Qué miembro de los cuatro jerarcas de Village vive en una fábrica?|Karl Heisenberg;Salvatore Moreau;Donna Beneviento;Alcina Dimitrescu|Controla el metal.|La fábrica es el último de los cuatro dominios.
6|¿Qué habitación del FNAF original solo transmite audio cuando la seleccionás?|Cocina/La cocina/Kitchen|Allí pueden oírse ollas.|Su cámara es la 6.
6|En FNAF 2, ¿qué prefijo distingue a las nuevas versiones de Freddy, Bonnie y Chica?|Toy;Nightmare;Phantom;Rockstar|Sus diseños parecen juguetes.|La línea se distingue por las mejillas de colores.
6|En FNAF 3, ¿qué tipo de atracción es Fazbear’s Fright?|Casa del terror;Salón recreativo;Guardería;Restaurante flotante|Busca asustar a los visitantes.|Reutiliza objetos de las antiguas pizzerías.
6|¿Qué cuarto doméstico ocupa el jugador durante las noches principales de FNAF 4?|Dormitorio;Sala de estar;Garaje;Comedor|Hay un armario al frente.|La cama está detrás del protagonista.
7|¿Qué personaje jugable de Rebirth empieza volando con alas oscuras y una versión corta de Brimstone?|Azazel|Su nombre empieza por A.|Tiene corazones negros al comenzar.
7|¿Qué carta del tarot de Isaac teletransporta a la sala del jefe del piso?|The Emperor;The Fool;The Stars;The Moon|Su número es IV.|El Emperador conduce al jefe.
7|¿Qué hace el objeto pasivo Spoon Bender en Isaac?|Da lágrimas teledirigidas;Da vuelo;Duplica familiares;Revela salas secretas|La trayectoria se curva.|Las lágrimas buscan enemigos.
7|¿Qué familiar de Isaac cura medio corazón rojo al acabar con un enemigo por contacto?|Leech;Little Steven;Brother Bobby;Sister Maggy|Es una sanguijuela.|Leech persigue enemigos por su cuenta.
8|¿Qué apellido usa Michael tras fingir su muerte en GTA V?|De Santa/DeSanta|Antes era Townley.|Su nueva identidad incluye a su familia.
8|¿En qué localidad de Blaine County vive Trevor al comenzar su parte en GTA V?|Sandy Shores;Paleto Bay;Chumash;Harmony|Está junto al Alamo Sea.|Allí tiene su casa rodante.
8|¿Quién acompaña a CJ en la persecución del tren de Wrong Side of the Tracks?|Big Smoke;Ryder;Sweet;Cesar|Es famoso por su pedido en Cluckin’ Bell.|La persecución se hace en moto.
8|¿Qué personaje jugable de GTA III permanece generalmente en silencio?|Claude;Niko;Toni;Vic|Catalina lo traiciona.|Su nombre se confirma en San Andreas.
9|¿Cómo se llama el hijo de Carl Manfred?|Leo/Leo Manfred|Comparte nombre con un signo zodiacal.|El conflicto con Leo cambia el destino de Markus.
9|¿Qué objeto manipula Connor al esperar en el ascensor del primer capítulo?|Una moneda;Un anillo;Una llave;Un reloj|Lo pasa entre los dedos.|Esta animación se repite en otros momentos.
9|¿Quién puede convertirse en compañero de viaje de Kara y Alice después de la casa de Zlatko?|Luther;Josh;Simon;Ralph|Es un androide de gran tamaño.|Trabajaba para Zlatko.
9|¿A qué país intentan llegar Kara y Alice al cruzar la frontera?|Canadá;México;Francia;Reino Unido|Está al otro lado del río Detroit.|Los personajes buscan refugio fuera de Estados Unidos.
10|¿Qué animal acorazado de ARK es especialmente eficiente para recolectar piedra y puede enrollarse?|Doedicurus/Doedicuro/Doedi|Recuerda a un armadillo.|Su cola le permite romper rocas.
10|¿Qué recurso se obtiene principalmente de las vetas negras brillantes de zonas volcánicas en The Island?|Obsidiana;Perla de sílice;Sal;Azufre|Es un vidrio volcánico.|Se usa para elaborar polímero.
10|¿Qué criatura de ARK se aferra a los árboles de los bosques de secuoyas y puede saltar sobre el jugador?|Thylacoleo;Direwolf;Sabertooth;Ravager|Es un marsupial.|Puede trepar superficies verticales.
10|¿Qué estructura enfría los alimentos usando electricidad en una base de ARK?|Refrigerador;Caja de conservación;Armario de almacenamiento;Comedero normal|Es un electrodoméstico.|Necesita suministro eléctrico.
11|¿Qué fantasma de Undertale finge dormir bloqueando un pasillo en las Ruinas?|Napstablook/Napsta Blook|También compone música.|El protagonista puede animarlo.
11|¿Cómo se evitan los ataques azules claros en Undertale?|Quedándose quieto;Moviéndose siempre;Saltando dos veces;Cambiando de objeto|Pensá en una señal de alto.|Solo dañan si el alma se mueve.
11|¿Qué color toma el alma cuando debe bloquear proyectiles durante la batalla de Undyne?|Verde;Amarillo;Morado;Azul|Coincide con el color de la bondad.|El modo verde limita el desplazamiento.
11|¿Qué personaje vende dulces para recaudar fondos para las arañas en Hotland?|Muffet;Temmie;Bratty;Catty|Tiene varios brazos.|Organiza una venta de repostería.
12|¿Qué nombre usa Gohan al convertirse en superhéroe durante la secundaria?|Gran Saiyaman/El gran Saiyaman/Great Saiyaman/Gran Saiyaman 1/Saiyaman/El gran Saiyaman 1/Gran Saiyaman I/Gran Saiyaman número 1|Viste una túnica verde sobre un traje negro.|Protege la ciudad de Satán.
12|¿Quién es la hija de Mr. Satán y compañera de estudios de Gohan?|Videl;Pan;Marron;Bra|Su nombre es un anagrama de Devil.|Aprende a volar con Gohan.
12|¿Qué debe hacer Lunch para alternar entre sus dos personalidades?|Estornudar;Dormirse;Comer azúcar;Mojarse|Es un reflejo involuntario.|Al hacerlo le cambia el color del pelo.
12|¿Qué dos androides absorbe Cell para alcanzar su forma perfecta en Dragon Ball Z?|17 y 18;16 y 17;18 y 19;19 y 20|Son hermanos gemelos.|Primero absorbe al 17 y luego a la 18.
12|¿Qué personaje de Dragon Ball Super entrena a Beerus y también a Goku y Vegeta?|Whis;Vados;Champa;Shin|Lleva un aro azul alrededor del cuello.|Es el ángel del Universo 7.
12|¿Quién es el compañero cambiaformas que acompaña a Yamcha en el desierto?|Puar;Oolong;Shu;Chaoz|Parece un gato flotante.|Aprendió a transformarse en la misma escuela que Oolong.
13|¿Cómo se llama la hermana mayor de Gaara que lucha con un abanico?|Temari|Es hermana de Kankurō.|Procede de la Aldea Oculta de la Arena.
13|¿Qué integrante del equipo de Kurenai utiliza insectos que viven en su cuerpo?|Shino;Kiba;Neji;Chōji|Usa anteojos oscuros.|Pertenece al clan Aburame.
13|¿Cuál de los tres Sannin es elegida quinta Hokage?|Tsunade;Jiraiya;Orochimaru;Shizune|Tiene un sello en la frente.|Es nieta de Hashirama.
13|¿Qué animales invoca normalmente Jiraiya en la serie?|Sapos;Serpientes;Babosas;Perros|Viven en el monte Myōboku.|Gamabunta es uno de ellos.
13|¿Quién es el padre de Naruto?|Minato Namikaze;Hiruzen Sarutobi;Fugaku Uchiha;Sakumo Hatake|Lo llamaban el Relámpago Amarillo.|Fue el cuarto Hokage.
13|¿En qué país se desarrolla el primer gran arco de la historia de Naruto tras la formación del equipo 7?|País de las Olas;País del Té;País del Fuego;País del Viento|Hay que terminar un puente.|El equipo 7 se enfrenta allí a Zabuza.
14|¿Qué dimensión de Minecraft contiene fortalezas donde aparecen blazes?|Nether/El Nether/Inframundo/Infierno|Se accede mediante un marco de obsidiana.|En esa dimensión también viven los ghasts.
14|¿Qué bloque da la profesión de bibliotecario a un aldeano sin trabajo en Minecraft Java 1.21?|Atril;Telar;Compostador;Ahumador|Se puede usar para colocar un libro.|Es la estación de trabajo del bibliotecario.
14|¿Qué alimento se usa para criar dos zorros adultos en Minecraft Java 1.21 entre estas opciones?|Bayas dulces;Trigo;Zanahoria;Carne podrida|Crece en arbustos espinosos.|También se pueden usar bayas luminosas.
14|¿Qué criatura de Minecraft deja varas que se usan para fabricar el soporte de pociones?|Blaze;Ghast;Magma Cube;Wither|Habita en fortalezas.|Las varas se convierten en polvo de blaze.
15|¿Qué alias usa Robert Topala como creador de Geometry Dash?|RobTop/Rob Top|Combina partes de su nombre y apellido.|También forma parte del nombre de su estudio.
15|¿Qué color tiene el portal que reduce el icono a tamaño mini en el juego clásico?|Rosa;Verde;Azul;Amarillo|Es un tono cercano al magenta.|El portal verde devuelve el tamaño normal.
15|¿Qué forma se desplaza trazando diagonales rectas en zigzag al pulsar y soltar?|Wave;Bola;Robot;Nave|Su nombre inglés significa onda.|Cambia de pendiente de inmediato.
15|¿Qué nivel clásico sigue inmediatamente a Stereo Madness?|Back On Track;Dry Out;Jumper;Cycles|Su música es de DJVI.|Es el segundo del menú.
16|¿Qué motor gráfico utiliza Counter-Strike 2?|Source 2/Source2|Es la segunda generación de un motor de Valve.|Sustituyó al motor usado por CS:GO.
16|¿Qué nombre lleva el sistema competitivo de CS2 que incluye selección y veto de mapas y una puntuación numérica?|Premier;Casual;Wingman;Deathmatch|Usa CS Rating.|Su clasificación es distinta a los rangos por mapa.
16|¿Qué modo oficial de Counter-Strike enfrenta a dos jugadores por equipo en mapas reducidos?|Wingman;Premier;Casual;Arms Race|Su nombre inglés significa compañero de vuelo.|Es el formato de parejas.
16|¿Qué nombre tiene el mapa clásico ambientado en un edificio de oficinas nevado?|Office;Italy;Agency;Militia|El nombre coincide con el tipo de edificio.|También se lo conoce como cs_office.
17|¿Cómo se llama el compañero de Mario que adopta la forma de su gorra en Odyssey?|Cappy|Su hermana se llama Tiara.|Procede del Reino Sombrero.
17|¿Qué objeto de Super Mario World permite que Mario use una capa para volar?|Pluma;Superhoja;Cascabel;Flor de fuego|Proviene de un ave.|La capa permite planear.
17|¿Qué criatura encadenada vigila una estrella en Bob-omb Battlefield en Super Mario 64?|Chain Chomp;Thwomp;Wiggler;Boo|Tiene comportamiento de perro.|Mario puede liberarla golpeando la estaca.
17|En Super Mario Bros. Wonder, ¿qué reino visita Mario al comienzo de la aventura?|Reino Flor;Reino Champiñón;Reino Sombrero;Reino Hielo|Su símbolo es una flor.|Lo gobierna el príncipe Florian.
18|Brawlhalla · ¿Quién figura como «Lady Necessity» en inglés?|Scarlet|Combina Hammer y Rocket Lance.|Scarlet, «Lady Necessity», usa Hammer y Rocket Lance.
18|Brawlhalla · ¿Quién usa Blasters y Sword y lleva el título «The Madman of Barbados»?|Thatch;Koji;Artemis;Ulgrim|Su nombre empieza con T.|Thatch, «The Madman of Barbados», usa Blasters y Sword.
18|Brawlhalla · ¿Qué leyenda combina Blasters y Spear?|Ada;Brynn;Nix;Diana|Su nombre empieza con A.|Ada, «The Ghost in the Machine», usa Blasters y Spear.
18|Brawlhalla · ¿Quién figura como «The Hammer of Justice» en inglés?|Sentinel;Tezca;Petra;Wu Shang|Combina Hammer y Katars.|Sentinel, «The Hammer of Justice», usa Hammer y Katars.
19|¿Cómo se llama el corcel espectral que Melina le ofrece al jugador en Elden Ring?|Torrent/Torrentera/Torrente|Puede saltar dos veces.|Se invoca con un silbato.
19|¿Qué alianza alienígena persigue al Pillar of Autumn en Halo: Combat Evolved?|Covenant/Pacto/El Pacto/The Covenant|Está formada por varias especies.|Los élites forman parte de esta alianza.
19|¿Qué ciudad de Red Dead Redemption 2 se inspira en Nueva Orleans?|Saint Denis;Blackwater;Valentine;Strawberry|Tiene tranvías y un gran puerto.|Se encuentra en Lemoyne.
19|En The Legend of Zelda: Majora’s Mask, ¿cuánto tiempo dura el ciclo antes de que caiga la luna?|Tres días;Una semana;Doce horas;Cinco días|El reloj vuelve al amanecer del primer día.|Link puede reiniciar el ciclo tocando una melodía.
19|¿Dónde reposa Articuno en Pokémon Rojo y Azul?|Islas Espuma;Calle Victoria;Central Energía;Torre Pokémon|Es un sistema de cuevas heladas.|Zapdos y Moltres se encuentran en otras zonas.
19|¿Qué color de gel aumenta la velocidad horizontal al correr sobre él en Portal 2?|Naranja;Azul;Blanco;Gris|Es el gel de propulsión.|El gel azul permite rebotar.
19|En The Last of Us original, ¿a quién buscan Joel y Ellie en Lincoln para conseguir un auto?|Bill;Tommy;Henry;Marlene|Tiene el pueblo lleno de trampas.|Les ayuda a encontrar una batería.
19|¿Qué organización se identifica con un símbolo de insecto luminoso en The Last of Us?|Luciérnagas;FEDRA;Cazadores;Serafitas|Marlene es una de sus líderes.|Su símbolo aparece pintado en paredes.
19|¿En qué reino transcurre la mayor parte del primer Dark Souls?|Lordran;Drangleic;Lothric;Boletaria|Es el destino del no muerto elegido.|Drangleic pertenece a la segunda entrega.
19|¿Qué nombre recibe la dimensión a la que viaja Gordon al final de Half-Life?|Xen;Ravenholm;Ciudad 17;Nova Prospekt|Se la conoce como mundo fronterizo.|El portal se abre desde el complejo Lambda.
`)
