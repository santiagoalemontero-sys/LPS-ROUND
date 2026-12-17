// La primera variante de cada juego original está en especiales.js.
function categorias(i,linea){
 grupo(pie,linea.split('|').map(q=>[i,q]))
}
categorias(16,'Equipos de CS|Jugadores pro de CS|Mapas de rescate|Zonas de Dust II')
categorias(8,'Protagonistas de GTA|Radios de GTA V|Barrios de Los Santos|Motos de GTA')
categorias(14,'Biomas de Minecraft|Mobs de Minecraft|Comidas de Minecraft|Encantamientos de Minecraft')
categorias(7,'Objetos pasivos de Isaac|Personajes de Isaac|Cartas de Isaac|Objetos activos de Isaac')
categorias(17,'Jefes de Mario|Circuitos de Mario Kart|Enemigos de Mario|Poderes de Mario')
categorias(2,'Campeones de LoL|Objetos de LoL|Equipos de Worlds|Campeones de Demacia')
categorias(1,'Agentes de VALORANT|Habilidades de VALORANT|Equipos del VCT|Duelistas de VALORANT')
categorias(0,'Jefes de God of War|Reinos de la saga nórdica|Aliados de Kratos|Monstruos de God of War')
categorias(11,'Jefes de Undertale|Comidas de Undertale|Zonas de Undertale|Enemigos de Undertale')
categorias(10,'Dinosaurios de ARK|Recursos de ARK|Criaturas voladoras de ARK|Criaturas acuáticas de ARK')
categorias(12,'Saiyajins|Técnicas de Dragon Ball|Villanos de Dragon Ball|Transformaciones de Goku|Guerreros del Universo 7')
categorias(13,'Miembros de Akatsuki|Clanes de Naruto|Jutsus de Naruto|Hokages|Ninjas de Konoha')
function reparto(i,filas){
 grupo(quien,filas.trim().split('\n').map(fila=>[i,...fila.split('|')]))
}
reparto(8,`
San Andreas|CJ;Sweet;Cesar Vialpando;Kendl Johnson;The Truth;Mike Toreno;Catalina;Ryder
Vice City|Tommy Vercetti;Lance Vance;Ricardo Díaz;Sonny Forelli;Mercedes Cortez;Kent Paul;Ken Rosenberg;Avery Carrington
Liberty City en GTA IV|Niko Bellic;Roman Bellic;Little Jacob;Brucie Kibbutz;Dimitri Rascalov;Packie McReary;Mallorie Bardas;Michelle
Los Santos en GTA V|Michael De Santa;Franklin Clinton;Trevor Philips;Lester Crest;Dave Norton;Lamar Davis;Devin Weston;Tracey De Santa`)
reparto(17,`
Los siete Koopalings|Larry;Morton;Wendy;Iggy;Roy;Lemmy;Ludwig
Aliados del Reino Champiñón|Mario;Luigi;Peach;Toad;Yoshi;Toadette;Rosalina;Capitán Toad
Rivales de las plataformas|Goomba;Koopa Troopa;Lakitu;Boo;Shy Guy;Bob-omb;Planta Piraña;Hermano Martillo
Pilotos de Mario Kart 64|Mario;Luigi;Peach;Yoshi;Toad;Donkey Kong;Wario;Bowser`)
reparto(18,`
Leyendas con Hammer|Thor;Teros;Bödvar;Cassidy;Scarlet;Gnash;Magyar;Sentinel
Leyendas con Sword|Bödvar;Hattori;Thatch;Asuri;Koji;Sir Roland;Jaeyun;Sidra
Leyendas con Blasters|Cassidy;Thatch;Ada;Lucien;Reno;Nix;Lord Vraxx;Barraza;Diana;Cross
Leyendas con Spear|Orion;Queen Nai;Hattori;Ada;Brynn;Gnash;Wu Shang;Kaya;Dusk;Arcadia`)
reparto(6,`
La segunda pizzería|Toy Freddy;Toy Chica;Toy Bonnie;Mangle;Balloon Boy;Puppet;Withered Foxy;Withered Bonnie
Los fantasmas de FNAF 3|Phantom Freddy;Phantom Foxy;Phantom Chica;Phantom Mangle;Phantom BB;Phantom Puppet
Las pesadillas de FNAF 4|Nightmare Freddy;Nightmare Chica;Nightmare Foxy;Nightmare Bonnie;Nightmare Fredbear;Nightmare;Plushtrap
Sister Location|Circus Baby;Ballora;Funtime Freddy;Funtime Foxy;Ennard;Bon-Bon;Minireena;Bidybab`)
reparto(7,`
Personajes de Rebirth|Isaac;Magdalene;Cain;Judas;Eve;Samson;Azazel;Lazarus
Los pecados|Pride;Envy;Lust;Wrath;Gluttony;Greed;Sloth
Jinetes y heraldos|Famine;Pestilence;War;Death;Conquest;Headless Horseman
Personajes y expansiones|Lilith;Keeper;Apollyon;The Forgotten;Bethany;Jacob;Esau`)
reparto(10,`
Gigantes de tierra|Brontosaurus;Diplodocus;Rex;Giganotosaurus;Titanosaur;Spino
En el aire|Pteranodon;Argentavis;Quetzal;Tapejara;Pelagornis;Griffin;Wyvern
En las profundidades|Megalodon;Mosasaurus;Basilosaurus;Tusoteuthis;Dunkleosteus;Ichthyosaurus;Plesiosaur
Compañeros de hombro|Otter;Jerboa;Dimorphodon;Bulbdog;Shinehorn;Featherlight;Glowtail`)
reparto(4,`
Leviatanes del primer juego|Reaper Leviathan;Ghost Leviathan;Sea Dragon Leviathan;Sea Emperor Leviathan;Reefback;Sea Treader
Peces de arrecife|Peeper;Boomerang;Bladderfish;Garryfish;Hoverfish;Spadefish;Reginald
Depredadores del océano|Stalker;Sand Shark;Boneshark;Crabsquid;Ampeel;River Prowler;Crabsnake
Fauna de Below Zero|Pengwing;Snow Stalker;Chelicerate;Shadow Leviathan;Sea Monkey;Ice Worm;Cryptosuchus`)
reparto(14,`
Habitantes del Nether|Piglin;Hoglin;Ghast;Blaze;Strider;Esqueleto del Wither;Cubo de magma
Animales de granja|Vaca;Oveja;Gallina;Cerdo;Caballo;Burro;Conejo
Bajo el agua|Delfín;Calamar;Ajolote;Guardián;Pez globo;Salmón;Bacalao;Ahogado
Los peligros de la noche|Zombi;Esqueleto;Araña;Creeper;Enderman;Bruja;Phantom`)
reparto(13,`
Los nueve novatos de Konoha|Naruto;Sasuke;Sakura;Kiba;Hinata;Shino;Ino;Shikamaru;Chōji
Los siete primeros Hokages|Hashirama;Tobirama;Hiruzen;Minato;Tsunade;Kakashi;Naruto
Akatsuki|Pain;Konan;Itachi;Kisame;Hidan;Kakuzu;Deidara;Sasori;Zetsu
Jinchūriki de las nueve bestias|Gaara;Yugito;Yagura;Rōshi;Han;Utakata;Fū;Killer B;Naruto`)
reparto(12,`
La familia de Goku|Goku;Gohan;Goten;Pan;Chi-Chi;Raditz;Bardock;Gine
El ejército de Freezer|Zarbon;Dodoria;Ginyu;Jeice;Burter;Guldo;Recoome;Cui
Androides de la saga de Cell|Androide 16;Androide 17;Androide 18;Androide 19;Androide 20;Cell
Equipo del Universo 7|Goku;Vegeta;Gohan;Piccolo;Krilin;Androide 17;Androide 18;Freezer;Roshi;Ten Shin Han`)

