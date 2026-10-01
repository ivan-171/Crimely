// Bramblewick bundled build — works via file:// and https://
const GAME_VERSION = '1.1.1';
const SAVE_KEY = 'bramblewick_mysteries_save_v1';
const CASE_SEED_VERSION = '1.0.0';

function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
function int(rng, min, max) { return Math.floor(rng() * (max - min + 1)) + min; }
function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function sample(rng, arr, n) { return shuffle(rng, arr).slice(0, n); }
function titleCase(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

const FIRST_NAMES = [
  'Ada','Alba','Amelia','Arthur','Bea','Benedict','Clara','Cora','Daisy','Edgar','Edith','Eleanor','Elsie','Felix','Florence','Freddie','Grace','Harriet','Hazel','Hugo','Iris','Ivy','Jasper','June','Kit','Leo','Lily','Luca','Mabel','Mara','Milo','Nora','Oliver','Opal','Oscar','Penny','Percy','Poppy','Rose','Rowan','Ruby','Sam','Theo','Vera','Violet','Walter','Winnie','Zoe'
];
const LAST_NAMES = [
  'Alder','Bell','Briar','Cobb','Dove','Everly','Finch','Fox','Graves','Green','Hawthorne','Holloway','Keen','Lake','Marsh','Mills','Moon','Morrow','North','Page','Pike','Quill','Reed','Rosewood','Sage','Snow','Stone','Thorne','Vale','Wells','West','Wilde','Willow','Wood','Wren','Yarrow'
];
const ROLES = [
  'bibliotecaria','panadero','jardinera','relojero','cartero','pintora','maestra','anticuario','violinista','florista','cocinera','fotógrafo','librera','sombrerera','guardabosques','periodista','ceramista','barista','costurera','boticario','conserje','historiadora','apicultora','ebanista','pastelera','músico','veterinaria','archivero','ilustradora','guía local','tendera','restauradora'
];
const PERSONALITIES = ['metódica','impulsivo','reservada','encantador','curiosa','competitiva','sereno','despistada','perfeccionista','sociable','prudente','dramática','observador','tozuda','amable','ambicioso'];
const ACCESS = ['llave maestra','pase del ayuntamiento','llave de servicio','credencial del museo','código del almacén','permiso de archivo','llave del invernadero','pase de mantenimiento','llave de la estación','tarjeta del hotel'];
const ITEMS = ['paraguas rojo','guantes verdes','cuaderno azul','broche de plata','bufanda amarilla','linterna pequeña','cámara antigua','termo de té','cesta de mimbre','reloj de bolsillo','bolsa de tela','sombrero marrón','pluma estilográfica','caja de cerillas','llavero de gato','pañuelo violeta'];
const TRACES = ['polen de lavanda','harina fina','barro rojizo','pintura azul','hilo dorado','serrín de roble','ceniza de chimenea','tiza blanca','hojas de helecho','purpurina plateada','cera de vela','arena húmeda'];
const LOCATIONS = ['Biblioteca','Jardín de Invierno','Café Bellota','Estación','Museo Local','Invernadero','Ayuntamiento','Tienda de Antigüedades','Plaza del Reloj','Panadería','Casa del Lago','Galería','Archivo Municipal','Hotel Mirlo','Taller del Relojero','Mercado Cubierto','Teatro','Puente Viejo','Parque de los Sauces','Salón de Té'];
const MOTIVES = ['ocultar una deuda','evitar que saliera a la luz un secreto','ganar un concurso local','recuperar algo que consideraba suyo','impedir una venta','proteger a una amistad','evitar una sanción','conseguir dinero rápido','cubrir un error profesional','quedarse con un puesto codiciado','vengarse por una humillación','evitar que cancelaran un proyecto'];
const METHODS = ['una llave copiada','un acceso de servicio','una nota falsa','un cambio de etiquetas','una distracción durante el evento','un escondite preparado','una coartada fabricada','un intercambio de paquetes','un corte de luz oportuno','una puerta dejada sin cerrar'];

const METHOD_EVIDENCE = {
  'una llave copiada':'La cerradura no fue forzada, pero el cilindro conserva microarañazos recientes compatibles con una copia imperfecta de la llave.',
  'un acceso de servicio':'La entrada principal no se utilizó. Un registro secundario confirma movimiento por una zona reservada al personal.',
  'una nota falsa':'La vigilancia se interrumpió por una instrucción escrita que parecía oficial, aunque el papel y la firma no corresponden al remitente real.',
  'un cambio de etiquetas':'Los cierres originales permanecen intactos. Lo único manipulado antes del incidente fueron las identificaciones adheridas a los objetos.',
  'una distracción durante el evento':'Durante menos de dos minutos todas las miradas se apartaron del lugar por un incidente menor provocado justo al lado.',
  'un escondite preparado':'Se encontró un hueco discreto acondicionado de antemano, con señales de que alguien había comprobado su tamaño antes del incidente.',
  'una coartada fabricada':'Un recibo que parecía situar a alguien lejos de la escena fue emitido a una hora distinta de la que figura impresa.',
  'un intercambio de paquetes':'Dos envoltorios de peso parecido muestran cierres abiertos y rehechos en direcciones opuestas, como si sus contenidos hubieran cambiado de lugar.',
  'un corte de luz oportuno':'El cuadro eléctrico no falló: una palanca fue bajada manualmente y vuelta a subir pocos minutos después.',
  'una puerta dejada sin cerrar':'El pestillo funciona correctamente, pero quedó colocado deliberadamente en una posición que impedía que la puerta cerrara del todo.'
};

const MOTIVE_EVIDENCE = {
  'ocultar una deuda':'Entre los documentos relacionados con el caso apareció un aviso de pago urgente que debía hacerse efectivo en pocos días.',
  'evitar que saliera a la luz un secreto':'Una nota privada advierte que cierta información comprometida sería revelada si el asunto seguía adelante.',
  'ganar un concurso local':'El resultado del certamen afectaba directamente a una persona que llevaba semanas preparando su candidatura y temía quedar fuera.',
  'recuperar algo que consideraba suyo':'Una carta antigua insiste en que el objeto o derecho en disputa “siempre debió volver a nuestra familia”.',
  'impedir una venta':'Había un contrato preparado para transferir aquello relacionado con el caso a un nuevo propietario esa misma semana.',
  'proteger a una amistad':'Un mensaje reciente promete asumir riesgos con tal de evitar que una amistad cercana cargue con las consecuencias.',
  'evitar una sanción':'Un expediente abierto podía terminar en una multa o medida disciplinaria si se confirmaban determinados hechos.',
  'conseguir dinero rápido':'Apareció una oferta de compra inmediata y en efectivo por algo relacionado con el incidente.',
  'cubrir un error profesional':'Un informe interno muestra un fallo de trabajo que habría quedado expuesto en cuanto se revisara el asunto.',
  'quedarse con un puesto codiciado':'La decisión pendiente sobre un puesto muy deseado podía cambiar si una de las personas implicadas quedaba desacreditada.',
  'vengarse por una humillación':'Varios testigos recuerdan una discusión pública reciente que terminó con una burla especialmente dolorosa.',
  'evitar que cancelaran un proyecto':'La desaparición o manipulación beneficiaba directamente a un proyecto amenazado con ser suspendido al día siguiente.'
};

const CASE_TEMPLATES = [
  { id:'necklace', kind:'Robo', title:'El collar desaparecido', object:'un collar de zafiros', intro:'Durante una recepción tranquila, una pieza prestada desapareció de una vitrina cerrada.', scenePool:['Museo Local','Hotel Mirlo','Galería'], stakes:'La pieza debe recuperarse antes de que llegue la aseguradora.' },
  { id:'recipe', kind:'Sabotaje', title:'La receta cambiada', object:'la receta del concurso', intro:'La receta favorita del pueblo apareció alterada justo antes de la final gastronómica.', scenePool:['Panadería','Mercado Cubierto','Café Bellota'], stakes:'Si no se descubre quién la cambió, el concurso tendrá que cancelarse.' },
  { id:'letter', kind:'Falsificación', title:'La carta imposible', object:'una carta histórica', intro:'Una carta recién hallada podría reescribir la historia local, pero alguien parece haberla falsificado.', scenePool:['Archivo Municipal','Biblioteca','Museo Local'], stakes:'El ayuntamiento necesita una respuesta antes de exhibirla.' },
  { id:'parcel', kind:'Intercambio', title:'El paquete equivocado', object:'un paquete sellado', intro:'Un paquete importante cambió de manos durante una mañana caótica en la estación.', scenePool:['Estación','Hotel Mirlo','Mercado Cubierto'], stakes:'Dentro hay algo que debe llegar hoy a su destinatario.' },
  { id:'painting', kind:'Daños', title:'El cuadro arruinado', object:'un cuadro recién restaurado', intro:'Una obra preparada para la inauguración apareció manchada horas antes de abrir la exposición.', scenePool:['Galería','Museo Local','Taller del Relojero'], stakes:'La exposición abre esta noche.' },
  { id:'trophy', kind:'Robo', title:'El trofeo de otoño', object:'el trofeo del festival', intro:'El trofeo del festival desapareció de la sala de actos cuando todos estaban ocupados con los preparativos.', scenePool:['Ayuntamiento','Teatro','Plaza del Reloj'], stakes:'La ceremonia empieza en unas horas.' },
  { id:'garden', kind:'Sabotaje', title:'Las rosas cortadas', object:'las rosas del concurso', intro:'La colección favorita del jurado amaneció arruinada justo antes de la visita oficial.', scenePool:['Jardín de Invierno','Invernadero','Parque de los Sauces'], stakes:'El concurso floral depende de encontrar al responsable.' },
  { id:'clock', kind:'Sabotaje', title:'El reloj detenido', object:'el mecanismo del reloj', intro:'El gran reloj de la plaza se detuvo exactamente antes de un acto importante. No fue una avería.', scenePool:['Plaza del Reloj','Taller del Relojero','Ayuntamiento'], stakes:'Sin el reloj, el evento no puede comenzar con normalidad.' },
  { id:'book', kind:'Desaparición', title:'El manuscrito perdido', object:'un manuscrito único', intro:'Un manuscrito reservado desapareció de una sala en la que solo entraron unas pocas personas.', scenePool:['Biblioteca','Archivo Municipal','Casa del Lago'], stakes:'La autora llega mañana para consultarlo.' },
  { id:'cat', kind:'Desaparición', title:'El gato del hotel', object:'el gato residente', intro:'El célebre gato del hotel desapareció durante una jornada llena de huéspedes y recados.', scenePool:['Hotel Mirlo','Parque de los Sauces','Estación'], stakes:'Todo Bramblewick está preguntando por él.' },
  { id:'tea', kind:'Manipulación', title:'La mezcla de té cambiada', object:'una mezcla exclusiva', intro:'La mezcla especial del salón de té fue sustituida por otra justo antes de una degustación.', scenePool:['Salón de Té','Mercado Cubierto','Jardín de Invierno'], stakes:'La degustación es esta tarde.' },
  { id:'bell', kind:'Robo', title:'La campana de plata', object:'una campana ceremonial', intro:'La pequeña campana que abre el festival ha desaparecido de un armario cerrado.', scenePool:['Ayuntamiento','Teatro','Plaza del Reloj'], stakes:'Sin ella no puede comenzar la ceremonia.' },
  { id:'prize', kind:'Fraude', title:'El sobre del jurado', object:'las puntuaciones del jurado', intro:'Alguien sustituyó el sobre con las puntuaciones antes de anunciar el resultado.', scenePool:['Teatro','Ayuntamiento','Galería'], stakes:'El resultado del certamen está en duda.' },
  { id:'map', kind:'Robo', title:'El mapa del fundador', object:'un mapa antiguo', intro:'Un mapa del fundador de Bramblewick desapareció durante una visita privada.', scenePool:['Museo Local','Biblioteca','Casa del Lago'], stakes:'Puede contener la localización de una pieza histórica.' },
  { id:'pastry', kind:'Sabotaje', title:'Los pasteles salados', object:'la bandeja del concurso', intro:'La bandeja estrella del concurso fue alterada con sal minutos antes de presentarla.', scenePool:['Panadería','Café Bellota','Mercado Cubierto'], stakes:'La pastelera necesita limpiar su nombre.' },
  { id:'lanterns', kind:'Sabotaje', title:'Las linternas apagadas', object:'las linternas del desfile', intro:'Alguien manipuló las linternas preparadas para el desfile nocturno y varias dejaron de funcionar.', scenePool:['Plaza del Reloj','Teatro','Ayuntamiento'], stakes:'El desfile empieza al caer la tarde.' },
  { id:'photo', kind:'Falsificación', title:'La fotografía retocada', object:'una fotografía histórica', intro:'Una fotografía presentada como prueba de un viejo suceso contiene una alteración deliberada.', scenePool:['Galería','Archivo Municipal','Museo Local'], stakes:'La imagen iba a publicarse en el periódico local.' },
  { id:'seeds', kind:'Robo', title:'Las semillas premiadas', object:'un sobre de semillas raras', intro:'Un sobre con semillas de concurso desapareció del invernadero sin forzar ninguna puerta.', scenePool:['Invernadero','Jardín de Invierno','Mercado Cubierto'], stakes:'La siembra debe hacerse esta misma semana.' },
  { id:'violin', kind:'Sabotaje', title:'La cuerda cortada', object:'un violín de concierto', intro:'Una cuerda fue cortada a propósito poco antes del recital del pueblo.', scenePool:['Teatro','Hotel Mirlo','Casa del Lago'], stakes:'El recital empieza en pocas horas.' },
  { id:'raffle', kind:'Fraude', title:'La papeleta duplicada', object:'la papeleta ganadora', intro:'Han aparecido dos papeletas con el mismo número ganador en la rifa benéfica.', scenePool:['Ayuntamiento','Mercado Cubierto','Plaza del Reloj'], stakes:'El premio no puede entregarse hasta aclararlo.' },
  { id:'keys', kind:'Desaparición', title:'El manojo de llaves', object:'las llaves de servicio', intro:'El manojo que abre varias dependencias públicas desapareció durante el cambio de turno.', scenePool:['Ayuntamiento','Hotel Mirlo','Museo Local'], stakes:'Varias salas deben abrir antes del siguiente evento.' },
  { id:'bookplate', kind:'Intercambio', title:'El libro cambiado', object:'una primera edición', intro:'Una primera edición fue sustituida por una copia casi idéntica en una estantería cerrada.', scenePool:['Biblioteca','Tienda de Antigüedades','Casa del Lago'], stakes:'La propietaria viene mañana a recogerla.' },
  { id:'honey', kind:'Manipulación', title:'La miel etiquetada', object:'los tarros del concurso', intro:'Alguien cambió las etiquetas de varios tarros antes de que llegara el jurado.', scenePool:['Mercado Cubierto','Café Bellota','Ayuntamiento'], stakes:'La apicultora exige que se repita la clasificación.' },
  { id:'timetable', kind:'Falsificación', title:'El horario alterado', object:'el horario de trenes', intro:'Un horario impreso fue modificado y provocó que varias personas llegaran al andén equivocado.', scenePool:['Estación','Hotel Mirlo','Café Bellota'], stakes:'Hay que saber si fue una broma o algo intencionado.' },
  { id:'mural', kind:'Daños', title:'El mural borrado', object:'el mural del festival', intro:'Una parte importante del mural comunitario apareció cubierta justo antes de su presentación.', scenePool:['Plaza del Reloj','Galería','Teatro'], stakes:'La inauguración es esta tarde.' },
  { id:'medal', kind:'Robo', title:'La medalla del fundador', object:'una medalla conmemorativa', intro:'La medalla que preside la ceremonia anual desapareció de su caja.', scenePool:['Museo Local','Ayuntamiento','Archivo Municipal'], stakes:'La ceremonia no puede celebrarse sin ella.' },
  { id:'menu', kind:'Intercambio', title:'El menú secreto', object:'el menú de degustación', intro:'Las hojas con el menú final fueron sustituidas por una versión antigua justo antes de abrir puertas.', scenePool:['Café Bellota','Hotel Mirlo','Salón de Té'], stakes:'El equipo necesita recuperar la versión correcta.' },
  { id:'umbrella', kind:'Desaparición', title:'El paraguas de la alcaldesa', object:'un paraguas antiguo', intro:'Un paraguas muy reconocible desapareció durante una tarde de lluvia y reuniones.', scenePool:['Ayuntamiento','Café Bellota','Estación'], stakes:'No vale mucho dinero, pero tiene un enorme valor sentimental.' },
  { id:'chess', kind:'Sabotaje', title:'La pieza de ajedrez', object:'la reina del tablero', intro:'La pieza principal del tablero ceremonial fue reemplazada por una imitación ligera.', scenePool:['Hotel Mirlo','Biblioteca','Salón de Té'], stakes:'La partida de exhibición empieza pronto.' },
  { id:'bellrope', kind:'Daños', title:'La cuerda de la campana', object:'la cuerda ceremonial', intro:'La cuerda apareció cortada con precisión durante los preparativos de la fiesta.', scenePool:['Plaza del Reloj','Ayuntamiento','Teatro'], stakes:'La campana marca oficialmente el inicio de las fiestas.' },
  { id:'ink', kind:'Manipulación', title:'La tinta equivocada', object:'el tintero de firmas', intro:'El tintero preparado para una firma oficial fue sustituido por uno de tinta borrable.', scenePool:['Ayuntamiento','Archivo Municipal','Hotel Mirlo'], stakes:'El documento debe firmarse hoy.' },
  { id:'ticket', kind:'Fraude', title:'La entrada número 27', object:'una entrada duplicada', intro:'Dos visitantes han llegado con entradas auténticas que comparten exactamente el mismo número.', scenePool:['Teatro','Museo Local','Galería'], stakes:'Solo uno de los registros puede ser correcto.' },
  { id:'scarf', kind:'Desaparición', title:'La bufanda del escenario', object:'una bufanda de vestuario', intro:'Una pieza esencial del vestuario desapareció entre el ensayo y la función.', scenePool:['Teatro','Hotel Mirlo','Tienda de Antigüedades'], stakes:'La función empieza esta noche.' },
  { id:'stamp', kind:'Robo', title:'El sello municipal', object:'el sello del ayuntamiento', intro:'El sello usado para validar documentos desapareció de un cajón que debía permanecer cerrado.', scenePool:['Ayuntamiento','Archivo Municipal','Biblioteca'], stakes:'Sin él no puede tramitarse una autorización urgente.' },
  { id:'mapleaves', kind:'Sabotaje', title:'Las hojas del herbario', object:'un herbario centenario', intro:'Varias páginas del herbario fueron reordenadas y una muestra importante terminó dañada.', scenePool:['Biblioteca','Invernadero','Archivo Municipal'], stakes:'La colección iba a ser fotografiada mañana.' },
  { id:'phonograph', kind:'Daños', title:'El disco rayado', object:'una grabación histórica', intro:'La única copia reproducible de una grabación local apareció rayada de forma intencionada.', scenePool:['Museo Local','Tienda de Antigüedades','Casa del Lago'], stakes:'Iba a escucharse por primera vez en décadas.' },
  { id:'flowers', kind:'Intercambio', title:'El ramo equivocado', object:'el ramo de ceremonia', intro:'El ramo preparado para una ceremonia fue cambiado por otro casi idéntico con flores distintas.', scenePool:['Jardín de Invierno','Hotel Mirlo','Ayuntamiento'], stakes:'La persona que lo encargó insiste en recuperar el original.' },
  { id:'notebook', kind:'Desaparición', title:'El cuaderno de campo', object:'un cuaderno de investigación', intro:'Un cuaderno lleno de observaciones desapareció después de una charla pública.', scenePool:['Biblioteca','Parque de los Sauces','Casa del Lago'], stakes:'Contiene meses de trabajo que no están copiados en ningún sitio.' },
  { id:'cake', kind:'Sabotaje', title:'La tarta inclinada', object:'la tarta del festival', intro:'La estructura interna de la tarta fue manipulada para que cediera al moverla.', scenePool:['Panadería','Hotel Mirlo','Mercado Cubierto'], stakes:'La presentación es en menos de una hora.' },
  { id:'poster', kind:'Falsificación', title:'El cartel falso', object:'el cartel del festival', intro:'Un cartel con una hora equivocada apareció pegado por todo el centro del pueblo.', scenePool:['Plaza del Reloj','Estación','Mercado Cubierto'], stakes:'Si no se aclara rápido, media ciudad llegará tarde.' },
  { id:'coin', kind:'Intercambio', title:'La moneda sustituida', object:'una moneda antigua', intro:'Una moneda de una colección privada fue cambiada por una réplica muy convincente.', scenePool:['Tienda de Antigüedades','Museo Local','Hotel Mirlo'], stakes:'El dueño ha pedido una investigación discreta.' },
  { id:'blueprint', kind:'Robo', title:'Los planos del puente', object:'unos planos antiguos', intro:'Un juego de planos desapareció del archivo antes de una revisión de conservación.', scenePool:['Archivo Municipal','Ayuntamiento','Puente Viejo'], stakes:'Los ingenieros los necesitan mañana por la mañana.' },
  { id:'tea-cup', kind:'Daños', title:'La taza agrietada', object:'una taza de porcelana', intro:'Una pieza de porcelana expuesta apareció agrietada tras una visita privada.', scenePool:['Salón de Té','Tienda de Antigüedades','Museo Local'], stakes:'La dueña quiere saber si fue accidente o sabotaje.' },
  { id:'ledger', kind:'Falsificación', title:'El libro de cuentas', object:'un libro de cuentas', intro:'Varias cifras fueron modificadas a mano en un registro comercial del mercado.', scenePool:['Mercado Cubierto','Ayuntamiento','Café Bellota'], stakes:'El cierre de cuentas depende de saber quién hizo los cambios.' },
  { id:'ribbon', kind:'Fraude', title:'La cinta ganadora', object:'la cinta del primer premio', intro:'La cinta del primer premio apareció antes de tiempo en un lugar donde nadie debía tener acceso.', scenePool:['Jardín de Invierno','Ayuntamiento','Mercado Cubierto'], stakes:'El jurado teme que alguien conociera el resultado.' }
];

const DECOR = [
  { id:'plant', name:'Monstera del despacho', price:120, icon:'🪴', perk:'Decoración' },
  { id:'catbed', name:'Cama para gato', price:180, icon:'🐈', perk:'Decoración' },
  { id:'lamp', name:'Lámpara de investigador', price:220, icon:'🛋️', perk:'Decoración' },
  { id:'bookcase', name:'Biblioteca de roble', price:320, icon:'📚', perk:'Decoración' },
  { id:'teaset', name:'Juego de té', price:150, icon:'🫖', perk:'Decoración' },
  { id:'rug', name:'Alfombra de lupa', price:260, icon:'🔎', perk:'Decoración' },
  { id:'typewriter', name:'Máquina de escribir', price:400, icon:'⌨️', perk:'Decoración' },
  { id:'window', name:'Ventana con lluvia', price:500, icon:'🌧️', perk:'Tema visual' },
  { id:'fireplace', name:'Chimenea pequeña', price:600, icon:'🔥', perk:'Tema visual' },
  { id:'clock', name:'Reloj de pared', price:340, icon:'🕰️', perk:'Decoración' }
];

function getDecorCatalog() { return DECOR.map(x => ({...x})); }

function defaultSave() {
  return {
    version: GAME_VERSION,
    createdAt: Date.now(),
    coins: 100,
    reputation: 0,
    solved: 0,
    perfect: 0,
    wrongAccusations: 0,
    dailySolved: {},
    endlessCounter: 1,
    ownedDecor: [],
    equippedDecor: [],
    achievements: {},
    activeCase: null,
    settings: { reducedMotion: false, sound: false },
    statsByKind: {}
  };
}

function normalizeSave(save) {
  const base = defaultSave();
  if (!save || typeof save !== 'object') return base;
  const merged = { ...base, ...save };
  merged.dailySolved = { ...base.dailySolved, ...(save.dailySolved || {}) };
  merged.achievements = { ...base.achievements, ...(save.achievements || {}) };
  merged.settings = { ...base.settings, ...(save.settings || {}) };
  merged.statsByKind = { ...base.statsByKind, ...(save.statsByKind || {}) };
  merged.ownedDecor = Array.isArray(save.ownedDecor) ? save.ownedDecor : [];
  merged.equippedDecor = Array.isArray(save.equippedDecor) ? save.equippedDecor : [];
  merged.version = GAME_VERSION;
  if (merged.activeCase?.caseData && (!Array.isArray(merged.activeCase.caseData.methodOptions) || !Array.isArray(merged.activeCase.caseData.motiveOptions))) {
    const oldCase = merged.activeCase.caseData;
    const rebuilt = generateCase(oldCase.seed, oldCase.mode || 'standard', {isDaily:!!oldCase.isDaily,dateKey:oldCase.dateKey || null});
    const validClueIds = new Set(rebuilt.clues.map(c=>c.id));
    merged.activeCase = {
      ...merged.activeCase,
      caseData: rebuilt,
      revealed: Array.isArray(merged.activeCase.revealed) ? merged.activeCase.revealed.filter(id=>validClueIds.has(id)) : [],
      interviewed: Array.isArray(merged.activeCase.interviewed) ? merged.activeCase.interviewed : [],
      marks: merged.activeCase.marks && typeof merged.activeCase.marks==='object' ? merged.activeCase.marks : {}
    };
  }
  return merged;
}

function dateKeyLocal(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth()+1).padStart(2,'0');
  const d = String(date.getDate()).padStart(2,'0');
  return `${y}-${m}-${d}`;
}

