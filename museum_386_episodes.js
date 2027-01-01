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