function cifras(i,filas){
 grupo(num,filas.trim().split('\n').map(linea=>{
  const [n,...q]=linea.split(' ')
  return [i,'¿'+q.join(' ')+'?',Number(n)]
 }))
}
cifras(8,`
50 Cuántas herraduras coleccionables hay en Las Venturas en GTA San Andreas
150 Cuántos coleccionables suman las ostras, herraduras y fotos de San Andreas
13 Cuántos saltos en paracaídas hay en el modo historia de GTA V
30 Cuántos barriles de residuos nucleares se pueden recoger en GTA V
100 Cuántas piezas de nave y fragmentos de carta hay en total en GTA V
1997 En qué año debutó el primer Grand Theft Auto en PC
1986 En qué año está ambientado GTA Vice City
1992 En qué año transcurre la trama principal de GTA San Andreas
2008 En qué año llegó GTA IV a Xbox 360 y PS3`)
cifras(16,`
19 Cuántos Majors oficiales se disputaron en CS:GO antes del paso a CS2
16000 Cuántos dólares puede acumular como máximo un jugador en una partida competitiva estándar de CS2 sin prórroga
800 Con cuántos dólares arranca cada jugador en la primera ronda de una partida competitiva estándar de CS2
13 Cuántas rondas tiene que ganar un equipo para vencer en tiempo reglamentario en CS2 con MR12
10 Cuántos jugadores titulares suman los dos equipos en una partida competitiva completa de CS2
1999 En qué año apareció la primera beta pública del mod Counter-Strike
2004 En qué año se lanzó Counter-Strike Source en PC
2012 En qué año se lanzó CS:GO comercialmente
2013 En qué año se jugó el primer Major de CS:GO en DreamHack Winter`)
cifras(17,`
96 Cuántas salidas se pueden registrar en Super Mario World para SNES
240 Cuántas monedas azules hay en Super Mario Sunshine
120 Cuántos soles hay en Super Mario Sunshine contando los canjeados por monedas azules
32 Cuántos niveles hay en Super Mario Bros. de NES contando los cuatro de cada mundo
15 Cuántos cursos principales numerados hay en Super Mario 64
8 Cuántas monedas rojas se reúnen para la estrella de monedas rojas de Bob-omb Battlefield en Super Mario 64
70 Cuántas estrellas exige la escalera infinita en Super Mario 64 para llegar al último Bowser sin trucos
1996 En qué año apareció Super Mario 64 en Japón
2007 En qué año salió Super Mario Galaxy para Wii`)
cifras(14,`
24000 Cuántos ticks de juego dura un ciclo completo de día y noche en Minecraft Java 1.21
12 Cuántos bloques de marco forman un portal completo al End en Minecraft Java 1.21
31 Cuántos lingotes de hierro en total requiere fabricar un yunque desde cero en Minecraft Java 1.21
15 Cuántas estanterías normales bien ubicadas necesita como mínimo una mesa de encantamientos para ofrecer nivel 30 en Java 1.21
10 Cuántos bloques de obsidiana requiere el portal al Nether más pequeño sin esquinas en Java 1.21
27 Cuántas ranuras de almacenamiento tiene una caja de shulker en Minecraft Java 1.21
64 Cuántos adoquines entran en una pila normal de inventario en Java 1.21
36 Cuántos espacios suman la barra rápida y las tres filas principales del inventario en Java 1.21
3 Cuántos diamantes exige fabricar un pico de diamante en Minecraft Java 1.21`)
cifras(2,`
18 Qué nivel máximo normal alcanza un campeón sin modificadores en la Grieta del Invocador
11 Cuántas torretas tiene un equipo al inicio de una partida clásica de la Grieta del Invocador
6 Cuántos inhibidores suman las dos bases en la Grieta del Invocador
500 Con cuánto oro empieza cada jugador en la Grieta del Invocador clásica de la temporada 14
300 Cuántos segundos de enfriamiento base tiene Destello sin modificadores en la Grieta en la temporada 14
2009 En qué año se lanzó oficialmente League of Legends
2011 En qué año se celebró el primer Mundial de League of Legends
5 Cuántos títulos de Worlds acumulaba Faker al terminar la final de 2024
10 Cuántos jugadores titulares participan a la vez en una final de Worlds`)
cifras(5,`
15 Cuántos muñecos de Mr. Raccoon hay en la campaña principal del remake de Resident Evil 2
20 Cuántas cabras protectoras hay en la campaña de Resident Evil Village
40 Cuántos muñecos suman los Mr. Everywhere de RE7 y los Charlie de Resident Evil 3 de 2020 en sus campañas principales
4 Cuántos jerarcas principales sirven a Madre Miranda en Resident Evil Village
3 Cuántos medallones exige la estatua de la diosa en la comisaría del remake de RE2
1996 En qué año se estrenó el Resident Evil original en PlayStation
2002 En qué año llegó el remake del primer Resident Evil a GameCube
2005 En qué año se lanzó Resident Evil 4 por primera vez en GameCube
2017 En qué año se lanzó Resident Evil 7 biohazard`)
cifras(0,`
51 Cuántos cuervos de Odín se pueden destruir en God of War de 2018
45 Cuántos artefactos coleccionables hay en God of War de 2018
12 Cuántos mapas del tesoro hay en God of War de 2018
11 Cuántos santuarios de los gigantes hay en God of War de 2018
48 Cuántos cuervos de Odín hay en God of War Ragnarök
10 Cuántas lápidas de berserkers se activan en God of War Ragnarök
13 Cuántos berserkers se enfrentan en total en Ragnarök contando al rey
38 Cuántos artefactos se pueden recoger en God of War Ragnarök sin el DLC
2005 En qué año debutó God of War en PS2 en Norteamérica`)
cifras(7,`
11 Cuántos personajes jugables hay en Rebirth sin expansiones incluyendo a The Lost
341 Cuántos objetos coleccionables activos y pasivos incluye Rebirth sin expansiones
34 Cuántos personajes jugables hay en Repentance contando las variantes Tainted
45 Cuántos desafíos numerados incluye Repentance contando el desafío oculto
17 Cuántos personajes Tainted existen en Repentance
8 Cuántos caracteres tiene una semilla estándar de partida de Rebirth sin contar el espacio
2011 En qué año se publicó el primer The Binding of Isaac en Steam
2015 En qué año se lanzó Afterbirth para PC
2021 En qué año se publicó Repentance para PC`)
cifras(6,`
11 Cuántos puntos de cámara seleccionables hay en el mapa de la oficina del primer FNAF
12 Cuántas cámaras numeradas hay en el mapa de FNAF 2
20 Cuál es el máximo valor de IA individual en la Custom Night del primer FNAF
80 Cuánto suman los cuatro valores de IA en el reto 4/20 de FNAF 1
100 Qué porcentaje de energía marca la oficina al comenzar una noche estándar en el primer FNAF
6 Cuántas horas marca el reloj del juego desde medianoche hasta el fin de una noche en FNAF 1
2014 En qué año se estrenó Five Nights at Freddy’s 2 en PC
2016 En qué año salió Sister Location en PC
2021 En qué año se lanzó Security Breach en PC`)
cifras(4,`
900 Qué profundidad máxima en metros permite el módulo MK3 del Seamoth en Subnautica
1700 A qué profundidad límite en metros llega el Cyclops con el módulo MK3
1300 A qué profundidad límite en metros llega el Prawn con la mejora MK1 en el primer Subnautica
1454 Qué código de cuatro cifras abre el acceso a la bodega del Aurora
1869 Cuál es el código del camarote 1 del Aurora
6483 Cuál es el código del laboratorio del Aurora
5 Cuántos huevos de Cuddlefish hay en el mapa del primer Subnautica sin usar comandos
3 Cuántos supervivientes de la Degasi vivieron en el planeta tras el choque
2021 En qué año salió de acceso anticipado Subnautica Below Zero para PC`)
cifras(12,`
153 Cuántos episodios tiene la primera serie de anime Dragon Ball sin contar Z
291 Cuántos episodios tiene Dragon Ball Z en su emisión japonesa original sin especiales
131 Cuántos episodios tuvo la serie televisiva Dragon Ball Super emitida entre 2015 y 2018
519 Cuántos capítulos numerados tiene el manga original de Dragon Ball de Toriyama
42 Cuántos tomos tiene la edición japonesa original del manga Dragon Ball en formato tankōbon
80 Cuántos luchadores entraron al Torneo del Poder al inicio de la competencia en el anime
48 Cuántos minutos dura el límite de tiempo anunciado para el Torneo del Poder
7 Cuántas esferas terrestres necesita reunir Bulma para invocar a Shenlong
1984 En qué año empezó a publicarse el manga Dragon Ball en Japón
23 En qué edición numerada del Torneo de Artes Marciales derrota Goku a Piccolo en la final`)
cifras(13,`
220 Cuántos episodios tiene la serie de anime Naruto anterior a Shippuden
500 Cuántos episodios numerados tiene Naruto Shippuden
700 Cuántos capítulos numerados componen la serie principal del manga de Naruto
72 Cuántos tomos reúne la edición japonesa original del manga principal de Naruto
9 Cuántas bestias con cola creó Hagoromo al dividir el chakra del Diez Colas
26 Cuántos equipos aprueban la prueba escrita de Ibiki en el primer examen chūnin mostrado
44 Qué número de campo de entrenamiento tiene el Bosque de la Muerte
5 Cuántos días tienen los equipos para llegar a la torre en la segunda prueba del examen chūnin de Naruto
1999 En qué año empezó la serialización regular del manga de Naruto en Japón
2002 En qué año debutó el anime de Naruto en la televisión japonesa`)