function dailySeed(dateKey) { return hashString(`bramblewick|daily|${CASE_SEED_VERSION}|${dateKey}`); }
function endlessSeed(counter, mode='standard') { return hashString(`bramblewick|endless|${CASE_SEED_VERSION}|${mode}|${counter}`); }

function buildSuspects(rng, count, scene, culpritIndex, times) {
  const firsts = sample(rng, FIRST_NAMES, count);
  const lasts = sample(rng, LAST_NAMES, count);
  const roles = sample(rng, ROLES, count);
  const personalities = sample(rng, PERSONALITIES, count);
  const items = sample(rng, ITEMS, count);
  const accesses = sample(rng, ACCESS, Math.min(Math.max(2, Math.ceil(count/2)), ACCESS.length));
  const tracePool = sample(rng, TRACES, Math.min(Math.max(2, Math.ceil(count/2)), TRACES.length));
  const accessAssignments = shuffle(rng, Array.from({length:count},(_,i)=>accesses[i % accesses.length]));
  const traceAssignments = shuffle(rng, Array.from({length:count},(_,i)=>tracePool[i % tracePool.length]));
  const allLocs = sample(rng, LOCATIONS.filter(l=>l!==scene), Math.max(7, count+1));

  const suspects = [];
  for (let i=0; i<count; i++) {
    const route = {};
    for (let t=0; t<times.length; t++) route[times[t]] = pick(rng, allLocs);
    suspects.push({
      id:`s${i}`,
      name:`${firsts[i]} ${lasts[i]}`,
      role:roles[i],
      personality:personalities[i],
      item:items[i],
      access:accessAssignments[i],
      trace:traceAssignments[i],
      route,
      motiveStrength:int(rng,1,3),
      relation:pick(rng,['amistad antigua','rivalidad reciente','relación profesional','vecindad cordial','desacuerdo pendiente','favor personal','conocidos del pueblo'])
    });
  }

  // Ensure the culprit is present at the crime scene at the central crime time.
  const crimeTime = times[Math.floor(times.length/2)];
  suspects[culpritIndex].route[crimeTime] = scene;

  // Add at least two plausible suspects at the scene so location alone never solves it.
  const innocentIndexes = suspects.map((_,i)=>i).filter(i=>i!==culpritIndex);
  const decoys = shuffle(rng, innocentIndexes).slice(0, Math.min(2,count-1));
  for (const i of decoys) suspects[i].route[crimeTime] = scene;

  // Every other verified sighting also has a plausible decoy. No single route clue should identify the culprit.
  for (const t of times) {
    if (t===crimeTime) continue;
    const i = pick(rng, innocentIndexes);
    suspects[i].route[t] = suspects[culpritIndex].route[t];
  }

  return suspects;
}

