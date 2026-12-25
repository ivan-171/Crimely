// Bramblewick bundled build — works via file:// and https://
const GAME_VERSION = '3.4.1';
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
  'trabaja en la biblioteca','trabaja en la panadería','cuida los jardines','repara relojes','reparte el correo','pinta y restaura','da clases','vende antigüedades','toca el violín','trabaja en la floristería','cocina en el hotel','hace fotografía','trabaja en la librería','confecciona sombreros','cuida el bosque','trabaja en prensa','hace cerámica','trabaja en el café','trabaja en costura','trabaja en la botica','cuida el edificio','investiga la historia local','cuida colmenas','trabaja la madera','hace pastelería','trabaja con música','cuida animales','trabaja en el archivo','ilustra libros','hace visitas guiadas','atiende una tienda','restaura obras'
];
const PERSONALITIES = ['perfil metódico','perfil impulsivo','perfil reservado','perfil encantador','perfil curioso','perfil competitivo','perfil sereno','perfil despistado','perfil perfeccionista','perfil sociable','perfil prudente','perfil dramático','perfil observador','perfil tozudo','perfil amable','perfil ambicioso'];
const ACCESS = ['llave maestra','pase del ayuntamiento','llave de servicio','credencial del museo','código del almacén','permiso de archivo','llave del invernadero','pase de mantenimiento','llave de la estación','tarjeta del hotel'];
const ITEMS = ['paraguas rojo','guantes verdes','cuaderno azul','broche de plata','bufanda amarilla','linterna pequeña','cámara antigua','termo de té','cesta de mimbre','reloj de bolsillo','bolsa de tela','sombrero marrón','pluma estilográfica','caja de cerillas','llavero de gato','pañuelo violeta'];
const TRACES = ['polen de lavanda','harina fina','barro rojizo','pintura azul','hilo dorado','serrín de roble','ceniza de chimenea','tiza blanca','hojas de helecho','purpurina plateada','cera de vela','arena húmeda'];
const LOCATIONS = ['Biblioteca','Jardín de Invierno','Café Bellota','Estación','Museo Local','Invernadero','Ayuntamiento','Tienda de Antigüedades','Plaza del Reloj','Panadería','Casa del Lago','Galería','Archivo Municipal','Hotel Mirlo','Taller del Relojero','Mercado Cubierto','Teatro','Puente Viejo','Parque de los Sauces','Salón de Té'];
const MOTIVES = ['ocultar una deuda','evitar que saliera a la luz un secreto','ganar un concurso local','recuperar algo que consideraba suyo','impedir una venta','proteger a una amistad','evitar una sanción','conseguir dinero rápido','cubrir un error profesional','quedarse con un puesto codiciado','vengarse por una humillación','evitar que cancelaran un proyecto'];
const METHODS = ['una llave copiada','un acceso de servicio','una nota falsa','un cambio de etiquetas','una distracción durante el evento','un escondite preparado','una coartada fabricada','un intercambio de paquetes','un corte de luz oportuno','una puerta dejada sin cerrar','una sustitución preparada de antemano','una manipulación durante una revisión','un documento rehecho','una herramienta escondida cerca'];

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
  'una puerta dejada sin cerrar':'El pestillo funciona correctamente, pero quedó colocado deliberadamente en una posición que impedía que la puerta cerrara del todo.',
  'una sustitución preparada de antemano':'Las marcas de embalaje y colocación indican que el reemplazo ya estaba preparado antes del momento del incidente y solo tuvo que intercambiarse.',
  'una manipulación durante una revisión':'El objeto fue alterado en una intervención breve que podía confundirse con una comprobación rutinaria o una revisión normal.',
  'un documento rehecho':'El soporte original fue reemplazado por una copia rehecha con materiales correctos, pero pequeños detalles de impresión delatan la sustitución.',
  'una herramienta escondida cerca':'A pocos metros apareció una herramienta compatible con la alteración, colocada en un escondite fácil de recuperar y abandonar sin llamar la atención.'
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


const METHODS_BY_KIND = {
  'Robo':['una llave copiada','un acceso de servicio','una distracción durante el evento','un escondite preparado','una coartada fabricada','un corte de luz oportuno','una puerta dejada sin cerrar','una sustitución preparada de antemano'],
  'Desaparición':['una llave copiada','un acceso de servicio','una distracción durante el evento','un escondite preparado','una coartada fabricada','un intercambio de paquetes','una puerta dejada sin cerrar','una sustitución preparada de antemano'],
  'Sabotaje':['un acceso de servicio','una distracción durante el evento','un escondite preparado','una coartada fabricada','un corte de luz oportuno','una manipulación durante una revisión','una herramienta escondida cerca','una puerta dejada sin cerrar'],
  'Daños':['un acceso de servicio','una distracción durante el evento','un escondite preparado','una coartada fabricada','un corte de luz oportuno','una manipulación durante una revisión','una herramienta escondida cerca','una puerta dejada sin cerrar'],
  'Manipulación':['un acceso de servicio','una nota falsa','un cambio de etiquetas','una distracción durante el evento','una coartada fabricada','un intercambio de paquetes','una sustitución preparada de antemano','una manipulación durante una revisión'],
  'Intercambio':['una nota falsa','un cambio de etiquetas','una distracción durante el evento','una coartada fabricada','un intercambio de paquetes','una sustitución preparada de antemano','un acceso de servicio','un escondite preparado'],
  'Falsificación':['una nota falsa','una coartada fabricada','un intercambio de paquetes','una sustitución preparada de antemano','un documento rehecho','un acceso de servicio','una distracción durante el evento','una manipulación durante una revisión'],
  'Fraude':['una nota falsa','un cambio de etiquetas','una coartada fabricada','un intercambio de paquetes','una sustitución preparada de antemano','un documento rehecho','un acceso de servicio','una distracción durante el evento']
};
const MOTIVES_BY_KIND = {
  'Robo':['ocultar una deuda','evitar que saliera a la luz un secreto','recuperar algo que consideraba suyo','impedir una venta','proteger a una amistad','evitar una sanción','conseguir dinero rápido','vengarse por una humillación'],
  'Desaparición':['evitar que saliera a la luz un secreto','recuperar algo que consideraba suyo','impedir una venta','proteger a una amistad','evitar una sanción','conseguir dinero rápido','cubrir un error profesional','vengarse por una humillación'],
  'Sabotaje':['ganar un concurso local','proteger a una amistad','evitar una sanción','cubrir un error profesional','quedarse con un puesto codiciado','vengarse por una humillación','evitar que cancelaran un proyecto','evitar que saliera a la luz un secreto'],
  'Daños':['proteger a una amistad','evitar una sanción','cubrir un error profesional','quedarse con un puesto codiciado','vengarse por una humillación','evitar que cancelaran un proyecto','evitar que saliera a la luz un secreto','ganar un concurso local'],
  'Manipulación':['evitar que saliera a la luz un secreto','ganar un concurso local','impedir una venta','proteger a una amistad','evitar una sanción','cubrir un error profesional','quedarse con un puesto codiciado','evitar que cancelaran un proyecto'],
  'Intercambio':['recuperar algo que consideraba suyo','impedir una venta','proteger a una amistad','evitar una sanción','conseguir dinero rápido','cubrir un error profesional','vengarse por una humillación','evitar que saliera a la luz un secreto'],
  'Falsificación':['ocultar una deuda','evitar que saliera a la luz un secreto','impedir una venta','proteger a una amistad','evitar una sanción','conseguir dinero rápido','cubrir un error profesional','vengarse por una humillación'],
  'Fraude':['ocultar una deuda','evitar que saliera a la luz un secreto','ganar un concurso local','proteger a una amistad','evitar una sanción','conseguir dinero rápido','cubrir un error profesional','quedarse con un puesto codiciado']
};
function compatibleMethods(kind){ return METHODS_BY_KIND[kind] || METHODS; }
function compatibleMotives(kind){ return MOTIVES_BY_KIND[kind] || MOTIVES; }
function roleGroup(role){
  if (/biblioteca|librería|archivo|historia|prensa|ilustra|visitas/.test(role)) return 'cultura, información o archivo';
  if (/panadería|cocina|café|pastelería|tienda|floristería|antigüedades/.test(role)) return 'comercio o atención al público';
  if (/jardines|bosque|colmenas|animales/.test(role)) return 'naturaleza o cuidado';
  if (/relojes|restaura|cerámica|costura|madera|sombreros|pinta/.test(role)) return 'oficio manual o artesanal';
  return 'servicios y vida del pueblo';
}
function itemCategory(item){
  if (/guantes|bufanda|sombrero|pañuelo/.test(item)) return 'prenda o accesorio';
  if (/cuaderno|pluma|cámara|reloj|linterna/.test(item)) return 'herramienta u objeto de trabajo';
  return 'objeto personal';
}

const CASE_TEMPLATES = [
  { id:'necklace', kind:'Robo', title:'El collar desaparecido', object:'un collar de zafiros', intro:'Durante una recepción tranquila, una pieza prestada desapareció de una vitrina cerrada.', scenePool:['Museo Local','Hotel Mirlo','Galería'], stakes:'La pieza debe recuperarse antes de que llegue la aseguradora.' },
  { id:'recipe', kind:'Sabotaje', title:'La receta cambiada', object:'la receta del concurso', intro:'La receta favorita del pueblo apareció alterada justo antes de la final gastronómica.', scenePool:['Panadería','Mercado Cubierto','Café Bellota'], stakes:'Si no se descubre quién la cambió, el concurso tendrá que cancelarse.' },
  { id:'letter', kind:'Falsificación', title:'La carta imposible', object:'una carta histórica', intro:'Una carta recién hallada podría reescribir la historia local, pero alguien parece haberla falsificado.', scenePool:['Archivo Municipal','Biblioteca','Museo Local'], stakes:'El ayuntamiento necesita una respuesta antes de exhibirla.' },
  { id:'parcel', kind:'Intercambio', title:'El paquete equivocado', object:'un paquete sellado', intro:'Un paquete importante cambió de manos durante una mañana caótica en la estación.', scenePool:['Estación','Hotel Mirlo','Mercado Cubierto'], stakes:'Dentro hay algo que debe llegar hoy a su destinatario.' },
  { id:'painting', kind:'Daños', title:'El cuadro arruinado', object:'un cuadro recién restaurado', intro:'Una obra preparada para la inauguración apareció manchada horas antes de abrir la exposición.', scenePool:['Galería','Museo Local','Taller del Relojero'], stakes:'La exposición abre esta noche.' },
  { id:'trophy', kind:'Robo', title:'El trofeo desaparecido', object:'el trofeo del festival', intro:'El trofeo del festival desapareció de la sala de actos cuando todos estaban ocupados con los preparativos.', scenePool:['Ayuntamiento','Teatro','Plaza del Reloj'], stakes:'La ceremonia empieza en unas horas.' },
  { id:'garden', kind:'Sabotaje', title:'Las rosas cortadas', object:'las rosas del concurso', intro:'La colección favorita del jurado amaneció arruinada justo antes de la visita oficial.', scenePool:['Jardín de Invierno','Invernadero','Parque de los Sauces'], stakes:'El concurso floral depende de encontrar al responsable.' },
  { id:'clock', kind:'Sabotaje', title:'El reloj detenido', object:'el mecanismo del reloj', intro:'El gran reloj de la plaza se detuvo exactamente antes de un acto importante. No fue una avería.', scenePool:['Plaza del Reloj','Taller del Relojero','Ayuntamiento'], stakes:'Sin el reloj, el evento no puede comenzar con normalidad.' },
  { id:'book', kind:'Desaparición', title:'El manuscrito perdido', object:'un manuscrito único', intro:'Un manuscrito reservado desapareció de una sala en la que solo entraron unas pocas personas.', scenePool:['Biblioteca','Archivo Municipal','Casa del Lago'], stakes:'La autora llega mañana para consultarlo.' },
  { id:'cat', kind:'Desaparición', title:'El gato del hotel', object:'el gato residente', intro:'El célebre gato del hotel desapareció durante una jornada llena de huéspedes y recados.', scenePool:['Hotel Mirlo','Parque de los Sauces','Estación'], stakes:'Todo Bramblewick está preguntando por él.' },
  { id:'tea', kind:'Manipulación', title:'La mezcla de té cambiada', object:'una mezcla exclusiva', intro:'La mezcla especial del salón de té fue sustituida por otra justo antes de una degustación.', scenePool:['Salón de Té','Mercado Cubierto','Jardín de Invierno'], stakes:'La degustación es esta tarde.' },
  { id:'bell', kind:'Robo', title:'La campana de plata desaparecida', object:'una campana ceremonial', intro:'La pequeña campana que abre el festival ha desaparecido de un armario cerrado.', scenePool:['Ayuntamiento','Teatro','Plaza del Reloj'], stakes:'Sin ella no puede comenzar la ceremonia.' },
  { id:'prize', kind:'Fraude', title:'El sobre del jurado manipulado', object:'las puntuaciones del jurado', intro:'Alguien sustituyó el sobre con las puntuaciones antes de anunciar el resultado.', scenePool:['Teatro','Ayuntamiento','Galería'], stakes:'El resultado del certamen está en duda.' },
  { id:'map', kind:'Robo', title:'El mapa del fundador desaparecido', object:'un mapa antiguo', intro:'Un mapa del fundador de Bramblewick desapareció durante una visita privada.', scenePool:['Museo Local','Biblioteca','Casa del Lago'], stakes:'Puede contener la localización de una pieza histórica.' },
  { id:'pastry', kind:'Sabotaje', title:'Los pasteles salados', object:'la bandeja del concurso', intro:'La bandeja estrella del concurso fue alterada con sal minutos antes de presentarla.', scenePool:['Panadería','Café Bellota','Mercado Cubierto'], stakes:'La pastelera necesita limpiar su nombre.' },
  { id:'lanterns', kind:'Sabotaje', title:'Las linternas apagadas', object:'las linternas del desfile', intro:'Alguien manipuló las linternas preparadas para el desfile nocturno y varias dejaron de funcionar.', scenePool:['Plaza del Reloj','Teatro','Ayuntamiento'], stakes:'El desfile empieza al caer la tarde.' },
  { id:'photo', kind:'Falsificación', title:'La fotografía retocada', object:'una fotografía histórica', intro:'Una fotografía presentada como prueba de un viejo suceso contiene una alteración deliberada.', scenePool:['Galería','Archivo Municipal','Museo Local'], stakes:'La imagen iba a publicarse en el periódico local.' },
  { id:'seeds', kind:'Robo', title:'Las semillas premiadas desaparecidas', object:'un sobre de semillas raras', intro:'Un sobre con semillas de concurso desapareció del invernadero sin forzar ninguna puerta.', scenePool:['Invernadero','Jardín de Invierno','Mercado Cubierto'], stakes:'La siembra debe hacerse esta misma semana.' },
  { id:'violin', kind:'Sabotaje', title:'La cuerda cortada', object:'un violín de concierto', intro:'Una cuerda fue cortada a propósito poco antes del recital del pueblo.', scenePool:['Teatro','Hotel Mirlo','Casa del Lago'], stakes:'El recital empieza en pocas horas.' },
  { id:'raffle', kind:'Fraude', title:'La papeleta duplicada', object:'la papeleta ganadora', intro:'Han aparecido dos papeletas con el mismo número ganador en la rifa benéfica.', scenePool:['Ayuntamiento','Mercado Cubierto','Plaza del Reloj'], stakes:'El premio no puede entregarse hasta aclararlo.' },
  { id:'keys', kind:'Desaparición', title:'El manojo de llaves desaparecido', object:'las llaves de servicio', intro:'El manojo que abre varias dependencias públicas desapareció durante el cambio de turno.', scenePool:['Ayuntamiento','Hotel Mirlo','Museo Local'], stakes:'Varias salas deben abrir antes del siguiente evento.' },
  { id:'bookplate', kind:'Intercambio', title:'El libro cambiado', object:'una primera edición', intro:'Una primera edición fue sustituida por una copia casi idéntica en una estantería cerrada.', scenePool:['Biblioteca','Tienda de Antigüedades','Casa del Lago'], stakes:'La propietaria viene mañana a recogerla.' },
  { id:'honey', kind:'Manipulación', title:'Las etiquetas de la miel cambiadas', object:'los tarros del concurso', intro:'Alguien cambió las etiquetas de varios tarros antes de que llegara el jurado.', scenePool:['Mercado Cubierto','Café Bellota','Ayuntamiento'], stakes:'La apicultora exige que se repita la clasificación.' },
  { id:'timetable', kind:'Falsificación', title:'El horario alterado', object:'el horario de trenes', intro:'Un horario impreso fue modificado y provocó que varias personas llegaran al andén equivocado.', scenePool:['Estación','Hotel Mirlo','Café Bellota'], stakes:'Hay que saber si fue una broma o algo intencionado.' },
  { id:'mural', kind:'Daños', title:'El mural borrado', object:'el mural del festival', intro:'Una parte importante del mural comunitario apareció cubierta justo antes de su presentación.', scenePool:['Plaza del Reloj','Galería','Teatro'], stakes:'La inauguración es esta tarde.' },
  { id:'medal', kind:'Robo', title:'La medalla del fundador desaparecida', object:'una medalla conmemorativa', intro:'La medalla que preside la ceremonia anual desapareció de su caja.', scenePool:['Museo Local','Ayuntamiento','Archivo Municipal'], stakes:'La ceremonia no puede celebrarse sin ella.' },
  { id:'menu', kind:'Intercambio', title:'El menú de degustación cambiado', object:'el menú de degustación', intro:'Las hojas con el menú final fueron sustituidas por una versión antigua justo antes de abrir puertas.', scenePool:['Café Bellota','Hotel Mirlo','Salón de Té'], stakes:'El equipo necesita recuperar la versión correcta.' },
  { id:'umbrella', kind:'Desaparición', title:'El paraguas desaparecido', object:'un paraguas antiguo', intro:'Un paraguas muy reconocible desapareció durante una tarde de lluvia y reuniones.', scenePool:['Ayuntamiento','Café Bellota','Estación'], stakes:'No vale mucho dinero, pero tiene un enorme valor sentimental.' },
  { id:'chess', kind:'Sabotaje', title:'La reina de ajedrez sustituida', object:'la reina del tablero', intro:'La pieza principal del tablero ceremonial fue reemplazada por una imitación ligera.', scenePool:['Hotel Mirlo','Biblioteca','Salón de Té'], stakes:'La partida de exhibición empieza pronto.' },
  { id:'bellrope', kind:'Daños', title:'La cuerda de la campana', object:'la cuerda ceremonial', intro:'La cuerda apareció cortada con precisión durante los preparativos de la fiesta.', scenePool:['Plaza del Reloj','Ayuntamiento','Teatro'], stakes:'La campana marca oficialmente el inicio de las fiestas.' },
  { id:'ink', kind:'Manipulación', title:'La tinta equivocada', object:'el tintero de firmas', intro:'El tintero preparado para una firma oficial fue sustituido por uno de tinta borrable.', scenePool:['Ayuntamiento','Archivo Municipal','Hotel Mirlo'], stakes:'El documento debe firmarse hoy.' },
  { id:'ticket', kind:'Fraude', title:'La entrada número 27', object:'una entrada duplicada', intro:'Dos visitantes han llegado con entradas auténticas que comparten exactamente el mismo número.', scenePool:['Teatro','Museo Local','Galería'], stakes:'Solo uno de los registros puede ser correcto.' },
  { id:'scarf', kind:'Desaparición', title:'La bufanda de vestuario desaparecida', object:'una bufanda de vestuario', intro:'Una pieza esencial del vestuario desapareció entre el ensayo y la función.', scenePool:['Teatro','Hotel Mirlo','Tienda de Antigüedades'], stakes:'La función empieza esta noche.' },
  { id:'stamp', kind:'Robo', title:'El sello municipal desaparecido', object:'el sello del ayuntamiento', intro:'El sello usado para validar documentos desapareció de un cajón que debía permanecer cerrado.', scenePool:['Ayuntamiento','Archivo Municipal','Biblioteca'], stakes:'Sin él no puede tramitarse una autorización urgente.' },
  { id:'mapleaves', kind:'Sabotaje', title:'El herbario saboteado', object:'un herbario centenario', intro:'Varias páginas del herbario fueron reordenadas y una muestra importante terminó dañada.', scenePool:['Biblioteca','Invernadero','Archivo Municipal'], stakes:'La colección iba a ser fotografiada mañana.' },
  { id:'phonograph', kind:'Daños', title:'El disco rayado', object:'una grabación histórica', intro:'La única copia reproducible de una grabación local apareció rayada de forma intencionada.', scenePool:['Museo Local','Tienda de Antigüedades','Casa del Lago'], stakes:'Iba a escucharse por primera vez en décadas.' },
  { id:'flowers', kind:'Intercambio', title:'El ramo equivocado', object:'el ramo de ceremonia', intro:'El ramo preparado para una ceremonia fue cambiado por otro casi idéntico con flores distintas.', scenePool:['Jardín de Invierno','Hotel Mirlo','Ayuntamiento'], stakes:'La persona que lo encargó insiste en recuperar el original.' },
  { id:'notebook', kind:'Desaparición', title:'El cuaderno de campo desaparecido', object:'un cuaderno de investigación', intro:'Un cuaderno lleno de observaciones desapareció después de una charla pública.', scenePool:['Biblioteca','Parque de los Sauces','Casa del Lago'], stakes:'Contiene meses de trabajo que no están copiados en ningún sitio.' },
  { id:'cake', kind:'Sabotaje', title:'La tarta inclinada', object:'la tarta del festival', intro:'La estructura interna de la tarta fue manipulada para que cediera al moverla.', scenePool:['Panadería','Hotel Mirlo','Mercado Cubierto'], stakes:'La presentación es en menos de una hora.' },
  { id:'poster', kind:'Falsificación', title:'El cartel falso', object:'el cartel del festival', intro:'Un cartel con una hora equivocada apareció pegado por todo el centro del pueblo.', scenePool:['Plaza del Reloj','Estación','Mercado Cubierto'], stakes:'Si no se aclara rápido, media ciudad llegará tarde.' },
  { id:'coin', kind:'Intercambio', title:'La moneda sustituida', object:'una moneda antigua', intro:'Una moneda de una colección privada fue cambiada por una réplica muy convincente.', scenePool:['Tienda de Antigüedades','Museo Local','Hotel Mirlo'], stakes:'El dueño ha pedido una investigación discreta.' },
  { id:'blueprint', kind:'Robo', title:'Los planos del puente desaparecidos', object:'unos planos antiguos', intro:'Un juego de planos desapareció del archivo antes de una revisión de conservación.', scenePool:['Archivo Municipal','Ayuntamiento','Puente Viejo'], stakes:'Los ingenieros los necesitan mañana por la mañana.' },
  { id:'tea-cup', kind:'Daños', title:'La taza agrietada', object:'una taza de porcelana', intro:'Una pieza de porcelana expuesta apareció agrietada tras una visita privada.', scenePool:['Salón de Té','Tienda de Antigüedades','Museo Local'], stakes:'La dueña quiere saber si fue accidente o sabotaje.' },
  { id:'ledger', kind:'Falsificación', title:'Las cuentas manipuladas', object:'un libro de cuentas', intro:'Varias cifras fueron modificadas a mano en un registro comercial del mercado.', scenePool:['Mercado Cubierto','Ayuntamiento','Café Bellota'], stakes:'El cierre de cuentas depende de saber quién hizo los cambios.' },
  { id:'ribbon', kind:'Fraude', title:'La cinta ganadora filtrada', object:'la cinta del primer premio', intro:'La cinta del primer premio apareció antes de tiempo en un lugar donde nadie debía tener acceso.', scenePool:['Jardín de Invierno','Ayuntamiento','Mercado Cubierto'], stakes:'El jurado teme que alguien conociera el resultado.' }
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

// The resident journal is intentionally separate from procedural clue generation.
const TOWN_RESIDENTS = [
  {name:'Mabel Kettle',role:'regenta el Café Bellota',home:'Café Bellota',bio:'Prepara té para media calle y escucha historias de la otra mitad.',friends:['Arlo Tern','Elara Wick'],lines:['He preparado una mezcla de bergamota. La mañana parece otra cuando huele a té.','Hoy he dejado la mesa junto a la ventana libre. Es mi favorita para leer.','La panadería ha traído bollos de miel. Arlo casi llega tarde por probarlos.']},
  {name:'Arlo Tern',role:'reparte la correspondencia',home:'Estación',bio:'Conoce las callejuelas y sus buzones mejor que cualquier mapa.',friends:['Mabel Kettle','Jasper Rooke'],lines:['Las cartas llegaron puntuales. Los trenes, en cambio, tienen sus propios misterios.','Hay un gato esperando cada tarde en la misma esquina de la plaza.','Jasper ha arreglado mi reloj; por fin sé cuándo empieza la ruta.']},
  {name:'Elara Wick',role:'conserva el archivo histórico',home:'Archivo Municipal',bio:'Ordena las historias del pueblo, desde mapas antiguos hasta cartas olvidadas.',friends:['Mabel Kettle','Briar Huxley'],lines:['He encontrado un plano viejo del pueblo. La plaza solía ser un huerto.','El archivo está tranquilo; es un día perfecto para leer al lado de la ventana.','Briar me ha traído una flor seca para el libro de registros.']},
  {name:'Briar Huxley',role:'cuida el Jardín de Invierno',home:'Jardín de Invierno',bio:'Recuerda el nombre de cada planta, incluso las que nadie mira.',friends:['Elara Wick','Jasper Rooke'],lines:['Las camelias tardan en abrir, pero la espera merece la pena.','Esta mañana ha aparecido un petirrojo en el sendero del invernadero.','He llevado unas ramitas al archivo; espero que Elara las encuentre bonitas.']},
  {name:'Nora Vale',role:'cuida la estación',home:'Estación de Bramblewick',bio:'Conserva los billetes antiguos y prepara el andén para su nueva vida.',friends:['Arlo Tern','Tobias Reed'],lines:['Me gusta llegar antes que nadie, cuando el andén todavía está en silencio.','He pulido la campana y ordenado el mostrador. No hay motivo para tener prisa.','El reloj de la estación tiene más historias que muchos libros.']},
  {name:'Tobias Reed',role:'encuaderna libros de viaje',home:'Estación de Bramblewick',bio:'Repara cuadernos junto a las vías y visita a Elara para aprender de los mapas antiguos.',friends:['Elara Wick','Nora Vale'],lines:['Un cuaderno gastado suele contar una historia mejor que uno nuevo.','Elara me presta papeles antiguos para practicar la encuadernación.','He guardado un cuaderno para quien quiera anotar sus viajes.']},
  {name:'Jasper Rooke',role:'repara relojes y objetos curiosos',home:'Taller del Relojero',bio:'Le encantan los mecanismos complicados y las conversaciones sencillas.',friends:['Arlo Tern','Briar Huxley'],lines:['El reloj de la plaza vuelve a ir a la hora. De momento.','Hay un reloj de bolsillo en el taller que necesita paciencia, no piezas.','Arlo ha pasado a recoger la correspondencia y me ha contado que el tren iba tarde.']}
];
function residentKey(s){return JSON.stringify([String(s.name),String(s.role)]);}
const RESIDENT_LIMIT=800, CASE_MEMORY_LIMIT=1000;
function freshResident(s){return {key:residentKey(s),name:s.name,role:s.role,home:s.home||'',cases:[],contacts:[],meetings:0,lastMeeting:null};}
function normalizeResidentJournal(raw){
  const out={entries:[],seenCases:[]};
  if(!raw||typeof raw!=='object')return out;
  if(Array.isArray(raw.entries)){
    const unique=new Set();
    for(const x of raw.entries.slice(0,RESIDENT_LIMIT)){
      if(!x||typeof x.name!=='string'||typeof x.role!=='string'||!x.name||!x.role||x.name.length>100||x.role.length>150)continue;
      const entry=freshResident(x);if(unique.has(entry.key))continue;unique.add(entry.key);
      entry.cases=(Array.isArray(x.cases)?x.cases:[]).filter(c=>c&&typeof c.key==='string'&&typeof c.title==='string'&&typeof c.scene==='string'&&typeof c.date==='string').slice(0,6).map(c=>({key:c.key.slice(0,120),title:c.title.slice(0,150),scene:c.scene.slice(0,100),date:c.date.slice(0,10),interviewed:!!c.interviewed}));
      entry.contacts=(Array.isArray(x.contacts)?x.contacts:[]).filter(k=>typeof k==='string'&&k.length<260&&k!==entry.key).slice(0,12);
      entry.meetings=Math.max(0,Math.min(999999,Math.floor(Number(x.meetings)||0)));
      entry.lastMeeting=typeof x.lastMeeting==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.lastMeeting)?x.lastMeeting:null;
      out.entries.push(entry);
    }
  }
  if(Array.isArray(raw.seenCases))out.seenCases=[...new Set(raw.seenCases.filter(x=>typeof x==='string'&&x.length<120))].slice(0,CASE_MEMORY_LIMIT);
  return out;
}
function residentRoster(save){
  const journal=save.residentJournal||{entries:[]};
  const fixed=TOWN_RESIDENTS.map(x=>({...freshResident(x),...journal.entries.find(e=>e.key===residentKey(x)),...x,fixed:true}));
  const known=journal.entries.filter(e=>!fixed.some(x=>x.key===e.key)).map(e=>({...e,fixed:false}));
  return [...fixed,...known];
}
function recordResidentCase(save,ac,date=dateKeyLocal()){
  if(!ac?.solved||!ac.caseData||!Array.isArray(ac.caseData.suspects))return false;
  const c=ac.caseData;
  const key=c.isDaily&&c.dateKey?'daily:'+c.dateKey:c.id;
  if(typeof key!=='string')return false;
  const j=save.residentJournal||(save.residentJournal={entries:[],seenCases:[]});
  if(j.seenCases.includes(key))return false;
  const people=c.suspects.filter(s=>typeof s.name==='string'&&typeof s.role==='string');
  if(!people.length)return false;
  j.seenCases.unshift(key);j.seenCases=j.seenCases.slice(0,CASE_MEMORY_LIMIT);
  for(const s of people){
    const k=residentKey(s);
    let e=j.entries.find(e=>e.key===k);
    if(!e)e=freshResident(s);
    // Store shared past case, not a new deduction or an unrecorded interview.
    e.cases=[{key,title:c.title,scene:c.scene,date,interviewed:(ac.interviewed||[]).includes(s.id)},...e.cases.filter(m=>m.key!==key)].slice(0,6);
    e.contacts=[...new Set([...people.filter(p=>residentKey(p)!==k).map(residentKey),...e.contacts])].slice(0,12);
    j.entries=[e,...j.entries.filter(x=>x.key!==k)].slice(0,RESIDENT_LIMIT);
  }
  return true;
}
function meetResident(save,key,date=dateKeyLocal()){
  const r=residentRoster(save).find(e=>e.key===key);
  if(!r)return false;
  const j=save.residentJournal||(save.residentJournal={entries:[],seenCases:[]});
  const e=j.entries.find(x=>x.key===key)||freshResident(r);
  if(e.lastMeeting===date)return false;
  e.meetings++;e.lastMeeting=date;
  j.entries=[e,...j.entries.filter(x=>x.key!==key)].slice(0,RESIDENT_LIMIT);
  return true;
}
function dailyVisitor(save,date=dateKeyLocal()){
  const roster=residentRoster(save);
  // Fixed town cast means the visitor is stable throughout the day; remembered people remain visitable.
  const pool=roster.filter(x=>x.fixed);
  return pool[hashString(date+'|bramblewick-visitor')%pool.length];
}
function residentLine(r,date=dateKeyLocal()){
  if(r.fixed&&r.cases?.[0]?.key.startsWith("story-")){const last=r.cases[0];return `Desde que resolviste «${last.title}», tenemos algo más que contar en el pueblo. ${r.lines[hashString(date+r.key)%r.lines.length]}`;}
  if(r.fixed)return r.lines[hashString(date+r.key)%r.lines.length];
  if(r.cases.length){
    const c=r.cases[0];
    return c.interviewed?`Recuerdo nuestra conversación cuando investigabas «${c.title}». Qué bien poder charlar hoy sin prisas.`:`Recuerdo el expediente «${c.title}». Me alegra que haya quedado cerrado. ¿Te apetece descansar un poco?`;
  }
  return 'Qué gusto volver a verte por el pueblo.';
}

// Player-authored hypotheses: no access to culpritId/matchedIds is needed.
const BOARD_STANCES=['fits','conflicts','unsure'];
function emptyBoard(){return {links:[],notes:[]};}
function normalizeBoard(ac,raw=ac?.board){
  const out=emptyBoard(),c=ac?.caseData;
  if(!c||!Array.isArray(c.suspects)||!Array.isArray(c.clues)||!raw||typeof raw!=='object')return out;
  const people=new Set(c.suspects.map(s=>s.id)),revealed=new Set(ac.revealed||[]),clues=new Set(c.clues.map(q=>q.id).filter(id=>revealed.has(id)));
  const pairs=new Set();
  if(Array.isArray(raw.links))for(const l of raw.links.slice(0,100)){
    if(!l||!people.has(l.person)||!clues.has(l.clue)||!BOARD_STANCES.includes(l.stance))continue;
    const key=JSON.stringify([l.person,l.clue]);if(pairs.has(key))continue;
    pairs.add(key);out.links.push({person:l.person,clue:l.clue,stance:l.stance});
  }
  const noted=new Set();
  if(Array.isArray(raw.notes))for(const n of raw.notes.slice(0,20)){
    if(!n||!people.has(n.person)||typeof n.text!=='string'||noted.has(n.person))continue;
    noted.add(n.person);out.notes.push({person:n.person,text:n.text.slice(0,600)});
  }
  return out;
}
function setBoardLink(ac,person,clue,stance){
  if(!ac||ac.solved||!ac.caseData?.suspects.some(s=>s.id===person)||!ac.revealed?.includes(clue)||!ac.caseData.clues.some(c=>c.id===clue))return false;
  if(stance!==''&&!BOARD_STANCES.includes(stance))return false;
  const board=normalizeBoard(ac);
  board.links=board.links.filter(l=>l.person!==person||l.clue!==clue);
  if(stance)board.links.push({person,clue,stance});
  ac.board=board;return true;
}
function setBoardNote(ac,person,text){
  if(!ac||ac.solved||!ac.caseData?.suspects.some(s=>s.id===person)||typeof text!=='string')return false;
  const board=normalizeBoard(ac);
  board.notes=board.notes.filter(n=>n.person!==person);
  if(text)board.notes.push({person,text:text.slice(0,600)});
  ac.board=board;return true;
}

// Authored campaign; it never changes the procedural generator or date seeds.
const STORY_EPISODES=[
  {id:'recipe',number:1,title:'La libreta de invierno',scene:'Café Bellota',object:'la libreta de recetas de invierno',kind:'Desaparición',
   intro:'Mabel abre la puerta del café con harina en el delantal. Mañana se celebra la feria de invierno y su libreta de recetas familiar ha desaparecido de la mesa de trabajo.',
   stakes:'Sin ella, la receta de los bollos de miel podría perderse. Averigua qué sucedió antes de que cierre el mercado.',
   briefing:'Mabel: «La dejé sobre la mesa antes de atender a los clientes. No quiero acusar a nadie. Solo necesito recuperar la libreta.»',
   ending:'Elara había puesto la libreta a salvo dentro de una caja del archivo cuando vio que el agua de la ventana alcanzaba la mesa. Su nota se cayó detrás del mostrador. Mabel vuelve a tener las recetas y prepara una tanda para toda la calle. Al despedirse, encarga a Arlo que lleve unas copias a la feria.',
   crimeTime:'18:00',times:['17:10','17:40','18:00','18:30'],culprit:'elara',
   method:'guardarla dentro de una caja de libros',motive:'proteger las páginas de la humedad',
   methodOptions:['enviarla por correo','guardarla dentro de una caja de libros','ocultarla bajo un delantal','dejarla detrás de una estantería'],
   motiveOptions:['quedarse con la receta','evitar que se organizara la feria','proteger las páginas de la humedad','vender el manuscrito'],
   people:[
     ['mabel','Mabel Kettle','delantal de lino','llave del café','harina fina',3,'la receta es un recuerdo familiar',['Panadería','Café Bellota','Café Bellota','Café Bellota'],'Estaba sirviendo a unos clientes cuando vi que la ventana goteaba. Dejé un paño en la mesa, pero tuve que volver al mostrador.'],
     ['arlo','Arlo Tern','bolsa de correspondencia','pase de la estación','polen de lavanda',1,'debía recoger las invitaciones de la feria',['Estación','Plaza del Reloj','Café Bellota','Estación'],'Recogí una carta de la mesa junto a la puerta. Había una caja de libros en el otro extremo y el café estaba lleno. Después volví a la estación.'],
     ['elara','Elara Wick','caja de cartón para libros','llave de servicio','cera de vela',2,'había catalogado recetas antiguas del pueblo',['Archivo Municipal','Plaza del Reloj','Café Bellota','Archivo Municipal'],'Pasé a consultar unas recetas. La libreta estaba cerca de la ventana que goteaba. Llevaba conmigo el material de archivo porque iba a ordenar los documentos al volver.'],
     ['briar','Briar Huxley','cesta de mimbre','llave de servicio','polen de lavanda',1,'había preparado el puesto de flores de la feria',['Jardín de Invierno','Café Bellota','Jardín de Invierno','Plaza del Reloj'],'Estuve en el café un rato antes de volver al invernadero. Dejé las flores sobre una mesa seca, lejos de la ventana.'],
     ['jasper','Jasper Rooke','estuche de herramientas','llave de servicio','cera de vela',1,'había reparado el pestillo de la ventana',['Taller del Relojero','Café Bellota','Taller del Relojero','Plaza del Reloj'],'Probé el cierre antes de las seis. No había podido cambiar la junta, así que avisé de que aún podía entrar agua. Terminé mi trabajo en el taller.']
   ],
   evidence:[
     ['scene','Presencia en el café','Una testigo vio que alguien retiraba la libreta dentro de **Café Bellota** a las **18:00**. El reloj del recibo confirma la hora, pero la testigo no distinguió el rostro.','Registro de caja','route','Café Bellota'],
     ['access','Acceso a la mesa de trabajo','La puerta interior se abrió con una **llave de servicio**, distinta de la llave del café y del pase de la estación. El pestillo no se forzó.','Registro del pestillo','access','llave de servicio'],
     ['trace','Rastro en el papel','En la esquina del paño que quedó sobre la libreta hay **cera de vela**, la misma que aparece en las fichas de dos personas.','Inspección del paño','trace','cera de vela'],
     ['theory-method','Caja de cartón','Se encontró en la mesa una marca rectangular y un resto de papel de embalaje de archivo. El registro de salida confirma una única caja de libros. No salió ningún sobre postal ni se movió la estantería.','Registro de salida','method','guardarla dentro de una caja de libros'],
     ['theory-motive','Nota tras el mostrador','La nota caída, escrita a la hora del incidente, dice: **«El agua empieza a mojar las páginas. Las dejaré secas y a salvo.»** El análisis de la nota confirma que se refiere a la libreta y no a la organización de la feria.','Nota recuperada','motive','proteger las páginas de la humedad'],
   ],
   explanation:'A las 18:00 estaban Mabel, Arlo y Elara en el café. Solo Elara disponía de la llave de servicio entre esas tres personas. La cera concuerda con su ficha; la caja y la nota explican separadamente cómo y por qué actuó.'
  },
  {id:'parcel',number:2,title:'El paquete sin destinatario',scene:'Estación',object:'el paquete de copias para la feria',kind:'Envío extraviado',
   intro:'La libreta está de vuelta y los bollos se enfrían sobre el mostrador. Pero al llegar a la estación, Mabel descubre que el paquete con las copias para la feria ya no está en el montón de salida.',
   stakes:'El último tren está cerca. El paquete debe recuperarse para que las familias puedan llevarse una copia de la receta.',
   briefing:'Mabel: «Gracias por recuperar la libreta. He hecho las copias y Arlo iba a enviarlas. Tenemos el recibo, pero no aparece el paquete en el casillero.»',
   ending:'Arlo vio que la etiqueta impresa indicaba un destino equivocado. La sustituyó por una hoja provisional y dejó el paquete en la mesa de incidencias hasta que pudiera corregirlo. Jasper imprime una etiqueta nueva. El envío llega a tiempo y el pueblo comparte bollos de miel en la plaza.',
   crimeTime:'16:30',times:['15:40','16:10','16:30','17:00'],culprit:'arlo',
   method:'sustituir la etiqueta por una hoja provisional',motive:'ganar tiempo para corregir un error de impresión',
   methodOptions:['esconder el paquete en un armario','llevarlo al café','sustituir la etiqueta por una hoja provisional','intercambiarlo con otro paquete'],
   motiveOptions:['ganar tiempo para corregir un error de impresión','impedir que se compartiera la receta','recuperar un objeto familiar','cobrar una entrega adicional'],
   people:[
     ['mabel','Mabel Kettle','bandeja de bollos','llave del café','harina fina',3,'quería repartir las copias de su receta',['Café Bellota','Estación','Café Bellota','Plaza del Reloj'],'Dejé las copias en la estación a las cuatro y diez. La impresora del mostrador había dado problemas, pero el paquete estaba correctamente embalado.'],
     ['arlo','Arlo Tern','bolsa de correspondencia','pase de mantenimiento de estación','tinta azul',2,'era responsable de tramitar el envío de la feria',['Estación','Plaza del Reloj','Estación','Estación'],'Volví para organizar las salidas. Había etiquetas borrosas y abrí el registro de incidencias antes de ordenar el montón. El paquete tenía el precinto intacto.'],
     ['elara','Elara Wick','cuaderno de archivo','permiso de archivo','tinta azul',2,'había ayudado a reproducir la libreta',['Archivo Municipal','Estación','Estación','Café Bellota'],'Traje el recibo y unas copias extra. Me fijé en que nadie había roto el precinto. No tengo permiso para cambiar etiquetas en la zona de salidas.'],
     ['briar','Briar Huxley','cesta de lavanda','llave del invernadero','polen de lavanda',1,'iba a montar una mesa junto al café',['Jardín de Invierno','Plaza del Reloj','Estación','Jardín de Invierno'],'Pasé a recoger unas semillas. Vi que habían movido una caja cerca del mostrador, pero desde la zona pública no podía entrar al registro de salidas.'],
     ['jasper','Jasper Rooke','estuche de herramientas','pase de mantenimiento de estación','serrín de roble',2,'había revisado la impresora de etiquetas',['Estación','Taller del Relojero','Taller del Relojero','Estación'],'Probé la impresora antes de las cuatro. El rodillo se atascaba y dejaba letras borrosas. Volví al taller por uno de repuesto.']
   ],
   evidence:[
     ['scene','Registro de salidas','El paquete se retiró del montón en **Estación** a las **16:30**. Los registros confirman que la persona estaba dentro del edificio en ese momento.','Hora del registro','route','Estación'],
     ['access','Zona de incidencias','Para abrir el registro de incidencias era necesario un **pase de mantenimiento de estación**. El acceso se hizo con uno de los dos pases de los sospechosos.','Registro de acceso','access','pase de mantenimiento de estación'],
     ['trace','Firma provisional','En el papel donde se anotó el cambio hay **tinta azul** fresca, no harina, serrín ni lavanda. Dos personas habían usado plumas del mismo tipo.','Papel de registro','trace','tinta azul'],
     ['theory-method','Etiqueta bajo el recibo','El paquete conserva el precinto original. La etiqueta de salida está desprendida, y en su lugar hay una hoja de ruta provisional; no hay señales de intercambio, traslado a un armario ni salida del edificio.','Inspección del paquete','method','sustituir la etiqueta por una hoja provisional'],
     ['theory-motive','Aviso de la impresora','El registro contemporáneo a la retirada dice: **«Destino incorrecto por impresión. Retener el envío hasta obtener etiqueta válida.»** El destino correcto es la feria; no consta pago adicional ni rechazo a compartir la receta.','Registro de incidencias','motive','ganar tiempo para corregir un error de impresión'],
   ],
   explanation:'A las 16:30 estaban Arlo, Elara y Briar en la estación. Solo Arlo llevaba el pase necesario. La tinta confirma el registro; la etiqueta provisional y el aviso de impresión separan claramente método y motivo.'
  }
  ,{id:'ribbon',number:3,title:'El acta de la cinta dorada',scene:'Plaza del Reloj',object:'el acta del concurso de puestos',kind:'Fraude',
   intro:'Las copias de la receta llegaron a tiempo y la feria llena la plaza de música, farolillos y bollos de miel. Al cerrar la votación del mejor puesto, Elara descubre que el total del acta no coincide con las papeletas.',
   stakes:'Nadie quiere que la celebración termine en una discusión. Averigua quién modificó el recuento, de qué manera y por qué.',
   briefing:'Elara: «Las papeletas originales están aquí. No quiero que nadie se lleve una cinta que no ha ganado. Compare los registros y ayúdenos a contar bien.»',
   ending:'Jasper había añadido al acta una segunda vez los siete votos del puesto de flores, deseando que Briar ganase. Reconoce que ayudar a una amistad no justifica cambiar el resultado. El jurado repite el recuento; Briar prefiere competir con honradez y ambos colaboran en recoger las mesas. El pueblo regala al detective una postal de la feria, que quedará en su despacho.',
   crimeTime:'19:10',times:['18:20','18:50','19:10','19:40'],culprit:'jasper',
   method:'contar dos veces una columna del acta',motive:'favorecer a una amistad en el concurso',
   methodOptions:['cambiar papeletas dentro de la urna','contar dos veces una columna del acta','eliminar todos los votos de un puesto','ocultar la urna después de cerrar'],
   motiveOptions:['favorecer a una amistad en el concurso','evitar una revisión de las recetas','ganar dinero con las entradas','impedir que se abriera la feria'],
   people:[
     ['mabel','Mabel Kettle','caja de bollos','sello del jurado','harina fina',2,'su puesto competía en la feria',['Café Bellota','Plaza del Reloj','Plaza del Reloj','Café Bellota'],'Me quedé en la plaza porque entregaba los bollos. El jurado nos dejó sellar actas de recepción, pero no utilicé tinta dorada.'],
     ['arlo','Arlo Tern','bolsa de correspondencia','pase de la estación','tinta azul',1,'había traído las copias de la receta',['Estación','Plaza del Reloj','Estación','Plaza del Reloj'],'Llevé el paquete a la feria y volví a la estación para traer otro envío. No estuve allí cuando cerraron el recuento.'],
     ['elara','Elara Wick','libreta de inventario','sello del jurado','tinta dorada',3,'supervisaba el recuento y la conservación del acta',['Archivo Municipal','Plaza del Reloj','Archivo Municipal','Plaza del Reloj'],'Preparé las hojas y el sello antes del recuento. A las siete y diez estaba en el archivo comprobando las actas originales.'],
     ['briar','Briar Huxley','cinta para los ramos','llave del invernadero','tinta dorada',2,'su puesto de flores participaba en el concurso',['Jardín de Invierno','Plaza del Reloj','Plaza del Reloj','Jardín de Invierno'],'Adorné las etiquetas con tinta dorada y esperé junto a la mesa. No podía sellar actas: solo el jurado tenía acceso a ese material.'],
     ['jasper','Jasper Rooke','estuche de herramientas','sello del jurado','tinta dorada',2,'había ayudado a montar la mesa del concurso',['Taller del Relojero','Plaza del Reloj','Plaza del Reloj','Taller del Relojero'],'Me pidieron que arreglara un cajón de la mesa. Había sellos y plumas doradas. Briar se esforzó mucho en su puesto; habría sido bonito verla ganar.']
   ],
   evidence:[
     ['scene','Presencia en la mesa','Un testigo vio que la persona que alteró el acta lo hizo en **Plaza del Reloj** a las **19:10**. No distinguió la cara; varias personas seguían en la plaza.','Declaración del jurado','route','Plaza del Reloj'],
     ['access','Sello del jurado','La corrección lleva una impresión reciente del **sello del jurado**. Era uno de los tres sellos entregados para las actas y no se había prestado a nadie más.','Registro de sellos','access','sello del jurado'],
     ['trace','Tinta de la corrección','La cifra alterada está escrita en **tinta dorada**. La tinta coincide con las fichas de tres personas, pero no con el resto de plumas de la feria.','Inspección del acta','trace','tinta dorada'],
     ['theory-method','Papeletas frente al acta','Las papeletas originales están completas. La columna del puesto de flores suma siete votos, pero el total escrito añade esos mismos siete votos dos veces. Ninguna papeleta fue sustituida ni desapareció.','Recuento independiente','method','contar dos veces una columna del acta'],
     ['theory-motive','Mensaje previo al recuento','Una nota contemporánea al cambio dice: **«Ha trabajado tanto en ese puesto. Le prometí que esta vez tendría una oportunidad.»** Está ligada al puesto de flores y la cinta; no hay cobros ni problemas con las recetas.','Nota junto al acta','motive','favorecer a una amistad en el concurso']
   ],
   explanation:'La presencia deja a Mabel, Briar y Jasper; el sello deja a Mabel, Elara y Jasper; la tinta deja a Elara, Briar y Jasper. Cualquiera de dos pruebas conserva dos posibilidades. Solo al cruzar las tres queda Jasper. El recuento físico y la nota explican método y motivo.'
  }

];
const RAIL_EPISODES=[
 {id:'railmap',number:1,campaign:'rail',title:'El plano del viejo andén',scene:'Estación',object:'el plano histórico del andén',kind:'Plano desaparecido',intro:'Arlo está preparando una exposición para celebrar la reapertura del viejo andén. El plano antiguo que Elara prestó a la estación ha desaparecido de su marco.',stakes:'El plano explica cómo era el pueblo antes de que llegara el ferrocarril. Descubre quién lo retiró, cómo lo sacó y para qué.',briefing:'Arlo: «No falta dinero, ni tampoco el marco. Solo el plano. Elara nos ha pedido que lo recuperemos antes de abrir la exposición.»',briefingPerson:'Arlo Tern',
 ending:'Briar había enrollado el plano en un tubo de cartón para comprobar las antiguas lindes del jardín con un mapa del vivero. Al descubrir que lo necesitaban para la exposición, lo devuelve y prepara una copia de consulta. Elara coloca el original en el archivo. Arlo ya puede preparar el día de la reapertura.',
 crimeTime:'15:20',times:['14:30','15:00','15:20','16:00'],culprit:'briar',method:'enrollarlo dentro de un tubo de cartón',motive:'comparar los antiguos límites del jardín',
 methodOptions:['llevarlo dentro del marco','enrollarlo dentro de un tubo de cartón','doblarlo dentro de un sobre','esconderlo bajo la mesa del andén'],motiveOptions:['venderlo a un coleccionista','impedir que abriera la exposición','comparar los antiguos límites del jardín','buscar una antigua llave'],
 people:[
 ['mabel','Mabel Kettle','bandeja de tazas','llave del café','harina fina',1,'preparaba una merienda para la reapertura',['Café Bellota','Estación','Café Bellota','Café Bellota'],'Llevé tazas a la estación a las tres. Volví al café antes de que retiraran el plano.'],
 ['arlo','Arlo Tern','bolsa de correspondencia','llave del marco','tinta azul',2,'organizaba la exposición',['Estación','Plaza del Reloj','Estación','Estación'],'El marco estaba limpio. Habíamos preparado una llave para cambiar lo expuesto. Yo llevaba mi bolsa, pero la estación tenía también material de embalaje.'],
 ['elara','Elara Wick','carpeta de archivo','permiso del archivo','polen de caléndula',2,'prestó el plano de su colección',['Archivo Municipal','Estación','Estación','Archivo Municipal'],'Vi el plano a través del cristal. Briar había preguntado por la linde del jardín. Había flores en el mostrador y las estábamos catalogando.'],
 ['briar','Briar Huxley','tubo de cartón','llave del marco','polen de caléndula',3,'estudiaba las lindes del antiguo vivero',['Jardín de Invierno','Plaza del Reloj','Estación','Jardín de Invierno'],'Pedí una copia del plano para comparar las lindes. No había fotocopias preparadas, y yo llevaba un tubo para guardar un dibujo grande.'],
 ['jasper','Jasper Rooke','estuche de herramientas','llave del marco','polen de caléndula',1,'había revisado el cierre del marco',['Estación','Estación','Taller del Relojero','Plaza del Reloj'],'El cierre funcionaba a las tres. Antes fui al vivero y traje flores; a las tres y veinte estaba ya en mi taller.']
 ],
 evidence:[
 ['scene','Registro de sala','A las **15:20**, una persona retiró el plano de su marco en la **Estación**. La encargada de sala no distinguió su rostro.','Registro horario','route','Estación'],
 ['access','Cierre del marco','El cristal no está roto. Para retirar el plano se usó una **llave del marco**, una de las copias registradas.','Inventario de llaves','access','llave del marco'],
 ['trace','Polvo de la moldura','Un análisis encontró **polen de caléndula** adherido a la esquina que se tocó al retirar el plano.','Inspección de la moldura','trace','polen de caléndula'],
 ['theory-method','Papel de embalaje','En la moldura quedó una fibra cilíndrica de cartón; el plano recuperado conserva una curvatura suave sin dobleces. El marco sigue en su sitio y el plano no estaba debajo de la mesa.','Comparación de embalaje','method','enrollarlo dentro de un tubo de cartón'],
 ['theory-motive','Petición de consulta','En una solicitud escrita antes de la retirada se lee: **«Necesito comparar la linde dibujada con el plano de nuestro jardín actual.»** No hay referencia a ventas, llaves ni cierre de la exposición.','Archivo de consultas','motive','comparar los antiguos límites del jardín']
 ],
 explanation:'La presencia incluye a Arlo, Elara y Briar; la llave incluye a Arlo, Briar y Jasper; el polen incluye a Elara, Briar y Jasper. Cualquier pareja deja dos personas y las tres dejan a Briar. Las fibras y la petición explican el tubo y su intención.'
 },
 {id:'railticket',number:2,campaign:'rail',title:'La lista de la reapertura',scene:'Estación',object:'la lista de asistentes a la reapertura',kind:'Acta modificada',intro:'Con el plano recuperado, Arlo termina los preparativos de la reapertura. Sin embargo, la lista de asistentes tiene dos plazas adjudicadas sin que consten en el registro original.',stakes:'La pequeña sala tiene espacio limitado. Reconstruye quién añadió los nombres, de qué forma y qué pretendía conseguir.',briefing:'Arlo: «Los dos nombres nuevos están en el papel, no en el registro. Quiero resolverlo antes de invitar a la gente.»',briefingPerson:'Arlo Tern',
 ending:'Mabel había transcrito dos nombres de una carta de vecinos a la copia de la lista, pensando que podía reservarles sitio a dos antiguas trabajadoras de la estación. Reconoce que debió consultarlo, y Arlo abre una segunda visita para que todos tengan oportunidad. La estación estrena su cartel y Elara conserva una copia del programa.',
 crimeTime:'17:15',times:['16:10','16:40','17:15','17:45'],culprit:'mabel',method:'añadir dos nombres a una copia de la lista',motive:'reservar sitio a dos antiguas trabajadoras',
 methodOptions:['alterar los números de una entrada','añadir dos nombres a una copia de la lista','sustituir la lista original','borrar dos nombres de la lista'],motiveOptions:['cobrar dos entradas adicionales','dar prioridad al puesto del café','reservar sitio a dos antiguas trabajadoras','evitar que la estación abriera'],
 people:[
 ['mabel','Mabel Kettle','carpeta de recetas','credencial de organización','tinta verde',3,'conocía a antiguas trabajadoras de la estación',['Café Bellota','Plaza del Reloj','Estación','Café Bellota'],'Dos vecinas me dijeron que habían trabajado allí hace años y querían asistir. Llevaba la carta en mi carpeta cuando fui a ayudar a Arlo.'],
 ['arlo','Arlo Tern','bolsa de correspondencia','credencial de organización','tinta azul',3,'controlaba las plazas de la sala',['Estación','Plaza del Reloj','Estación','Estación'],'Hice una copia para el tablón. El original estaba dentro del registro. Dejé un bolígrafo verde al lado, pero escribí la hora con el mío azul.'],
 ['elara','Elara Wick','libro de actas','credencial de organización','tinta verde',2,'custodiaba el registro original',['Archivo Municipal','Estación','Archivo Municipal','Estación'],'La copia sirve para el tablón. Yo volví al archivo a buscar el programa y me llevé el bolígrafo verde con el libro de actas.'],
 ['briar','Briar Huxley','cesta de flores','llave del invernadero','polen de caléndula',1,'preparaba un adorno para la entrada',['Jardín de Invierno','Estación','Jardín de Invierno','Plaza del Reloj'],'Dejé un ramo en el andén. No me quedé para preparar la lista; volví al vivero a buscar más flores.'],
 ['jasper','Jasper Rooke','estuche de herramientas','llave del taller','tinta verde',2,'colocó el soporte del tablón',['Taller del Relojero','Plaza del Reloj','Estación','Taller del Relojero'],'Atornillé el marco del tablón. Usé un marcador verde en el plano del soporte, pero mi llave no corresponde al cajón de organización.']
 ],
 evidence:[
 ['scene','Registro del tablón','La copia fue alterada en **Estación** a las **17:15**, mientras se colocaba en su soporte. El registro confirma la presencia de tres personas.','Registro de sala','route','Estación'],
 ['access','Cajón de organización','Se abrió el cajón de copias con una **credencial de organización** antes de mostrar la lista en el tablón.','Registro del cajón','access','credencial de organización'],
 ['trace','Color de las adiciones','Los dos nombres añadidos aparecen en **tinta verde**, y ambas anotaciones son recientes. Tres personas utilizaron ese tipo de tinta.','Inspección de la lista','trace','tinta verde'],
 ['theory-method','Comparación de actas','El registro original está intacto. Los números y nombres previos de la copia coinciden; solo se añadieron dos renglones con nombres nuevos. No se suprimió ninguna plaza.','Registro original y copia','method','añadir dos nombres a una copia de la lista'],
 ['theory-motive','Carta adjunta','La carta con los dos nombres dice: **«Trabajamos en la estación hace años; nos gustaría ver cómo vuelve a abrir.»** No se solicitó dinero ni prioridad para un negocio.','Correspondencia de asistentes','motive','reservar sitio a dos antiguas trabajadoras']
 ],
 explanation:'La presencia deja Mabel, Arlo y Jasper; la credencial deja Mabel, Arlo y Elara; la tinta deja Mabel, Elara y Jasper. Solo las tres identifican a Mabel. El cotejo de actas y la carta separan método y motivo.'
 }
];
const ALL_STORY_EPISODES=[...STORY_EPISODES,...RAIL_EPISODES];
function railFinished(save){return !!save.storySolved?.railticket;}

function storyCatalog(campaign='festival'){return (campaign==='rail'?RAIL_EPISODES:STORY_EPISODES).map(({id,number,title,scene,kind,intro})=>({id,number,title,scene,kind,intro}));}
function storyUnlocked(save,id){
  const episodes=RAIL_EPISODES.some(x=>x.id===id)?RAIL_EPISODES:STORY_EPISODES;
  const index=episodes.findIndex(x=>x.id===id);
  return index===0||(index>0&&episodes.slice(0,index).every(x=>!!save.storySolved?.[x.id]));
}
function generateStoryCase(id){
  const e=ALL_STORY_EPISODES.find(x=>x.id===id);if(!e)return null;
  const suspects=e.people.map(([sid,name,item,access,trace,motiveStrength,relation,locations])=>{
    const actor=TOWN_RESIDENTS.find(r=>r.name===name);
    return {id:sid,name,role:actor.role,personality:'vecino de Bramblewick',item,access,trace,motiveStrength,relation,route:Object.fromEntries(e.times.map((t,i)=>[t,locations[i]]))};
  });
  const clues=e.evidence.map(([key,label,text,source,field,value],i)=>{
    const theoryType=field==='method'||field==='motive'?field:undefined;
    const matchedIds=suspects.filter(s=>theoryType||((field==='route'?s.route[e.crimeTime]:s[field])===value)).map(s=>s.id);
    return {id:'story-clue-'+i,label,text,source,predicateKey:key,matchedIds,...(theoryType?{theoryType}:{})};
  });
  const responsible=suspects.find(s=>s.id===e.culprit);
  return {id:'story-'+e.id,storyId:e.id,storyNumber:e.number,...(e.campaign?{storyCampaign:e.campaign,briefingPerson:e.briefingPerson}:{}),seed:hashString('story-v1|'+e.id),mode:'standard',isDaily:false,dateKey:null,templateId:'story-'+e.id,kind:e.kind,title:e.title,object:e.object,intro:e.intro,stakes:e.stakes,briefing:e.briefing,ending:e.ending,scene:e.scene,crimeTime:e.crimeTime,times:[...e.times],method:e.method,motive:e.motive,suspects,culpritId:e.culprit,focusMax:3,baseReward:110,clues,methodOptions:[...e.methodOptions],motiveOptions:[...e.motiveOptions],statements:e.people.map(row=>({suspectId:row[0],text:row[8]})),solution:{culpritId:e.culprit,culpritName:responsible.name,method:e.method,motive:e.motive,explanation:e.explanation},signature:'story-'+e.id};
}
function completeStory(save,ac){
  const id=ac?.caseData?.storyId;
  if(!ac?.solved||!id||!storyUnlocked(save,id)||save.storySolved?.[id])return false;
  (save.storySolved||(save.storySolved={}))[id]={solvedAt:ac.finishedAt||Date.now(),reward:Math.max(0,Number(ac.reward)||0)};
  return true;
}
function normalizeStoryProgress(raw){
  const out={};
  for(const e of ALL_STORY_EPISODES){
    const x=raw?.[e.id];if(!x||typeof x!=='object'||!Number.isFinite(x.solvedAt)||x.solvedAt<=0||!storyUnlocked({storySolved:out},e.id))continue;
    out[e.id]={solvedAt:x.solvedAt,reward:Math.max(0,Math.min(110,Number(x.reward)||0))};
  }
  return out;
}

// Postcards rotate by day and repeat weekly. Missing a day never removes a card.
const FESTIVAL_CARDS=[
  {id:'lanterns',name:'Farolillos de la plaza',scene:'Plaza del Reloj',caption:'Los faroles se encendieron cuando terminó el último recuento.'},
  {id:'honey',name:'Bollos de miel',scene:'Café Bellota',caption:'Mabel compartió la receta con todo el pueblo.'},
  {id:'flowers',name:'Ramos de invierno',scene:'Jardín de Invierno',caption:'Briar eligió sus flores favoritas, sin competir con nadie.'},
  {id:'letters',name:'Correspondencia de la feria',scene:'Estación',caption:'El paquete de copias llegó a tiempo.'},
  {id:'clock',name:'El reloj de la plaza',scene:'Taller del Relojero',caption:'Jasper volvió a poner los mecanismos en orden.'},
  {id:'archive',name:'Memoria de un día',scene:'Archivo Municipal',caption:'Elara archivó el acta corregida de la feria.'},
  {id:'home',name:'Un hogar en Bramblewick',scene:'Café Bellota',caption:'Al cerrar el café, todavía quedaban conversaciones pendientes.'}
];
function festivalUnlocked(save){return !!save.storySolved?.ribbon;}
function festivalCardForDay(date=dateKeyLocal()){
  const day=Date.parse(date+'T00:00:00Z')/86400000;
  const ix=Number.isFinite(day)?((Math.floor(day)%FESTIVAL_CARDS.length)+FESTIVAL_CARDS.length)%FESTIVAL_CARDS.length:0;
  return FESTIVAL_CARDS[ix];
}
function claimFestivalCard(save,date=dateKeyLocal()){
  if(!festivalUnlocked(save))return false;
  const card=festivalCardForDay(date);
  if(!Array.isArray(save.festivalCards))save.festivalCards=[];
  if(save.festivalCards.includes(card.id))return false;
  save.festivalCards.push(card.id);return true;
}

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
    officeIntro: 'new',
    villageMemories: [],
    settings: { reducedMotion: false, sound: false, music: true, effects: true, volume: .45 },
    statsByKind: {},
    residentJournal: {entries:[],seenCases:[]},
    storySolved: {},
    festivalCards: [],
    errands: {},
    discoveries: [],
    carillon: normalizeCarillon(null),
    mosaic: normalizeMosaic(null),
    newspaper: {},
    paperSequences: {}
  };
}

const isRecord = x => !!x && typeof x==='object' && !Array.isArray(x);
const natural = (value,fallback=0) => Number.isSafeInteger(value)&&value>=0?value:fallback;
const validDate = n => Number.isFinite(n)&&n>0&&n<=8640000000000000?n:null;
function normalizeActiveCase(raw){
  if(!isRecord(raw)||!isRecord(raw.caseData))return null;
  let c=raw.caseData;
  try{
    // Old procedural saves predate the two reconstruction options.
    if(!Array.isArray(c.methodOptions)||!Array.isArray(c.motiveOptions)){
      if(!Number.isFinite(c.seed))return null;
      c=c.storyId?generateStoryCase(c.storyId):generateCase(c.seed,['quick','standard','long'].includes(c.mode)?c.mode:'standard',{isDaily:c.isDaily===true,dateKey:c.dateKey||null});
    }
    if(!c||!Array.isArray(c.suspects)||!Array.isArray(c.clues)||!Array.isArray(c.times)||!c.times.length||!isRecord(c.solution)||typeof c.id!=='string'||typeof c.title!=='string'||!Number.isSafeInteger(c.focusMax)||c.focusMax<0||!Number.isFinite(c.baseReward)||
      c.suspects.some(s=>!isRecord(s)||typeof s.id!=='string'||typeof s.name!=='string'||!isRecord(s.route)||c.times.some(t=>typeof s.route[t]!=='string'))||
      c.clues.some(cl=>!isRecord(cl)||typeof cl.id!=='string'||typeof cl.text!=='string'||!Array.isArray(cl.matchedIds))||!verifyCase(c).ok)return null;
    const people=new Set(c.suspects.map(s=>s.id)),clues=new Set(c.clues.map(cl=>cl.id));
    const validIds=(value,ids)=>Array.isArray(value)?[...new Set(value.filter(id=>ids.has(id)))]:[];
    const draft=isRecord(raw.resolutionDraft)?raw.resolutionDraft:{};
    const ac={...raw,caseData:c,revealed:validIds(raw.revealed,clues),interviewed:validIds(raw.interviewed,people),marks:Object.fromEntries(Object.entries(isRecord(raw.marks)?raw.marks:{}).filter(([id,v])=>people.has(id)&&['suspect','clear'].includes(v))),wrongCount:natural(raw.wrongCount),focus:Math.min(c.focusMax,natural(raw.focus,c.focusMax)),solved:raw.solved===true,reward:natural(raw.reward),replay:raw.replay===true,startedAt:validDate(raw.startedAt)||Date.now(),finishedAt:validDate(raw.finishedAt),resolutionDraft:{culpritId:people.has(draft.culpritId)?draft.culpritId:'',method:c.methodOptions.includes(draft.method)?draft.method:'',motive:c.motiveOptions.includes(draft.motive)?draft.motive:''}};
    if(!isRecord(ac.lastAttempt)||!Number.isInteger(ac.lastAttempt.correctCount)||ac.lastAttempt.correctCount<0||ac.lastAttempt.correctCount>3)delete ac.lastAttempt;
    ac.board=normalizeBoard(ac);ac.comparison=normalizeComparison(ac);ac.observations=normalizeObservations(ac);ac.routeBoard=normalizeRouteBoard(ac);
    return ac;
  }catch{return null;}
}
function normalizeSave(save) {
  const base = defaultSave();
  if (!isRecord(save)) return base;
  const merged = { ...base, ...save };
  for(const k of ['coins','reputation','solved','perfect','wrongAccusations','endlessCounter'])merged[k]=natural(save[k],base[k]);
  merged.endlessCounter=Math.max(1,merged.endlessCounter);merged.perfect=Math.min(merged.perfect,merged.solved);
  merged.createdAt=validDate(save.createdAt)||base.createdAt;
  merged.dailySolved=Object.fromEntries(Object.entries(isRecord(save.dailySolved)?save.dailySolved:{}).filter(([d,v])=>validPaperDate(d)&&isRecord(v)&&validDate(v.solvedAt)).map(([d,v])=>[d,{...v,solvedAt:validDate(v.solvedAt),reward:natural(v.reward),title:typeof v.title==='string'?v.title:''}]));
  const knownAchievements=new Set(achievementDefinitions().map(a=>a.id));
  merged.achievements=Object.fromEntries(Object.entries(isRecord(save.achievements)?save.achievements:{}).filter(([id,v])=>knownAchievements.has(id)&&validDate(v)));
  merged.settings = { ...base.settings, ...(isRecord(save.settings)?save.settings:{}) };
  for (const k of ['reducedMotion','sound','music','effects']) merged.settings[k]=typeof merged.settings[k]==='boolean'?merged.settings[k]:base.settings[k];
  merged.settings.volume=Number.isFinite(merged.settings.volume)?Math.max(0,Math.min(1,merged.settings.volume)):base.settings.volume;
  merged.statsByKind=Object.fromEntries(Object.entries(isRecord(save.statsByKind)?save.statsByKind:{}).filter(([k,v])=>k.length<=100&&Number.isSafeInteger(v)&&v>=0));
  const owned=new Set(DECOR.map(d=>d.id));
  merged.ownedDecor=Array.isArray(save.ownedDecor)?[...new Set(save.ownedDecor.filter(id=>owned.has(id)))]:[];
  merged.equippedDecor=Array.isArray(save.equippedDecor)?[...new Set(save.equippedDecor.filter(id=>merged.ownedDecor.includes(id)))].slice(0,6):[];
  merged.version = GAME_VERSION;
  merged.residentJournal = normalizeResidentJournal(save.residentJournal);
  merged.villageMemories = normalizeVillageMemories(save.villageMemories);
  merged.storySolved = normalizeStoryProgress(save.storySolved);
  merged.errands=normalizeErrands(save.errands);
  merged.discoveries=normalizeDiscoveries(merged,save.discoveries);
  merged.carillon=normalizeCarillon(save.carillon);
  merged.mosaic=normalizeMosaic(save.mosaic);
  merged.newspaper=normalizeNewspapers(save.newspaper);
  merged.paperSequences=normalizeSequences(save.paperSequences);
  merged.festivalCards = festivalUnlocked(merged)&&Array.isArray(save.festivalCards)?[...new Set(save.festivalCards.filter(id=>FESTIVAL_CARDS.some(c=>c.id===id)))]:[];
  merged.activeCase=normalizeActiveCase(save.activeCase);
  merged.officeIntro=['new','skip','done'].includes(save.officeIntro)?save.officeIntro:'skip';
  if(merged.errands.seeds?.done)merged.officeIntro='done';
  else if(merged.activeCase||merged.solved>0)merged.officeIntro='skip';
  if (merged.activeCase?.solved) recordResidentCase(merged,merged.activeCase,dateKeyLocal(new Date(merged.activeCase.finishedAt||Date.now())));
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
      relation:pick(rng,['amistad antigua con otra persona implicada','rivalidad reciente dentro del pueblo','relación profesional con el asunto','vecindad cordial con las personas afectadas','desacuerdo pendiente relacionado con el caso','favor personal que todavía estaba por devolver','conocidos del pueblo con trato frecuente'])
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

  add('scene','Presencia en el lugar',`Los registros sitúan a la persona responsable en **${scene}** a las **${crimeTime}**, justo dentro de la ventana del incidente.`, s => s.route[crimeTime] === scene, 3);

  const beforeTimes = Object.keys(culprit.route).filter(t=>t<crimeTime);
  const afterTimes = Object.keys(culprit.route).filter(t=>t>crimeTime);
  if (beforeTimes.length) {
    const t = pick(rng,beforeTimes); const loc = culprit.route[t];
    add(`route-${t}`,'Movimiento anterior',`Un testigo fiable vio a la persona responsable cerca de **${loc}** a las **${t}**. Cruza ese dato con la cronología verificada.`, s=>s.route[t]===loc, 2);
  }
  if (afterTimes.length) {
    const t = pick(rng,afterTimes); const loc = culprit.route[t];
    add(`route-${t}`,'Movimiento posterior',`Poco después del incidente, la persona responsable pasó por **${loc}** alrededor de las **${t}**.`, s=>s.route[t]===loc, 2);
  }

  // Physical/profile clues. Each is written as an in-world finding and must match more than one suspect to be selected.
  add('access','Llave o credencial',`Para actuar sin forzar nada hacía falta disponer de **${culprit.access}**. Más de una persona del expediente podía tener ese acceso.`, s=>s.access===culprit.access, 2);
  add('trace','Rastro material',`En la zona relevante apareció **${culprit.trace}**. El rastro no identifica a una sola persona por sí mismo, pero sí permite reducir el grupo.`, s=>s.trace===culprit.trace, 2);

  const group = roleGroup(culprit.role);
  add('role-group','Tipo de actividad',`Una comprobación externa sitúa a la persona responsable en un trabajo relacionado con **${group}**.`, s=>roleGroup(s.role)===group, 1);

  const itemKind = itemCategory(culprit.item);
  add('item-kind','Objeto asociado',`El indicio recuperado encaja con alguien que llevaba una **${itemKind}** en ese tramo horario.`, s=>itemCategory(s.item)===itemKind, 1);

  const level = culprit.motiveStrength;
  add('motive','Interés en el asunto',`Las conversaciones previas indican que la persona responsable tenía un interés **${level===1?'débil':level===2?'moderado':'fuerte'}** en que el asunto terminara de otra manera. Ese dato aparece al entrevistar a los sospechosos.`, s=>s.motiveStrength===level, 1);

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
        key:'fallback-pair', label:'Detalle del objeto visto',
        text:`Un testigo no vio bien a la persona, pero sí pudo reducir el objeto que llevaba a dos posibilidades: **${culprit.item}** o **${outsider.item}**.`,
        test:s=>s.item===culprit.item || s.item===outsider.item, weight:4
      });
    } else {
      chosen.push({
        key:'fallback-item', label:'Detalle del objeto visto',
        text:`La marca recuperada coincide con el objeto descrito como **${culprit.item}**.`,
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
    motive:pick(rng,compatibleMotives(template.kind)),
    method:pick(rng,compatibleMethods(template.kind)),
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
    {label:'Registro',text:'Los horarios recogidos en la cronología proceden de fuentes independientes y pueden usarse como hechos objetivos.'},
    {label:'Acceso a la escena',text:`No se detectó una entrada forzada reciente en **${scene}**; cualquier acceso relevante debe encajar con los datos del expediente.`},
    {label:'Estado previo',text:`La última comprobación fiable sitúa **${caseData.object}** en condiciones normales antes de la ventana investigada.`},
    {label:'Una sola acción',text:'Los tiempos y registros no sostienen una cadena de acciones de varias personas; el expediente se ha construido alrededor de una única responsable.'}
  ]);
  let supportIndex=0;
  while(suspectClues.length<modeCfg.clues){
    const x=supportPool[supportIndex % supportPool.length];
    suspectClues.push({id:`support-${supportIndex}`,label:x.label,text:x.text,source:'Comprobación de expediente',predicateKey:`support-${supportIndex}`,matchedIds:suspects.map(s=>s.id),supportOnly:true});
    supportIndex++;
  }

  // Final reconstruction uses an independent RNG so adding it never changes an existing daily's core case.
  const theoryRng = mulberry32(hashString(`${seed >>> 0}|reconstruction-v2`));
  const methodDecoys = sample(theoryRng, compatibleMethods(caseData.kind).filter(x=>x!==caseData.method), 3);
  const motiveDecoys = sample(theoryRng, compatibleMotives(caseData.kind).filter(x=>x!==caseData.motive), 3);
  caseData.methodOptions = shuffle(theoryRng,[caseData.method,...methodDecoys]);
  caseData.motiveOptions = shuffle(theoryRng,[caseData.motive,...motiveDecoys]);
  const allSuspectIds = suspects.map(s=>s.id);
  const reconstructionClues = shuffle(theoryRng,[
    {
      id:'theory-method',
      label:'Cómo se cometió',
      text:METHOD_EVIDENCE[caseData.method],
      source:'Análisis técnico',
      predicateKey:'theory-method',
      matchedIds:allSuspectIds,
      theoryType:'method'
    },
    {
      id:'theory-motive',
      label:'Qué estaba en juego',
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
    explanation:`Al cruzar horarios, presencia, accesos, objetos y rastros, ${culprit.name} es la única persona que sigue siendo compatible con todas las pruebas del expediente.`
  };
  caseData.signature = `${template.id}|${scene}|${culprit.name}|${caseData.method}|${caseData.motive}|${suspects.map(s=>s.name).join(',')}`;
  return caseData;
}

// Public information only: a quick route into the investigation, never an evaluator.
// Bookkeeping for a player's hypothesis, independent of the correct answers.
function resolutionDraftState(ac){
 const c=ac?.caseData;if(!c||!Array.isArray(c.suspects)||!Array.isArray(c.methodOptions)||!Array.isArray(c.motiveOptions))return null;
 const fields={culpritId:c.suspects.map(s=>s.id),method:[...c.methodOptions],motive:[...c.motiveOptions]};
 const raw=ac.resolutionDraft||{},draft=Object.fromEntries(Object.keys(fields).map(k=>[k,fields[k].includes(raw[k])?raw[k]:'']));
 return {fields,draft,count:Object.values(draft).filter(Boolean).length};
}
function pickResolution(ac,field,value){
 if(!ac||ac.solved)return false;
 const s=resolutionDraftState(ac);if(!s||!Object.hasOwn(s.fields,field)||!s.fields[field].includes(value))return false;
 ac.resolutionDraft={...s.draft,[field]:value};return true;
}
function evaluateResolution(ac){
 if(!ac||ac.solved)return null;
 const s=resolutionDraftState(ac);if(!s||s.count!==3)return null;
 const c=ac.caseData;
 return Number(s.draft.culpritId===c.culpritId)+Number(s.draft.method===c.method)+Number(s.draft.motive===c.motive);
}

function investigationDesk(ac){
 const c=ac?.caseData;if(!c||!Array.isArray(c.clues)||!Array.isArray(c.suspects)||!c.times?.includes(c.crimeTime))return null;
 const revealed=new Set(ac.revealed||[]);
 const unopened=c.clues.findIndex(cl=>!revealed.has(cl.id));
 const i=unopened>=0?unopened:0;
 const cl=c.clues[i];
 return {scene:c.scene,time:c.crimeTime,object:c.object,report:cl?{id:cl.id,number:i+1,opened:revealed.has(cl.id)}:null,peopleAtScene:c.suspects.filter(s=>s.route?.[c.crimeTime]===c.scene).map(s=>({id:s.id,name:s.name})),totalPeople:c.suspects.length};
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
  const wrongPenalty = natural(wrongCount) * 12;
  return Math.max(20, caseData.baseReward - wrongPenalty);
}

function levelFromReputation(rep) {
  const level = Math.floor(Math.sqrt(Math.max(0,rep)/120)) + 1;
  const currentFloor = 120*(level-1)*(level-1);
  const nextFloor = 120*level*level;
  return { level, currentFloor, nextFloor, progress:(rep-currentFloor)/(nextFloor-currentFloor) };
}

const CAREER_STAGES=[
 {n:1,title:'Primer caso',desc:'Abre tu agencia'},{n:10,title:'Detective habitual',desc:'Gana la confianza del pueblo'},{n:50,title:'Nombre conocido',desc:'Consolida tu trayectoria'},{n:100,title:'Leyenda de Bramblewick',desc:'El gran reconocimiento'}
];
function careerGoals(save){
 const solved=natural(save.solved),next=CAREER_STAGES.find(x=>solved<x.n)||null,last=CAREER_STAGES.filter(x=>solved>=x.n).at(-1)||null;
 const from=last?.n||0,to=next?.n||100,span=to-from;
 const lv=levelFromReputation(natural(save.reputation));
 const coins=natural(save.coins),owned=new Set(save.ownedDecor||[]);
 const item=getDecorCatalog().filter(x=>!owned.has(x.id)).sort((a,b)=>a.price-b.price)[0]||null;
 const decor=item?{id:item.id,name:item.name,price:item.price,missing:Math.max(0,item.price-coins)}:null;
 const stories=['festival','rail'].map(campaign=>{const chapters=storyCatalog(campaign),done=chapters.filter(x=>save.storySolved?.[x.id]).length;return {campaign,done,total:chapters.length,next:chapters.find(x=>!save.storySolved?.[x.id]&&storyUnlocked(save,x.id))||null};});
 return {next,last,segment:{value:next?solved-from:100,max:next?span:100,percent:next?100*(solved-from)/span:100},remaining:next?next.n-solved:0,level:lv.level,reputationNeeded:lv.nextFloor-natural(save.reputation),decor,stories};
}

function achievementDefinitions() {
  return [
    {id:'first', name:'Primer caso', desc:'Resuelve tu primer caso.', test:s=>s.solved>=1},
    {id:'ten', name:'Detective habitual', desc:'Resuelve 10 casos.', test:s=>s.solved>=10},
    {id:'fifty', name:'Nombre conocido', desc:'Resuelve 50 casos.', test:s=>s.solved>=50},
    {id:'century', name:'Leyenda de Bramblewick', desc:'Resuelve 100 casos.', test:s=>s.solved>=100},
    {id:'perfect5', name:'Ojo clínico', desc:'Resuelve 5 casos sin ningún intento fallido.', test:s=>s.perfect>=5},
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

function dayPhase(hour){return hour>=6&&hour<12?'morning':hour>=12&&hour<19?'afternoon':'night';}

// Short authored village commissions; deliberately independent of the case generator.
const ERRANDS=[
 {id:'post',title:'La ruta de los sobres',client:'Arlo Tern',place:'Oficina de correos',intro:'El viento ha mezclado las etiquetas de cuatro sobres. Ayuda a Arlo a reconstruir la ruta de reparto.',kind:'order',instruction:'Coloca las cuatro entregas en el orden de la ruta.',options:[{id:'garden',label:'Vivero'},{id:'clock',label:'Relojería'},{id:'cafe',label:'Café Bellota'},{id:'archive',label:'Archivo'}],clues:[{name:'Arlo Tern',text:'El archivo va justo después del café. La relojería es mi última parada.'},{name:'Mabel Kettle',text:'Vi a Arlo en el café antes de que entregara los sobres del vivero.'}],solution:['cafe','archive','garden','clock'],ending:'Arlo recupera su ruta. Te regala el primer sello de su colección.',reward:15,stamp:'Correo'},
 {id:'seeds',title:'Las semillas de la señora Bellota',client:'Briar Huxley',place:'Vivero',intro:'Cuatro paquetes han perdido sus etiquetas de destinatario. Uno es el encargo de Mabel para el jardín del café.',kind:'pick',instruction:'Examina los paquetes y escoge el que coincide con ambas indicaciones.',options:[{id:'sun-red',label:'Sol · cordón rojo',symbol:'sun',color:'#a35a49'},{id:'moon-green',label:'Luna · cordón verde',symbol:'moon',color:'#547761'},{id:'sun-green',label:'Sol · cordón verde',symbol:'sun',color:'#547761'},{id:'moon-red',label:'Luna · cordón rojo',symbol:'moon',color:'#a35a49'}],clues:[{name:'Briar Huxley',text:'Los paquetes para flores de sombra llevan una luna. Mabel me pidió flores de sombra.'},{name:'Mabel Kettle',text:'Até el encargo con un cordón verde, del mismo color que mis macetas.'}],solution:['moon-green'],ending:'Las semillas llegan al jardín del café. Briar dibuja una ramita en tu cuaderno.',reward:15,stamp:'Vivero'},
 {id:'clock',title:'El reloj de la biblioteca',client:'Jasper Rooke',place:'Relojería',intro:'El reloj de la sala de lectura se detuvo. Jasper necesita recordar a qué hora para comparar el mecanismo con el registro del archivo.',kind:'pick',instruction:'Selecciona el reloj que marca la hora exacta.',options:[{id:'315',label:'3:15',hour:3,minute:15},{id:'245',label:'2:45',hour:2,minute:45},{id:'345',label:'3:45',hour:3,minute:45},{id:'215',label:'2:15',hour:2,minute:15}],clues:[{name:'Jasper Rooke',text:'La manecilla de los minutos apuntaba al nueve; eso sí que lo recuerdo.'},{name:'Elara Wick',text:'Cuando se paró, aún no habían dado las tres, pero ya habían pasado las dos.'}],solution:['245'],ending:'Jasper repara el reloj y Elara vuelve a abrir la sala de lectura. Recibes su sello de relojero.',reward:15,stamp:'Relojería'}
];
function validErrandDraft(e,d){return Array.isArray(d)&&d.length<=(e.kind==='order'?e.options.length:1)&&new Set(d).size===d.length&&d.every(id=>e.options.some(o=>o.id===id));}
function correctErrand(e,d){return validErrandDraft(e,d)&&d.length===e.solution.length&&d.every((id,i)=>id===e.solution[i]);}
function normalizeErrands(raw){
 const out={};for(const e of ERRANDS){const r=raw?.[e.id];if(!r||typeof r!=='object')continue;const seen=Array.isArray(r.seen)?[...new Set(r.seen.filter(n=>e.clues.some(c=>c.name===n)))]:[],draft=validErrandDraft(e,r.draft)?[...r.draft]:[];out[e.id]={seen,draft,done:r.done===true&&seen.length===e.clues.length&&correctErrand(e,draft)};}return out;
}
function errandState(save,id){return save.errands?.[id]||{seen:[],draft:[],done:false};}
function editErrand(save,id){if(!ERRANDS.some(e=>e.id===id))return null;if(!save.errands)save.errands={};return save.errands[id]||(save.errands[id]={seen:[],draft:[],done:false});}
function hearErrand(save,id,name){
 const e=ERRANDS.find(e=>e.id===id),clue=e?.clues.find(c=>c.name===name);if(!clue)return false;const r=editErrand(save,id);if(r.done||r.seen.includes(name))return false;
 r.seen.push(name);const resident=residentRoster(save).find(p=>p.fixed&&p.name===name);if(resident)meetResident(save,resident.key);return true;
}
function chooseErrand(save,id,option){
 const e=ERRANDS.find(e=>e.id===id);if(!e||!e.options.some(o=>o.id===option))return false;const r=editErrand(save,id);if(r.done)return false;
 if(e.kind==='order'){r.draft=r.draft.includes(option)?r.draft.filter(o=>o!==option):[...r.draft,option];}else r.draft=[option];return true;
}
function resetErrandDraft(save,id){const r=editErrand(save,id);if(!r||r.done)return false;r.draft=[];return true;}
function completeErrand(save,id){
 const e=ERRANDS.find(e=>e.id===id);if(!e)return 'invalid';const r=editErrand(save,id);if(r.done)return 'done';if(r.seen.length!==e.clues.length||r.draft.length!==e.solution.length)return 'incomplete';if(!correctErrand(e,r.draft))return 'incorrect';r.done=true;save.coins+=e.reward;return 'success';
}

// Office welcome reuses the existing seeds commission and its one-time payout.
function officeWelcomeStep(save){
 if(save.officeIntro!=='new'||save.activeCase||save.solved>0||errandState(save,'seeds').done)return 'return';
 const seen=errandState(save,'seeds').seen;
 return !seen.includes('Mabel Kettle')?'mabel':!seen.includes('Briar Huxley')?'briar':'deduce';
}
function officeWelcomeHear(save,name){
 const step=officeWelcomeStep(save);
 if((step==='mabel'&&name==='Mabel Kettle')||(step==='briar'&&name==='Briar Huxley'))return hearErrand(save,'seeds',name);
 return false;
}
function officeWelcomeChoose(save,id){return officeWelcomeStep(save)==='deduce'&&chooseErrand(save,'seeds',id);}
function officeWelcomeFinish(save){
 if(officeWelcomeStep(save)!=='deduce')return 'incomplete';
 const result=completeErrand(save,'seeds');
 if(result==='success')save.officeIntro='done';
 return result;
}

// Free-roaming neighbourhood; not a case timeline or evidence.
const VILLAGE_PLACES=[
 {id:'cafe',name:'Café Bellota',short:'Café Bellota',owner:'Mabel Kettle',errand:'seeds',description:'Huele a té tostado, miel y pan recién hecho.',changed:'Las macetas de Mabel están llenas de flores de sombra gracias a tu encargo.'},
 {id:'post',name:'Oficina de correos',short:'Correos',owner:'Arlo Tern',errand:'post',description:'Los sobres esperan junto a las cajas de reparto.',changed:'La correspondencia está ordenada y preparada para salir.'},
 {id:'archive',name:'Archivo Municipal',short:'Archivo',owner:'Elara Wick',errand:'clock',description:'La sala de lectura guarda las historias del pueblo.',changed:'El reloj reparado marca la hora; Elara ha vuelto a abrir la sala de lectura.'},
 {id:'garden',name:'Jardín de Invierno',short:'Vivero',owner:'Briar Huxley',errand:'seeds',description:'La luz atraviesa los cristales entre helechos y camelias.',changed:'Briar ha preparado una nueva bandeja de brotes para el café.'},
 {id:'clock',name:'Taller del Relojero',short:'Relojería',owner:'Jasper Rooke',errand:'clock',description:'Los pequeños mecanismos ocupan todo el banco de trabajo.',changed:'El reloj de la biblioteca funciona; Jasper ha dejado libre la mesa de reparación.'},
 {id:'station',name:'Estación de Bramblewick',short:'Estación',owner:'Nora Vale',description:'Un andén de piedra, maletas y un reloj que espera nuevas historias.'}
];
// Street-level coordinates in the village's 100×100 map space; paths avoid the fountain.
const VILLAGE_FOOT={cafe:[13,39],archive:[37,39],post:[63,39],station:[87,39],garden:[19,60],office:[50,60],clock:[81,60]};
function villageWalkPath(from,to){
 const start=VILLAGE_FOOT[from],end=VILLAGE_FOOT[to];if(!start||!end)return [];
 if(from===to)return [[...start]];
 const north=start[1]<50, endNorth=end[1]<50;
 if(north===endNorth)return [[...start],[...end]];
 const crossing=start[0]+end[0]<100?37:63;
 const raw=[[...start],[crossing,start[1]],[crossing,end[1]],[...end]];
 return raw.filter((v,i)=>!i||v[0]!==raw[i-1][0]||v[1]!==raw[i-1][1]);
}
const VILLAGE_ROUTINES={
 'Mabel Kettle':[['cafe','Prepara la primera tetera.',27],['cafe','Sirve bollos junto a la ventana.',66],['cafe','Limpia el mostrador.',42]],
 'Arlo Tern':[['post','Clasifica las cartas de la mañana.',27],['cafe','Toma un té durante su descanso.',22],['clock','Recoge su reloj antes de volver a casa.',71]],
 'Elara Wick':[['archive','Ordena las fichas del catálogo.',72],['garden','Busca flores para prensar entre los libros.',24],['archive','Lee junto a la lámpara.',37]],
 'Briar Huxley':[['garden','Riega las macetas del invernadero.',73],['garden','Trasplanta unos esquejes.',62],['garden','Revisa los brotes antes de irse.',40]],
 'Jasper Rooke':[['clock','Ajusta los engranajes del taller.',26],['clock','Prueba un reloj de bolsillo.',65],['clock','Recibe a Arlo junto al banco.',33]],
 'Nora Vale':[['station','Ordena los billetes y comprueba el reloj.',22],['cafe','Descansa con una taza de té.',44],['station','Revisa los faroles del andén.',24]],
 'Tobias Reed':[['station','Encuaderna un cuaderno en el banco.',78],['archive','Consulta los antiguos registros de viaje.',78],['station','Recoge su caja de herramientas.',78]]
};
function villageState(save,hour=new Date().getHours()){
 const phase=dayPhase(hour),i=phase==='morning'?0:phase==='afternoon'?1:2;
 const stage=railFinished(save)?2:save.storySolved?.railmap?1:0;
 const people=TOWN_RESIDENTS.map(r=>{const [place,activity,x]=VILLAGE_ROUTINES[r.name][i];return {...r,key:residentKey(r),place,activity:r.name==='Nora Vale'&&place==='station'&&stage===2?(i===0?'Revisa los billetes de la reapertura.':'Enciende los faroles del andén restaurado.'):activity,x};});
 return {phase,people,places:VILLAGE_PLACES.map(p=>({...p,stationStage:p.id==='station'?stage:undefined,restored:p.errand?errandState(save,p.errand).done:false,railRestored:(p.id==='archive'&&!!save.storySolved?.railmap)||(p.id==='post'&&railFinished(save)),people:people.filter(r=>r.place===p.id)}))};
}

// Short, authored slices of the town's ordinary life. Never clues or currency.
const SCENE=(id,place,phase,people,title,variants,invitation,reply,listen)=>({id,place,phase,people,title,variants,invitation,reply,listen});
const SCENE_CATALOG=[
 SCENE('station-morning','station','morning',['Nora Vale','Tobias Reed'],'El primer tren',[
  [['Nora Vale','Estoy ordenando los billetes antiguos. Cuando el andén esté listo, quiero que cada uno tenga su sitio.'],['Tobias Reed','Los guardaré en un álbum. Hasta las esquinas dobladas cuentan historias.']],
  [['Nora Vale','Ya tenemos el plano histórico. Falta preparar la reapertura.'],['Tobias Reed','He dejado un hueco en el álbum para el nuevo programa.']],
  [['Nora Vale','Hoy he vuelto a sellar billetes junto al reloj. Bramblewick ya no se siente tan lejos.'],['Tobias Reed','El primer viajero me pidió que anotara su nombre en el cuaderno.']]
 ],'Decir que guardarías un billete.','Nora sonríe. «Los pequeños viajes también merecen un recuerdo.»','Tobias cierra el álbum. «Me gusta que alguien se detenga a escuchar.»'),
 SCENE('station-night','station','night',['Nora Vale','Tobias Reed'],'La última luz',[
  [['Tobias Reed','Voy a guardar las herramientas. La estación está tan tranquila cuando cae la noche.'],['Nora Vale','Dejaré una luz encendida junto al reloj.']],
  [['Nora Vale','El plano vuelve a estar en el pueblo. Mañana seguiremos arreglando el andén.'],['Tobias Reed','He preparado un cuaderno para el día de la reapertura.']],
  [['Nora Vale','El último viajero ya se ha marchado. Apagaré los faroles uno a uno.'],['Tobias Reed','Mañana habrá más historias que encuadernar.']]
 ],'Ofrecer cerrar la puerta al salir.','Nora asiente. «Gracias, detective. Nos vemos mañana.»','Se escucha el roce del último farol al apagarse.'),
 SCENE('cafe-afternoon','cafe','afternoon',['Mabel Kettle','Arlo Tern','Nora Vale'],'Una taza entre amigos',[
  [['Mabel Kettle','He guardado los bollos de miel para el descanso.'],['Arlo Tern','Hoy he repartido tantas cartas que casi olvido comer.'],['Nora Vale','Entonces nos sentamos un momento. El andén puede esperar.']],
  [['Arlo Tern','Un vecino dejó una postal dibujada en su buzón. No llevaba destinatario.'],['Mabel Kettle','Ponla en nuestra pared. Que cualquiera pueda disfrutarla.'],['Nora Vale','Eso suena a Bramblewick.']]
 ],'Pedir una taza de té.','Mabel sirve otra taza. «Aquí siempre hay sitio para ti.»','Mabel acerca el plato de bollos a sus amigos.'),
 SCENE('garden-afternoon','garden','afternoon',['Elara Wick','Briar Huxley'],'Flores entre páginas',[
  [['Elara Wick','Me llevo una hoja caída para marcar una página del cuaderno.'],['Briar Huxley','Elige la que ya está seca. Las demás necesitan seguir creciendo.']],
  [['Briar Huxley','Las semillas ya están en el café. Qué bien sienta ver una maceta nueva.'],['Elara Wick','Guardaré una hoja para recordar esta tarde.']]
 ],'Elegir una hoja caída también.','Elara sonríe. «Los libros guardan lugares, no solo palabras.»','Briar recoge una maceta y Elara se guarda la hoja.'),
 SCENE('clock-night','clock','night',['Jasper Rooke','Arlo Tern'],'El tiempo de los vecinos',[
  [['Arlo Tern','Cuando termino el reparto, siempre me pregunto si mi reloj se adelanta.'],['Jasper Rooke','Probemos el mecanismo. No todo se arregla corriendo.']],
  [['Jasper Rooke','El reloj de la biblioteca ya marca bien la hora.'],['Arlo Tern','Ahora sí podré llegar a tiempo a la sala de lectura.']]
 ],'Recordarles que mañana hay otro día.','Jasper ríe. «Nunca está de más que un detective nos recuerde eso.»','Arlo escucha el tic-tac y se guarda el reloj.')
];
function sceneVariant(save,scene,date){
 if(scene.id.startsWith('station-'))return railFinished(save)?2:save.storySolved?.railmap?1:0;
 if(scene.id==='garden-afternoon')return errandState(save,'seeds').done?1:0;
 if(scene.id==='clock-night')return errandState(save,'clock').done?1:0;
 return Math.abs(Math.floor(Date.parse(date+'T00:00:00Z')/86400000))%2;
}
function sceneByKey(key){
 if(typeof key!=='string')return null;
 const [id,index,...rest]=key.split(':');if(rest.length||!/^\d+$/.test(index||''))return null;
 const scene=SCENE_CATALOG.find(x=>x.id===id),v=Number(index);
 if(!scene||!scene.variants[v])return null;
 return {key:id+':'+v,id,variant:v,place:scene.place,phase:scene.phase,people:[...scene.people],title:scene.title,lines:scene.variants[v].map(([speaker,text])=>({speaker,text})),invitation:scene.invitation,reply:scene.reply,listen:scene.listen};
}
function normalizeVillageMemories(raw){
 if(!Array.isArray(raw))return [];
 const seen=new Set(),out=[];
 for(const entry of raw){
  const scene=sceneByKey(entry?.key);
  if(!scene||seen.has(scene.key)||!validPaperDate(entry.date)||!['join','listen'].includes(entry.choice))continue;
  seen.add(scene.key);out.push({key:scene.key,date:entry.date,choice:entry.choice});
 }
 return out;
}
function villageScene(save,place,hour=new Date().getHours(),date=dateKeyLocal()){
 if(!validPaperDate(date)||!Number.isInteger(hour)||hour<0||hour>23)return null;
 const town=villageState(save,hour),p=town.places.find(p=>p.id===place);if(!p)return null;
 const scene=SCENE_CATALOG.find(s=>s.place===place&&s.phase===town.phase&&s.people.every(name=>p.people.some(r=>r.name===name)));
 if(!scene)return null;
 const entry=sceneByKey(scene.id+':'+sceneVariant(save,scene,date));
 return {...entry,date,hour,remembered:normalizeVillageMemories(save.villageMemories).some(m=>m.key===entry.key)};
}
function recordVillageScene(save,snapshot,choice){
 if(!snapshot||!['join','listen'].includes(choice))return false;
 // Recheck the recorded start context, not the clock at the end of the dialogue.
 const live=villageScene(save,snapshot.place,snapshot.hour,snapshot.date);
 if(!live||live.key!==snapshot.key)return false;
 const entries=normalizeVillageMemories(save.villageMemories);
 if(entries.some(m=>m.key===live.key))return false;
 entries.push({key:live.key,date:live.date,choice});save.villageMemories=entries;return true;
}
function villageSceneMemories(save,person){
 return normalizeVillageMemories(save.villageMemories).map(m=>({...sceneByKey(m.key),date:m.date,choice:m.choice})).filter(m=>!person||m.people.includes(person));
}

// Presentation only. Preserve the deterministic dossier, but avoid the old
// culprit-only generic "guarded" quotes accidentally functioning as a spoiler.
function interviewPresentation(ac,id){
 const c=ac?.caseData,p=c?.suspects.find(x=>x.id===id);
 if(!p||!ac.interviewed?.includes(id))return null;
 if(c.storyId){const actual=c.statements.find(x=>x.suspectId===id);return {label:'Declaración',text:actual?.text||'',quoted:true};}
 const time=c.crimeTime,location=p.route[time];
 const adjacent=c.times.find(t=>t>time)||[...c.times].reverse().find(t=>t<time);
 const route=adjacent&&p.route[adjacent]? ` A las ${adjacent}, consta en ${p.route[adjacent]}.`:'';
 return {label:'Registro contrastado',text:`A las ${time}, figura en ${location}.${route}`,quoted:false};
}
const METHOD_SCOPE={
 'una llave copiada':'access','un acceso de servicio':'access','una puerta dejada sin cerrar':'access',
 'una nota falsa':'opportunity','una distracción durante el evento':'opportunity','un corte de luz oportuno':'opportunity',
 'un escondite preparado':'concealment','una coartada fabricada':'concealment',
 'un cambio de etiquetas':'action','un intercambio de paquetes':'action','una sustitución preparada de antemano':'action','una manipulación durante una revisión':'action','un documento rehecho':'action',
 'una herramienta escondida cerca':'means'
};
const AUTHORED_SCOPE={
 'guardarla dentro de una caja de libros':'concealment','sustituir la etiqueta por una hoja provisional':'action','contar dos veces una columna del acta':'action','enrollarlo dentro de un tubo de cartón':'means','añadir dos nombres a una copia de la lista':'action'
};
function narrativeMethodScope(value,authored=false){
 const key=METHOD_SCOPE[value]||(authored?AUTHORED_SCOPE[value]:null)||'documented';
 const labels={access:'Acceso al lugar',opportunity:'Oportunidad para actuar',concealment:'Ocultación del hecho o del objeto',action:'Manipulación documentada',means:'Medio o elemento asociado',documented:'Procedimiento documentado'};
 const limits={access:'El informe acredita la vía o circunstancia de acceso. No determina por sí solo todos los detalles de la acción física.',opportunity:'El informe describe la oportunidad de actuar. No determina por sí solo cómo se produjo físicamente el incidente.',concealment:'El informe describe cómo se ocultó el hecho o el objeto. No demuestra por sí solo el mecanismo físico de la acción inicial.',action:'El informe describe la manipulación constatada. Los detalles no recogidos en el informe no forman parte de la reconstrucción.',means:'El informe documenta un medio o elemento relacionado. No prueba por sí solo todos los detalles del acto físico.',documented:'El informe sustenta el procedimiento elegido, sin afirmar detalles adicionales.'};
 return {key,label:labels[key],limit:limits[key]};
}
function caseNarrativeBrief(ac){
 const c=ac?.caseData;if(!c)return null;
 return {title:c.title,incident:c.intro,stakes:c.stakes,scene:c.scene,time:c.crimeTime,object:c.object};
}
// Kept behind the solved state; never used to suggest an answer beforehand.
function caseNarrativeResolution(ac){
 if(!ac?.solved||!ac.caseData?.solution)return null;
 const c=ac.caseData,scope=narrativeMethodScope(c.solution.method,!!c.storyId);
 return {incident:c.intro,stakes:c.stakes,scene:c.scene,time:c.crimeTime,object:c.object,person:c.solution.culpritName,method:c.solution.method,motive:c.solution.motive,scope,methodReport:c.clues.find(x=>x.theoryType==='method')?.text||'',motiveReport:c.clues.find(x=>x.theoryType==='motive')?.text||'',authored:!!c.storyId,explanation:c.storyId?c.solution.explanation:'Al cruzar los informes que restringen la identidad, queda una sola persona compatible: '+c.solution.culpritName+'.'};
}
function reportPurpose(ac,id){
 const c=ac?.caseData;if(!c||!ac.revealed?.includes(id))return '';
 const cl=c.clues.find(x=>x.id===id);if(!cl)return '';
 if(cl.theoryType==='method')return 'Procedimiento: busca el acceso, la oportunidad, la actuación o la ocultación que documenta el informe.';
 if(cl.theoryType==='motive')return 'Motivo: explica qué pretendía conseguir alguien; no identifica por sí solo a esa persona.';
 if(cl.predicateKey==='motive')return 'Interés aparente: compara las entrevistas. No confundas este dato con el motivo final.';
 if(cl.supportOnly)return 'Contexto del expediente: sirve para entender la situación, no para descartar automáticamente a una persona.';
 return 'Identificación: contrasta este hecho con las fichas y los registros de movimientos.';
}

// Optional reminder for the player's own reconstruction, not a correctness check.
function deductionNotebook(ac){
 const c=ac?.caseData;if(!c||ac.solved)return null;
 const revealed=c.clues.filter(cl=>ac.revealed?.includes(cl.id)).map(cl=>({id:cl.id,label:cl.label,type:cl.theoryType||(cl.supportOnly?'context':'identity'),number:c.clues.indexOf(cl)+1}));
 const board=normalizeBoard(ac),draft=resolutionDraftState(ac).draft;
 const person=c.suspects.find(p=>p.id===draft.culpritId);
 const links=person?board.links.filter(l=>l.person===person.id):[];
 const identity=revealed.filter(cl=>cl.type==='identity');
 const marked=identity.filter(cl=>links.some(l=>l.clue===cl.id&&l.stance!=='unsure'));
 return {person:person?.name||null,identity:identity.length,marked:marked.length,
  conflicts:marked.filter(cl=>links.some(l=>l.clue===cl.id&&l.stance==='conflicts')).map(cl=>({label:cl.label,number:cl.number})),
  method:revealed.some(cl=>cl.type==='method'),motive:revealed.some(cl=>cl.type==='motive'),
  unread:c.clues.length-revealed.length};
}

// Post-case explanation: distinguish evidence available at judgment from hindsight.
function closureReview(ac){
 const c=ac?.caseData;if(!ac?.solved||!c?.solution)return null;
 const roster=c.suspects.map(s=>s.id);
 const opened=new Set(ac.revealed||[]);
 const identity=c.clues.filter(cl=>!cl.theoryType&&!cl.supportOnly&&cl.matchedIds.length<roster.length);
 const compatible=list=>roster.filter(id=>list.every(cl=>cl.matchedIds.includes(id)));
 const known=identity.filter(cl=>opened.has(cl.id)),remaining=compatible(known);
 const proven=remaining.length===1&&remaining[0]===c.culpritId;
 const pool=proven?known:identity;
 // Find the shortest sufficient set, preferring already available reports on ties.
 let best=null,knownBest=-1;
 for(let mask=1;mask<(1<<pool.length);mask++){
  const subset=pool.filter((_,i)=>mask&(1<<i));
  if(best&&subset.length>best.length)continue;
  const matches=compatible(subset);
  if(matches.length!==1||matches[0]!==c.culpritId)continue;
  const count=subset.filter(cl=>opened.has(cl.id)).length;
  if(!best||subset.length<best.length||count>knownBest){best=subset;knownBest=count;}
 }
 const steps=[];let candidates=roster;
 for(const cl of best||[]){
  candidates=compatible((best||[]).slice(0,steps.length+1));
  steps.push({id:cl.id,number:c.clues.indexOf(cl)+1,label:cl.label,text:cl.text,available:opened.has(cl.id),remaining:candidates.length});
 }
 const links=normalizeBoard(ac).links.filter(l=>identity.some(cl=>cl.id===l.clue));
 const checked=links.filter(l=>l.stance!=='unsure').map(l=>{
  const cl=identity.find(cl=>cl.id===l.clue),fits=cl.matchedIds.includes(l.person);
  return {person:c.suspects.find(s=>s.id===l.person).name,label:cl.label,number:c.clues.indexOf(cl)+1,stance:l.stance,matches:l.stance===(fits?'fits':'conflicts'),fits};
 });
 const method=c.clues.find(cl=>cl.theoryType==='method'),motive=c.clues.find(cl=>cl.theoryType==='motive');
 return {opened:c.clues.filter(cl=>opened.has(cl.id)).length,total:c.clues.length,remaining:remaining.length,proven,method:!!method&&opened.has(method.id),motive:!!motive&&opened.has(motive.id),assisted:ac.focus===0,steps,checked,uncertain:links.length-checked.length};
}

// A comparison is a player-selected view, never an evaluator of the solution.
function normalizeComparison(ac,raw=ac?.comparison){
 const ids=(ac?.caseData?.suspects||[]).map(s=>s.id);
 if(ids.length<2)return {people:ids,clue:null};
 const saved=Array.isArray(raw?.people)?[...new Set(raw.people.filter(id=>ids.includes(id)))].slice(0,2):[];
 const people=[...saved,...ids.filter(id=>!saved.includes(id))].slice(0,2);
 const revealed=(ac.caseData.clues||[]).filter(c=>ac.revealed?.includes(c.id)).map(c=>c.id);
 return {people,clue:revealed.includes(raw?.clue)?raw.clue:null};
}
function selectComparisonPerson(ac,slot,id){
 if(!ac||![0,1].includes(slot)||!ac.caseData?.suspects.some(s=>s.id===id))return false;
 const next=normalizeComparison(ac),other=1-slot;if(next.people[slot]===id)return false;
 if(next.people[other]===id)next.people[other]=next.people[slot];
 next.people[slot]=id;ac.comparison=next;return true;
}
function selectComparisonClue(ac,id){
 if(!ac||!ac.caseData)return false;
 const next=normalizeComparison(ac);
 if(id!==null&&(!ac.revealed?.includes(id)||!ac.caseData.clues.some(c=>c.id===id)))return false;
 next.clue=id;ac.comparison=next;return true;
}
function comparisonView(ac){
 const c=ac?.caseData;if(!c)return null;
 const selection=normalizeComparison(ac),board=normalizeBoard(ac);
 const clues=c.clues.filter(cl=>ac.revealed?.includes(cl.id)).map(cl=>({id:cl.id,label:cl.label,text:cl.text,source:cl.source,index:c.clues.indexOf(cl)+1,predicateKey:cl.predicateKey,theoryType:cl.theoryType}));
 const people=selection.people.map(id=>{const p=c.suspects.find(p=>p.id===id),interviewed=ac.interviewed?.includes(id)||false;
 return {id:p.id,name:p.name,role:p.role,personality:p.personality,item:p.item,access:p.access,trace:p.trace,route:Object.fromEntries(c.times.map(t=>[t,p.route[t]])),interviewed,mark:ac.marks?.[id]||'',note:board.notes.find(n=>n.person===id)?.text||'',links:board.links.filter(l=>l.person===id).map(l=>({clue:l.clue,stance:l.stance})),...(interviewed?{relation:p.relation,motiveStrength:p.motiveStrength,statement:interviewPresentation(ac,id)?.text||'',statementLabel:interviewPresentation(ac,id)?.label||'Registro',statementQuoted:!!interviewPresentation(ac,id)?.quoted}:{})};});
 return {selection,people,clues,roster:c.suspects.map(p=>({id:p.id,name:p.name,role:p.role})),times:[...c.times],crimeTime:c.crimeTime,solved:!!ac.solved};
}

// Objects in the free-roaming village are keepsakes, never case evidence.
const VILLAGE_DISCOVERIES=[
 {id:'tea',place:'cafe',name:'Tetera de Mabel',action:'Preparar una taza',art:'tea',x:84,y:46,text:'La tetera está tibia. Mabel mezcla bergamota y un poco de miel cuando alguien necesita descansar.',memory:'El aroma de una pausa en Café Bellota.'},
 {id:'letters',place:'post',name:'Casillero de cartas',action:'Ordenar el casillero',art:'letters',x:18,y:27,text:'Cada casilla de Arlo corresponde a una calle. Las cartas que esperan aquí sólo contienen saludos y noticias del pueblo.',memory:'Las pequeñas rutas que unen a los vecinos.'},
 {id:'book',place:'archive',name:'Libro de visitas',action:'Pasar una página',art:'book',x:48,y:54,text:'Elara conserva recuerdos de quienes pasan por la sala de lectura. Las fechas hablan de visitas, no de investigaciones.',memory:'Una página tranquila entre los registros.'},
 {id:'sprout',place:'garden',name:'Maceta de camelias',action:'Regar con cuidado',art:'plant',x:88,y:48,text:'Briar deja una regadera junto a las camelias. Un poco de agua basta para que la tierra recobre su color.',memory:'Una camelia que seguirá creciendo.'},
 {id:'watch',place:'clock',name:'Reloj de bolsillo',action:'Escuchar el tic-tac',art:'clock',x:13,y:19,text:'Jasper ha dejado un reloj sobre el banco para comprobar si su tic-tac es regular. No es el reloj del expediente.',memory:'El sonido paciente de un mecanismo.'},
 {id:'map',place:'archive',name:'Plano del andén',action:'Contemplar el plano',art:'map',x:66,y:20,story:'railmap',text:'El plano histórico ha regresado al archivo. Elara lo expone para que todos puedan consultar las antiguas calles.',memory:'El viejo andén, recuperado gracias a la investigación.'},
 {id:'program',place:'post',name:'Programa de reapertura',action:'Guardar una copia',art:'program',x:66,y:22,story:'railticket',text:'La reapertura ya tiene un programa con una segunda visita para quien no cabía en la primera.',memory:'El día en que volvió a abrir la estación.'},
 {id:'ticket',place:'station',name:'Billete de muestra',action:'Examinar el billete antiguo',art:'ticket',x:10,y:30,text:'Nora guarda una muestra de los billetes de antaño. Es una pieza de la colección, no un billete válido de viaje.',memory:'El primer billete que vi en el viejo andén.'},
 {id:'stationbell',place:'station',name:'Campana del andén',action:'Escuchar la campana',art:'bell',x:82,y:22,story:'railticket',text:'La reapertura ya permite volver a escuchar el toque de la antigua campana. Nora la ha pulido con cuidado.',memory:'La campana que anuncia la nueva vida de la estación.'},
 {id:'blossom',place:'garden',name:'Primer brote del encargo',action:'Admirar el brote',art:'flower',x:50,y:68,errand:'seeds',text:'Las semillas correctas ya han dado un brote en la bandeja que Briar preparó para Mabel.',memory:'Una pequeña flor nacida de tu ayuda.'}
];
function unlockedDiscovery(save,d){return (!d.story||!!save.storySolved?.[d.story])&&(!d.errand||errandState(save,d.errand).done);}
function normalizeDiscoveries(save,raw=save.discoveries){
 if(!Array.isArray(raw))return [];
 return [...new Set(raw.filter(id=>VILLAGE_DISCOVERIES.some(d=>d.id===id&&unlockedDiscovery(save,d))))];
}
function discoveryList(save,place=null){const owned=normalizeDiscoveries(save);return VILLAGE_DISCOVERIES.filter(d=>!place||d.place===place).map(d=>({...d,available:unlockedDiscovery(save,d),collected:owned.includes(d.id)}));}
function collectDiscovery(save,id,place){
 const d=VILLAGE_DISCOVERIES.find(x=>x.id===id&&x.place===place);if(!d||!unlockedDiscovery(save,d))return false;
 const owned=normalizeDiscoveries(save);if(owned.includes(id))return false;
 save.discoveries=[...owned,id];return true;
}
const TOWN_REACTIONS={
 'Mabel Kettle':[{story:'recipe',text:'La libreta volvió seca y a salvo. Hoy he preparado los bollos que pudimos recuperar.'},{story:'railticket',text:'Arlo me explicó cómo organizar las dos visitas. Ahora puedo invitar a nuestras vecinas sin quitar sitio a nadie.'},{errand:'seeds',text:'Las semillas que encontraste crecen junto a mi ventana. Gracias por ayudarme a elegir el paquete.'}],
 'Arlo Tern':[{story:'railticket',text:'El cartel de la reapertura ya está colgado. Las antiguas trabajadoras tienen su segunda visita.'},{story:'railmap',text:'El plano recuperado está a salvo en el archivo. La exposición puede continuar.'},{errand:'post',text:'La ruta de los sobres ya no se me mezcla. He colocado las etiquetas en su orden correcto.'}],
 'Elara Wick':[{story:'railmap',text:'He enmarcado el plano del andén. Esta vez no tendrá que salir del archivo para consultarlo.'},{story:'ribbon',text:'El acta corregida de la feria está archivada. Fue bueno que esperaras a comprobar las papeletas.'},{errand:'clock',text:'Gracias por recordar la hora del reloj. La sala de lectura vuelve a tener su tic-tac.'}],
 'Briar Huxley':[{story:'railmap',text:'Con la copia del plano puedo comparar las lindes sin retirar el original. He aprendido la lección.'},{errand:'seeds',text:'He separado un brote para Mabel. Las flores de sombra necesitaban precisamente ese paquete.'}],
 'Nora Vale':[{story:'railticket',text:'La reapertura está confirmada. He dejado la campana y los billetes listos para recibir al pueblo.'},{story:'railmap',text:'Con el plano recuperado ya sabemos dónde colocar los carteles del andén.'}],
 'Tobias Reed':[{story:'railticket',text:'Preparé cuadernos para los visitantes de la estación. Qué bien ver el andén con vida de nuevo.'},{story:'railmap',text:'El plano vuelve a estar en el archivo. Elara me ha permitido consultar una copia.'}],
 'Jasper Rooke':[{story:'ribbon',text:'La cinta no valía estropear la feria. Me alegro de que terminara bien para todos.'},{errand:'clock',text:'Ya tengo el mecanismo revisado. El reloj de la biblioteca marcha de nuevo.'}]
};
function contextualResidentLine(save,r,date=dateKeyLocal()){
 const available=(r.fixed?TOWN_REACTIONS[r.name]||[]:[]).filter(x=>x.story?!!save.storySolved?.[x.story]:errandState(save,x.errand).done);
 const key=r.key||residentKey(r),paper=paperResidentReaction(save,r,date);
 if(paper)return paper;
 return available.length?available[hashString(date+key+'|reactions')%available.length].text:residentLine(r,date);
}

// Authored independent deduction: all four symbols are used exactly once.
const CARILLON_SYMBOLS=['sun','moon','leaf','star'];
const CARILLON_CLUES=[
 {id:'pair',place:'archive',name:'Croquis del mecanismo',text:'La luna se encuentra inmediatamente a la derecha de la hoja.',x:18,y:20},
 {id:'order',place:'cafe',name:'Verso de la plaza',text:'Primero canta el sol y después la estrella; no tienen por qué estar juntos.',x:51,y:23},
 {id:'first',place:'garden',name:'Azulejo del jardín',text:'La hoja aparece antes que el sol, aunque entre ambos puede haber otro símbolo.',x:30,y:31}
];
function carillonMatches(discs,clues=CARILLON_CLUES.map(c=>c.id)){
 if(!Array.isArray(discs)||discs.length!==4||new Set(discs).size!==4||discs.some(s=>!CARILLON_SYMBOLS.includes(s)))return false;
 const pos=id=>discs.indexOf(id);
 return (!clues.includes('pair')||pos('moon')===pos('leaf')+1)&&(!clues.includes('order')||pos('sun')<pos('star'))&&(!clues.includes('first')||pos('leaf')<pos('sun'));
}
function normalizeCarillon(raw){
 const discs=Array.isArray(raw?.discs)&&raw.discs.length===4&&raw.discs.every(s=>CARILLON_SYMBOLS.includes(s))?[...raw.discs]:Array(4).fill('sun');
 const begun=raw?.begun===true,seen=begun&&Array.isArray(raw?.seen)?[...new Set(raw.seen.filter(id=>CARILLON_CLUES.some(c=>c.id===id)))]:[];
 return {begun,seen,discs,solved:begun&&raw?.solved===true&&seen.length===CARILLON_CLUES.length&&carillonMatches(discs)};
}
function startCarillon(save){save.carillon=normalizeCarillon(save.carillon);if(save.carillon.begun)return false;save.carillon.begun=true;return true;}
function readCarillonClue(save,id,place){
 const c=CARILLON_CLUES.find(c=>c.id===id&&c.place===place),s=normalizeCarillon(save.carillon);if(!c||!s.begun||s.seen.includes(id))return false;
 s.seen.push(id);save.carillon=s;return true;
}
function rotateCarillon(save,slot,delta){
 const s=normalizeCarillon(save.carillon);if(!s.begun||s.solved||!Number.isInteger(slot)||slot<0||slot>=4||![-1,1].includes(delta))return false;
 s.discs[slot]=CARILLON_SYMBOLS[(CARILLON_SYMBOLS.indexOf(s.discs[slot])+delta+4)%4];save.carillon=s;return true;
}
function resetCarillon(save){const s=normalizeCarillon(save.carillon);if(!s.begun||s.solved)return false;s.discs=Array(4).fill('sun');save.carillon=s;return true;}
function solveCarillon(save){
 const s=normalizeCarillon(save.carillon);if(s.solved)return 'done';if(!s.begun||s.seen.length!==CARILLON_CLUES.length)return 'incomplete';
 if(!carillonMatches(s.discs))return 'incorrect';s.solved=true;save.carillon=s;save.coins+=40;return 'success';
}

// Four recovered tiles of an old station illustration. Separate from cases.
const MOSAIC_TARGETS=['bird','key','bell','leaf'];
const MOSAIC_OBJECTS=['jug','bird','book','clock','lantern','key','cup','shell','bell','bottle','leaf','globe'];
const MOSAIC_START=['bell','bird','leaf','key'];
function mosaicMatches(order){return Array.isArray(order)&&order.length===4&&order.every((x,i)=>x===MOSAIC_TARGETS[i]);}
function normalizeMosaic(raw){
 const begun=raw?.begun===true,found=begun&&Array.isArray(raw?.found)?[...new Set(raw.found.filter(x=>MOSAIC_TARGETS.includes(x)))]:[];
 const order=found.length===4&&Array.isArray(raw?.order)&&raw.order.length===4&&new Set(raw.order).size===4&&raw.order.every(x=>MOSAIC_TARGETS.includes(x))?[...raw.order]:[...MOSAIC_START];
 return {begun,found,order,solved:begun&&found.length===4&&raw?.solved===true&&mosaicMatches(order)};
}
function beginMosaic(save){const s=normalizeMosaic(save.mosaic);if(s.begun)return false;s.begun=true;save.mosaic=s;return true;}
function findMosaic(save,id){const s=normalizeMosaic(save.mosaic);if(!s.begun||s.solved||!MOSAIC_TARGETS.includes(id)||s.found.includes(id))return false;s.found.push(id);save.mosaic=s;return true;}
function swapMosaic(save,a,b){const s=normalizeMosaic(save.mosaic);if(!s.begun||s.solved||s.found.length!==4||!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>3||b>3||a===b)return false;[s.order[a],s.order[b]]=[s.order[b],s.order[a]];save.mosaic=s;return true;}
function solveMosaic(save){const s=normalizeMosaic(save.mosaic);if(s.solved)return 'done';if(s.found.length!==4)return 'incomplete';if(!mosaicMatches(s.order))return 'incorrect';s.solved=true;save.mosaic=s;save.coins+=45;return 'success';}

// Observation excerpts are taken exclusively from the existing report; never from
// culprit IDs, matches or suspect data. No changes to the deterministic generator.
function observationFields(cl){
 if(!cl||typeof cl.text!=='string')return [];
 const key=cl.predicateKey||'', terms=[...new Set([...cl.text.matchAll(/\*\*(.*?)\*\*/g)].map(m=>m[1]).filter(x=>x.trim()))];
 const fields=(terms.length?terms:[cl.text]).map((value,i)=>({id:'f'+i,value,kind:/^\d{2}:\d{2}$/.test(value)?'time':TRACES.includes(value)?'trace':ACCESS.includes(value)?'access':(key==='scene'||key.startsWith('route-'))?'location':ITEMS.includes(value)?'object':'document'}));
 return [...fields,{id:'source',value:String(cl.source||''),kind:'source'}];
}
function normalizeObservations(ac){
 const raw=ac?.observations, out={};if(!raw||typeof raw!=='object')return out;
 for(const cl of ac.caseData?.clues||[]){const keys=observationFields(cl).map(f=>f.id),seen=Array.isArray(raw[cl.id])?[...new Set(raw[cl.id].filter(k=>keys.includes(k)))]:[];if(seen.length)out[cl.id]=seen;}
 return out;
}
function observeField(ac,id,field){
 const cl=ac?.caseData?.clues.find(c=>c.id===id);if(!cl||ac.solved||ac.revealed?.includes(id))return false;
 const fields=observationFields(cl);if(!fields.some(f=>f.id===field))return false;
 const o=normalizeObservations(ac),seen=o[id]||[];if(seen.includes(field))return false;
 o[id]=[...seen,field];ac.observations=o;return true;
}
function observationReady(ac,id){
 const cl=ac?.caseData?.clues.find(c=>c.id===id);if(!cl)return false;
 const seen=normalizeObservations(ac)[id]||[];return observationFields(cl).every(f=>seen.includes(f.id));
}

// Personal timeline board. All movements are copied from public, verified routes.
// No clue matching, guilt inference or case scoring is used here.
function normalizeRouteBoard(ac){
 const c=ac?.caseData;if(!c)return {people:[],time:'',pins:[]};
 const ids=c.suspects.map(s=>s.id),t=c.times,raw=ac.routeBoard||{};
 const people=[];for(const id of [...(Array.isArray(raw.people)?raw.people:[]),...ids])if(ids.includes(id)&&!people.includes(id)&&people.length<2)people.push(id);
 const time=t.includes(raw.time)?raw.time:t.includes(c.crimeTime)?c.crimeTime:t[0];
 const pins=[];if(Array.isArray(raw.pins))for(const p of raw.pins){if(!p||!ids.includes(p.person)||!t.includes(p.time)||pins.some(x=>x.person===p.person&&x.time===p.time))continue;pins.push({person:p.person,time:p.time,note:typeof p.note==='string'?p.note.slice(0,240):''});}
 return {people,time,pins};
}
function routeBoardView(ac){
 const c=ac?.caseData;if(!c)return null;const state=normalizeRouteBoard(ac);
 const roster=c.suspects.map(s=>({id:s.id,name:s.name,role:s.role,route:Object.fromEntries(c.times.map(t=>[t,s.route[t]]))}));
 return {state,roster,people:state.people.map(id=>roster.find(s=>s.id===id)),times:[...c.times],crimeTime:c.crimeTime,scene:c.scene,pins:state.pins.map(p=>{const s=roster.find(s=>s.id===p.person);return {...p,name:s.name,place:s.route[p.time]};})};
}
function routeBoardPerson(ac,slot,id){
 if(!ac?.caseData||![0,1].includes(slot)||!ac.caseData.suspects.some(s=>s.id===id))return false;
 const s=normalizeRouteBoard(ac),other=s.people.indexOf(id);if(other===slot)return false;
 if(other>=0)[s.people[slot],s.people[other]]=[s.people[other],s.people[slot]];else s.people[slot]=id;
 ac.routeBoard=s;return true;
}
function routeBoardTime(ac,time){if(!ac?.caseData?.times.includes(time))return false;const s=normalizeRouteBoard(ac);if(s.time===time)return false;s.time=time;ac.routeBoard=s;return true;}
function toggleRoutePin(ac,person,time){
 if(!ac?.caseData?.times.includes(time)||!ac.caseData.suspects.some(s=>s.id===person)||ac.solved)return false;
 const s=normalizeRouteBoard(ac),i=s.pins.findIndex(p=>p.person===person&&p.time===time);if(i>=0)s.pins.splice(i,1);else s.pins.push({person,time,note:''});
 ac.routeBoard=s;return true;
}
function routePinNote(ac,person,time,note){
 if(!ac||ac.solved)return false;const s=normalizeRouteBoard(ac),p=s.pins.find(p=>p.person===person&&p.time===time);if(!p)return false;p.note=String(note||'').slice(0,240);ac.routeBoard=s;return true;
}

// Independent daily short mysteries; their seed and save never enter the case generator.
const PAPER_SYMBOLS=['sun','moon','leaf','star'];
const PAPER_COLORS=['roja','verde','azul','dorada'];
const PAPER_THEMES=[
 {id:'post',title:'El envío equivocado',intro:'Arlo encontró ocho paquetes en el casillero equivocado. Tres registros pertenecen al envío que debe entregar.',object:'Paquete',source:['Etiqueta del remitente','Nota del cartero','Registro de llegada'],fields:['Sello','Cinta','Llegada'],ending:'Arlo recupera el envío correcto y vuelve a su ruta.'},
 {id:'station',title:'La maleta sin dueño',intro:'Ocho maletas esperan en la estación. Elara recuperó tres detalles de la ficha de una viajera.',object:'Maleta',source:['Dibujo de la etiqueta','Descripción de la correa','Billete de llegada'],fields:['Etiqueta','Correa','Llegada'],ending:'La maleta vuelve a su dueña antes de que salga el tren.'},
 {id:'cafe',title:'La reserva extraviada',intro:'Mabel perdió el nombre de una reserva. Conserva ocho fichas idénticas a primera vista y tres anotaciones de la mesa.',object:'Reserva',source:['Marca de la tarjeta','Apunte del mantel','Hora de reserva'],fields:['Marca','Mantel','Hora'],ending:'Mabel coloca la tarjeta correcta en la mesa y sirve el té.'}
];
function validPaperDate(date){if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;const d=new Date(date+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===date;}
function generateNewspaper(date){
 if(!validPaperDate(date))return null;
 const rng=mulberry32(hashString('bramblewick|newspaper-v1|'+date)),theme=pick(rng,PAPER_THEMES);
 const symbols=sample(rng,PAPER_SYMBOLS,2),colors=sample(rng,PAPER_COLORS,2),h=8+Math.floor(rng()*10),m=pick(rng,[0,15,30]),times=[h*60+m,h*60+m+pick(rng,[15,30,45])].map(t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'));
 const combos=symbols.flatMap(symbol=>colors.flatMap(color=>times.map(time=>({symbol,color,time}))));
 const cards=shuffle(rng,combos).map((a,i)=>({id:String.fromCharCode(65+i),...a}));
 const target=pick(rng,cards),otherColor=colors.find(x=>x!==target.color);
 const negative=rng()>.45, timeRelative=rng()>.35;
 const clues=[
  {id:'stamp',key:'symbol',op:'eq',value:target.symbol,source:theme.source[0]},
  {id:'ribbon',key:'color',op:negative?'neq':'eq',value:negative?otherColor:target.color,source:theme.source[1]},
  {id:'time',key:'time',op:timeRelative?(target.time===times[0]?'before':'after'):'eq',value:timeRelative?times.find(t=>t!==target.time):target.time,source:theme.source[2]}
 ];
 return {date,theme:{...theme},cards,clues:shuffle(rng,clues),target:target.id};
}
function newspaperMatches(card,clues){return !!card&&clues.every(c=>c.op==='eq'?card[c.key]===c.value:c.op==='neq'?card[c.key]!==c.value:c.op==='before'?card[c.key]<c.value:c.op==='after'?card[c.key]>c.value:false);}
function normalizePaperEntry(date,raw){
 const game=generateNewspaper(date);if(!game)return null;
 const ids=game.cards.map(c=>c.id),seen=Array.isArray(raw?.seen)?[...new Set(raw.seen.filter(x=>game.clues.some(c=>c.id===x)))]:[],excluded=Array.isArray(raw?.excluded)?[...new Set(raw.excluded.filter(x=>ids.includes(x)))]:[];
 const chosen=ids.includes(raw?.chosen)?raw.chosen:null,solved=raw?.solved===true&&seen.length===game.clues.length&&chosen===game.target;
 return {seen,excluded:excluded.filter(x=>x!==chosen),chosen,solved};
}
function normalizeNewspapers(raw){const result={};if(!raw||typeof raw!=='object')return result;for(const [date,value] of Object.entries(raw)){const entry=normalizePaperEntry(date,value);if(entry)result[date]=entry;}return result;}
function newspaperState(save,date){return normalizePaperEntry(date,save.newspaper?.[date]);}
function paperSet(save,date,state){if(!save.newspaper||typeof save.newspaper!=='object')save.newspaper={};save.newspaper[date]=state;}
function paperEditable(save,date){const s=newspaperState(save,date);return validPaperDate(date)&&date<=dateKeyLocal()&&s&&!s.solved?s:null;}
function readPaperClue(save,date,id){const s=paperEditable(save,date),g=generateNewspaper(date);if(!s||!g.clues.some(c=>c.id===id)||s.seen.includes(id))return false;s.seen.push(id);paperSet(save,date,s);return true;}
function choosePaperCard(save,date,id){const s=paperEditable(save,date),g=generateNewspaper(date);if(!s||!g.cards.some(c=>c.id===id)||s.excluded.includes(id))return false;s.chosen=s.chosen===id?null:id;paperSet(save,date,s);return true;}
function excludePaperCard(save,date,id){const s=paperEditable(save,date),g=generateNewspaper(date);if(!s||!g.cards.some(c=>c.id===id))return false;if(s.excluded.includes(id))s.excluded=s.excluded.filter(x=>x!==id);else{s.excluded.push(id);if(s.chosen===id)s.chosen=null;}paperSet(save,date,s);return true;}
function solveNewspaper(save,date){
 if(!validPaperDate(date)||date>dateKeyLocal())return 'invalid';const g=generateNewspaper(date),s=newspaperState(save,date);
 if(s.solved)return 'done';if(s.seen.length!==3||!s.chosen)return 'incomplete';if(!newspaperMatches(g.cards.find(c=>c.id===s.chosen),g.clues))return 'incorrect';
 s.solved=true;paperSet(save,date,s);save.coins+=12;return 'success';
}

// Second, independent newspaper puzzle. The legacy newspaper-v1 generator is untouched.
const SEQUENCE_THEMES=[
 {id:'route',title:'La ruta de la mañana',intro:'Arlo debe reconstruir las cinco paradas de su reparto a partir de las notas del correo.',ending:'El reparto vuelve a estar ordenado.',cards:[['cafe','Café Bellota'],['post','Oficina de correos'],['archive','Archivo Municipal'],['garden','Vivero'],['clock','Taller del Relojero']]},
 {id:'visitors',title:'Las visitas de la plaza',intro:'Cinco vecinos pasaron por la plaza. Los cinco retratos del registro se mezclaron: reconstruye el orden de llegada.',ending:'La gaceta recupera el registro de visitas de la plaza.',cards:[['mabel','Mabel Kettle'],['arlo','Arlo Tern'],['briar','Briar Huxley'],['jasper','Jasper Rooke'],['elara','Elara Wick']]},
 {id:'shelf',title:'La estantería desordenada',intro:'Cinco objetos de la exposición del pueblo fueron retirados para limpiar. Las notas indican la posición relativa de cada objeto, de izquierda a derecha.',ending:'La exposición vuelve a estar como antes.',cards:[['book','Libro'],['clock','Reloj'],['lantern','Farol'],['shell','Concha'],['globe','Globo']]}
];
function sequencePermutations(items){return items.length<=1?[items.slice()]:items.flatMap((x,i)=>sequencePermutations(items.filter((_,j)=>i!==j)).map(p=>[x,...p]));}
function sequenceMatches(order,clues){return Array.isArray(order)&&clues.every(c=>{
 const a=order.indexOf(c.a),b=order.indexOf(c.b);if(a<0)return false;
 return c.op==='at'?a===c.pos:b<0?false:c.op==='before'?a<b:c.op==='next'?b===a+1:c.op==='apart'?Math.abs(a-b)>1:c.op==='gap'?b===a+2:false;
});}
function generateSequence(date){
 if(!validPaperDate(date))return null;
 const rng=mulberry32(hashString('bramblewick|sequence-v1|'+date)),theme=pick(rng,SEQUENCE_THEMES),cards=theme.cards.map(([id,label])=>({id,label})),ids=cards.map(c=>c.id),target=shuffle(rng,ids),all=sequencePermutations(ids),pool=[];
 for(const a of ids){for(const b of ids){if(a===b)continue;for(const op of ['before','next','apart','gap']){if(op==='apart'&&a>b)continue;const c={op,a,b};if(sequenceMatches(target,[c]))pool.push(c);}}}
 for(const a of ids){const c={op:'at',a,pos:target.indexOf(a)};pool.push(c);}
 // Greedy narrowing, then remove redundant constraints. Retry to keep at least 3
 // necessary clues and multiple types. The fallback is a guaranteed four-edge chain.
 let chosen=null;
 for(let attempt=0;attempt<28&&!chosen;attempt++){
  let remaining=all,used=[];
  for(const clue of shuffle(rng,pool)){
   const next=remaining.filter(p=>sequenceMatches(p,[clue]));if(next.length===remaining.length)continue;
   if(next.length===1&&used.length<2)continue;
   used.push(clue);remaining=next;if(next.length===1)break;
  }
  if(remaining.length!==1)continue;
  for(let i=used.length-1;i>=0;i--){const sub=used.filter((_,j)=>i!==j);if(all.filter(p=>sequenceMatches(p,sub)).length===1)used=sub;}
  if(used.length>=3&&new Set(used.map(c=>c.op)).size>=2)chosen=used;
 }
 if(!chosen)chosen=target.slice(0,-1).map((a,i)=>({op:i%2?'before':'next',a,b:target[i+1]}));
 const clues=shuffle(rng,chosen).map((c,i)=>({...c,id:'s'+i}));
 let initial=shuffle(rng,ids);if(initial.every((id,i)=>target[i]===id))[initial[0],initial[1]]=[initial[1],initial[0]];
 return {date,theme:{id:theme.id,title:theme.title,intro:theme.intro,ending:theme.ending},cards,initial,clues,target};
}
function normalizeSequenceEntry(date,raw){
 const g=generateSequence(date);if(!g)return null;const ids=g.cards.map(c=>c.id);
 const seen=Array.isArray(raw?.seen)?[...new Set(raw.seen.filter(id=>g.clues.some(c=>c.id===id)))]:[];
 const order=Array.isArray(raw?.order)&&raw.order.length===ids.length&&new Set(raw.order).size===ids.length&&raw.order.every(id=>ids.includes(id))?[...raw.order]:[...g.initial];
 return {seen,order,solved:raw?.solved===true&&seen.length===g.clues.length&&sequenceMatches(order,g.clues)};
}
function normalizeSequences(raw){const result={};if(!raw||typeof raw!=='object')return result;for(const [date,value] of Object.entries(raw)){const entry=normalizeSequenceEntry(date,value);if(entry)result[date]=entry;}return result;}
function sequenceState(save,date){return normalizeSequenceEntry(date,save.paperSequences?.[date]);}
function sequenceSet(save,date,state){if(!save.paperSequences||typeof save.paperSequences!=='object')save.paperSequences={};save.paperSequences[date]=state;}
function sequenceEditable(save,date){const s=sequenceState(save,date);return validPaperDate(date)&&date<=dateKeyLocal()&&s&&!s.solved?s:null;}
function readSequenceClue(save,date,id){const s=sequenceEditable(save,date),g=generateSequence(date);if(!s||!g.clues.some(c=>c.id===id)||s.seen.includes(id))return false;s.seen.push(id);sequenceSet(save,date,s);return true;}
function swapSequence(save,date,a,b){const s=sequenceEditable(save,date);if(!s||![a,b].every(i=>Number.isInteger(i)&&i>=0&&i<s.order.length)||a===b)return false;[s.order[a],s.order[b]]=[s.order[b],s.order[a]];sequenceSet(save,date,s);return true;}
function resetSequence(save,date){const s=sequenceEditable(save,date);if(!s)return false;s.order=generateSequence(date).initial;sequenceSet(save,date,s);return true;}
function solveSequence(save,date){
 if(!validPaperDate(date)||date>dateKeyLocal())return 'invalid';const g=generateSequence(date),s=sequenceState(save,date);
 if(s.solved)return 'done';if(s.seen.length!==g.clues.length)return 'incomplete';if(!sequenceMatches(s.order,g.clues))return 'incorrect';
 s.solved=true;sequenceSet(save,date,s);save.coins+=15;return 'success';
}

// Collection summaries use normalized save flags, not re-generating every puzzle
// during browsing. A date counts once even when both independent modes are solved.
function collectionSummary(save,today=dateKeyLocal()){
 const ids=new Set([...Object.keys(save.newspaper||{}),...Object.keys(save.paperSequences||{})]);let objects=0,sequences=0,days=0,complete=0;
 for(const d of ids){if(!validPaperDate(d)||d>today)continue;const o=save.newspaper?.[d]?.solved===true,q=save.paperSequences?.[d]?.solved===true;if(o)objects++;if(q)sequences++;if(o||q)days++;if(o&&q)complete++;}
 const milestones=[1,3,7,15],volumes=milestones.filter(n=>days>=n).length;
 return {objects,sequences,days,complete,volumes,next:milestones.find(n=>n>days)||null};
}
function collectionMonth(save,month,filter='all',today=dateKeyLocal()){
 if(typeof month!=='string'||!/^\d{4}-\d{2}$/.test(month)||!validPaperDate(month+'-01')||month>today.slice(0,7))return [];
 const days=[];for(let i=1;i<=31;i++){const date=month+'-'+String(i).padStart(2,'0');if(!validPaperDate(date)||date>today)break;const objects=save.newspaper?.[date]?.solved===true,sequences=save.paperSequences?.[date]?.solved===true;
  const status=objects&&sequences?'complete':objects||sequences?'partial':'pending';if(filter==='complete'&&status!=='complete'||filter==='solved'&&status==='pending'||filter==='pending'&&status==='complete')continue;
  days.push({date,objects,sequences,status});
 }return days.reverse();
}
const COLLECTION_MEMORIES=[
 {id:'post',title:'La ruta de los sobres',hint:'Ayuda a Arlo con el reparto.',kind:'errand',route:'errands'},
 {id:'seeds',title:'Semillas para el jardín',hint:'Encuentra el paquete de Mabel.',kind:'errand',route:'errands'},
 {id:'clock',title:'El reloj de la biblioteca',hint:'Reconstruye la hora del reloj.',kind:'errand',route:'errands'},
 {id:'carillon',title:'El carillón de la plaza',hint:'Encuentra los tres indicios y restaura el mecanismo.',kind:'carillon',route:'carillon'},
 {id:'mosaic',title:'La imagen perdida',hint:'Recupera las cuatro placas del archivo.',kind:'mosaic',route:'mosaic'},
 {id:'festival',title:'La feria de invierno',hint:'Cierra los tres capítulos de la feria.',kind:'festival',route:'story'},
 {id:'rail',title:'El último tren',hint:'Cierra los dos capítulos de la estación.',kind:'rail',route:'rail'}
];
function collectionMemories(save){return COLLECTION_MEMORIES.map(m=>({...m,done:m.kind==='errand'?errandState(save,m.id).done:m.kind==='carillon'?normalizeCarillon(save.carillon).solved:m.kind==='mosaic'?normalizeMosaic(save.mosaic).solved:m.kind==='festival'?festivalUnlocked(save):railFinished(save)}));}
function paperResidentReaction(save,r,date){
 if(!r.fixed||!validPaperDate(date))return '';
 const o=save.newspaper?.[date]?.solved===true?generateNewspaper(date).theme.id:'',q=save.paperSequences?.[date]?.solved===true?generateSequence(date).theme.id:'';
 if(r.name==='Arlo Tern'&&(o==='post'||q==='route'))return 'He leído la edición de la Gaceta. Gracias por ayudar con el reparto.';
 if(r.name==='Mabel Kettle'&&o==='cafe')return 'La reserva de la Gaceta está aclarada. Ya puedo poner el mantel que corresponde.';
 if(r.name==='Elara Wick'&&o==='station')return 'La maleta que aparecía en la Gaceta vuelve a su dueña. Me alegra que la encontraras.';
 if(q==='visitors'&&r.name==='Elara Wick')return 'La lista de visitas de la plaza ya está en el orden correcto. La Gaceta ha quedado impecable.';
 if(q==='shelf'&&r.name==='Jasper Rooke')return 'He visto la exposición de la Gaceta. Los cinco objetos ya vuelven a estar colocados.';
 return '';
}

const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];
const view = $('#view');
const hud = $('#hud');
const toast = $('#toast');
const modalRoot = $('#modal-root');
const catalog = getDecorCatalog();
let route = 'office';
let caseTab = 'map';
let archiveDays = 30;
let toastTimer = null;


function esc(v='') { return String(v).replace(/[&<>'"]/g,c=>({ '&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;' }[c])); }
function fmt(v='') { return esc(v).replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>'); }
function cap(s='') { return s ? s[0].toUpperCase()+s.slice(1) : ''; }
function modeLabel(mode){ return mode==='quick'?'rápido':mode==='long'?'largo':'normal'; }
function dateLabel(key) { return new Intl.DateTimeFormat('es-ES',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}).format(new Date(`${key}T12:00:00`)); }

function loadSave() {
  try { const text=localStorage.getItem(SAVE_KEY);const raw=JSON.parse(text||'null'),normalized=normalizeSave(raw);if(raw?.activeCase&&!normalized.activeCase&&text){try{localStorage.setItem(SAVE_KEY+'_recovery',text);}catch{}}return normalized; }
  catch { try{const text=localStorage.getItem(SAVE_KEY);if(text)localStorage.setItem(SAVE_KEY+'_recovery',text);}catch{}return defaultSave(); }
}
let save = loadSave();
if (save.activeCase?.caseData && !verifyCase(save.activeCase.caseData).ok) save.activeCase = null;

// The original eight-bar score: a gentle, sparse music-box/piano arrangement.
let audioCtx=null,audioMaster=null,audioMusic=null,audioFx=null,audioTimer=null,audioNext=0,audioBar=0,audioArmed=false,noteTick=-1;
const playingTones=new Set();
const SCORE=[
  [[48,55,64],[72,76,74,67]],[[45,52,60],[69,72,76,72]],
  [[41,48,57],[65,69,72,69]],[[43,50,59],[67,74,71,67]],
  [[48,55,64],[72,76,79,76]],[[45,52,60],[72,69,67,64]],
  [[41,48,57],[65,69,72,74]],[[43,50,59],[71,67,62,67]]
];
const beat=60/80;
function tone(midi,t,d,amp,bus,shape='sine'){
  if(!audioCtx||!bus)return;
  const o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type=shape;o.frequency.value=440*2**((midi-69)/12);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(bus);const entry={o,bus};playingTones.add(entry);o.start(t);o.stop(t+d+.04);o.onended=()=>{playingTones.delete(entry);o.disconnect();g.disconnect();};
}
function nextMusic(){
  if(!audioCtx||audioCtx.state!=='running'||document.hidden||!audioArmed||!save.settings.sound||!save.settings.music)return;
  const now=audioCtx.currentTime;if(audioNext<now)audioNext=now+.05;
  while(audioNext<now+.35){
    const [chord,melody]=SCORE[audioBar++%SCORE.length],t=audioNext;
    chord.forEach((n,i)=>{tone(n,t+i*.13,2.6,.035,audioMusic);tone(n+12,t+i*.13,1.4,.012,audioMusic);});
    melody.forEach((n,i)=>{tone(n,t+i*beat,Math.min(1.45,beat*1.7),.045,audioMusic);tone(n+12,t+i*beat,.36,.008,audioMusic);});
    audioNext+=beat*4;
  }
}
function syncAudio(){
  if(!audioCtx)return;
  const t=audioCtx.currentTime,playing=audioArmed&&save.settings.sound&&!document.hidden;
  audioMaster.gain.setTargetAtTime(playing?save.settings.volume:0,t,.035);
  audioMusic.gain.setTargetAtTime(playing&&save.settings.music?1:0,t,.035);
  audioFx.gain.setTargetAtTime(playing&&save.settings.effects?1:0,t,.025);
  for(const entry of playingTones){if(!playing||(entry.bus===audioMusic&&!save.settings.music)||(entry.bus===audioFx&&!save.settings.effects)){try{entry.o.stop();}catch{} playingTones.delete(entry);}}
  if(!playing||!save.settings.music){if(audioTimer!==null)clearInterval(audioTimer);audioTimer=null;audioNext=0;}
  else if(audioTimer===null){audioNext=t+.06;nextMusic();audioTimer=setInterval(nextMusic,120);}
  if(!playing&&audioCtx.state==='running')audioCtx.suspend().catch(()=>{});
}
async function enableAudio(){
  const C=window.AudioContext||window.webkitAudioContext;if(!C){showToast('El sonido no está disponible en este navegador.');return;}
  try{
    if(!audioCtx){audioCtx=new C();audioMaster=audioCtx.createGain();audioMusic=audioCtx.createGain();audioFx=audioCtx.createGain();
      audioMaster.gain.value=0;audioMusic.gain.value=0;audioFx.gain.value=0;
      audioMusic.connect(audioMaster);audioFx.connect(audioMaster);audioMaster.connect(audioCtx.destination);}
    await audioCtx.resume();if(audioCtx.state!=='running')throw Error('Audio suspendido');
    audioArmed=true;save.settings.sound=true;persist();if(route==='stats')renderStats();
  }catch{audioArmed=false;syncAudio();renderHud();showToast('No se pudo activar el sonido. Pulsa de nuevo para probar.');}
}
function silenceAudio(){audioArmed=false;save.settings.sound=false;syncAudio();persist();if(route==='stats')renderStats();}
function effect(kind){
  if(!audioCtx||audioCtx.state!=='running'||!audioArmed||!save.settings.sound||!save.settings.effects||document.hidden)return;
  const t=audioCtx.currentTime+.015;
  if(kind==='paper'){tone(67,t,.13,.09,audioFx,'triangle');tone(74,t+.085,.24,.07,audioFx);}
  if(kind==='note'){if(t-noteTick<.22)return;noteTick=t;tone(72,t,.17,.055,audioFx);}
  if(kind==='closed'){[60,64,67,72].forEach((n,i)=>tone(n,t+i*.12,.8,.08,audioFx));}
  if(kind==='carillon'){[67,72,76,79,76,72].forEach((n,i)=>{tone(n,t+i*.3,1.3,.07,audioFx);tone(n+12,t+i*.3,.47,.012,audioFx);});}
}
function audioIcon(){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+(audioArmed&&save.settings.sound?'<path d="M16 8q5 4 0 8m3-11q8 7 0 14"/>':'<path d="m16 9 6 6m0-6-6 6"/>')+'</svg>';}
function soundPanel(){return `<section class="sound-panel"><div class="sound-heading"><div><div class="eyebrow">AMBIENTE</div><h3>La radio del despacho</h3><p>Una melodía original y sonidos suaves. Nada se reproduce hasta que lo activas.</p></div><button class="sound-switch" data-action="audio-toggle" aria-label="${audioArmed?'Silenciar audio':'Activar audio'}">${audioIcon()}<span>${audioArmed?'Silenciar':'Escuchar'}</span></button></div><label class="audio-volume" for="audio-volume">Volumen <input id="audio-volume" type="range" min="0" max="100" value="${Math.round(save.settings.volume*100)}" /><output id="audio-level">${Math.round(save.settings.volume*100)}%</output></label><div class="audio-options"><label><input type="checkbox" id="audio-music" ${save.settings.music?'checked':''}/> Música</label><label><input type="checkbox" id="audio-effects" ${save.settings.effects?'checked':''}/> Efectos</label><label><input type="checkbox" id="quiet-motion" ${save.settings.reducedMotion?'checked':''}/> Menos movimiento</label></div></section>`;}
function updateAmbience(){const phase=dayPhase(new Date().getHours());if(document.documentElement){document.documentElement.dataset.dayPhase=phase;document.documentElement.dataset.quietMotion=String(save.settings.reducedMotion);}}

function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); }
  catch (e) { showToast('No se pudo guardar en este navegador.'); console.error(e); }
  renderHud();
  syncAudio();
}
function showToast(msg) {
  toast.textContent = msg; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('show'),2500);
}
function renderHud() {
  const lv=levelFromReputation(save.reputation);
  hud.innerHTML=`<span class="hud-pill">🪙 ${save.coins}</span><span class="hud-pill">⭐ Nv. ${lv.level}</span><button class="hud-sound" data-action="audio-toggle" aria-label="${audioArmed&&save.settings.sound?'Silenciar audio':'Activar audio'}" aria-pressed="${audioArmed&&save.settings.sound}">${audioIcon()}</button>`;
}
function setRoute(next) {
  if(next!=='office')officeJustFinished=false;
  cancelVillageWalk();if(next==='village'&&route==='office')villageLast='office';if(next==='errands')villageErrandOrigin='';
  route=next;mosaicSelected=null;mosaicHint='';if(next==='errands')selectedErrand='';if(next==='village')villagePlace='';if(next==='newspaper'){paperDate=dateKeyLocal();paperMode='objects';sequenceSelected=null;}if(next==='collection'){collectionMonthKey=dateKeyLocal().slice(0,7);collectionPage=0;collectionFilter='all';}
  $$('.bottom-nav button').forEach(b=>{const active=b.dataset.route===route||(['residents','errands','discoveries','carillon','mosaic'].includes(route)&&b.dataset.route==='village')||(['newspaper','collection'].includes(route)&&b.dataset.route==='archive')||(['story','rail'].includes(route)&&b.dataset.route==='home');b.classList.toggle('active',active);if(b.setAttribute){if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}});
  render();
  window.scrollTo({top:0,behavior:'instant'});
}

function activeCase() { return save.activeCase; }
function makeCaseState(caseData, replay=false) {
  return { caseData, board:emptyBoard(), observations:{}, routeBoard:{}, revealed:[], interviewed:[], marks:{}, wrongCount:0, focus:caseData.focusMax, solved:false, reward:0, replay, resolutionDraft:{culpritId:'',method:'',motive:''}, startedAt:Date.now(), finishedAt:null };
}
function startCase(caseData, replay=false) {
  if (save.activeCase && !save.activeCase.solved) {
    if (save.activeCase.caseData.id===caseData.id) { caseTab='map'; mapTime=''; mapPlace=''; boardPerson=''; setRoute('case'); return false; }
    if (!confirm('Tienes un caso sin terminar. ¿Quieres archivarlo sin resolver y empezar este?')) return false;
  }
  if(save.officeIntro==='new')save.officeIntro='skip';
  save.activeCase=makeCaseState(caseData,replay);
  persist(); caseTab='map'; mapTime=''; mapPlace=''; boardPerson=''; setRoute('case'); return true;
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

function townArt() {
  const house=(x,y,w,h,body,roof)=>`<g transform="translate(${x} ${y})"><path d="M-5 0L${w/2} -${w*.43}L${w+5} 0Z" fill="${roof}" stroke="#3b4240" stroke-width="2"/><rect width="${w}" height="${h}" fill="${body}" stroke="#53504a" stroke-width="2"/><path d="M0 4H${w}M0 ${h-4}H${w}" stroke="#795d48" opacity=".45"/><rect x="${w*.39}" y="${h*.44}" width="${w*.24}" height="${h*.56}" rx="2" fill="#584c3e"/><g fill="#f3c379" stroke="#67594f" stroke-width="2"><rect x="7" y="12" width="${w*.22}" height="15"/><rect x="${w*.70}" y="12" width="${w*.22}" height="15"/></g><path d="M${w*.70+5} 12v15M12 12v15" stroke="#665649"/></g>`;
  return `<svg class="town-art" viewBox="0 0 640 230" role="img" aria-label="Ilustración de Bramblewick, con luz según la hora local" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sky" x2="0" y2="1"><stop class="sky-top" stop-color="#647c83"/><stop class="sky-bottom" offset="1" stop-color="#e7bb92"/></linearGradient><linearGradient id="land" x2="0" y2="1"><stop stop-color="#748676"/><stop offset="1" stop-color="#344b45"/></linearGradient></defs><rect width="640" height="230" fill="url(#sky)"/><circle class="town-sun" cx="488" cy="61" r="37" fill="#f1d4a0" opacity=".88"/><g class="town-stars" fill="#fff3cf"><circle cx="48" cy="32" r="1.5"/><circle cx="164" cy="24" r="1.6"/><circle cx="250" cy="48" r="1.5"/><circle cx="398" cy="20" r="1.6"/><circle cx="570" cy="38" r="1.5"/><circle cx="607" cy="14" r="1.4"/></g><path d="M0 119Q134 42 264 112Q417 42 640 105V230H0Z" fill="#8a9990"/><path d="M0 142Q188 80 350 139Q507 102 640 118V230H0Z" fill="url(#land)"/><path d="M0 190Q240 116 400 170T640 178V230H0" fill="#5b7767"/><path d="M180 230Q278 181 298 158Q316 139 392 148L440 158Q337 166 330 195L313 230Z" fill="#b9a789"/><g opacity=".95">${house(60,139,72,49,'#b1aa91','#64646a')}${house(134,126,69,55,'#b28b70','#76564c')}${house(208,120,100,66,'#ccad88','#626d65')}${house(323,104,75,80,'#ccb899','#925e4e')}${house(409,132,90,54,'#a6a99a','#62666a')}${house(505,122,77,64,'#b9a083','#735c55')}</g><g stroke="#3e5448" stroke-width="3" fill="#3c6357"><path d="M32 167V103M14 139Q-2 124 19 109Q8 86 31 88Q51 76 57 103Q76 123 52 140Q48 153 32 146Z"/><path d="M604 176V114M584 153Q565 137 586 121Q578 97 605 98Q628 93 628 117Q650 138 625 153Z"/></g><rect x="348" y="78" width="24" height="39" fill="#9b9981" stroke="#424c48" stroke-width="2"/><path d="M340 79L360 53L380 79Z" fill="#54645d"/><circle cx="360" cy="92" r="8" fill="#e7d4a5" stroke="#4b5148"/><path d="M360 87v6l4 2" stroke="#4b5148" fill="none"/><g stroke="#443f36" stroke-width="3"><path d="M240 209v-29m-4-1h8"/><path d="M434 202v-29m-4-1h8"/></g><g class="lanterns" fill="#f2d89b"><rect x="236" y="178" width="8" height="9" rx="1"/><rect x="430" y="171" width="8" height="9" rx="1"/></g><path d="M0 222l50-13 22 5 35-5 20 21H0M640 205l-54 9-30 16h84" fill="#2b443f"/><g fill="#d2b988" opacity=".65"><circle cx="124" cy="214" r="2"/><circle cx="153" cy="201" r="2"/><circle cx="541" cy="219" r="2"/></g></svg>`;
}
function portrait(s) {
  // Presentation only: read the person's name, never case solution or attributes.
  let n=0; for(const ch of s.name) n=(Math.imul(n,31)+ch.charCodeAt(0))>>>0;
  const pick=(a,sh=0)=>a[(n>>>sh)%a.length];
  const art={
    'Mabel Kettle':['#e4b996','#8c6955','#a35a48','<path d="M20 66h32l4 18H16Z" fill="#e6d6a8" stroke="#ae906c" stroke-width="1"/><path d="M22 62l5 22m23-22-5 22" stroke="#e6d6a8" stroke-width="4"/>'],
    'Arlo Tern':['#a96850','#443f35','#577b81','<path d="M12 28Q12 7 36 7Q57 7 60 24L62 31H11Z" fill="#4c6874" stroke="#354c51" stroke-width="1.5"/><path d="M17 28q23-8 48 0l-3 5q-28-5-44 1Z" fill="#364e5b"/><rect x="31" y="15" width="11" height="6" rx="2" fill="#d6b16b"/>'],
    'Elara Wick':['#f1c9a6','#453f48','#795e83','<g fill="none" stroke="#654a63" stroke-width="2"><circle cx="28" cy="40" r="8"/><circle cx="46" cy="40" r="8"/><path d="M36 40h2"/></g><circle cx="36" cy="70" r="4" fill="#bfa468" stroke="#876b49"/>'],
    'Briar Huxley':['#d39b76','#8b4e35','#688767','<path d="M10 65l52-1M11 64h50" stroke="#45634e" stroke-width="2"/><path d="M12 25q20-16 47 0l6 6H6Z" fill="#c0a16a" stroke="#806c46" stroke-width="1.5"/><path d="M21 24q-1-15 15-16 14 0 15 16" fill="#d6b77a" stroke="#806c46" stroke-width="1.5"/><path d="M48 24l7-4 4 3-5 4Z" fill="#6b8766"/>'],
    'Nora Vale':['#cf9b80','#574c3c','#466a72','<path d="M13 25Q15 9 36 9T59 25L61 29H11Z" fill="#42656c" stroke="#314b50" stroke-width="2"/><path d="M15 28h44l-3 5H17Z" fill="#314b50"/><rect x="31" y="15" width="10" height="5" rx="1" fill="#d7b26e"/><path d="M29 68h14v4H29Z" fill="#d7b26e"/>'],
    'Tobias Reed':['#f0c4a0','#9c6f47','#9b6b5b','<path d="M16 23q18-17 42 1l4 4H12Z" fill="#b19b69" stroke="#7d6646" stroke-width="2"/><path d="M26 64l10 9 10-9v17H26Z" fill="#c6af7c"/><g fill="none" stroke="#6d5641" stroke-width="2"><circle cx="27" cy="40" r="7"/><circle cx="46" cy="40" r="7"/><path d="M34 40h5"/></g>'],
    'Jasper Rooke':['#dfbd9e','#9c9a90','#927553','<path d="M29 48q7-5 10 0l9-1q0 9-12 6-12 3-12-5Z" fill="#928c7d"/><path d="M26 68l10 5 11-6-3 13h-15Z" fill="#674f42"/><circle cx="36" cy="77" r="2" fill="#e0bd73"/>']
  }[s.name];
  const skin=art?.[0]||pick(['#e4b996','#d39b76','#a96850','#f1c9a6'],2),hair=art?.[1]||pick(['#4d3e35','#6f4a36','#b38b5d','#8a8e8a','#453f48'],5),coat=art?.[2]||pick(['#50716b','#a15e48','#786c8c','#9a8256','#577188'],9);
  return `<svg viewBox="0 0 72 84" aria-hidden="true" class="portrait"><rect width="72" height="84" fill="#e6d9bb"/><circle cx="36" cy="34" r="28" fill="#c6d1bc"/><path d="M3 84Q6 60 24 57L48 57Q67 60 70 84Z" fill="${coat}" stroke="#4b4945" stroke-width="1.5"/><path d="M26 52v12l10 8 10-8V52" fill="${skin}" stroke="#795647" stroke-width="1.2"/><path d="M23 60L36 73L49 60 45 80 27 80Z" fill="#ede0c1"/><path d="M18 38Q9 11 31 8Q57 3 58 34L55 52H17Z" fill="${hair}"/><ellipse cx="17" cy="40" rx="4" ry="7" fill="${skin}"/><ellipse cx="55" cy="40" rx="4" ry="7" fill="${skin}"/><path d="M18 31Q19 17 36 17Q54 17 54 35V45Q53 58 36 61Q19 58 18 44Z" fill="${skin}" stroke="#775446" stroke-width="1"/><path d="${pick(['M16 33Q17 8 37 10Q58 9 57 34Q48 33 46 21Q30 34 16 33Z','M16 36Q5 14 29 10Q55 3 58 30Q44 19 29 28L21 23 19 36Z','M16 34Q16 12 36 10Q54 12 58 34L49 28 41 16 32 29Z'],12)}" fill="${hair}"/><path d="M23 34l9-1m9 0 9 1" stroke="${hair}" stroke-width="1.7" stroke-linecap="round"/><g fill="#4a423b"><ellipse cx="28" cy="40" rx="1.8" ry="2.3"/><ellipse cx="46" cy="40" rx="1.8" ry="2.3"/></g><path d="M36 40l-2 7 4 1M30 51q6 4 12 0" fill="none" stroke="#905a4d" stroke-linecap="round"/>${!art&&(n&3)===0?'<g fill="none" stroke="#59574c" stroke-width="1.4"><circle cx="28" cy="40" r="7"/><circle cx="46" cy="40" r="7"/><path d="M35 40h4"/></g>':''}<path d="M18 68l-3 16m39-16 3 16" stroke="#393f3b" opacity=".45"/>${art?.[3]||''}</svg>`;
}
function evidenceArt(revealed) {
  return `<svg viewBox="0 0 100 82" aria-hidden="true" class="evidence-art"><path d="M16 21L39 21 45 13H83V67H16Z" fill="#cda974" stroke="#9c7d52" stroke-width="2"/><rect x="25" y="17" width="49" height="50" transform="rotate(-8 49 42)" rx="1" fill="#fff5da" stroke="#bca680"/><path d="M32 29h32M32 36h25M32 43h30M32 50h20" stroke="#b6a382" stroke-width="2"/><path d="M10 31H90L84 74H17Z" fill="#dfbd84" stroke="#a38760" stroke-width="2"/><circle cx="50" cy="52" r="12" fill="${revealed?'#526f62':'#984f43'}"/><path d="${revealed?'M43 52l5 5 9-11':'M46 47q0-5 5-5t5 5q0 3-6 7m0 4v2'}" fill="none" stroke="#fff1d2" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function residentCount(r){return r.meetings>=3?'Vecino habitual':r.meetings>=1?'Conocido':'Por conocer';}
function residentGuestCard(){
  const guest=dailyVisitor(save),met=guest.lastMeeting===dateKeyLocal();
  return `<aside class="guest-card"><div class="guest-photo">${portrait(guest)}</div><div class="guest-copy"><div class="eyebrow">VISITA DE HOY</div><h3>${esc(guest.name)}</h3><p>${esc(guest.fixed?guest.bio:'Un rostro conocido de tus investigaciones.')}</p><button class="btn secondary" data-action="resident-visit" data-id="${esc(guest.key)}">${met?'Volver a charlar':'Recibir visita'}</button></div></aside>`;
}
function renderResidents(){
  const roster=residentRoster(save),fixed=roster.filter(r=>r.fixed),known=roster.filter(r=>!r.fixed);
  view.innerHTML=`<section class="residents-intro"><div class="eyebrow">CUADERNO DE BRAMBLEWICK</div><h1>Caras conocidas</h1><p>El pueblo no desaparece al cerrar un expediente. Haz amistades, vuelve a visitar a quienes conociste y conserva sus historias. Estas conversaciones son recuerdos del pueblo, no pistas nuevas.</p></section>${residentGuestCard()}<div class="section-title"><h2>El vecindario</h2><p>${fixed.filter(r=>r.meetings>0).length}/${fixed.length} saludados</p></div><div class="resident-grid">${fixed.map(residentCard).join('')}</div><div class="section-title"><h2>Personas de tus casos</h2><p>${known.length} registradas</p></div>${known.length?`<div class="resident-grid">${known.map(residentCard).join('')}</div>`:'<div class="empty residents-empty"><h3>Tu cuaderno espera el primer caso</h3><p>Cuando cierres un expediente, sus personas aparecerán aquí con un recuerdo verificable de la investigación.</p><button class="btn" data-route="home">Buscar un expediente</button></div>'}`;
}
function residentCard(r){
  const familiarity=residentCount(r);
  return `<button class="resident-card" data-action="resident-visit" data-id="${esc(r.key)}"><div class="resident-photo">${portrait(r)}</div><div class="resident-info"><strong>${esc(r.name)}</strong><small>${esc(r.role)}</small><span>${esc(r.fixed?r.home:r.cases[0]?.scene||'Bramblewick')}</span><em>${r.meetings>0?esc(familiarity):r.cases.length?'Del expediente':'Por conocer'}</em></div><span class="resident-chevron" aria-hidden="true">›</span></button>`;
}
function visitResident(key){
  let roster=residentRoster(save),r=roster.find(x=>x.key===key);
  if(!r)return;
  const fresh=meetResident(save,key);
  if(fresh){persist();if(route==='residents')renderResidents();else if(route==='home')renderHome();else if(route==='office')renderOffice();}
  roster=residentRoster(save);r=roster.find(x=>x.key===key);
  const related=r.fixed?r.friends.map(name=>roster.find(q=>q.name===name&&q.fixed)).filter(Boolean):r.contacts.map(id=>roster.find(q=>q.key===id)).filter(Boolean);
  modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal resident-modal" role="dialog" aria-modal="true" aria-label="Visita a ${esc(r.name)}"><div class="modal-title-row"><div class="interview-avatar">${portrait(r)}</div><div><div class="eyebrow">${esc(r.fixed?r.home:'Bramblewick')}</div><h2>${esc(r.name)}</h2><small>${esc(r.role)}</small></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><blockquote class="dialogue">«${esc(contextualResidentLine(save,r))}»</blockquote><div class="resident-bond"><span>${esc(residentCount(r))}</span><span>${r.meetings} ${r.meetings===1?'encuentro':'encuentros'}</span></div>${fresh?'<p class="small encounter-note">Encuentro de hoy anotado en el cuaderno.</p>':''}${r.cases.length?`<h3>Recuerdos de expedientes</h3><div class="memory-list">${r.cases.map(c=>`<div class="memory-slip"><strong>${esc(c.title)}</strong><small>${esc(c.date)} · ${esc(c.scene)} · ${c.interviewed?'Hablaste con esta persona':'Consta en el expediente'}</small></div>`).join('')}</div>`:r.fixed?`<p>${esc(r.bio)}</p>`:''}${related.length?`<h3>${r.fixed?'Conoce a':'Compartió expedientes con'}</h3><div class="related-residents">${related.slice(0,6).map(q=>`<button data-action="resident-visit" data-id="${esc(q.key)}"><span>${portrait(q)}</span><small>${esc(q.name)}</small></button>`).join('')}</div>`:''}${r.fixed?villageMemoryList(r.name):''}<p class="small">Las charlas del pueblo no forman parte de las pruebas de un caso.</p><button class="btn" data-action="close-modal">Hasta pronto</button></div></div>`;
}

function festivalArt(){
  const stall=(x,y,w,color)=>`<g transform="translate(${x} ${y})"><path d="M8 18v64m${w-16} -64v64" stroke="#6f533c" stroke-width="5"/><rect x="5" y="46" width="${w-10}" height="36" rx="1" fill="#c8a37c" stroke="#78583e" stroke-width="2"/><path d="M0 20L9 2H${w-9}L${w} 20V31H0Z" fill="${color}" stroke="#755a44" stroke-width="2"/>${Array.from({length:5},(_,i)=>`<path d="M${i*w/5+3} 4l-3 19h${w/10}l2-19Z" fill="#f1dbac"/>`).join('')}<path d="M4 46h${w-8}" stroke="#67543f" stroke-width="5"/><g fill="#e3bb78" stroke="#82664c" stroke-width="1.3"><ellipse cx="19" cy="43" rx="8" ry="5"/><ellipse cx="35" cy="42" rx="8" ry="5"/><ellipse cx="51" cy="43" rx="8" ry="5"/></g><path d="M9 59q${w/2-9} 8 ${w-18} 0M9 71h${w-18}" stroke="#9f7c58" stroke-width="2" fill="none"/></g>`;
  const person=(x,y,coat,skin)=>`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="37" rx="12" ry="3" fill="#483c3050"/><path d="M-7 17L-11 32h22L7 17Z" fill="${coat}" stroke="#51473b" stroke-width="1.5"/><circle cx="0" cy="9" r="8" fill="${skin}" stroke="#765743" stroke-width="1.2"/><path d="M-9 7Q0-8 9 7Z" fill="#4f5145"/><path d="M-5 33v6m10-6v6" stroke="#665347" stroke-width="3"/></g>`;
  return `<svg class="festival-art" viewBox="0 0 640 265" role="img" aria-label="Feria de invierno en la plaza iluminada de Bramblewick"><rect width="640" height="265" fill="#657c83"/><circle cx="536" cy="38" r="26" fill="#e9d5a5"/><g fill="#f5e6c7" opacity=".7"><circle cx="32" cy="27" r="1.5"/><circle cx="77" cy="48" r="1.7"/><circle cx="164" cy="14" r="1.5"/><circle cx="297" cy="28" r="1.4"/><circle cx="418" cy="14" r="1.7"/><circle cx="607" cy="42" r="1.7"/></g><path d="M0 126Q134 44 270 115Q423 49 640 105V265H0Z" fill="#82958b"/><path d="M0 148L80 115 149 139 205 100 290 136 385 120 467 142 550 110 640 131V265H0Z" fill="#b6bdab"/><g fill="#c3ae91" stroke="#6a6b5b" stroke-width="2"><path d="M17 135V87L63 55 106 87V135Z"/><path d="M118 141V97L163 66 205 97V141Z"/><path d="M443 143V91L493 60 540 91V143Z"/><path d="M551 135V92L592 60 633 92V135Z"/></g><g fill="#666761"><path d="M12 88 63 49 111 88Z"/><path d="M113 99 163 60 210 99Z"/><path d="M437 92 493 53 546 92Z"/><path d="M546 93 592 54 638 93Z"/></g><g fill="#edd096" stroke="#826f52"><rect x="31" y="98" width="17" height="20"/><rect x="76" y="98" width="17" height="20"/><rect x="134" y="107" width="17" height="20"/><rect x="175" y="107" width="17" height="20"/><rect x="457" y="103" width="18" height="19"/><rect x="508" y="103" width="18" height="19"/><rect x="562" y="104" width="16" height="18"/><rect x="606" y="104" width="16" height="18"/></g><path d="M288 138V56H350V138Z" fill="#c9b696" stroke="#716a55" stroke-width="2"/><path d="M276 57 319 14 362 57Z" fill="#566b65"/><circle cx="319" cy="75" r="18" fill="#f3db9d" stroke="#7f7153" stroke-width="4"/><path d="M319 63v12l10 5" stroke="#6a6050" stroke-width="3" fill="none"/><path d="M305 95h28v43h-28Z" fill="#7e7460"/><path d="M0 151Q210 141 320 154T640 150V265H0Z" fill="#e0d4b8"/><path d="M0 196q150-23 292-7t348-17v93H0Z" fill="#c4b59a"/><path d="M16 54Q165 93 320 50Q478 92 624 54" stroke="#6b5a45" fill="none" stroke-width="2"/><g fill="#ffd98f" stroke="#8e7951" stroke-width="1.5">${Array.from({length:15},(_,i)=>{const x=32+i*41,y=55+Math.sin(i*Math.PI/7)*22;return `<circle cx="${x}" cy="${y}" r="4"/>`;}).join('')}</g><g>${stall(38,128,112,'#a36555')}${stall(171,139,109,'#658879')}${stall(377,137,103,'#b58a50')}${stall(496,128,107,'#927e92')}</g><g>${person(152,205,'#a46954','#e2b58d')}${person(296,181,'#527468','#d39b76')}${person(341,204,'#816984','#eec8a6')}${person(367,218,'#9f8b5f','#ca946d')}${person(480,204,'#527987','#9b644c')}</g><g fill="#eee4cb" opacity=".75"><circle cx="71" cy="242" r="2"/><circle cx="226" cy="236" r="2"/><circle cx="421" cy="239" r="2"/><circle cx="598" cy="229" r="2"/></g></svg>`;
}
function festivalCardArt(card){return `<div class="festival-card-art">${card.id==='lanterns'||card.id==='home'?festivalArt():placeArt(card.scene,true)}<span class="postal-stamp">B</span></div>`;}
function festivalPanel(){
  if(!festivalUnlocked(save))return '';
  const today=festivalCardForDay(),owned=save.festivalCards||[],got=owned.includes(today.id);
  return `<section class="festival-panel"><div class="eyebrow">RECUERDO DE LA FERIA</div><h2>Una postal para el despacho</h2><p>Gracias a ti el concurso terminó bien. Cada día encontrarás un recuerdo diferente de la celebración. Las siete postales vuelven cada semana; no pierdes nada si no entras.</p><article class="festival-today">${festivalCardArt(today)}<h3>${esc(today.name)}</h3><p>${esc(today.caption)}</p><button class="btn" data-action="claim-postcard" ${got?'disabled':''}>${got?'Ya guardada':'Guardar postal de hoy'}</button></article><div class="section-title"><h2>Álbum de la feria</h2><p>${owned.length}/${FESTIVAL_CARDS.length}</p></div><div class="festival-album">${FESTIVAL_CARDS.map(card=>owned.includes(card.id)?`<article class="postcard owned">${festivalCardArt(card)}<strong>${esc(card.name)}</strong><small>${esc(card.caption)}</small></article>`:`<article class="postcard locked"><div class="postal-placeholder" aria-hidden="true">· B ·</div><strong>Postal por descubrir</strong><small>Volverá durante la semana</small></article>`).join('')}</div></section>`;
}
function claimPostcard(){
  if(claimFestivalCard(save)){persist();renderStory();showToast('Postal guardada en tu álbum.');}
}

function storyCover(){
  const solved=storyCatalog().filter(e=>save.storySolved?.[e.id]).length,total=storyCatalog().length;
  const next=storyCatalog().find(e=>!save.storySolved?.[e.id])||storyCatalog()[0];
  return `<section class="story-cover"><div class="story-cover-art">${placeArt('Café Bellota',true)}<div class="cover-stamp">CAPÍTULOS</div></div><div class="story-cover-info"><div class="eyebrow">MODO HISTORIA</div><h2>La feria de invierno</h2><p>Tres misterios conectados y cinco vecinos que conocerás de verdad.</p><div class="story-progress"><span>${solved}/${total} capítulos</span><div><i style="width:${solved/total*100}%"></i></div></div><button class="btn" data-route="story">${solved===total?'Volver al relato':solved?'Continuar historia':'Comenzar historia'}</button></div></section>`;
}
function renderStory(){
  const eps=storyCatalog(),done=eps.filter(e=>save.storySolved?.[e.id]).length;
  view.innerHTML=`<section class="story-hero">${storyUnlocked(save,'ribbon')?festivalArt():townArt()}<div><div class="eyebrow">CRÓNICAS DE BRAMBLEWICK · TEMPORADA 1</div><h1>La feria de invierno</h1><p>Una historia breve de recetas extraviadas, cartas y pequeños secretos. Conoce a Mabel, Arlo, Elara, Briar y Jasper mientras te ganas un lugar en la comunidad.</p><p class="story-progress-line">${done}/${eps.length} capítulos resueltos • Puedes volver cuando quieras.</p></div></section><div class="chapter-track">${eps.map(e=>{const unlocked=storyUnlocked(save,e.id),complete=!!save.storySolved?.[e.id];return `<article class="chapter-card ${complete?'complete':unlocked?'available':'locked'}"><div class="chapter-art">${e.id==='ribbon'&&unlocked?festivalArt():placeArt(e.scene,unlocked)}<span>CAPÍTULO ${e.number}</span></div><div class="chapter-body"><small>${complete?'EXPEDIENTE CERRADO':unlocked?'DISPONIBLE':'PENDIENTE DE DESBLOQUEAR'}</small><h2>${unlocked?esc(e.title):'Un asunto pendiente'}</h2><p>${unlocked?esc(e.intro):'Resuelve el capítulo anterior para descubrir cómo continúa la historia de la feria.'}</p><button class="btn ${complete?'secondary':''}" data-action="start-story" data-id="${esc(e.id)}" ${unlocked?'':'disabled'}>${complete?'Volver a jugar':unlocked?'Investigar':'Capítulo bloqueado'}</button></div></article>`}).join('')}</div>${festivalPanel()}<button class="btn ghost" data-route="home">Volver a la agencia</button>`;
}
function startStory(id){
  if(!storyUnlocked(save,id)){showToast('Resuelve primero el capítulo anterior.');return;}
  const c=generateStoryCase(id);if(c)startCase(c,!!save.storySolved?.[id]);
}
function railwayArt(){
 return `<svg class="railway-art" viewBox="0 0 640 265" role="img" aria-label="Estación de Bramblewick y un tren de vapor junto al andén"><defs><linearGradient id="railsky" x2="0" y2="1"><stop stop-color="#6e8b94"/><stop offset="1" stop-color="#d5c9ab"/></linearGradient></defs><rect width="640" height="265" fill="url(#railsky)"/><circle cx="509" cy="49" r="29" fill="#f3d89b"/><path d="M0 121Q114 44 227 113Q373 46 640 110V265H0Z" fill="#8ca995"/><path d="M0 139Q202 93 365 138T640 125V265H0Z" fill="#5f806c"/><path d="M0 170H640V265H0Z" fill="#bba787"/> <g stroke="#6f5b41" stroke-width="2.5"><rect x="30" y="81" width="270" height="103" fill="#d2bd99"/><path d="M14 82 164 28 315 82Z" fill="#5c776a"/><rect x="47" y="105" width="51" height="44" fill="#eacb87"/><path d="M72 105v44m-25-22h51" stroke="#8d704b"/><rect x="234" y="105" width="48" height="44" fill="#eacb87"/><path d="M258 105v44m-24-22h48" stroke="#8d704b"/><rect x="144" y="117" width="43" height="67" fill="#6b8273"/><path d="M92 80h145v24H92Z" fill="#44675c"/><text x="164" y="96" text-anchor="middle" fill="#f5e1b4" stroke="none" font-family="Georgia" font-size="15" font-weight="bold">BRAMBLEWICK</text><path d="M21 184h306v8H21z" fill="#e1c89d"/></g><g stroke="#6b6152" stroke-width="3"><path d="M0 224h640M0 245h640" fill="none"/>${Array.from({length:15},(_,i)=>`<path d="M${14+i*46} 217v36" stroke="#8b7557" stroke-width="5"/>`).join('')}</g><g transform="translate(347 110)" stroke="#384c46" stroke-width="3"><rect x="0" y="74" width="265" height="11" fill="#4a5149"/><rect x="100" y="12" width="67" height="62" rx="3" fill="#547668"/><path d="M91 13h87L170 2h-72Z" fill="#384e46"/><rect x="117" y="25" width="34" height="31" rx="3" fill="#e5c78b"/><rect x="15" y="36" width="89" height="37" rx="15" fill="#617b6b"/><path d="M26 37V14h18v23M19 14h32V9H19Z" fill="#394c46"/><rect x="182" y="43" width="76" height="32" fill="#94704f"/><path d="M175 42h91v8h-91Z" fill="#655640"/><g fill="#4a5048" stroke="#293b34"><circle cx="38" cy="87" r="15"/><circle cx="81" cy="87" r="18"/><circle cx="136" cy="87" r="17"/><circle cx="207" cy="87" r="12"/><circle cx="239" cy="87" r="12"/></g><path d="M38 87h98" stroke="#b09b75" stroke-width="5"/><path d="M0 73 17 63v18H0Z" fill="#b78357"/></g><g fill="#eee7d6" opacity=".8"><ellipse cx="371" cy="108" rx="15" ry="7"/><ellipse cx="390" cy="92" rx="26" ry="10"/><ellipse cx="422" cy="80" rx="33" ry="12"/><ellipse cx="469" cy="70" rx="39" ry="13"/></g><g fill="#d9c69d" stroke="#987d55" stroke-width="2"><rect x="303" y="143" width="32" height="25"/><rect x="329" y="159" width="27" height="19"/></g></svg>`;
}
function railCover(){
 const eps=storyCatalog('rail'),done=eps.filter(e=>save.storySolved?.[e.id]).length;
 return `<section class="story-cover rail-cover"><div class="story-cover-art">${railwayArt()}<div class="cover-stamp">TEMPORADA 2</div></div><div class="story-cover-info"><div class="eyebrow">MODO HISTORIA</div><h2>El último tren de Bramblewick</h2><p>Dos misterios en la estación y una reapertura que depende de ti.</p><div class="story-progress"><span>${done}/${eps.length} capítulos</span><div><i style="width:${done/eps.length*100}%"></i></div></div><button class="btn" data-route="rail">${done===eps.length?'Volver al relato':done?'Continuar historia':'Comenzar historia'}</button></div></section>`;
}
function renderRail(){
 const eps=storyCatalog('rail'),done=eps.filter(e=>save.storySolved?.[e.id]).length;
 view.innerHTML=`<section class="story-hero rail-hero">${railwayArt()}<div><div class="eyebrow">CRÓNICAS DE BRAMBLEWICK · TEMPORADA 2</div><h1>El último tren de Bramblewick</h1><p>El viejo andén vuelve a abrir. Una exposición y una lista de asistentes esconden dos pequeños misterios.</p><p class="story-progress-line">${done}/${eps.length} capítulos resueltos · historia independiente</p></div></section><div class="chapter-track">${eps.map(e=>{const open=storyUnlocked(save,e.id),complete=!!save.storySolved?.[e.id];return `<article class="chapter-card ${complete?'complete':open?'available':'locked'}"><div class="chapter-art">${railwayArt()}<span>CAPÍTULO ${e.number}</span></div><div class="chapter-body"><small>${complete?'EXPEDIENTE CERRADO':open?'DISPONIBLE':'PENDIENTE DE DESBLOQUEAR'}</small><h2>${open?esc(e.title):'Un asunto pendiente'}</h2><p>${open?esc(e.intro):'Resuelve el primer expediente para continuar la reapertura.'}</p><button class="btn ${complete?'secondary':''}" data-action="start-story" data-id="${e.id}" ${open?'':'disabled'}>${complete?'Volver a jugar':open?'Investigar':'Capítulo bloqueado'}</button></div></article>`;}).join('')}</div>${railFinished(save)?`<section class="rail-memento"><div class="eyebrow">ESTACIÓN REABIERTA</div>${railwayArt()}<h2>Un recuerdo del andén</h2><p>La lista ya está corregida y han vuelto las visitas. El plano recuperado está en el archivo y el programa de la reapertura en correos.</p><button class="btn" data-route="village">Visitar el pueblo</button></section>`:''}<button class="btn ghost" data-route="home">Volver a la agencia</button>`;
}

function storyEnding(c){
  if(!c.storyId)return '';
  const rail=c.storyCampaign==='rail',next=storyCatalog(rail?'rail':'festival').find(e=>e.number===c.storyNumber+1);
  return `<section class="chapter-ending"><div class="eyebrow">FIN DEL CAPÍTULO ${c.storyNumber}</div><div class="ending-art">${rail?railwayArt():c.storyId==='ribbon'?festivalArt():placeArt(c.scene,true)}</div><h3>${next?'Una cosa lleva a otra':rail?'El andén vuelve a abrir':'Una feria para recordar'}</h3><p>${esc(c.ending)}</p><button class="btn" data-route="${rail?'rail':'story'}">${next?'Ver siguiente capítulo':rail?'Ver recuerdo del andén':'Abrir álbum de la feria'}</button></section>`;
}

let selectedErrand='';
function errandArt(e,o){
 const paths={post:'<rect x="14" y="23" width="72" height="51" rx="3" fill="#ead7af" stroke="#997a50" stroke-width="2"/><path d="M15 24l35 28 35-28M15 73l27-25m43 25L58 48" fill="none" stroke="#ab8d62" stroke-width="2"/><circle cx="50" cy="51" r="10" fill="#a45b48"/><path d="M46 51l4 4 5-7" stroke="#f8dfaf" fill="none" stroke-width="2"/>',seeds:'<path d="M22 18H78L82 81H18Z" fill="#e1c494" stroke="#9c7f54" stroke-width="2"/><path d="M22 18l56 0-5 15H27Z" fill="#f3e2be" stroke="#a88c61"/><path d="M18 45h64v7H18z" fill="'+(o?.color||'#547761')+'"/><path d="M50 49l-12-10 3 12-6 7 15-6 12 6-5-8 3-11Z" fill="'+(o?.color||'#547761')+'"/>'+(!o?'<path d="M40 68q10-15 20 0-10 15-20 0Z" fill="#9c885f"/>':o.symbol==='sun'?'<circle cx="50" cy="68" r="7" fill="#c68e47"/><path d="M50 56v5m0 14v5m-12-12h5m14 0h5" stroke="#c68e47" stroke-width="2"/>':'<path d="M54 60a10 10 0 1 0 1 16 11 11 0 0 1-1-16" fill="#597c79"/>'),clock:'<circle cx="50" cy="50" r="35" fill="#a27e51" stroke="#614d36" stroke-width="2"/><circle cx="50" cy="50" r="29" fill="#f8e8c1" stroke="#665743"/>'+[0,90,180,270].map(a=>'<path d="M50 25v5" stroke="#5d503e" stroke-width="2" transform="rotate('+a+' 50 50)"/>').join('')+(o?'<path d="M50 50V31" stroke="#50483e" stroke-width="4" stroke-linecap="round" transform="rotate('+(o.hour*30+o.minute*.5)+' 50 50)"/><path d="M50 50V24" stroke="#486c5c" stroke-width="2.5" stroke-linecap="round" transform="rotate('+(o.minute*6)+' 50 50)"/><circle cx="50" cy="50" r="3" fill="#987443"/>':'<path d="M44 45q0-6 6-6t6 6q0 3-6 7v3m0 5v2" stroke="#846a46" stroke-width="3" stroke-linecap="round" fill="none"/>')};
 return '<svg class="errand-art" viewBox="0 0 100 100" aria-hidden="true">'+paths[e.id]+'</svg>';
}
function errandCount(){return ERRANDS.filter(e=>errandState(save,e.id).done).length;}
function errandCover(){return `<button class="commission-cover" data-route="errands"><span class="commission-cover-art">${errandArt(ERRANDS[0])}${errandArt(ERRANDS[1])}</span><span><small>EL TABLÓN DEL PUEBLO · ${errandCount()}/3</small><strong>Pequeños encargos</strong><em>Una visita, unas pistas y un favor para un vecino.</em></span><i aria-hidden="true">›</i></button>`;}
function renderErrands(){
 const e=ERRANDS.find(e=>e.id===selectedErrand);
 if(!e){view.innerHTML=`<section class="commission-board"><div class="commission-heading"><div class="eyebrow">NOTAS DE LOS VECINOS</div><h1>El tablón del pueblo</h1><p>Tres pequeñas investigaciones sin prisa. No interrumpen tu expediente y nunca caducan.</p><span class="commission-progress">${errandCount()}/3 sellos conseguidos</span></div><div class="commission-papers">${ERRANDS.map(x=>{const r=errandState(save,x.id);return `<button class="commission-paper ${r.done?'complete':''}" data-action="errand-open" data-id="${x.id}"><span class="commission-pin"></span>${errandArt(x)}<span class="commission-copy"><small>${esc(x.place)} · ${r.done?'Resuelto':r.seen.length?'En curso':'Nuevo'}</small><strong>${esc(x.title)}</strong><em>${esc(x.client)}</em></span><span class="commission-stamp">${r.done?'✓':'›'}</span></button>`;}).join('')}</div></section><button class="btn secondary" data-route="home">Volver a la agencia</button>`;return;}
 const s=errandState(save,e.id),full=s.seen.length===e.clues.length;
 view.innerHTML=`<button class="btn ghost commission-back" data-action="errand-back">‹ ${villageErrandOrigin?'Volver al local':'Volver al tablón'}</button><section class="errand-brief">${errandArt(e)}<div><div class="eyebrow">${esc(e.place)}</div><h1>${esc(e.title)}</h1><p>${esc(e.intro)}</p></div></section><div class="section-title"><h2>Habla con los vecinos</h2><p>${s.seen.length}/${e.clues.length}</p></div><div class="errand-witnesses">${e.clues.map(c=>{const r=residentRoster(save).find(x=>x.fixed&&x.name===c.name),seen=s.seen.includes(c.name);return `<article class="errand-witness"><span class="errand-portrait">${portrait(r||{name:c.name})}</span><div><h3>${esc(c.name)}</h3>${seen?`<blockquote>«${esc(c.text)}»</blockquote>`:`<button class="btn secondary" data-action="errand-hear" data-id="${e.id}" data-name="${esc(c.name)}">Preguntar</button>`}</div></article>`;}).join('')}</div><section class="errand-work"><div class="eyebrow">MESA DE TRABAJO</div><h2>${esc(e.instruction)}</h2>${e.kind==='order'?`<div class="errand-order" aria-label="Orden elegido">${e.options.map((_,i)=>`<button data-action="errand-choose" data-id="${e.id}" data-option="${s.draft[i]||''}" ${!s.draft[i]||s.done?'disabled':''}><span>${i+1}</span><strong>${esc(e.options.find(o=>o.id===s.draft[i])?.label||'Vacío')}</strong></button>`).join('')}</div>`:''}<div class="errand-options">${e.options.map(o=>`<button class="errand-option ${s.draft.includes(o.id)?'picked':''}" aria-pressed="${s.draft.includes(o.id)}" data-action="errand-choose" data-id="${e.id}" data-option="${o.id}" ${s.done?'disabled':''}>${errandArt(e,o)}<strong>${esc(o.label)}</strong>${e.kind==='order'&&s.draft.includes(o.id)?`<span class="choice-number">${s.draft.indexOf(o.id)+1}</span>`:''}</button>`).join('')}</div>${s.done?`<div class="errand-reward"><span>${errandArt(e)}</span><div><h3>Sello de ${esc(e.stamp)} conseguido</h3><p>${esc(e.ending)}</p><strong>+ ${e.reward} monedas (una vez)</strong></div></div><button class="btn" data-action="errand-back">${villageErrandOrigin?'Volver al local':'Volver al tablón'}</button>`:`<p class="small">${full?'Revisa las declaraciones y tu elección.':'Escucha primero a los dos vecinos.'}</p><div class="btn-row"><button class="btn ghost" data-action="errand-reset" data-id="${e.id}" ${!s.draft.length?'disabled':''}>Reordenar / borrar</button><button class="btn" data-action="errand-submit" data-id="${e.id}" ${!full||s.draft.length!==e.solution.length?'disabled':''}>Entregar encargo</button></div>`}</section>`;
}

let villagePlace='';
let villageLast='office',villageWalkToken=0,villageErrandOrigin='';
let shownVillagePhase='';
const villagePositions={cafe:[13,24],archive:[37,24],post:[63,24],station:[87,24],garden:[19,75],clock:[81,75],office:[50,75]};
function cancelVillageWalk(){villageWalkToken++;}
function detectiveMapArt(){return '<svg viewBox="0 0 42 57" aria-hidden="true"><ellipse cx="21" cy="51" rx="14" ry="3" fill="#465842" opacity=".42"/><g stroke="#3b493c" stroke-width="1.7" stroke-linejoin="round"><path d="M12 37h7v13h-8zm10 0h8l1 13h-9z" fill="#564c39"/><path d="M13 21h16l8 24H5z" fill="#486a62"/><path d="M14 23l7 10 7-10" fill="#d9c792" stroke="#9e875b"/><circle cx="21" cy="17" r="10" fill="#e1b990"/><path d="M10 15V8q11-10 22 0v7M5 15h32v3H5z" fill="#af8d57"/><path d="M16 21q5 3 10 0" fill="none"/></g><g stroke="#66543a" stroke-width="2"><circle cx="31" cy="36" r="5" fill="#cad4ae"/><path d="m34 40 4 5"/></g></svg>';}
function villageLocationName(id){return id==='office'?'Despacho':VILLAGE_PLACES.find(p=>p.id===id)?.short||'Plaza';}
function villageWalker(){
 const pos=VILLAGE_FOOT[villageLast]||VILLAGE_FOOT.office;
 return `<svg class="walk-trace" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline id="walk-path" points="" fill="none" stroke="#f6e1a0" stroke-width=".8" stroke-linecap="round" stroke-dasharray="1.4 1.1"/></svg><div class="village-walker" id="village-walker" style="left:${pos[0]}%;top:${pos[1]}%" aria-hidden="true">${detectiveMapArt()}<span>Tú</span></div>`;
}
function villageGo(id){
 if(!VILLAGE_FOOT[id])return;
 const token=++villageWalkToken,from=villagePlace||villageLast;
 const finish=()=>{if(token!==villageWalkToken||route!=='village')return;villageLast=id;if(id==='office'){setRoute('office');return;}villagePlace=id;renderVillage();window.scrollTo({top:0,behavior:'instant'});};
 if(villagePlace||save.settings.reducedMotion||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){finish();return;}
 const walker=$('#village-walker'),path=$('#walk-path'),state=$('#walking-status'),points=villageWalkPath(from,id);
 if(!walker||!walker.animate||points.length<2){finish();return;}
 if(state)state.textContent='Caminas hacia '+villageLocationName(id)+'…';
 if(path)path.setAttribute('points',points.map(p=>p.join(',')).join(' '));
 $$('.village-building').forEach(b=>b.classList.toggle('walk-destination',b.dataset.id===id));
 for(const animation of walker.getAnimations?.()||[])animation.cancel();
 const frames=points.map(([x,y])=>({left:x+'%',top:y+'%'}));const animation=walker.animate(frames,{duration:460,easing:'linear',fill:'forwards'});
 animation.finished.then(finish).catch(()=>{});
 window.scrollTo({top:0,behavior:'instant'});
}
function villageFacade(p){
 const art={
 cafe:'<rect x="17" y="34" width="93" height="45" fill="#e1c49c" stroke="#705740" stroke-width="2"/><path d="M10 35 64 7 117 35Z" fill="#a26955" stroke="#6b4c42" stroke-width="2"/><rect x="25" y="43" width="34" height="26" fill="#d9bc7d" stroke="#806443" stroke-width="2"/><path d="M42 43v26m-17-13h34" stroke="#806443" stroke-width="2"/><path d="M27 37h30l6 12H21Z" fill="#859f86"/><path d="M24 37h8l-3 12h-8m19-12h8l3 12h-9" fill="#eee0be"/><rect x="76" y="47" width="18" height="32" fill="#597264" stroke="#4e5847"/><path d="M25 75h34v5H25Z" fill="#96744d"/>',
 post:'<rect x="17" y="35" width="95" height="44" fill="#b9c9b3" stroke="#6d7561" stroke-width="2"/><path d="M11 35 64 8 118 35Z" fill="#627c79" stroke="#4d635e" stroke-width="2"/><rect x="53" y="45" width="24" height="34" fill="#688274" stroke="#4b6259"/><rect x="28" y="48" width="15" height="18" fill="#e1c895" stroke="#6e7662"/><rect x="88" y="48" width="15" height="18" fill="#e1c895" stroke="#6e7662"/><rect x="55" y="24" width="18" height="12" rx="1" fill="#f3e7c7"/><path d="M55 24l9 7 9-7" fill="none" stroke="#7f6545"/><path d="M8 53h15v25H8z" fill="#a5604b" stroke="#754f3f"/><path d="M11 58h9" stroke="#f2d5a5" stroke-width="2"/>',
 archive:'<rect x="16" y="34" width="96" height="44" fill="#c7c1a8" stroke="#706d5c" stroke-width="2"/><path d="M9 34 64 9 119 34Z" fill="#647b72" stroke="#52605a" stroke-width="2"/><path d="M22 39v35m25-35v35m33-35v35m25-35v35" stroke="#f0ddba" stroke-width="7"/><rect x="54" y="42" width="20" height="35" fill="#6c6659"/><path d="M18 77h93v5H18zm-6 5h105v4H12z" fill="#a69d86"/><path d="M51 25h26" stroke="#ecd6ab" stroke-width="3"/>',
 garden:'<path d="M17 38 38 11h49l25 27v45H17Z" fill="#b9d1c5" fill-opacity=".92" stroke="#547b69" stroke-width="3"/><path d="M17 38h95M38 11l9 27v45M87 11l-9 27v45M17 60h95M64 11v72" stroke="#6a907a" stroke-width="2"/><rect x="52" y="44" width="23" height="39" fill="#cbdcd0" stroke="#648d78" stroke-width="2"/><path d="M25 71q-15-22 8-14 3-17 8-6 10-12 11 4v20Z" fill="#698e64"/><path d="M80 73q-4-22 8-19 4-9 9 1 11-2 10 14v6Z" fill="#63895d"/>',
 clock:'<rect x="18" y="35" width="92" height="45" fill="#c5ab8e" stroke="#77593f" stroke-width="2"/><path d="M12 35 64 6 115 35Z" fill="#805d50" stroke="#65483f" stroke-width="2"/><circle cx="64" cy="27" r="13" fill="#e9d8ae" stroke="#8a6c45" stroke-width="3"/><path d="M64 19v8l5 4" stroke="#5d503e" stroke-width="2" fill="none"/><rect x="48" y="47" width="25" height="33" fill="#74604e"/><rect x="25" y="45" width="15" height="22" fill="#dbba7a" stroke="#8d704f"/><rect x="83" y="45" width="15" height="22" fill="#dbba7a" stroke="#8d704f"/>',
 station:'<path d="M4 78h120m-120 6h120M10 73v15m17-15v15m17-15v15m17-15v15m17-15v15m17-15v15m17-15v15" stroke="#6f6250" stroke-width="2"/><rect x="15" y="35" width="98" height="38" fill="#b58d69" stroke="#785f45" stroke-width="2"/><path d="M8 36 64 7 120 36Z" fill="#986653" stroke="#6e5043" stroke-width="2"/><circle cx="64" cy="28" r="10" fill="#ecd8a5" stroke="#795f43" stroke-width="2"/><path d="M64 21v7l5 3" stroke="#655641" fill="none" stroke-width="2"/><rect x="54" y="46" width="20" height="27" fill="#537067"/><rect x="25" y="44" width="20" height="16" fill="#e1c98d"/><rect x="83" y="44" width="20" height="16" fill="#e1c98d"/>',
 office:'<rect x="19" y="35" width="89" height="46" fill="#d3bd96" stroke="#796448" stroke-width="2"/><path d="M12 35 64 7 115 35Z" fill="#45685d" stroke="#4b5a4f" stroke-width="2"/><rect x="54" y="47" width="21" height="34" fill="#507266"/><rect x="27" y="45" width="20" height="22" fill="#d4c591" stroke="#7c765c"/><rect x="84" y="45" width="17" height="22" fill="#d4c591" stroke="#7c765c"/><circle cx="61" cy="27" r="8" fill="#e2c47f"/><path d="m66 32 6 6" stroke="#685e48" stroke-width="3"/>'};
 return `<svg viewBox="0 0 128 90" class="village-facade" aria-hidden="true"><ellipse cx="64" cy="80" rx="58" ry="7" fill="#405846" opacity=".27"/>${art[p.id]}</svg>`;
}
function villageCover(){return `<button class="village-cover" data-route="village"><span>${villageFacade({id:'cafe'})}${villageFacade({id:'garden'})}</span><div><small>PASEO POR BRAMBLEWICK</small><strong>Salir al pueblo</strong><em>Visita los locales y sus habitantes.</em></div><i aria-hidden="true">›</i></button>`;}
function villageMapArt(){return `<svg viewBox="0 0 640 440" class="village-ground" aria-hidden="true" preserveAspectRatio="none"><defs><linearGradient id="vland" x2="0" y2="1"><stop stop-color="#b8c5a1"/><stop offset="1" stop-color="#88a188"/></linearGradient></defs><rect width="640" height="440" fill="url(#vland)"/><path d="M0 5Q160 20 266 0M0 419Q124 393 246 440M600 0Q570 139 622 245T640 437" fill="none" stroke="#708f77" stroke-width="45" opacity=".6"/><path d="M0 206Q147 176 321 210T640 190M318 0Q300 150 318 215T313 440" stroke="#77866a" stroke-width="38" fill="none"/><path d="M0 206Q147 176 321 210T640 190M318 0Q300 150 318 215T313 440" stroke="#d7c6a0" stroke-width="29" fill="none"/><path d="M83 95L83 185M237 93L237 198M403 93L403 201M557 95L557 190M122 312L122 201M518 310L518 210" stroke="#c6b58c" stroke-width="17" fill="none"/><ellipse cx="320" cy="208" rx="55" ry="34" fill="#c5b78e" stroke="#a49a77" stroke-width="3"/><ellipse cx="320" cy="209" rx="25" ry="13" fill="#799b98" stroke="#b09a73" stroke-width="4"/><path d="M320 190v18m-12-10q12-15 24 0" fill="none" stroke="#e4ecdc" stroke-width="2"/>${[[39,25],[207,24],[409,25],[596,88],[31,315],[205,398],[414,398],[590,383],[35,395],[595,320]].map(([x,y])=>`<g transform="translate(${x} ${y})"><ellipse cy="15" rx="20" ry="9" fill="#4d7157" opacity=".4"/><path d="M0 15V-9" stroke="#725b42" stroke-width="5"/><path d="M-19 0Q-25-14-10-19Q0-34 11-18Q27-13 18 2Q8 11 0 5Q-11 13-19 0Z" fill="#587c62" stroke="#476e55" stroke-width="2"/></g>`).join('')}<g fill="#e6d7b4" stroke="#9b855d" stroke-width="2"><path d="M278 196h13v7h-13zM350 220h13v7h-13z"/></g></svg>`;}
function villageSprite(r){
 const palette={
 'Mabel Kettle':['#e4b996','#8c6955','#a35a48','#e6d6a8'],
 'Arlo Tern':['#a96850','#443f35','#577b81','#4c6874'],
 'Elara Wick':['#f1c9a6','#453f48','#795e83','#c6bd91'],
 'Briar Huxley':['#d39b76','#8b4e35','#688767','#c0a16a'],
 'Jasper Rooke':['#dfbd9e','#9c9a90','#927553','#bda575'],
 'Nora Vale':['#cf9b80','#574c3c','#466a72','#d0b26f'],
 'Tobias Reed':['#f0c4a0','#9c6f47','#9b6b5b','#c6af7c']
 }[r.name]||['#d39b76','#5a4940','#6c8a78','#e6d6a8'];
 const [skin,hair,coat,accent]=palette;
 const hat=r.name==='Nora Vale'?'<path d="M16 25Q16 10 37 10T58 25L61 30H14Z" fill="#42656c" stroke="#314b50"/><path d="M15 28h44l-3 5H17Z" fill="#314b50"/><rect x="32" y="15" width="10" height="5" fill="#d7b26e"/>':r.name==='Tobias Reed'?'<path d="M22 22q3-12 15-12t15 12" fill="#b19b69" stroke="#7d6646"/><ellipse cx="37" cy="27" rx="26" ry="5" fill="#cbb17c" stroke="#947749"/>':r.name==='Arlo Tern'?'<path d="M17 25Q17 9 37 10T57 25L60 30H15Z" fill="#4c6874" stroke="#354d50"/><path d="M17 28h45l-4 5H17Z" fill="#354d50"/>':r.name==='Briar Huxley'?'<path d="M24 22q0-12 13-12t13 12" fill="#c0a16a" stroke="#806c46"/><ellipse cx="37" cy="27" rx="26" ry="5" fill="#cfb073" stroke="#947749"/>':'';
 const accessories=(r.name==='Elara Wick'||r.name==='Tobias Reed')?'<g fill="none" stroke="#665164" stroke-width="1.7"><circle cx="30" cy="39" r="6"/><circle cx="45" cy="39" r="6"/><path d="M36 39h3"/></g>':r.name==='Jasper Rooke'?'<path d="M28 52q5-6 10-1 5-5 10 1-3 5-10 2-7 3-10-2Z" fill="#8d8a80"/>':'';
 return `<svg class="village-sprite" viewBox="0 0 74 119" aria-hidden="true"><ellipse cx="37" cy="113" rx="26" ry="5" fill="#5f503a" opacity=".27"/><g class="village-sprite-body"><path d="M24 92h12v17H23zm15 0h12v17H39z" fill="#645d4b" stroke="#4d473b"/><path d="M22 106h14v8H18q-3-7 4-8m18 0h14q7 1 4 8H40Z" fill="#54463a"/><path d="M19 61q-9 13-10 26 3 6 8 3l11-19m27-10q10 14 10 26-3 6-8 3L46 71" fill="${coat}" stroke="#66513d" stroke-width="1.5"/><path d="M19 85q-8-3-9 4 1 6 7 3l5-4m34-3q8-3 9 4-1 6-7 3l-5-4" fill="${skin}" stroke="#795747"/><path d="M23 60h28l6 36H17Z" fill="${coat}" stroke="#5d503e" stroke-width="1.5"/><path d="M27 67l20 0-3 25H30Z" fill="${accent}" opacity=".85"/><path d="M30 54v10l7 6 7-6V54" fill="${skin}" stroke="#795747"/><path d="M16 40Q9 15 33 12Q58 8 58 38L55 52H19Z" fill="${hair}"/><ellipse cx="18" cy="43" rx="4" ry="6" fill="${skin}"/><ellipse cx="56" cy="43" rx="4" ry="6" fill="${skin}"/><path d="M19 33Q20 21 37 21Q54 21 55 38V47Q54 59 37 61Q21 59 19 47Z" fill="${skin}" stroke="#795747"/><path d="M16 34Q18 11 38 14Q57 15 57 34Q45 32 43 23Q29 33 16 34Z" fill="${hair}"/>${hat}<g fill="#4a423b"><circle cx="30" cy="40" r="2"/><circle cx="45" cy="40" r="2"/></g><path d="M37 41l-2 6 3 1M32 52q5 3 10 0" fill="none" stroke="#95634e" stroke-linecap="round"/>${accessories}</g></svg>`;
}
function villageInterior(p){
 if(p.id==='station')return stationInterior(p.stationStage);
 const plant=(x,y,n=1)=>`<g transform="translate(${x} ${y}) scale(${n})"><path d="M-15 4h30l-5 24h-20Z" fill="#b67754" stroke="#80523c" stroke-width="2"/><path d="M0 5v-37M0-12q-23-18-22-5 12 16 22 17M0-20q25-20 21-4-9 11-21 12" fill="#6e946a" stroke="#4c7656" stroke-width="2"/></g>`;
 const shelves=(x,y)=>`<g transform="translate(${x} ${y})"><rect width="155" height="136" fill="#967453" stroke="#66533d" stroke-width="4"/><rect x="9" y="10" width="137" height="116" fill="#c19d72"/>${[0,1,2].map(r=>`<g transform="translate(15 ${15+r*37})">${[0,1,2,3,4,5,6].map((v)=>`<rect x="${v*18}" y="${(v%3)*3}" width="${12+v%3}" height="${28-v%3*3}" fill="${['#718e75','#b37e5e','#d1b273','#808d9b'][v%4]}" stroke="#746149"/>`).join('')}<path d="M-5 30h137" stroke="#6e543c" stroke-width="4"/></g>`).join('')}</g>`;
 const desk=(x,y,w=170)=>`<g transform="translate(${x} ${y})"><path d="M0 8 20-9H${w-20}L${w} 8Z" fill="#c49f71" stroke="#765c41" stroke-width="3"/><rect x="5" y="9" width="${w-10}" height="31" fill="#a27e56" stroke="#71553c" stroke-width="2"/><path d="M10 40v40h12V40m${w-44} 0v40h12V40" fill="#92704c" stroke="#71553c" stroke-width="2"/></g>`;
 const windowArt=(x,y)=>`<g transform="translate(${x} ${y})"><rect width="152" height="101" fill="#a7865e" stroke="#715b41" stroke-width="3"/><rect x="7" y="7" width="138" height="87" fill="#adc6bd" class="village-window"/><path d="M7 67q39-29 70 0t68-9v36H7Z" fill="#809e85"/><path d="M76 7v87M7 51h138" stroke="#93744f" stroke-width="5"/></g>`;
 const clock=(x,y,r)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="#b89462" stroke="#755c3f" stroke-width="3"/><circle r="${r-5}" fill="#f5e5bb" stroke="#9a7f51"/><path d="M0 ${-r+9}V0L${r*.45} ${r*.18}" stroke="#62503a" stroke-width="2.5" fill="none"/></g>`;
 const props={
 cafe:windowArt(235,28)+'<rect x="22" y="21" width="151" height="128" fill="#9d7a54" stroke="#765638" stroke-width="3"/><rect x="30" y="30" width="135" height="110" fill="#c69e75"/>'+[0,1,2].map(r=>'<g transform="translate(36 '+(35+r*34)+')"><path d="M-5 29h133" stroke="#765638" stroke-width="4"/>'+[0,1,2,3].map(i=>'<g transform="translate('+(i*31)+' 0)" fill="'+(['#eee1c3','#759481','#b2785b','#b7ab82'][i])+'" stroke="#8e7357" stroke-width="1.4"><path d="M3 9h20l-3 17H6Z"/><path d="M23 12q10 0 5 7h-5" fill="none"/><ellipse cx="13" cy="9" rx="10" ry="3" fill="#dfcba2"/></g>').join('')+'</g>').join('')+desk(350,173,225)+'<g fill="#e9d4a9" stroke="#9c7d52" stroke-width="1.5"><ellipse cx="433" cy="164" rx="14" ry="5"/><path d="M422 147h22l-3 17h-16Z"/><path d="M444 150q13-1 6 8h-7" fill="none"/><path d="M475 151h49v15h-49Z" fill="#b9774e"/></g>'+desk(54,218,148)+(p.restored?plant(275,137,.7)+plant(345,137,.7)+'<g fill="#d9c9e6"><circle cx="275" cy="113" r="8"/><circle cx="344" cy="111" r="8"/></g>':plant(309,140,.7)),
 post:windowArt(240,28)+`<g fill="#b99c6b" stroke="#8c704e" stroke-width="3"><rect x="18" y="18" width="182" height="169"/>${Array.from({length:12},(_,i)=>`<rect x="${27+(i%4)*42}" y="${27+Math.floor(i/4)*51}" width="36" height="43" fill="#f0ddb3"/><path d="M${31+i%4*42} ${50+Math.floor(i/4)*51}h27" stroke="#957952"/>`).join('')}</g>`+desk(335,184,235)+`<g fill="#f4e3bc" stroke="#a78b59" stroke-width="2">${Array.from({length:p.restored?4:6},(_,i)=>`<rect x="${369+i*(p.restored?41:22)}" y="${p.restored?169:166+(i%2)*8}" width="34" height="17" transform="rotate(${p.restored?0:i%2?13:-12} ${385+i*22} 175)"/>`).join('')}</g>`,
 archive:shelves(19,24)+shelves(466,24)+windowArt(235,26)+desk(188,190,258)+(p.restored?clock(310,23,17):'<circle cx="310" cy="23" r="15" fill="#ad9a79" stroke="#89765c" stroke-width="2"/><path d="M301 23h18" stroke="#987d59" stroke-width="2"/>')+'<g fill="#f7e9c2" stroke="#a08a60" stroke-width="2"><path d="M260 180q20-6 41 2v14q-21-9-41-4Z"/><path d="M301 182q20-8 39-2v14q-19-4-39 2Z"/></g>',
 garden:'<g fill="#c5dacf" stroke="#789587" stroke-width="5"><path d="M15 15h610v136H15Z"/><path d="M120 15v136M240 15v136M360 15v136M480 15v136M15 81h610" fill="none"/></g>'+desk(17,188,190)+desk(424,188,195)+[51,115,176,470,531,584].map((x,i)=>plant(x,174,i%2?.72:.88)).join('')+(p.restored?'<g fill="#d2bd84" stroke="#9c8154"><rect x="253" y="220" width="133" height="28"/><path d="M270 220v-15m25 15v-22m27 22v-13m26 13v-19m20 19v-15" stroke="#668f62" stroke-width="5"/></g>':'<path d="M259 238h120" stroke="#a9b28a" stroke-width="3" stroke-dasharray="6 8"/>'),
 clock:shelves(445,24)+windowArt(243,28)+desk(24,184,240)+clock(80,45,24)+clock(140,67,32)+clock(205,37,18)+(p.restored?'<rect x="68" y="164" width="80" height="14" rx="2" fill="#e5cdaa" stroke="#9f7d50"/>':clock(95,164,22))+'<path d="M164 166l32-5m-10-4 9 4-7 6M217 168l17-14" stroke="#6a6b63" stroke-width="4" stroke-linecap="round"/>'
 };
 return `<svg class="village-room-art" viewBox="0 0 640 315" role="img" aria-label="Interior ilustrado de ${esc(p.name)}"><rect width="640" height="199" fill="${p.id==='garden'?'#9eb4a3':'#d9c5a3'}"/><path d="M0 0h640v9H0ZM0 190h640v12H0Z" fill="#907452"/><rect y="202" width="640" height="113" fill="#a68a62"/><g stroke="#806b50" stroke-width="1.5" opacity=".7"><path d="M0 232h640M0 268h640M0 305h640M0 315l110-113M160 315l62-113M320 315v-113M480 315l-60-113M640 315l-110-113"/></g>${props[p.id]}${p.railRestored?'<g transform="translate(397 31)"><rect width="52" height="78" fill="#96754d" stroke="#75553a" stroke-width="3"/><rect x="5" y="5" width="42" height="68" fill="#f3e2b9"/>'+(p.id==='archive'?'<path d="M10 15l9 15 18-11m-27 30 18-10 14 12M26 8v62" stroke="#81977b" stroke-width="2" fill="none"/><circle cx="35" cy="48" r="5" fill="#b07c4a"/>':'<path d="M11 16h30m-30 9h30m-30 9h22m-22 9h28m-28 9h25m-25 9h30" stroke="#a98859" stroke-width="2"/><circle cx="35" cy="62" r="6" fill="#5d8065"/>')+'</g>':''}<rect width="640" height="315" class="village-night-shade" fill="#354661" pointer-events="none"/></svg>`;
}
function discoveryArt(d,active=false){
 const kind=d.art,shapes={
 tea:'<path d="M25 42q-10-25 16-25h20q25 0 16 25L75 68Q49 87 27 68Z" fill="#728f7c" stroke="#435e50" stroke-width="2.5"/><path d="M29 40 14 29 9 40 25 53M77 37q28-6 14 21l-15 4" fill="none" stroke="#567765" stroke-width="6" stroke-linecap="round"/><ellipse cx="51" cy="21" rx="22" ry="5" fill="#b7c4a4" stroke="#5d7967"/><path d="M48 16q3-7 7 0" fill="#9e8a61" stroke="#6b6549"/><path d="M28 52h47" stroke="#d7cc9d" stroke-width="3"/><g class="discovery-effect steam-effect" fill="none" stroke="#fff1cd" stroke-width="3" stroke-linecap="round"><path d="M42 13q-8-7 0-13m14 13q8-10 0-16"/></g>',
 letters:'<rect x="12" y="13" width="76" height="76" rx="4" fill="#ab895c" stroke="#745c40" stroke-width="3"/><path d="M15 38h70M15 65h70M50 16v70" stroke="#765c40" stroke-width="3"/><g fill="#f3e4bc" stroke="#a78b5d" stroke-width="1.5"><rect x="20" y="20" width="24" height="14"/><path d="M20 20l12 8 12-8" fill="none"/><rect x="55" y="45" width="25" height="16"/><path d="M55 45l12 8 13-8" fill="none"/><rect x="20" y="72" width="25" height="11"/></g><g class="discovery-effect sort-effect"><rect x="54" y="21" width="24" height="14" fill="#f6e8c5" stroke="#91764e"/><path d="M54 21l12 8 12-8" stroke="#91764e" fill="none"/></g>',
 book:'<path d="M9 29q25-10 41 2 17-12 41-2v49q-26-8-41 3-16-11-41-3Z" fill="#dbc59c" stroke="#806745" stroke-width="3"/><path d="M13 25q23-7 37 4 15-11 37-4v49q-22-7-37 4-15-11-37-4Z" fill="#fff1c9" stroke="#a88e61" stroke-width="1.5"/><path d="M50 29v49m-31-39h24m-24 8h20m-20 8h24m13-16h25m-25 8h23m-23 8h22" stroke="#b09b71" stroke-width="2"/><path class="discovery-effect page-effect" d="M50 30q20-11 32-6v50q-18-6-32 4Z" fill="#f8eaca" stroke="#b39a69"/>',
 plant:'<path d="M25 58h50l-8 29H33Z" fill="#ba7d5a" stroke="#825b42" stroke-width="3"/><rect x="21" y="54" width="58" height="9" rx="2" fill="#c28a65" stroke="#825b42"/><path d="M50 55V22M50 44Q14 15 15 35 23 48 50 50M50 35q33-27 35-10-2 17-35 22" fill="#71996d" stroke="#4d7657" stroke-width="2.5"/><g fill="#c2a8c9" stroke="#976c95"><circle cx="49" cy="17" r="13"/><circle cx="49" cy="17" r="5" fill="#edd6a2"/></g><g class="discovery-effect water-effect" stroke="#699da4" stroke-width="3" stroke-linecap="round"><path d="M30 43l-4 8m16-13-4 8m32-5-4 8"/></g>',
 clock:'<path d="M49 10q-12-10 0-12 12 2 0 12" fill="none" stroke="#a3894e" stroke-width="4"/><circle cx="50" cy="53" r="36" fill="#bb985f" stroke="#795e3e" stroke-width="3"/><circle cx="50" cy="53" r="29" fill="#f4e3b8" stroke="#826c44" stroke-width="2"/><path d="M50 29v5m0 38v5M25 53h5m40 0h5" stroke="#786442" stroke-width="2"/><path d="M50 53V38m0 15 17 7" stroke="#405c4f" stroke-width="3" stroke-linecap="round"/><path class="discovery-effect clock-effect" d="M50 53l-11 19" stroke="#a45b48" stroke-width="2"/><circle cx="50" cy="53" r="3" fill="#8b7552"/>',
 map:'<path d="M11 18 35 24 61 14 87 20V84L62 77 36 87 11 80Z" fill="#ead6a4" stroke="#8f754f" stroke-width="2.5"/><path d="M35 24v63m27-73v64" stroke="#b4a07b" stroke-width="1.5"/><path d="M15 36q29 21 45 4t23 3M43 83 40 53 60 33 83 24" fill="none" stroke="#72927c" stroke-width="4"/><path d="M15 63q12-19 31 0t35-6" fill="none" stroke="#b18c52" stroke-width="3" stroke-dasharray="4 3"/><circle cx="61" cy="33" r="5" fill="#a4654c"/>',
 program:'<rect x="17" y="10" width="66" height="80" fill="#f6e7c2" stroke="#9c7d52" stroke-width="2.5"/><rect x="24" y="17" width="52" height="15" fill="#638773"/><path d="M29 23h41m-41 5h34" stroke="#ead7ad" stroke-width="2"/><path d="M26 42h46m-46 9h43m-43 9h46m-46 9h35" stroke="#b79b70" stroke-width="2"/><circle cx="67" cy="76" r="8" fill="#a46d52"/><path d="M63 76l3 3 5-6" stroke="#efe1bb" stroke-width="2" fill="none"/>',
 ticket:'<path d="M10 23H90V37q-11 0-11 13t11 13v14H10V63q11 0 11-13T10 37Z" fill="#ead5a3" stroke="#92764a" stroke-width="2.5"/><path d="M39 25v50" stroke="#b19561" stroke-width="2" stroke-dasharray="4 4"/><path d="M47 36h32M47 47h25M47 58h30" stroke="#8e7752" stroke-width="2"/><circle cx="26" cy="50" r="8" fill="#668574"/>',
 bell:'<g class="discovery-effect station-bell" fill="#c6a463" stroke="#8f6c3e" stroke-width="2.5"><path d="M45 10h10v13q24 2 24 33l9 12H12l9-12q0-31 24-33Z"/><circle cx="50" cy="73" r="8"/></g><path d="M39 8h22" stroke="#7a593d" stroke-width="5" stroke-linecap="round"/>',
 flower:'<path d="M36 72h29l-5 16H41Z" fill="#b67b53" stroke="#835a3f" stroke-width="2"/><path d="M50 75V35q-22-18-21-5 7 16 21 16m0 10q22-18 25-8 0 13-25 14" stroke="#527b59" fill="#779769" stroke-width="2.5"/><g fill="#d0a6bc" stroke="#9b758b"><circle cx="50" cy="24" r="10"/><circle cx="39" cy="31" r="10"/><circle cx="61" cy="31" r="10"/><circle cx="45" cy="42" r="10"/><circle cx="56" cy="42" r="10"/><circle cx="50" cy="33" r="8" fill="#e1bd70"/></g>'
 };
 return `<svg class="discovery-art ${active?'acted':''}" viewBox="0 0 100 100" aria-hidden="true">${shapes[kind]||''}</svg>`;
}
function discoveryCover(){const n=normalizeDiscoveries(save).length;return `<button class="discovery-cover" data-route="discoveries"><span>${discoveryArt({art:'book'})}</span><div><small>CUADERNO DE PASEOS · ${n}/${VILLAGE_DISCOVERIES.length}</small><strong>Pequeños recuerdos</strong><em>Objetos y detalles que vas encontrando.</em></div><i>›</i></button>`;}
function villageObjectButtons(p){
 return discoveryList(save,p.id).filter(d=>d.available).map(d=>`<button class="village-object ${d.collected?'collected':''}" style="left:${d.x}%;top:${d.y}%" data-action="discover-open" data-id="${d.id}" aria-label="Examinar ${esc(d.name)}">${discoveryArt(d)}<span>${d.collected?'✓ ':''}${esc(({tea:'Tetera',letters:'Cartas',book:'Libro',sprout:'Camelia',watch:'Reloj',map:'Plano',program:'Programa',blossom:'Brote',ticket:'Billete',stationbell:'Campana'})[d.id]||d.name)}</span></button>`).join('');
}
function renderDiscoveries(){
 const list=discoveryList(save),count=list.filter(d=>d.collected).length;
 view.innerHTML=`<section class="discovery-journal"><div class="eyebrow">CUADERNO DE PASEOS</div><h1>Pequeños recuerdos</h1><p>Un cuaderno de las cosas sencillas que has visto fuera de los expedientes. Nada caduca y no hace falta visitar el pueblo a una hora concreta.</p><div class="discovery-progress">${count}/${list.length} detalles guardados</div><div class="discovery-pages">${list.map(d=>d.collected?`<article class="discovery-page found">${discoveryArt(d)}<h3>${esc(d.name)}</h3><p>${esc(d.memory)}</p></article>`:`<article class="discovery-page missing"><div class="discovery-outline">${d.available?discoveryArt(d):'<span>?</span>'}</div><h3>${d.available?esc(d.name):'Por descubrir'}</h3><p>${d.available?esc(VILLAGE_PLACES.find(p=>p.id===d.place)?.name||'Pueblo'):'Aparecerá cuando avances en el pueblo.'}</p></article>`).join('')}</div>${villageMemoryList()}</section><button class="btn" data-route="village">Seguir paseando</button>`;
}
function openDiscovery(id,acted=false,fresh=false){
 const d=discoveryList(save,villagePlace).find(d=>d.id===id&&d.available);if(!d)return;
 modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal discovery-modal" role="dialog" aria-modal="true" aria-label="${esc(d.name)}"><div class="modal-title-row"><div><div class="eyebrow">UN DETALLE DEL PUEBLO</div><h2>${esc(d.name)}</h2></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="discovery-display">${discoveryArt(d,acted)}</div><p>${esc(d.text)}</p>${acted?`<aside class="discovery-note"><strong>${fresh?'Nuevo recuerdo guardado':'Un recuerdo que ya conoces'}</strong><p>${esc(d.memory)}</p></aside><button class="btn" data-action="close-modal">Continuar paseo</button>`:`<button class="btn" data-action="discover-act" data-id="${esc(d.id)}">${esc(d.action)}</button><button class="btn ghost" data-action="close-modal">Volver</button>`}<p class="small">Los recuerdos no son pruebas y no dan monedas.</p></div></div>`;
}

const CARILLON_NAMES={sun:'Sol',moon:'Luna',leaf:'Hoja',star:'Estrella'};
function carillonSymbol(symbol,x=0,y=0,scale=1){
 const shapes={sun:'<circle r="8" fill="#d2a35a" stroke="#9e753f" stroke-width="1.5"/><path d="M0-15v5M0 10v5M-15 0h5m20 0h5m-26-11 4 4m14 14 4 4m0-22-4 4m-14 14-4 4" stroke="#b48b47" stroke-width="2.5" stroke-linecap="round"/>',moon:'<path d="M5-14a15 15 0 1 0 10 23Q-6 13 5-14" fill="#b9c9b8" stroke="#69857a" stroke-width="1.6"/>',leaf:'<path d="M-13 12Q-15-16 14-13Q17 16-13 12Z" fill="#87a579" stroke="#517b58" stroke-width="1.7"/><path d="M-11 11 8-7M-2 2-4-6M3-2l8 3" fill="none" stroke="#517b58" stroke-width="1.5"/>',star:'<path d="M0-16 5-5 16-5 7 3 10 15 0 9-10 15-7 3-16-5-5-5Z" fill="#dac27c" stroke="#a3894e" stroke-width="1.7"/>'};
 return `<g transform="translate(${x} ${y}) scale(${scale})">${shapes[symbol]||''}</g>`;
}
function carillonArt(solved=false){
 return `<svg class="carillon-art ${solved?'carillon-working':''}" viewBox="0 0 160 145" aria-hidden="true"><path d="M33 35 80 7 127 35V124H33Z" fill="#9e7950" stroke="#654c32" stroke-width="4"/><path d="M24 37 80 0 136 37Z" fill="#4a6960" stroke="#3a514a" stroke-width="3"/><rect x="43" y="41" width="74" height="75" rx="3" fill="#d9c395" stroke="#705a3b" stroke-width="3"/><circle cx="80" cy="73" r="26" fill="#e9dcb0" stroke="#a18047" stroke-width="4"/>${CARILLON_SYMBOLS.map((sym,i)=>carillonSymbol(sym,80+Math.sin(i*Math.PI/2)*15,73-Math.cos(i*Math.PI/2)*15,.35)).join('')}<path d="M80 55v18l12 9" stroke="#4e6153" stroke-width="3" fill="none"/><g class="carillon-bell"><path d="M65 103q0-12 15-12t15 12l5 8H60Z" fill="#c6a463" stroke="#8f6c3e" stroke-width="2"/><circle cx="80" cy="114" r="4" fill="#957545"/></g><path d="M29 123h102v10H29Z" fill="#765839"/>${solved?'<g class="carillon-glow" fill="#eed28b"><circle cx="17" cy="48" r="4"/><circle cx="145" cy="43" r="3"/><circle cx="143" cy="99" r="3"/><circle cx="19" cy="108" r="3"/></g>':''}</svg>`;
}
function carillonCover(){const s=normalizeCarillon(save.carillon);return `<button class="carillon-cover" data-route="carillon"><span>${carillonArt(s.solved)}</span><div><small>AVENTURA DEL PUEBLO · ${s.solved?'RESTAURADO':s.begun?s.seen.length+'/3 INDICIOS':'NUEVO MISTERIO'}</small><strong>El carillón de la plaza</strong><em>${s.solved?'Vuelve a escuchar su melodía.':'Tres pistas, cuatro discos y un mecanismo olvidado.'}</em></div><i>›</i></button>`;}
function carillonClueArt(cl){
 return `<svg viewBox="0 0 120 90" aria-hidden="true" class="carillon-clue-art"><rect x="6" y="6" width="108" height="78" rx="3" fill="#ead6aa" stroke="#93764d" stroke-width="2"/><path d="M15 17h90m-90 55h90" stroke="#b49b69" stroke-width="2"/>${cl.id==='pair'?carillonSymbol('leaf',39,46,1)+carillonSymbol('moon',82,46,1)+'<path d="M55 46h10m-5-5 5 5-5 5" fill="none" stroke="#92764a" stroke-width="2"/>':cl.id==='order'?carillonSymbol('sun',28,46,.9)+carillonSymbol('star',92,46,.9)+'<path d="M47 46h25" stroke="#93784e" stroke-width="2" stroke-dasharray="4 3"/>':carillonSymbol('leaf',28,46,.9)+carillonSymbol('sun',92,46,.9)+'<path d="M47 46h25" stroke="#93784e" stroke-width="2" stroke-dasharray="4 3"/>'}</svg>`;
}
function carillonVillageClue(p){const s=normalizeCarillon(save.carillon);if(!s.begun)return '';const cl=CARILLON_CLUES.find(c=>c.place===p.id);if(!cl)return '';return `<button class="village-object carillon-clue-hotspot ${s.seen.includes(cl.id)?'collected':''}" data-action="carillon-clue" data-id="${cl.id}" style="left:${cl.x}%;top:${cl.y}%" aria-label="Examinar ${esc(cl.name)}"><svg viewBox="0 0 52 44" aria-hidden="true"><rect x="6" y="3" width="40" height="34" fill="#e7d4a0" stroke="#8a6c45" stroke-width="2"/><path d="M13 13h26m-26 7h20m-20 7h24" stroke="#a58a5b" stroke-width="2"/><circle cx="39" cy="31" r="6" fill="#a6644e"/></svg><span>${s.seen.includes(cl.id)?'✓ ':''}Indicio</span></button>`;}
function readCarillon(id){const cl=CARILLON_CLUES.find(c=>c.id===id&&c.place===villagePlace);if(!cl||!normalizeCarillon(save.carillon).begun)return;const fresh=readCarillonClue(save,id,villagePlace);if(fresh){persist();effect('paper');renderVillage();}modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal carillon-clue-modal" role="dialog" aria-modal="true" aria-label="${esc(cl.name)}"><div class="modal-title-row"><div><div class="eyebrow">INDICIO DEL CARILLÓN</div><h2>${esc(cl.name)}</h2></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="carillon-clue-display">${carillonClueArt(cl)}</div><p>${esc(cl.text)}</p><p class="small">Guardado en tu cuaderno del mecanismo.</p><button class="btn" data-action="close-modal">Seguir paseando</button><button class="btn secondary" data-action="carillon-return">Volver al mecanismo</button></div></div>`;}
function carillonDial(s,slot){
 const chosen=CARILLON_SYMBOLS.indexOf(s.discs[slot]);
 return `<article class="carillon-dial"><small>DISCO ${slot+1}</small><svg class="carillon-disc" viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="50" fill="#c1a06a" stroke="#634c32" stroke-width="3"/><circle cx="56" cy="56" r="44" fill="#e8d7a4" stroke="#9f8456" stroke-width="2"/><g transform="rotate(${-chosen*90} 56 56)">${CARILLON_SYMBOLS.map((sym,i)=>carillonSymbol(sym,56+Math.sin(i*Math.PI/2)*29,56-Math.cos(i*Math.PI/2)*29,.78)).join('')}</g><circle cx="56" cy="56" r="11" fill="#a5844e" stroke="#75593b" stroke-width="2"/><path d="M50 4 56 15 62 4Z" fill="#a55e47" stroke="#774431" stroke-width="1.5"/></svg><strong>${CARILLON_NAMES[s.discs[slot]]}</strong><div class="carillon-turns"><button data-action="carillon-turn" data-slot="${slot}" data-delta="-1" aria-label="Girar disco ${slot+1} a la izquierda" ${s.solved?'disabled':''}>‹</button><button data-action="carillon-turn" data-slot="${slot}" data-delta="1" aria-label="Girar disco ${slot+1} a la derecha" ${s.solved?'disabled':''}>›</button></div></article>`;
}
function renderCarillon(){
 const s=normalizeCarillon(save.carillon);
 view.innerHTML=`<section class="carillon-heading"><div>${carillonArt(s.solved)}</div><section><div class="eyebrow">AVENTURA DE BRAMBLEWICK</div><h1>El carillón de la plaza</h1><p>${s.solved?'La melodía vuelve a sonar junto a la fuente. Jasper ha colocado el instrumento reparado.':'Jasper ha encontrado un viejo carillón del pueblo. Sus cuatro discos quedaron desordenados; tres recuerdos de los vecinos explican cómo ajustarlos.'}</p></section></section>${!s.begun?'<button class="btn carillon-start" data-action="carillon-start">Ayudar a Jasper</button><button class="btn ghost" data-route="village">Volver al pueblo</button>':`<section class="carillon-board"><div class="eyebrow">BANCO DEL RELOJERO</div><h2>Los cuatro discos</h2><p>Usa cada símbolo exactamente una vez. Gira los discos con las flechas y lee la figura bajo el indicador rojo, en el orden de los discos 1 a 4.</p><div class="carillon-dials">${s.discs.map((_,i)=>carillonDial(s,i)).join('')}</div>${s.solved?`<div class="carillon-success"><strong>¡El carillón está restaurado!</strong><p>+40 monedas, una sola vez. La plaza tiene ahora su propia pequeña melodía.</p><button class="btn" data-action="carillon-listen">Escuchar el carillón</button><button class="btn secondary" data-route="village">Visitar la plaza</button></div>`:`<div class="btn-row carillon-check"><button class="btn ghost" data-action="carillon-reset">Reiniciar discos</button><button class="btn" data-action="carillon-solve" ${s.seen.length<3?'disabled':''}>Probar mecanismo</button></div><p class="small">${s.seen.length<3?'Encuentra los tres indicios antes de probarlo.':'No se pierde nada si te equivocas. Consulta los indicios que has recogido.'}</p>`}</section><section class="carillon-notes"><div class="section-title"><h2>Indicios del pueblo</h2><p>${s.seen.length}/3</p></div>${CARILLON_CLUES.map(cl=>`<article class="carillon-note"><span>${s.seen.includes(cl.id)?carillonClueArt(cl):'<svg viewBox="0 0 100 80" aria-hidden="true"><rect x="20" y="8" width="60" height="65" fill="#ddc796" stroke="#98794e" stroke-width="2"/><path d="M30 22h40m-40 12h32m-32 12h40" stroke="#b39a69" stroke-width="3"/><circle cx="65" cy="65" r="8" fill="#a3644e"/></svg>'}</span><div><h3>${esc(cl.name)}</h3><p>${s.seen.includes(cl.id)?esc(cl.text):'Búscalo en '+esc(VILLAGE_PLACES.find(p=>p.id===cl.place)?.name||'el pueblo')+'.'}</p><button class="btn secondary" data-action="carillon-visit" data-id="${cl.place}">${s.seen.includes(cl.id)?'Volver al lugar':'Ir al lugar'}</button></div></article>`).join('')}</section><button class="btn ghost" data-route="village">Volver al pueblo</button>`}`;
}

let currentVillageChat=null;
function villageChatButton(scene){
 if(!scene)return '';
 return `<button class="village-conversation ${scene.remembered?'recalled':''}" data-action="scene-listen" aria-label="Escuchar conversación: ${esc(scene.title)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 4h18v12h-8l-5 5v-5H3z"/><path d="M7 10h1m3 0h1m3 0h1" stroke-width="2.8" stroke-linecap="round"/></svg><span>${scene.remembered?'Recordar charla':'Escuchar charla'}</span></button>`;
}
function villageMemoryList(person){
 const entries=villageSceneMemories(save,person);
 if(!entries.length)return '';
 return `<div class="village-memory-list"><h3>Conversaciones recordadas</h3>${entries.map(m=>`<button class="memory-conversation" data-action="scene-memory" data-id="${esc(m.key)}"><span><strong>${esc(m.title)}</strong><small>${esc(m.date)} · ${m.choice==='join'?'Participaste':'Escuchaste'}</small></span><i>›</i></button>`).join('')}</div>`;
}
function openVillageChat(memoryKey=null){
 if(memoryKey){
  const scene=villageSceneMemories(save).find(m=>m.key===memoryKey);
  if(!scene)return;
  currentVillageChat={scene,index:0,replay:true,finished:null};
 }else{
  if(route!=='village'||!villagePlace)return;
  const scene=villageScene(save,villagePlace);
  if(!scene){showToast('Los vecinos ya han seguido con su día.');renderVillage();return;}
  const old=villageSceneMemories(save).find(m=>m.key===scene.key);
  currentVillageChat={scene:old||scene,index:0,replay:!!old,finished:null};
 }
 renderVillageChat();
}
function renderVillageChat(){
 const c=currentVillageChat;if(!c)return;
 const s=c.scene,done=c.finished!==null,line=s.lines[c.index],last=c.index===s.lines.length-1;
 const people=residentRoster(save);
 const speaking=done?'':line.speaker;
 modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal town-chat-modal" role="dialog" aria-modal="true" aria-label="${esc(s.title)}"><div class="modal-title-row"><div><div class="eyebrow">${c.replay?'RECUERDO DEL PUEBLO':'UN MOMENTO DEL PUEBLO'}</div><h2>${esc(s.title)}</h2></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="chat-cast">${s.people.map(name=>{const r=people.find(p=>p.name===name)||{name,role:''};return `<div class="${speaking===name?'speaking':''}"><span>${portrait(r)}</span><small>${esc(name.split(' ')[0])}</small></div>`;}).join('')}</div>
 ${done?`<div class="chat-line chat-outcome" aria-live="polite"><div class="eyebrow">${c.replay?'LO RECORDÁIS':'MOMENTO COMPARTIDO'}</div><p>${esc(c.finished==='join'?s.reply:s.listen)}</p></div><button class="btn chat-next" data-action="close-modal">Seguir paseando</button>`:`<div class="chat-line" aria-live="polite"><strong>${esc(line.speaker.split(' ')[0])}</strong><p>«${esc(line.text)}»</p></div><div class="chat-dots" aria-label="Intervención ${c.index+1} de ${s.lines.length}">${s.lines.map((_,i)=>`<i class="${i===c.index?'active':''}"></i>`).join('')}</div>${last?(c.replay?`<button class="btn chat-next" data-action="scene-choice" data-id="${esc(s.choice||'listen')}">Recordar el final</button>`:`<div class="chat-choices"><button class="btn" data-action="scene-choice" data-id="join">${esc(s.invitation)}</button><button class="btn ghost" data-action="scene-choice" data-id="listen">Escuchar sin intervenir</button></div>`):'<button class="btn chat-next" data-action="scene-next">Continuar ›</button>'}`}
 <small class="chat-disclaimer">Una conversación cotidiana, no una prueba del expediente.</small></div></div>`;
}
function finishVillageChat(choice){
 const c=currentVillageChat;if(!c||c.finished!==null||c.index!==c.scene.lines.length-1||!['join','listen'].includes(choice))return;
 if(c.replay){c.finished=c.scene.choice||'listen';renderVillageChat();return;}
 const fresh=recordVillageScene(save,c.scene,choice);
 if(fresh){persist();effect('note');if(route==='village'&&villagePlace)renderVillage();}
 c.finished=choice;renderVillageChat();
}
function renderVillage(){
 const state=villageState(save);shownVillagePhase=state.phase;const p=state.places.find(x=>x.id===villagePlace),phaseLabel={morning:'Mañana',afternoon:'Tarde',night:'Noche'}[state.phase];
 if(!p){view.innerHTML=`<section class="village-title"><div class="eyebrow">PASEO LIBRE · ${phaseLabel}</div><h1>Las calles de Bramblewick</h1><p>Toca un edificio para caminar hasta él. Las escenas son las de hoy, no las del expediente.</p></section><div class="village-map">${villageMapArt()}${[...state.places,{id:'office',short:'Despacho',people:[]}].map(x=>{const [left,top]=villagePositions[x.id];return `<button class="village-building" style="left:${left}%;top:${top}%" data-action="village-enter" data-id="${x.id}" aria-label="Caminar a ${esc(x.name||x.short)}">${villageFacade(x)}<strong>${esc(x.short)}</strong>${x.people.length?`<span class="village-occupants">${x.people.length}</span>`:''}</button>`;}).join('')}${normalizeCarillon(save.carillon).solved?'<button class="plaza-carillon" data-route="carillon" aria-label="Escuchar el carillón restaurado">'+carillonArt(true)+'<span>Carillón</span></button>':''}${villageWalker()}</div><div class="village-travel-status"><span id="walking-status" role="status">Tu posición: ${esc(villageLocationName(villageLast))}.</span><button class="text-action" data-action="village-enter" data-id="office">Volver a casa</button></div><div class="section-title"><h2>¿Dónde están los vecinos?</h2><p>${phaseLabel}</p></div><div class="village-routines">${state.people.map(r=>`<button data-action="village-enter" data-id="${r.place}"><span>${portrait(r)}</span><div><strong>${esc(r.name)}</strong><small>${esc(state.places.find(p=>p.id===r.place).short)} · ${esc(r.activity)}</small></div><i>›</i></button>`).join('')}</div><div class="section-title"><h2>Historias y hallazgos</h2><p>A tu ritmo</p></div><div class="village-extras">${carillonCover()}${mosaicCover()}${discoveryCover()}<div class="village-rail-link">${railCover()}</div></div>`;return;}
 villageLast=p.id;
 const liveScene=villageScene(save,p.id);
 view.innerHTML=`<div class="village-crumb"><button class="btn ghost" data-action="village-back">‹ Calles de Bramblewick</button><button class="text-action" data-route="office">Despacho</button></div><section class="village-title"><div class="eyebrow">${phaseLabel} · PASEO LIBRE</div><h1>${esc(p.name)}</h1><p>${esc(p.description)}</p></section><div class="village-scene">${villageInterior(p)}${villageObjectButtons(p)}${carillonVillageClue(p)}${p.id==='archive'&&normalizeMosaic(save.mosaic).solved?'<button class="village-object mosaic-wall" data-route="mosaic" aria-label="Ver mural restaurado">'+mosaicPicture()+'<span>Mural</span></button>':''}${p.id==='clock'?'<button class="village-object village-carillon" style="left:86%;top:40%" data-route="carillon" aria-label="Ver carillón">'+carillonArt(normalizeCarillon(save.carillon).solved)+'<span>Carillón</span></button>':''}${p.people.map(r=>`<button class="village-person ${liveScene?.people.includes(r.name)?'chat-participant':''}" style="left:${r.x}%" data-action="resident-visit" data-id="${esc(r.key)}" aria-label="Hablar con ${esc(r.name)}">${villageSprite(r)}<strong>${esc(r.name.split(' ')[0])}</strong></button>`).join('')}${villageChatButton(liveScene)}</div>${p.id==='station'?`<aside class="station-status"><strong>${p.stationStage===2?'Andén reabierto':p.stationStage===1?'Preparativos de reapertura':'Estación en preparación'}</strong><p>${p.stationStage===2?'El tren histórico ha regresado; Nora ha encendido los faroles y colocado la campana.':p.stationStage===1?'El plano histórico está recuperado; el equipo prepara el programa.':'El andén está accesible, aunque el tren histórico aún espera su reapertura.'}</p></aside>`:''}${p.restored?`<aside class="village-restored"><span>✓</span><p>${esc(p.changed)}</p></aside>`:''}${p.railRestored?'<aside class="village-restored rail-restored"><span>✓</span><p>'+(p.id==='archive'?'El plano histórico está en su nuevo marco.':'El programa de la reapertura ya está expuesto.')+'</p></aside>':''}<div class="section-title"><h2>En este momento</h2><p>${p.people.length} vecino${p.people.length===1?'':'s'}</p></div>${p.people.length?`<div class="village-routines">${p.people.map(r=>`<button data-action="resident-visit" data-id="${esc(r.key)}"><span>${portrait(r)}</span><div><strong>${esc(r.name)}</strong><small>${esc(r.activity)}</small></div><i>›</i></button>`).join('')}</div>`:'<p class="village-empty">El local está tranquilo. Puedes visitar a sus habitantes en el paseo o consultar sus encargos sin esperar.</p>'}${p.id==='station'?railCover():`<button class="commission-cover" data-action="village-errand" data-id="${p.errand}"><span class="commission-cover-art">${errandArt(ERRANDS.find(e=>e.id===p.errand))}</span><span><small>ENCARGO DEL PUEBLO</small><strong>${esc(ERRANDS.find(e=>e.id===p.errand).title)}</strong><em>${p.restored?'Resuelto · vuelve a consultarlo':'Continuar la investigación'}</em></span><i>›</i></button>`}`;
}

function detectiveCareer(compact=false){
  const stages=CAREER_STAGES,goal=careerGoals(save),next=goal.next;
  const chapterCount=storyCatalog().concat(storyCatalog('rail')).filter(e=>save.storySolved?.[e.id]).length;
  return `<section class="career-panel ${compact?'career-compact':''}"><div class="career-top"><div><div class="eyebrow">TU TRAYECTORIA</div><h2>${next?esc(next.title):'Leyenda de Bramblewick'}</h2><p>${next?`${Math.max(0,next.n-save.solved)} expediente${next.n-save.solved===1?'':'s'} hasta el próximo reconocimiento.`:'Has alcanzado el gran reconocimiento. El pueblo sigue lleno de misterios.'}</p></div><div class="career-seal" aria-hidden="true"><svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="24" fill="#e0bd78" stroke="#896c3c" stroke-width="2"/><circle cx="28" cy="28" r="19" fill="none" stroke="#a98b53" stroke-width="1.5"/><path d="M28 13l4.5 9.5 10.5 1.4-7.6 7.3 1.8 10.3-9.2-5-9.2 5 1.8-10.3-7.6-7.3 10.5-1.4Z" fill="#92703c"/></svg></div></div>
  <div class="career-track" aria-label="Progreso de reconocimientos">${stages.map(x=>`<div class="${save.solved>=x.n?'earned':''} ${next?.n===x.n?'current':''}"><i>${save.solved>=x.n?'✓':x.n}</i><span>${esc(x.title)}</span></div>`).join('')}</div>
  <div class="career-meter" role="progressbar" aria-valuemin="0" aria-valuemax="${goal.segment.max}" aria-valuenow="${goal.segment.value}" aria-label="Progreso hasta el próximo reconocimiento"><i style="width:${goal.segment.percent}%"></i></div><div class="career-caption"><span>${next?goal.segment.value+'/'+goal.segment.max+' del siguiente hito':'Leyenda conseguida'}</span><span>${chapterCount}/5 capítulos</span></div>
  ${compact?'<button class="text-action" data-route="stats">Ver toda mi trayectoria ›</button>':`<div class="career-sidegoals"><button data-route="story"><strong>${storyCatalog().filter(e=>save.storySolved?.[e.id]).length}/3</strong><span>Feria de invierno</span></button><button data-route="rail"><strong>${storyCatalog('rail').filter(e=>save.storySolved?.[e.id]).length}/2</strong><span>Reabrir la estación</span></button><button data-route="office"><strong>${save.ownedDecor.length}/${catalog.length}</strong><span>Mi despacho</span></button><button data-route="collection"><strong>${collectionSummary(save).days}</strong><span>Archivo de la Gaceta</span></button></div>`}</section>`;
}
function renderHome() {
  const today=dateKeyLocal(),dailyDone=!!save.dailySolved[today],daily=generateCase(dailySeed(today),'standard',{isDaily:true,dateKey:today});
  const open=save.activeCase&&!save.activeCase.solved;
  view.innerHTML=`
    <section class="hero agency-hero">
      ${townArt()}<div class="hero-copy">
      <div class="eyebrow">AGENCIA DE BRAMBLEWICK</div>
      <h1>Un pequeño misterio nunca viene solo.</h1>
      <p>${open?'Tu expediente está esperando. Continúa donde lo dejaste.':'Cada caso resuelto deja una huella en tu agencia y en el pueblo.'}</p>
      <div class="btn-row">${open?'<button class="btn agency-primary" data-route="case">Continuar investigación</button>':`<button class="btn agency-primary" data-action="start-daily" data-date="${today}">${dailyDone?'Repetir caso de hoy':'Investigar el caso de hoy'}</button>`}<button class="btn secondary" data-action="help">Cómo jugar</button></div>
      </div></section>
    <section class="intake-desk"><div class="intake-heading"><div><div class="eyebrow">EXPEDIENTES</div><h2>${open?'Tu investigación en curso':'Elige tu investigación'}</h2></div><button class="text-action" data-route="archive">Archivo ›</button></div>
      ${open?`<div class="intake-active"><strong>${esc(save.activeCase.caseData.title)}</strong><span>${save.activeCase.revealed.length}/${save.activeCase.caseData.clues.length} pruebas examinadas</span></div>`:`<div class="intake-feature"><div><small>HOY · ${dailyDone?'RESUELTO':'NUEVO'}</small><strong>${esc(daily.title)}</strong><span>${esc(daily.kind)} · 5 sospechosos · 7 informes</span></div><button class="btn" data-action="start-daily" data-date="${today}">${dailyDone?'Repetir':'Abrir caso'}</button></div>`}
      <div class="intake-modes">${[['quick','Rápido','6 informes','4 sospechosos'],['standard','Normal','7 informes','5 sospechosos'],['long','Largo','9 informes','7 sospechosos']].map(([m,t,time,count])=>`<button data-action="start-endless" data-mode="${m}"><span class="intake-file" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 9h9l3-3h10v20H5zM9 14h14M9 19h14"/></svg></span><strong>${t}</strong><small>${time}</small><small>${count}</small></button>`).join('')}</div>
      <p class="intake-note">Más personas e informes, no necesariamente más dificultad. El archivo diario no caduca.</p>
    </section>
    ${detectiveCareer(true)}
    <div class="section-title"><h2>Historias del pueblo</h2><p>Los grandes cambios</p></div><div class="home-stories">${storyCover()}${railCover()}</div>
    <div class="section-title"><h2>Un rato en Bramblewick</h2><p>Elige qué te apetece</p></div><div class="home-explore">${villageCover()}${newspaperCover()}${errandCover()}</div>
    <div class="neighborhood-home">${residentGuestCard()}<button class="btn ghost" data-route="residents">Abrir cuaderno del pueblo · ${residentRoster(save).length} caras</button></div>
  `;
}
function modeCard(mode,icon,title,meta,time,desc){return `<article class="card third mode-card"><div><div class="mode-icon">${icon}</div><h3>${title}</h3><p>${desc}</p><div class="meta-row"><span class="tag">${meta}</span><span class="tag">${time}</span></div></div><button class="btn" data-action="start-endless" data-mode="${mode}">Nuevo caso</button></article>`;}

function investigationDeskArt(ac){
 const m=investigationDesk(ac);if(!m||ac.solved)return '';
 return `<section class="investigation-intake" aria-label="Mesa de investigación"><div class="intake-case-top"><span class="eyebrow">MESA DEL DETECTIVE</span><small>${ac.revealed.length||ac.interviewed.length?'Continúa a tu ritmo':'Empieza por donde quieras'}</small></div><div class="intake-objects">
 ${m.report?`<button class="desk-object report-object" data-action="desk-clue" data-id="${esc(m.report.id)}" aria-label="${m.report.opened?'Releer':'Abrir'} informe ${m.report.number}">${evidenceArt(m.report.opened)}<strong>${m.report.opened?'Releer informe':'Abrir informe '+m.report.number}</strong><small>${ac.revealed.length}/${ac.caseData.clues.length} examinados</small></button>`:''}
 <button class="desk-object clock-object" data-action="desk-time" aria-label="Consultar movimientos a las ${esc(m.time)}">${clockEvidence(m.time)}<strong>${esc(m.time)}</strong><small>Consultar horarios</small></button>
 <button class="desk-object people-object" data-action="desk-people" aria-label="Consultar personas del expediente"><svg viewBox="0 0 96 65" aria-hidden="true"><g transform="rotate(-8 29 30)"><rect x="7" y="5" width="39" height="51" fill="#ecd9ae" stroke="#967751" stroke-width="2"/><circle cx="26" cy="21" r="7" fill="#c69e75"/><path d="M15 38q3-11 11-11t11 11" fill="#688876"/><path d="M13 44h26m-26 5h20" stroke="#b09b71" stroke-width="2"/></g><g transform="rotate(8 65 34)"><rect x="47" y="8" width="39" height="51" fill="#ead9b5" stroke="#967751" stroke-width="2"/><circle cx="66" cy="24" r="7" fill="#d2a27b"/><path d="M55 41q3-11 11-11t11 11" fill="#a77c63"/><path d="M53 47h26m-26 5h20" stroke="#b09b71" stroke-width="2"/></g></svg><strong>${m.peopleAtScene.length?m.peopleAtScene.length+' en el lugar':'Personas del caso'}</strong><small>${ac.interviewed.length}/${m.totalPeople} entrevistados</small></button>
 </div><div class="desk-location-caption"><svg viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M10 22S2 13 2 8a8 8 0 1 1 16 0c0 5-8 14-8 14Z"/><circle cx="10" cy="8" r="2.6"/></svg><span>${esc(m.scene)} · ${esc(m.object)}</span></div></section>`;
}
function renderCase() {
  const ac=activeCase();
  if (!ac) {
    view.innerHTML=`<div class="empty"><div class="emoji">🗃️</div><h2>No tienes un caso abierto</h2><p>Empieza un caso diario o genera un expediente libre.</p><div class="btn-row" style="justify-content:center"><button class="btn" data-route="home">Buscar un caso</button></div></div>`;
    return;
  }
  const c=ac.caseData,brief=caseNarrativeBrief(ac);
  const resultBlock=ac.solved ? renderResult(ac) : '';
  view.innerHTML=`
    ${ac.solved?resultBlock:''}
    <section class="case-header ${ac.solved?'closed-dossier':''}">
      <div class="file-tab">AGENCIA BRAMBLEWICK <span>${ac.solved?'CERRADO':'ABIERTO'}</span></div>
      <div class="eyebrow">${c.storyId?`Historia · capítulo ${c.storyNumber}`:c.isDaily?`Caso diario · ${esc(dateLabel(c.dateKey))}`:`Caso ${modeLabel(c.mode)}`} · ${esc(c.kind)}</div>
      <h1>${esc(c.title)}</h1>
      <p class="case-intro"><b>Qué ocurrió:</b> ${esc(brief.incident)}</p><p class="case-stakes"><b>Por qué importa:</b> ${esc(brief.stakes)}</p>${c.storyId?'<div class="story-brief"><span>'+portrait(c.suspects.find(s=>s.name===(c.briefingPerson||'Mabel Kettle'))||c.suspects[0])+'</span><blockquote>'+esc(c.briefing)+'</blockquote></div>':''}
      <div class="case-summary">
        <div class="fact"><small>Lugar del incidente</small><strong>${esc(c.scene)}</strong></div>
        <div class="fact"><small>Momento clave</small><strong>${esc(c.crimeTime)}</strong></div>
        <div class="fact"><small>Elemento afectado</small><strong>${esc(c.object)}</strong></div>
        <div class="fact case-duration"><small>Alcance del expediente</small><strong>${c.suspects.length} personas · ${c.clues.length} informes</strong></div>
      </div>
      ${!ac.solved?`<div class="case-goal"><strong>Tu objetivo</strong><span>Identifica <b>quién</b>, el <b>procedimiento documentado</b> y <b>por qué</b>. Cruza los informes; no hace falta imaginar lo que no explican.</span></div>`:''}
    </section>
    <div class="progress-strip">
      <div class="progress-stat"><strong>${ac.revealed.length}/${c.clues.length}</strong><div class="progress-meter"><i style="width:${100*ac.revealed.length/c.clues.length}%"></i></div><small>Pruebas examinadas</small></div>
      <div class="progress-stat"><strong>${ac.interviewed.length}/${c.suspects.length}</strong><div class="progress-meter"><i style="width:${100*ac.interviewed.length/c.suspects.length}%"></i></div><small>Personas entrevistadas</small></div>
      <div class="progress-stat"><strong>${'●'.repeat(ac.focus)}${'○'.repeat(Math.max(0,c.focusMax-ac.focus))}</strong><small>Margen de error</small></div>
    </div>
    ${investigationDeskArt(ac)}
    <div class="section-title"><h2>${ac.solved?'Consultar expediente':'Investigación'}</h2><p>Compara hechos, marca personas y reconstruye el caso cuando estés listo</p></div>
    <div class="case-tabs">
      <button data-case-tab="map" class="${caseTab==='map'?'active':''}">Mapa</button>
      <button data-case-tab="suspects" class="${caseTab==='suspects'?'active':''}">Personas</button>
      <button data-case-tab="evidence" class="${caseTab==='evidence'?'active':''}">Pruebas ${ac.revealed.length}/${c.clues.length}</button>
      <button data-case-tab="timeline" class="${caseTab==='timeline'?'active':''}">Cronología</button>
      <button data-case-tab="notes" class="${(caseTab==='notes'||caseTab==='compare')?'active':''}">Tablero</button>
    </div>
    ${!ac.solved?renderResolveCTA():''}
    <section id="case-panel">${renderCasePanel(ac)}</section>
  `;
}

function motiveLabel(n){return n===1?'débil':n===2?'moderado':'fuerte';}
function motiveExplanation(n){return n===1?'El asunto apenas le afectaba personalmente.':n===2?'Tenía algo que ganar o evitar, aunque no era decisivo.':'Se jugaba una consecuencia importante: dinero, reputación, puesto o una decisión relevante.';}
function markLabel(m){return m==='clear'?'✓ Descartada':m==='suspect'?'! Vigilar':'○ Sin clasificar';}
function renderSuspects(ac) {
  const c=ac.caseData;
  return `${compareCover()}<div class="suspect-grid">${c.suspects.map((s,i)=>{
    const interviewed=ac.interviewed.includes(s.id); const mark=ac.marks[s.id]||'';
    return `<article class="suspect-card ${mark?`mark-${mark}`:''}">
      <div class="suspect-head"><div class="suspect-name"><div class="suspect-avatar">${portrait(s)}</div><div><h3>${esc(s.name)}</h3><small>${esc(s.role)} · ${esc(s.personality)}</small></div></div><button class="btn ghost mark-btn" data-action="cycle-mark" data-id="${s.id}" title="Toca para alternar entre vigilar, descartar y sin clasificar">${markLabel(mark)}</button></div>
      <div class="suspect-facts"><div><small>Objeto que llevaba</small><span>${esc(s.item)}</span></div><div><small>Llave o credencial disponible</small><span>${esc(s.access)}</span></div><div><small>Rastro asociado</small><span>${esc(s.trace)}</span></div><div><small>Entrevista</small><span>${interviewed?'Hecha':'Pendiente'}</span></div></div>
      ${interviewed?`<div class="statement"><strong>Vínculo con el asunto:</strong> ${esc(s.relation)}.<br><strong>Interés aparente:</strong> ${motiveLabel(s.motiveStrength)} — ${esc(motiveExplanation(s.motiveStrength))}<br><strong>${esc(interviewPresentation(ac,s.id)?.label||'Registro')}:</strong> ${esc(interviewPresentation(ac,s.id)?.text||'')}<p class="small interview-scope">El interés aparente no equivale al motivo reconstruido.</p></div>`:`<div class="btn-row"><button class="btn secondary" data-action="interview" data-id="${s.id}">Entrevistar y ver su contexto</button></div>`}
    </article>`;
  }).join('')}</div>`;
}
function clueIllustration(cl){
  const k=cl.predicateKey||'',category=k.startsWith('route-')||k==='scene'?'location':k==='access'?'key':k==='trace'?'sample':k==='item-kind'||k.startsWith('fallback')?'object':cl.theoryType==='motive'||k==='motive'?'letter':cl.theoryType==='method'?'technical':'document';
  const emph=[...cl.text.matchAll(/\*\*(.*?)\*\*/g)].map(m=>m[1]);
  const time=emph.find(x=>/^\d\d:\d\d$/.test(x));
  const location=category==='location'?emph.find(x=>x!==time):null;
  if(location)return `<div class="clue-location-art">${placeArt(location,true)}<span>${esc(time||'')}</span></div>`;
  const shapes={
    key:`<path d="M22 52a17 17 0 1 1 28 13l34 25-8 10-8-5-5 6-7-6 4-6-20-17a17 17 0 0 1-18-20Z" fill="#c4a05e" stroke="#725b3e" stroke-width="3"/><circle cx="35" cy="51" r="6" fill="#f6e9c7" stroke="#7d673e" stroke-width="2"/><rect x="68" y="19" width="43" height="31" rx="3" fill="#b4c4ad" stroke="#627965" stroke-width="2"/><path d="M74 28h31m-31 7h24m-31 7h21" stroke="#718675" stroke-width="2"/>`,
    sample:`<ellipse cx="66" cy="67" rx="49" ry="30" fill="#d7d2ae" stroke="#77897a" stroke-width="3"/><ellipse cx="66" cy="65" rx="41" ry="24" fill="#f7edc8" stroke="#a6a889" stroke-width="2"/><g fill="#967950" opacity=".85">${Array.from({length:19},(_,i)=>`<circle cx="${40+(i*19)%55}" cy="${52+(i*13)%24}" r="${1.1+(i%4)*.65}"/>`).join('')}</g><path d="M18 17h24v12H18zM23 30v25q7 12 14 0V30" fill="#a6b8ad" stroke="#718a7c" stroke-width="2"/>`,
    object:`<path d="M19 29L82 14 112 42 100 101 34 105Z" fill="#e4c995" stroke="#a2875d" stroke-width="2"/><path d="M19 29l38 21 55-8M57 50l-23 55M55 49l45 52" fill="none" stroke="#ac9163" stroke-width="2"/><rect x="81" y="64" width="24" height="19" transform="rotate(-10 93 74)" fill="#fff2cf" stroke="#bca475" stroke-width="1.5"/><path d="M83 68l17-3m-16 8 15-3" stroke="#b39a70" stroke-width="2"/>`,
    letter:`<rect x="29" y="15" width="70" height="86" transform="rotate(-6 64 58)" fill="#fbf1d4" stroke="#b4a078" stroke-width="2"/><path d="M39 31h45m-43 10h39m-40 9h50m-49 10h29m-31 10h43" stroke="#ac9974" stroke-width="2"/><path d="M10 64L65 49 117 65V103H10Z" fill="#d3b57b" stroke="#9a7c4e" stroke-width="2"/><path d="M10 65l55 23 52-23" stroke="#ad8e58" stroke-width="2" fill="none"/><circle cx="65" cy="86" r="10" fill="#a4614e" stroke="#7d4f3d" stroke-width="2"/>`,
    technical:`<rect x="19" y="18" width="88" height="88" fill="#f9efce" stroke="#b29d70" stroke-width="2"/><path d="M29 30H96M29 86h67m-67 10h53M29 40v37h67" stroke="#b49f77" stroke-width="2"/><path d="M33 72 47 52 62 66 76 43 94 53" stroke="#748f80" fill="none" stroke-width="3"/><circle cx="86" cy="57" r="20" fill="#a2bcb450" stroke="#587c6e" stroke-width="4"/><path d="m101 73 20 24" stroke="#6e5e44" stroke-width="8" stroke-linecap="round"/>`,
    document:`<rect x="22" y="17" width="88" height="90" fill="#f9efce" stroke="#b29d70" stroke-width="2"/><rect x="39" y="11" width="54" height="15" rx="3" fill="#a08d66"/><path d="M33 37h64M33 48h64M33 59h56M33 70h64M33 81h41" stroke="#ac9870" stroke-width="2"/><path d="M78 90l7 7 15-15" stroke="#5d806b" fill="none" stroke-width="4" stroke-linecap="round"/>`
  };
  return `<svg class="clue-artwork" viewBox="0 0 130 120" aria-hidden="true"><rect x="3" y="3" width="124" height="114" rx="3" fill="#e8d9b5" stroke="#c7b18a"/>${shapes[category]}</svg>`;
}
function inspectClue(id){
  const ac=activeCase();if(!ac||!ac.revealed.includes(id))return;
  const c=ac.caseData,cl=c.clues.find(x=>x.id===id);if(!cl)return;
  const i=c.clues.indexOf(cl);
  modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal inspect-modal" role="dialog" aria-modal="true" aria-label="Prueba ${i+1}"><div class="modal-title-row"><div><div class="eyebrow">MESA DE EXAMEN · PRUEBA ${i+1}</div><h2>${esc(cl.label)}</h2></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div>${inspectionVisual(cl)}<p class="inspection-fact">${fmt(cl.text)}</p><div class="clue-origin">Fuente registrada: ${esc(cl.source)}</div><p class="report-purpose">${esc(reportPurpose(ac,cl.id))}</p><p class="small">La ilustración no añade hechos al informe.</p><div class="report-progress">${ac.revealed.length}/${c.clues.length} informes examinados</div>${!ac.solved&&c.clues.some(x=>!ac.revealed.includes(x.id))?`<button class="btn report-next" data-action="desk-clue" data-id="${esc(c.clues.find(x=>!ac.revealed.includes(x.id)).id)}">Abrir siguiente informe</button>`:''}<button class="btn secondary" data-action="board-open">Comparar en el tablero</button><button class="btn secondary" data-action="compare-open" data-id="${esc(cl.id)}">Cotejar con dos personas</button><button class="btn ghost" data-action="close-modal">Cerrar prueba</button></div></div>`;
}
let boardPerson='';
const stanceLabels={fits:'Encaja',conflicts:'Contradice',unsure:'Por comprobar'};
function renderBoard(ac){
  const c=ac.caseData,b=normalizeBoard(ac);
  const person=c.suspects.find(s=>s.id===boardPerson)||c.suspects[0];if(!person)return '';
  boardPerson=person.id;
  const clues=c.clues.filter(cl=>ac.revealed.includes(cl.id));
  const links=b.links.filter(l=>l.person===person.id);
  const note=b.notes.find(n=>n.person===person.id)?.text||'';
  return `<section class="detective-board"><div class="board-title"><div class="eyebrow">TABLERO DEL DETECTIVE</div><h3>Une las piezas</h3><p>Elige una persona y marca cómo encaja cada prueba. Los hilos son tu hipótesis, no una corrección automática.</p></div><div class="board-people" aria-label="Personas del expediente">${c.suspects.map(s=>`<button data-action="board-person" data-id="${esc(s.id)}" aria-pressed="${s.id===person.id}" class="${s.id===person.id?'active':''}"><span>${portrait(s)}</span><strong>${esc(s.name.split(' ')[0])}</strong><small>${b.links.filter(l=>l.person===s.id).length} hilos</small></button>`).join('')}</div><div class="board-subject"><div class="board-subject-photo">${portrait(person)}</div><div><h3>${esc(person.name)}</h3><small>${esc(person.role)} · ${esc(markLabel(ac.marks[person.id]||''))}</small><div class="board-facts"><span>Objeto: ${esc(person.item)}</span><span>Acceso: ${esc(person.access)}</span><span>Rastro: ${esc(person.trace)}</span>${ac.interviewed.includes(person.id)?`<span>Interés: ${motiveLabel(person.motiveStrength)}</span>`:''}</div></div></div>
  <div class="thread-anchor"><span>${links.length} enlaces propios</span></div>
  <div class="board-evidence">${clues.length?clues.map(cl=>{const i=c.clues.indexOf(cl),link=links.find(l=>l.clue===cl.id),stance=link?.stance||'';return `<article class="board-slip ${stance?'linked '+stance:''}"><span class="board-pin" aria-hidden="true"></span><div class="board-slip-head"><div class="board-slip-art">${clueIllustration(cl)}</div><div><small>PRUEBA ${i+1}</small><h4>${esc(cl.label)}</h4><p>${fmt(cl.text)}</p></div></div><div class="stance-row" aria-label="Tu opinión sobre esta prueba">${Object.entries(stanceLabels).map(([value,label])=>`<button class="stance-button ${value} ${stance===value?'selected':''}" data-action="board-link" data-id="${esc(cl.id)}" data-person="${esc(person.id)}" data-stance="${stance===value?'':value}" aria-pressed="${stance===value}" ${ac.solved?'disabled':''}>${label}</button>`).join('')}</div></article>`;}).join(''):'<div class="board-empty"><h4>Aún no hay pruebas en tu tablero</h4><p>Examina una prueba para poder conectar sus hechos con una persona.</p><button class="btn" data-case-tab="evidence">Abrir la mesa de pruebas</button></div>'}</div>
  <div class="board-notepad"><label for="board-note">Mis notas sobre ${esc(person.name.split(' ')[0])}</label><textarea id="board-note" data-person="${esc(person.id)}" maxlength="600" rows="4" placeholder="¿Qué encaja? ¿Qué no? Escribe tu hipótesis…" ${ac.solved?'readonly':''}>${esc(note)}</textarea><small>Se guarda automáticamente. No afecta a la puntuación.</small></div><button class="btn secondary" data-action="cycle-mark" data-id="${esc(person.id)}">Cambiar clasificación · ${esc(markLabel(ac.marks[person.id]||''))}</button></section>`;
}
function refreshBoard(){const panel=$('#case-panel');if(panel&&activeCase())panel.innerHTML=renderCasePanel(activeCase());else renderCase();}

function renderEvidence(ac) {
  const c=ac.caseData;
  return `<div class="evidence-desk"><div class="desk-heading"><div class="eyebrow">MESA DE PRUEBAS</div><h3>Examina los indicios</h3><p>Abre los sobres directamente o examina los detalles con tu lupa. Los informes contienen los hechos que debes contrastar.</p></div><div class="desk-grid">${c.clues.map((cl,i)=>ac.revealed.includes(cl.id)?`<article class="clue desk-clue"><button class="desk-art-button" aria-label="Inspeccionar prueba ${i+1}" data-action="inspect-clue" data-id="${esc(cl.id)}">${clueIllustration(cl)}</button><div class="source">Prueba ${i+1} · ${esc(cl.label)}</div><p class="desk-preview">${[...cl.text.matchAll(/\*\*(.*?)\*\*/g)].map(m=>esc(m[1])).join(" · ")||"Informe disponible"}</p><button class="btn secondary" data-action="inspect-clue" data-id="${esc(cl.id)}">Inspeccionar</button></article>`:`<article class="clue hidden desk-clue"><button ${ac.solved?'disabled':''} class="desk-envelope" data-action="reveal-clue" data-id="${esc(cl.id)}" aria-label="Examinar prueba ${i+1}">${evidenceArt(false)}<span class="source">Sobre ${i+1} · Sin examinar</span><span class="envelope-open">Abrir sobre</span></button>${!ac.solved?'<button class="btn secondary lens-launch" data-action="observation-open" data-id="'+esc(cl.id)+'">'+lensIcon()+' Examinar con lupa</button>':''}</article>`).join('')}</div><button class="btn desk-board-link" data-case-tab="notes">Abrir tablero del detective</button></div>`;
}
function placeArt(name,active=false){
  const n=[...name].reduce((h,ch)=>Math.imul(h,33)+ch.charCodeAt(0)>>>0,5381);
  const wall=['#dcc3a0','#b3bbaa','#c6a58c','#d0b89c'][n%4],roof=['#8b6050','#586d69','#82757c','#7c765c'][(n>>>3)%4];
  const green=/jard[ií]n|invernadero/i.test(name),water=/puente|lago/i.test(name);
  const park=/parque/i.test(name),square=/plaza/i.test(name),station=/estaci[oó]n/i.test(name);
  const shop=/caf[eé]|panader[ií]a|t[eé]|tienda|mercado/i.test(name);
  const civic=/ayuntamiento|museo|biblioteca|archivo|teatro/i.test(name);
  const structure=park?`<path d="M10 77Q45 51 120 68L120 78Q58 64 22 83Z" fill="#d5c19a"/><g fill="#6e8c69" stroke="#506e59" stroke-width="2"><path d="M30 68V29M15 49q-13-13 2-24-3-15 13-17 19-3 20 16 14 8 7 20-7 11-27 2z"/><path d="M96 64V37M81 48q-12-12 0-19 2-15 17-17 15 1 18 19 14 5 5 14-9 8-23 2z"/></g><path d="M45 62h40v4H45zM50 67v8m29-8v8m-34-15v-9h40v9" stroke="#7c654e" fill="#b69570" stroke-width="3"/>`:square?`<path d="M12 72h106v8H12z" fill="#b8b29a"/><rect x="51" y="28" width="28" height="44" fill="#c8b59a" stroke="#736c5b" stroke-width="2"/><path d="M45 30 65 9 85 30Z" fill="#706b60"/><circle cx="65" cy="41" r="9" fill="#f6e7ba" stroke="#6d6653" stroke-width="2"/><path d="M65 35v6l5 3" stroke="#6d6653" stroke-width="2" fill="none"/><rect x="60" y="57" width="10" height="15" fill="#756451"/><path d="M27 61v11m-10-12h20m67 1v11m-10-12h20" stroke="#6f6f57" stroke-width="3"/>`:station?`<path d="M1 75h128M1 83h128M12 70v18m20-18v18m20-18v18m20-18v18m20-18v18m20-18v18" stroke="#847561" stroke-width="2"/><rect x="25" y="34" width="80" height="33" fill="#c5a88b" stroke="#776453" stroke-width="2"/><path d="M17 36 65 13 113 36Z" fill="#876458"/><rect x="56" y="44" width="18" height="23" fill="#735b49"/><rect x="34" y="42" width="15" height="14" fill="#f2d397"/><rect x="81" y="42" width="15" height="14" fill="#f2d397"/><path d="M12 51h9v18m-9-18V36" stroke="#736853" stroke-width="3"/>`:green?`<g stroke="#4e6c59" stroke-width="2" fill="#91aa83"><path d="M30 62V31L65 10 100 31V62Z" fill="#bbd1b4"/><path d="M30 31h70M48 21v41M65 12v50M82 21v41"/><path d="M22 58q-16-5-12-17 18-5 21 10M103 59q14-23 23-10 3 10-13 14" fill="#637f60"/><path d="M37 55q12-22 18 0m26 1q9-22 15 1" stroke="#8f765a" fill="none"/></g>`:water?`<path d="M0 65Q30 35 63 55T130 42V90H0Z" fill="#7fa7a2"/><path d="M0 69q30-16 59-5t71-5M0 82q37-12 74-4t56-8" stroke="#b9ccbf" fill="none"/><path d="M20 61Q65 10 110 61L110 69Q65 34 20 69Z" fill="#b8a98b" stroke="#6b7262" stroke-width="2"/><path d="M24 59v-11M43 44V32M65 38V26M86 45V32M105 58V46M24 49Q65 4 105 47" fill="none" stroke="#6e7567" stroke-width="3"/>`:`<g stroke="#5c5547" stroke-width="1.5"><rect x="25" y="32" width="80" height="43" fill="${wall}"/><path d="M16 34L65 10 114 34Z" fill="${roof}"/><path d="M40 23v-9h10v4" fill="#927d70"/><rect x="56" y="48" width="18" height="27" rx="1" fill="#665549"/><g fill="#e7d69e"><rect x="34" y="41" width="15" height="18"/><rect x="81" y="41" width="15" height="18"/></g><path d="M41 41v18m47-18v18" stroke="#897761"/>${shop?'<path d="M23 39H107L113 47H17Z" fill="#ad6a59"/><path d="M30 39l-6 8M45 39l-4 8M60 39l-2 8M75 39l2 8M90 39l4 8M103 39l6 8" stroke="#f7e3c2" stroke-width="5"/>':''}${civic?'<path d="M22 33h86M29 36v39m18-39v39m36-39v39m18-39v39" stroke="#e5d8b8" stroke-width="5"/><circle cx="65" cy="23" r="5" fill="#e8d8a1"/>':''}</g>`;
  return `<svg class="place-art" viewBox="0 0 130 90" aria-hidden="true"><rect width="130" height="90" fill="${active?'#e8d3a5':'#dbe1c9'}"/><path d="M0 56Q40 29 90 55L130 43V90H0Z" fill="#a8b59a"/><path d="M0 84Q46 69 87 79L130 70V90H0Z" fill="#c5b58d"/>${structure}<path d="M3 75V49M0 61q-7-15 7-19 8 0 9 13-3 9-13 6" fill="#648266" stroke="#60765e"/><path d="M121 77V54M116 65q-9-17 5-23 13 4 10 16-1 10-15 7" fill="#648266" stroke="#60765e"/></svg>`;
}
let mapTime='',mapPlace='';
function mapState(c){
  const time=c.times.includes(mapTime)?mapTime:c.crimeTime;
  const occupancy=new Map();
  for(const s of c.suspects){
    const location=s.route[time];
    if(!occupancy.has(location))occupancy.set(location,[]);
    occupancy.get(location).push(s);
  }
  if(!occupancy.has(c.scene))occupancy.set(c.scene,[]);
  const places=[c.scene,...[...occupancy.keys()].filter(x=>x!==c.scene).sort((a,b)=>a.localeCompare(b,'es'))];
  const selected=places.includes(mapPlace)?mapPlace:c.scene;
  return {time,occupancy,places,selected};
}
function renderMap(ac){
  const c=ac.caseData, {time,occupancy,places,selected}=mapState(c);
  const visitors=occupancy.get(selected);
  return `<section class="map-book"><div class="map-heading"><div><small>BRAMBLEWICK · PLANO DE INVESTIGACIÓN</small><h3>Recorre el pueblo</h3></div><span class="map-compass" aria-hidden="true">N ↑</span></div><p>Elige una hora y visita un edificio para consultar quién estaba allí. El plano es esquemático: no indica distancias.</p>
  <div class="map-hours" aria-label="Hora del registro">${c.times.map(t=>`<button class="${t===time?'active':''}" data-action="map-time" data-id="${esc(t)}" aria-pressed="${t===time}">${esc(t)}${t===c.crimeTime?'<small>Incidente</small>':'<small>Registro</small>'}</button>`).join('')}</div>
  <div class="town-map"><div class="map-lane" aria-hidden="true"></div>${places.map((loc,i)=>`<button class="map-building ${loc===selected?'selected':''}" aria-pressed="${loc===selected}" data-action="map-place" data-id="${esc(loc)}">${placeArt(loc,loc===selected)}<span class="place-label">${esc(loc)}</span><small>${loc===c.scene?'Escena · ':''}${occupancy.get(loc).length} ${occupancy.get(loc).length===1?'persona':'personas'}</small></button>`).join('')}</div>
  <section class="location-dossier" aria-label="Lugar seleccionado" id="location-dossier"><div class="location-heading"><div>${placeArt(selected,true)}</div><div><small>${esc(time)} · REGISTRO VERIFICADO</small><h3>${esc(selected)}</h3>${selected===c.scene?'<span class="scene-stamp">Lugar del incidente</span>':''}</div></div>
  ${visitors.length?visitors.map(s=>`<div class="map-visitor"><span class="map-portrait">${portrait(s)}</span><div><strong>${esc(s.name)}</strong><small>${esc(s.role)} · ${ac.interviewed.includes(s.id)?'Entrevista hecha':'Sin entrevistar'}</small></div><button class="btn secondary" data-action="map-interview" data-id="${esc(s.id)}">${ac.solved||ac.interviewed.includes(s.id)?'Ficha':'Hablar'}</button></div>`).join(''):'<p>Ninguna de las personas investigadas figura aquí a esta hora.</p>'}
  ${selected===c.scene?`<div class="location-proof"><small>EXPEDIENTE DEL INCIDENTE · No indica dónde apareció cada indicio.</small>${!ac.solved&&investigationDesk(ac)?.report?`<button class="btn" data-action="desk-clue" data-id="${esc(investigationDesk(ac).report.id)}">${investigationDesk(ac).report.opened?'Revisar informe':'Examinar informe '+investigationDesk(ac).report.number}</button>`:''}<button class="btn secondary map-evidence" data-case-tab="evidence">Toda la carpeta · ${ac.revealed.length}/${c.clues.length}</button></div>`:''}<button class="text-action" data-action="map-overview">Volver al plano ↑</button></section></section>`;
}
function mapInterview(id){
  const ac=activeCase();if(!ac)return;
  const s=ac.caseData.suspects.find(x=>x.id===id);if(!s)return;
  if(!ac.solved&&!ac.interviewed.includes(id)){ac.interviewed.push(id);effect('note');persist();renderCase();showToast(`Declaración anotada · ${ac.interviewed.length}/${ac.caseData.suspects.length}`);}
  const interviewed=ac.interviewed.includes(id);
  modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal interview-modal" role="dialog" aria-modal="true" aria-label="Ficha de ${esc(s.name)}"><div class="modal-title-row"><span class="interview-avatar">${portrait(s)}</span><div><div class="eyebrow">Conversación</div><h2>${esc(s.name)}</h2><small>${esc(s.role)}</small></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="suspect-facts"><div><small>Objeto</small><span>${esc(s.item)}</span></div><div><small>Acceso</small><span>${esc(s.access)}</span></div><div><small>Rastro</small><span>${esc(s.trace)}</span></div><div><small>Interés</small><span>${interviewed?motiveLabel(s.motiveStrength):'No entrevistado'}</span></div></div>${interviewed?`<blockquote class="dialogue"><strong>${esc(interviewPresentation(ac,id)?.label||'Registro')}</strong><br>${esc(interviewPresentation(ac,id)?.text||'')}</blockquote><p><b>Vínculo:</b> ${esc(s.relation)}.</p><p>${esc(motiveExplanation(s.motiveStrength))}</p>`:''}<button class="btn" data-action="close-modal">Volver al mapa</button></div></div>`;
}

function renderTimelineTable(ac) {
  const c=ac.caseData;
  return `<div class="card" style="overflow:auto"><h3>Movimientos verificados</h3><p style="margin-bottom:12px">Estos lugares están confirmados por registros, recibos o testigos independientes. Busca coincidencias con las pruebas: estar en un lugar concreto por sí solo no basta.</p><table class="timeline"><thead><tr><th>Persona</th>${c.times.map(t=>`<th>${esc(t)}</th>`).join('')}</tr></thead><tbody>${c.suspects.map(s=>`<tr><td>${esc(s.name.split(' ')[0])}</td>${c.times.map(t=>`<td>${esc(s.route[t])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function routePinIcon(fixed=false){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8l-1 6 4 4v2h-6v7l-2-2v-5H5v-2l4-4Z" fill="${fixed?'#a5654c':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`;}
function renderTimeline(ac){
 const m=routeBoardView(ac);if(!m?.people.length)return renderTimelineTable(ac);
 const {state,people,roster,times,crimeTime,pins}=m,now=state.time,at=times.indexOf(now);
 const marked=(id,time)=>state.pins.some(p=>p.person===id&&p.time===time);
 const pin=(p,t)=>`<button class="route-pin ${marked(p.id,t)?'pinned':''}" data-action="route-pin" data-id="${esc(p.id)}" data-time="${esc(t)}" aria-pressed="${marked(p.id,t)}" aria-label="${marked(p.id,t)?'Quitar':'Fijar'} movimiento de ${esc(p.name)} a las ${esc(t)}" ${ac.solved?'disabled':''}>${routePinIcon(marked(p.id,t))}</button>`;
 const person=p=>`<span class="route-portrait">${portrait(p)}</span><strong>${esc(p.name)}</strong>`;
 const place=(p,t)=>`<button class="route-location" data-action="route-map" data-time="${esc(t)}" data-id="${esc(p.id)}" aria-label="Ver ${esc(p.route[t])} a las ${esc(t)} en mapa">${placeArt(p.route[t],t===crimeTime)}<span>${esc(p.route[t])}</span></button>`;
 return `<section class="route-board"><header class="route-heading"><div class="eyebrow">TABLERO DE RECONSTRUCCIÓN</div><h3>Seguir los movimientos</h3><p>Elige dos personas. Avanza por las horas y fija aquellos lugares que te parezcan importantes. Los recorridos son hechos; las chinchetas son sólo tus hipótesis.</p></header><div class="route-people">${people.map((p,i)=>`<div class="route-identity ${i?'second':''}">${person(p)}<label><span>Ficha ${i+1}</span><select data-route-person="${i}" aria-label="Persona ${i+1}">${roster.map(s=>`<option value="${esc(s.id)}" ${s.id===p.id?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label></div>`).join('')}</div><div class="route-clock"><button data-action="route-time" data-id="${esc(times[at-1]||now)}" aria-label="Hora anterior" ${at===0?'disabled':''}>‹</button><div>${clockEvidence(now)}<strong>${esc(now)}</strong><small>${now===crimeTime?'MOMENTO CLAVE':'REGISTRO VERIFICADO'}</small></div><button data-action="route-time" data-id="${esc(times[at+1]||now)}" aria-label="Hora siguiente" ${at===times.length-1?'disabled':''}>›</button></div><div class="route-hour-tabs">${times.map(t=>`<button data-action="route-time" data-id="${esc(t)}" aria-pressed="${t===now}" class="${t===crimeTime?'key-hour':''}">${esc(t)}</button>`).join('')}</div><div class="route-scene ${people.length===2&&people[0].route[now]===people[1].route[now]?'shared':''}">${people.length===2&&people[0].route[now]===people[1].route[now]?`<div class="route-shared"><div>${place(people[0],now)}</div><div class="route-shared-portraits">${people.map(p=>`<div>${person(p)}${pin(p,now)}</div>`).join('')}</div><small>Ambas figuran en el mismo lugar a esta hora.</small></div>`:people.map((p,i)=>`<article class="route-stop ${i?'second':''}">${place(p,now)}<div>${person(p)}${pin(p,now)}</div></article>`).join('')}</div><div class="route-tracks"><h3>El recorrido completo</h3><p>Toca una hora para situarte allí; toca una chincheta para fijar ese registro.</p>${times.map(t=>`<div class="route-row ${t===now?'current':''}"><button data-action="route-time" data-id="${esc(t)}" aria-pressed="${t===now}">${esc(t)}${t===crimeTime?'<small>Clave</small>':''}</button><div class="route-stops">${people.map((p,i)=>`<div class="route-station ${i?'second':''}">${place(p,t)}${pin(p,t)}</div>`).join('')}</div></div>`).join('')}</div><section class="route-notes"><h3>Mis puntos de interés <span>${pins.length}</span></h3>${pins.length?pins.map(p=>`<article class="route-note"><div><strong>${esc(p.name)} · ${esc(p.time)}</strong><span>${esc(p.place)}</span>${pin({id:p.person,name:p.name},p.time)}</div><label>Mi anotación<textarea data-route-note="${esc(p.person)}" data-time="${esc(p.time)}" maxlength="240" rows="2" placeholder="¿Por qué me interesa este movimiento?" ${ac.solved?'readonly':''}>${esc(p.note)}</textarea></label></article>`).join(''):'<p>Fija un movimiento para conservarlo en tu cuaderno. No es una prueba adicional.</p>'}</section></section><details class="route-raw"><summary>Ver tabla completa de hechos</summary>${renderTimelineTable(ac)}</details>`;
}
function compareCover(){return `<button class="compare-cover" data-case-tab="compare"><span class="compare-cover-art"><svg viewBox="0 0 96 65" aria-hidden="true"><rect x="4" y="7" width="36" height="49" transform="rotate(-8 22 31)" fill="#f3e5bf" stroke="#a98d5c"/><circle cx="23" cy="21" r="7" fill="#a78b6c"/><path d="M12 38q3-11 11-11t11 11" fill="#688876"/><path d="M12 43h21m-21 6h18" stroke="#aa8d63"/><rect x="49" y="7" width="36" height="49" transform="rotate(8 67 31)" fill="#f3e5bf" stroke="#a98d5c"/><circle cx="67" cy="21" r="7" fill="#d0a47b"/><path d="M56 38q3-11 11-11t11 11" fill="#a77c63"/><path d="M56 43h21m-21 6h18M29 36 61 39" stroke="#a55f4c" stroke-width="2"/><circle cx="41" cy="40" r="4" fill="#b9955d"/><circle cx="47" cy="36" r="12" fill="#aec8ba66" stroke="#54796b" stroke-width="3"/><path d="m55 45 12 13" stroke="#6b573c" stroke-width="5" stroke-linecap="round"/></svg></span><span><small>MESA DE COTEJO</small><strong>Comparar dos fichas</strong><em>Indicios, declaraciones y horarios juntos.</em></span><i aria-hidden="true">›</i></button>`;}
function renderComparison(ac){
 const model=comparisonView(ac);if(!model||model.people.length!==2)return '';
 const {people,roster,times,crimeTime,clues,selection,solved}=model,cl=clues.find(q=>q.id===selection.clue);
 const opts=(slot)=>roster.map(p=>`<option value="${esc(p.id)}" ${p.id===selection.people[slot]?'selected':''}>${esc(p.name)}</option>`).join('');
 const compareFact=(label,get)=>`<div class="compare-fact-name">${label}</div><div class="compare-two">${people.map(p=>`<div class="compare-fact">${get(p)}</div>`).join('')}</div>`;
 const stance=(p)=>{const current=p.links.find(l=>l.clue===cl?.id)?.stance||'';return `<div class="compare-stance" aria-label="Mi hipótesis sobre ${esc(p.name)}">${Object.entries(stanceLabels).map(([v,label])=>`<button class="stance-button ${v} ${current===v?'selected':''}" data-action="board-link" data-person="${esc(p.id)}" data-id="${esc(cl.id)}" data-stance="${current===v?'':v}" aria-pressed="${current===v}" ${solved?'disabled':''}>${label}</button>`).join('')}</div>`;};
 return `<section class="compare-desk"><div class="compare-heading"><div class="eyebrow">MESA DE COTEJO · INVESTIGACIÓN</div><h3>Dos fichas, una misma prueba</h3><p>Elige dos personas y un indicio abierto. Los hechos son los mismos del expediente; sólo tú decides qué encaja.</p><button class="btn ghost" data-case-tab="notes">‹ Volver al tablero</button></div><div class="compare-two compare-selects">${people.map((p,i)=>`<label class="compare-picker">Ficha ${i+1}<select data-compare-slot="${i}" aria-label="Elegir persona ${i+1}">${opts(i)}</select></label>`).join('')}</div><div class="compare-two compare-people">${people.map(p=>`<article class="compare-person"><span class="compare-person-photo">${portrait(p)}</span><strong>${esc(p.name)}</strong><small>${esc(p.role)}</small><button class="btn ghost" data-action="cycle-mark" data-id="${esc(p.id)}" ${solved?'disabled':''}>${esc(markLabel(p.mark))}</button></article>`).join('')}</div><section class="compare-evidence"><div class="eyebrow">INDICIO EN LA MESA · ${clues.length} ABIERTO${clues.length===1?'':'S'}</div>${clues.length?`<div class="compare-clue-picks"><button data-action="compare-clue" data-id="" aria-pressed="${!cl}">Sin fijar</button>${clues.map(q=>`<button data-action="compare-clue" data-id="${esc(q.id)}" aria-pressed="${q.id===cl?.id}">${q.index}. ${esc(q.label)}</button>`).join('')}</div>`:''}${cl?`<article class="compare-clue-paper"><span>${clueIllustration(cl)}</span><div><h4>${esc(cl.label)}</h4><p>${fmt(cl.text)}</p><small>Fuente: ${esc(cl.source)}</small></div></article>`:`<p class="compare-placeholder">${clues.length?'Selecciona una prueba de tu carpeta para leerla junto a las fichas.':'Todavía no has abierto ningún sobre.'}</p>${clues.length?'':'<button class="btn secondary" data-case-tab="evidence">Abrir carpeta de pruebas</button>'}`}</section><section class="compare-table"><div class="compare-two compare-name-strip" aria-label="Personas comparadas">${people.map(p=>`<div><span>${portrait(p)}</span><strong>${esc(p.name)}</strong></div>`).join('')}</div><h3>Hechos de las fichas</h3>${compareFact('Objeto que llevaba',p=>esc(p.item))}${compareFact('Acceso disponible',p=>esc(p.access))}${compareFact('Rastro asociado',p=>esc(p.trace))}<h3>Movimientos verificados</h3>${times.map(t=>`<div class="compare-fact-name ${t===crimeTime?'key-time':''}">${esc(t)}${t===crimeTime?' · momento clave':''}</div><div class="compare-two">${people.map(p=>`<div class="compare-fact">${esc(p.route[t])}</div>`).join('')}</div>`).join('')}<h3>Entrevistas</h3><div class="compare-two compare-statements">${people.map(p=>`<article class="compare-fact">${p.interviewed?`<small>Vínculo</small><p>${esc(p.relation)}</p><small>Interés aparente</small><p>${esc(motiveLabel(p.motiveStrength))}</p><small>${esc(p.statementLabel||'Registro contrastado')}</small><p>${esc(p.statement)}</p>`:`<small>Entrevista pendiente</small><p>El contexto todavía no está disponible.</p><button class="btn secondary" data-action="interview" data-id="${esc(p.id)}" ${solved?'disabled':''}>Entrevistar</button>`}</article>`).join('')}</div>${cl?`<h3>Mi hipótesis sobre el indicio</h3><div class="compare-reminder"><strong>${esc(cl.label)}</strong><p>${fmt(cl.text)}</p></div><div class="compare-two">${people.map(p=>`<div class="compare-hypothesis"><strong>${esc(p.name.split(' ')[0])}</strong>${stance(p)}</div>`).join('')}</div><p class="small">Estas marcas son las del tablero. No indican una respuesta correcta.</p>`:''}<h3>Mis apuntes</h3><div class="compare-two compare-notes">${people.map((p,i)=>`<label for="compare-note-${i}">${esc(p.name.split(' ')[0])}<textarea id="compare-note-${i}" data-compare-note="${esc(p.id)}" maxlength="600" rows="4" placeholder="Anota una duda…" ${solved?'readonly':''}>${esc(p.note)}</textarea></label>`).join('')}</div><p class="small">Las notas son las del tablero y se guardan automáticamente.</p></section></section>`;
}

function renderNotes(ac) {
  const groups={suspect:[],clear:[],none:[]};
  ac.caseData.suspects.forEach(s=>groups[ac.marks[s.id]||'none'].push(s));
  const group=(title,emoji,arr)=>`<article class="card"><h3>${emoji} ${title}</h3>${arr.length?`<div class="meta-row">${arr.map(s=>`<span class="tag">${esc(s.name)}</span>`).join('')}</div>`:'<p>Nadie todavía.</p>'}</article>`;
  return `${compareCover()}${renderBoard(ac)}<div class="section-title"><h2>Clasificación del cuaderno</h2></div><section class="grid">${group('Personas a vigilar','!',groups.suspect)}${group('Personas descartadas','✓',groups.clear)}${group('Sin clasificar','○',groups.none)}<article class="card"><h3>💡 Qué significa cada dato</h3><p><strong>Objeto, acceso y rastro</strong> son hechos asociados a cada persona. <strong>La cronología</strong> muestra movimientos verificados. <strong>La entrevista</strong> revela su vínculo y cuánto le afectaba el asunto. Las pruebas te indican qué características debe cumplir la persona responsable.</p></article><article class="card"><h3>🧩 Cómo cerrar el caso</h3><p>Al pulsar <strong>Resolver el caso</strong> tendrás que elegir responsable, método y motivo. Un intento incorrecto reduce tu margen de error; cuando llegue a cero, el juego abrirá todas las pruebas restantes como ayuda, pero podrás seguir intentando.</p></article></section>`;
}
function renderCasePanel(ac){if(caseTab==='map')return renderMap(ac);if(caseTab==='evidence')return renderEvidence(ac);if(caseTab==='timeline')return renderTimeline(ac);if(caseTab==='notes')return renderNotes(ac);if(caseTab==='compare')return renderComparison(ac);return renderSuspects(ac);}
function renderResolveCTA(){return `<div class="resolve-cta"><button class="btn danger" data-action="open-resolution">Reconstruir y resolver el caso</button></div>`;}
const RESOLUTION_FIELDS=[['culpritId','Persona responsable','Quién'],['method','Procedimiento documentado','Cómo'],['motive','Motivo principal','Por qué']];
let resolutionField='culpritId';
let justClosedCaseId=null;
function hypothesisIcon(kind,value){
 const v=String(value||'').toLowerCase();
 let art='';
 if(/llave|puerta|acceso|cerradura/i.test(v))art='<circle cx="19" cy="18" r="9"/><path d="M25 25l19 19m-4-4 5-5m-10 0 5-5"/>';
 else if(/paquete|etiqueta|sustituci[oó]n|intercambio|caja/i.test(v))art='<path d="m8 16 24-9 24 9v29l-24 10-24-10zM8 16l24 10 24-10M32 26v29M21 12l24 9v12"/>';
 else if(/dinero|deuda|venta|pago|beneficio|econ[oó]m/i.test(v))art='<ellipse cx="22" cy="20" rx="14" ry="7"/><path d="M8 20v16c0 4 6 8 14 8m14-24v11M8 28c6 7 22 7 28 0"/><circle cx="42" cy="40" r="13"/><path d="M42 33v14m-4-10h8m-8 6h8"/>';
 else if(/concurso|puesto|premio|fama|prestigio/i.test(v))art='<path d="M19 11h26v12q0 12-13 18-13-6-13-18zM19 16H8v6q0 12 13 12m24-18h11v6q0 12-13 12M32 41v10m-11 0h22"/><path d="m32 18 2 5 6 1-4 4 1 5-5-3-5 3 1-5-4-4 6-1z"/>';
 else if(/amistad|proteger|familia|pariente/i.test(v))art='<path d="M8 27q1-12 12-12 8 0 12 9 4-9 12-9 11 0 12 12 0 10-24 25C8 37 8 30 8 27Z"/><path d="M20 31l9 8 14-14"/>';
 else if(/herramienta|manipulaci[oó]n|revisi[oó]n/i.test(v))art='<circle cx="25" cy="23" r="13"/><path d="m34 32 17 17m-11-3 6-6M13 44 31 26"/><path d="M11 46l5 5"/>';
 else if(/distracci[oó]n|evento/i.test(v))art='<path d="M14 42h36l-5-7V23a13 13 0 0 0-26 0v12zM28 47q4 8 8 0M32 6v4M7 17l5 5m40 0 5-5"/>';
 else if(/luz|corte/i.test(v))art='<path d="M32 7 14 34h17l-3 23 22-30H33z"/><path d="M9 10l5 8M54 10l-5 8M9 51l6-6"/>';
 else if(/secreto|ocultar|escondite|coartada|humillaci[oó]n/i.test(v))art='<rect x="14" y="27" width="36" height="26" rx="4"/><path d="M22 27v-8a10 10 0 0 1 20 0v8M32 37v7"/><circle cx="32" cy="37" r="2"/>';
 else art='<path d="M17 7h23l11 11v38H17zM40 7v11h11M24 28h20m-20 8h20m-20 8h13"/><path d="m9 50 7 7"/>';
 return `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="#527261" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="29" fill="#e1d1a9" stroke="#a48655" stroke-width="1.5"/>${art}</svg>`;
}
function renderDeductionNotebook(ac){
 const n=deductionNotebook(ac);if(!n)return '';
 return `<details class="deduction-notebook"><summary>Revisar mis notas <small>Opcional</small></summary><p>Tu cuaderno, no una corrección de tus respuestas.</p><div class="deduction-lines"><div><b>Quién</b><span>${n.identity} indicio${n.identity===1?'':'s'} de identidad disponibles.${n.person?' '+esc(n.person)+': '+n.marked+' contrastado'+(n.marked===1?'':'s')+' por ti.':''}</span></div><div><b>Cómo</b><span>${n.method?'Informe de procedimiento examinado.':'Todavía no has leído un informe de procedimiento.'}</span></div><div><b>Por qué</b><span>${n.motive?'Informe de motivo examinado.':'Todavía no has leído un informe de motivo.'}</span></div></div>${n.conflicts.length?`<p class="deduction-conflict">Tú marcaste como contradictorios: ${n.conflicts.map(c=>'Prueba '+c.number+' · '+esc(c.label)).join('; ')}. Revísalos si quieres.</p>`:''}<p>${n.unread?n.unread+' informes por abrir.':'Has abierto todos los informes.'} No es obligatorio leerlos todos ni marcar ninguna ficha.</p></details>`;
}
function renderAccuse(ac){
 const c=ac.caseData,model=resolutionDraftState(ac),draft=model.draft,active=RESOLUTION_FIELDS.find(x=>x[0]===resolutionField)||RESOLUTION_FIELDS[0];
 const feedback=ac.lastAttempt?`<div class="attempt-feedback"><strong>Último intento: ${ac.lastAttempt.correctCount}/3 respuestas eran correctas.</strong> ${ac.lastAttempt.correctCount===2?'Solo una parte de aquella teoría fallaba.':ac.lastAttempt.correctCount===1?'Una parte encajaba, pero dos no.':'Ninguna de las tres partes encajaba.'}</div>`:'';
 const cards=active[0]==='culpritId'?c.suspects.map(s=>({value:s.id,label:s.name,sub:s.role,art:portrait(s)})):model.fields[active[0]].map(v=>({value:v,label:v,sub:'',art:hypothesisIcon(active[0],v)}));
 const selectedText=field=>field==='culpritId'?(c.suspects.find(s=>s.id===draft[field])?.name||''):draft[field];
 return `<div class="resolution-sheet verdict-sheet"><div class="modal-title-row"><div class="accuse-heading"><strong>Reconstrucción final</strong><span>Une las tres piezas</span></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="verdict-board"><div class="verdict-tabline"><strong>TU HIPÓTESIS</strong><span>${model.count}/3 piezas</span></div><div class="verdict-slots">${RESOLUTION_FIELDS.map(([key,label,short])=>`<button data-action="resolution-field" data-id="${key}" aria-label="${esc(label)}: ${esc(selectedText(key)||'Sin elegir')}" aria-pressed="${active[0]===key}" class="verdict-slot ${active[0]===key?'active':''} ${draft[key]?'filled':''}"><span>${esc(short)} ${draft[key]?'· Elegido':''}</span><strong>${esc(selectedText(key)||'Elegir')}</strong></button>`).join('')}</div></div>
 <div class="verdict-active"><h3>${esc(active[1])}</h3><span>${active[0]==='culpritId'?'Selecciona una ficha':'Selecciona una opción'}</span></div>
 <div class="verdict-options ${active[0]==='culpritId'?'verdict-people':'verdict-theories'}" role="group" aria-label="${esc(active[1])}">${cards.map(x=>`<button class="verdict-option ${draft[active[0]]===x.value?'picked':''}" data-action="resolution-pick" data-field="${active[0]}" data-id="${esc(x.value)}" aria-pressed="${draft[active[0]]===x.value}"><span class="verdict-option-art">${x.art}</span><span class="verdict-option-copy"><strong>${esc(x.label)}</strong>${x.sub?`<small>${esc(x.sub)}</small>`:''}</span>${draft[active[0]]===x.value?'<i aria-hidden="true">●</i>':''}</button>`).join('')}</div>
 ${feedback}${renderDeductionNotebook(ac)}<div class="verdict-actions"><button class="btn danger" data-action="accuse" ${model.count!==3?'disabled':''}>Comprobar reconstrucción</button><button class="btn ghost" data-action="close-modal">Volver a investigar</button></div><div class="small resolution-hint">Un error resta 12 monedas de premio. Al agotarse el margen se abren los informes pendientes; leerlos nunca reduce el premio.</div></div>`;
}
function openResolution(keepField=false){
 const ac=activeCase();if(!ac||ac.solved)return;
 if(!keepField){const d=resolutionDraftState(ac).draft;resolutionField=RESOLUTION_FIELDS.find(([key])=>!d[key])?.[0]||'culpritId';}
 modalRoot.innerHTML=`<div class="modal-backdrop resolution-backdrop"><div class="modal resolution-modal" role="dialog" aria-modal="true" aria-label="Reconstrucción final">${renderAccuse(ac)}</div></div>`;
}
function chooseResolution(field,value){
 const ac=activeCase();if(!pickResolution(ac,field,value))return;
 effect('note');persist();resolutionField=field;
 // Keep the choice visible and let the next missing slot be explicitly chosen.
 openResolution(true);const selected=modalRoot.querySelector?.('.verdict-option.picked');selected?.focus({preventScroll:true});
}

function deducedTrail(ac){
 const r=closureReview(ac);if(!r)return '';
 const heading=r.proven?'La identidad se podía deducir con tus informes':'La explicación completa del expediente';
 const state=r.proven?'Los indicios disponibles ya aislaban a una persona.':'Con los indicios disponibles al cierre aún encajaban '+r.remaining+' personas; el resultado fue correcto, pero esos indicios por sí solos no demostraban la identidad.';
 const full=r.proven&&r.method&&r.motive;
 return `<section class="closure-review"><div class="eyebrow">TU INVESTIGACIÓN</div><h3>${full?'Las tres piezas estaban documentadas':heading}</h3><p>${esc(state)}</p><div class="closure-checks"><span>Informes disponibles <b>${r.opened}/${r.total}</b></span><span>Procedimiento <b>${r.method?'Disponible':'Explicado al cerrar'}</b></span><span>Motivo <b>${r.motive?'Disponible':'Explicado al cerrar'}</b></span></div>${r.assisted?'<p class="small">El margen se agotó y se abrieron los informes pendientes. No se distingue cuáles leíste personalmente.</p>':''}<p class="small">Esto describe las pruebas a las que tenías acceso, no lo que pensaste.</p></section><div class="deduced-trail"><h3>Una cadena mínima de pruebas</h3><p>Una de las combinaciones más cortas que identifica al responsable. No hace falta que tú hayas seguido este orden.</p>${r.steps.map(st=>`<article class="deduced-step"><div><strong>Prueba ${st.number} · ${esc(st.label)}</strong><small>${st.available?'Disponible antes de cerrar':'Explicación posterior'}</small><p>${fmt(st.text)}</p></div><b>${st.remaining} ${st.remaining===1?'persona':'personas'}</b></article>`).join('')}</div>${r.checked.length||r.uncertain?`<details class="closure-notes"><summary>Tus contrastes · ${r.checked.filter(x=>x.matches).length}/${r.checked.length} coinciden</summary><p>Solo revisamos las conexiones de identidad que marcaste. No modificamos monedas ni reputación.</p>${r.checked.map(x=>`<div class="closure-contrast"><strong>${x.matches?'✓':'↻'} ${esc(x.person)} · prueba ${x.number}</strong><span>${esc(x.label)}: marcaste ${x.stance==='fits'?'encaja':'contradice'}. Según el informe, ${x.fits?'encaja':'no encaja'}.</span></div>`).join('')}${r.uncertain?`<p>${r.uncertain} enlaces quedaron por comprobar.</p>`:''}</details>`:''}`;
}
function narrativeDebrief(ac){
 const n=caseNarrativeResolution(ac);if(!n)return '';
 return `<section class="closed-narrative"><div class="eyebrow">RECONSTRUCCIÓN DE LOS HECHOS</div><h3>Lo que ocurrió</h3><p>${esc(n.incident)}</p><p class="closed-stakes"><strong>Qué estaba en juego:</strong> ${esc(n.stakes)}</p><div class="narrative-method"><span class="eyebrow">${esc(n.scope.label)}</span><strong>${esc(n.method)}</strong><p>${esc(n.scope.limit)}</p></div></section><div class="solution-reasoning"><h3>Por qué encaja</h3><p>${esc(n.explanation)}</p>${deducedTrail(ac)}${n.methodReport?`<p><strong>Informe sobre el procedimiento:</strong> ${fmt(n.methodReport)}</p>`:''}${n.motiveReport?`<p><strong>Informe sobre el motivo:</strong> ${fmt(n.motiveReport)}</p>`:''}</div>`;
}
function closingNextGoal(ac){
 const g=careerGoals(save),currentCampaign=ac.caseData.storyId?(ac.caseData.storyCampaign||'festival'):null,story=currentCampaign?g.stories.find(x=>x.campaign===currentCampaign&&x.next):null,d=g.decor;
 const goal=story?`<span class="next-goal-art">📜</span><div><small>SIGUIENTE CAPÍTULO</small><strong>${esc(story.next.title)}</strong><span>La historia continúa.</span></div><button class="btn secondary" data-route="${story.campaign==='rail'?'rail':'story'}">Continuar</button>`:d?`<span class="next-goal-art">${decorIcon(d.id)}</span><div><small>PRÓXIMA PIEZA DEL DESPACHO</small><strong>${esc(d.name)}</strong><span>${d.missing?'Te faltan '+d.missing+' monedas':'Ya puedes adquirirla · '+d.price+' monedas'}</span></div><button class="btn secondary" data-action="inspect-decor" data-id="${esc(d.id)}">Ver</button>`:`<span class="next-goal-art">★</span><div><small>TU TRAYECTORIA</small><strong>${g.next?esc(g.next.title):'Leyenda de Bramblewick'}</strong><span>${g.next?'Faltan '+g.remaining+' casos':'Despacho completo · nuevos misterios cada día'}</span></div><button class="btn secondary" data-route="stats">Ver</button>`;
 return `<section class="next-goal" aria-label="Tu próxima meta">${goal}</section>`;
}
function renderResult(ac){const c=ac.caseData;const methodClue=c.clues.find(x=>x.theoryType==='method');const motiveClue=c.clues.find(x=>x.theoryType==='motive');return `<section class="result ${justClosedCaseId===c.id?'case-just-closed':''}" style="margin-top:12px"><div class="result-seal" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#ead6a8" stroke="#75916f" stroke-width="3"/><circle cx="32" cy="32" r="22" fill="none" stroke="#75916f" stroke-width="1.5" stroke-dasharray="3 3"/><path d="m18 32 9 10 19-21" fill="none" stroke="#456e54" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="eyebrow">Expediente cerrado</div><h2>Caso reconstruido</h2><p class="closed-title">${esc(c.title)}</p>${ac.reward>0?`<div class="case-earnings"><div><small>MONEDAS</small><strong>+${ac.reward}</strong><span>Saldo: ${save.coins}</span></div><div><small>REPUTACIÓN</small><strong>+${ac.reward}</strong><span>Nivel ${levelFromReputation(save.reputation).level}</span></div><div><small>EXPEDIENTES</small><strong>${Math.min(100,save.solved)}/100</strong><span>${save.solved>=100?'Leyenda conseguida':'Camino a Leyenda'}</span></div></div>${closingNextGoal(ac)}<div class="result-next"><button class="btn secondary" data-route="office">Mejorar mi despacho</button><button class="btn ghost" data-route="stats">Ver reconocimiento</button></div><p class="small">Puedes examinar todas las pruebas sin perder recompensa.</p>`:`<p><strong>Modo repetición:</strong> este expediente ya había dado recompensa.</p>`}<div class="solution-grid"><div><small>Persona responsable</small><strong>${esc(c.solution.culpritName)}</strong></div><div><small>${esc(caseNarrativeResolution(ac).scope.label)}</small><strong>${esc(c.solution.method)}</strong></div><div><small>Motivo principal</small><strong>${esc(c.solution.motive)}</strong></div></div>${narrativeDebrief(ac)}${storyEnding(c)}<div class="btn-row"><button class="btn" data-action="share-result">Compartir resultado</button><button class="btn secondary" data-route="home">Elegir otro caso</button></div></section>`;}

function renderArchive() {
  const keys=dailyArchiveKeys(archiveDays);
  const today=dateKeyLocal();
  view.innerHTML=`<div class="section-title"><h2>🗂️ Archivo diario</h2><p>Ningún caso caduca</p></div><div class="archive-quick-links"><button data-route="newspaper">La Gaceta</button><button data-route="collection">Colección</button><button data-route="residents">Vecinos</button></div><article class="card" style="margin-bottom:12px"><h3>Ir a una fecha</h3><p>Cada fecha tiene su propio expediente: volver al mismo día abre el mismo caso.</p><div class="btn-row"><input id="archive-date" type="date" max="${today}" value="${today}" style="border:1px solid var(--line);border-radius:10px;padding:9px;background:var(--card);color:var(--ink)"><button class="btn secondary" data-action="open-archive-date">Abrir fecha</button></div></article><div class="archive-controls"><p class="small">Expedientes recientes</p><select id="archive-range"><option value="30" ${archiveDays===30?'selected':''}>30 días</option><option value="90" ${archiveDays===90?'selected':''}>90 días</option><option value="365" ${archiveDays===365?'selected':''}>365 días</option></select></div><div class="archive-list">${keys.map(key=>{const c=generateCase(dailySeed(key),'standard',{isDaily:true,dateKey:key});const done=!!save.dailySolved[key];return `<article class="archive-item"><span class="status-dot ${done?'done':''}"></span><div class="left" style="flex:1"><strong>${esc(c.title)}</strong><small>${esc(dateLabel(key))} · ${esc(c.kind)} ${done?'· resuelto':''}</small></div><button class="btn ${done?'ghost':'secondary'}" data-action="start-daily" data-date="${key}">${done?'Repetir':'Abrir'}</button></article>`;}).join('')}</div>`;
}

const decorArt={
  plant:`<path d="M29 72h42L63 95H37Z" fill="#b77150" stroke="#745442" stroke-width="3"/><path d="M50 72V26M50 58 31 40M50 46 68 22M50 65 75 47" fill="none" stroke="#3e6450" stroke-width="4"/><g fill="#638d64" stroke="#416851" stroke-width="2"><path d="M50 48Q15 50 14 22 46 15 50 48Z"/><path d="M51 43Q76 7 91 26 91 47 51 43Z"/><path d="M52 65Q86 29 95 61 78 80 52 65Z"/><path d="M47 69Q16 63 13 46 42 33 47 69Z"/><path d="M45 32Q28 1 48 1 67 12 45 32Z"/></g>`,
  catbed:`<ellipse cx="50" cy="77" rx="45" ry="18" fill="#a46e53" stroke="#684c40" stroke-width="3"/><ellipse cx="50" cy="72" rx="35" ry="11" fill="#dabb8b"/><path d="M24 61Q17 46 31 39L34 25 45 38 56 31 65 44Q78 45 77 63 69 79 48 75 29 77 24 61Z" fill="#d7ad6e" stroke="#815b45" stroke-width="3"/><path d="M55 63q37-18 32-1-3 10-20 11M34 53q4 4 7 0m12 0q4 4 7 0M44 60l3 3 3-3" fill="none" stroke="#755641" stroke-width="2.5" stroke-linecap="round"/>`,
  lamp:`<path d="M45 90h25M57 89V58L45 34" stroke="#725c40" stroke-width="5" fill="none"/><path d="M20 31L46 7 72 32 55 50 11 39Z" fill="#bc9155" stroke="#7d693e" stroke-width="3"/><path d="M24 40l28 7 8-11" stroke="#f3d894" stroke-width="4" fill="none"/><ellipse cx="57" cy="93" rx="28" ry="5" fill="#8c754c"/>`,
  bookcase:`<rect x="11" y="8" width="78" height="86" rx="2" fill="#987354" stroke="#604b3a" stroke-width="4"/><rect x="18" y="15" width="64" height="72" fill="#5e4b3e"/><g stroke="#e0c89d" stroke-width="1"><path d="M22 22h10v27H22Z" fill="#6f9080"/><path d="M33 19h9v30h-9Z" fill="#b1765f"/><path d="M43 26h12v23H43Z" fill="#aa965e"/><path d="M56 17h12v32H56Z" fill="#8494a1"/><path d="M69 25h10v24H69Z" fill="#b88e5b"/><path d="M22 57h11v25H22Z" fill="#b1ad78"/><path d="M34 62h10v20H34Z" fill="#a86957"/><path d="M45 55h11v27H45Z" fill="#7e9b94"/><path d="M57 60h10v22H57Z" fill="#c6aa7b"/><path d="M68 54h11v28H68Z" fill="#9c7d89"/></g><path d="M13 51h74M13 88h74" stroke="#ad8a64" stroke-width="5"/>`,
  teaset:`<ellipse cx="50" cy="82" rx="44" ry="7" fill="#8b6a4b"/><path d="M38 37Q22 46 28 69Q45 84 64 70 75 55 60 37Z" fill="#dfcfad" stroke="#7f8064" stroke-width="3"/><path d="M60 48q21-18 28-7-4 16-22 19M29 46q-19-3-15 11 4 8 14 6" fill="none" stroke="#aaa282" stroke-width="5"/><path d="M37 35h24M49 33v-6" stroke="#82785d" stroke-width="4"/><path d="M10 65h15v12q-6 8-14 0Z" fill="#e7c89d" stroke="#8f8162" stroke-width="2"/><path d="M25 68q9-1 4 8l-5 1" stroke="#8f8162" fill="none" stroke-width="2"/>`,
  rug:`<path d="M7 38 68 22 94 60 33 80Z" fill="#9f6554" stroke="#6c5546" stroke-width="3"/><path d="M18 42 67 30 83 57 34 70Z" fill="#c6926f" stroke="#e8c994" stroke-width="2"/><path d="m46 55 7-6 12 3-8 9-11-6Z" fill="#e1c692"/><path d="m7 38-4-7m10 5-4-7m7 5-4-7m20 54 4 7m7-10 4 7m7-10 4 7" stroke="#dcc08e" stroke-width="2"/>`,
  typewriter:`<rect x="28" y="13" width="47" height="39" rx="1" fill="#ebddbd" stroke="#a59170" stroke-width="2"/><path d="M34 22h35M34 28h28M34 34h34" stroke="#b2a181" stroke-width="2"/><rect x="19" y="42" width="68" height="46" rx="6" fill="#49675e" stroke="#2a4640" stroke-width="3"/><rect x="25" y="51" width="57" height="8" fill="#344f47"/><g fill="#d7c5a0">${Array.from({length:4},(_,r)=>Array.from({length:8},(_,c)=>`<circle cx="${28+c*7}" cy="${64+r*5}" r="1.9"/>`).join('')).join('')}</g>`,
  window:`<rect x="15" y="7" width="70" height="88" rx="2" fill="#8c7255" stroke="#655542" stroke-width="3"/><rect x="21" y="14" width="58" height="73" fill="#849c9d"/><path d="M21 65 38 43 60 61 79 46V87H21Z" fill="#5d7971"/><g stroke="#c0d3cb" stroke-width="2" opacity=".9"><path d="M28 20l-5 13m23-7-5 14m20-20-5 14m21-8-5 16M30 52l-5 15m21-4-5 14m23-27-5 16m19 5-5 14"/></g><path d="M50 14v73M21 49h58" stroke="#8c7255" stroke-width="4"/>`,
  fireplace:`<path d="M12 17H88V96H12Z" fill="#9f7665" stroke="#705648" stroke-width="3"/><path d="M20 25h60v63H20Z" fill="#503d36"/><path d="M15 33h8m54 0h8M15 46h8m54 0h8M15 60h8m54 0h8M15 74h8m54 0h8" stroke="#bd9380" stroke-width="2"/><path d="M32 86Q23 74 40 61l-2-15q17 7 17 21l9-17q16 20 3 36Z" fill="#e19652"/><path d="M43 86q-6-13 7-22 8 9 10 22Z" fill="#f9ce77"/><path d="M27 88 73 88" stroke="#795640" stroke-width="5"/><rect x="7" y="14" width="86" height="7" fill="#c6a078" stroke="#795e4a" stroke-width="2"/>`,
  clock:`<circle cx="50" cy="50" r="38" fill="#a88258" stroke="#695239" stroke-width="4"/><circle cx="50" cy="50" r="30" fill="#ecdbb0" stroke="#c19d69" stroke-width="2"/><path d="M50 23v7m0 40v7M23 50h7m40 0h7M50 32v19l15 8" stroke="#635344" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#665440"/>`
};
function decorIcon(id){return `<svg class="decor-art" viewBox="0 0 100 100" aria-hidden="true">${decorArt[id]||''}</svg>`;}
const roomSlots={plant:[12,61,15,24],catbed:[81,81,17,22],lamp:[56,48,12,20],bookcase:[8.5,33,16,42],teaset:[68,54,12,18],rug:[47,81,38,17],typewriter:[40,55,14,19],window:[50,24,28,37],fireplace:[84,54,20,40],clock:[71,16,12,20]};
function officeRoom(eq,step=officeWelcomeStep(save)){
  const equipped=new Set(eq.map(x=>x.id));
  const window=equipped.has('window'),fire=equipped.has('fireplace');
  const draw=(id)=>{const [x,y,w,h]=roomSlots[id];return `<g transform="translate(${(x-w/2)*6.4} ${(y-h/2)*4})"><svg width="${w*6.4}" height="${h*4}" viewBox="0 0 100 100" preserveAspectRatio="none">${decorArt[id]}</svg></g>`};
  const ordered=['window','bookcase','clock','fireplace','plant','rug','lamp','teaset','typewriter','catbed'];
  return `<div class="room-frame"><div class="room-stage"><svg class="room-art" viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Interior de la oficina del detective, con mobiliario de roble y tus decoraciones"><defs><linearGradient id="wall" x2="0" y2="1"><stop stop-color="#d8c5a5"/><stop offset="1" stop-color="#bda785"/></linearGradient><linearGradient id="wood" x2="0" y2="1"><stop stop-color="#b18b62"/><stop offset="1" stop-color="#806448"/></linearGradient><linearGradient id="pane" x2="0" y2="1"><stop stop-color="#9db6ad"/><stop offset="1" stop-color="#c2c9a8"/></linearGradient><radialGradient id="glow"><stop stop-color="#f5c57b" stop-opacity=".5"/><stop offset="1" stop-color="#f5c57b" stop-opacity="0"/></radialGradient></defs><rect width="640" height="288" fill="url(#wall)"/><path d="M0 0H640V8H0ZM0 277H640V290H0Z" fill="#8b7351"/><path d="M0 280L640 280V400H0Z" fill="#997555"/><g stroke="#72573e" stroke-width="1.5" opacity=".7"><path d="M0 310h640M0 344h640M0 382h640M0 400 108 280M141 400 215 280M275 400 303 280M400 400 390 280M540 400 480 280M640 386 570 280"/></g><g stroke="#b29e7d" stroke-width="2" opacity=".65">${Array.from({length:9},(_,i)=>`<path d="M${i*78+9} 10v267"/>`).join('')}</g>
  <rect x="220" y="22" width="200" height="143" rx="2" fill="#947a59" stroke="#6f5a41" stroke-width="4"/><rect class="office-window-sky" x="229" y="30" width="182" height="125" fill="${window?'#849c9d':'url(#pane)'}"/><path d="M229 117Q283 64 338 109Q379 84 411 117V155H229Z" fill="#7c9983"/><path d="M229 130Q280 105 317 126T411 116V155H229Z" fill="#698a76"/>${window?'<g stroke="#ccdcd4" stroke-width="2.4" opacity=".85"><path d="M248 39l-7 21m30-13-7 22m30-17-8 24m51-28-8 23m32-14-7 22m29-27-8 25M251 104l-7 22m27-13-8 23m31-18-8 24m53-27-8 22m29-13-8 25m28-22-7 19"/></g>':''}<path d="M320 31v124M229 91h182" stroke="#987c5b" stroke-width="7"/><rect x="208" y="155" width="224" height="9" fill="#ac8a61"/><path d="M211 21q-18 49-9 146m216-145q19 54 12 145" stroke="#829482" stroke-width="15" fill="none" opacity=".85"/><path d="M211 23q-7 46-9 143m216-143q8 46 10 143" stroke="#576f60" stroke-width="3" fill="none"/>
  ${festivalUnlocked(save)?'<g><rect x="110" y="8" width="81" height="38" fill="#987b53" stroke="#725638" stroke-width="2"/><rect x="115" y="13" width="71" height="28" fill="#6e8b88"/><path d="M115 29h71v12h-71z" fill="#dbd0ac"/><path d="M146 24v11h10V24z" fill="#c6b38a"/><path d="M145 24l6-7 6 7z" fill="#586d62"/><circle cx="151" cy="26" r="2" fill="#ecd196"/><path d="M119 29h18v10h-18zM164 29h18v10h-18z" fill="#be9b70"/><path d="M118 29l3-5h14l3 5z" fill="#a96a54"/><path d="M163 29l3-5h14l3 5z" fill="#5e8b7a"/><path d="M118 17q34 12 65 0" stroke="#f1cd80" stroke-width="2" stroke-dasharray="3 4" fill="none"/></g>':''}${errandCount()?'<g><rect x="444" y="95" width="113" height="34" fill="#997d51" stroke="#69543a" stroke-width="2"/><rect x="449" y="100" width="103" height="24" fill="#e9d8b2"/>'+ERRANDS.filter(e=>errandState(save,e.id).done).map((e,i)=>'<circle cx="'+(465+i*34)+'" cy="112" r="9" fill="#527b65" stroke="#a78b59"/><path d="M'+(460+i*34)+' 112l3 3 6-6" fill="none" stroke="#f1dfb8" stroke-width="2"/>').join('')+'</g>':''}<rect x="111" y="54" width="79" height="84" rx="2" fill="#977752" stroke="#6d5940" stroke-width="3"/><rect x="119" y="62" width="63" height="68" fill="#c8b68b"/><g fill="#f2dfb9" stroke="#ac986c" stroke-width="1.4"><rect x="124" y="68" width="26" height="32" transform="rotate(-5 137 84)"/><rect x="151" y="73" width="25" height="32" transform="rotate(6 164 89)"/><rect x="135" y="101" width="30" height="23"/></g><circle cx="137" cy="72" r="2" fill="#a05d48"/><circle cx="164" cy="76" r="2" fill="#a05d48"/>
  <rect x="460" y="72" width="121" height="8" fill="#97714f" stroke="#71573e" stroke-width="2"/><g stroke="#655a46" stroke-width="2"><rect x="470" y="37" width="12" height="34" fill="#a87f62"/><rect x="484" y="44" width="12" height="27" fill="#7d9b87"/><rect x="498" y="30" width="13" height="41" fill="#b59a65"/><rect x="513" y="40" width="13" height="31" fill="#84919d"/></g><path d="M548 71h22l-5-21h-12Z" fill="#b5906a"/>
  ${officeArchiveArt()}
  ${equipped.has('rug')?draw('rug'):''}
  <path d="M174 270L466 270 495 340 143 340Z" fill="#5c493657" opacity=".7"/>
  <path d="M195 217H445L467 237H173Z" fill="#c19a6d" stroke="#75563d" stroke-width="3"/><rect x="179" y="238" width="282" height="41" fill="url(#wood)" stroke="#70533b" stroke-width="3"/><path d="M186 278v51H202v-51M438 278v51H454v-51" fill="#8a6447" stroke="#70533b" stroke-width="3"/><rect x="198" y="246" width="113" height="21" rx="2" fill="#a8805a" stroke="#71543e"/><rect x="329" y="246" width="113" height="21" rx="2" fill="#a8805a" stroke="#71543e"/><path d="M251 256h9m122 0h9" stroke="#dbbe80" stroke-width="3" stroke-linecap="round"/>
  <g fill="#f1e1bb" stroke="#aa956c" stroke-width="1.5"><path d="M261 221h45l9 8h-44Z"/><path d="M308 220h32l11 10h-34Z"/></g><path d="M280 222l17 2m20-1 15 3" stroke="#ad946a"/>
  <path d="M268 338Q266 307 288 300H355Q377 307 375 338L368 381H275Z" fill="#6d8b79" stroke="#4e6c5e" stroke-width="3"/><path d="M276 344h91" stroke="#9eaa8f" stroke-width="3"/><path d="M283 381v10m77-10v10" stroke="#70543c" stroke-width="5"/>
  ${ordered.filter(id=>id!=='rug'&&id!=='window'&&equipped.has(id)).map(draw).join('')}${fire?'<ellipse cx="535" cy="210" rx="100" ry="119" fill="url(#glow)" pointer-events="none"/>':''}<rect class="office-evening" width="640" height="400" fill="#263d61" pointer-events="none"/><ellipse class="office-lamp-light" cx="320" cy="235" rx="220" ry="150" fill="url(#glow)" pointer-events="none"/></svg>
  ${step==='return'? `<button class="room-interact room-desk office-inquiry" data-action="office-case" aria-label="${save.activeCase&&!save.activeCase.solved?'Continuar expediente':'Abrir un expediente nuevo'}"><svg viewBox="0 0 64 42" aria-hidden="true"><path d="M5 10h22l6-5h26v29H5z" fill="#d2a864" stroke="#75553a" stroke-width="2"/><rect x="10" y="12" width="44" height="19" fill="#f3e4bb"/><path d="M16 19h32m-32 6h24" stroke="#a48c63" stroke-width="1.8"/></svg><span>${save.activeCase&&!save.activeCase.solved?'Expediente abierto':'Nuevo expediente'}</span></button>` : step==='deduce'? `<button class="room-interact room-desk office-inquiry" data-action="office-focus-packets" aria-label="Examinar cuatro paquetes"><svg viewBox="0 0 64 42" aria-hidden="true"><rect x="5" y="5" width="25" height="29" fill="#d8c090" stroke="#806648" stroke-width="2"/><rect x="34" y="5" width="25" height="29" fill="#d8c090" stroke="#806648" stroke-width="2"/><path d="M5 20h25M34 20h25" stroke="#698a6b" stroke-width="4"/></svg><span>Examinar paquetes</span></button>` : ''}
  ${step==='mabel'||step==='briar'?officeVisitor(step):''}
  <button class="room-interact room-exit" data-route="village" aria-label="Salir al pueblo"><svg viewBox="0 0 42 64" aria-hidden="true"><path d="M4 61V4h34v57Z" fill="#826647" stroke="#5d4837" stroke-width="3"/><path d="M9 10h24v46H9Z" fill="#a48459" stroke="#6b543d" stroke-width="2"/><path d="M13 14h16v13H13Z" fill="#cfbf8b"/><circle cx="27" cy="38" r="2" fill="#f0d7a2"/></svg><span>Salir</span></button><button class="room-interact room-board" data-route="archive" aria-label="Tablón: abrir archivo"><span>Archivo</span></button><button class="room-interact room-collection" data-route="collection" aria-label="Archivador de la Gaceta"><span>Gaceta</span></button>
  ${eq.map(({id,name})=>{const [x,y,w,h]=roomSlots[id];return `<button class="room-interact decor-hotspot" data-action="inspect-decor" data-id="${esc(id)}" aria-label="Examinar ${esc(name)}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`}).join('')}
  </div><div class="room-caption"><span>Despacho del detective</span><span>${eq.length}/6 objetos</span></div></div>`;
}
function inspectDecor(id){
  const x=catalog.find(d=>d.id===id);if(!x)return;
  const owned=save.ownedDecor.includes(id),equipped=save.equippedDecor.includes(id);
  modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal decor-modal" role="dialog" aria-modal="true" aria-label="${esc(x.name)}"><div class="modal-title-row"><h2>${esc(x.name)}</h2><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="decor-preview">${decorIcon(id)}</div><p>${owned?(equipped?'Colocado en tu despacho.':'Guardado en tu inventario.'):'Vista previa. Puedes adquirirlo con las monedas que ganas al cerrar expedientes.'}</p><div class="btn-row"><button class="btn" data-action="decor-confirm" data-id="${esc(id)}" ${!owned&&save.coins<x.price?'disabled':''}>${owned?(equipped?'Guardar en inventario':'Colocar en despacho'):`Comprar por ${x.price} monedas`}</button><button class="btn ghost" data-action="close-modal">Cerrar</button></div></div></div>`;
}

function officeVisitor(step){
 const name=step==='mabel'?'Mabel Kettle':'Briar Huxley';
 const resident=residentRoster(save).find(p=>p.name===name);
 return `<button class="room-interact office-visitor" data-action="office-hear" data-id="${esc(name)}" aria-label="Hablar con ${esc(name)}"><div class="visitor-portrait">${villageSprite(resident||{name,role:''})}</div><span>${esc(name.split(' ')[0])} · Hablar</span></button>`;
}
function officeWelcomePanel(step){
 const e=ERRANDS.find(e=>e.id==='seeds'),state=errandState(save,'seeds');
 let line='',name='',action='';
 if(step==='mabel'){name='Mabel';line='¡Hola, detective! Me han llegado cuatro paquetes de semillas sin etiqueta. ¿Me ayudas a encontrar el mío?';action='<button class="btn office-action" data-action="office-hear" data-id="Mabel Kettle">Hablar con Mabel</button>';}
 if(step==='briar'){name='Mabel';line='Até mi paquete con un cordón verde. Briar sabe qué símbolo busco.';action='<button class="btn office-action" data-action="office-hear" data-id="Briar Huxley">Preguntar a Briar</button>';}
 if(step==='deduce'){name='Tu cuaderno';line='Mabel: cordón verde. Briar: luna, flores de sombra. ¿Cuál es su paquete?';action=`<div class="office-packets" id="office-packets">${e.options.map(o=>`<button data-action="office-choose" data-id="${o.id}" class="${state.draft.includes(o.id)?'picked':''}" aria-pressed="${state.draft.includes(o.id)}">${errandArt(e,o)}<strong>${esc(o.label)}</strong></button>`).join('')}</div><button class="btn office-action" data-action="office-submit" ${state.draft.length!==1?'disabled':''}>Entregar paquete</button>`;}
 return `<section class="office-dialogue"><div class="office-dialogue-top"><div class="office-step">PRIMER ENCARGO · ${step==='mabel'?'1':step==='briar'?'2':'3'}/3</div><button class="office-skip" data-action="office-skip">Ahora no</button></div><div class="office-dialogue-text"><strong>${name}</strong><p>${line}</p></div>${action}</section>`;
}
function officeReturnPanel(){
 const active=save.activeCase&&!save.activeCase.solved?save.activeCase:null,done=!!save.dailySolved[dateKeyLocal()],reward=officeJustFinished;
 const daily=done?null:generateCase(dailySeed(dateKeyLocal()),'standard',{isDaily:true,dateKey:dateKeyLocal()});
 return `<section class="office-dialogue office-return"><div class="office-step">${reward?'ENCARGO COMPLETADO':active?'EXPEDIENTE ABIERTO':done?'LA JORNADA CONTINÚA':'CORRESPONDENCIA DE HOY'}</div><h2>${reward?'Las semillas han vuelto al café.':active?esc(active.caseData.title):daily?esc(daily.title):'El caso de hoy está cerrado.'}</h2><p>${reward?'Mabel te lo agradece. +15 monedas y un sello. Tu agencia ya tiene su primer encargo resuelto.':active?`${active.revealed.length}/${active.caseData.clues.length} pruebas · ${active.interviewed.length}/${active.caseData.suspects.length} testimonios`:daily?`${esc(daily.intro)}`:'Puedes abrir otro expediente o salir a ver a los vecinos.'}</p><div class="office-next"><button class="btn office-action" data-action="office-case">${active?'Continuar investigación':done?'Nuevo caso rápido':'Abrir expediente'}</button><button class="btn secondary" data-route="village">Salir al pueblo</button><button class="office-other" data-route="home">Otros casos y actividades</button></div></section>`;
}
let officeJustFinished=false;
function renderOffice() {
  const eq=save.equippedDecor.map(id=>catalog.find(x=>x.id===id)).filter(Boolean);
  const step=officeWelcomeStep(save);
  const scene=`<div class="office-heading office-arrival"><small>BRAMBLEWICK · TU AGENCIA</small><h1>Tu despacho</h1><p>${step==='return'?'Aquí empieza tu día.':'Eres el nuevo detective del pueblo.'}</p></div><div class="office-scene-layout">${officeRoom(eq,step)}${step==='return'?officeReturnPanel():officeWelcomePanel(step)}</div>`;
  if(step!=='return'){view.innerHTML=scene;return;}
  view.innerHTML=`${scene}<div class="section-title"><h2>Tienda del pueblo</h2><p>${save.coins} monedas · ${save.ownedDecor.length}/${catalog.length} adquiridos</p></div><p class="office-spend-note">${catalog.some(x=>!save.ownedDecor.includes(x.id)&&save.coins>=x.price)?'Ya puedes elegir una nueva pieza para tu despacho.':save.ownedDecor.length===catalog.length?'Tu colección está completa. Cambia los muebles cuando quieras.':'Los expedientes resueltos te acercan a tu próxima pieza.'}</p><div class="shop-grid">${catalog.map(x=>{const owned=save.ownedDecor.includes(x.id),equipped=save.equippedDecor.includes(x.id);return `<article class="shop-item decor-shop ${!owned&&save.coins>=x.price?'affordable':''}"><button class="shop-art-btn" data-action="inspect-decor" data-id="${esc(x.id)}" aria-label="Ver ${esc(x.name)}">${decorIcon(x.id)}</button><h3>${esc(x.name)}</h3><small>${equipped?'Colocado':owned?'En inventario':`${x.price} monedas${save.coins<x.price?' · faltan '+(x.price-save.coins):''}`}</small><button class="btn ${owned?'secondary':''}" data-action="inspect-decor" data-id="${esc(x.id)}">${owned?'Examinar':save.coins>=x.price?'Elegir pieza':'Vista previa'}</button></article>`;}).join('')}</div><div class="section-title"><h2>Recuerdos y visitas</h2><p>Fuera de la agencia</p></div><div class="office-extras">${collectionCover()}${villageCover()}${carillonCover()}${mosaicCover()}${discoveryCover()}${errandCover()}${festivalUnlocked(save)?'<button class="btn secondary festival-office-link" data-route="story">Ver postal de la feria y álbum</button>':''}<div class="neighborhood-office">${residentGuestCard()}<button class="btn ghost" data-route="residents">Cuaderno de vecinos</button></div></div>`;
}

function renderStats() {
  const lv=levelFromReputation(save.reputation); const achievements=achievementDefinitions();
  const kinds=Object.entries(save.statsByKind||{}).sort((a,b)=>b[1]-a[1]);
  view.innerHTML=`<div class="section-title"><h2>Progreso</h2><p>Versión ${GAME_VERSION}</p></div>${detectiveCareer()}<section class="grid"><article class="card half level-card"><div class="level-badge">${lv.level}</div><div style="flex:1"><h3>Nivel ${lv.level}</h3><p>${save.reputation} reputación</p><div class="bar"><span style="width:${Math.max(0,Math.min(100,lv.progress*100))}%"></span></div></div></article><article class="card half"><h3>Estadísticas</h3><div class="meta-row"><span class="tag">${save.solved} casos cerrados</span><span class="tag">${save.perfect} sin errores</span><span class="tag">${save.wrongAccusations} teorías fallidas</span><span class="tag">${Object.keys(save.dailySolved).length} casos diarios</span></div>${kinds.length?`<p>${kinds.map(([k,v])=>`${esc(k)}: <strong>${v}</strong>`).join(' · ')}</p>`:''}</article></section>${soundPanel()}<div class="section-title"><h2>Medallas</h2><p>${Object.keys(save.achievements).length}/${achievements.length}</p></div><section class="grid">${achievements.map(a=>{const on=!!save.achievements[a.id];return `<article class="card half achievement ${on?'':'locked'}"><div class="medal">${on?'🏅':'🔒'}</div><div><h3>${esc(a.name)}</h3><p>${esc(a.desc)}</p></div></article>`;}).join('')}</section><div class="section-title"><h2>Datos</h2><p>Guardado local automático</p></div><article class="card"><p>La partida se guarda en este navegador después de cada acción. No necesitas cuenta ni servidor.</p><div class="btn-row"><button class="btn ghost" data-action="export-save">Exportar partida</button><button class="btn ghost" data-action="import-save">Importar</button><button class="btn danger" data-action="reset-save">Borrar partida</button></div><input id="import-file" type="file" accept="application/json" hidden></article>`;
}

function render() {
  updateAmbience();
  renderHud();
  $$('.bottom-nav button').forEach(b=>{const active=b.dataset.route===route||(['residents','errands','discoveries','carillon','mosaic'].includes(route)&&b.dataset.route==='village')||(['newspaper','collection'].includes(route)&&b.dataset.route==='archive')||(['story','rail'].includes(route)&&b.dataset.route==='home');b.classList.toggle('active',active);if(b.setAttribute){if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}});
  if(route==='case')renderCase(); else if(route==='archive')renderArchive(); else if(route==='office')renderOffice(); else if(route==='stats')renderStats(); else if(route==='residents')renderResidents(); else if(route==='story')renderStory();else if(route==='rail')renderRail(); else if(route==='errands')renderErrands();else if(route==='village')renderVillage();else if(route==='discoveries')renderDiscoveries();else if(route==='carillon')renderCarillon();else if(route==='mosaic')renderMosaic();else if(route==='newspaper')renderNewspaper();else if(route==='collection')renderCollection(); else renderHome();
}

function revealClue(id){const ac=activeCase();if(!ac||ac.solved||!ac.caseData.clues.some(c=>c.id===id))return;if(!ac.revealed.includes(id)){ac.revealed.push(id);effect('paper');persist();renderCase();showToast(`Prueba incorporada · ${ac.revealed.length}/${ac.caseData.clues.length}`);}}
function interview(id){const ac=activeCase();if(!ac||ac.solved)return;if(!ac.interviewed.includes(id)){ac.interviewed.push(id);effect('note');persist();renderCase();showToast(`Declaración anotada · ${ac.interviewed.length}/${ac.caseData.suspects.length}`);}}
function cycleMark(id){const ac=activeCase();if(!ac)return;const cur=ac.marks[id]||'';ac.marks[id]=cur===''?'suspect':cur==='suspect'?'clear':'';persist();renderCase();}
function accuse(){
  const ac=activeCase();if(!ac||ac.solved)return;
  const correctCount=evaluateResolution(ac);
  if(correctCount===null){showToast('Completa persona responsable, método y motivo antes de comprobar la teoría.');return;}
  if(correctCount===3){ac.lastAttempt={correctCount:3};closeModal();solveCase(ac);return;}
  ac.lastAttempt={correctCount,at:Date.now()}; ac.wrongCount++; ac.focus=Math.max(0,ac.focus-1); save.wrongAccusations++;
  if(ac.focus===0){ac.revealed=ac.caseData.clues.map(c=>c.id);showToast(`${correctCount}/3 correctas. Se agotó tu margen: he abierto todas las pruebas restantes como ayuda.`);} else showToast(`${correctCount}/3 correctas. Te quedan ${ac.focus} puntos de margen antes de recibir ayuda.`);
  persist();renderCase();openResolution(true);
}
function solveCase(ac){
  clearTimeout(toastTimer); toast.classList.remove("show");
  const c=ac.caseData; const already=ac.replay || (c.isDaily && !!save.dailySolved[c.dateKey]) || (c.storyId && !!save.storySolved?.[c.storyId]);
  const reward=already?0:rewardForResult(c,ac.wrongCount,ac.revealed.length);
  effect('closed');ac.solved=true; ac.reward=reward; ac.resolutionDraft={culpritId:'',method:'',motive:''}; ac.finishedAt=Date.now();
  if(!already){
    if(c.storyId)completeStory(save,ac);
    recordResidentCase(save,ac);
    save.coins+=reward; save.reputation+=reward; save.solved++; if(ac.wrongCount===0){save.perfect++;}
    save.statsByKind[c.kind]=(save.statsByKind[c.kind]||0)+1;
    if(c.isDaily) save.dailySolved[c.dateKey]={solvedAt:Date.now(),reward,title:c.title};
    const unlocked=checkAchievements(save); if(unlocked.length) setTimeout(()=>showToast(`🏅 Medalla: ${unlocked[0].name}`),250);
  }
  justClosedCaseId=c.id;persist();renderCase();justClosedCaseId=null;window.scrollTo({top:0,behavior:'instant'});
}
async function shareResult(){const ac=activeCase();if(!ac?.solved)return;const c=ac.caseData;const text=`🔎 Misterios de Bramblewick\n${c.title}\n✅ Caso reconstruido: ${c.solution.culpritName} · ${c.solution.method} · ${c.solution.motive}\n${ac.wrongCount} intento${ac.wrongCount===1?'':'s'} fallido${ac.wrongCount===1?'':'s'} · ${ac.revealed.length}/${c.clues.length} pruebas abiertas.`;try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);showToast('Resultado copiado.');}}catch{} }
function buyDecor(id){const x=catalog.find(d=>d.id===id);if(!x||save.ownedDecor.includes(id))return;if(save.coins<x.price){showToast('No tienes suficientes monedas.');return;}save.coins-=x.price;save.ownedDecor.push(id);if(save.equippedDecor.length<6)save.equippedDecor.push(id);else showToast('Objeto comprado y guardado: ya tienes 6 decoraciones colocadas.');checkAchievements(save);persist();setRoute('office');effect('closed');showToast(save.equippedDecor.includes(id)?`${x.name} · colocado`:`${x.name} · en inventario`);}
function toggleDecor(id){if(!save.ownedDecor.includes(id))return;const on=save.equippedDecor.includes(id);if(on)save.equippedDecor=save.equippedDecor.filter(x=>x!==id);else{if(save.equippedDecor.length>=6){showToast('La oficina admite hasta 6 objetos colocados.');return;}save.equippedDecor.push(id);}persist();renderOffice();}
function exportSave(){const blob=new Blob([JSON.stringify(save,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='bramblewick-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function importSave(){const input=$('#import-file');if(!input)return;input.value='';input.click();input.onchange=()=>{const file=input.files?.[0];if(!file)return;const r=new FileReader();r.onload=()=>{try{const raw=JSON.parse(r.result);if(!raw||typeof raw!=='object'||Array.isArray(raw)||typeof raw.version!=='string'||!Number.isSafeInteger(raw.coins)||raw.coins<0||!Number.isSafeInteger(raw.solved)||raw.solved<0)throw new Error('Partida inválida');const parsed=normalizeSave(raw);if(raw.activeCase&&!parsed.activeCase)throw new Error('Caso activo inválido');save=parsed;if(!save.settings.sound)audioArmed=false;persist();showToast('Partida importada.');render();}catch{showToast('Ese archivo no parece una partida válida.');}};r.readAsText(file);};}
function resetSave(){if(!confirm('¿Borrar toda la partida local? Esta acción no se puede deshacer.'))return;save=defaultSave();audioArmed=false;persist();setRoute('office');showToast('Partida nueva creada.');}

function openHelp(){modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true" aria-label="Cómo jugar"><div class="modal-title-row"><h2>Cómo investigar</h2><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><p><strong>1. Personas.</strong> Compara el objeto que llevaba cada una, sus llaves o credenciales y los rastros asociados. Entrevistar revela su vínculo con el asunto y la intensidad de su interés.</p><p><strong>2. Pruebas.</strong> Cada prueba añade una condición real: lugar, recorrido, acceso, rastro, perfil, método o motivo. Ninguna pista individual está pensada para resolver todo el caso.</p><p><strong>3. Cronología.</strong> Son movimientos verificados. Úsalos para comprobar quién podía estar donde indican las pruebas.</p><p><strong>4. Cuaderno.</strong> Marca personas a vigilar o descártalas. Tus marcas no cambian la solución: son solo tus notas.</p><p><strong>5. Reconstrucción.</strong> Para cerrar el expediente debes acertar persona responsable + método + motivo. Un fallo reduce el margen de error; al agotarlo se abren las pruebas restantes como ayuda, pero puedes seguir jugando.</p><p><strong>Casos diarios:</strong> no hay racha ni penalización. Si hoy no juegas, el expediente seguirá disponible en el archivo.</p><button class="btn" data-action="close-modal">Entendido</button></div></div>`;}
function closeModal(){currentVillageChat=null;modalRoot.innerHTML='';}

document.addEventListener('click',e=>{
  if(e.target?.classList?.contains('modal-backdrop')){closeModal();return;}
  const btn=e.target.closest?.('[data-route],[data-action],[data-case-tab]');if(!btn)return;
  if(btn.dataset.route){setRoute(btn.dataset.route);return;}
  if(btn.dataset.caseTab){caseTab=btn.dataset.caseTab;renderCase();return;}
  const a=btn.dataset.action;
  if(a==='audio-toggle'){if(audioArmed&&save.settings.sound)silenceAudio();else enableAudio();}
  else if(a==='office-hear'){if(officeWelcomeHear(save,btn.dataset.id)){effect('note');persist();renderOffice();}}
  else if(a==='office-choose'){if(officeWelcomeChoose(save,btn.dataset.id)){effect('paper');persist();renderOffice();}}
  else if(a==='office-submit'){const result=officeWelcomeFinish(save);if(result==='success'){officeJustFinished=true;persist();effect('closed');renderOffice();showToast('Encargo resuelto · +15 monedas');}else if(result==='incorrect'){showToast('No coincide con las dos pistas. Prueba otro paquete.');}}
  else if(a==='office-skip'){save.officeIntro='skip';persist();renderOffice();}
  else if(a==='office-focus-packets'){document.querySelector('#office-packets button')?.focus();document.querySelector('#office-packets')?.scrollIntoView?.({block:'nearest'});}
  else if(a==='office-case'){officeJustFinished=false;if(save.activeCase&&!save.activeCase.solved)setRoute('case');else if(!save.dailySolved[dateKeyLocal()])startDaily(dateKeyLocal());else startEndless('quick');}

  else if(a==='collection-month'){const m=$('#collection-month')?.value;if(m&&validPaperDate(m+'-01')&&m<=dateKeyLocal().slice(0,7)){collectionMonthKey=m;collectionPage=0;renderCollection();}}
  else if(a==='collection-prev-month'||a==='collection-next-month'){const d=new Date(collectionMonthKey+'-01T12:00:00');d.setMonth(d.getMonth()+(a==='collection-prev-month'?-1:1));const m=dateKeyLocal(d).slice(0,7);if(m<=dateKeyLocal().slice(0,7)){collectionMonthKey=m;collectionPage=0;renderCollection();}}
  else if(a==='collection-filter'){collectionFilter=['all','solved','complete','pending'].includes(btn.dataset.id)?btn.dataset.id:'all';collectionPage=0;renderCollection();}
  else if(a==='collection-page'){collectionPage=Math.max(0,collectionPage+Number(btn.dataset.delta));renderCollection();}
  else if(a==='collection-edition'){if(validPaperDate(btn.dataset.date)&&btn.dataset.date<=dateKeyLocal()){route='newspaper';paperDate=btn.dataset.date;paperMode=btn.dataset.mode==='sequence'?'sequence':'objects';sequenceSelected=null;render();window.scrollTo({top:0,behavior:'instant'});}}
  else if(a==='collection-memory'){const m=collectionMemories(save).find(m=>m.id===btn.dataset.id);if(m){if(m.kind==='errand'){route='errands';selectedErrand=m.id;render();window.scrollTo({top:0,behavior:'instant'});}else setRoute(m.route);}}
  else if(a==='paper-mode'){paperMode=btn.dataset.id==='sequence'?'sequence':'objects';sequenceSelected=null;renderNewspaper();}
  else if(a==='sequence-clue'){if(readSequenceClue(save,paperDate,btn.dataset.id)){persist();effect('paper');renderNewspaper();}}
  else if(a==='sequence-swap'){const slot=Number(btn.dataset.slot);if(sequenceSelected===null){sequenceSelected=slot;renderNewspaper();}else{if(swapSequence(save,paperDate,sequenceSelected,slot)){persist();effect('note');}sequenceSelected=null;renderNewspaper();}}
  else if(a==='sequence-reset'){if(resetSequence(save,paperDate)){sequenceSelected=null;persist();renderNewspaper();}}
  else if(a==='sequence-submit'){const res=solveSequence(save,paperDate);if(res==='success'){sequenceSelected=null;persist();effect('closed');renderNewspaper();showToast('Secuencia resuelta.');}else if(res==='incorrect')showToast('El orden no coincide con los recortes.');}
  else if(a==='paper-date'){const date=$('#paper-date')?.value;if(validPaperDate(date)&&date<=dateKeyLocal()){paperDate=date;sequenceSelected=null;renderNewspaper();}else showToast('Elige una fecha válida de hoy o anterior.');}
  else if(a==='paper-prev'||a==='paper-next'){const d=new Date(paperDate+'T12:00:00');d.setDate(d.getDate()+(a==='paper-prev'?-1:1));const date=dateKeyLocal(d);if(validPaperDate(date)&&date<=dateKeyLocal()){paperDate=date;sequenceSelected=null;renderNewspaper();}}
  else if(a==='paper-today'){paperDate=dateKeyLocal();sequenceSelected=null;renderNewspaper();}
  else if(a==='paper-clue'){if(readPaperClue(save,paperDate,btn.dataset.id)){persist();effect('paper');renderNewspaper();}}
  else if(a==='paper-card'){if(choosePaperCard(save,paperDate,btn.dataset.id)){persist();effect('note');renderNewspaper();}}
  else if(a==='paper-exclude'){if(excludePaperCard(save,paperDate,btn.dataset.id)){persist();renderNewspaper();}}
  else if(a==='paper-submit'){const r=solveNewspaper(save,paperDate);if(r==='success'){persist();effect('closed');renderNewspaper();showToast('Misterio resuelto.');}else if(r==='incorrect')showToast('No encaja con los tres registros. Revisa tus pistas.');}
  else if(a==='mosaic-start'){if(beginMosaic(save)){persist();renderMosaic();}}
  else if(a==='mosaic-find'){const id=btn.dataset.id;if(findMosaic(save,id)){mosaicHint='';effect('paper');persist();renderMosaic();}else showToast('No es una de las cuatro placas.');}
  else if(a==='mosaic-hint'){const s=normalizeMosaic(save.mosaic);mosaicHint=MOSAIC_TARGETS.find(x=>!s.found.includes(x))||'';renderMosaic();}
  else if(a==='mosaic-swap'){const i=Number(btn.dataset.slot);if(mosaicSelected===null){mosaicSelected=i;renderMosaic();}else{if(swapMosaic(save,mosaicSelected,i)){persist();effect('note');}mosaicSelected=null;renderMosaic();}}
  else if(a==='mosaic-solve'){const r=solveMosaic(save);if(r==='success'){persist();effect('carillon');renderMosaic();showToast('El cuadro vuelve al archivo.');}else if(r==='incorrect')showToast('Las líneas no coinciden todavía.');}
  else if(a==='mosaic-archive'){cancelVillageWalk();route='village';villagePlace='archive';render();window.scrollTo({top:0,behavior:'instant'});}
  else if(a==='carillon-start'){if(startCarillon(save)){persist();renderCarillon();}}
  else if(a==='carillon-visit'){if(VILLAGE_PLACES.some(p=>p.id===btn.dataset.id)){cancelVillageWalk();route='village';villagePlace=btn.dataset.id;render();window.scrollTo({top:0,behavior:'instant'});}}
  else if(a==='carillon-clue'){if(route==='village')readCarillon(btn.dataset.id);}
  else if(a==='carillon-return'){closeModal();setRoute('carillon');}
  else if(a==='carillon-turn'){if(rotateCarillon(save,Number(btn.dataset.slot),Number(btn.dataset.delta))){effect('note');persist();renderCarillon();}}
  else if(a==='carillon-reset'){if(resetCarillon(save)){persist();renderCarillon();}}
  else if(a==='carillon-solve'){const result=solveCarillon(save);if(result==='success'){effect('carillon');persist();renderCarillon();showToast('El carillón vuelve a funcionar.');}else if(result==='incorrect')showToast('El mecanismo no encaja. Revisa los tres indicios.');else if(result==='incomplete')showToast('Faltan indicios.');}
  else if(a==='carillon-listen'){if(!audioArmed||!save.settings.sound||!save.settings.effects)showToast('Activa el sonido y los efectos para escuchar la melodía.');else effect('carillon');}
  else if(a==='discover-open'){if(route==='village'&&villagePlace)openDiscovery(btn.dataset.id);}
  else if(a==='discover-act'){if(route==='village'&&villagePlace){const fresh=collectDiscovery(save,btn.dataset.id,villagePlace);if(fresh){persist();renderVillage();}effect(btn.dataset.id==='stationbell'?'carillon':'paper');openDiscovery(btn.dataset.id,true,fresh);}}
  else if(a==='scene-listen')openVillageChat();
  else if(a==='scene-memory')openVillageChat(btn.dataset.id);
  else if(a==='scene-next'){if(currentVillageChat&&currentVillageChat.index<currentVillageChat.scene.lines.length-1){currentVillageChat.index++;renderVillageChat();modalRoot.querySelector?.('[data-action="scene-next"],[data-action="scene-choice"]')?.focus({preventScroll:true});}}
  else if(a==='scene-choice')finishVillageChat(btn.dataset.id);
  else if(a==='village-enter'){if(route!=='village'){route='village';villagePlace='';render();}villageGo(btn.dataset.id);}
  else if(a==='village-back'){cancelVillageWalk();if(villagePlace)villageLast=villagePlace;villagePlace='';renderVillage();window.scrollTo({top:0,behavior:'instant'});}
  else if(a==='village-errand'){if(ERRANDS.some(e=>e.id===btn.dataset.id)){villageErrandOrigin=villagePlace;route='errands';selectedErrand=btn.dataset.id;render();window.scrollTo({top:0,behavior:'instant'});}}
  else if(a==='errand-open'){if(ERRANDS.some(e=>e.id===btn.dataset.id)){selectedErrand=btn.dataset.id;renderErrands();window.scrollTo({top:0,behavior:'instant'});}}
  else if(a==='errand-back'){if(villageErrandOrigin){route='village';villagePlace=villageErrandOrigin;villageErrandOrigin='';selectedErrand='';render();}else{selectedErrand='';renderErrands();}window.scrollTo({top:0,behavior:'instant'});}
  else if(a==='errand-hear'){if(hearErrand(save,btn.dataset.id,btn.dataset.name)){effect('paper');persist();renderErrands();}}
  else if(a==='errand-choose'){if(chooseErrand(save,btn.dataset.id,btn.dataset.option)){effect('note');persist();renderErrands();}}
  else if(a==='errand-reset'){if(resetErrandDraft(save,btn.dataset.id)){persist();renderErrands();}}
  else if(a==='errand-submit'){const result=completeErrand(save,btn.dataset.id);if(result==='success'){effect('closed');persist();renderErrands();showToast('Encargo resuelto. Has recibido un sello.');}else if(result==='incorrect')showToast('No coincide con las dos indicaciones. Revisa las notas.');else if(result==='incomplete')showToast('Faltan indicaciones o elecciones.');}
  else if(a==='start-daily')startDaily(btn.dataset.date);
  else if(a==='start-endless')startEndless(btn.dataset.mode);
  else if(a==='start-story')startStory(btn.dataset.id);
  else if(a==='claim-postcard')claimPostcard();
  else if(a==='open-archive-date'){const key=$('#archive-date')?.value;if(key&&key<=dateKeyLocal())startDaily(key);else showToast('Elige una fecha válida que no esté en el futuro.');}
  else if(a==='route-time'){if(routeBoardTime(activeCase(),btn.dataset.id)){persist();renderCase();}}
  else if(a==='route-pin'){if(toggleRoutePin(activeCase(),btn.dataset.id,btn.dataset.time)){persist();effect('note');refreshBoard();}}
  else if(a==='route-map'){const ac=activeCase(),p=ac?.caseData.suspects.find(s=>s.id===btn.dataset.id);if(p&&ac.caseData.times.includes(btn.dataset.time)){mapTime=btn.dataset.time;mapPlace=p.route[mapTime];caseTab='map';renderCase();$('#case-panel')?.scrollIntoView?.({block:'start'});}}
  else if(a==='desk-time'){const ac=activeCase();if(ac){routeBoardTime(ac,ac.caseData.crimeTime);caseTab='timeline';persist();renderCase();$('#case-panel')?.scrollIntoView?.({block:'start'});}}
  else if(a==='desk-people'){const ac=activeCase();if(ac){const m=investigationDesk(ac);caseTab=m.peopleAtScene.length?'map':'suspects';mapTime=ac.caseData.crimeTime;mapPlace=ac.caseData.scene;renderCase();$('#location-dossier')?.scrollIntoView?.({block:'start'});if(caseTab==='suspects')$('#case-panel')?.scrollIntoView?.({block:'start'});}}
  else if(a==='map-overview')$('.map-book')?.scrollIntoView?.({block:'start'});
  else if(a==='map-time'){const ac=activeCase();if(ac?.caseData.times.includes(btn.dataset.id)){mapTime=btn.dataset.id;renderCase();}}
  else if(a==='map-place'){const ac=activeCase();if(ac&&mapState(ac.caseData).places.includes(btn.dataset.id)){mapPlace=btn.dataset.id;renderCase();$('#location-dossier')?.scrollIntoView?.({block:'start'});}}
  else if(a==='map-interview')mapInterview(btn.dataset.id);
  else if(a==='reveal-clue'||a==='desk-clue'){revealClue(btn.dataset.id);inspectClue(btn.dataset.id);}
  else if(a==='inspect-clue')inspectClue(btn.dataset.id);
  else if(a==='observation-open')openObservation(btn.dataset.id);
  else if(a==='observation-field'){const ac=activeCase();if(observeField(ac,btn.dataset.id,btn.dataset.field)){persist();effect('note');openObservation(btn.dataset.id,btn.dataset.field);}}
  else if(a==='observation-file'){const ac=activeCase();if(observationReady(ac,btn.dataset.id)){closeModal();revealClue(btn.dataset.id);inspectClue(btn.dataset.id);}}
  else if(a==='observation-read'){closeModal();revealClue(btn.dataset.id);inspectClue(btn.dataset.id);}
  else if(a==='compare-open'){if(selectComparisonClue(activeCase(),btn.dataset.id)){closeModal();caseTab='compare';persist();renderCase();}}
  else if(a==='compare-clue'){if(selectComparisonClue(activeCase(),btn.dataset.id||null)){persist();refreshBoard();}}
  else if(a==='board-open'){closeModal();caseTab='notes';renderCase();}
  else if(a==='board-person'){const ac=activeCase();if(ac?.caseData.suspects.some(s=>s.id===btn.dataset.id)){boardPerson=btn.dataset.id;refreshBoard();}}
  else if(a==='board-link'){if(setBoardLink(activeCase(),btn.dataset.person,btn.dataset.id,btn.dataset.stance)){effect('note');persist();refreshBoard();}}
  else if(a==='interview')interview(btn.dataset.id);
  else if(a==='cycle-mark')cycleMark(btn.dataset.id);
  else if(a==='open-resolution')openResolution();
  else if(a==='resolution-field'){if(RESOLUTION_FIELDS.some(([key])=>key===btn.dataset.id)){resolutionField=btn.dataset.id;openResolution(true);modalRoot.querySelector?.('.verdict-slot.active')?.focus({preventScroll:true});}}
  else if(a==='resolution-pick')chooseResolution(btn.dataset.field,btn.dataset.id);
  else if(a==='accuse')accuse();
  else if(a==='share-result')shareResult();
  else if(a==='resident-visit')visitResident(btn.dataset.id);
  else if(a==='inspect-decor')inspectDecor(btn.dataset.id);
  else if(a==='decor-confirm'){closeModal();if(save.ownedDecor.includes(btn.dataset.id))toggleDecor(btn.dataset.id);else buyDecor(btn.dataset.id);}
  else if(a==='buy-decor')buyDecor(btn.dataset.id);
  else if(a==='toggle-decor')toggleDecor(btn.dataset.id);
  else if(a==='export-save')exportSave();
  else if(a==='import-save')importSave();
  else if(a==='reset-save')resetSave();
  else if(a==='help')openHelp();
  else if(a==='close-modal')closeModal();
});
document.addEventListener('input',e=>{if(e.target.dataset?.routeNote&&routePinNote(activeCase(),e.target.dataset.routeNote,e.target.dataset.time,e.target.value))persist();if(e.target.dataset?.compareNote&&setBoardNote(activeCase(),e.target.dataset.compareNote,e.target.value)){effect('note');persist();}if(e.target.id==='board-note'&&setBoardNote(activeCase(),e.target.dataset.person,e.target.value)){effect('note');persist();}if(e.target.id==='audio-volume'){save.settings.volume=Number(e.target.value)/100;const out=$('#audio-level');if(out)out.textContent=e.target.value+'%';persist();}});
document.addEventListener('change',e=>{if(e.target.dataset?.routePerson!==undefined&&routeBoardPerson(activeCase(),Number(e.target.dataset.routePerson),e.target.value)){persist();refreshBoard();}if(e.target.dataset?.compareSlot!==undefined&&selectComparisonPerson(activeCase(),Number(e.target.dataset.compareSlot),e.target.value)){persist();refreshBoard();}if(e.target.id==='audio-music'||e.target.id==='audio-effects'||e.target.id==='quiet-motion'){const k={'audio-music':'music','audio-effects':'effects','quiet-motion':'reducedMotion'}[e.target.id];save.settings[k]=e.target.checked;persist();updateAmbience();}if(e.target.id==='archive-range'){archiveDays=Number(e.target.value)||30;renderArchive();}});

document.addEventListener('visibilitychange',()=>{if(document.hidden){syncAudio();}else{updateAmbience();if(audioArmed&&save.settings.sound&&audioCtx)audioCtx.resume().then(syncAudio).catch(()=>{});}});
if(document.documentElement)setInterval(()=>{updateAmbience();if(route==='village'&&(!$('#village-walker')||!$('#village-walker').getAnimations?.().some(a=>a.playState==='running'))&&shownVillagePhase!==dayPhase(new Date().getHours())&&!modalRoot.innerHTML)renderVillage();},60000);
let modalReturn=null,modalWasOpen=false;
function modalFields(){return Array.from(modalRoot.querySelectorAll('button:not([disabled]),select:not([disabled]),input:not([disabled]),textarea:not([disabled]),a[href],[tabindex="0"]')).filter(el=>el.getClientRects().length>0);}
function rememberModalReturn(el){
  if(!el||el===document.body)return null;
  const data={...el.dataset};return {el,data};
}
function restoreModalReturn(ref){
  if(!ref)return;
  if(ref.el.isConnected){ref.el.focus({preventScroll:true});return;}
  const fallback=Array.from(document.querySelectorAll('button[data-action],button[data-route],button[data-case-tab]')).find(el=>Object.keys(ref.data).length>0&&Object.entries(ref.data).every(([key,val])=>el.dataset[key]===val)&&!el.disabled);
  fallback?.focus({preventScroll:true});
}
if(typeof MutationObserver!=='undefined'&&document.documentElement){
  new MutationObserver(()=>{
    const dialog=modalRoot.querySelector('[role="dialog"]');
    if(dialog){
      if(!modalWasOpen){modalReturn=rememberModalReturn(document.activeElement);modalWasOpen=true;}
      if(!dialog.contains(document.activeElement)){
        const fields=modalFields();if(fields.length)fields[0].focus({preventScroll:true});
      }
    }else if(modalWasOpen){modalWasOpen=false;restoreModalReturn(modalReturn);modalReturn=null;}
  }).observe(modalRoot,{childList:true,subtree:true});
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(modalRoot.innerHTML){e.preventDefault?.();closeModal();}return;}
  if(e.key==='Tab'&&modalRoot.querySelector?.('[role="dialog"]')){
    const fields=modalFields();if(!fields.length)return;const first=fields[0],last=fields.at(-1),active=document.activeElement;
    if(e.shiftKey&&(active===first||!fields.includes(active))){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&(active===last||!fields.includes(active))){e.preventDefault();first.focus();}
  }
});


if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
// A tactile search among the archive's forgotten objects, followed by a picture puzzle.
const mosaicNames={jug:'Jarra',bird:'Golondrina',book:'Libro',clock:'Reloj',lantern:'Farol',key:'Llave',cup:'Taza',shell:'Concha',bell:'Campana',bottle:'Botella',leaf:'Hoja',globe:'Globo'};
const mosaicShapes={
 jug:'<path d="M24 13h20v13q11 6 11 22 0 15-24 15T8 48q0-16 16-22Z"/><path d="M45 32q22-4 17 13l-9 5" fill="none" stroke-width="5"/>',
 bird:'<path d="M4 35q17-1 25 6L23 10q16 4 25 23l12-3-7 12q-7 18-30 15L5 64l12-17Z"/>',
 book:'<path d="M7 10h43l9 8v44H7Z"/><path d="M13 18h35M13 56h39" fill="none"/>',
 clock:'<circle cx="34" cy="33" r="26"/><path d="M34 14v20l13 7" fill="none" stroke-width="3"/><path d="M22 60h24l5 8H17Z"/>',
 lantern:'<path d="M20 17h28l9 46H11Z"/><path d="M24 17q0-14 10-14t10 14M20 26h28M28 26v28m12-28v28" fill="none" stroke-width="3"/>',
 key:'<circle cx="19" cy="20" r="13"/><path d="M28 30 55 57l-7 7-7-7-6 6-7-7 6-6-14-14Z"/><circle cx="19" cy="20" r="5" fill="#6d553c"/>',
 cup:'<path d="M10 24h43l-5 25q-16 13-32 0Z"/><path d="M52 29q18-1 13 13-3 7-16 6M4 60h58" fill="none" stroke-width="4"/>',
 shell:'<path d="M34 62Q1 55 6 27 9 10 18 15 24 6 34 14 44 6 50 15 60 10 62 27q5 28-28 35Z"/><path d="M34 61 18 15m16 46V14m0 47 16-46" fill="none" stroke-width="2"/>',
 bell:'<path d="M30 7h8v9q19 1 19 29l8 10H3l8-10q0-28 19-29Z"/><circle cx="34" cy="61" r="7"/>',
 bottle:'<path d="M25 5h18v21q12 4 12 13v25H13V39q0-9 12-13Z"/><path d="M16 43h36v14H16Z" fill="#e2c89b"/>',
 leaf:'<path d="M10 57Q-3 19 57 5 69 44 27 57L10 66Z"/><path d="M10 62Q31 34 57 5" stroke-width="2" fill="none"/>',
 globe:'<circle cx="34" cy="28" r="24"/><path d="M11 28h46M34 4q-18 25 0 48m0-48q18 25 0 48M34 52v9M15 66h38" fill="none" stroke-width="3"/>'
};
function mosaicIcon(id,silhouette=false){return `<svg viewBox="0 0 68 70" aria-hidden="true"><g fill="${silhouette?'#745e46':(['#c1a06b','#94a68d','#bea8a6','#b8c2bd'][MOSAIC_OBJECTS.indexOf(id)%4])}" stroke="${silhouette?'#745e46':'#55452f'}" stroke-linejoin="round" stroke-width="2">${mosaicShapes[id]}</g></svg>`;}
function mosaicPicture(id=null){
 const i=MOSAIC_TARGETS.indexOf(id),x=i<0?0:(i%2)*120,y=i<0?0:Math.floor(i/2)*90;
 return `<svg viewBox="${x} ${y} ${i<0?240:120} ${i<0?180:90}" aria-hidden="true"><rect width="240" height="180" fill="#e8d4a0"/><circle cx="182" cy="38" r="26" fill="#eab56b"/><path d="M0 94 52 35 103 91 145 48 195 91 240 57v61H0Z" fill="#9ba98c"/><path d="M0 110Q50 84 94 112t146-9v77H0Z" fill="#718f70"/><path d="M-5 160Q95 89 245 156L245 180H-5Z" fill="#a5b99d"/><path d="M-6 167 105 121 242 156M-6 177 105 131 242 167" fill="none" stroke="#755d45" stroke-width="3"/><path d="M62 145l10 10m21-26 9 9m26-7-1 11m27-4-1 12m26-4-1 11m27-5-1 12" stroke="#755d45" stroke-width="2"/><rect x="51" y="71" width="104" height="55" fill="#d0a478" stroke="#85634c" stroke-width="2"/><path d="M42 73 103 41 163 73Z" fill="#9b6552" stroke="#795642" stroke-width="2"/><rect x="97" y="93" width="17" height="33" fill="#5b7766"/><rect x="63" y="88" width="22" height="20" fill="#e8c88d" stroke="#795642"/><rect x="126" y="88" width="18" height="20" fill="#e8c88d" stroke="#795642"/><path d="M181 131v-36m-20 9 20-30 20 30Z" fill="#537966" stroke="#486c58" stroke-width="2"/><path d="M16 139V93m-18 18 18-35 20 35Z" fill="#537966" stroke="#486c58" stroke-width="2"/><path d="M92 17q5-6 10 0 8-7 13-1M28 28q5-6 10 0 8-7 13-1" fill="none" stroke="#7d7760" stroke-width="2"/></svg>`;
}
let mosaicSelected=null,mosaicHint='';
function mosaicCover(){const s=normalizeMosaic(save.mosaic);return `<button class="carillon-cover mosaic-cover" data-route="mosaic"><span>${mosaicPicture()}</span><div><small>EL TALLER DEL ARCHIVO · ${s.solved?'RESTAURADO':s.begun?s.found.length+'/4 PLACAS':'NUEVO MISTERIO'}</small><strong>La imagen perdida</strong><em>Una vitrina desordenada y un cuadro por reconstruir.</em></div><i>›</i></button>`;}
function renderMosaic(){
 const s=normalizeMosaic(save.mosaic);
 view.innerHTML=`<section class="mosaic-header"><div class="eyebrow">EL TALLER DE ELARA</div><h1>La imagen perdida</h1><p>Elara quiere recuperar la antigua imagen de la estación. Cuatro placas de cerámica se confundieron con los objetos de la vitrina.</p></section>${!s.begun?`<div class="mosaic-preview">${mosaicPicture()}</div><button class="btn" data-action="mosaic-start">Examinar la vitrina</button>`:s.solved?`<div class="mosaic-preview restored">${mosaicPicture()}</div><div class="carillon-success"><strong>La estación vuelve a tener su imagen.</strong><p>+45 monedas. El cuadro está expuesto en el archivo.</p><button class="btn" data-action="mosaic-archive">Ver cuadro en el archivo</button></div>`:s.found.length<4?`<section class="mosaic-instructions"><h2>Las cuatro marcas del reverso</h2><p>Busca las formas correspondientes entre los objetos. No hay límite de intentos.</p><div class="mosaic-targets">${MOSAIC_TARGETS.map(id=>`<div class="${s.found.includes(id)?'found':''}" aria-label="${mosaicNames[id]} ${s.found.includes(id)?'encontrada':'por encontrar'}">${mosaicIcon(id,true)}<strong>${s.found.includes(id)?'✓':mosaicNames[id]}</strong></div>`).join('')}</div></section><div class="mosaic-cabinet" aria-label="Vitrina de objetos">${MOSAIC_OBJECTS.map((id,i)=>`<button class="mosaic-object ${s.found.includes(id)?'taken':''} ${mosaicHint===id?'hinted':''}" style="--tilt:${[-9,7,-4,2,5,-12,4,8,-3,6,-5,2][i]}deg" data-action="mosaic-find" data-id="${id}" aria-label="Examinar ${mosaicNames[id]}" ${s.found.includes(id)?'disabled':''}>${s.found.includes(id)?'<span aria-hidden="true">✓</span>':mosaicIcon(id)}</button>`).join('')}</div><button class="btn ghost" data-action="mosaic-hint">Pedir una pista</button>`:`<section class="mosaic-instructions"><h2>Reconstruye la estación</h2><p>Selecciona dos placas para intercambiarlas. Une las vías, los tejados y las montañas; las cuatro piezas forman una sola imagen.</p></section><div class="mosaic-puzzle">${s.order.map((id,i)=>`<button class="mosaic-piece ${mosaicSelected===i?'selected':''}" data-action="mosaic-swap" data-slot="${i}" aria-pressed="${mosaicSelected===i}" aria-label="Placa ${mosaicNames[id]}, posición ${i+1}">${mosaicPicture(id)}</button>`).join('')}</div><button class="btn" data-action="mosaic-solve">Comprobar el cuadro</button>`}<button class="btn ghost" data-route="village">Volver a las calles</button>`;
}

function lensIcon(){return '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="#cbdac1" stroke="currentColor" stroke-width="2.5"/><path d="m18 18 9 9" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M7 10q2-4 5-4" stroke="#fff4d1" stroke-width="2" fill="none"/></svg>';}
function clockEvidence(value){const [h,m]=value.split(':').map(Number);return `<svg viewBox="0 0 140 100" aria-hidden="true"><circle cx="70" cy="50" r="45" fill="#a17c4d" stroke="#6b5239" stroke-width="3"/><circle cx="70" cy="50" r="38" fill="#f3e5b9"/>${Array.from({length:12},(_,i)=>`<path d="M70 16v5" stroke="#7b6849" stroke-width="2" transform="rotate(${i*30} 70 50)"/>`).join('')}<path d="M70 50V25" transform="rotate(${h%12*30+m*.5} 70 50)" stroke="#4d5e51" stroke-width="5" stroke-linecap="round"/><path d="M70 50V17" transform="rotate(${m*6} 70 50)" stroke="#4d5e51" stroke-width="3" stroke-linecap="round"/><circle cx="70" cy="50" r="3" fill="#a37b4c"/></svg>`;}
function traceEvidence(value){
 const patterns={
 'polen de lavanda':['#9974ad','dots'],'harina fina':['#eee8d2','powder'],'barro rojizo':['#a86549','blot'],'pintura azul':['#658caa','blot'],'hilo dorado':['#c49d4d','thread'],'serrín de roble':['#b48b55','chips'],'ceniza de chimenea':['#77716a','powder'],'tiza blanca':['#efede1','chips'],'hojas de helecho':['#6e9665','fern'],'purpurina plateada':['#bbc3c9','spark'],'cera de vela':['#d0b779','blot'],'arena húmeda':['#a69b78','dots']};
 const [color,type]=patterns[value]||['#b7a587','dots'];
 let detail='';
 if(type==='thread')detail='<path d="M37 73Q22 34 63 42T87 66Q109 83 105 40M52 79Q78 94 102 66" fill="none" stroke="'+color+'" stroke-width="4" stroke-linecap="round"/>';
 else if(type==='fern')detail='<g stroke="'+color+'" stroke-width="3" fill="none"><path d="M44 76 100 24"/>'+Array.from({length:6},(_,i)=>`<path d="M${49+i*8} ${72-i*7}q-18-8-16-16m16 16q17 3 19-9"/>`).join('')+'</g>';
 else if(type==='blot')detail='<path d="M35 57Q21 39 44 31 64 25 80 37 104 25 113 48T96 75Q78 84 60 70 38 78 35 57Z" fill="'+color+'" stroke="#8a765c" stroke-width="1"/>';
 else detail=Array.from({length:type==='powder'?42:22},(_,i)=>{const x=37+i*17%67,y=30+i*23%42;return type==='spark'? `<path d="M${x-4} ${y}h8m-4-4v8" stroke="${color}" stroke-width="2"/>`:type==='chips'?`<path d="M${x} ${y}l7 2-4 5Z" fill="${color}"/>`:`<circle cx="${x}" cy="${y}" r="${type==='powder'?2:2+i%3}" fill="${color}" opacity=".95"/>`;}).join('');
 return `<svg viewBox="0 0 140 100" aria-hidden="true"><ellipse cx="70" cy="51" rx="63" ry="43" fill="#bbbc9b" stroke="#65796b" stroke-width="2"/><ellipse cx="70" cy="50" rx="56" ry="36" fill="#decdb0" stroke="#8b9178"/>${detail}<path d="M23 29q18-17 42-15" stroke="#fff3d4" stroke-width="3" fill="none"/></svg>`;
}
function observationArt(f,seen){
 if(seen&&f.kind==='time')return clockEvidence(f.value);
 if(seen&&f.kind==='trace')return traceEvidence(f.value);
 if(seen&&f.kind==='location')return placeArt(f.value,true);
 if(f.kind==='source')return '<svg viewBox="0 0 140 100" aria-hidden="true"><rect x="17" y="12" width="106" height="76" rx="5" fill="#d9c69b" stroke="#806544" stroke-width="3"/><path d="M28 25h84M28 35h66M28 45h53M28 55h45" stroke="#9e8459" stroke-width="3"/><circle cx="101" cy="70" r="17" fill="#a15f4f" stroke="#794737" stroke-width="2"/><path d="m91 70 7 6 12-15" stroke="#ecc896" fill="none" stroke-width="3"/></svg>';
 if(seen&&f.kind==='access'){
 const key=f.value.startsWith('llave');
 return key?'<svg viewBox="0 0 140 100" aria-hidden="true"><g transform="rotate(-18 70 50)" fill="#c7a361" stroke="#765c39" stroke-width="3"><circle cx="39" cy="48" r="23"/><circle cx="39" cy="48" r="9" fill="#e1cf9f"/><path d="M57 39h65v19h-11v16h-13V58H85v9H73v-9H57Z"/></g></svg>':'<svg viewBox="0 0 140 100" aria-hidden="true"><rect x="13" y="18" width="114" height="64" rx="5" fill="#9caf9c" stroke="#526f5f" stroke-width="3"/><path d="M20 31h100M52 44h63m-63 10h52m-63 10h43" stroke="#6c8a77" stroke-width="3"/><circle cx="36" cy="54" r="11" fill="#d9cba1"/></svg>';
 }
 // Generic report art for fields where physical shape is not supplied by the report.
 return '<svg viewBox="0 0 140 100" aria-hidden="true"><g transform="rotate(-5 70 50)"><rect x="27" y="8" width="86" height="84" fill="#f0dfb5" stroke="#967a50" stroke-width="2"/><path d="M37 22h66m-66 10h56m-56 10h66m-66 26h66m-66 10h48" stroke="#b19b73" stroke-width="3"/><rect x="34" y="46" width="72" height="14" fill="#d1ad66" opacity=".65"/></g></svg>';
}
function inspectionVisual(cl){
 const fields=observationFields(cl).filter(f=>['time','trace','access','location'].includes(f.kind));
 if(!fields.length)return '<div class="inspection-art">'+clueIllustration(cl)+'</div>';
 return '<div class="observed-strip inspection-primary">'+fields.map(f=>'<div>'+observationArt(f,true)+'<span>'+esc(f.value)+'</span></div>').join('')+'</div>';
}
function openObservation(id,focused=''){
 const ac=activeCase(),cl=ac?.caseData?.clues.find(c=>c.id===id);if(!cl)return;
 if(ac.revealed.includes(id)){inspectClue(id);return;}if(ac.solved)return;
 const i=ac.caseData.clues.indexOf(cl),fields=observationFields(cl),seen=normalizeObservations(ac)[id]||[],ready=observationReady(ac,id);
 modalRoot.innerHTML=`<div class="modal-backdrop"><div class="modal observation-modal" role="dialog" aria-modal="true" aria-label="Examinar sobre ${i+1} con lupa"><div class="modal-title-row"><div><div class="eyebrow">MESA DE OBSERVACIÓN · SOBRE ${i+1}</div><h2>Los detalles importan</h2></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><p class="observation-intro">Acerca la lupa a cada pieza del informe. Los fragmentos conservan las palabras exactas de la prueba.</p><div class="observation-workbench"><div class="observation-number">EXP. ${String(i+1).padStart(2,'0')} · ${seen.length}/${fields.length}</div><div class="observation-pieces">${fields.map((f,j)=>{const done=seen.includes(f.id);return `<button class="observation-piece ${done?'observed':''} ${focused===f.id?'lens-active':''}" data-action="observation-field" data-id="${esc(id)}" data-field="${esc(f.id)}" aria-label="${done?'Examinado: '+esc(f.value):f.kind==='source'?'Examinar sello de la fuente':'Enfocar detalle '+(j+1)}" ${done?'disabled':''}><span class="observation-figure">${observationArt(f,done)}${done?'':'<span class="lens-glass">'+lensIcon()+'</span>'}</span><small>${f.kind==='source'?'SELLO DE PROCEDENCIA':'DETALLE '+(j+1)}</small><strong>${done?esc(f.value):'Por enfocar'}</strong></button>`;}).join('')}</div><div class="observation-meter"><span style="width:${100*seen.length/fields.length}%"></span></div></div><p class="small">Los dibujos son esquemáticos; sólo las palabras del informe constituyen prueba. Un extracto aislado puede perder contexto.</p><button class="btn" data-action="observation-file" data-id="${esc(id)}" ${ready?'':'disabled'}>Archivar el informe completo</button><button class="btn ghost" data-action="observation-read" data-id="${esc(id)}">Leer informe directamente</button></div></div>`;
}

let paperDate=dateKeyLocal(),paperMode='objects',sequenceSelected=null;
const PAPER_COL={roja:'#b46552',verde:'#6e8970',azul:'#668ba7',dorada:'#c5a354'},PAPER_SYM={sun:'Sol',moon:'Luna',leaf:'Hoja',star:'Estrella'};
function newspaperArt(){return '<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M12 9h80v67H12Z" fill="#b9a17a" stroke="#7d6648" stroke-width="2"/><rect x="20" y="5" width="91" height="74" transform="rotate(-5 66 44)" fill="#f3e5be" stroke="#88724f" stroke-width="2"/><g transform="rotate(-5 66 44)" stroke="#a08b65" stroke-width="2"><path d="M29 15h73M29 26h73M29 37h30m-30 8h30m-30 8h30m-30 8h30M66 62h36m-36 8h36"/><rect x="66" y="33" width="36" height="23" fill="#8ca38a"/><path d="M69 51l14-12 17 12" fill="#d9c5a0"/><path d="M30 19h70" stroke="#596c5c" stroke-width="4"/></g></svg>';}
function newspaperCover(){const today=dateKeyLocal(),g=generateNewspaper(today),s=newspaperState(save,today);return `<button class="paper-cover" data-route="newspaper"><span>${newspaperArt()}</span><div><small>GACETA DE BRAMBLEWICK · ${s.solved&&sequenceState(save,today).solved?'EDICIÓN COMPLETA':'EDICIÓN DE HOY'}</small><strong>El misterio del periódico</strong><em>${esc(g.theme.title)} · dos misterios diarios</em></div><i>›</i></button>`;}
function paperCardArt(theme,card){
 const col=PAPER_COL[card.color],sym=carillonSymbol(card.symbol,70,42,.90);
 const shape=theme.id==='post'? `<path d="M18 28l52-18 52 18v53L70 96 18 80Z" fill="#caa16b" stroke="#80633e" stroke-width="2"/><path d="M18 28l52 16 52-16M70 44v52" stroke="#97764b" fill="none" stroke-width="2"/><path d="M57 15l16-5 1 32v53l-12-3V41L18 28l15-5 37 12" fill="${col}" stroke="#66553d" stroke-width="1"/><rect x="51" y="30" width="38" height="28" fill="#ece0bb" stroke="#8f7752"/>`:theme.id==='station'?`<rect x="16" y="28" width="108" height="60" rx="8" fill="#ae8758" stroke="#654b35" stroke-width="3"/><path d="M51 27v-10q19-15 38 0v10" stroke="#735638" fill="none" stroke-width="7"/><path d="M37 29v59m67-59v59" stroke="${col}" stroke-width="10"/><path d="M17 40h107M17 77h107" stroke="#d3b080" stroke-width="2"/><rect x="51" y="30" width="38" height="28" fill="#ece0bb" stroke="#8f7752"/>`:`<ellipse cx="70" cy="61" rx="58" ry="30" fill="#9d8059" stroke="#7a6244" stroke-width="2"/><ellipse cx="70" cy="56" rx="54" ry="27" fill="${col}" stroke="#78694c" stroke-width="2"/><path d="M30 56h80M70 30v52" stroke="#f4e3b2" stroke-opacity=".42" stroke-width="2"/><ellipse cx="96" cy="56" rx="13" ry="11" fill="#f6e5ba" stroke="#947f54"/><path d="M109 54q8 0 5 5h-5" fill="none" stroke="#947f54" stroke-width="2"/><rect x="51" y="30" width="38" height="28" fill="#ece0bb" stroke="#8f7752"/>`;
 return `<svg viewBox="0 0 140 104" aria-hidden="true"><ellipse cx="70" cy="92" rx="60" ry="8" fill="#5b452c" opacity=".17"/>${shape}${sym}</svg>`;
}
function paperColorLabel(theme,colour){return theme.id==='cafe'?({roja:'rojo',dorada:'dorado'}[colour]||colour):colour;}
function paperClueText(g,c){
 if(c.key==='symbol')return g.theme.fields[0]+': '+PAPER_SYM[c.value]+'.';
 if(c.key==='color')return g.theme.fields[1]+': '+(c.op==='neq'?'no es ':'es ')+paperColorLabel(g.theme,c.value)+'.';
 return g.theme.fields[2]+': '+(c.op==='before'?'antes de ':c.op==='after'?'después de ':'a las ')+c.value+'.';
}
function paperClueArt(c){
 if(c.key==='symbol')return `<svg viewBox="0 0 120 80" aria-hidden="true"><rect x="19" y="11" width="82" height="58" fill="#ead6a8" stroke="#a58a56" stroke-width="2"/>${carillonSymbol(c.value,60,40,1.45)}</svg>`;
 if(c.key==='color')return `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M16 21q44 35 88 0v37Q60 23 16 58Z" fill="${PAPER_COL[c.value]}" stroke="#77593f" stroke-width="2"/>${c.op==='neq'?'<circle cx="60" cy="40" r="30" fill="none" stroke="#8c4639" stroke-width="5"/><path d="M39 19 81 61" stroke="#8c4639" stroke-width="5"/>':''}</svg>`;
 return clockEvidence(c.value);
}
function newspaperHeader(){
 const today=dateKeyLocal(),solvedCount=Object.values(save.newspaper||{}).filter(x=>x.solved).length;
 return `<header class="gazette-mast"><div class="gazette-top"><small>EDICIÓN LOCAL</small><span>${esc(dateLabel(paperDate))}</span></div><h1>La Gaceta</h1><p>DE BRAMBLEWICK · MISTERIOS COTIDIANOS</p><div class="gazette-date"><button data-action="paper-prev" aria-label="Edición anterior">‹</button><input id="paper-date" type="date" max="${today}" value="${paperDate}" aria-label="Fecha del periódico"><button data-action="paper-date" aria-label="Abrir fecha elegida">Abrir</button><button data-action="paper-next" aria-label="Edición siguiente" ${paperDate===today?'disabled':''}>›</button></div><div class="gazette-progress"><span>${solvedCount} objetos · ${Object.values(save.paperSequences||{}).filter(x=>x.solved).length} secuencias</span>${paperDate===today?'HOY':'<button data-action="paper-today">Volver a hoy</button>'}</div></header>`;
}
function newspaperModes(){const o=newspaperState(save,paperDate),q=sequenceState(save,paperDate);return `<nav class="gazette-modes" aria-label="Misterios de la edición"><button data-action="paper-mode" data-id="objects" aria-pressed="${paperMode==='objects'}"><span>${newspaperArt()}</span><strong>Objetos</strong><small>${o.solved?'Resuelto':'Cruzar indicios'}</small></button><button data-action="paper-mode" data-id="sequence" aria-pressed="${paperMode==='sequence'}"><span>${sequenceIcon()}</span><strong>Secuencia</strong><small>${q.solved?'Resuelto':'Reconstruir el orden'}</small></button></nav><button class="gazette-collection" data-route="collection">Ver mi colección de ediciones ›</button>`;}
function newspaperObjects(){
 const g=generateNewspaper(paperDate),s=newspaperState(save,paperDate);
 return `<article class="gazette-story"><div class="eyebrow">MISTERIO DE LA EDICIÓN</div><h2>${esc(g.theme.title)}</h2><p>${esc(g.theme.intro)} ${s.solved?esc(g.theme.ending):'Lee las tres pistas, tacha lo que no encaja y elige una ficha.'}</p>${s.solved?'<div class="gazette-stamp">RESUELTO · +12 MONEDAS UNA SOLA VEZ</div>':''}</article><section class="gazette-clues"><h3>Tres recortes <span>${s.seen.length}/3</span></h3><div class="gazette-clue-grid">${g.clues.map((c,i)=>{const seen=s.seen.includes(c.id);return `<button class="gazette-clipping ${seen?'opened':''}" data-action="paper-clue" data-id="${c.id}" aria-label="${seen?esc(paperClueText(g,c)):'Leer recorte '+(i+1)}" ${seen||s.solved?'disabled':''}>${seen?paperClueArt(c):'<svg viewBox="0 0 120 80" aria-hidden="true"><rect x="24" y="8" width="72" height="64" fill="#e1cea3" stroke="#a68a60" stroke-width="2"/><path d="M35 21h50m-50 13h44m-44 13h50m-50 13h36" stroke="#ad9368" stroke-width="3"/><circle cx="88" cy="60" r="11" fill="#a56450"/></svg>'}<small>${seen?esc(c.source):'RECORTE '+(i+1)}</small><strong>${seen?esc(paperClueText(g,c)):'Abrir y leer'}</strong></button>`;}).join('')}</div></section><section class="gazette-candidates"><h3>Las ocho fichas</h3><p>Selecciona una. Usa la X para tachar o recuperar las que descartes.</p><div class="gazette-grid">${g.cards.map(c=>{const out=s.excluded.includes(c.id),picked=s.chosen===c.id;return `<article class="gazette-card ${out?'excluded':''} ${picked?'picked':''}"><button class="gazette-pick" data-action="paper-card" data-id="${c.id}" aria-pressed="${picked}" aria-label="${esc(g.theme.object)} ${c.id}, ${PAPER_SYM[c.symbol]}, ${paperColorLabel(g.theme,c.color)}, ${c.time}" ${out||s.solved?'disabled':''}><span class="gazette-letter">${c.id}</span>${paperCardArt(g.theme,c)}<strong>${PAPER_SYM[c.symbol]} · ${paperColorLabel(g.theme,c.color)}</strong><small>${c.time}</small></button><button data-action="paper-exclude" data-id="${c.id}" aria-pressed="${out}" aria-label="${out?'Recuperar':'Tachar'} ficha ${c.id}" class="gazette-exclude" ${s.solved?'disabled':''}>${out?'↶ Recuperar':'× Tachar'}</button></article>`;}).join('')}</div></section>${s.solved?`<div class="gazette-result"><strong>Ficha ${s.chosen} confirmada.</strong><p>${esc(g.theme.ending)} Esta edición queda guardada en tu archivo.</p></div>`:`<button class="btn gazette-submit" data-action="paper-submit" ${s.seen.length!==3||!s.chosen?'disabled':''}>Comprobar ${s.chosen?'ficha '+s.chosen:'mi elección'}</button><p class="small">Sin penalizaciones ni rachas. Los casos grandes no se modifican.</p>`}`;
}
function renderNewspaper(){view.innerHTML=`<section class="gazette">${newspaperHeader()}${newspaperModes()}${paperMode==='sequence'?newspaperSequence():newspaperObjects()}</section><button class="btn ghost" data-route="home">Volver a la agencia</button>`;}


function sequenceIcon(){return '<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M15 70h90" stroke="#997a50" stroke-width="4"/><g fill="#e9d8ae" stroke="#9d8357" stroke-width="2"><rect x="7" y="12" width="30" height="48" transform="rotate(-8 22 35)"/><rect x="45" y="7" width="30" height="48"/><rect x="83" y="12" width="30" height="48" transform="rotate(8 98 35)"/></g><g font-family="Georgia" font-size="23" font-weight="bold" fill="#64806b" text-anchor="middle"><text x="22" y="43">1</text><text x="60" y="40">2</text><text x="98" y="43">3</text></g><path d="m36 70 7-5v10ZM74 70l7-5v10Z" fill="#a16850"/></svg>';}
function sequenceCardArt(g,id){const card=g.cards.find(c=>c.id===id);if(!card)return '';if(g.theme.id==='route')return villageFacade({id});if(g.theme.id==='visitors')return portrait({name:card.label});return mosaicIcon(id);}
function sequenceClueText(g,c){const name=id=>g.cards.find(x=>x.id===id)?.label||'';const a=name(c.a),b=name(c.b);return c.op==='at'?`${a}: posición ${c.pos+1}.`:c.op==='before'?`${a} está antes que ${b}.`:c.op==='next'?`${a} va justo antes que ${b}.`:c.op==='gap'?`Entre ${a} y ${b} hay exactamente una ficha; ${a} va antes.`:`${a} y ${b} no están juntos.`;}
function sequenceClueArt(g,c){
 if(c.op==='at')return `<div class="sequence-relation"><span>${sequenceCardArt(g,c.a)}</span><b>→</b><i>${c.pos+1}º</i></div>`;
 const mark=c.op==='before'?'→':c.op==='next'?'⇢':c.op==='gap'?'· 1 ·':'↔';
 return `<div class="sequence-relation"><span>${sequenceCardArt(g,c.a)}</span><b class="${c.op==='apart'?'separated':''}">${mark}</b><span>${sequenceCardArt(g,c.b)}</span></div>`;
}
function newspaperSequence(){
 const g=generateSequence(paperDate),s=sequenceState(save,paperDate);
 return `<article class="gazette-story"><div class="eyebrow">LA SECUENCIA DE LA EDICIÓN</div><h2>${esc(g.theme.title)}</h2><p>${esc(g.theme.intro)} ${s.solved?esc(g.theme.ending):'Examina los recortes y toca dos fichas para intercambiar su posición.'}</p>${s.solved?'<div class="gazette-stamp">RESUELTO · +15 MONEDAS UNA SOLA VEZ</div>':''}</article><section class="gazette-clues"><h3>Notas del orden <span>${s.seen.length}/${g.clues.length}</span></h3><div class="sequence-clue-grid">${g.clues.map((c,i)=>{const seen=s.seen.includes(c.id);return `<button class="sequence-clipping ${seen?'opened':''}" data-action="sequence-clue" data-id="${c.id}" aria-label="${seen?esc(sequenceClueText(g,c)):'Leer nota '+(i+1)}" ${seen?'disabled':''}>${seen?sequenceClueArt(g,c):sequenceIcon()}<small>NOTA ${i+1}</small><strong>${seen?esc(sequenceClueText(g,c)):'Abrir recorte'}</strong></button>`;}).join('')}</div></section><section class="sequence-board"><div class="sequence-head"><h3>${g.theme.id==='shelf'?'Posiciones de izquierda a derecha':'Del primero al último'}</h3><p>${s.solved?'Orden confirmado.':sequenceSelected===null?'Selecciona una ficha y luego otra para cambiarlas.':'Selecciona la ficha que ocupará su posición.'}</p></div><div class="sequence-line">${s.order.map((id,i)=>{const card=g.cards.find(c=>c.id===id);return `<button class="sequence-ticket ${sequenceSelected===i?'selected':''}" data-action="sequence-swap" data-slot="${i}" aria-label="Posición ${i+1}: ${esc(card.label)}" aria-pressed="${sequenceSelected===i}" ${s.solved?'disabled':''}><span class="sequence-position">${i+1}º</span><span class="sequence-art">${sequenceCardArt(g,id)}</span><strong>${esc(card.label)}</strong><small>${s.solved?'Confirmado':sequenceSelected===i?'Seleccionada':'Intercambiar'}</small></button>`;}).join('')}</div></section>${s.solved?`<div class="gazette-result"><strong>Secuencia reconstruida.</strong><p>${esc(g.theme.ending)} Queda guardada en esta edición.</p></div>`:`<div class="sequence-controls"><button class="btn ghost" data-action="sequence-reset">Restablecer orden</button><button class="btn" data-action="sequence-submit" ${s.seen.length!==g.clues.length?'disabled':''}>Comprobar secuencia</button></div><p class="small">No se pierde nada por equivocarse. Puedes consultar los recortes.</p>`}`;
}

let collectionMonthKey=dateKeyLocal().slice(0,7),collectionFilter='all',collectionPage=0;
function archiveVolumeArt(volumes){return `<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="7" y="12" width="106" height="77" rx="3" fill="#92704b" stroke="#674d36" stroke-width="4"/><rect x="14" y="19" width="92" height="63" fill="#c19e70" stroke="#745a3d" stroke-width="2"/><path d="M12 82h96" stroke="#5d4834" stroke-width="4"/>${Array.from({length:Math.max(1,volumes)},(_,i)=>{const x=21+i*20,empty=volumes===0;return `<rect x="${x}" y="${29-i%2*4}" width="18" height="${49+i%2*4}" rx="2" fill="${empty?'#c3ab80':['#6a8571','#95634d','#b99b63','#6b7b87'][i]}" stroke="#69543a" stroke-width="2"/><path d="M${x+4} 38h10m-10 5h10M${x+5} 70h8" stroke="#ead7ad" stroke-width="2"/>`;}).join('')}</svg>`;}
function officeArchiveArt(){const s=collectionSummary(save);return `<g transform="translate(568 10)"><rect x="0" y="0" width="66" height="88" rx="2" fill="#9d7951" stroke="#6b5239" stroke-width="3"/><rect x="5" y="6" width="56" height="65" fill="#b79a71" stroke="#72583c" stroke-width="2"/><path d="M4 71h58v6H4z" fill="#756047"/>${Array.from({length:Math.max(1,s.volumes)},(_,i)=>`<rect x="${10+i*12}" y="${19-i%2*5}" width="10" height="${49+i%2*5}" rx="1" fill="${s.volumes===0?'#d8c49b':['#6a8571','#95634d','#b99b63','#6b7b87'][i]}" stroke="#6c563d" stroke-width="1.5"/><path d="M${12+i*12} 28h6m-6 6h6" stroke="#e9d7af" stroke-width="2"/>`).join('')}<rect x="17" y="79" width="32" height="5" fill="#d2bd8e"/></g>`;}
function collectionCover(){const s=collectionSummary(save);return `<button class="collection-cover" data-route="collection"><span>${archiveVolumeArt(s.volumes)}</span><div><small>MI AGENCIA · ${s.days} ${s.days===1?'EDICIÓN':'EDICIONES'} CON SOLUCIÓN</small><strong>El archivador de Bramblewick</strong><em>Recortes, recuerdos y ediciones pasadas.</em></div><i>›</i></button>`;}
function collectionMemoryArt(m){return m.kind==='errand'?errandArt(ERRANDS.find(e=>e.id===m.id)):m.kind==='carillon'?carillonArt(m.done):m.kind==='mosaic'?mosaicPicture():m.kind==='festival'?festivalArt():railwayArt();}
function renderCollection(){
 const s=collectionSummary(save),today=dateKeyLocal(),rows=collectionMonth(save,collectionMonthKey,collectionFilter,today),pages=Math.max(1,Math.ceil(rows.length/8)),mem=collectionMemories(save),done=mem.filter(m=>m.done).length;collectionPage=Math.min(collectionPage,pages-1);
 const monthText=new Intl.DateTimeFormat('es-ES',{month:'long',year:'numeric'}).format(new Date(collectionMonthKey+'-01T12:00:00'));
 view.innerHTML=`<section class="collection-heading"><span>${archiveVolumeArt(s.volumes)}</span><div><div class="eyebrow">MI AGENCIA</div><h1>El archivador de Bramblewick</h1><p>Lo que resuelves se queda en el despacho. No hay rachas ni prisa.</p></div></section><section class="collection-progress"><div class="collection-stats"><div><strong>${s.objects}</strong><small>Objetos</small></div><div><strong>${s.sequences}</strong><small>Secuencias</small></div><div><strong>${s.complete}</strong><small>Ediciones completas</small></div></div><div class="collection-milestones">${[1,3,7,15].map((n,i)=>`<div class="${s.days>=n?'unlocked':''}"><span>${archiveVolumeArt(s.days>=n?i+1:0)}</span><strong>${n}</strong><small>${s.days>=n?'Volumen en el despacho':'Ediciones con solución'}</small></div>`).join('')}</div><p>${s.next?'Próximo volumen: '+s.next+' fechas distintas con al menos un reto resuelto ('+s.days+'/'+s.next+').':'La colección ya ocupa los cuatro volúmenes del despacho.'}</p></section><section class="collection-editions"><div class="collection-month"><button data-action="collection-prev-month" aria-label="Mes anterior">‹</button><h2>${esc(monthText)}</h2><button data-action="collection-next-month" aria-label="Mes siguiente" ${collectionMonthKey===today.slice(0,7)?'disabled':''}>›</button></div><div class="collection-month-input"><input id="collection-month" type="month" value="${collectionMonthKey}" max="${today.slice(0,7)}" aria-label="Mes de la colección"><button data-action="collection-month">Abrir mes</button></div><div class="collection-filters">${[['all','Todas'],['solved','Con solución'],['complete','Completas'],['pending','Pendientes']].map(([k,label])=>`<button data-action="collection-filter" data-id="${k}" aria-pressed="${collectionFilter===k}">${label}</button>`).join('')}</div><div class="collection-edition-grid">${rows.slice(collectionPage*8,collectionPage*8+8).map(row=>{const p=generateNewspaper(row.date),q=generateSequence(row.date);return `<article class="collection-edition ${row.status}"><div class="edition-cover"><span>${newspaperArt()}</span><div><strong>${esc(dateLabel(row.date))}</strong><small>${row.status==='complete'?'Edición completa':row.status==='partial'?'Una solución':'Por resolver'}</small></div></div><button data-action="collection-edition" data-date="${row.date}" data-mode="objects"><i class="${row.objects?'done':''}">${row.objects?'✓':'○'}</i><span>${esc(p.theme.title)}</span><b>›</b></button><button data-action="collection-edition" data-date="${row.date}" data-mode="sequence"><i class="${row.sequences?'done':''}">${row.sequences?'✓':'○'}</i><span>${esc(q.theme.title)}</span><b>›</b></button></article>`;}).join('')||'<p class="collection-empty">No hay ediciones que coincidan con este filtro.</p>'}</div><div class="collection-pages"><button data-action="collection-page" data-delta="-1" ${collectionPage===0?'disabled':''}>‹ Anterior</button><span>${collectionPage+1}/${pages}</span><button data-action="collection-page" data-delta="1" ${collectionPage>=pages-1?'disabled':''}>Siguiente ›</button></div></section><section class="collection-memory"><div class="section-title"><h2>Los recuerdos del pueblo</h2><p>${done}/${mem.length}</p></div><p>Los momentos que has compartido con sus habitantes. Puedes visitarlos de nuevo.</p><div class="collection-memory-grid">${mem.map(m=>`<button class="memory-card ${m.done?'earned':''}" data-action="collection-memory" data-id="${m.id}"><span>${collectionMemoryArt(m)}</span><div><small>${m.done?'RECUERDO GUARDADO':'POR DESCUBRIR'}</small><strong>${esc(m.title)}</strong><em>${m.done?'Volver a visitar':esc(m.hint)}</em></div></button>`).join('')}</div></section><button class="btn ghost" data-route="office">Volver al despacho</button>`;
}

function stationInterior(stage){
 return `<svg class="village-room-art station-scene" viewBox="0 0 640 315" role="img" aria-label="Andén ilustrado de Bramblewick ${stage===2?'con tren histórico':'en preparación'}"><rect width="640" height="315" fill="#b9cbb8"/><path d="M0 94 93 47 188 85 289 33 397 92 485 53 640 90v80H0Z" fill="#90aa93"/><path d="M0 121Q130 94 253 123T640 112v95H0Z" fill="#6e937b"/><rect y="173" width="640" height="142" fill="#c1b18d"/><path d="M0 215h640M0 229h640" stroke="#76634a" stroke-width="4"/>${Array.from({length:18},(_,i)=>`<path d="M${i*38} 211v22" stroke="#957858" stroke-width="5"/>`).join('')}<path d="M0 236h640v79H0Z" fill="#d9c9a0"/><path d="M0 256h640m-640 25h640m-640 24h640" stroke="#b09a78" stroke-width="1.5"/><path d="M0 239h640" stroke="#e9daba" stroke-width="6"/><path d="M0 170h640v34H0Z" fill="#cdbb92"/><g stroke="#b09a77" stroke-width="1.5"><path d="M0 185h640M50 170l-12 34m82-34-12 34m82-34-12 34m82-34-12 34m82-34-12 34m82-34-12 34m82-34-12 34m82-34-12 34"/></g><rect x="14" y="46" width="282" height="127" fill="#d3b38b" stroke="#84694b" stroke-width="3"/><path d="M0 49 151 12 312 49Z" fill="#966b5d" stroke="#735346" stroke-width="3"/><rect x="30" y="70" width="95" height="75" fill="#8f7859" stroke="#6b563d" stroke-width="3"/><rect x="37" y="77" width="81" height="59" fill="#d3cd9c"/><path d="M77 77v59M37 106h81" stroke="#8e7554" stroke-width="4"/><rect x="145" y="82" width="76" height="91" fill="#6e8776" stroke="#566a59" stroke-width="3"/><rect x="232" y="73" width="46" height="61" fill="#d5bc8a" stroke="#8c7351" stroke-width="3"/><path d="M238 82h34m-34 10h29m-29 10h34m-34 10h22" stroke="#ad9568" stroke-width="2"/><rect x="87" y="25" width="128" height="22" rx="1" fill="#4a6758" stroke="#6e573c" stroke-width="2"/><text x="151" y="40" font-family="Georgia" font-size="12" font-weight="bold" text-anchor="middle" fill="#f3e7c7">BRAMBLEWICK</text><circle cx="185" cy="65" r="20" fill="#a48350" stroke="#70573f" stroke-width="3"/><circle cx="185" cy="65" r="15" fill="#f3dfb0"/><path d="M185 55v10l8 5" stroke="#65563f" stroke-width="2.5" fill="none"/><path d="M300 52h340v13H300Z" fill="#8c7357" stroke="#71563f" stroke-width="2"/><path d="M316 65v109m282-109v109" stroke="#84684b" stroke-width="9"/><path d="M300 51 324 25h292l24 26Z" fill="#718a79" stroke="#536c5c" stroke-width="3"/><path d="M385 164v-33h69v33m-69-27h69m-69 12h69" stroke="#806244" stroke-width="5" fill="#ad8c62"/><path d="M520 144v-32h42v32" fill="#c49b60" stroke="#886b48" stroke-width="3"/><path d="M533 112v-8h14v8" stroke="#886b48" stroke-width="3" fill="none"/>${stage===2?`<g class="station-train" transform="translate(307 100)"><rect x="0" y="29" width="132" height="70" rx="3" fill="#476f62" stroke="#354d44" stroke-width="3"/><rect x="14" y="41" width="35" height="27" fill="#c9d4b0" stroke="#7e8f74"/><rect x="67" y="41" width="35" height="27" fill="#c9d4b0" stroke="#7e8f74"/><path d="M3 80h126" stroke="#d4ae6e" stroke-width="4"/><rect x="130" y="33" width="108" height="67" rx="13" fill="#4d6c61" stroke="#344c44" stroke-width="3"/><rect x="143" y="4" width="45" height="71" fill="#577c68" stroke="#344c44" stroke-width="3"/><rect x="150" y="13" width="30" height="30" fill="#cad4ae"/><path d="M136 6h59l-5-8h-50Z" fill="#a5684c" stroke="#704e3e" stroke-width="2"/><path d="M210 35V9h17v26" fill="#615b4b" stroke="#443e35" stroke-width="3"/><rect x="240" y="74" width="30" height="18" fill="#a9694d" stroke="#6d5140"/>${[22,108,155,220].map(x=>`<circle cx="${x}" cy="101" r="15" fill="#625748" stroke="#51433a" stroke-width="3"/><circle cx="${x}" cy="101" r="7" fill="#ad946d"/>`).join('')}<g class="station-steam" fill="#f2edda" opacity=".8"><circle cx="220" cy="-3" r="10"/><circle cx="233" cy="-18" r="13"/><circle cx="249" cy="-30" r="16"/></g></g><path d="M505 66v21m-9 0q1-12 9-12t9 12l5 4h-28Z" fill="#cba366" stroke="#8b6a43" stroke-width="2"/>`:stage===1?'<g fill="#e2cfa0" stroke="#967a50" stroke-width="2"><rect x="329" y="116" width="111" height="45"/><path d="M340 128l25 16 24-18 40 19" fill="none" stroke="#789279" stroke-width="3"/><rect x="470" y="126" width="42" height="33"/><path d="M480 137h20m-20 8h18" stroke="#9e845c"/></g>':'<g fill="#a98a60" stroke="#735b3d" stroke-width="3"><rect x="332" y="137" width="51" height="30"/><rect x="375" y="127" width="54" height="40"/><path d="M332 137l51 30m-51 0 51-30m-8-10 54 40m-54 0 54-40" stroke="#c3a576"/></g>'}<rect width="640" height="315" class="village-night-shade" fill="#354661" pointer-events="none"/></svg>`;
}

render();