// Otros universos. En los juegos sin elenco se adivinan autos, mapas o niveles.
categorias(3,'Autos de Rocket League|Arenas de Rocket League|Rangos de Rocket League|Mecánicas de Rocket League|Jugadores de RLCS')
categorias(4,'Leviatanes de Subnautica|Peces de Subnautica|Biomas de Subnautica|Recursos de Subnautica|Herramientas de Subnautica')
categorias(5,'Héroes de Resident Evil|Villanos de Resident Evil|Jefes de Resident Evil|Lugares de Resident Evil|Juegos de Resident Evil')
categorias(6,'Animatrónicos de FNAF|Juegos de FNAF|Variantes de Freddy|Variantes de Bonnie|Personajes de FNAF 2')
categorias(9,'Androides de Detroit|Humanos de Detroit|Capítulos de Detroit|Miembros de Jericho|Lugares de Detroit')
categorias(15,'Niveles de RobTop|Modos de Geometry Dash|Canciones de Geometry Dash|Demons de Geometry Dash|Creadores de niveles de GD')
categorias(18,'Leyendas de Brawlhalla|Mapas de Brawlhalla|Armas de Brawlhalla|Modos de Brawlhalla|Crossovers de Brawlhalla')
categorias(19,'Consolas de Nintendo|Juegos de Valve|Sagas de Capcom|Estudios de videojuegos|Juegos de PlayStation 2')
reparto(0,`
El Olimpo|Zeus;Hades;Poseidón;Helios;Hermes;Atenea;Ares;Hera
Familia y pasado de Kratos|Callisto;Deimos;Calíope;Lisandra;Faye;Atreus;Zeus
La aventura de 2018|Kratos;Atreus;Mimir;Freya;Baldur;Brok;Sindri;Jörmungandr
Ragnarök|Odín;Thor;Heimdall;Sif;Thrúd;Freyr;Týr;Angrboda
Las valquirias de 2018|Gunnr;Kara;Eir;Geirdriful;Róta;Olrun;Göndul;Hildr;Sigrún`)
reparto(1,`
Duelistas|Phoenix;Jett;Reyna;Raze;Neon;Yoru;Iso
Controladores|Brimstone;Omen;Viper;Astra;Harbor;Clove
Iniciadores|Sova;Breach;Skye;KAY/O;Fade;Gekko
Centinelas|Sage;Cypher;Killjoy;Chamber;Deadlock;Vyse
Agentes del lanzamiento|Brimstone;Omen;Viper;Sage;Phoenix;Sova;Cypher;Jett;Breach;Raze;Reyna`)
reparto(2,`
Demacia|Garen;Lux;Jarvan IV;Fiora;Quinn;Galio;Poppy;Sylas
Noxus|Darius;Draven;Swain;Katarina;Talon;LeBlanc;Rell;Samira
Jonia|Yasuo;Yone;Akali;Shen;Zed;Kennen;Ahri;Irelia
El Fréljord|Ashe;Sejuani;Lissandra;Braum;Olaf;Tryndamere;Volibear;Ornn
Piltover y Zaun|Jinx;Vi;Caitlyn;Ekko;Jayce;Viktor;Zac;Singed`)
reparto(3,`
Carrocerías clásicas|Octane;Dominus;Breakout;Merc;Gizmo;Backfire;Hotshot;X-Devil
Familia de colisión Octane|Octane;Fennec;Takumi;Scarab;Zippy;Vulcan
Autos de Rocket Pass|Maverick;Artemis;Guardian;Mudcat;Chikara;Ronin;Harbinger
Autos de las cajas originales|Takumi RX-T;Dominus GT;X-Devil Mk2;Breakout Type-S;Octane ZSR;Road Hog XL
Modelos de fabricantes reales|McLaren 570S;Ford F-150 RLE;Nissan Skyline GT-R;BMW M240i;Porsche 911 Turbo;Honda Civic Type R`)
reparto(5,`
La mansión y S.T.A.R.S.|Chris Redfield;Jill Valentine;Barry Burton;Rebecca Chambers;Albert Wesker;Richard Aiken
Raccoon City|Leon Kennedy;Claire Redfield;Ada Wong;Sherry Birkin;Marvin Branagh;William Birkin;Annette Birkin
Resident Evil 4|Leon Kennedy;Ashley Graham;Luis Serra;Ada Wong;Osmund Saddler;Ramón Salazar;Jack Krauser
Dulvey|Ethan Winters;Mia Winters;Jack Baker;Marguerite Baker;Lucas Baker;Zoe Baker;Eveline
La aldea de Village|Madre Miranda;Alcina Dimitrescu;Donna Beneviento;Salvatore Moreau;Karl Heisenberg;El Duque;Ethan Winters`)
reparto(9,`
Los divergentes de Jericho|Markus;North;Simon;Josh;Lucy;John
La historia de Kara|Kara;Alice;Todd Williams;Luther;Zlatko;Rose Chapman;Ralph
La investigación de Connor|Connor;Hank Anderson;Gavin Reed;Amanda;Jeffrey Fowler;Elijah Kamski
Los habitantes humanos|Carl Manfred;Leo Manfred;Todd Williams;Hank Anderson;Elijah Kamski;Gavin Reed;Rose Chapman
Modelos de CyberLife|Daniel;Chloe;Markus;Kara;Connor;North;Luther;Simon`)
reparto(11,`
Las Ruinas|Toriel;Flowey;Froggit;Whimsun;Loox;Vegetoid;Napstablook
Snowdin|Sans;Papyrus;Doggo;Lesser Dog;Greater Dog;Dogamy;Dogaressa
Waterfall|Undyne;Mad Dummy;Shyren;Aaron;Woshua;Temmie;Monster Kid
Hotland y el CORE|Alphys;Mettaton;Muffet;Vulkin;Tsunderplane;Pyrope;Madjick
El final pacifista|Frisk;Asriel;Asgore;Toriel;Papyrus;Sans;Undyne;Alphys`)
reparto(15,`
Los primeros niveles|Stereo Madness;Back On Track;Polargeist;Dry Out;Base After Base;Cant Let Go
Niveles de Waterflame|Jumper;Time Machine;Clutterfunk;Electroman Adventures;Hexagon Force;Blast Processing
De xStep a Electrodynamix|xStep;Clutterfunk;Theory of Everything;Electroman Adventures;Clubstep;Electrodynamix
Desde la versión 2.0|Geometrical Dominator;Deadlocked;Fingerdash;Dash;The Challenge;The Tower
Formas del icono|Cubo;Nave;Bola;OVNI;Wave;Robot;Araña;Swing`)
reparto(16,`
Mapas del competitivo|Mirage;Inferno;Dust II;Nuke;Overpass;Ancient;Anubis
Mapas clásicos|Aztec;Dust;Train;Cobblestone;Vertigo;Cache;Nuke
Mapas de rehenes|Office;Italy;Assault;Militia;Agency;Insertion
Equipos campeones de Major|Astralis;Fnatic;NAVI;Vitality;Gambit;Cloud9;Virtus.pro
Leyendas de los Majors|s1mple;dev1ce;ZywOo;olofmeister;f0rest;GeT_RiGhT;coldzera`)
reparto(19,`
Protagonistas clásicos|Link;Samus Aran;Mario;Sonic;Lara Croft;Crash Bandicoot;Mega Man
Personajes de Valve|Gordon Freeman;Alyx Vance;Barney Calhoun;Chell;GLaDOS;Wheatley;G-Man
Los iniciales de Kanto|Bulbasaur;Ivysaur;Venusaur;Charmander;Charmeleon;Charizard;Squirtle;Wartortle;Blastoise
Leyendas de Hyrule|Link;Zelda;Ganondorf;Impa;Saria;Navi;Ruto;Darunia
Viajeros de las Tierras Intermedias|Ranni;Blaidd;Melina;Rogier;Parches;Alexander;Millicent;Boc`)
cifras(1,`
2020 En qué año terminó la beta cerrada y se lanzó VALORANT en PC
11 Cuántos agentes incluía VALORANT al estrenarse la versión 1.0 con Reyna
4 Cuántos mapas de partida estándar había en el lanzamiento de VALORANT 1.0 contando Ascent
9000 Cuál era el tope de créditos por jugador en el competitivo estándar de VALORANT en 2024
800 Con cuántos créditos empieza cada jugador en la primera ronda normal de VALORANT
13 Cuántas rondas necesita ganar como mínimo un equipo en una partida competitiva completa de VALORANT sin rendición
24 Cuántas rondas se juegan antes de la prórroga si ambos equipos llegan empatados en VALORANT competitivo
10 Cuántos agentes participan al inicio de una partida completa de VALORANT competitivo contando ambos equipos
2021 En qué año ganó Acend la primera edición de VALORANT Champions
5 Cuántos mapas se disputaron en la gran final de VALORANT Champions 2024 entre EDG y Team Heretics`)
cifras(3,`
2015 En qué año salió Rocket League para PC y PlayStation 4
2016 En qué año se celebró la primera final mundial de la RLCS
6 Cuántos autos participan en total en un partido estándar completo de RLCS en formato 3 contra 3
100 Cuántas unidades de turbo puede almacenar un auto en Soccar estándar
34 Cuántas placas de turbo grandes y pequeñas tiene un campo estándar de Rocket League
4 Cuántos segundos tarda en reaparecer una placa pequeña de turbo en Soccar estándar
10 Cuántos segundos hay entre dos apariciones consecutivas de una misma placa grande si se recoge de inmediato en Soccar
28 Cuántas placas pequeñas de turbo hay en un campo estándar de Rocket League
2020 En qué año pasó Rocket League a ser gratuito
12 Cuántas unidades aporta una placa pequeña de turbo a un auto vacío en Soccar`)
cifras(9,`
2038 En qué año transcurre la historia principal de Detroit: Become Human
2018 En qué año salió Detroit: Become Human en PS4
2019 En qué año llegó Detroit: Become Human a PC
3 Cuántos androides protagonistas controlamos en la historia principal de Detroit
800 Qué número sigue a las letras RK en el modelo de Connor en La rehén
400 Qué número acompaña a las letras AX en el modelo de Kara
200 Qué número aparece tras RK en el modelo de Markus
500 Qué número aparece tras las letras YK en el modelo de Alice
313 Qué número de tres cifras inicia la serie de Connor en su chaqueta
248 Cuál es el segundo bloque de tres cifras de la serie de Connor entre 313 y 317`)
cifras(10,`
2017 En qué año salió la versión 1.0 de ARK: Survival Evolved de acceso anticipado en PC
2023 En qué año se publicó ARK: Survival Ascended en acceso anticipado en Steam
2015 En qué año entró ARK: Survival Evolved en acceso anticipado en Steam
2016 En qué año se lanzó la expansión Scorched Earth para Survival Evolved
2018 En qué año se lanzó Extinction en Survival Evolved
3 Cuántos obeliscos de colores hay en The Island en Survival Evolved
10 Cuántos artefactos distintos hay en las cuevas de The Island en Survival Evolved
15 Cuántos niveles adicionales de máximo concede ascender en The Island en dificultad Alfa por primera vez sin ascensiones previas
2021 En qué año se estrenó la segunda parte de Genesis en ARK: Survival Evolved
2020 En qué año se publicó la primera parte de Genesis en Survival Evolved`)
cifras(11,`
2015 En qué año se lanzó Undertale para PC
2018 En qué año se lanzó Undertale para Nintendo Switch
20 Con cuántos puntos máximos de vida empieza el protagonista de Undertale en LV 1
8 Cuántos objetos caben en el inventario normal sin contar el equipo puesto en Undertale
10 Cuántos objetos guarda una caja dimensional individual de Undertale
6 Cuántas almas humanas tiene reunidas Asgore cuando llega el protagonista
7 Cuántas almas humanas equivalen al poder necesario para destruir la barrera según el relato de Undertale
99 Cuántos puntos de vida máxima tiene el protagonista al llegar al LV 20 sin alterar el juego
1 Cuántos puntos de ataque base muestra el texto de CHECK para Sans
9999 Cuántas monedas cuesta la dona de araña en la venta de Hotland`)
cifras(15,`
2013 En qué año se publicó Geometry Dash para móviles
22 Cuántos niveles clásicos principales hay desde Stereo Madness hasta Dash inclusive en la versión 2.2
3 Cuántas monedas secretas hay en Stereo Madness
10 Cuántas monedas secretas exige Clubstep en Geometry Dash 2.2
20 Cuántas monedas secretas exige Theory of Everything 2 en la versión 2.2
30 Cuántas monedas secretas exige Deadlocked en Geometry Dash 2.2
50 Cuántos diamantes se necesitan para abrir The Vault of Secrets en Geometry Dash 2.2
4 Cuántos niveles tiene la primera planta de The Tower en Geometry Dash 2.2
2023 En qué año se lanzó la versión 2.2 de Geometry Dash
66 Cuántas monedas secretas suman los niveles clásicos principales de Stereo Madness a Dash si se reúnen las tres de cada uno`)
cifras(18,`
8 Cuántos jugadores admite como máximo una partida personalizada clásica de Brawlhalla
2018 En qué año llegó Brawlhalla a Nintendo Switch
2020 En qué año se lanzó Brawlhalla en iOS y Android
50 Cuántos millones de jugadores celebró Brawlhalla en octubre de 2020
100 Cuántos millones de jugadores alcanzó Brawlhalla en 2023
4 Cuántas leyendas nuevas incorporó Brawlhalla en 2023
57 Qué número de leyenda ocupó Tezca en el plantel permanente de Brawlhalla
2022 En qué año debutó Tezca en Brawlhalla
2 Cuántas armas distintas tiene asignadas Bödvar en Brawlhalla
3 Cuántos eventos crossover destacó Brawlhalla en su resumen de 2023`)
cifras(19,`
1984 En qué año se creó la primera versión de Tetris
1980 En qué año debutó Pac-Man en los salones japoneses
1993 En qué año se publicó el DOOM original para DOS
1998 En qué año llegó The Legend of Zelda: Ocarina of Time a Nintendo 64 en Japón
2007 En qué año se publicó el primer Portal en The Orange Box
151 Cuántas especies numeradas incluye la Pokédex de primera generación contando a Mew
2001 En qué año llegó Halo: Combat Evolved a la Xbox original
2011 En qué año se lanzó el primer Dark Souls en Japón
2022 En qué año salió Elden Ring
2013 En qué año debutó The Last of Us en PS3`)
categorias(20,'Ganadores del GOTY|Finalistas del GOTY 2024|Estudios que ganaron GOTY|Héroes de juegos ganadores|Finalistas del GOTY 2022')
categorias(21,'Hechiceros de Tokio|Estudiantes de Kioto|Maldiciones de Jujutsu|Técnicas de Jujutsu|Shikigami de Megumi')
reparto(20,`
Protagonistas del GOTY|Geralt;Kratos;Link;Ellie;Astro;Sekiro
Personajes de Overwatch|Mercy;Tracer;Winston;Genji;D.Va;Reaper
Compañeros de Baldur's Gate 3|Astarion;Gale;Wyll;Karlach;Lae'zel;Shadowheart
Personajes de Elden Ring|Ranni;Melina;Malenia;Radahn;Godrick;Margit
Personajes de nominados|Aloy;Arthur Morgan;Jin Sakai;Zagreo;Alan Wake;Samus Aran`)
reparto(21,`
Escuela de Tokio|Yuji;Megumi;Nobara;Maki;Panda;Toge
Escuela de Kioto|Todo;Mai;Miwa;Momo;Mechamaru;Noritoshi
Hechiceros adultos|Gojo;Nanami;Mei Mei;Utahime;Yaga;Shoko
Incidente de Shibuya|Choso;Jogo;Dagon;Mahito;Hanami;Kenjaku
Pasado de Gojo|Riko;Kuroi;Geto;Toji;Haibara;Gojo`)
cifras(20,`
2014 En qué año se celebró la primera gala de The Game Awards
5 Cuántos juegos competían por el GOTY en 2016
2018 En qué edición de The Game Awards se amplió a seis la lista del GOTY
2 Cuántos GOTY ganó FromSoftware en The Game Awards hasta 2024 inclusive
2019 En qué año compitió Death Stranding por el GOTY en The Game Awards
2021 En qué edición de The Game Awards fue finalista del GOTY Deathloop
2024 En qué edición de The Game Awards fue nominada al GOTY la expansión Shadow of the Erdtree
2017 En qué edición de The Game Awards compitió PUBG por el GOTY
2023 En qué edición de The Game Awards presentó el GOTY Timothée Chalamet
2015 En qué edición de The Game Awards optó al GOTY The Phantom Pain`)
cifras(21,`
24 Cuántos episodios tiene la primera temporada de Jujutsu Kaisen
23 Cuántos episodios tiene la segunda temporada de Jujutsu Kaisen
2020 En qué año se estrenó la serie de anime Jujutsu Kaisen en televisión japonesa
2018 En qué año transcurre el incidente de Shibuya
2006 En qué año comienza el arco del pasado de Gojo en la segunda temporada
20 Cuántos dedos de Sukuna existen originalmente como objetos malditos
10 Cuántas sombras menciona el nombre de la técnica heredada de Megumi
2024 En qué año terminó la serialización del manga principal de Jujutsu Kaisen
30 Cuántos tomos reúne el manga principal de Jujutsu Kaisen sin contar el volumen cero
2021 En qué año se estrenó la película Jujutsu Kaisen 0 en cines japoneses`)