function predicateCandidates(suspects, pred) {
  return suspects.filter(s => pred.test(s)).map(s => s.id);
}

function makePredicatePool(caseData, culprit, suspects, rng) {
  const { scene, crimeTime } = caseData;
  const pool = [];
  const add = (key, label, text, test, weight=1) => pool.push({key,label,text,test,weight});

  add('scene','Ubicación',`La persona responsable estuvo en **${scene}** a las **${crimeTime}**.`, s => s.route[crimeTime] === scene, 3);

  const beforeTimes = Object.keys(culprit.route).filter(t=>t<crimeTime);
  const afterTimes = Object.keys(culprit.route).filter(t=>t>crimeTime);
  if (beforeTimes.length) {
    const t = pick(rng,beforeTimes); const loc = culprit.route[t];
    add(`route-${t}`,'Recorrido',`Un testigo fiable vio a la persona responsable cerca de **${loc}** a las **${t}**.`, s=>s.route[t]===loc, 2);
  }
  if (afterTimes.length) {
    const t = pick(rng,afterTimes); const loc = culprit.route[t];
    add(`route-${t}`,'Recorrido',`Poco después, la persona responsable pasó por **${loc}** alrededor de las **${t}**.`, s=>s.route[t]===loc, 2);
  }

  // Attribute clues, sometimes exact and sometimes grouped to avoid trivial single-clue solves.
  const sameInitial = culprit.item.charAt(0).toLowerCase();
  add('item-initial','Objeto',`Se encontró una fibra vinculada a un objeto cuyo nombre empieza por **${sameInitial.toUpperCase()}**.`, s=>s.item.charAt(0).toLowerCase()===sameInitial, 1);
  add('access','Acceso',`El método empleado requería acceso compatible con **${culprit.access}**.`, s=>s.access===culprit.access, 2);
  add('trace','Rastro',`En la escena apareció **${culprit.trace}**.`, s=>s.trace===culprit.trace, 2);

  const roleLen = culprit.role.length;
  const roleBand = roleLen <= 8 ? 'corto' : roleLen <= 11 ? 'medio' : 'largo';
  add('role-length','Perfil',`El oficio de la persona responsable tiene un nombre de longitud **${roleBand}**.`, s=>{
    const l=s.role.length; return (roleBand==='corto'&&l<=8)||(roleBand==='medio'&&l>=9&&l<=11)||(roleBand==='largo'&&l>=12);
  }, 1);

  const itemKind = /guantes|bufanda|sombrero|pañuelo/.test(culprit.item) ? 'prenda' : /cuaderno|pluma|cámara|reloj|linterna/.test(culprit.item) ? 'herramienta' : 'objeto personal';
  add('item-kind','Objeto',`El rastro apunta a alguien que llevaba una **${itemKind}**.`, s=>{
    const k = /guantes|bufanda|sombrero|pañuelo/.test(s.item) ? 'prenda' : /cuaderno|pluma|cámara|reloj|linterna/.test(s.item) ? 'herramienta' : 'objeto personal';
    return k===itemKind;
  }, 1);

  const parity = culprit.motiveStrength % 2;
  add('motive','Motivo',`La investigación descarta a quienes tenían un motivo ${parity===0?'débil':'moderado o fuerte'}.`, s => parity===0 ? s.motiveStrength<=2 : s.motiveStrength>=2, 1);

  return shuffle(rng,pool).filter(p => predicateCandidates(suspects,p).includes(culprit.id));
}

