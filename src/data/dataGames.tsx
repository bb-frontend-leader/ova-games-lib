export type GameKind = 'game' | 'activity';
export type GameCategory = 'questions' | 'words' | 'organize' | 'memory' | 'select' | 'complete' | 'relate';

export interface Game {
  /** Ruta de la página. */
  link: string;
  /** Juego (con ambientación y animaciones) o actividad (más sobria, para reforzar un contenido). */
  kind: GameKind;
  title: string;
  description: string;
  /** Imagen de portada para la tarjeta del catálogo. */
  url: string;
  alt: string;
  category: GameCategory;
}

export const kinds: { id: GameKind; label: string; singular: string; hint: string }[] = [
  { id: 'game', label: 'Juegos', singular: 'Juego', hint: 'Con ambientación, puntos y animaciones' },
  {
    id: 'activity',
    label: 'Actividades',
    singular: 'Actividad',
    hint: 'Sobrias, para practicar y comprobar un contenido'
  }
];

export const categories: { id: GameCategory; kind: GameKind; label: string; hint: string }[] = [
  { id: 'questions', kind: 'game', label: 'Preguntas', hint: 'El estudiante elige la respuesta correcta' },
  { id: 'words', kind: 'game', label: 'Palabras', hint: 'El estudiante arma frases o palabras' },
  { id: 'organize', kind: 'game', label: 'Organizar', hint: 'El estudiante relaciona, clasifica u ordena' },
  { id: 'memory', kind: 'game', label: 'Memoria', hint: 'El estudiante descubre y empareja cartas' },
  { id: 'select', kind: 'activity', label: 'Selección', hint: 'El estudiante marca o elige la respuesta' },
  { id: 'complete', kind: 'activity', label: 'Completar', hint: 'El estudiante escribe la respuesta' },
  { id: 'relate', kind: 'activity', label: 'Relacionar', hint: 'El estudiante une o arrastra elementos' }
];

export const getKindLabel = (id: GameKind) => kinds.find((kind) => kind.id === id)?.label ?? '';

export const getKindSingular = (id: GameKind) => kinds.find((kind) => kind.id === id)?.singular ?? '';

export const getCategoryLabel = (id: GameCategory) => categories.find((category) => category.id === id)?.label ?? '';

