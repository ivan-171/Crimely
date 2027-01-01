export const GAME_VERSION = '4.1.1';
export const SAVE_KEY = 'bramblewick_mysteries_save_v1';
const CASE_SEED_VERSION = '1.0.0';

export function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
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

export function getDecorCatalog() { return DECOR.map(x => ({...x})); }

// The resident journal is intentionally separate from procedural clue generation.
export const TOWN_RESIDENTS = [
  {name:'Mabel Kettle',role:'regenta el Café Bellota',home:'Café Bellota',bio:'Prepara té para media calle y escucha historias de la otra mitad.',friends:['Arlo Tern','Elara Wick'],lines:['He preparado una mezcla de bergamota. La mañana parece otra cuando huele a té.','Hoy he dejado la mesa junto a la ventana libre. Es mi favorita para leer.','La panadería ha traído bollos de miel. Arlo casi llega tarde por probarlos.']},
  {name:'Arlo Tern',role:'reparte la correspondencia',home:'Estación',bio:'Conoce las callejuelas y sus buzones mejor que cualquier mapa.',friends:['Mabel Kettle','Jasper Rooke'],lines:['Las cartas llegaron puntuales. Los trenes, en cambio, tienen sus propios misterios.','Hay un gato esperando cada tarde en la misma esquina de la plaza.','Jasper ha arreglado mi reloj; por fin sé cuándo empieza la ruta.']},
  {name:'Elara Wick',role:'conserva el archivo histórico',home:'Archivo Municipal',bio:'Ordena las historias del pueblo, desde mapas antiguos hasta cartas olvidadas.',friends:['Mabel Kettle','Briar Huxley'],lines:['He encontrado un plano viejo del pueblo. La plaza solía ser un huerto.','El archivo está tranquilo; es un día perfecto para leer al lado de la ventana.','Briar me ha traído una flor seca para el libro de registros.']},
  {name:'Briar Huxley',role:'cuida el Jardín de Invierno',home:'Jardín de Invierno',bio:'Recuerda el nombre de cada planta, incluso las que nadie mira.',friends:['Elara Wick','Jasper Rooke'],lines:['Las camelias tardan en abrir, pero la espera merece la pena.','Esta mañana ha aparecido un petirrojo en el sendero del invernadero.','He llevado unas ramitas al archivo; espero que Elara las encuentre bonitas.']},
  {name:'Nora Vale',role:'cuida la estación',home:'Estación de Bramblewick',bio:'Conserva los billetes antiguos y prepara el andén para su nueva vida.',friends:['Arlo Tern','Tobias Reed'],lines:['Me gusta llegar antes que nadie, cuando el andén todavía está en silencio.','He pulido la campana y ordenado el mostrador. No hay motivo para tener prisa.','El reloj de la estación tiene más historias que muchos libros.']},
  {name:'Tobias Reed',role:'encuaderna libros de viaje',home:'Estación de Bramblewick',bio:'Repara cuadernos junto a las vías y visita a Elara para aprender de los mapas antiguos.',friends:['Elara Wick','Nora Vale'],lines:['Un cuaderno gastado suele contar una historia mejor que uno nuevo.','Elara me presta papeles antiguos para practicar la encuadernación.','He guardado un cuaderno para quien quiera anotar sus viajes.']},
  {name:'Jasper Rooke',role:'repara relojes y objetos curiosos',home:'Taller del Relojero',bio:'Le encantan los mecanismos complicados y las conversaciones sencillas.',friends:['Arlo Tern','Briar Huxley'],lines:['El reloj de la plaza vuelve a ir a la hora. De momento.','Hay un reloj de bolsillo en el taller que necesita paciencia, no piezas.','Arlo ha pasado a recoger la correspondencia y me ha contado que el tren iba tarde.']}
];
export function residentKey(s){return JSON.stringify([String(s.name),String(s.role)]);}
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
export function residentRoster(save){
  const journal=save.residentJournal||{entries:[]};
  const fixed=TOWN_RESIDENTS.map(x=>({...freshResident(x),...journal.entries.find(e=>e.key===residentKey(x)),...x,fixed:true}));
  const known=journal.entries.filter(e=>!fixed.some(x=>x.key===e.key)).map(e=>({...e,fixed:false}));
  return [...fixed,...known];
}
export function recordResidentCase(save,ac,date=dateKeyLocal()){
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
export function meetResident(save,key,date=dateKeyLocal()){
  const r=residentRoster(save).find(e=>e.key===key);
  if(!r)return false;
  const j=save.residentJournal||(save.residentJournal={entries:[],seenCases:[]});
  const e=j.entries.find(x=>x.key===key)||freshResident(r);
  if(e.lastMeeting===date)return false;
  e.meetings++;e.lastMeeting=date;
  j.entries=[e,...j.entries.filter(x=>x.key!==key)].slice(0,RESIDENT_LIMIT);
  return true;
}
export function dailyVisitor(save,date=dateKeyLocal()){
  const roster=residentRoster(save);
  // Fixed town cast means the visitor is stable throughout the day; remembered people remain visitable.
  const pool=roster.filter(x=>x.fixed);
  return pool[hashString(date+'|bramblewick-visitor')%pool.length];
}
export function residentLine(r,date=dateKeyLocal()){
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
export function emptyBoard(){return {links:[],notes:[]};}
export function normalizeBoard(ac,raw=ac?.board){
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
// A read-only view of the player's own deductions. Deliberately excludes matches, solution and unrevealed clues.
export function boardOverview(ac){
 const board=normalizeBoard(ac),c=ac?.caseData;
 if(!c)return {people:[],reports:[]};
 const seen=new Set(ac.revealed||[]),reports=c.clues.filter(x=>seen.has(x.id)).map(x=>({id:x.id,number:c.clues.indexOf(x)+1,label:x.label}));
 const people=c.suspects.map(p=>{
  const links=board.links.filter(l=>l.person===p.id&&seen.has(l.clue)),counts={fits:0,conflicts:0,unsure:0};
  for(const l of links)counts[l.stance]++;
  return {id:p.id,counts,stances:Object.fromEntries(links.map(l=>[l.clue,l.stance]))};
 });
 return {people,reports};
}
export function setBoardLink(ac,person,clue,stance){
  if(!ac||ac.solved||!ac.caseData?.suspects.some(s=>s.id===person)||!ac.revealed?.includes(clue)||!ac.caseData.clues.some(c=>c.id===clue))return false;
  if(stance!==''&&!BOARD_STANCES.includes(stance))return false;
  const board=normalizeBoard(ac);
  board.links=board.links.filter(l=>l.person!==person||l.clue!==clue);
  if(stance)board.links.push({person,clue,stance});
  ac.board=board;return true;
}
export function setBoardNote(ac,person,text){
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
// Three independent authored mysteries. All names are existing fictional characters.
const MUSEUM_EPISODES=[
 {id:'museum-photo',campaign:'museum',number:1,briefingPerson:'Elara Wick',title:'La fotografía sin nombre',scene:'Museo Local',object:'una fotografía histórica',kind:'Desaparición',
 intro:'Elara prepara una exposición con recuerdos de los vecinos. En la vitrina donde estaba la fotografía de una antigua fiesta solo queda el soporte vacío.',
 stakes:'La fotografía pertenece a una familia del pueblo. No se puede inaugurar la exposición sin saber que está a salvo.',
 briefing:'Elara: «La familia nos prestó el original, no una copia. Necesito volver a ponerlo en su sitio sin arriesgarme a estropearlo.»',
 ending:'Tobias había visto que la luz directa calentaba el soporte. Puso la fotografía dentro de una funda de conservación y dejó un aviso que cayó bajo la mesa. Elara le agradece el cuidado y acuerdan registrar cada traslado. Mañana deben formalizar los préstamos.',
 crimeTime:'16:40',times:['15:50','16:15','16:40','17:10'],culprit:'tobias',
 method:'guardarla dentro de una funda de conservación',motive:'proteger la fotografía de la luz directa',
 methodOptions:['envolverla en papel de regalo','guardarla dentro de una funda de conservación','dejarla en el casillero de correos','cambiarla por una copia'],
 motiveOptions:['proteger la fotografía de la luz directa','ocultar un recuerdo familiar','reservarla para otra sala','impedir la exposición'],
 people:[
 ['tobias','Tobias Reed','carpeta de conservación','credencial de exposición','polvo de papel',2,'conoce las técnicas de conservación',['Archivo Municipal','Biblioteca','Museo Local','Biblioteca'],'Había varias vitrinas cerca de la ventana. Fui al museo a comprobar los soportes.'],
 ['nora','Nora Vale','bolsa de tela','credencial de exposición','tiza blanca',1,'ayuda a organizar las visitas',['Estación','Museo Local','Museo Local','Plaza del Reloj'],'Estaba recolocando los turnos de visita, junto a la entrada.'],
 ['elara','Elara Wick','carpeta de catálogo','llave de archivo','polvo de papel',2,'custodia las piezas prestadas',['Archivo Municipal','Archivo Municipal','Museo Local','Archivo Municipal'],'Repasé el catálogo junto a las vitrinas, pero la hoja de préstamos estaba en el archivo.'],
 ['arlo','Arlo Tern','sobres de cartón','credencial de exposición','polvo de papel',1,'reparte comunicaciones del museo',['Estación','Museo Local','Estación','Plaza del Reloj'],'Dejé correspondencia y volví a la estación antes de la hora del incidente.'],
 ['mabel','Mabel Kettle','cesta de bollos','llave del café','harina fina',1,'prepara la merienda de apertura',['Café Bellota','Panadería','Café Bellota','Museo Local'],'Estuve preparando la merienda hasta después de las cinco.']
 ],
 evidence:[
 ['scene','Registro de sala','La fotografía se retiró en **Museo Local** a las **16:40**. Un registro de entrada sitúa a tres personas en la sala entonces.','Registro de sala','route','Museo Local'],
 ['access','Armario de soportes','El armario donde se guardan los soportes se abrió con una **credencial de exposición**. No se usó la llave del archivo.','Registro del armario','access','credencial de exposición'],
 ['trace','Polvo de papel','En el paño que quedó sobre el soporte hay **polvo de papel** compatible con las tareas de tres vecinos.','Inspección del soporte','trace','polvo de papel'],
 ['theory-method','Salida de material','El registro de material anota la retirada de una **funda de conservación**. Las copias siguen en su sobre y no se movió ninguna bolsa de correos.','Registro de conservación','method'],
 ['theory-motive','Aviso caído','Una nota junto a la vitrina dice: **«La luz llega a la foto; la dejo protegida hasta ajustar la cortina.»** No tenía firma.','Nota recuperada','motive']
 ],
 explanation:'Presencia: Tobias, Nora y Elara. Credencial: Tobias, Nora y Arlo. Polvo de papel: Tobias, Elara y Arlo. Solo Tobias cumple las tres. El registro y el aviso aclaran método y motivo.'
 },
 {id:'museum-stamp',campaign:'museum',number:2,briefingPerson:'Elara Wick',title:'El sello del préstamo',scene:'Archivo Municipal',object:'el sello del ayuntamiento',kind:'Envío extraviado',
 intro:'La fotografía vuelve a estar a salvo. Elara revisa los formularios de préstamo, pero el sello municipal ha desaparecido de su cajón.',
 stakes:'Las familias esperan consultar la relación de piezas. Hay que devolver el sello al registro antes de que llegue la última familia.',
 briefing:'Elara: «El formulario original está intacto. No quiero que nadie estampe nada sin comprobar antes quién presta cada objeto.»',
 ending:'Nora llevó el sello a la mesa de registro para que cada familia pudiera revisar su ficha antes de la validación. No estampó documento alguno. Elara le señala que el sello debe regresar a su cajón, y juntos completan el registro. Ya pueden preparar el mapa de la última sala.',
 crimeTime:'17:20',times:['16:30','16:55','17:20','17:45'],culprit:'nora',
 method:'trasladar el sello a la mesa de registro',motive:'comprobar los nombres con las familias antes de validar',
 methodOptions:['guardarlo en un sobre de correo','trasladar el sello a la mesa de registro','llevarlo al taller','sustituirlo por una copia'],
 motiveOptions:['cobrar por una autorización','comprobar los nombres con las familias antes de validar','cancelar el préstamo','ocultar una página'],
 people:[
 ['nora','Nora Vale','libreta de visitas','credencial de registro','tinta verde',2,'organiza turnos y encuentros de vecinos',['Estación','Museo Local','Archivo Municipal','Estación'],'Las familias llegaron casi a la vez. Quería que revisaran sus fichas con tranquilidad.'],
 ['elara','Elara Wick','libro de actas','credencial de registro','tinta azul',2,'custodia el sello',['Archivo Municipal','Archivo Municipal','Archivo Municipal','Museo Local'],'Dejé el sello en su cajón antes de cotejar las piezas numeradas.'],
 ['tobias','Tobias Reed','carpeta de conservación','llave de biblioteca','tinta verde',1,'revisa que los embalajes tengan la ficha correcta',['Biblioteca','Biblioteca','Archivo Municipal','Biblioteca'],'Me acerqué al archivo para dejar unas etiquetas de conservación.'],
 ['arlo','Arlo Tern','bolsa de correspondencia','credencial de registro','tinta verde',1,'reparte formularios',['Estación','Archivo Municipal','Estación','Plaza del Reloj'],'Entregué los formularios y regresé a la estación.'],
 ['briar','Briar Huxley','cesta de flores','llave del vivero','polen de lavanda',1,'decora el museo',['Jardín de Invierno','Museo Local','Jardín de Invierno','Museo Local'],'Preparé los ramos; no necesitaba formularios.']
 ],
 evidence:[
 ['scene','Registro del archivo','A las **17:20** el sello salió del cajón de **Archivo Municipal**. Tres vecinos figuraban dentro.','Registro de sala','route','Archivo Municipal'],
 ['access','Cajón de registro','Para abrirlo se utilizó una **credencial de registro**. El cierre estaba intacto.','Registro del cajón','access','credencial de registro'],
 ['trace','Tinta de la libreta','Sobre el paño del cajón se encontró un rastro de **tinta verde**. Tres vecinos habían usado esa tinta.','Inspección del paño','trace','tinta verde'],
 ['theory-method','Recogida de material','La mesa de registro recibió el **sello original**. Ningún sello había salido por correo o hacia el taller y no había duplicados.','Registro de recepción','method'],
 ['theory-motive','Mensaje de turno','Un mensaje sin firma pide: **«Que cada familia pueda revisar su nombre antes de que validemos los papeles.»** No se pidió dinero ni se rechazó ningún préstamo.','Correspondencia de la exposición','motive']
 ],
 explanation:'Presencia: Nora, Elara y Tobias. Credencial: Nora, Elara y Arlo. Tinta verde: Nora, Tobias y Arlo. Solo Nora cumple las tres. Los otros dos informes distinguen el traslado y su propósito.'
 },
 {id:'museum-map',campaign:'museum',number:3,briefingPerson:'Elara Wick',title:'El mapa para todos',scene:'Museo Local',object:'un mapa antiguo',kind:'Intercambio',
 intro:'Los préstamos ya están registrados. Elara prepara el último paisaje de la exposición, pero el soporte del mapa antiguo tiene una reproducción distinta a la que había aprobado.',
 stakes:'La apertura es esta tarde. El original y las reproducciones deben estar localizados antes de recibir al público.',
 briefing:'Elara: «El mapa original debe quedar protegido. No me importa exponer una reproducción, pero tenemos que saber cuál es y dónde guardaron la otra.»',
 ending:'Briar había oído a unos vecinos mayores que apenas distinguían los nombres del mapa. Encargó una reproducción ampliada y cambió la de la vitrina sin avisar. Entrega la copia anterior y el original sigue protegido. La exposición abre con una reproducción accesible y una explicación de cada préstamo. El pueblo tiene ahora un lugar para recordar su historia.',
 crimeTime:'15:45',times:['15:00','15:20','15:45','16:20'],culprit:'briar',
 method:'sustituir la copia de exhibición por una reproducción ampliada',motive:'hacer legibles las etiquetas para los vecinos mayores',
 methodOptions:['cambiar el marco del mapa','sustituir la copia de exhibición por una reproducción ampliada','trasladar la vitrina entera','entregar el mapamundi a correos'],
 motiveOptions:['ocultar las marcas del mapa','hacer legibles las etiquetas para los vecinos mayores','vender la reproducción','cancelar la inauguración'],
 people:[
 ['briar','Briar Huxley','carpeta de ilustraciones','pase de montaje','tiza blanca',2,'ayuda a que la muestra se pueda leer',['Jardín de Invierno','Museo Local','Museo Local','Jardín de Invierno'],'Dos vecinos me comentaron que los nombres impresos eran demasiado pequeños.'],
 ['jasper','Jasper Rooke','estuche de herramientas','pase de montaje','virutas de madera',1,'instaló el soporte del mapa',['Taller del Relojero','Museo Local','Museo Local','Taller del Relojero'],'Ajusté el marco sin trasladar la vitrina. Estaba todo bien sujeto.'],
 ['elara','Elara Wick','ficha de catálogo','llave de archivo','tiza blanca',2,'custodia el original',['Archivo Municipal','Archivo Municipal','Museo Local','Archivo Municipal'],'Pasé al museo a comprobar la lista de piezas, no necesitaba el armario de montaje.'],
 ['nora','Nora Vale','libreta de visitas','pase de montaje','tiza blanca',1,'recibe a los visitantes',['Estación','Museo Local','Estación','Museo Local'],'Llevé el cartel de horarios y luego volví a la estación.'],
 ['tobias','Tobias Reed','carpeta de conservación','llave de biblioteca','polvo de papel',1,'protege el mapa original',['Biblioteca','Archivo Municipal','Biblioteca','Museo Local'],'El original permanece protegido con su funda en el archivo.']
 ],
 evidence:[
 ['scene','Registro de montaje','A las **15:45** se cambió la reproducción dentro de **Museo Local**. Tres personas estaban registradas en la sala.','Registro de montaje','route','Museo Local'],
 ['access','Armario de reproducciones','El cajón de las reproducciones se abrió con un **pase de montaje**. No se registró la llave del archivo.','Registro del armario','access','pase de montaje'],
 ['trace','Marcas en el papel protector','Sobre el papel protector hay **tiza blanca**, que coincide con las fichas de tres personas que prepararon carteles.','Inspección del papel','trace','tiza blanca'],
 ['theory-method','Comparación de copias','El contorno de la nueva reproducción coincide con la antigua. Solo cambió la escala: es una **reproducción ampliada**. El marco y la vitrina no se desplazaron.','Cotejo de reproducciones','method'],
 ['theory-motive','Sugerencia de visita','Una ficha sin firma pide: **«Ampliad los nombres: así los vecinos mayores podremos leerlos sin acercarnos tanto.»** La ficha no menciona venta ni retirada de la exposición.','Buzón de sugerencias','motive']
 ],
 explanation:'Presencia: Briar, Jasper y Elara. Pase: Briar, Jasper y Nora. Tiza: Briar, Elara y Nora. Solo Briar cumple las tres. La comparación y la sugerencia establecen cómo y por qué.'
 }
];

const EVENING_EPISODES=[
 {id:'evening-lantern',campaign:'evening',number:1,briefingPerson:'Nora Vale',title:'El farol de bienvenida',scene:'Estación',object:'el farol de bienvenida',kind:'Desaparición',
 intro:'Nora prepara una bienvenida para quienes llegan a Bramblewick al anochecer. Falta el farol que los esperaba junto al andén.',
 stakes:'Los vecinos quieren que quienes lleguen encuentren un lugar donde orientarse y descansar.',
 briefing:'Nora: «El viejo farol estaba aquí hace media hora. Quiero recuperarlo antes de que llegue la primera visita.»',
 ending:'Jasper había notado que el cristal vibraba con el viento. Guardó el farol en la caja forrada del taller para revisar el cierre. Tras devolverlo, acuerdan comprobarlo juntos cada tarde. El siguiente paso es confirmar la lista de huéspedes con Arlo.',
 crimeTime:'18:20',times:['17:40','18:00','18:20','18:45'],culprit:'jasper',
 method:'guardarlo en una caja forrada',motive:'evitar que el cristal se dañara',
 methodOptions:['llevarlo a una vitrina','guardarlo en una caja forrada','cambiarlo por una vela','dejarlo en un banco'],
 motiveOptions:['hacer sitio para un regalo','evitar que el cristal se dañara','reservarlo para una fiesta privada','ocultar un recuerdo'],
 people:[
 ['jasper','Jasper Rooke','caja de herramientas','pase del andén','polvo de latón',2,'revisa objetos delicados',['Taller del Relojero','Plaza del Reloj','Estación','Taller del Relojero'],'Había viento junto al andén. Hice una revisión de las piezas antes de volver al taller.'],
 ['nora','Nora Vale','libreta de visitas','pase del andén','tinta azul',1,'recibe a los viajeros',['Estación','Estación','Estación','Archivo Municipal'],'Anoté las llegadas previstas y comprobé el banco. Después fui a buscar las fichas.'],
 ['elara','Elara Wick','carpeta de fichas','llave de archivo','polvo de latón',1,'clasifica recuerdos del pueblo',['Archivo Municipal','Museo Local','Estación','Archivo Municipal'],'Estaba recogiendo una ficha antigua del andén para el archivo.'],
 ['arlo','Arlo Tern','bolsa de correspondencia','pase del andén','polvo de latón',1,'reparte correspondencia de llegada',['Estación','Estación','Oficina de correos','Plaza del Reloj'],'Dejé los sobres y regresé a correos antes de las seis y veinte.'],
 ['mabel','Mabel Kettle','cesta de bollos','llave del café','harina fina',1,'prepara la merienda',['Café Bellota','Panadería','Café Bellota','Café Bellota'],'El horno estaba lleno. No salí del café hasta que estuvieron listos los bollos.']
 ],
 evidence:[
 ['scene','Libro del andén','El farol se retiró a las **18:20** en **Estación**. Tres vecinos estaban allí al mismo tiempo.','Libro del andén','route','Estación'],
 ['access','Soporte del farol','La puerta que da acceso al soporte se abrió con un **pase del andén**; no se usó la llave del archivo.','Registro del soporte','access','pase del andén'],
 ['trace','Polvo de latón','En la base hay **polvo de latón**, compatible con el trabajo de tres vecinos.','Inspección de la base','trace','polvo de latón'],
 ['theory-method','Salida de material','La hoja de retirada indica una **caja forrada** del tamaño exacto del farol. No se retiraron velas ni soportes de vitrina.','Hoja de material','method'],
 ['theory-motive','Nota de revisión','Una nota junto al soporte dice: **«El cristal vibra con el viento; protégelo hasta que el cierre esté firme.»**','Nota de revisión','motive']
 ],explanation:'Presencia: Jasper, Nora y Elara. Pase: Jasper, Nora y Arlo. Polvo: Jasper, Elara y Arlo. Solo Jasper coincide con las tres pruebas. La hoja y la nota explican cómo y por qué.'},
 {id:'evening-list',campaign:'evening',number:2,briefingPerson:'Nora Vale',title:'La lista que no llegó',scene:'Oficina de correos',object:'la lista de huéspedes',kind:'Envío extraviado',
 intro:'El farol ya está a salvo. La lista que debía indicar quién espera cada visita no ha llegado a la estación, aunque salió del archivo.',
 stakes:'Sin la lista, dos personas podrían esperar a sus familiares en lugares distintos.',
 briefing:'Nora: «En correos recibieron la lista. El sobre grande aún está aquí, pero dentro no está el documento. Necesito recuperarlo antes de la merienda.»',
 ending:'Arlo había encontrado dos fichas con nombres parecidos. Llevó la lista a la mesa de cotejo para comprobar cada reserva y dejó la copia grande en el casillero. La lista vuelve a la estación con ambos nombres confirmados. Solo falta el cartel del punto de encuentro.',
 crimeTime:'18:55',times:['18:15','18:35','18:55','19:15'],culprit:'arlo',
 method:'trasladar la lista a la mesa de cotejo',motive:'comprobar dos reservas con nombres parecidos',
 methodOptions:['dejarla sobre el andén','trasladar la lista a la mesa de cotejo','guardarla en una caja de herramientas','enviarla de nuevo al archivo'],
 motiveOptions:['guardar una copia como recuerdo','comprobar dos reservas con nombres parecidos','aplazar la merienda','reservar un asiento extra'],
 people:[
 ['arlo','Arlo Tern','carpeta de reparto','pase de registro','tinta verde',2,'comprueba direcciones y reservas',['Estación','Oficina de correos','Oficina de correos','Plaza del Reloj'],'Había varias entregas por revisar. Estuve en la mesa central de correos y luego salí de reparto.'],
 ['mabel','Mabel Kettle','libreta de encargos','pase de registro','harina fina',1,'cuenta las meriendas de bienvenida',['Café Bellota','Café Bellota','Oficina de correos','Café Bellota'],'Fui a confirmar cuántas tazas necesitábamos. Me fui en cuanto anoté el número.'],
 ['nora','Nora Vale','libreta de visitas','pase del andén','tinta verde',2,'organiza las llegadas',['Estación','Estación','Oficina de correos','Estación'],'Pregunté si había llegado la lista y volví al andén.'],
 ['tobias','Tobias Reed','carpeta de conservación','pase de registro','tinta verde',1,'prepara fichas de identificación',['Biblioteca','Oficina de correos','Archivo Municipal','Biblioteca'],'Dejé las fichas antes de las siete y fui al archivo.'],
 ['briar','Briar Huxley','cesta de camelias','llave del vivero','polen de lavanda',1,'decora el punto de encuentro',['Jardín de Invierno','Vivero','Café Bellota','Vivero'],'Estaba junto a las macetas y no entré en correos.']
 ],
 evidence:[
 ['scene','Registro de reparto','La lista se separó del sobre a las **18:55** en la **Oficina de correos**. Tres personas entraron entonces.','Registro de reparto','route','Oficina de correos'],
 ['access','Casillero grande','El casillero de documentación se abrió con un **pase de registro**. No sirve el pase del andén.','Registro del casillero','access','pase de registro'],
 ['trace','Mancha de tinta','En la pestaña del sobre quedó **tinta verde**. Tres vecinos usaron esa tinta durante la preparación.','Inspección del sobre','trace','tinta verde'],
 ['theory-method','Hoja de traslado','La hoja de traslado indica **mesa de cotejo**. La lista no se marcó como correo saliente ni como archivo.','Hoja de traslado','method'],
 ['theory-motive','Dos fichas idénticas','La anotación al margen dice: **«Dos nombres casi iguales; confirmar sus dos reservas antes de repartir.»**','Nota de cotejo','motive']
 ],explanation:'Presencia: Arlo, Mabel y Nora. Pase: Arlo, Mabel y Tobias. Tinta: Arlo, Nora y Tobias. Solo Arlo cumple las tres. La hoja de traslado y la anotación explican el propósito.'},
 {id:'evening-board',campaign:'evening',number:3,briefingPerson:'Nora Vale',title:'El cartel del punto de encuentro',scene:'Café Bellota',object:'el cartel de bienvenida',kind:'Intercambio',
 intro:'El farol guía a los visitantes y la lista está completa. Pero el cartel de bienvenida del café ha sido sustituido por una señal pequeña sin texto.',
 stakes:'El último paso es que todos puedan reconocer el lugar de encuentro sin bloquear la entrada del café.',
 briefing:'Nora: «El cartel grande estaba en el banco. Ahora queda una señal sin nombre. Averigüemos adónde fue antes de que lleguen las visitas.»',
 ending:'Mabel había trasladado el cartel al caballete de la entrada para dejar el banco libre para las maletas. El cartel sigue intacto. Los vecinos lo colocan donde se ve mejor y encienden los faroles de bienvenida. Ya pueden recibir juntos a los viajeros.',
 crimeTime:'19:30',times:['18:50','19:15','19:30','19:50'],culprit:'mabel',
 method:'trasladar el cartel al caballete de entrada',motive:'dejar el banco libre para las maletas',
 methodOptions:['cambiarlo por una reproducción','trasladar el cartel al caballete de entrada','guardarlo en el casillero de correos','colgarlo de un farol'],
 motiveOptions:['presentar otro negocio','dejar el banco libre para las maletas','impedir que lleguen visitas','reservarlo para el museo'],
 people:[
 ['mabel','Mabel Kettle','libreta de encargos','pase de preparación','tiza blanca',2,'organiza el café',['Café Bellota','Panadería','Café Bellota','Café Bellota'],'Preparé las tazas y despejé uno de los rincones de bienvenida.'],
 ['briar','Briar Huxley','cesta de camelias','pase de preparación','polen de lavanda',1,'coloca flores en las mesas',['Vivero','Café Bellota','Café Bellota','Jardín de Invierno'],'Dejé las flores junto a la ventana. Después recogí la cesta.'],
 ['jasper','Jasper Rooke','reloj de bolsillo','llave del taller','tiza blanca',1,'comprueba la hora de las visitas',['Taller del Relojero','Plaza del Reloj','Café Bellota','Estación'],'Fui al café a confirmar la hora con los vecinos.'],
 ['arlo','Arlo Tern','bolsa de reparto','pase de preparación','tiza blanca',1,'entrega las señales impresas',['Oficina de correos','Café Bellota','Oficina de correos','Plaza del Reloj'],'Dejé el papel de señales y regresé a correos antes de las siete y media.'],
 ['tobias','Tobias Reed','carpeta de conservación','llave de biblioteca','polvo de papel',1,'ayuda a guardar los materiales',['Biblioteca','Archivo Municipal','Museo Local','Biblioteca'],'Ordené las fichas cerca del museo. No pasé por el café.']
 ],
 evidence:[
 ['scene','Libro del café','El cartel se retiró a las **19:30** en **Café Bellota**. Tres vecinos estaban allí.','Libro del café','route','Café Bellota'],
 ['access','Armario de señales','El armario donde se guardaban los soportes se abrió con un **pase de preparación**.','Registro del armario','access','pase de preparación'],
 ['trace','Tiza en la señal','Hay **tiza blanca** en el pequeño soporte que quedó en el banco. Tres vecinos habían escrito señales con esa tiza.','Inspección de soporte','trace','tiza blanca'],
 ['theory-method','Ficha del soporte','La ficha de materiales anotó que el **caballete de entrada** recibió el cartel grande. No hubo reproducción ni embalaje.','Ficha de soporte','method'],
 ['theory-motive','Nota de bienvenida','Un aviso junto al asiento dice: **«Dejad el banco libre para las maletas; el cartel se ve mejor de pie.»**','Nota de bienvenida','motive']
 ],explanation:'Presencia: Mabel, Briar y Jasper. Pase: Mabel, Briar y Arlo. Tiza: Mabel, Jasper y Arlo. Solo Mabel corresponde a las tres. La ficha y el aviso aclaran cómo y por qué.'}
];

const ALL_STORY_EPISODES=[...STORY_EPISODES,...RAIL_EPISODES,...MUSEUM_EPISODES,...EVENING_EPISODES];
const storyEpisodes=campaign=>campaign==='evening'?EVENING_EPISODES:campaign==='rail'?RAIL_EPISODES:campaign==='museum'?MUSEUM_EPISODES:STORY_EPISODES;
export function railFinished(save){return !!save.storySolved?.railticket;}

export function storyCatalog(campaign='festival'){return storyEpisodes(campaign).map(({id,number,title,scene,kind,intro})=>({id,number,title,scene,kind,intro}));}
export function storyUnlocked(save,id){
  const episodes=EVENING_EPISODES.some(x=>x.id===id)?EVENING_EPISODES:MUSEUM_EPISODES.some(x=>x.id===id)?MUSEUM_EPISODES:RAIL_EPISODES.some(x=>x.id===id)?RAIL_EPISODES:STORY_EPISODES;
  const index=episodes.findIndex(x=>x.id===id);
  return index===0||(index>0&&episodes.slice(0,index).every(x=>!!save.storySolved?.[x.id]));
}
export function generateStoryCase(id){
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
export function completeStory(save,ac){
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
export const FESTIVAL_CARDS=[
  {id:'lanterns',name:'Farolillos de la plaza',scene:'Plaza del Reloj',caption:'Los faroles se encendieron cuando terminó el último recuento.'},
  {id:'honey',name:'Bollos de miel',scene:'Café Bellota',caption:'Mabel compartió la receta con todo el pueblo.'},
  {id:'flowers',name:'Ramos de invierno',scene:'Jardín de Invierno',caption:'Briar eligió sus flores favoritas, sin competir con nadie.'},
  {id:'letters',name:'Correspondencia de la feria',scene:'Estación',caption:'El paquete de copias llegó a tiempo.'},
  {id:'clock',name:'El reloj de la plaza',scene:'Taller del Relojero',caption:'Jasper volvió a poner los mecanismos en orden.'},
  {id:'archive',name:'Memoria de un día',scene:'Archivo Municipal',caption:'Elara archivó el acta corregida de la feria.'},
  {id:'home',name:'Un hogar en Bramblewick',scene:'Café Bellota',caption:'Al cerrar el café, todavía quedaban conversaciones pendientes.'}
];
export function festivalUnlocked(save){return !!save.storySolved?.ribbon;}
export function festivalCardForDay(date=dateKeyLocal()){
  const day=Date.parse(date+'T00:00:00Z')/86400000;
  const ix=Number.isFinite(day)?((Math.floor(day)%FESTIVAL_CARDS.length)+FESTIVAL_CARDS.length)%FESTIVAL_CARDS.length:0;
  return FESTIVAL_CARDS[ix];
}
export function claimFestivalCard(save,date=dateKeyLocal()){
  if(!festivalUnlocked(save))return false;
  const card=festivalCardForDay(date);
  if(!Array.isArray(save.festivalCards))save.festivalCards=[];
  if(save.festivalCards.includes(card.id))return false;
  save.festivalCards.push(card.id);return true;
}

// The museum's four accession labels are independent from case evidence.
export const MUSEUM_LABEL_DONORS_392=['Jasper Rooke','Briar Huxley','Mabel Kettle','Nora Vale'];
export const MUSEUM_LABEL_OBJECTS_392=[{id:'compass',name:'Brújula de latón'},{id:'cup',name:'Taza de porcelana'},{id:'musicbox',name:'Caja de música'},{id:'lantern',name:'Farol de viaje'}];
export const MUSEUM_LABEL_CLUES_392=['Jasper entregó su recuerdo antes que Briar.','Nora llegó justo después de Mabel.','La caja de música llegó después del recuerdo de Briar.'];
export function museumLabelsOpen392(profile){return storyCatalog('museum').every(c=>!!profile.storySolved?.[c.id]);}
export function museumLabelsMatch392(order){
 if(!Array.isArray(order)||order.length!==4||new Set(order).size!==4||order.some(n=>!MUSEUM_LABEL_DONORS_392.includes(n)))return false;
 const [j,b,m,n]=MUSEUM_LABEL_DONORS_392.map(id=>order.indexOf(id));
 return j<b&&n===m+1&&b<MUSEUM_LABEL_OBJECTS_392.findIndex(o=>o.id==='musicbox');
}
export function normalizeMuseumLabels392(raw,open=true){
 const order=['','','',''];if(open&&Array.isArray(raw?.order)){for(let i=0;i<4;i++){const n=raw.order[i];if(MUSEUM_LABEL_DONORS_392.includes(n)&&!order.includes(n))order[i]=n;}}
 return {order,solved:open&&raw?.solved===true&&museumLabelsMatch392(order)};
}
export function setMuseumLabel392(profile,index,donor){
 if(!museumLabelsOpen392(profile)||!Number.isInteger(index)||index<0||index>=4||(donor!==''&&!MUSEUM_LABEL_DONORS_392.includes(donor)))return false;
 const state=normalizeMuseumLabels392(profile.museumLabels);if(state.solved||state.order[index]===donor||(donor&&state.order.includes(donor)))return false;
 state.order[index]=donor;profile.museumLabels=state;return true;
}
export function solveMuseumLabels392(profile){
 if(!museumLabelsOpen392(profile))return 'locked';
 const state=normalizeMuseumLabels392(profile.museumLabels);if(state.solved)return 'done';if(state.order.some(n=>!n))return 'incomplete';if(!museumLabelsMatch392(state.order))return 'incorrect';
 state.solved=true;profile.museumLabels=state;profile.coins+=35;return 'success';
}

export function defaultSave() {
  return {
    version: GAME_VERSION,
    createdAt: Date.now(),
    coins: 100,
    reputation: 0,
    solved: 0,
    perfect: 0,
    wrongAccusations: 0,
    dailySolved: {},
    weeklySolved: {},
    endlessCounter: 1,
    ownedDecor: [],
    equippedDecor: [],
    achievements: {},
    activeCase: null,
    pausedCases: [],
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
    museumLabels: normalizeMuseumLabels392(null),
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
// An unfinished case can be put on the shelf and resumed without losing notes.
export const PAUSED_CASE_LIMIT_397=12;
export function normalizePausedCases397(raw,activeId=null){
 const out=[],seen=new Set(activeId?[activeId]:[]);
 if(!Array.isArray(raw))return out;
 for(const entry of raw){
  const ac=normalizeActiveCase(entry);
  if(!ac||ac.solved||seen.has(ac.caseData.id))continue;
  seen.add(ac.caseData.id);out.push(ac);
 }
 return out;
}
export function switchCase397(save,target){
 const next=normalizeActiveCase(target);if(!next||next.solved)return 'invalid';
 const active=save.activeCase,activeId=active?.caseData?.id;
 if(activeId===next.caseData.id&&!active.solved)return 'same';
 const parked=normalizePausedCases397(save.pausedCases,activeId),index=parked.findIndex(x=>x.caseData.id===next.caseData.id);
 const chosen=index>=0?parked[index]:next;
 if(index>=0)parked.splice(index,1);
 if(active&&!active.solved&&activeId){
  if(parked.length>=PAUSED_CASE_LIMIT_397&&index<0)return 'full';
  const previous=normalizeActiveCase(active);if(!previous)return 'invalid';
  parked.unshift(previous);
 }
 save.pausedCases=parked;save.activeCase=chosen;
 return index>=0?'resumed':'new';
}
export function shelfCapacity402(save,targetId=null){
 const active=save.activeCase,activeId=active?.caseData?.id,parked=normalizePausedCases397(save.pausedCases,activeId),hasOpen=!!(activeId&&!active.solved),known=!!targetId&&(targetId===activeId&&hasOpen||parked.some(x=>x.caseData.id===targetId));
 return {paused:parked.length,limit:PAUSED_CASE_LIMIT_397,full:hasOpen&&parked.length>=PAUSED_CASE_LIMIT_397&&!known,active:hasOpen?{title:active.caseData.title,read:active.revealed?.length||0,total:active.caseData.clues.length}:null};
}
export function pausedCaseList397(save){return normalizePausedCases397(save.pausedCases,save.activeCase?.caseData?.id).map(x=>({id:x.caseData.id,title:x.caseData.title,read:x.revealed.length,total:x.caseData.clues.length,isDaily:!!x.caseData.isDaily,date:x.caseData.dateKey||null}));}
export function normalizeSave(save) {
  const base = defaultSave();
  if (!isRecord(save)) return base;
  const merged = { ...base, ...save };
  for(const k of ['coins','reputation','solved','perfect','wrongAccusations','endlessCounter'])merged[k]=natural(save[k],base[k]);
  merged.endlessCounter=Math.max(1,merged.endlessCounter);merged.perfect=Math.min(merged.perfect,merged.solved);
  merged.createdAt=validDate(save.createdAt)||base.createdAt;
  merged.dailySolved=Object.fromEntries(Object.entries(isRecord(save.dailySolved)?save.dailySolved:{}).filter(([d,v])=>validPaperDate(d)&&isRecord(v)&&validDate(v.solvedAt)).map(([d,v])=>[d,{...v,solvedAt:validDate(v.solvedAt),reward:natural(v.reward),title:typeof v.title==='string'?v.title:''}]));
  merged.weeklySolved=Object.fromEntries(Object.entries(isRecord(save.weeklySolved)?save.weeklySolved:{}).filter(([k,v])=>validWeek410(k)&&isRecord(v)&&validDate(v.solvedAt)).map(([k,v])=>[k,{solvedAt:validDate(v.solvedAt),reward:natural(v.reward),title:typeof v.title==='string'?v.title:''}]));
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
  merged.museumLabels=normalizeMuseumLabels392(save.museumLabels,museumLabelsOpen392(merged));
  merged.newspaper=normalizeNewspapers(save.newspaper);
  merged.paperSequences=normalizeSequences(save.paperSequences);
  merged.festivalCards = festivalUnlocked(merged)&&Array.isArray(save.festivalCards)?[...new Set(save.festivalCards.filter(id=>FESTIVAL_CARDS.some(c=>c.id===id)))]:[];
  merged.activeCase=normalizeActiveCase(save.activeCase);
  merged.pausedCases=normalizePausedCases397(save.pausedCases,merged.activeCase?.caseData?.id);
  merged.officeIntro=['new','skip','done'].includes(save.officeIntro)?save.officeIntro:'skip';
  if(merged.errands.seeds?.done)merged.officeIntro='done';
  else if(merged.activeCase||merged.solved>0)merged.officeIntro='skip';
  if (merged.activeCase?.solved) recordResidentCase(merged,merged.activeCase,dateKeyLocal(new Date(merged.activeCase.finishedAt||Date.now())));
  return merged;
}

export function dateKeyLocal(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth()+1).padStart(2,'0');
  const d = String(date.getDate()).padStart(2,'0');
  return `${y}-${m}-${d}`;
}

export function portableSave407(save){return JSON.stringify({game:'bramblewick',kind:'save',format:1,save});}
export function inspectPortableSave407(text){
 if(typeof text!=='string'||text.length>3000000)throw new Error('Copia demasiado grande o inválida');
 const value=JSON.parse(text),wrapped=value?.kind==='save'&&value?.game==='bramblewick'&&value?.format===1,raw=wrapped?value.save:value;
 if(!isRecord(raw)||typeof raw.version!=='string'||!/^\d+\.\d+\.\d+$/.test(raw.version)||!Number.isSafeInteger(raw.coins)||raw.coins<0||!Number.isSafeInteger(raw.solved)||raw.solved<0||!Array.isArray(raw.ownedDecor)||!isRecord(raw.dailySolved))throw new Error('Partida inválida');
 const parsed=normalizeSave(raw);if(raw.activeCase&&!parsed.activeCase)throw new Error('Caso activo inválido');
 if(Array.isArray(raw.pausedCases)&&parsed.pausedCases.length!==raw.pausedCases.length)throw new Error('Expedientes en pausa inválidos');
 return {save:parsed,summary:{coins:parsed.coins,solved:parsed.solved,daily:Object.keys(parsed.dailySolved).length,paused:parsed.pausedCases.length,active:parsed.activeCase?.caseData?.title||null}};
}
export const FIRST_WEEK_410='2026-12-28';
export function weekKey410(date=dateKeyLocal()){
 const raw=date instanceof Date?dateKeyLocal(date):date;if(!validPaperDate(raw))return null;
 const d=new Date(raw+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10);
}
export function validWeek410(key){return validPaperDate(key)&&key>=FIRST_WEEK_410&&weekKey410(key)===key;}
export function weeklyCase410(save,key){
 if(!validWeek410(key))return null;
 const current=[save.activeCase,...(save.pausedCases||[])].find(x=>x?.caseData?.weeklyKey===key);if(current)return current.caseData;
 const c=generateCase(hashString('bramblewick|weekly|1.0.0|'+key),'long');return {...c,id:'weekly410-'+key,weeklyKey:key};
}
export function weeklyInfo410(save,key){
 const c=weeklyCase410(save,key);if(!c)return null;const record=save.weeklySolved?.[key],active=save.activeCase,have=active?.caseData?.weeklyKey===key,paused=(save.pausedCases||[]).find(x=>x?.caseData?.weeklyKey===key),draft=have&&!active.solved?active:paused;
 return {key,title:c.title,kind:c.kind,scene:c.scene,total:c.clues.length,people:c.suspects.length,reward:c.baseReward,state:record?'done':draft?'active':'pending',canReview:!!(have&&active.solved),resume:!!draft,progress:draft?draft.revealed.length:0};
}
export function recordWeekly410(save,ac){
 const c=ac?.caseData;if(!ac?.solved||ac.replay||!validWeek410(c?.weeklyKey)||save.weeklySolved?.[c.weeklyKey])return false;
 save.weeklySolved=save.weeklySolved||{};save.weeklySolved[c.weeklyKey]={solvedAt:validDate(ac.finishedAt)||Date.now(),reward:natural(ac.reward),title:c.title};return true;
}
export function weeklyArchive410(today=dateKeyLocal(),count=8){const key=weekKey410(today);if(!key)return [];const out=[];const d=new Date(key+'T12:00:00Z');for(let i=0;i<Math.max(1,Math.min(52,count));i++){const k=d.toISOString().slice(0,10);if(k<FIRST_WEEK_410)break;out.push(k);d.setUTCDate(d.getUTCDate()-7);}return out;}
export function archivedResolution411(save,key,type='daily'){
 const weekly=type==='weekly',record=weekly?save.weeklySolved?.[key]:save.dailySolved?.[key];if(!record||!validDate(record.solvedAt)||(weekly?!validWeek410(key):!validPaperDate(key)))return null;
 const c=weekly?weeklyCase410(save,key):dailyCaseForDate400(save,key);if(!c?.solution)return null;
 return {key,type,title:record.title||c.title,kind:c.kind,scene:c.scene,person:c.solution.culpritName,method:c.solution.method,motive:c.solution.motive,reward:natural(record.reward),solvedAt:record.solvedAt};
}
export function dailySeed(dateKey) { return hashString(`bramblewick|daily|${CASE_SEED_VERSION}|${dateKey}`); }
export function endlessSeed(counter, mode='standard') { return hashString(`bramblewick|endless|${CASE_SEED_VERSION}|${mode}|${counter}`); }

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

// The next daily calendar uses all 45 mysteries once before a repeat.
export const DAILY_ROTATION_START_400='2027-01-02';
let dailyRotationCache400=null;
export function dailyRotationOrder400(){
 if(dailyRotationCache400)return [...dailyRotationCache400];
 const random=mulberry32(hashString('bramblewick|daily-rotation|v1'));
 const groups=new Map();
 for(const t of shuffle(random,CASE_TEMPLATES)){if(!groups.has(t.kind))groups.set(t.kind,[]);groups.get(t.kind).push(t.id);}
 const kinds=[...groups.keys()],counts=kinds.map(k=>groups.get(k).length),left=counts.reduce((a,b)=>a+b,0);
 const prior=generateCase(dailySeed('2027-01-01'),'standard',{isDaily:true,dateKey:'2027-01-01'}).kind;
 const tried=new Set();
 function find(rest,last,first,remain){
  if(!remain)return [];
  const key=rest.join(',')+'|'+last+'|'+first;if(tried.has(key))return null;
  const candidates=kinds.map((k,i)=>({k,i,n:rest[i]})).filter(x=>x.n&&x.k!==last&&(remain!==1||x.k!==first)).sort((a,b)=>b.n-a.n||a.i-b.i);
  for(const {k,i} of candidates){const next=[...rest];next[i]--;const tail=find(next,k,first||k,remain-1);if(tail)return [k,...tail];}
  tried.add(key);return null;
 }
 const sequence=find(counts,prior,null,left);
 if(!sequence)throw new Error('No valid daily rotation');
 const recent=dailyArchiveKeys(6,new Date('2027-01-01T12:00:00')).map(date=>generateCase(dailySeed(date),'standard',{isDaily:true,dateKey:date}).templateId);
 dailyRotationCache400=sequence.map((k,i)=>{const a=groups.get(k),avoid=i<6?recent.slice(0,6-i):[];const j=a.findIndex(id=>!avoid.includes(id));return a.splice(j<0?0:j,1)[0];});return [...dailyRotationCache400];
}
export function dailyRotationTemplate400(date){
 if(!validPaperDate(date)||date<DAILY_ROTATION_START_400)return null;
 const offset=Math.round((Date.parse(date+'T00:00:00Z')-Date.parse(DAILY_ROTATION_START_400+'T00:00:00Z'))/86400000);
 const order=dailyRotationOrder400();return CASE_TEMPLATES.find(x=>x.id===order[offset%order.length])||null;
}
export function dailyCaseForDate400(save,date){
 const active=save.activeCase?.caseData;
 if(active?.isDaily&&active.dateKey===date)return active;
 const paused=(save.pausedCases||[]).find(x=>x.caseData?.isDaily&&x.caseData.dateKey===date);
 if(paused)return paused.caseData;
 const recorded=save.dailySolved?.[date];
 // Preserve pre-upgrade recorded dates even if a user's device clock was ahead.
 const rotation=date>=DAILY_ROTATION_START_400&&(!recorded||recorded.dailyRotation===1);
 return generateCase(dailySeed(date),'standard',{isDaily:true,dateKey:date,rotation});
}

export function generateCase(seed, mode='standard', meta={}) {
  const rng = mulberry32(seed >>> 0);
  const modeCfg = {
    quick:{suspects:4, clues:4, times:3, reward:55, focus:2},
    standard:{suspects:5, clues:5, times:4, reward:85, focus:3},
    long:{suspects:7, clues:7, times:5, reward:135, focus:3}
  }[mode] || {suspects:5, clues:5, times:4, reward:85, focus:3};

  const legacyTemplate = pick(rng,CASE_TEMPLATES),rotated=meta.isDaily&&meta.rotation?dailyRotationTemplate400(meta.dateKey):null;
  const template=rotated||legacyTemplate;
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
    ...(rotated?{dailyRotation:1}:{}),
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
export function resolutionDraftState(ac){
 const c=ac?.caseData;if(!c||!Array.isArray(c.suspects)||!Array.isArray(c.methodOptions)||!Array.isArray(c.motiveOptions))return null;
 const fields={culpritId:c.suspects.map(s=>s.id),method:[...c.methodOptions],motive:[...c.motiveOptions]};
 const raw=ac.resolutionDraft||{},draft=Object.fromEntries(Object.keys(fields).map(k=>[k,fields[k].includes(raw[k])?raw[k]:'']));
 return {fields,draft,count:Object.values(draft).filter(Boolean).length};
}
export function pickResolution(ac,field,value){
 if(!ac||ac.solved)return false;
 const s=resolutionDraftState(ac);if(!s||!Object.hasOwn(s.fields,field)||!s.fields[field].includes(value))return false;
 ac.resolutionDraft={...s.draft,[field]:value};return true;
}
export function evaluateResolution(ac){
 if(!ac||ac.solved)return null;
 const s=resolutionDraftState(ac);if(!s||s.count!==3)return null;
 const c=ac.caseData;
 return Number(s.draft.culpritId===c.culpritId)+Number(s.draft.method===c.method)+Number(s.draft.motive===c.motive);
}

export function investigationDesk(ac){
 const c=ac?.caseData;if(!c||!Array.isArray(c.clues)||!Array.isArray(c.suspects)||!c.times?.includes(c.crimeTime))return null;
 const revealed=new Set(ac.revealed||[]);
 const unopened=c.clues.findIndex(cl=>!revealed.has(cl.id));
 const i=unopened>=0?unopened:0;
 const cl=c.clues[i];
 return {scene:c.scene,time:c.crimeTime,object:c.object,report:cl?{id:cl.id,number:i+1,opened:revealed.has(cl.id)}:null,peopleAtScene:c.suspects.filter(s=>s.route?.[c.crimeTime]===c.scene).map(s=>({id:s.id,name:s.name})),totalPeople:c.suspects.length};
}

export function verifyCase(caseData) {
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

export function rewardForResult(caseData, wrongCount, revealedCount) {
  const wrongPenalty = natural(wrongCount) * 12;
  return Math.max(20, caseData.baseReward - wrongPenalty);
}

export function levelFromReputation(rep) {
  const level = Math.floor(Math.sqrt(Math.max(0,rep)/120)) + 1;
  const currentFloor = 120*(level-1)*(level-1);
  const nextFloor = 120*level*level;
  return { level, currentFloor, nextFloor, progress:(rep-currentFloor)/(nextFloor-currentFloor) };
}

export const CAREER_STAGES=[
 {n:1,title:'Primer caso',desc:'Abre tu agencia'},{n:10,title:'Detective habitual',desc:'Gana la confianza del pueblo'},{n:50,title:'Nombre conocido',desc:'Consolida tu trayectoria'},{n:100,title:'Leyenda de Bramblewick',desc:'El gran reconocimiento'}
];
export function careerGoals(save){
 const solved=natural(save.solved),next=CAREER_STAGES.find(x=>solved<x.n)||null,last=CAREER_STAGES.filter(x=>solved>=x.n).at(-1)||null;
 const from=last?.n||0,to=next?.n||100,span=to-from;
 const lv=levelFromReputation(natural(save.reputation));
 const coins=natural(save.coins),owned=new Set(save.ownedDecor||[]);
 const item=getDecorCatalog().filter(x=>!owned.has(x.id)).sort((a,b)=>a.price-b.price)[0]||null;
 const decor=item?{id:item.id,name:item.name,price:item.price,missing:Math.max(0,item.price-coins)}:null;
 const stories=['festival','rail','museum','evening'].map(campaign=>{const chapters=storyCatalog(campaign),done=chapters.filter(x=>save.storySolved?.[x.id]).length;return {campaign,done,total:chapters.length,next:chapters.find(x=>!save.storySolved?.[x.id]&&storyUnlocked(save,x.id))||null};});
 return {next,last,segment:{value:next?solved-from:100,max:next?span:100,percent:next?100*(solved-from)/span:100},remaining:next?next.n-solved:0,level:lv.level,reputationNeeded:lv.nextFloor-natural(save.reputation),decor,stories};
}

// A single optional next action for returning players. It never advances or modifies the save.
export function agendaFocus(save,today,daily){
 const active=save.activeCase;
 if(active&&!active.solved&&active.caseData)return {kind:'resume',title:active.caseData.title,route:'case',detail:`${(active.revealed||[]).length}/${active.caseData.clues.length} informes examinados`};
 if(!save.dailySolved?.[today])return {kind:'daily',title:daily.title,date:today,detail:'5 sospechosos · 7 informes'};
 const stories=careerGoals(save).stories;
 const lastCampaign=active?.caseData?.storyId?(active.caseData.storyCampaign||'festival'):null;
 const next=stories.find(x=>x.campaign===lastCampaign&&x.next)||stories.find(x=>x.done>0&&x.next)||stories.find(x=>x.next);
 if(next)return {kind:'story',title:next.next.title,storyId:next.next.id,route:next.campaign==='rail'?'rail':next.campaign==='museum'?'museum':next.campaign==='evening'?'evening':'story',detail:`Capítulo ${next.next.number}/${next.total}`};
 return {kind:'walk',title:'Un paseo por Bramblewick',route:'village',detail:'El caso de hoy ya está resuelto.'};
}

export function achievementDefinitions() {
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

export function checkAchievements(save) {
  const unlocked=[];
  for (const a of achievementDefinitions()) {
    if (!save.achievements[a.id] && a.test(save)) { save.achievements[a.id]=Date.now(); unlocked.push(a); }
  }
  return unlocked;
}

// The daily desk is always about today's case, even if another story is open.
// Read-only guidance for the daily case: no solution data, no mandatory tutorial.
export function reportNavigation408(ac,currentId){
 if(!Array.isArray(ac?.caseData?.clues))return [];
 const seen=new Set(ac.revealed||[]);
 return ac.caseData.clues.map((x,i)=>({id:x.id,number:i+1,opened:seen.has(x.id),current:x.id===currentId,canOpen:seen.has(x.id)||!ac.solved}));
}
export function dailyCaseStep398(ac){
 if((!ac?.caseData?.isDaily&&!ac?.caseData?.weeklyKey)||ac.solved)return null;
 const c=ac.caseData,known=new Set(ac.revealed||[]),read=c.clues.filter(x=>known.has(x.id)).length,next=c.clues.find(x=>!known.has(x.id));
 return {read,total:c.clues.length,next:next?{id:next.id,number:c.clues.indexOf(next)+1}:null,ready:!next};
}
// Lifetime diary recognition, not a streak. Completed dates never expire.
export const DAILY_STAMPS_399=[{n:1,name:'Primer sello'},{n:3,name:'Cuaderno abierto'},{n:7,name:'Detective del pueblo'},{n:14,name:'Archivo de pistas'},{n:30,name:'Gran archivista'},{n:100,name:'Leyenda del diario'}];
export function dailyMilestone399(save){
 const total=Object.keys(save.dailySolved||{}).filter(k=>validPaperDate(k)&&!!save.dailySolved[k]).length;
 const current=DAILY_STAMPS_399.filter(x=>x.n<=total).at(-1)||null,next=DAILY_STAMPS_399.find(x=>x.n>total)||null;
 return {total,current,next,remaining:next?next.n-total:0,progress:next?total/next.n:1,stamps:DAILY_STAMPS_399.map(x=>({...x,earned:total>=x.n}))};
}
export function dailyDesk396(save,today=dateKeyLocal()){
 const safe=validPaperDate(today)?today:dateKeyLocal();
 const active=save.activeCase,record=save.dailySolved?.[safe]||null;
 const same=!!(active?.caseData?.isDaily&&active.caseData.dateKey===safe);
 const ongoing=!!(active&&!active.solved&&active.caseData),activeToday=ongoing&&same&&!record;
 const paused=(save.pausedCases||[]).find(x=>x?.caseData?.isDaily&&x.caseData.dateKey===safe&&!x.solved),resume=activeToday||!!(!record&&paused);
 const state=record?'done':resume?'active':'pending';
 const days=dailyArchiveKeys(7,new Date(safe+'T12:00:00')).reverse().map(date=>({date,today:date===safe,done:!!save.dailySolved?.[date]}));
 return {today:safe,state,record:record?{reward:natural(record.reward)}:null,ongoingOther:ongoing&&!activeToday?{title:active.caseData.title,isToday:same}:null,
   canReview:!!(same&&active?.solved),resumeFromPause:resume&&!activeToday,progress:resume?{read:((activeToday?active:paused).revealed||[]).length,total:(activeToday?active:paused).caseData.clues.length}:null,
   days,total:Object.keys(save.dailySolved||{}).filter(validPaperDate).length};
}

export function dailyWeek401(save,today=dateKeyLocal()){
 const desk=dailyDesk396(save,today),active=save.activeCase;
 return desk.days.map(x=>{
  const same=!!(active?.caseData?.isDaily&&active.caseData.dateKey===x.date);
  const paused=(save.pausedCases||[]).some(a=>a?.caseData?.isDaily&&a.caseData.dateKey===x.date&&!a.solved);
  const state=x.done?'done':same&&!active.solved?'active':paused?'paused':'pending';
  return {...x,state,review:same&&!!active.solved,action:same?'current':'open'};
 });
}

export function dailyPerformanceRecord403(ac){
 const c=ac?.caseData;if(!c?.isDaily||!Array.isArray(c.clues)||!Array.isArray(c.suspects))return null;
 const wrong=natural(ac.wrongCount),read=new Set((ac.revealed||[]).filter(id=>c.clues.some(x=>x.id===id))).size,people=new Set((ac.interviewed||[]).filter(id=>c.suspects.some(x=>x.id===id))).size;
 return {version:1,kind:c.kind,wrong,read,total:c.clues.length,people,peopleTotal:c.suspects.length};
}
export function dailyPerformance403(save){
 const all=Object.entries(save.dailySolved||{}).filter(([date])=>validPaperDate(date));
 const measured=all.flatMap(([date,r])=>{const p=r?.performance;if(p?.version!==1||typeof p.kind!=='string'||p.kind.length>80||!Number.isSafeInteger(p.wrong)||p.wrong<0||!Number.isSafeInteger(p.total)||p.total<1||!Number.isSafeInteger(p.read)||p.read<0||p.read>p.total||!Number.isSafeInteger(p.peopleTotal)||p.peopleTotal<1||!Number.isSafeInteger(p.people)||p.people<0||p.people>p.peopleTotal)return [];return [{date,title:typeof r.title==='string'?r.title:'',...p}];}).sort((a,b)=>b.date.localeCompare(a.date));
 const summary=rows=>({count:rows.length,first:rows.filter(x=>x.wrong===0).length,wrong:rows.reduce((n,x)=>n+x.wrong,0)});
 return {total:all.length,count:measured.length,unmeasured:all.length-measured.length,recent:measured.slice(0,7),latest:summary(measured.slice(0,7)),previous:summary(measured.slice(7,14))};
}

export function dailyArchiveKeys(days=120, now=new Date()) {
  const out=[];
  const d=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  for(let i=0;i<days;i++) {
    const x=new Date(d); x.setDate(d.getDate()-i); out.push(dateKeyLocal(x));
  }
  return out;
}

export function dayPhase(hour){return hour>=6&&hour<12?'morning':hour>=12&&hour<19?'afternoon':'night';}

// Short authored village commissions; deliberately independent of the case generator.
export const ERRANDS=[
 {id:'post',title:'La ruta de los sobres',client:'Arlo Tern',place:'Oficina de correos',intro:'El viento ha mezclado las etiquetas de cuatro sobres. Ayuda a Arlo a reconstruir la ruta de reparto.',kind:'order',instruction:'Coloca las cuatro entregas en el orden de la ruta.',options:[{id:'garden',label:'Vivero'},{id:'clock',label:'Relojería'},{id:'cafe',label:'Café Bellota'},{id:'archive',label:'Archivo'}],clues:[{name:'Arlo Tern',text:'El archivo va justo después del café. La relojería es mi última parada.'},{name:'Mabel Kettle',text:'Vi a Arlo en el café antes de que entregara los sobres del vivero.'}],solution:['cafe','archive','garden','clock'],ending:'Arlo recupera su ruta. Te regala el primer sello de su colección.',reward:15,stamp:'Correo'},
 {id:'seeds',title:'Las semillas de la señora Bellota',client:'Briar Huxley',place:'Vivero',intro:'Cuatro paquetes han perdido sus etiquetas de destinatario. Uno es el encargo de Mabel para el jardín del café.',kind:'pick',instruction:'Examina los paquetes y escoge el que coincide con ambas indicaciones.',options:[{id:'sun-red',label:'Sol · cordón rojo',symbol:'sun',color:'#a35a49'},{id:'moon-green',label:'Luna · cordón verde',symbol:'moon',color:'#547761'},{id:'sun-green',label:'Sol · cordón verde',symbol:'sun',color:'#547761'},{id:'moon-red',label:'Luna · cordón rojo',symbol:'moon',color:'#a35a49'}],clues:[{name:'Briar Huxley',text:'Los paquetes para flores de sombra llevan una luna. Mabel me pidió flores de sombra.'},{name:'Mabel Kettle',text:'Até el encargo con un cordón verde, del mismo color que mis macetas.'}],solution:['moon-green'],ending:'Las semillas llegan al jardín del café. Briar dibuja una ramita en tu cuaderno.',reward:15,stamp:'Vivero'},
 {id:'clock',title:'El reloj de la biblioteca',client:'Jasper Rooke',place:'Relojería',intro:'El reloj de la sala de lectura se detuvo. Jasper necesita recordar a qué hora para comparar el mecanismo con el registro del archivo.',kind:'pick',instruction:'Selecciona el reloj que marca la hora exacta.',options:[{id:'315',label:'3:15',hour:3,minute:15},{id:'245',label:'2:45',hour:2,minute:45},{id:'345',label:'3:45',hour:3,minute:45},{id:'215',label:'2:15',hour:2,minute:15}],clues:[{name:'Jasper Rooke',text:'La manecilla de los minutos apuntaba al nueve; eso sí que lo recuerdo.'},{name:'Elara Wick',text:'Cuando se paró, aún no habían dado las tres, pero ya habían pasado las dos.'}],solution:['245'],ending:'Jasper repara el reloj y Elara vuelve a abrir la sala de lectura. Recibes su sello de relojero.',reward:15,stamp:'Relojería'}
];
function validErrandDraft(e,d){return Array.isArray(d)&&d.length<=(e.kind==='order'?e.options.length:1)&&new Set(d).size===d.length&&d.every(id=>e.options.some(o=>o.id===id));}
function correctErrand(e,d){return validErrandDraft(e,d)&&d.length===e.solution.length&&d.every((id,i)=>id===e.solution[i]);}
export function normalizeErrands(raw){
 const out={};for(const e of ERRANDS){const r=raw?.[e.id];if(!r||typeof r!=='object')continue;const seen=Array.isArray(r.seen)?[...new Set(r.seen.filter(n=>e.clues.some(c=>c.name===n)))]:[],draft=validErrandDraft(e,r.draft)?[...r.draft]:[];out[e.id]={seen,draft,done:r.done===true&&seen.length===e.clues.length&&correctErrand(e,draft)};}return out;
}
export function errandState(save,id){return save.errands?.[id]||{seen:[],draft:[],done:false};}
function editErrand(save,id){if(!ERRANDS.some(e=>e.id===id))return null;if(!save.errands)save.errands={};return save.errands[id]||(save.errands[id]={seen:[],draft:[],done:false});}
export function hearErrand(save,id,name){
 const e=ERRANDS.find(e=>e.id===id),clue=e?.clues.find(c=>c.name===name);if(!clue)return false;const r=editErrand(save,id);if(r.done||r.seen.includes(name))return false;
 r.seen.push(name);const resident=residentRoster(save).find(p=>p.fixed&&p.name===name);if(resident)meetResident(save,resident.key);return true;
}
export function chooseErrand(save,id,option){
 const e=ERRANDS.find(e=>e.id===id);if(!e||!e.options.some(o=>o.id===option))return false;const r=editErrand(save,id);if(r.done)return false;
 if(e.kind==='order'){r.draft=r.draft.includes(option)?r.draft.filter(o=>o!==option):[...r.draft,option];}else r.draft=[option];return true;
}
export function resetErrandDraft(save,id){const r=editErrand(save,id);if(!r||r.done)return false;r.draft=[];return true;}
export function completeErrand(save,id){
 const e=ERRANDS.find(e=>e.id===id);if(!e)return 'invalid';const r=editErrand(save,id);if(r.done)return 'done';if(r.seen.length!==e.clues.length||r.draft.length!==e.solution.length)return 'incomplete';if(!correctErrand(e,r.draft))return 'incorrect';r.done=true;save.coins+=e.reward;return 'success';
}

// Office welcome reuses the existing seeds commission and its one-time payout.
export function officeWelcomeStep(save){
 if(save.officeIntro!=='new'||save.activeCase||save.solved>0||errandState(save,'seeds').done)return 'return';
 const seen=errandState(save,'seeds').seen;
 return !seen.includes('Mabel Kettle')?'mabel':!seen.includes('Briar Huxley')?'briar':'deduce';
}
export function officeWelcomeHear(save,name){
 const step=officeWelcomeStep(save);
 if((step==='mabel'&&name==='Mabel Kettle')||(step==='briar'&&name==='Briar Huxley'))return hearErrand(save,'seeds',name);
 return false;
}
export function officeWelcomeChoose(save,id){return officeWelcomeStep(save)==='deduce'&&chooseErrand(save,'seeds',id);}
export function officeWelcomeFinish(save){
 if(officeWelcomeStep(save)!=='deduce')return 'incomplete';
 const result=completeErrand(save,'seeds');
 if(result==='success')save.officeIntro='done';
 return result;
}

// Free-roaming neighbourhood; not a case timeline or evidence.
export const VILLAGE_PLACES=[
 {id:'cafe',name:'Café Bellota',short:'Café Bellota',owner:'Mabel Kettle',errand:'seeds',description:'Huele a té tostado, miel y pan recién hecho.',changed:'Las macetas de Mabel están llenas de flores de sombra gracias a tu encargo.'},
 {id:'post',name:'Oficina de correos',short:'Correos',owner:'Arlo Tern',errand:'post',description:'Los sobres esperan junto a las cajas de reparto.',changed:'La correspondencia está ordenada y preparada para salir.'},
 {id:'archive',name:'Archivo Municipal',short:'Archivo',owner:'Elara Wick',errand:'clock',description:'La sala de lectura guarda las historias del pueblo.',changed:'El reloj reparado marca la hora; Elara ha vuelto a abrir la sala de lectura.'},
 {id:'garden',name:'Jardín de Invierno',short:'Vivero',owner:'Briar Huxley',errand:'seeds',description:'La luz atraviesa los cristales entre helechos y camelias.',changed:'Briar ha preparado una nueva bandeja de brotes para el café.'},
 {id:'clock',name:'Taller del Relojero',short:'Relojería',owner:'Jasper Rooke',errand:'clock',description:'Los pequeños mecanismos ocupan todo el banco de trabajo.',changed:'El reloj de la biblioteca funciona; Jasper ha dejado libre la mesa de reparación.'},
 {id:'station',name:'Estación de Bramblewick',short:'Estación',owner:'Nora Vale',description:'Un andén de piedra, maletas y un reloj que espera nuevas historias.'}
];
// Street-level coordinates in the village's 100×100 map space; paths avoid the fountain.
export const VILLAGE_FOOT={cafe:[13,39],archive:[37,39],post:[63,39],station:[87,39],garden:[19,87],office:[50,87],clock:[81,87]};
// Street junctions use the same normalized positions as the rendered terrain.
export const VILLAGE_STREETS_372=[
 [[13,39],[37,39],[63,39],[87,39]],
 [[6,60],[36,60],[37,60],[63,60],[94,60]],
 [[6,87],[19,87],[36,87],[50,87],[81,87],[94,87]],
 [[37,39],[37,60]],[[63,39],[63,60]],[[6,60],[6,87]],[[36,60],[36,87]],[[94,60],[94,87]]
];
function walkPathOnVillageGraph(from,to,feet,streets){
 const start=feet[from],end=feet[to];if(!start||!end)return [];
 const key=p=>p.join(','),id=key(start),dest=key(end);if(id===dest)return [[...start]];
 const nodes=new Map();
 function add(p){const k=key(p);if(!nodes.has(k))nodes.set(k,{p,edges:[]});return nodes.get(k);}
 for(const line of streets)for(let i=1;i<line.length;i++){
  const a=add(line[i-1]),b=add(line[i]),cost=Math.abs(a.p[0]-b.p[0])+Math.abs(a.p[1]-b.p[1]);
  a.edges.push({k:key(b.p),cost});b.edges.push({k:key(a.p),cost});
 }
 const distance=new Map([[id,0]]),prior=new Map(),remaining=new Set(nodes.keys());
 while(remaining.size){
  let next=null,best=Infinity;for(const k of remaining){const d=distance.get(k)??Infinity;if(d<best){best=d;next=k;}}
  if(next===null)break;if(next===dest)break;remaining.delete(next);
  for(const {k,cost} of nodes.get(next).edges)if(remaining.has(k)&&best+cost<(distance.get(k)??Infinity)){distance.set(k,best+cost);prior.set(k,next);}
 }
 if(!distance.has(dest))return [];
 const path=[nodes.get(dest).p];for(let k=dest;k!==id;){k=prior.get(k);path.unshift(nodes.get(k).p);}
 // Merge only collinear intermediate intersections; preserve every actual corner.
 return path.filter((p,i)=>!i||i===path.length-1||!((path[i-1][0]===p[0]&&p[0]===path[i+1][0])||(path[i-1][1]===p[1]&&p[1]===path[i+1][1]))).map(p=>[...p]);
}
export function villageWalkPath(from,to){return walkPathOnVillageGraph(from,to,VILLAGE_FOOT,VILLAGE_STREETS_372);}
export const VILLAGE_FOOT_390={cafe:[13,39],archive:[37,39],post:[63,39],station:[87,39],garden:[13,87],museum:[37,87],office:[63,87],clock:[87,87]};
export const VILLAGE_STREETS_390=[
 [[13,39],[37,39],[63,39],[87,39]],[[6,60],[25,60],[37,60],[63,60],[75,60],[94,60]],[[6,87],[13,87],[25,87],[37,87],[63,87],[75,87],[87,87],[94,87]],
 [[37,39],[37,60]],[[63,39],[63,60]],[[25,60],[25,87]],[[75,60],[75,87]]
];
export function villageWalkPath390(from,to){return walkPathOnVillageGraph(from,to,VILLAGE_FOOT_390,VILLAGE_STREETS_390);}
const VILLAGE_ROUTINES={
 'Mabel Kettle':[['cafe','Prepara la primera tetera.',27],['cafe','Sirve bollos junto a la ventana.',66],['cafe','Limpia el mostrador.',42]],
 'Arlo Tern':[['post','Clasifica las cartas de la mañana.',27],['cafe','Toma un té durante su descanso.',22],['clock','Recoge su reloj antes de volver a casa.',71]],
 'Elara Wick':[['archive','Ordena las fichas del catálogo.',72],['garden','Busca flores para prensar entre los libros.',24],['archive','Lee junto a la lámpara.',37]],
 'Briar Huxley':[['garden','Riega las macetas del invernadero.',73],['garden','Trasplanta unos esquejes.',62],['garden','Revisa los brotes antes de irse.',40]],
 'Jasper Rooke':[['clock','Ajusta los engranajes del taller.',26],['clock','Prueba un reloj de bolsillo.',65],['clock','Recibe a Arlo junto al banco.',33]],
 'Nora Vale':[['station','Ordena los billetes y comprueba el reloj.',22],['cafe','Descansa con una taza de té.',44],['station','Revisa los faroles del andén.',24]],
 'Tobias Reed':[['station','Encuaderna un cuaderno en el banco.',78],['archive','Consulta los antiguos registros de viaje.',78],['station','Recoge su caja de herramientas.',78]]
};
export function villageState(save,hour=new Date().getHours()){
 const phase=dayPhase(hour),i=phase==='morning'?0:phase==='afternoon'?1:2;
 const stage=railFinished(save)?2:save.storySolved?.railmap?1:0;
 const people=TOWN_RESIDENTS.map(r=>{const [place,activity,x]=VILLAGE_ROUTINES[r.name][i];return {...r,key:residentKey(r),place,activity:r.name==='Nora Vale'&&place==='station'&&stage===2?(i===0?'Revisa los billetes de la reapertura.':'Enciende los faroles del andén restaurado.'):activity,x};});
 const welcomeReady=storyCatalog('evening').every(c=>!!save.storySolved?.[c.id]);
 if(welcomeReady&&phase==='night'){
  const notes={'Nora Vale':'Comprueba los faroles de bienvenida junto al andén.','Tobias Reed':'Anota recuerdos de la bienvenida en su cuaderno.','Mabel Kettle':'Prepara las tazas para los visitantes de la tarde.'};
  for(const r of people)if(notes[r.name])r.activity=notes[r.name];
 }
 const museumOpen=storyCatalog('museum').every(c=>!!save.storySolved?.[c.id]);
 if(museumOpen){const visitor=i===0?'Elara Wick':i===1?'Tobias Reed':null,r=people.find(q=>q.name===visitor&&q.place==='archive');if(r){r.room='museum';r.activity=i===0?'Revisa las cartelas de la exposición.':'Comprueba que las fundas de conservación siguen en buen estado.';r.x=i===0?36:68;}}
 const museumPeople=people.filter(r=>r.room==='museum');
 return {phase,people,...(museumOpen?{museumPeople}:{}),...(welcomeReady?{welcomeReady:true}:{}),places:VILLAGE_PLACES.map(p=>({...p,stationStage:p.id==='station'?stage:undefined,restored:p.errand?errandState(save,p.errand).done:false,railRestored:(p.id==='archive'&&!!save.storySolved?.railmap)||(p.id==='post'&&railFinished(save)),people:people.filter(r=>r.place===p.id&&r.room!=='museum')}))};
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
  [['Nora Vale','El último viajero ya se ha marchado. Apagaré los faroles uno a uno.'],['Tobias Reed','Mañana habrá más historias que encuadernar.']],
  [['Nora Vale','La calle de bienvenida ya está iluminada. Dejaremos el banco libre para quien llegue con maleta.'],['Tobias Reed','He anotado la primera visita en el cuaderno. Me gusta que el pueblo sea un lugar donde alguien espera por ti.']]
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
 if(scene.id==='station-night'&&storyCatalog('evening').every(c=>!!save.storySolved?.[c.id]))return 3;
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
 const welcome=id==='station-night'&&v===3;
 return {key:id+':'+v,id,variant:v,place:scene.place,phase:scene.phase,people:[...scene.people],title:welcome?'Las luces de bienvenida':scene.title,lines:scene.variants[v].map(([speaker,text])=>({speaker,text})),invitation:welcome?'Ofrecer sentarte un momento con ellos.':scene.invitation,reply:welcome?'Nora sonríe. «Esta noche hay un lugar para todos.»':scene.reply,listen:welcome?'Tobias cierra el cuaderno y contempla las luces.':scene.listen};
}
export function normalizeVillageMemories(raw){
 if(!Array.isArray(raw))return [];
 const seen=new Set(),out=[];
 for(const entry of raw){
  const scene=sceneByKey(entry?.key);
  if(!scene||seen.has(scene.key)||!validPaperDate(entry.date)||!['join','listen'].includes(entry.choice))continue;
  seen.add(scene.key);out.push({key:scene.key,date:entry.date,choice:entry.choice});
 }
 return out;
}
export function villageScene(save,place,hour=new Date().getHours(),date=dateKeyLocal()){
 if(!validPaperDate(date)||!Number.isInteger(hour)||hour<0||hour>23)return null;
 const town=villageState(save,hour),p=town.places.find(p=>p.id===place);if(!p)return null;
 const scene=SCENE_CATALOG.find(s=>s.place===place&&s.phase===town.phase&&s.people.every(name=>p.people.some(r=>r.name===name)));
 if(!scene)return null;
 const entry=sceneByKey(scene.id+':'+sceneVariant(save,scene,date));
 return {...entry,date,hour,remembered:normalizeVillageMemories(save.villageMemories).some(m=>m.key===entry.key)};
}
export function recordVillageScene(save,snapshot,choice){
 if(!snapshot||!['join','listen'].includes(choice))return false;
 // Recheck the recorded start context, not the clock at the end of the dialogue.
 const live=villageScene(save,snapshot.place,snapshot.hour,snapshot.date);
 if(!live||live.key!==snapshot.key)return false;
 const entries=normalizeVillageMemories(save.villageMemories);
 if(entries.some(m=>m.key===live.key))return false;
 entries.push({key:live.key,date:live.date,choice});save.villageMemories=entries;return true;
}
export function villageSceneMemories(save,person){
 return normalizeVillageMemories(save.villageMemories).map(m=>({...sceneByKey(m.key),date:m.date,choice:m.choice})).filter(m=>!person||m.people.includes(person));
}

// Presentation only. Preserve the deterministic dossier, but avoid the old
// culprit-only generic "guarded" quotes accidentally functioning as a spoiler.
export function interviewPresentation(ac,id){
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
export function narrativeMethodScope(value,authored=false){
 const key=METHOD_SCOPE[value]||(authored?AUTHORED_SCOPE[value]:null)||'documented';
 const labels={access:'Acceso al lugar',opportunity:'Oportunidad para actuar',concealment:'Ocultación del hecho o del objeto',action:'Manipulación documentada',means:'Medio o elemento asociado',documented:'Procedimiento documentado'};
 const limits={access:'El informe acredita la vía o circunstancia de acceso. No determina por sí solo todos los detalles de la acción física.',opportunity:'El informe describe la oportunidad de actuar. No determina por sí solo cómo se produjo físicamente el incidente.',concealment:'El informe describe cómo se ocultó el hecho o el objeto. No demuestra por sí solo el mecanismo físico de la acción inicial.',action:'El informe describe la manipulación constatada. Los detalles no recogidos en el informe no forman parte de la reconstrucción.',means:'El informe documenta un medio o elemento relacionado. No prueba por sí solo todos los detalles del acto físico.',documented:'El informe sustenta el procedimiento elegido, sin afirmar detalles adicionales.'};
 return {key,label:labels[key],limit:limits[key]};
}
export function caseNarrativeBrief(ac){
 const c=ac?.caseData;if(!c)return null;
 return {title:c.title,incident:c.intro,stakes:c.stakes,scene:c.scene,time:c.crimeTime,object:c.object};
}
// Kept behind the solved state; never used to suggest an answer beforehand.
export function caseNarrativeResolution(ac){
 if(!ac?.solved||!ac.caseData?.solution)return null;
 const c=ac.caseData,scope=narrativeMethodScope(c.solution.method,!!c.storyId);
 return {incident:c.intro,stakes:c.stakes,scene:c.scene,time:c.crimeTime,object:c.object,person:c.solution.culpritName,method:c.solution.method,motive:c.solution.motive,scope,methodReport:c.clues.find(x=>x.theoryType==='method')?.text||'',motiveReport:c.clues.find(x=>x.theoryType==='motive')?.text||'',authored:!!c.storyId,explanation:c.storyId?c.solution.explanation:'Al cruzar los informes que restringen la identidad, queda una sola persona compatible: '+c.solution.culpritName+'.'};
}
export function reportContext409(ac,id){
 if(!ac?.revealed?.includes(id))return null;
 const c=ac.caseData,cl=c?.clues?.find(x=>x.id===id);if(!cl||cl.supportOnly||cl.theoryType)return null;
 const k=cl.predicateKey||'';
 if(k==='scene'||k.startsWith('route-')){const t=k==='scene'?c.crimeTime:k.slice(6);return c.times?.includes(t)?{tab:'timeline',label:'Cotejar horarios',time:t}:null;}
 if(['access','trace','role-group','item-kind','motive'].includes(k))return {tab:'suspects',label:k==='motive'?'Consultar entrevistas':'Consultar fichas'};
 return null;
}
export function reportPurpose(ac,id){
 const c=ac?.caseData;if(!c||!ac.revealed?.includes(id))return '';
 const cl=c.clues.find(x=>x.id===id);if(!cl)return '';
 if(cl.theoryType==='method')return 'Procedimiento: busca el acceso, la oportunidad, la actuación o la ocultación que documenta el informe.';
 if(cl.theoryType==='motive')return 'Motivo: explica qué pretendía conseguir alguien; no identifica por sí solo a esa persona.';
 if(cl.predicateKey==='motive')return 'Interés aparente: compara las entrevistas. No confundas este dato con el motivo final.';
 if(cl.supportOnly)return 'Contexto del expediente: sirve para entender la situación, no para descartar automáticamente a una persona.';
 return 'Identificación: contrasta este hecho con las fichas y los registros de movimientos.';
}

// Optional reminder for the player's own reconstruction, not a correctness check.
export function deductionNotebook(ac){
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
export function closureReview(ac){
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
export function normalizeComparison(ac,raw=ac?.comparison){
 const ids=(ac?.caseData?.suspects||[]).map(s=>s.id);
 if(ids.length<2)return {people:ids,clue:null};
 const saved=Array.isArray(raw?.people)?[...new Set(raw.people.filter(id=>ids.includes(id)))].slice(0,2):[];
 const people=[...saved,...ids.filter(id=>!saved.includes(id))].slice(0,2);
 const revealed=(ac.caseData.clues||[]).filter(c=>ac.revealed?.includes(c.id)).map(c=>c.id);
 return {people,clue:revealed.includes(raw?.clue)?raw.clue:null};
}
export function selectComparisonPerson(ac,slot,id){
 if(!ac||![0,1].includes(slot)||!ac.caseData?.suspects.some(s=>s.id===id))return false;
 const next=normalizeComparison(ac),other=1-slot;if(next.people[slot]===id)return false;
 if(next.people[other]===id)next.people[other]=next.people[slot];
 next.people[slot]=id;ac.comparison=next;return true;
}
export function selectComparisonClue(ac,id){
 if(!ac||!ac.caseData)return false;
 const next=normalizeComparison(ac);
 if(id!==null&&(!ac.revealed?.includes(id)||!ac.caseData.clues.some(c=>c.id===id)))return false;
 next.clue=id;ac.comparison=next;return true;
}
export function comparisonView(ac){
 const c=ac?.caseData;if(!c)return null;
 const selection=normalizeComparison(ac),board=normalizeBoard(ac);
 const clues=c.clues.filter(cl=>ac.revealed?.includes(cl.id)).map(cl=>({id:cl.id,label:cl.label,text:cl.text,source:cl.source,index:c.clues.indexOf(cl)+1,predicateKey:cl.predicateKey,theoryType:cl.theoryType}));
 const people=selection.people.map(id=>{const p=c.suspects.find(p=>p.id===id),interviewed=ac.interviewed?.includes(id)||false;
 return {id:p.id,name:p.name,role:p.role,personality:p.personality,item:p.item,access:p.access,trace:p.trace,route:Object.fromEntries(c.times.map(t=>[t,p.route[t]])),interviewed,mark:ac.marks?.[id]||'',note:board.notes.find(n=>n.person===id)?.text||'',links:board.links.filter(l=>l.person===id).map(l=>({clue:l.clue,stance:l.stance})),...(interviewed?{relation:p.relation,motiveStrength:p.motiveStrength,statement:interviewPresentation(ac,id)?.text||'',statementLabel:interviewPresentation(ac,id)?.label||'Registro',statementQuoted:!!interviewPresentation(ac,id)?.quoted}:{})};});
 return {selection,people,clues,roster:c.suspects.map(p=>({id:p.id,name:p.name,role:p.role})),times:[...c.times],crimeTime:c.crimeTime,solved:!!ac.solved};
}

// Objects in the free-roaming village are keepsakes, never case evidence.
export const VILLAGE_DISCOVERIES=[
 {id:'tea',place:'cafe',name:'Tetera de Mabel',action:'Preparar una taza',art:'tea',x:84,y:46,text:'La tetera está tibia. Mabel mezcla bergamota y un poco de miel cuando alguien necesita descansar.',memory:'El aroma de una pausa en Café Bellota.'},
 {id:'letters',place:'post',name:'Casillero de cartas',action:'Ordenar el casillero',art:'letters',x:18,y:27,text:'Cada casilla de Arlo corresponde a una calle. Las cartas que esperan aquí sólo contienen saludos y noticias del pueblo.',memory:'Las pequeñas rutas que unen a los vecinos.'},
 {id:'book',place:'archive',name:'Libro de visitas',action:'Pasar una página',art:'book',x:48,y:54,text:'Elara conserva recuerdos de quienes pasan por la sala de lectura. Las fechas hablan de visitas, no de investigaciones.',memory:'Una página tranquila entre los registros.'},
 {id:'sprout',place:'garden',name:'Maceta de camelias',action:'Regar con cuidado',art:'plant',x:88,y:48,text:'Briar deja una regadera junto a las camelias. Un poco de agua basta para que la tierra recobre su color.',memory:'Una camelia que seguirá creciendo.'},
 {id:'watch',place:'clock',name:'Reloj de bolsillo',action:'Escuchar el tic-tac',art:'clock',x:13,y:19,text:'Jasper ha dejado un reloj sobre el banco para comprobar si su tic-tac es regular. No es el reloj del expediente.',memory:'El sonido paciente de un mecanismo.'},
 {id:'map',place:'archive',name:'Plano del andén',action:'Contemplar el plano',art:'map',x:66,y:20,story:'railmap',text:'El plano histórico ha regresado al archivo. Elara lo expone para que todos puedan consultar las antiguas calles.',memory:'El viejo andén, recuperado gracias a la investigación.'},
 {id:'program',place:'post',name:'Programa de reapertura',action:'Guardar una copia',art:'program',x:66,y:22,story:'railticket',text:'La reapertura ya tiene un programa con una segunda visita para quien no cabía en la primera.',memory:'El día en que volvió a abrir la estación.'},
 {id:'ticket',place:'station',name:'Billete de muestra',action:'Examinar el billete antiguo',art:'ticket',x:10,y:30,text:'Nora guarda una muestra de los billetes de antaño. Es una pieza de la colección, no un billete válido de viaje.',memory:'El primer billete que vi en el viejo andén.'},
 {id:'stationbell',place:'station',name:'Campana del andén',action:'Escuchar la campana',art:'bell',x:82,y:22,story:'railticket',text:'La reapertura ya permite volver a escuchar el toque de la antigua campana. Nora la ha pulido con cuidado.',memory:'La campana que anuncia la nueva vida de la estación.'},
 {id:'blossom',place:'garden',name:'Primer brote del encargo',action:'Admirar el brote',art:'flower',x:50,y:68,errand:'seeds',text:'Las semillas correctas ya han dado un brote en la bandeja que Briar preparó para Mabel.',memory:'Una pequeña flor nacida de tu ayuda.'},
 {id:'museum-card',place:'museum',name:'Tarjeta de la exposición',action:'Guardar un recuerdo',art:'museum-card',x:50,y:70,story:'museum-map',text:'La tarjeta recuerda la apertura del museo y los recuerdos que las familias han compartido.',memory:'Una exposición que ayudaste a abrir para todos.'}
];
export function unlockedDiscovery(save,d){return (!d.story||!!save.storySolved?.[d.story])&&(!d.errand||errandState(save,d.errand).done);}
export function normalizeDiscoveries(save,raw=save.discoveries){
 if(!Array.isArray(raw))return [];
 return [...new Set(raw.filter(id=>VILLAGE_DISCOVERIES.some(d=>d.id===id&&unlockedDiscovery(save,d))))];
}
export function discoveryList(save,place=null){const owned=normalizeDiscoveries(save);return VILLAGE_DISCOVERIES.filter(d=>!place||d.place===place).map(d=>({...d,available:unlockedDiscovery(save,d),collected:owned.includes(d.id)}));}
export function collectDiscovery(save,id,place){
 const d=VILLAGE_DISCOVERIES.find(x=>x.id===id&&x.place===place);if(!d||!unlockedDiscovery(save,d))return false;
 const owned=normalizeDiscoveries(save);if(owned.includes(id))return false;
 save.discoveries=[...owned,id];return true;
}
const TOWN_REACTIONS={
 'Mabel Kettle':[{story:'evening-board',text:'El cartel del caballete ya se ve desde la calle. Y tengo una taza extra para los visitantes.'},{story:'recipe',text:'La libreta volvió seca y a salvo. Hoy he preparado los bollos que pudimos recuperar.'},{story:'railticket',text:'Arlo me explicó cómo organizar las dos visitas. Ahora puedo invitar a nuestras vecinas sin quitar sitio a nadie.'},{errand:'seeds',text:'Las semillas que encontraste crecen junto a mi ventana. Gracias por ayudarme a elegir el paquete.'}],
 'Arlo Tern':[{story:'evening-board',text:'Los nombres de las dos reservas están comprobados. Ahora nadie espera a la persona equivocada.'},{story:'railticket',text:'El cartel de la reapertura ya está colgado. Las antiguas trabajadoras tienen su segunda visita.'},{story:'railmap',text:'El plano recuperado está a salvo en el archivo. La exposición puede continuar.'},{errand:'post',text:'La ruta de los sobres ya no se me mezcla. He colocado las etiquetas en su orden correcto.'}],
 'Elara Wick':[{story:'railmap',text:'He enmarcado el plano del andén. Esta vez no tendrá que salir del archivo para consultarlo.'},{story:'ribbon',text:'El acta corregida de la feria está archivada. Fue bueno que esperaras a comprobar las papeletas.'},{errand:'clock',text:'Gracias por recordar la hora del reloj. La sala de lectura vuelve a tener su tic-tac.'}],
 'Briar Huxley':[{story:'railmap',text:'Con la copia del plano puedo comparar las lindes sin retirar el original. He aprendido la lección.'},{errand:'seeds',text:'He separado un brote para Mabel. Las flores de sombra necesitaban precisamente ese paquete.'}],
 'Nora Vale':[{story:'evening-board',text:'Los faroles de bienvenida están listos. Gracias por ayudar a que nadie llegue sin un lugar al que ir.'},{story:'railticket',text:'La reapertura está confirmada. He dejado la campana y los billetes listos para recibir al pueblo.'},{story:'railmap',text:'Con el plano recuperado ya sabemos dónde colocar los carteles del andén.'}],
 'Tobias Reed':[{story:'railticket',text:'Preparé cuadernos para los visitantes de la estación. Qué bien ver el andén con vida de nuevo.'},{story:'railmap',text:'El plano vuelve a estar en el archivo. Elara me ha permitido consultar una copia.'}],
 'Jasper Rooke':[{story:'evening-board',text:'El cristal del farol está firme. Lo reviso cada tarde antes de que caiga la noche.'},{story:'ribbon',text:'La cinta no valía estropear la feria. Me alegro de que terminara bien para todos.'},{errand:'clock',text:'Ya tengo el mecanismo revisado. El reloj de la biblioteca marcha de nuevo.'}]
};
export function contextualResidentLine(save,r,date=dateKeyLocal()){
 const available=(r.fixed?TOWN_REACTIONS[r.name]||[]:[]).filter(x=>x.story?!!save.storySolved?.[x.story]:errandState(save,x.errand).done);
 const key=r.key||residentKey(r),paper=paperResidentReaction(save,r,date);
 if(paper)return paper;
 return available.length?available[hashString(date+key+'|reactions')%available.length].text:residentLine(r,date);
}

// Authored independent deduction: all four symbols are used exactly once.
export const CARILLON_SYMBOLS=['sun','moon','leaf','star'];
export const CARILLON_CLUES=[
 {id:'pair',place:'archive',name:'Croquis del mecanismo',text:'La luna se encuentra inmediatamente a la derecha de la hoja.',x:18,y:20},
 {id:'order',place:'cafe',name:'Verso de la plaza',text:'Primero canta el sol y después la estrella; no tienen por qué estar juntos.',x:51,y:23},
 {id:'first',place:'garden',name:'Azulejo del jardín',text:'La hoja aparece antes que el sol, aunque entre ambos puede haber otro símbolo.',x:30,y:31}
];
export function carillonMatches(discs,clues=CARILLON_CLUES.map(c=>c.id)){
 if(!Array.isArray(discs)||discs.length!==4||new Set(discs).size!==4||discs.some(s=>!CARILLON_SYMBOLS.includes(s)))return false;
 const pos=id=>discs.indexOf(id);
 return (!clues.includes('pair')||pos('moon')===pos('leaf')+1)&&(!clues.includes('order')||pos('sun')<pos('star'))&&(!clues.includes('first')||pos('leaf')<pos('sun'));
}
export function normalizeCarillon(raw){
 const discs=Array.isArray(raw?.discs)&&raw.discs.length===4&&raw.discs.every(s=>CARILLON_SYMBOLS.includes(s))?[...raw.discs]:Array(4).fill('sun');
 const begun=raw?.begun===true,seen=begun&&Array.isArray(raw?.seen)?[...new Set(raw.seen.filter(id=>CARILLON_CLUES.some(c=>c.id===id)))]:[];
 return {begun,seen,discs,solved:begun&&raw?.solved===true&&seen.length===CARILLON_CLUES.length&&carillonMatches(discs)};
}
export function startCarillon(save){save.carillon=normalizeCarillon(save.carillon);if(save.carillon.begun)return false;save.carillon.begun=true;return true;}
export function readCarillonClue(save,id,place){
 const c=CARILLON_CLUES.find(c=>c.id===id&&c.place===place),s=normalizeCarillon(save.carillon);if(!c||!s.begun||s.seen.includes(id))return false;
 s.seen.push(id);save.carillon=s;return true;
}
export function rotateCarillon(save,slot,delta){
 const s=normalizeCarillon(save.carillon);if(!s.begun||s.solved||!Number.isInteger(slot)||slot<0||slot>=4||![-1,1].includes(delta))return false;
 s.discs[slot]=CARILLON_SYMBOLS[(CARILLON_SYMBOLS.indexOf(s.discs[slot])+delta+4)%4];save.carillon=s;return true;
}
export function resetCarillon(save){const s=normalizeCarillon(save.carillon);if(!s.begun||s.solved)return false;s.discs=Array(4).fill('sun');save.carillon=s;return true;}
export function solveCarillon(save){
 const s=normalizeCarillon(save.carillon);if(s.solved)return 'done';if(!s.begun||s.seen.length!==CARILLON_CLUES.length)return 'incomplete';
 if(!carillonMatches(s.discs))return 'incorrect';s.solved=true;save.carillon=s;save.coins+=40;return 'success';
}

// Four recovered tiles of an old station illustration. Separate from cases.
export const MOSAIC_TARGETS=['bird','key','bell','leaf'];
export const MOSAIC_OBJECTS=['jug','bird','book','clock','lantern','key','cup','shell','bell','bottle','leaf','globe'];
export const MOSAIC_START=['bell','bird','leaf','key'];
export function mosaicMatches(order){return Array.isArray(order)&&order.length===4&&order.every((x,i)=>x===MOSAIC_TARGETS[i]);}
export function normalizeMosaic(raw){
 const begun=raw?.begun===true,found=begun&&Array.isArray(raw?.found)?[...new Set(raw.found.filter(x=>MOSAIC_TARGETS.includes(x)))]:[];
 const order=found.length===4&&Array.isArray(raw?.order)&&raw.order.length===4&&new Set(raw.order).size===4&&raw.order.every(x=>MOSAIC_TARGETS.includes(x))?[...raw.order]:[...MOSAIC_START];
 return {begun,found,order,solved:begun&&found.length===4&&raw?.solved===true&&mosaicMatches(order)};
}
export function beginMosaic(save){const s=normalizeMosaic(save.mosaic);if(s.begun)return false;s.begun=true;save.mosaic=s;return true;}
export function findMosaic(save,id){const s=normalizeMosaic(save.mosaic);if(!s.begun||s.solved||!MOSAIC_TARGETS.includes(id)||s.found.includes(id))return false;s.found.push(id);save.mosaic=s;return true;}
export function swapMosaic(save,a,b){const s=normalizeMosaic(save.mosaic);if(!s.begun||s.solved||s.found.length!==4||!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>3||b>3||a===b)return false;[s.order[a],s.order[b]]=[s.order[b],s.order[a]];save.mosaic=s;return true;}
export function solveMosaic(save){const s=normalizeMosaic(save.mosaic);if(s.solved)return 'done';if(s.found.length!==4)return 'incomplete';if(!mosaicMatches(s.order))return 'incorrect';s.solved=true;save.mosaic=s;save.coins+=45;return 'success';}

// Observation excerpts are taken exclusively from the existing report; never from
// culprit IDs, matches or suspect data. No changes to the deterministic generator.
export function observationFields(cl){
 if(!cl||typeof cl.text!=='string')return [];
 const key=cl.predicateKey||'', terms=[...new Set([...cl.text.matchAll(/\*\*(.*?)\*\*/g)].map(m=>m[1]).filter(x=>x.trim()))];
 const fields=(terms.length?terms:[cl.text]).map((value,i)=>({id:'f'+i,value,kind:/^\d{2}:\d{2}$/.test(value)?'time':TRACES.includes(value)?'trace':ACCESS.includes(value)?'access':(key==='scene'||key.startsWith('route-'))?'location':ITEMS.includes(value)?'object':'document'}));
 return [...fields,{id:'source',value:String(cl.source||''),kind:'source'}];
}
export function normalizeObservations(ac){
 const raw=ac?.observations, out={};if(!raw||typeof raw!=='object')return out;
 for(const cl of ac.caseData?.clues||[]){const keys=observationFields(cl).map(f=>f.id),seen=Array.isArray(raw[cl.id])?[...new Set(raw[cl.id].filter(k=>keys.includes(k)))]:[];if(seen.length)out[cl.id]=seen;}
 return out;
}
export function observeField(ac,id,field){
 const cl=ac?.caseData?.clues.find(c=>c.id===id);if(!cl||ac.solved||ac.revealed?.includes(id))return false;
 const fields=observationFields(cl);if(!fields.some(f=>f.id===field))return false;
 const o=normalizeObservations(ac),seen=o[id]||[];if(seen.includes(field))return false;
 o[id]=[...seen,field];ac.observations=o;return true;
}
export function observationReady(ac,id){
 const cl=ac?.caseData?.clues.find(c=>c.id===id);if(!cl)return false;
 const seen=normalizeObservations(ac)[id]||[];return observationFields(cl).every(f=>seen.includes(f.id));
}

// Personal timeline board. All movements are copied from public, verified routes.
// No clue matching, guilt inference or case scoring is used here.
export function normalizeRouteBoard(ac){
 const c=ac?.caseData;if(!c)return {people:[],time:'',pins:[]};
 const ids=c.suspects.map(s=>s.id),t=c.times,raw=ac.routeBoard||{};
 const people=[];for(const id of [...(Array.isArray(raw.people)?raw.people:[]),...ids])if(ids.includes(id)&&!people.includes(id)&&people.length<2)people.push(id);
 const time=t.includes(raw.time)?raw.time:t.includes(c.crimeTime)?c.crimeTime:t[0];
 const pins=[];if(Array.isArray(raw.pins))for(const p of raw.pins){if(!p||!ids.includes(p.person)||!t.includes(p.time)||pins.some(x=>x.person===p.person&&x.time===p.time))continue;pins.push({person:p.person,time:p.time,note:typeof p.note==='string'?p.note.slice(0,240):''});}
 return {people,time,pins};
}
export function routeBoardView(ac){
 const c=ac?.caseData;if(!c)return null;const state=normalizeRouteBoard(ac);
 const roster=c.suspects.map(s=>({id:s.id,name:s.name,role:s.role,route:Object.fromEntries(c.times.map(t=>[t,s.route[t]]))}));
 return {state,roster,people:state.people.map(id=>roster.find(s=>s.id===id)),times:[...c.times],crimeTime:c.crimeTime,scene:c.scene,pins:state.pins.map(p=>{const s=roster.find(s=>s.id===p.person);return {...p,name:s.name,place:s.route[p.time]};})};
}
export function routeBoardPerson(ac,slot,id){
 if(!ac?.caseData||![0,1].includes(slot)||!ac.caseData.suspects.some(s=>s.id===id))return false;
 const s=normalizeRouteBoard(ac),other=s.people.indexOf(id);if(other===slot)return false;
 if(other>=0)[s.people[slot],s.people[other]]=[s.people[other],s.people[slot]];else s.people[slot]=id;
 ac.routeBoard=s;return true;
}
export function routeBoardTime(ac,time){if(!ac?.caseData?.times.includes(time))return false;const s=normalizeRouteBoard(ac);if(s.time===time)return false;s.time=time;ac.routeBoard=s;return true;}
export function toggleRoutePin(ac,person,time){
 if(!ac?.caseData?.times.includes(time)||!ac.caseData.suspects.some(s=>s.id===person)||ac.solved)return false;
 const s=normalizeRouteBoard(ac),i=s.pins.findIndex(p=>p.person===person&&p.time===time);if(i>=0)s.pins.splice(i,1);else s.pins.push({person,time,note:''});
 ac.routeBoard=s;return true;
}
export function routePinNote(ac,person,time,note){
 if(!ac||ac.solved)return false;const s=normalizeRouteBoard(ac),p=s.pins.find(p=>p.person===person&&p.time===time);if(!p)return false;p.note=String(note||'').slice(0,240);ac.routeBoard=s;return true;
}

// Independent daily short mysteries; their seed and save never enter the case generator.
export const PAPER_SYMBOLS=['sun','moon','leaf','star'];
export const PAPER_COLORS=['roja','verde','azul','dorada'];
const PAPER_THEMES=[
 {id:'post',title:'El envío equivocado',intro:'Arlo encontró ocho paquetes en el casillero equivocado. Tres registros pertenecen al envío que debe entregar.',object:'Paquete',source:['Etiqueta del remitente','Nota del cartero','Registro de llegada'],fields:['Sello','Cinta','Llegada'],ending:'Arlo recupera el envío correcto y vuelve a su ruta.'},
 {id:'station',title:'La maleta sin dueño',intro:'Ocho maletas esperan en la estación. Elara recuperó tres detalles de la ficha de una viajera.',object:'Maleta',source:['Dibujo de la etiqueta','Descripción de la correa','Billete de llegada'],fields:['Etiqueta','Correa','Llegada'],ending:'La maleta vuelve a su dueña antes de que salga el tren.'},
 {id:'cafe',title:'La reserva extraviada',intro:'Mabel perdió el nombre de una reserva. Conserva ocho fichas idénticas a primera vista y tres anotaciones de la mesa.',object:'Reserva',source:['Marca de la tarjeta','Apunte del mantel','Hora de reserva'],fields:['Marca','Mantel','Hora'],ending:'Mabel coloca la tarjeta correcta en la mesa y sirve el té.'}
];
export function validPaperDate(date){if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;const d=new Date(date+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===date;}
export function generateNewspaper(date){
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
export function newspaperMatches(card,clues){return !!card&&clues.every(c=>c.op==='eq'?card[c.key]===c.value:c.op==='neq'?card[c.key]!==c.value:c.op==='before'?card[c.key]<c.value:c.op==='after'?card[c.key]>c.value:false);}
export function normalizePaperEntry(date,raw){
 const game=generateNewspaper(date);if(!game)return null;
 const ids=game.cards.map(c=>c.id),seen=Array.isArray(raw?.seen)?[...new Set(raw.seen.filter(x=>game.clues.some(c=>c.id===x)))]:[],excluded=Array.isArray(raw?.excluded)?[...new Set(raw.excluded.filter(x=>ids.includes(x)))]:[];
 const chosen=ids.includes(raw?.chosen)?raw.chosen:null,solved=raw?.solved===true&&seen.length===game.clues.length&&chosen===game.target;
 return {seen,excluded:excluded.filter(x=>x!==chosen),chosen,solved};
}
export function normalizeNewspapers(raw){const result={};if(!raw||typeof raw!=='object')return result;for(const [date,value] of Object.entries(raw)){const entry=normalizePaperEntry(date,value);if(entry)result[date]=entry;}return result;}
export function newspaperState(save,date){return normalizePaperEntry(date,save.newspaper?.[date]);}
function paperSet(save,date,state){if(!save.newspaper||typeof save.newspaper!=='object')save.newspaper={};save.newspaper[date]=state;}
function paperEditable(save,date){const s=newspaperState(save,date);return validPaperDate(date)&&date<=dateKeyLocal()&&s&&!s.solved?s:null;}
export function readPaperClue(save,date,id){const s=paperEditable(save,date),g=generateNewspaper(date);if(!s||!g.clues.some(c=>c.id===id)||s.seen.includes(id))return false;s.seen.push(id);paperSet(save,date,s);return true;}
export function choosePaperCard(save,date,id){const s=paperEditable(save,date),g=generateNewspaper(date);if(!s||!g.cards.some(c=>c.id===id)||s.excluded.includes(id))return false;s.chosen=s.chosen===id?null:id;paperSet(save,date,s);return true;}
export function excludePaperCard(save,date,id){const s=paperEditable(save,date),g=generateNewspaper(date);if(!s||!g.cards.some(c=>c.id===id))return false;if(s.excluded.includes(id))s.excluded=s.excluded.filter(x=>x!==id);else{s.excluded.push(id);if(s.chosen===id)s.chosen=null;}paperSet(save,date,s);return true;}
export function solveNewspaper(save,date){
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
export function sequencePermutations(items){return items.length<=1?[items.slice()]:items.flatMap((x,i)=>sequencePermutations(items.filter((_,j)=>i!==j)).map(p=>[x,...p]));}
export function sequenceMatches(order,clues){return Array.isArray(order)&&clues.every(c=>{
 const a=order.indexOf(c.a),b=order.indexOf(c.b);if(a<0)return false;
 return c.op==='at'?a===c.pos:b<0?false:c.op==='before'?a<b:c.op==='next'?b===a+1:c.op==='apart'?Math.abs(a-b)>1:c.op==='gap'?b===a+2:false;
});}
export function generateSequence(date){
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
export function normalizeSequenceEntry(date,raw){
 const g=generateSequence(date);if(!g)return null;const ids=g.cards.map(c=>c.id);
 const seen=Array.isArray(raw?.seen)?[...new Set(raw.seen.filter(id=>g.clues.some(c=>c.id===id)))]:[];
 const order=Array.isArray(raw?.order)&&raw.order.length===ids.length&&new Set(raw.order).size===ids.length&&raw.order.every(id=>ids.includes(id))?[...raw.order]:[...g.initial];
 return {seen,order,solved:raw?.solved===true&&seen.length===g.clues.length&&sequenceMatches(order,g.clues)};
}
export function normalizeSequences(raw){const result={};if(!raw||typeof raw!=='object')return result;for(const [date,value] of Object.entries(raw)){const entry=normalizeSequenceEntry(date,value);if(entry)result[date]=entry;}return result;}
export function sequenceState(save,date){return normalizeSequenceEntry(date,save.paperSequences?.[date]);}
function sequenceSet(save,date,state){if(!save.paperSequences||typeof save.paperSequences!=='object')save.paperSequences={};save.paperSequences[date]=state;}
function sequenceEditable(save,date){const s=sequenceState(save,date);return validPaperDate(date)&&date<=dateKeyLocal()&&s&&!s.solved?s:null;}
export function readSequenceClue(save,date,id){const s=sequenceEditable(save,date),g=generateSequence(date);if(!s||!g.clues.some(c=>c.id===id)||s.seen.includes(id))return false;s.seen.push(id);sequenceSet(save,date,s);return true;}
export function swapSequence(save,date,a,b){const s=sequenceEditable(save,date);if(!s||![a,b].every(i=>Number.isInteger(i)&&i>=0&&i<s.order.length)||a===b)return false;[s.order[a],s.order[b]]=[s.order[b],s.order[a]];sequenceSet(save,date,s);return true;}
export function resetSequence(save,date){const s=sequenceEditable(save,date);if(!s)return false;s.order=generateSequence(date).initial;sequenceSet(save,date,s);return true;}
export function solveSequence(save,date){
 if(!validPaperDate(date)||date>dateKeyLocal())return 'invalid';const g=generateSequence(date),s=sequenceState(save,date);
 if(s.solved)return 'done';if(s.seen.length!==g.clues.length)return 'incomplete';if(!sequenceMatches(s.order,g.clues))return 'incorrect';
 s.solved=true;sequenceSet(save,date,s);save.coins+=15;return 'success';
}

// Collection summaries use normalized save flags, not re-generating every puzzle
// during browsing. A date counts once even when both independent modes are solved.
export function collectionSummary(save,today=dateKeyLocal()){
 const ids=new Set([...Object.keys(save.newspaper||{}),...Object.keys(save.paperSequences||{})]);let objects=0,sequences=0,days=0,complete=0;
 for(const d of ids){if(!validPaperDate(d)||d>today)continue;const o=save.newspaper?.[d]?.solved===true,q=save.paperSequences?.[d]?.solved===true;if(o)objects++;if(q)sequences++;if(o||q)days++;if(o&&q)complete++;}
 const milestones=[1,3,7,15],volumes=milestones.filter(n=>days>=n).length;
 return {objects,sequences,days,complete,volumes,next:milestones.find(n=>n>days)||null};
}
export function collectionMonth(save,month,filter='all',today=dateKeyLocal()){
 if(typeof month!=='string'||!/^\d{4}-\d{2}$/.test(month)||!validPaperDate(month+'-01')||month>today.slice(0,7))return [];
 const days=[];for(let i=1;i<=31;i++){const date=month+'-'+String(i).padStart(2,'0');if(!validPaperDate(date)||date>today)break;const objects=save.newspaper?.[date]?.solved===true,sequences=save.paperSequences?.[date]?.solved===true;
  const status=objects&&sequences?'complete':objects||sequences?'partial':'pending';if(filter==='complete'&&status!=='complete'||filter==='solved'&&status==='pending'||filter==='pending'&&status==='complete')continue;
  days.push({date,objects,sequences,status});
 }return days.reverse();
}
export const COLLECTION_MEMORIES=[
 {id:'post',title:'La ruta de los sobres',hint:'Ayuda a Arlo con el reparto.',kind:'errand',route:'errands'},
 {id:'seeds',title:'Semillas para el jardín',hint:'Encuentra el paquete de Mabel.',kind:'errand',route:'errands'},
 {id:'clock',title:'El reloj de la biblioteca',hint:'Reconstruye la hora del reloj.',kind:'errand',route:'errands'},
 {id:'carillon',title:'El carillón de la plaza',hint:'Encuentra los tres indicios y restaura el mecanismo.',kind:'carillon',route:'carillon'},
 {id:'mosaic',title:'La imagen perdida',hint:'Recupera las cuatro placas del archivo.',kind:'mosaic',route:'mosaic'},
 {id:'festival',title:'La feria de invierno',hint:'Cierra los tres capítulos de la feria.',kind:'festival',route:'story'},
 {id:'rail',title:'El último tren',hint:'Cierra los dos capítulos de la estación.',kind:'rail',route:'rail'},
 {id:'museum',title:'El museo de las pequeñas historias',hint:'Abre la exposición del pueblo.',kind:'museum',route:'museum'},
 {id:'evening',title:'Una noche de bienvenida',hint:'Prepara los tres recuerdos de bienvenida.',kind:'evening',route:'evening'}
];
export function collectionMemories(save){return COLLECTION_MEMORIES.map(m=>({...m,done:m.kind==='errand'?errandState(save,m.id).done:m.kind==='carillon'?normalizeCarillon(save.carillon).solved:m.kind==='mosaic'?normalizeMosaic(save.mosaic).solved:m.kind==='festival'?festivalUnlocked(save):m.kind==='museum'?storyCatalog('museum').every(c=>!!save.storySolved?.[c.id]):m.kind==='evening'?storyCatalog('evening').every(c=>!!save.storySolved?.[c.id]):railFinished(save)}));}
export function paperResidentReaction(save,r,date){
 if(!r.fixed||!validPaperDate(date))return '';
 const o=save.newspaper?.[date]?.solved===true?generateNewspaper(date).theme.id:'',q=save.paperSequences?.[date]?.solved===true?generateSequence(date).theme.id:'';
 if(r.name==='Arlo Tern'&&(o==='post'||q==='route'))return 'He leído la edición de la Gaceta. Gracias por ayudar con el reparto.';
 if(r.name==='Mabel Kettle'&&o==='cafe')return 'La reserva de la Gaceta está aclarada. Ya puedo poner el mantel que corresponde.';
 if(r.name==='Elara Wick'&&o==='station')return 'La maleta que aparecía en la Gaceta vuelve a su dueña. Me alegra que la encontraras.';
 if(q==='visitors'&&r.name==='Elara Wick')return 'La lista de visitas de la plaza ya está en el orden correcto. La Gaceta ha quedado impecable.';
 if(q==='shelf'&&r.name==='Jasper Rooke')return 'He visto la exposición de la Gaceta. Los cinco objetos ya vuelven a estar colocados.';
 return '';
}