function selectUniqueClues(suspects, culprit, pool, targetCount, rng) {
  let candidates = suspects.map(s=>s.id);
  const chosen = [];
  const useful = [];

  for (const p of pool) {
    const next = candidates.filter(id => p.test(suspects.find(s=>s.id===id)));
    const globalMatches = predicateCandidates(suspects,p).length;
    if (next.includes(culprit.id) && next.length < candidates.length && globalMatches > 1) useful.push({p,next});
  }

  // Greedy: choose clues that reduce possibilities but avoid solving too early when possible.
  while (candidates.length > 1 && useful.length) {
    const options = useful
      .map(x => ({...x, result:candidates.filter(id => x.p.test(suspects.find(s=>s.id===id)))}))
      .filter(x => x.result.includes(culprit.id) && x.result.length < candidates.length && !chosen.some(c=>c.key===x.p.key));
    if (!options.length) break;
    options.sort((a,b)=>{
      const aPenalty = a.result.length===1 && candidates.length>2 ? 2 : 0;
      const bPenalty = b.result.length===1 && candidates.length>2 ? 2 : 0;
      return (a.result.length+aPenalty) - (b.result.length+bPenalty) || (b.p.weight-a.p.weight) || (rng()-.5);
    });
    const best = options[0];
    chosen.push(best.p);
    candidates = best.result;
  }

  // Guaranteed fallback. Prefer a two-option clue so even the decisive clue is not sufficient on its own.
  if (candidates.length > 1) {
    const outsider = suspects.find(s=>s.id!==culprit.id && !candidates.includes(s.id));
    if (outsider) {
      chosen.push({
        key:'fallback-pair', label:'Objeto decisivo',
        text:`Un testigo solo pudo acotar el objeto a **${culprit.item}** o **${outsider.item}**.`,
        test:s=>s.item===culprit.item || s.item===outsider.item, weight:4
      });
    } else {
      chosen.push({
        key:'fallback-item', label:'Objeto decisivo',
        text:`La marca hallada coincide exactamente con el objeto descrito como **${culprit.item}**.`,
        test:s=>s.item===culprit.item, weight:4
      });
    }
    candidates = [culprit.id];
  }

  // Add extra non-redundant supporting clues up to target count.
  const extras = shuffle(rng,pool).filter(p=>!chosen.some(c=>c.key===p.key));
  for (const p of extras) {
    if (chosen.length >= targetCount) break;
    const matched = predicateCandidates(suspects,p);
    if (matched.includes(culprit.id) && matched.length > 1 && matched.length < suspects.length) chosen.push(p);
  }

  return shuffle(rng,chosen.slice(0,targetCount));
}

function makeStatements(suspects, culprit, crimeTime, scene, rng) {
  const neutral = [
    '“Vi bastante movimiento, pero prefiero no sacar conclusiones sin estar segura.”',
    '“Todo el mundo estaba ocupado. Puedo contarte mi recorrido si te sirve.”',
    '“No tengo nada que ocultar. Pregunta lo que necesites.”',
    '“Hay rumores por todo el pueblo; yo me fiaría más de las pruebas.”',
    '“Conozco a varias de las personas implicadas, pero eso no significa que sepa qué ocurrió.”'
  ];
  const guarded = [
    '“No me gusta que me señalen solo por estar cerca. Mira las pruebas antes de decidir.”',
    '“Puedo explicar lo que hice, pero algunas cosas son privadas y no tienen relación con el caso.”',
    '“Estuve por la zona, sí. Eso no demuestra nada por sí solo.”'
  ];
  return suspects.map(s => ({
    suspectId:s.id,
    text:pick(rng, s.id===culprit.id ? [...neutral,...guarded] : neutral),
    deceptive:s.id===culprit.id
  }));
}

function clueSource(rng, scene) {
  return pick(rng,[
    `Inspección de ${scene}`,
    'Declaración corroborada',
    'Registro municipal',
    'Cámara de la calle',
    'Objeto encontrado',
    'Notas de investigación',
    'Testimonio de un vecino'
  ]);
}