export const games: Game[] = [
  {
    link: '/juegos/globos',
    kind: 'game',
    title: 'Globos de Palabras: Ordena y Aprende',
    description: 'Sumérgete en un mundo de diversión con nuestro juego de globos.',
    url: 'assets/images/imgsGames/balloons.png',
    alt: 'Globos de colores con palabras para ordenar una frase',
    category: 'words'
  },
  {
    link: '/juegos/baloncesto',
    kind: 'game',
    title: 'Encesta la Respuesta Correcta',
    description: '¡Demuestra tu puntería! Selecciona la respuesta correcta y encesta el balón en el tablero.',
    url: 'assets/images/imgsGames/basketball.png',
    alt: 'Cancha de baloncesto con opciones de respuesta',
    category: 'questions'
  },
  {
    link: '/juegos/rescate-submarino',
    kind: 'game',
    title: 'Rescate Submarino de Letras',
    description: '¡Sumérgete al fondo del mar y descubre la palabra escondida en las botellas!',
    url: 'assets/images/imgsGames/botles.png',
    alt: 'Fondo del mar con botellas que contienen letras',
    category: 'words'
  },
  {
    link: '/juegos/elige-y-gana',
    kind: 'game',
    title: 'Elige y Gana',
    description: '¡Elige bien y gana la recompensa! Selecciona la respuesta correcta y atrapa el premio.',
    url: 'assets/images/imgsGames/money.png',
    alt: 'Personaje frente a opciones de respuesta con un premio en dinero',
    category: 'questions'
  },
  {
    link: '/juegos/desafio-de-conocimiento',
    kind: 'game',
    title: 'Desafía tu Conocimiento',
    description: 'Pon a prueba lo que sabes y demuestra que puedes elegir la mejor respuesta.',
    url: 'assets/images/imgsGames/question.png',
    alt: 'Tarjeta con una pregunta y cuatro opciones de respuesta',
    category: 'questions'
  },
  {
    link: '/juegos/carrera',
    kind: 'game',
    title: 'Carrera del Conocimiento',
    description: 'Acelera tu mente, responde con precisión y llega primero a la meta.',
    url: 'assets/images/imgsGames/raceCard.png',
    alt: 'Pista de carreras con dos autos',
    category: 'questions'
  },
  {
    link: '/juegos/mision-espacial',
    kind: 'game',
    title: 'Misión Espacial',
    description: 'Prepárate para despegar, supera cada desafío y conquista el espacio con tu conocimiento.',
    url: 'assets/images/imgsGames/space.png',
    alt: 'Astronauta en el espacio con opciones de respuesta',
    category: 'questions'
  },
  {
    link: '/juegos/apuesta-inteligente',
    kind: 'game',
    title: 'Apuesta Inteligente',
    description: 'Apuesta por tu conocimiento, responde correctamente y multiplica tus puntos.',
    url: 'assets/images/imgsGames/casino.png',
    alt: 'Mesa de casino con fichas de apuesta y opciones de respuesta',
    category: 'questions'
  },
  {
    link: '/juegos/pesca',
    kind: 'game',
    title: 'Pesca Correcta',
    description: 'Observa con atención, pesca la respuesta correcta.',
    url: 'assets/images/imgsGames/fish.png',
    alt: 'Fondo del mar con peces que llevan palabras',
    category: 'words'
  },
  {
    link: '/juegos/memoria',
    kind: 'game',
    title: 'Desafío de Memoria',
    description: 'Descubre, memoriza y empareja correctamente para completar el desafío.',
    url: 'assets/images/imgsGames/memoryCard.png',
    alt: 'Cuadrícula de cartas de memoria boca abajo',
    category: 'memory'
  },
  {
    link: '/juegos/paradas-del-saber',
    kind: 'game',
    title: 'Paradas del Saber',
    description: 'Cada parada es un reto… responde correctamente y continúa tu camino hacia la victoria.',
    url: 'assets/images/imgsGames/stopCard.png',
    alt: 'Camino con paradas, cada una con una pregunta',
    category: 'questions'
  },
  {
    link: '/juegos/ruleta',
    kind: 'game',
    title: 'La Ruleta del Saber',
    description: 'Gira la ruleta, responde la pregunta que salga y suma puntos con comodines y rachas.',
    url: 'assets/images/imgsGames/roulette.png',
    alt: 'Ruleta de colores con casillas numeradas',
    category: 'questions'
  },
  {
    link: '/juegos/tablero-de-preguntas',
    kind: 'game',
    title: 'El Tablero del Saber',
    description:
      'Elige casillas de un tablero por categorías: más puntos, más difícil. ¿Te animas con la apuesta doble?',
    url: 'assets/images/imgsGames/jeopardy.png',
    alt: 'Tablero de categorías con casillas de puntos',
    category: 'questions'
  },
  {
    link: '/juegos/plinko',
    kind: 'game',
    title: 'Plinko del Saber',
    description: 'Cada acierto gana una ficha para soltar sobre los clavos: ¿hasta qué premio llegará?',
    url: 'assets/images/imgsGames/plinko.png',
    alt: 'Tablero de clavos con una ficha cayendo hacia los premios',
    category: 'questions'
  },
  {
    link: '/juegos/castillo',
    kind: 'game',
    title: 'Castillo del Saber',
    description: 'Elige el bloque con la respuesta correcta para que el héroe abra la puerta del castillo.',
    url: 'assets/images/imgsGames/castle.png',
    alt: 'Castillo con un héroe frente a la puerta y bloques con respuestas',
    category: 'questions'
  },
  {
    link: '/juegos/construye-la-respuesta',
    kind: 'game',
    title: 'Construye la Respuesta',
    description: 'Completa el modelo de piezas de colores eligiendo la pieza que encaja con la respuesta correcta.',
    url: 'assets/images/imgsGames/lego.png',
    alt: 'Modelo de piezas de colores al que le falta una pieza',
    category: 'questions'
  },
  {
    link: '/juegos/quien-quiere-ser-millonario',
    kind: 'game',
    title: 'Quién quiere ser millonario',
    description: 'Responde una pregunta tras otra y suma un millón por cada acierto.',
    url: 'assets/images/imgsGames/millions.png',
    alt: 'Pregunta con cuatro respuestas y un contador de dinero acumulado',
    category: 'questions'
  },
  {
    link: '/juegos/catapulta',
    kind: 'game',
    title: 'Catapulta del Saber',
    description: 'Cada acierto gana una piedra: elige el ángulo y la fuerza y derriba la torre enemiga.',
    url: 'assets/images/imgsGames/catapult.png',
    alt: 'Catapulta lanzando una piedra contra una torre enemiga',
    category: 'questions'
  },
  {
    link: '/juegos/cometas',
    kind: 'game',
    title: 'Cometas de Agosto',
    description: 'Cada acierto sube la cometa un peldaño; cuidado con las ráfagas de viento.',
    url: 'assets/images/imgsGames/cometa.png',
    alt: 'Cometa de colores subiendo por el cielo con una cola de lazos',
    category: 'questions'
  },
  {
    link: '/juegos/carrera-de-carriles',
    kind: 'game',
    title: 'Carrera de Carriles',
    description: 'Cada respuesta es un carril: elige el correcto y corre hacia la meta contra tres rivales.',
    url: 'assets/images/imgsGames/laneRace.png',
    alt: 'Pista con varios carriles y un coche de carreras',
    category: 'questions'
  },
  {
    link: '/juegos/loteria',
    kind: 'game',
    title: 'Lotería del Saber',
    description: 'El cantor lee una pista y tú marcas la carta correcta en tu tabla.',
    url: 'assets/images/imgsGames/loteria.png',
    alt: 'Tabla de lotería con cartas ilustradas y frijoles',
    category: 'questions'
  },
  {
    link: '/juegos/escalada',
    kind: 'game',
    title: 'Escalada de Montaña',
    description: 'Cada acierto sube un tramo del sendero; administra tus fuerzas hasta la cumbre.',
    url: 'assets/images/imgsGames/mountainClimb.png',
    alt: 'Montaña con un sendero, campamentos y una cumbre nevada',
    category: 'questions'
  },
  {
    link: '/juegos/parques',
    kind: 'game',
    title: 'Parqués del Saber',
    description: 'Cada acierto da una tirada de dados: lleva tus fichas al cielo antes que el rival.',
    url: 'assets/images/imgsGames/parques.png',
    alt: 'Tablero de parqués con fichas amarillas y rojas y dos dados',
    category: 'questions'
  },
  {
    link: '/juegos/rana',
    kind: 'game',
    title: 'Rana del Saber',
    description: 'Cada acierto da una moneda para lanzar a la mesa de rana: ¿entrará en la boca?',
    url: 'assets/images/imgsGames/rana.png',
    alt: 'Mesa de rana con la rana, el molino, el puente y la tortuga',
    category: 'questions'
  },
  {
    link: '/juegos/serpientes-y-escaleras',
    kind: 'game',
    title: 'Serpientes y Escaleras del Saber',
    description: 'Cada acierto da una tirada de dado: sube por las escaleras y esquiva las serpientes.',
    url: 'assets/images/imgsGames/snakesLadders.png',
    alt: 'Tablero de serpientes y escaleras con una ficha y un dado',
    category: 'questions'
  },
  {
    link: '/juegos/tejo',
    kind: 'game',
    title: 'Tejo del Saber',
    description: 'Cada acierto da un tejo para lanzar a la caja de arcilla: apunta al bocín y revienta la mecha.',
    url: 'assets/images/imgsGames/tejo.png',
    alt: 'Cancha de tejo con la caja de arcilla, el bocín y las mechas',
    category: 'questions'
  },
  {
    link: '/juegos/mapa-del-tesoro',
    kind: 'game',
    title: 'Mapa del Tesoro',
    description: 'Cada isla esconde una pregunta: navega por el mapa hasta encontrar el tesoro.',
    url: 'assets/images/imgsGames/treasureMap.png',
    alt: 'Mapa con islas, rutas, un barco y un cofre del tesoro',
    category: 'questions'
  },
  {
    link: '/juegos/tragamonedas',
    kind: 'game',
    title: 'Tragamonedas del Saber',
    description: 'Acierta para ganar tiradas de la máquina y busca los tres diamantes del jackpot.',
    url: 'assets/images/imgsGames/slots.png',
    alt: 'Máquina tragamonedas con tres carretes',
    category: 'questions'
  },
  {
    link: '/juegos/buscaminas',
    kind: 'game',
    title: 'Buscaminas del Saber',
    description: 'Despeja las casillas seguras respondiendo preguntas y esquiva las minas escondidas.',
    url: 'assets/images/imgsGames/minesweeper.png',
    alt: 'Campo de casillas con minas escondidas',
    category: 'questions'
  },
  {
    link: '/juegos/batalla-naval',
    kind: 'game',
    title: 'Batalla Naval del Saber',
    description: 'Cada respuesta correcta es un disparo: encuentra y hunde la flota enemiga.',
    url: 'assets/images/imgsGames/navalBattle.png',
    alt: 'Mar cuadriculado con barcos enemigos escondidos',
    category: 'questions'
  },
  {
    link: '/juegos/torre-de-bloques',
    kind: 'game',
    title: 'Torre de Bloques del Saber',
    description: 'Construye la torre colocando con la grúa un bloque por cada respuesta correcta.',
    url: 'assets/images/imgsGames/towerBlocks.png',
    alt: 'Grúa colocando un bloque sobre una torre',
    category: 'questions'
  },
  {
    link: '/juegos/escape-room',
    kind: 'game',
    title: 'Escape Room del Saber',
    description: 'Abre los candados con tus respuestas y descubre el código para escapar de la sala.',
    url: 'assets/images/imgsGames/escapeRoom.png',
    alt: 'Sala con objetos con candado y una puerta con código',
    category: 'questions'
  },
  {
    link: '/juegos/carrera-de-argollas',
    kind: 'game',
    title: 'Carrera de Argollas',
    description: 'Cada respuesta cuelga como una argolla: elige la correcta y atrápala a caballo.',
    url: 'assets/images/imgsGames/argollas.png',
    alt: 'Jinete a caballo frente a argollas colgantes',
    category: 'questions'
  },
  {
    link: '/juegos/avistamiento-de-aves',
    kind: 'game',
    title: 'Avistamiento de Aves',
    description: 'Cada acierto da una foto: apunta, enfoca y completa el álbum de aves.',
    url: 'assets/images/imgsGames/aves.png',
    alt: 'Selva con aves asomadas entre las hojas y un álbum de fotos',
    category: 'questions'
  },
  {
    link: '/juegos/bunuelos',
    kind: 'game',
    title: 'Los Buñuelos del Saber',
    description: 'Cada acierto echa una tanda a la paila: saca los buñuelos en su punto.',
    url: 'assets/images/imgsGames/bunuelos.png',
    alt: 'Paila con buñuelos dorándose sobre el fogón',
    category: 'questions'
  },
  {
    link: '/juegos/canicas',
    kind: 'game',
    title: 'Las Canicas',
    description: 'Cada acierto da un tiro: apunta, gradúa la fuerza y saca canicas del ruedo.',
    url: 'assets/images/imgsGames/canicas.png',
    alt: 'Patio con un ruedo lleno de canicas de colores',
    category: 'questions'
  },
  {
    link: '/juegos/carnaval',
    kind: 'game',
    title: 'El Carnaval',
    description: 'Cada acierto da brochazos para pintar tu carroza antes del desfile.',
    url: 'assets/images/imgsGames/carnaval.png',
    alt: 'Carroza de carnaval a medio pintar',
    category: 'questions'
  },
  {
    link: '/juegos/chiva',
    kind: 'game',
    title: 'La Chiva',
    description: 'Ordena los pasos de cada secuencia y lleva la chiva de pueblo en pueblo.',
    url: 'assets/images/imgsGames/chiva.png',
    alt: 'Chiva de colores recorriendo una carretera de montaña',
    category: 'organize'
  },
  {
    link: '/juegos/coca',
    kind: 'game',
    title: 'La Coca (Balero)',
    description: 'Cada acierto da un lanzamiento del balero: elige la jugada y encaja la bola.',
    url: 'assets/images/imgsGames/coca.png',
    alt: 'Balero de madera con la bola en el aire',
    category: 'questions'
  },
  {
    link: '/juegos/cohete',
    kind: 'game',
    title: 'El Cohete',
    description: 'Cada acierto da una pieza: arma tu cohete y lánzalo hasta la Luna.',
    url: 'assets/images/imgsGames/cohete.png',
    alt: 'Cohete en construcción junto a la torre de lanzamiento',
    category: 'questions'
  },
  {
    link: '/juegos/cosecha-cafetera',
    kind: 'game',
    title: 'Cosecha Cafetera',
    description: 'Verdadero o falso: lleva los granos maduros al canasto y deja caer los verdes.',
    url: 'assets/images/imgsGames/cosecha.png',
    alt: 'Rama de café con granos maduros y un canasto',
    category: 'questions'
  },
  {
    link: '/juegos/cuchara-y-huevo',
    kind: 'game',
    title: 'Cuchara y Huevo',
    description: 'Verdadero o falso en una carrera: llega a la meta sin tumbar el huevo.',
    url: 'assets/images/imgsGames/cuchara.png',
    alt: 'Corredor llevando un huevo en una cuchara',
    category: 'questions'
  },
  {
    link: '/juegos/domino',
    kind: 'game',
    title: 'Dominó de Conceptos',
    description: 'Une cada concepto con su definición y cierra la cadena del dominó.',
    url: 'assets/images/imgsGames/domino.png',
    alt: 'Fichas de dominó con conceptos y definiciones encadenadas',
    category: 'organize'
  },
  {
    link: '/juegos/carrera-de-encostalados',
    kind: 'game',
    title: 'Carrera de Encostalados',
    description: 'Apuesta el salto, responde y gana la carrera contra dos rivales.',
    url: 'assets/images/imgsGames/encostalados.png',
    alt: 'Corredores saltando dentro de costales',
    category: 'questions'
  },
  {
    link: '/juegos/engranajes',
    kind: 'game',
    title: 'Los Engranajes',
    description: 'Cada acierto da un engranaje: completa la cadena y pon a andar las máquinas.',
    url: 'assets/images/imgsGames/engranajes.png',
    alt: 'Máquina con engranajes de bronce encajados',
    category: 'questions'
  },
  {
    link: '/juegos/mina-de-esmeraldas',
    kind: 'game',
    title: 'La Mina de Esmeraldas',
    description: 'Cada acierto da un golpe de pica: sigue los destellos y halla las esmeraldas.',
    url: 'assets/images/imgsGames/esmeraldas.png',
    alt: 'Pared de una mina con rocas que brillan',
    category: 'questions'
  },
  {
    link: '/juegos/golosa',
    kind: 'game',
    title: 'La Golosa',
    description: 'Sube la golosa saltando solo sobre las casillas con la respuesta correcta.',
    url: 'assets/images/imgsGames/golosa.png',
    alt: 'Golosa dibujada con tiza en el piso',
    category: 'questions'
  },
  {
    link: '/juegos/hidroelectrica',
    kind: 'game',
    title: 'La Hidroeléctrica',
    description: 'Cada acierto da el mando de las compuertas: enciende los barrios sin vaciar el embalse.',
    url: 'assets/images/imgsGames/hidroelectrica.png',
    alt: 'Represa con compuertas y barrios iluminados',
    category: 'questions'
  },
  {
    link: '/juegos/salto-de-lazo',
    kind: 'game',
    title: 'Salto de Lazo',
    description: 'Cada acierto da una tanda de saltos: salta a tiempo sin tropezar.',
    url: 'assets/images/imgsGames/lazo.png',
    alt: 'Personaje saltando la cuerda en un patio',
    category: 'questions'
  },
  {
    link: '/juegos/penaltis',
    kind: 'game',
    title: 'Tanda de Penaltis',
    description: 'Cada acierto da un cobro: lee al arquero y manda el balón al fondo de la red.',
    url: 'assets/images/imgsGames/penaltis.png',
    alt: 'Arco de fútbol con el arquero listo para atajar',
    category: 'questions'
  },
  {
    link: '/juegos/plaza-de-mercado',
    kind: 'game',
    title: 'Plaza de Mercado',
    description: 'Clasifica cada producto y llévalo al puesto que le corresponde.',
    url: 'assets/images/imgsGames/plaza.png',
    alt: 'Puestos de una plaza de mercado con productos por clasificar',
    category: 'organize'
  },
  {
    link: '/juegos/puente',
    kind: 'game',
    title: 'El Puente',
    description: 'Cada acierto da una viga: construye el puente y ponlo a prueba con carga.',
    url: 'assets/images/imgsGames/puente.png',
    alt: 'Puente de cercha en construcción sobre un río',
    category: 'questions'
  },
  {
    link: '/juegos/programa-el-robot',
    kind: 'game',
    title: 'Programa el Robot',
    description: 'Cada acierto da un bloque: arma el programa para que el robot llegue a la meta.',
    url: 'assets/images/imgsGames/robot.png',
    alt: 'Robot sobre una cuadrícula con bloques de instrucciones',
    category: 'questions'
  },
  {
    link: '/juegos/rompe-la-olla',
    kind: 'game',
    title: 'Rompe la Olla',
    description: 'Marca las ollas con respuestas correctas y rómpelas todas de una vez.',
    url: 'assets/images/imgsGames/rompaOlla.png',
    alt: 'Ollas de barro colgadas en una fiesta',
    category: 'questions'
  },
  {
    link: '/juegos/rosco',
    kind: 'game',
    title: 'El Rosco',
    description: 'Lee la definición de cada letra y escribe la palabra para completar el rosco.',
    url: 'assets/images/imgsGames/rosco.png',
    alt: 'Rueda de letras de colores',
    category: 'words'
  },
  {
    link: '/juegos/sancocho',
    kind: 'game',
    title: 'El Sancocho de Río',
    description: 'Cada acierto echa un ingrediente a la olla: respeta los tiempos y cuida el fuego.',
    url: 'assets/images/imgsGames/sancocho.png',
    alt: 'Olla de sancocho sobre un fogón junto al río',
    category: 'questions'
  },
  {
    link: '/juegos/silleta',
    kind: 'game',
    title: 'La Silleta',
    description: 'Clasifica cada concepto, gana flores y arma una silleta para el desfile.',
    url: 'assets/images/imgsGames/silleta.png',
    alt: 'Silleta llena de flores de colores',
    category: 'organize'
  },
  {
    link: '/juegos/tira-y-afloja',
    kind: 'game',
    title: 'Tira y Afloja',
    description: 'Cada acierto jala la cuerda: vence al equipo rival antes de caer al barro.',
    url: 'assets/images/imgsGames/tiraAfloja.png',
    alt: 'Dos equipos tirando de una cuerda sobre un charco de barro',
    category: 'questions'
  },
  {
    link: '/juegos/trompo',
    kind: 'game',
    title: 'El Trompo',
    description: 'Cada acierto da un tiro: lanza el trompo y haz trucos mientras baila.',
    url: 'assets/images/imgsGames/trompo.png',
    alt: 'Trompo girando sobre un parche en el piso',
    category: 'questions'
  },
  {
    link: '/juegos/tuberias',
    kind: 'game',
    title: 'Tuberías del Saber',
    description: 'Cada acierto entrega un tubo: arma el acueducto y lleva el agua a la finca.',
    url: 'assets/images/imgsGames/tuberias.png',
    alt: 'Plano de tuberías que lleva agua hasta una finca',
    category: 'questions'
  },
  {
    link: '/juegos/vara-de-premios',
    kind: 'game',
    title: 'Vara de Premios',
    description: 'Trepa la vara engrasada: cada acierto sube un tramo y acerca los premios.',
    url: 'assets/images/imgsGames/varaPremios.png',
    alt: 'Vara engrasada con premios colgados en lo alto',
    category: 'questions'
  },
  {
    link: '/juegos/vuelta-en-bicicleta',
    kind: 'game',
    title: 'La Vuelta en Bicicleta',
    description: 'Cada pregunta es un tramo: administra tu energía y cruza primero la meta.',
    url: 'assets/images/imgsGames/vuelta.png',
    alt: 'Ciclistas subiendo una montaña',
    category: 'questions'
  },
  {
    link: '/juegos/yermis',
    kind: 'game',
    title: 'Yermis',
    description: 'Cada acierto da una tapa: esquiva el pelotazo y arma la torre.',
    url: 'assets/images/imgsGames/yermis.png',
    alt: 'Torre de tapas y un jugador esquivando la pelota',
    category: 'questions'
  },
  {
    link: '/juegos/carrera-de-zancos',
    kind: 'game',
    title: 'Carrera de Zancos',
    description: 'Une cada concepto con su pareja: cada acierto es un paso sobre los zancos.',
    url: 'assets/images/imgsGames/zancos.png',
    alt: 'Persona caminando en zancos por una calle',
    category: 'organize'
  },
  {
    link: '/juegos/apiario',
    kind: 'game',
    title: 'El Apiario',
    description: 'Cada acierto da una abeja: ponga cada una donde coseche más miel.',
    url: 'assets/images/imgsGames/apiario.png',
    alt: 'Panal de celdas hexagonales tapadas con signos de pregunta',
    category: 'questions'
  },
  {
    link: '/juegos/tiro-con-arco',
    kind: 'game',
    title: 'Tiro con Arco',
    description: 'Responda con una flecha: apunte, tense el arco y dé en el objetivo correcto.',
    url: 'assets/images/imgsGames/arco.png',
    alt: 'Campo de tiro con arco, objetivos con letras y una bandera al viento',
    category: 'questions'
  },
  {
    link: '/juegos/buceo-en-providencia',
    kind: 'game',
    title: 'Buceo en Providencia',
    description: 'Cada acierto llena el tanque: baje, fotografíe especies y vuelva al bote.',
    url: 'assets/images/imgsGames/buceo.png',
    alt: 'Bote sobre el mar de Providencia con cinco niveles de profundidad',
    category: 'questions'
  },
  {
    link: '/juegos/parque-eolico',
    kind: 'game',
    title: 'Parque Eólico en La Guajira',
    description: 'Cada acierto da un aerogenerador: ubíquelo donde produzca más energía.',
    url: 'assets/images/imgsGames/eolico.png',
    alt: 'Mapa en cuadrícula de La Guajira con rancherías, un jagüey y flamencos',
    category: 'questions'
  },
  {
    link: '/juegos/guardianes-de-la-red',
    kind: 'game',
    title: 'Guardianes de la Red',
    description: 'Cada acierto da una defensa: proteja el servidor de virus, gusanos y troyanos.',
    url: 'assets/images/imgsGames/guardianes.png',
    alt: 'Camino desde internet hasta un servidor, con casillas para las defensas',
    category: 'questions'
  },
  {
    link: '/juegos/laboratorio',
    kind: 'game',
    title: 'El Laboratorio',
    description: 'Cada acierto da un vertido: llene el matraz justo hasta la marca.',
    url: 'assets/images/imgsGames/laboratorio.png',
    alt: 'Matraz de laboratorio con una marca de meta',
    category: 'questions'
  },
  {
    link: '/juegos/rio-magdalena',
    kind: 'game',
    title: 'Por el Río Magdalena',
    description: 'Cada acierto abre un tramo: escoja el brazo del río y lleve la carga al puerto.',
    url: 'assets/images/imgsGames/magdalena.png',
    alt: 'Barco en el río Magdalena frente a un tramo cubierto de niebla',
    category: 'questions'
  },
  {
    link: '/juegos/metrocable',
    kind: 'game',
    title: 'El Metrocable',
    description: 'Cada acierto construye un tramo: ubique la torre para que la cabina pase.',
    url: 'assets/images/imgsGames/metrocable.png',
    alt: 'Ladera con la estación base y tres sitios para la torre del metrocable',
    category: 'questions'
  },
  {
    link: '/juegos/parapente',
    kind: 'game',
    title: 'Parapente en Roldanillo',
    description: 'Vuele sobre el valle y aterrice en la zona de la respuesta correcta.',
    url: 'assets/images/imgsGames/parapente.png',
    alt: 'Parapente sobre un valle con térmicas y tres zonas de aterrizaje',
    category: 'questions'
  },
  {
    link: '/juegos/pinball',
    kind: 'game',
    title: 'El Pinball',
    description: 'Lance la bola con la fuerza justa y golpee el objetivo de la respuesta.',
    url: 'assets/images/imgsGames/pinball.png',
    alt: 'Mesa de pinball con objetivos marcados con letras',
    category: 'questions'
  },
  {
    link: '/juegos/tuneladora',
    kind: 'game',
    title: 'La Tuneladora',
    description: 'Cada acierto excava un tramo: esquive la roca y el agua hasta la salida.',
    url: 'assets/images/imgsGames/tuneladora.png',
    alt: 'Corte de una montaña con la tuneladora en la entrada',
    category: 'questions'
  },
  {
    link: '/actividades/seleccion-unica',
    kind: 'activity',
    title: 'Selección única',
    description: 'Elige la única respuesta correcta entre varias opciones.',
    url: 'assets/images/imgsGames/activityRadio.png',
    alt: 'Pregunta con opciones de selección única',
    category: 'select'
  },
  {
    link: '/actividades/seleccion-multiple',
    kind: 'activity',
    title: 'Selección múltiple',
    description: 'Marca todas las opciones que son correctas.',
    url: 'assets/images/imgsGames/activityCheckbox.png',
    alt: 'Pregunta con casillas de selección múltiple',
    category: 'select'
  },
  {
    link: '/actividades/verdadero-o-falso',
    kind: 'activity',
    title: 'Verdadero o falso',
    description: 'Decide si cada enunciado es verdadero o falso.',
    url: 'assets/images/imgsGames/activityTrueFalse.png',
    alt: 'Enunciados con botones de verdadero y falso',
    category: 'select'
  },
  {
    link: '/actividades/verdadero-o-falso-con-retroalimentacion',
    kind: 'activity',
    title: 'Verdadero o falso con retroalimentación',
    description: 'Responde cada enunciado y recibe una explicación al instante.',
    url: 'assets/images/imgsGames/activityTableTrueFalse.png',
    alt: 'Tabla de enunciados con explicación de cada respuesta',
    category: 'select'
  },
  {
    link: '/actividades/listas-desplegables',
    kind: 'activity',
    title: 'Listas desplegables',
    description: 'Elige en cada lista el concepto que corresponde.',
    url: 'assets/images/imgsGames/activitySelect.png',
    alt: 'Frases con listas desplegables para elegir el concepto',
    category: 'select'
  },
  {
    link: '/actividades/completar-con-texto',
    kind: 'activity',
    title: 'Completar con texto',
    description: 'Escribe la respuesta correcta en cada campo.',
    url: 'assets/images/imgsGames/activityInput.png',
    alt: 'Frase con campos de texto para completar',
    category: 'complete'
  },
  {
    link: '/actividades/crucigrama',
    kind: 'activity',
    title: 'Crucigrama',
    description: 'Resuelve las pistas y completa el crucigrama.',
    url: 'assets/images/imgsGames/activityCrossword.png',
    alt: 'Crucigrama con pistas horizontales y verticales',
    category: 'complete'
  },
  {
    link: '/actividades/arrastrar-y-soltar',
    kind: 'activity',
    title: 'Arrastrar y soltar',
    description: 'Arrastra cada elemento al lugar que le corresponde.',
    url: 'assets/images/imgsGames/activityDnd.png',
    alt: 'Elementos para arrastrar hasta su descripción',
    category: 'relate'
  },
  {
    link: '/actividades/vincular-conceptos',
    kind: 'activity',
    title: 'Vincular conceptos',
    description: 'Une cada concepto con su definición.',
    url: 'assets/images/imgsGames/activityRelationConcept.png',
    alt: 'Tarjetas de conceptos y definiciones para vincular',
    category: 'relate'
  },
  {
    link: '/actividades/parejas-con-listas',
    kind: 'activity',
    title: 'Parejas con listas',
    description: 'Forma cada pareja eligiendo en dos listas.',
    url: 'assets/images/imgsGames/activitySelectGroup.png',
    alt: 'Dos columnas de listas para formar parejas',
    category: 'relate'
  },
  {
    link: '/actividades/conexiones-logicas',
    kind: 'activity',
    title: 'Conexiones Lógicas',
    description: 'Cada elemento tiene su complemento… ¿podrás encontrar todas las conexiones correctas?',
    url: 'assets/images/imgsGames/PairLogicItems.png',
    alt: 'Imágenes de animales y los textos que deben relacionarse',
    category: 'relate'
  }
];

export const getGame = (link: string) => games.find((game) => game.link === link);