function generateCase(seed, mode='standard', meta={}) {
  const rng = mulberry32(seed >>> 0);
  const modeCfg = {
    quick:{suspects:4, clues:4, times:3, reward:55, focus:2},
    standard:{suspects:5, clues:5, times:4, reward:85, focus:3},
    long:{suspects:7, clues:7, times:5, reward:135, focus:3}
  }[mode] || {suspects:5, clues:5, times:4, reward:85, focus:3};

  const template = pick(rng, CASE_TEMPLATES);
  const scene = pick(rng, template.scenePool);
  const timeStart = int(rng, 16, 19);
  const minutes = shuffle(rng,['00','15','30','45']);
  const times=[];
  let total=timeStart*60 + Number(minutes[0]);
  for(let i=0;i<modeCfg.times;i++) {
    const h=Math.floor(total/60)%24; const m=total%60;
    times.push(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`);
    total += 20 + (i%2)*10;
  }
  const crimeTime = times[Math.floor(times.length/2)];
  const culpritIndex = int(rng,0,modeCfg.suspects-1);
  const suspects = buildSuspects(rng, modeCfg.suspects, scene, culpritIndex, times);
  const culprit = suspects[culpritIndex];

  const caseData = {
    id:`case-${seed >>> 0}-${mode}`,
    seed:seed>>>0,
    mode,
    isDaily:!!meta.isDaily,
    dateKey:meta.dateKey || null,
    templateId:template.id,
    kind:template.kind,
    title:template.title,
    object:template.object,
    intro:template.intro,
    stakes:template.stakes,
    scene,
    crimeTime,
    times,
    motive:pick(rng,MOTIVES),
    method:pick(rng,METHODS),
    suspects,
    culpritId:culprit.id,
    focusMax:modeCfg.focus,
    baseReward:modeCfg.reward
  };

  const pool = makePredicatePool(caseData, culprit, suspects, rng);
  const selected = selectUniqueClues(suspects, culprit, pool, modeCfg.clues, rng);
  const suspectClues = selected.map((p,i)=>({
    id:`c${i}`,
    label:p.label,
    text:p.text,
    source:clueSource(rng,scene),
    predicateKey:p.key,
    matchedIds:predicateCandidates(suspects,p)
  }));
  // If the logical intersection closes early, fill the dossier with neutral corroboration instead of leaving thin cases.
  const supportPool = shuffle(rng,[
    {label:'Ventana temporal',text:`Los registros confirman que el incidente se produjo alrededor de las **${crimeTime}**, no antes del intervalo investigado.`},
    {label:'Escena',text:`La inspección de **${scene}** no encontró señales de intervención de una persona ajena al grupo de sospechosos.`},
    {label:'Objeto',text:`El objeto relacionado con el caso —**${caseData.object}**— estaba en su lugar durante la comprobación previa al incidente.`},
    {label:'Participación',text:'No hay indicios fiables de que actuaran dos personas coordinadas; la reconstrucción apunta a una única responsable.'},
    {label:'Registro',text:'Los horarios recogidos en la cronología proceden de fuentes independientes y pueden usarse como hechos objetivos.'}
  ]);
  let supportIndex=0;
  while(suspectClues.length<modeCfg.clues){
    const x=supportPool[supportIndex % supportPool.length];
    suspectClues.push({id:`support-${supportIndex}`,label:x.label,text:x.text,source:'Comprobación de expediente',predicateKey:`support-${supportIndex}`,matchedIds:suspects.map(s=>s.id),supportOnly:true});
    supportIndex++;
  }

  // Final reconstruction uses an independent RNG so adding it never changes an existing daily's core case.
  const theoryRng = mulberry32(hashString(`${seed >>> 0}|reconstruction-v2`));
  const methodDecoys = sample(theoryRng, METHODS.filter(x=>x!==caseData.method), 3);
  const motiveDecoys = sample(theoryRng, MOTIVES.filter(x=>x!==caseData.motive), 3);
  caseData.methodOptions = shuffle(theoryRng,[caseData.method,...methodDecoys]);
  caseData.motiveOptions = shuffle(theoryRng,[caseData.motive,...motiveDecoys]);
  const allSuspectIds = suspects.map(s=>s.id);
  const reconstructionClues = shuffle(theoryRng,[
    {
      id:'theory-method',
      label:'Mecánica del incidente',
      text:METHOD_EVIDENCE[caseData.method],
      source:'Análisis técnico',
      predicateKey:'theory-method',
      matchedIds:allSuspectIds,
      theoryType:'method'
    },
    {
      id:'theory-motive',
      label:'Contexto del motivo',
      text:MOTIVE_EVIDENCE[caseData.motive],
      source:'Documentación cruzada',
      predicateKey:'theory-motive',
      matchedIds:allSuspectIds,
      theoryType:'motive'
    }
  ]);
  caseData.clues = shuffle(theoryRng,[...suspectClues, ...reconstructionClues]);
  caseData.statements = makeStatements(suspects, culprit, crimeTime, scene, rng);
  caseData.solution = {
    culpritId:culprit.id,
    culpritName:culprit.name,
    method:caseData.method,
    motive:caseData.motive,
    explanation:`${culprit.name} es la única persona compatible con el conjunto completo de recorrido, acceso, objeto y rastros objetivos.`
  };
  caseData.signature = `${template.id}|${scene}|${culprit.name}|${caseData.method}|${caseData.motive}|${suspects.map(s=>s.name).join(',')}`;
  return caseData;
}

function verifyCase(caseData) {
  const ids = caseData.suspects.map(s=>s.id);
  let candidates = [...ids];
  for (const clue of caseData.clues) candidates = candidates.filter(id=>clue.matchedIds.includes(id));
  const unique = candidates.length===1 && candidates[0]===caseData.culpritId;
  const allCluesContainCulprit = caseData.clues.every(c=>c.matchedIds.includes(caseData.culpritId));
  const noEmptyClue = caseData.clues.every(c=>Array.isArray(c.matchedIds) && c.matchedIds.length>0);
  const validSuspects = new Set(ids).size===ids.length && ids.includes(caseData.culpritId);
  const validMethodOptions = Array.isArray(caseData.methodOptions) && caseData.methodOptions.length===4 && new Set(caseData.methodOptions).size===4 && caseData.methodOptions.includes(caseData.method);
  const validMotiveOptions = Array.isArray(caseData.motiveOptions) && caseData.motiveOptions.length===4 && new Set(caseData.motiveOptions).size===4 && caseData.motiveOptions.includes(caseData.motive);
  const theoryClues = caseData.clues.filter(c=>c.theoryType);
  const validTheory = theoryClues.length===2 && theoryClues.some(c=>c.theoryType==='method') && theoryClues.some(c=>c.theoryType==='motive');
  const ok = unique && allCluesContainCulprit && noEmptyClue && validSuspects && validMethodOptions && validMotiveOptions && validTheory;
  return { ok, unique, candidates, allCluesContainCulprit, noEmptyClue, validSuspects, validMethodOptions, validMotiveOptions, validTheory };
}

function rewardForResult(caseData, wrongCount, revealedCount) {
  const cluePenalty = Math.max(0, revealedCount - Math.ceil(caseData.clues.length*0.6)) * 3;
  const wrongPenalty = wrongCount * 12;
  return Math.max(20, caseData.baseReward - cluePenalty - wrongPenalty);
}

function levelFromReputation(rep) {
  const level = Math.floor(Math.sqrt(Math.max(0,rep)/120)) + 1;
  const currentFloor = 120*(level-1)*(level-1);
  const nextFloor = 120*level*level;
  return { level, currentFloor, nextFloor, progress:(rep-currentFloor)/(nextFloor-currentFloor) };
}

function achievementDefinitions() {
  return [
    {id:'first', name:'Primer caso', desc:'Resuelve tu primer caso.', test:s=>s.solved>=1},
    {id:'ten', name:'Detective habitual', desc:'Resuelve 10 casos.', test:s=>s.solved>=10},
    {id:'fifty', name:'Nombre conocido', desc:'Resuelve 50 casos.', test:s=>s.solved>=50},
    {id:'century', name:'Leyenda de Bramblewick', desc:'Resuelve 100 casos.', test:s=>s.solved>=100},
    {id:'perfect5', name:'Ojo clínico', desc:'Consigue 5 casos perfectos.', test:s=>s.perfect>=5},
    {id:'daily7', name:'Archivo semanal', desc:'Resuelve 7 casos diarios distintos.', test:s=>Object.keys(s.dailySolved||{}).length>=7},
    {id:'daily30', name:'Archivista', desc:'Resuelve 30 casos diarios distintos.', test:s=>Object.keys(s.dailySolved||{}).length>=30},
    {id:'decor5', name:'Oficina acogedora', desc:'Compra 5 decoraciones.', test:s=>(s.ownedDecor||[]).length>=5}
  ];
}

function checkAchievements(save) {
  const unlocked=[];
  for (const a of achievementDefinitions()) {
    if (!save.achievements[a.id] && a.test(save)) { save.achievements[a.id]=Date.now(); unlocked.push(a); }
  }
  return unlocked;
}

function dailyArchiveKeys(days=120, now=new Date()) {
  const out=[];
  const d=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  for(let i=0;i<days;i++) {
    const x=new Date(d); x.setDate(d.getDate()-i); out.push(dateKeyLocal(x));
  }
  return out;
}


const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];
const view = $('#view');
const hud = $('#hud');
const toast = $('#toast');
const modalRoot = $('#modal-root');
const catalog = getDecorCatalog();
let route = 'home';
let caseTab = 'suspects';
let archiveDays = 30;
let toastTimer = null;


function esc(v='') { return String(v).replace(/[&<>'"]/g,c=>({ '&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;' }[c])); }
function fmt(v='') { return esc(v).replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>'); }
function cap(s='') { return s ? s[0].toUpperCase()+s.slice(1) : ''; }
function dateLabel(key) { return new Intl.DateTimeFormat('es-ES',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}).format(new Date(`${key}T12:00:00`)); }

function loadSave() {
  try { return normalizeSave(JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')); }
  catch { return defaultSave(); }
}
let save = loadSave();
if (save.activeCase?.caseData && !verifyCase(save.activeCase.caseData).ok) save.activeCase = null;

function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); }
  catch (e) { showToast('No se pudo guardar en este navegador.'); console.error(e); }
  renderHud();
}
function showToast(msg) {
  toast.textContent = msg; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('show'),2500);
}
function renderHud() {
  const lv=levelFromReputation(save.reputation);
  hud.innerHTML=`<span class="hud-pill">🪙 ${save.coins}</span><span class="hud-pill">⭐ Nv. ${lv.level}</span>`;
}
function setRoute(next) {
  route=next;
  $$('.bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.route===route));
  render();
  window.scrollTo({top:0,behavior:'smooth'});
}

function activeCase() { return save.activeCase; }
function makeCaseState(caseData, replay=false) {
  return { caseData, revealed:[], interviewed:[], marks:{}, wrongCount:0, focus:caseData.focusMax, solved:false, reward:0, replay, startedAt:Date.now(), finishedAt:null };
}
function startCase(caseData, replay=false) {
  if (save.activeCase && !save.activeCase.solved) {
    if (save.activeCase.caseData.id===caseData.id) { caseTab='suspects'; setRoute('case'); return false; }
    if (!confirm('Tienes un caso sin terminar. ¿Quieres archivarlo sin resolver y empezar este?')) return false;
  }
  save.activeCase=makeCaseState(caseData,replay);
  persist(); caseTab='suspects'; setRoute('case'); return true;
}
function startDaily(key) {
  const solved=!!save.dailySolved[key];
  const c=generateCase(dailySeed(key),'standard',{isDaily:true,dateKey:key});
  startCase(c,solved);
}
function startEndless(mode) {
  const counter=save.endlessCounter || 1;
  const c=generateCase(endlessSeed(counter,mode),mode,{isDaily:false});
  if (startCase(c,false)) { save.endlessCounter=counter+1; persist(); }
}

function renderHome() {
  const today=dateKeyLocal();
  const dailyDone=!!save.dailySolved[today];
  const daily=generateCase(dailySeed(today),'standard',{isDaily:true,dateKey:today});
  const lv=levelFromReputation(save.reputation);
  const continueBtn=save.activeCase && !save.activeCase.solved ? `<button class="btn secondary" data-route="case">Continuar caso actual</button>` : '';
  view.innerHTML=`
    <section class="hero">
      <div class="eyebrow">Agencia de investigación • Bramblewick</div>
      <h1>Un pequeño misterio nunca viene solo.</h1>
      <p>Casos cozy de deducción, sin rachas obligatorias. Entra diez minutos o quédate con un expediente largo; nada se estropea si desapareces una semana.</p>
      <div class="btn-row">${continueBtn}<button class="btn secondary" data-action="start-daily" data-date="${today}">${dailyDone?'Repetir caso de hoy':'Resolver caso de hoy'}</button><button class="btn secondary" data-action="help">Cómo jugar</button></div>
    </section>

    <div class="section-title"><h2>☕ Caso diario</h2><p>Se queda en tu archivo</p></div>
    <section class="grid">
      <article class="card feature half">
        <div class="eyebrow">${esc(dateLabel(today))}</div>
        <h3>${esc(daily.title)}</h3>
        <p>${esc(daily.intro)}</p>
        <div class="meta-row"><span class="tag">${esc(daily.kind)}</span><span class="tag">5 sospechosos</span><span class="tag">≈ 10–20 min</span>${dailyDone?'<span class="tag">✓ Resuelto</span>':''}</div>
        <button class="btn" data-action="start-daily" data-date="${today}">${dailyDone?'Jugar de nuevo':'Abrir expediente'}</button>
      </article>
      <article class="card half">
        <h3>🗂️ Tus dailies no caducan</h3>
        <p>Puedes volver a cualquier fecha anterior y resolver ese expediente cuando te apetezca. No hay fuego, racha ni penalización por saltarte un día.</p>
        <div class="meta-row"><span class="tag">${Object.keys(save.dailySolved).length} dailies resueltos</span><span class="tag">Archivo por fecha</span></div>
        <button class="btn secondary" data-route="archive">Abrir archivo</button>
      </article>
    </section>

    <div class="section-title"><h2>🔎 Casos libres</h2><p>Generación procedural validada</p></div>
    <section class="grid">
      ${modeCard('quick','⚡','Caso rápido','4 sospechosos · 6 pruebas','5–10 min','Para una deducción corta entre cosas.')}
      ${modeCard('standard','🫖','Caso normal','5 sospechosos · 7 pruebas','10–20 min','El equilibrio principal del juego.')}
      ${modeCard('long','🌧️','Expediente largo','7 sospechosos · 9 pruebas','20–35 min','Más recorrido, más cruces y más sospechosos.')}
    </section>

    <div class="section-title"><h2>🏅 Tu agencia</h2><p>Progreso sin presión</p></div>
    <section class="grid">
      <article class="card half level-card"><div class="level-badge">${lv.level}</div><div style="flex:1"><h3>Nivel de reputación</h3><p>${save.reputation} puntos de reputación</p><div class="bar"><span style="width:${Math.max(0,Math.min(100,lv.progress*100))}%"></span></div></div></article>
      <article class="card half"><h3>📌 Expedientes cerrados</h3><p><strong style="font-size:30px;color:var(--ink)">${save.solved}</strong> casos resueltos · ${save.perfect} sin acusaciones fallidas.</p><div class="btn-row"><button class="btn ghost" data-route="stats">Ver progreso</button></div></article>
    </section>
  `;
}
function modeCard(mode,icon,title,meta,time,desc){return `<article class="card third mode-card"><div><div class="mode-icon">${icon}</div><h3>${title}</h3><p>${desc}</p><div class="meta-row"><span class="tag">${meta}</span><span class="tag">${time}</span></div></div><button class="btn" data-action="start-endless" data-mode="${mode}">Nuevo caso</button></article>`;}

function renderCase() {
  const ac=activeCase();
  if (!ac) {
    view.innerHTML=`<div class="empty"><div class="emoji">🗃️</div><h2>No tienes un caso abierto</h2><p>Empieza un daily o genera un expediente libre.</p><div class="btn-row" style="justify-content:center"><button class="btn" data-route="home">Buscar un caso</button></div></div>`;
    return;
  }
  const c=ac.caseData;
  const resultBlock=ac.solved ? renderResult(ac) : '';
  view.innerHTML=`
    <section class="case-header">
      <div class="eyebrow">${c.isDaily?`Caso diario · ${esc(dateLabel(c.dateKey))}`:`Caso ${cap(c.mode)}`} · ${esc(c.kind)}</div>
      <h1>${esc(c.title)}</h1>
      <p>${esc(c.intro)} ${esc(c.stakes)}</p>
      <div class="case-summary">
        <div class="fact"><small>Escena</small><strong>${esc(c.scene)}</strong></div>
        <div class="fact"><small>Hora clave</small><strong>${esc(c.crimeTime)}</strong></div>
        <div class="fact"><small>Objeto</small><strong>${esc(c.object)}</strong></div>
        <div class="fact"><small>Dificultad</small><strong>${c.mode==='quick'?'Rápida':c.mode==='long'?'Larga':'Normal'}</strong></div>
      </div>
    </section>
    <div class="progress-strip">
      <div class="progress-stat"><strong>${ac.revealed.length}/${c.clues.length}</strong><small>Pistas abiertas</small></div>
      <div class="progress-stat"><strong>${ac.interviewed.length}/${c.suspects.length}</strong><small>Entrevistas</small></div>
      <div class="progress-stat"><strong>${'●'.repeat(ac.focus)}${'○'.repeat(Math.max(0,c.focusMax-ac.focus))}</strong><small>Foco</small></div>
    </div>
    ${resultBlock}
    <div class="section-title"><h2>Investigación</h2><p>Marca, compara y acusa cuando quieras</p></div>
    <div class="case-tabs">
      <button data-case-tab="suspects" class="${caseTab==='suspects'?'active':''}">👥 Sospechosos</button>
      <button data-case-tab="evidence" class="${caseTab==='evidence'?'active':''}">🧷 Pruebas ${ac.revealed.length}/${c.clues.length}</button>
      <button data-case-tab="timeline" class="${caseTab==='timeline'?'active':''}">🕰️ Cronología</button>
      <button data-case-tab="notes" class="${caseTab==='notes'?'active':''}">📌 Notas</button>
    </div>
    <section id="case-panel">${renderCasePanel(ac)}</section>
    ${!ac.solved?renderResolveCTA():''}
  `;
}

function motiveLabel(n){return n===1?'débil':n===2?'moderado':'fuerte';}
function markLabel(m){return m==='clear'?'✓ Descartado':m==='suspect'?'! Sospechoso':'○ Sin marcar';}
function renderSuspects(ac) {
  const c=ac.caseData;
  return `<div class="suspect-grid">${c.suspects.map((s,i)=>{
    const interviewed=ac.interviewed.includes(s.id); const mark=ac.marks[s.id]||'';
    return `<article class="suspect-card ${mark?`mark-${mark}`:''}">
      <div class="suspect-head"><div class="suspect-name"><div class="suspect-avatar">${['🧑','👩','🧔','👵','👨','🧑‍🦱','👩‍🦰'][i%7]}</div><div><h3>${esc(s.name)}</h3><small>${esc(s.role)} · ${esc(s.personality)}</small></div></div><button class="btn ghost" data-action="cycle-mark" data-id="${s.id}">${markLabel(mark)}</button></div>
      <div class="suspect-facts"><div><small>Llevaba</small><span>${esc(s.item)}</span></div><div><small>Acceso</small><span>${esc(s.access)}</span></div><div><small>Rastro habitual</small><span>${esc(s.trace)}</span></div><div><small>Motivo</small><span>${motiveLabel(s.motiveStrength)}</span></div></div>
      ${interviewed?`<div class="statement"><strong>Relación:</strong> ${esc(s.relation)}<br>${esc(c.statements.find(x=>x.suspectId===s.id)?.text||'')}</div>`:`<div class="btn-row"><button class="btn secondary" data-action="interview" data-id="${s.id}">Entrevistar</button></div>`}
    </article>`;
  }).join('')}</div>`;
}
function renderEvidence(ac) {
  const c=ac.caseData;
  return `<div class="clue-list">${c.clues.map(cl=>ac.revealed.includes(cl.id)?`<article class="clue"><div class="source">${esc(cl.source)} · ${esc(cl.label)}</div><p>${fmt(cl.text)}</p></article>`:`<article class="clue hidden"><div class="source">Prueba sin examinar</div><p>Hay información que todavía no has añadido al expediente.</p><div class="btn-row" style="justify-content:center"><button class="btn secondary" data-action="reveal-clue" data-id="${cl.id}">Examinar prueba</button></div></article>`).join('')}</div>`;
}
function renderTimeline(ac) {
  const c=ac.caseData;
  return `<div class="card" style="overflow:auto"><p style="margin-bottom:12px">Movimientos verificados por registros, recibos o testigos. Úsalos junto a las pistas del expediente.</p><table class="timeline"><thead><tr><th>Persona</th>${c.times.map(t=>`<th>${esc(t)}</th>`).join('')}</tr></thead><tbody>${c.suspects.map(s=>`<tr><td>${esc(s.name.split(' ')[0])}</td>${c.times.map(t=>`<td>${esc(s.route[t])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function renderNotes(ac) {
  const groups={suspect:[],clear:[],none:[]};
  ac.caseData.suspects.forEach(s=>groups[ac.marks[s.id]||'none'].push(s));
  const group=(title,emoji,arr)=>`<article class="card"><h3>${emoji} ${title}</h3>${arr.length?`<div class="meta-row">${arr.map(s=>`<span class="tag">${esc(s.name)}</span>`).join('')}</div>`:'<p>Nadie todavía.</p>'}</article>`;
  return `<section class="grid">${group('Sospechosos','!',groups.suspect)}${group('Descartados','✓',groups.clear)}${group('Sin marcar','○',groups.none)}<article class="card"><h3>💡 Cómo deducir</h3><p>No necesitas abrir todas las pruebas. Cruza la cronología con acceso, objeto, rastro y motivo. El motor garantiza que el conjunto de pistas tiene una única solución.</p></article></section>`;
}
function renderCasePanel(ac){if(caseTab==='evidence')return renderEvidence(ac);if(caseTab==='timeline')return renderTimeline(ac);if(caseTab==='notes')return renderNotes(ac);return renderSuspects(ac);}
function renderResolveCTA(){return `<div class="resolve-cta"><button class="btn danger" data-action="open-resolution">🧩 Resolver el caso</button></div>`;}
function renderAccuse(ac){const c=ac.caseData;const feedback=ac.lastAttempt?`<div class="attempt-feedback"><strong>${ac.lastAttempt.correctCount}/3 piezas encajan.</strong> ${ac.lastAttempt.correctCount===2?'Estás muy cerca.':ac.lastAttempt.correctCount===1?'Hay una parte correcta, pero la reconstrucción no cierra.':'La reconstrucción no encaja con el expediente.'}</div>`:'';return `<div class="resolution-sheet"><div class="accuse-heading"><strong>🧩 Reconstrucción final</strong><span>Las tres respuestas deben encajar</span></div><label class="accuse-label" for="accuse-select">1. ¿Quién fue?</label><select id="accuse-select"><option value="">Selecciona responsable</option>${c.suspects.map(s=>`<option value="${s.id}">${esc(s.name)} — ${esc(s.role)}</option>`).join('')}</select><label class="accuse-label" for="method-select">2. ¿Cómo lo hizo?</label><select id="method-select"><option value="">Selecciona el método</option>${c.methodOptions.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select><label class="accuse-label" for="motive-select">3. ¿Por qué?</label><select id="motive-select"><option value="">Selecciona el motivo</option>${c.motiveOptions.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select>${feedback}<button class="btn danger" style="width:100%" data-action="accuse">Presentar reconstrucción</button><button class="btn ghost" style="width:100%;margin-top:8px" data-action="close-modal">Seguir investigando</button><div class="small" style="margin-top:7px;text-align:center">Si fallas, sabrás cuántas de las 3 piezas encajan, pero no cuáles. Cada intento incorrecto consume 1 punto de foco.</div></div>`;}
function openResolution(){const ac=activeCase();if(!ac||ac.solved)return;modalRoot.innerHTML=`<div class="modal-backdrop resolution-backdrop" data-action="close-modal"><div class="modal resolution-modal" onclick="event.stopPropagation()">${renderAccuse(ac)}</div></div>`;}
function renderResult(ac){const c=ac.caseData;return `<section class="result" style="margin-top:12px"><div class="eyebrow">Expediente cerrado</div><h2>✅ Caso reconstruido</h2><div class="solution-grid"><div><small>Responsable</small><strong>${esc(c.solution.culpritName)}</strong></div><div><small>Método</small><strong>${esc(c.solution.method)}</strong></div><div><small>Motivo</small><strong>${esc(c.solution.motive)}</strong></div></div><p>${esc(c.solution.explanation)}</p>${ac.reward>0?`<div class="reward">+${ac.reward} 🪙</div>`:`<p><strong>Modo repetición:</strong> este expediente ya había dado recompensa.</p>`}<div class="btn-row"><button class="btn" data-action="share-result">Compartir resultado</button><button class="btn secondary" data-route="home">Otro caso</button></div></section>`;}

function renderArchive() {
  const keys=dailyArchiveKeys(archiveDays);
  const today=dateKeyLocal();
  view.innerHTML=`<div class="section-title"><h2>🗂️ Archivo diario</h2><p>Ningún caso caduca</p></div><article class="card" style="margin-bottom:12px"><h3>Ir a una fecha</h3><p>Los dailies son deterministas: una fecha siempre abre el mismo expediente.</p><div class="btn-row"><input id="archive-date" type="date" max="${today}" value="${today}" style="border:1px solid var(--line);border-radius:10px;padding:9px;background:var(--card);color:var(--ink)"><button class="btn secondary" data-action="open-archive-date">Abrir fecha</button></div></article><div class="archive-controls"><p class="small">Expedientes recientes</p><select id="archive-range"><option value="30" ${archiveDays===30?'selected':''}>30 días</option><option value="90" ${archiveDays===90?'selected':''}>90 días</option><option value="365" ${archiveDays===365?'selected':''}>365 días</option></select></div><div class="archive-list">${keys.map(key=>{const c=generateCase(dailySeed(key),'standard',{isDaily:true,dateKey:key});const done=!!save.dailySolved[key];return `<article class="archive-item"><span class="status-dot ${done?'done':''}"></span><div class="left" style="flex:1"><strong>${esc(c.title)}</strong><small>${esc(dateLabel(key))} · ${esc(c.kind)} ${done?'· resuelto':''}</small></div><button class="btn ${done?'ghost':'secondary'}" data-action="start-daily" data-date="${key}">${done?'Repetir':'Abrir'}</button></article>`;}).join('')}</div>`;
}

function renderOffice() {
  const eq=save.equippedDecor.map(id=>catalog.find(x=>x.id===id)).filter(Boolean);
  const rain=save.equippedDecor.includes('window'), fire=save.equippedDecor.includes('fireplace');
  view.innerHTML=`<div class="section-title"><h2>🪴 Oficina</h2><p>Cosmética, sin obligaciones</p></div><div class="office-scene ${rain?'rain':''} ${fire?'fire':''}"><span class="decor-icon">🕵️</span>${eq.map(x=>`<span class="decor-icon" title="${esc(x.name)}">${x.icon}</span>`).join('')}</div><div class="section-title"><h2>Tienda del pueblo</h2><p>🪙 ${save.coins}</p></div><div class="shop-grid">${catalog.map(x=>{const owned=save.ownedDecor.includes(x.id), equipped=save.equippedDecor.includes(x.id);return `<article class="shop-item"><div class="big">${x.icon}</div><h3>${esc(x.name)}</h3><small>${owned?x.perk:`${x.price} 🪙`}</small><button class="btn ${owned?'secondary':''}" data-action="${owned?'toggle-decor':'buy-decor'}" data-id="${x.id}">${owned?(equipped?'Guardar':'Colocar'):'Comprar'}</button></article>`;}).join('')}</div>`;
}

function renderStats() {
  const lv=levelFromReputation(save.reputation); const achievements=achievementDefinitions();
  const kinds=Object.entries(save.statsByKind||{}).sort((a,b)=>b[1]-a[1]);
  view.innerHTML=`<div class="section-title"><h2>🏅 Progreso</h2><p>Versión ${GAME_VERSION}</p></div><section class="grid"><article class="card half level-card"><div class="level-badge">${lv.level}</div><div style="flex:1"><h3>Nivel ${lv.level}</h3><p>${save.reputation} reputación</p><div class="bar"><span style="width:${Math.max(0,Math.min(100,lv.progress*100))}%"></span></div></div></article><article class="card half"><h3>Estadísticas</h3><div class="meta-row"><span class="tag">${save.solved} resueltos</span><span class="tag">${save.perfect} perfectos</span><span class="tag">${save.wrongAccusations} acusaciones fallidas</span><span class="tag">${Object.keys(save.dailySolved).length} dailies</span></div>${kinds.length?`<p>${kinds.map(([k,v])=>`${esc(k)}: <strong>${v}</strong>`).join(' · ')}</p>`:''}</article></section><div class="section-title"><h2>Medallas</h2><p>${Object.keys(save.achievements).length}/${achievements.length}</p></div><section class="grid">${achievements.map(a=>{const on=!!save.achievements[a.id];return `<article class="card half achievement ${on?'':'locked'}"><div class="medal">${on?'🏅':'🔒'}</div><div><h3>${esc(a.name)}</h3><p>${esc(a.desc)}</p></div></article>`;}).join('')}</section><div class="section-title"><h2>Datos</h2><p>Guardado local automático</p></div><article class="card"><p>La partida se guarda en este navegador después de cada acción. No necesitas cuenta ni servidor.</p><div class="btn-row"><button class="btn ghost" data-action="export-save">Exportar partida</button><button class="btn ghost" data-action="import-save">Importar</button><button class="btn danger" data-action="reset-save">Borrar partida</button></div><input id="import-file" type="file" accept="application/json" hidden></article>`;
}

function render() {
  renderHud();
  $$('.bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.route===route));
  if(route==='case')renderCase(); else if(route==='archive')renderArchive(); else if(route==='office')renderOffice(); else if(route==='stats')renderStats(); else renderHome();
}

function revealClue(id){const ac=activeCase();if(!ac||ac.solved)return;if(!ac.revealed.includes(id)){ac.revealed.push(id);persist();renderCase();}}
function interview(id){const ac=activeCase();if(!ac||ac.solved)return;if(!ac.interviewed.includes(id)){ac.interviewed.push(id);persist();renderCase();}}
function cycleMark(id){const ac=activeCase();if(!ac)return;const cur=ac.marks[id]||'';ac.marks[id]=cur===''?'suspect':cur==='suspect'?'clear':'';persist();renderCase();}
function accuse(){
  const ac=activeCase();if(!ac||ac.solved)return;
  const id=$('#accuse-select')?.value; const method=$('#method-select')?.value; const motive=$('#motive-select')?.value;
  if(!id||!method||!motive){showToast('Completa responsable, método y motivo antes de presentar la reconstrucción.');return;}
  const checks=[id===ac.caseData.culpritId,method===ac.caseData.method,motive===ac.caseData.motive];
  const correctCount=checks.filter(Boolean).length;
  if(correctCount===3){ac.lastAttempt={correctCount:3};closeModal();solveCase(ac);return;}
  ac.lastAttempt={correctCount,at:Date.now()}; ac.wrongCount++; ac.focus=Math.max(0,ac.focus-1); save.wrongAccusations++;
  if(ac.focus===0){ac.revealed=ac.caseData.clues.map(c=>c.id);showToast(`${correctCount}/3 encajan. Sin foco: he abierto todas las pruebas para que puedas reconstruirlo.`);} else showToast(`${correctCount}/3 encajan. Te quedan ${ac.focus} puntos de foco.`);
  persist();renderCase();openResolution();
}
function solveCase(ac){
  const c=ac.caseData; const already=ac.replay || (c.isDaily && !!save.dailySolved[c.dateKey]);
  const reward=already?0:rewardForResult(c,ac.wrongCount,ac.revealed.length);
  ac.solved=true; ac.reward=reward; ac.finishedAt=Date.now();
  if(!already){
    save.coins+=reward; save.reputation+=reward; save.solved++; if(ac.wrongCount===0){save.perfect++;}
    save.statsByKind[c.kind]=(save.statsByKind[c.kind]||0)+1;
    if(c.isDaily) save.dailySolved[c.dateKey]={solvedAt:Date.now(),reward,title:c.title};
    const unlocked=checkAchievements(save); if(unlocked.length) setTimeout(()=>showToast(`🏅 Medalla: ${unlocked[0].name}`),250);
  }
  persist();renderCase();window.scrollTo({top:0,behavior:'smooth'});
}
async function shareResult(){const ac=activeCase();if(!ac?.solved)return;const c=ac.caseData;const text=`🔎 Misterios de Bramblewick\n${c.title}\n✅ Caso reconstruido: ${c.solution.culpritName} · ${c.solution.method} · ${c.solution.motive}\n${ac.wrongCount} intento${ac.wrongCount===1?'':'s'} fallido${ac.wrongCount===1?'':'s'} · ${ac.revealed.length}/${c.clues.length} pruebas abiertas.`;try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);showToast('Resultado copiado.');}}catch{} }
function buyDecor(id){const x=catalog.find(d=>d.id===id);if(!x||save.ownedDecor.includes(id))return;if(save.coins<x.price){showToast('No tienes suficientes monedas.');return;}save.coins-=x.price;save.ownedDecor.push(id);save.equippedDecor.push(id);checkAchievements(save);persist();renderOffice();}
function toggleDecor(id){if(!save.ownedDecor.includes(id))return;const on=save.equippedDecor.includes(id);if(on)save.equippedDecor=save.equippedDecor.filter(x=>x!==id);else{if(save.equippedDecor.length>=6){showToast('La oficina admite hasta 6 objetos colocados.');return;}save.equippedDecor.push(id);}persist();renderOffice();}
function exportSave(){const blob=new Blob([JSON.stringify(save,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='bramblewick-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function importSave(){const input=$('#import-file');if(!input)return;input.value='';input.click();input.onchange=()=>{const file=input.files?.[0];if(!file)return;const r=new FileReader();r.onload=()=>{try{const parsed=normalizeSave(JSON.parse(r.result));if(parsed.activeCase?.caseData&&!verifyCase(parsed.activeCase.caseData).ok)throw new Error('Caso activo inválido');save=parsed;persist();showToast('Partida importada.');render();}catch{showToast('Ese archivo no parece una partida válida.');}};r.readAsText(file);};}
function resetSave(){if(!confirm('¿Borrar toda la partida local? Esta acción no se puede deshacer.'))return;save=defaultSave();persist();setRoute('home');showToast('Partida nueva creada.');}

function openHelp(){modalRoot.innerHTML=`<div class="modal-backdrop" data-action="close-modal"><div class="modal" onclick="event.stopPropagation()"><h2>Cómo investigar</h2><p>1. Revisa a los sospechosos y sus datos objetivos.</p><p>2. Abre pruebas y cruza sus condiciones con la cronología.</p><p>3. Marca personas como sospechosas o descartadas.</p><p>4. Cuando tengas una teoría, reconstruye <strong>responsable + método + motivo</strong>. Las tres piezas deben encajar.</p><p><strong>Importante:</strong> los dailies no crean racha. Si no juegas hoy, el caso queda en el archivo.</p><button class="btn" data-action="close-modal">Entendido</button></div></div>`;}
function closeModal(){modalRoot.innerHTML='';}

document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-route],[data-action],[data-case-tab]');if(!btn)return;
  if(btn.dataset.route){setRoute(btn.dataset.route);return;}
  if(btn.dataset.caseTab){caseTab=btn.dataset.caseTab;renderCase();return;}
  const a=btn.dataset.action;
  if(a==='start-daily')startDaily(btn.dataset.date);
  else if(a==='start-endless')startEndless(btn.dataset.mode);
  else if(a==='open-archive-date'){const key=$('#archive-date')?.value;if(key&&key<=dateKeyLocal())startDaily(key);else showToast('Elige una fecha válida que no esté en el futuro.');}
  else if(a==='reveal-clue')revealClue(btn.dataset.id);
  else if(a==='interview')interview(btn.dataset.id);
  else if(a==='cycle-mark')cycleMark(btn.dataset.id);
  else if(a==='open-resolution')openResolution();
  else if(a==='accuse')accuse();
  else if(a==='share-result')shareResult();
  else if(a==='buy-decor')buyDecor(btn.dataset.id);
  else if(a==='toggle-decor')toggleDecor(btn.dataset.id);
  else if(a==='export-save')exportSave();
  else if(a==='import-save')importSave();
  else if(a==='reset-save')resetSave();
  else if(a==='help')openHelp();
  else if(a==='close-modal')closeModal();
});
document.addEventListener('change',e=>{if(e.target.id==='archive-range'){archiveDays=Number(e.target.value)||30;renderArchive();}});

document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});

if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
render();
