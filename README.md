# 🔎 Misterios de Bramblewick

Juego web cozy de deducción pensado para sesiones de 5–35 minutos. No tiene backend, cuentas ni dependencias externas: funciona como sitio estático en GitHub Pages y guarda automáticamente la partida en `localStorage`.

## Qué incluye

- **Caso diario determinista**: una fecha siempre produce el mismo expediente.
- **Archivo por fecha sin caducidad**: abre cualquier caso diario anterior; no hay rachas ni castigo por saltarse días.
- **Casos infinitos** en tres tamaños: rápido, normal y largo.
- **45 tipos de incidente narrativo** combinados con escenas, sospechosos, motivos, métodos, objetos y recorridos procedurales.
- **Motor procedural validado**: cada caso se genera con una única solución lógica según el conjunto completo de pistas.
- Personas sospechosas con actividad, objeto, acceso, rastro, contexto de entrevista y cronología.
- Pistas revelables, entrevistas, marcas personales y **reconstrucción final en 3 partes: responsable + método + motivo**. Un intento incorrecto informa solo de cuántas piezas encajan, no de cuáles.
- Economía ligera, reputación, niveles, estadísticas, medallas y decoración de oficina.
- Guardado automático tras cada acción.
- Exportar/importar partida en JSON.
- PWA/offline: `manifest.webmanifest` + `sw.js`.
- Responsive para móvil y escritorio, sin librerías externas.

## Publicar en GitHub Pages

1. Crea un repositorio nuevo en GitHub, por ejemplo `bramblewick-mysteries`.
2. Sube **todo el contenido de esta carpeta a la raíz** del repositorio.
3. En GitHub abre **Settings → Pages**.
4. En **Build and deployment**, selecciona **Deploy from a branch**.
5. Elige la rama `main` y la carpeta `/ (root)`.
6. Guarda. GitHub te mostrará la URL pública cuando el despliegue esté listo.

En iPhone, abre esa URL en Safari y usa **Compartir → Añadir a pantalla de inicio** para usarlo como una web app.

## Ejecutar en local

Puedes abrir `index.html` directamente con doble clic: la página carga `app.js`, un bundle autocontenido compatible con `file://`. Si prefieres probar exactamente como se servirá en GitHub Pages:

```bash
npm run serve
```

Luego abre `http://localhost:8080`.

## Tests del motor

Requiere Node 18+.

```bash
npm test
```

La suite incluida genera y valida **15.000 casos procedurales** (5.000 por modo), comprueba unicidad lógica, determinismo y colisiones de firmas; además valida **4.018 casos diarios consecutivos entre 2026 y 2036 sin repeticiones exactas**. `smoke-ui.mjs` prueba arranque, navegación, creación de caso, autosave, pista, entrevista, que **acertar solo al culpable no resuelva el caso**, reconstrucción completa y recompensa.

## Estructura

- `index.html` — shell de la aplicación.
- `styles.css` — interfaz responsive.
- `engine.js` — PRNG, generador procedural, validación, economía y progresión.
- `game.js` — UI, navegación, guardado y acciones de juego.
- `tests.mjs` — tests masivos del motor.
- `smoke-ui.mjs` — smoke test de la interfaz y persistencia.
- `sw.js` — caché offline.
- `manifest.webmanifest` — instalación como PWA.
- `icon-192.png`, `icon-512.png` — iconos de la app.

## Cómo funciona la generación

Los casos parten de una semilla numérica. El motor construye sospechosos, cronologías, atributos y un culpable; después genera predicados de pista compatibles con ese culpable. Los accesos, rastros y recorridos tienen coincidencias deliberadas para que ninguna pista aislada identifique por sí sola al culpable. El motor selecciona un conjunto cuya intersección deja exactamente una solución y `verifyCase()` vuelve a resolver el expediente automáticamente antes de considerarlo válido.

Los casos diarios usan una semilla derivada de `fecha + versión fija del generador`, así que una actualización de interfaz o reglas de resolución no cambia retrospectivamente el caso de una fecha. Los casos libres usan un contador persistente; al crear uno nuevo avanza al siguiente seed.

## Guardado

La clave actual es:

```text
bramblewick_mysteries_save_v1
```

Todo se guarda localmente en el navegador. Si se borran los datos de Safari/Chrome, se borra la partida salvo que antes se haya exportado desde **Progreso → Exportar partida**.

## Abrir directamente sin servidor

Esta versión también funciona haciendo doble clic en `index.html` (`file://`). La interfaz usa `app.js`, un bundle sin imports de módulos, precisamente para evitar el bloqueo de JavaScript que algunos navegadores aplican a módulos locales.

Para GitHub Pages sigue funcionando igual y, cuando se sirve por HTTPS, activa además la PWA/service worker.


## Cambios de la v1.2.0

- Corregido el sistema de modales: los botones de cerrar y comprobar la reconstrucción vuelven a responder correctamente en móvil y escritorio.
- La reconstrucción conserva tus selecciones tras un intento fallido.
- Textos y etiquetas reescritos para explicar mejor qué significa cada dato del expediente.
- Los oficios se muestran con descripciones neutrales y más naturales en español.
- Eliminadas pistas demasiado artificiales (por ejemplo, deducir por la longitud del nombre del oficio).
- Métodos y motivos ahora se eligen según el tipo de caso para evitar combinaciones narrativamente absurdas.
- Resultado final ampliado con explicación de por qué encajan responsable, método y motivo.
- Mejoras de accesibilidad táctil y de lectura en la hoja de resolución móvil.

## v1.3.0 — El diario del detective
- Dirección artística: pueblo ilustrado en SVG, perfiles de sospechosos dibujados y expedientes que recuerdan a una carpeta de investigación.
- Tipografía editorial y navegación con pictogramas propios; contadores visuales de entrevistas y pruebas.
- Retratos derivados exclusivamente del nombre, sin transmitir información sobre el culpable. Las carpetas de pruebas son decorativas y el texto sigue siendo la evidencia válida.
- Conserva semillas, casos y clave de guardado de 1.2.0. El motor y las reglas de puntuación no cambian.
- Regenerar el archivo autocontenido con `npm run build` después de modificar el motor o la interfaz.
- Siguiente iteración: oficina ilustrada con decoración visible y mapa de lugares interactivo, sin alterar los casos existentes.

## v1.4.0 — Las calles de Bramblewick
- Nueva vista de investigación principal: mapa esquemático con edificios ilustrados y registros de ocupación por hora.
- Visita un lugar, selecciona otra hora, habla con las personas que figuran en el registro y abre la carpeta de pistas desde la escena del caso. Entrevistas y progreso se guardan igual que antes.
- Los edificios no son pistas inventadas: sus ocupantes proceden literalmente de la cronología del expediente, sin modificar el motor. La tabla completa sigue disponible.
- Caché PWA vinculada a versión; navegación online primero con fallback local y eliminación limitada a cachés propias.
- Próxima versión: oficina ilustrada interactiva, con el mobiliario comprado visible en la habitación y una tienda que parezca un juego.

## v1.5.0 — El despacho del detective
- Oficina ilustrada con mobiliario de roble y objetos dibujados individualmente. La tienda ofrece previsualización antes de comprar y los diez objetos aparecen en posiciones propias cuando los colocas.
- El escritorio abre la investigación, el tablón el archivo. Toca los objetos colocados para examinarlos y devolverlos al inventario. No cambia la economía ni se pierde ninguna compra anterior.
- Siguiente: residentes con identidad persistente, relaciones y memoria narrativa de casos cerrados, sin cambiar las semillas históricas ni confundir personalidad con culpabilidad.

## v1.6.0 — Caras conocidas
- Cinco habitantes permanentes con nombres, oficios, lugares, amistades y charlas propias. Una visita diaria determinista en el despacho o inicio, sin castigo por no jugar.
- El cuaderno registra a las personas de expedientes cerrados, si se entrevistaron realmente y quién compartió el expediente. Puedes volver a visitar y charlar con ellas. Las visitas cuentan una vez por vecino y fecha sin generar monedas.
- Identidad del expediente por nombre y oficio; recuerdos y vínculos no son pistas ni establecen culpabilidad. No se alteraron generador, semilla histórica, economía ni solución.
- Importación conserva guardados anteriores; si el expediente activo anterior está resuelto, se obtiene su recuerdo exacto. No se inventan entrevistas de archivos previos. Memoria acotada a 800 residentes y 6 recuerdos por persona para respetar el espacio local.
- `npm test` añade `residents.test.mjs` (memoria, contactos, idempotencia, visitas, migraciones y conservación del motor).
- Próxima versión: pruebas físicas, investigación visual de los objetos y nuevas mecánicas de deducción sin inventar hechos procedurales.

## v1.7.0 — Mesa de pruebas y tablero
- Mesa de pruebas ilustrada: sobres numerados, inspección ampliada de informes, iconografía de llaves, documentos, rastros, objetos y análisis; los lugares y horas de una pista proceden de su texto real.
- Tablero interactivo: selecciona un retrato, consulta sus atributos, conecta las pruebas que has abierto y clasifica tu hipótesis por encaja/contradice/por comprobar. Quitar o cambiar un hilo es reversible; no revela la solución.
- Notas personales por sospechoso, guardadas automáticamente; sin efectos en reputación o recompensas. Las ilustraciones recrean el indicio y nunca añaden hechos.
- `board.test.mjs` verifica vínculos válidos, notas, identidad de los casos, importación, rechazo de pistas ocultas y deduplicación.
- Próxima fase: sesiones diarias de narración, mayor variedad de casos, audio original opcional y ambientación que cambia con el día.

## v1.8.0 — La feria de invierno
- Nuevo modo Historia, dos casos escritos a mano que comparten los cinco vecinos permanentes. En el primero se pierde la libreta de recetas, en el segundo una copia debe llegar a la feria de invierno.
- Cada caso combina declaraciones únicas, cronología y pistas con una deducción de tres partes; ninguna pista de identidad aislada identifica al culpable. Finales narrativos y desbloqueo secuencial sin rachas ni espera.
- Los casos se pueden repetir sin volver a recibir recompensa; fichas de los vecinos recuerdan la historia. La campaña se guarda independientemente de los diarios y casos libres.
- `story.test.mjs` comprueba las dos soluciones, intersección lógica, declaración de cada personaje, identidades enlazadas, desbloqueo, recompensa única y compatibilidad de guardados.
- Próximo: ampliar el relato con un tercer capítulo distinto, objetivos de la feria y ambientación audiovisual opcional.

## v1.9.0 — Una feria para recordar
- Tercer capítulo, centrado en un recuento de votos alterado. La presencia, llave y rastro dejan exactamente dos candidatos con cualquier par de pistas; las tres juntas identifican una única persona. Método y motivo tienen sus propias pruebas.
- Ilustración nueva de la feria iluminada y epílogo. Al completar el tercer capítulo se obtiene un recuerdo visible en el despacho y un álbum de siete postales. Una postal distinta rota cada día y vuelve cada semana; no produce monedas ni exige rachas.
- Los guardados de 1.8 mantienen los capítulos completados y desbloquean el tercero, sin cambiar el contenido previo.
- `festival.test.mjs` verifica unicidad y necesidad conjunta de las pistas, desbloqueo de guardados, siete postales, rotación, idempotencia y ausencia de explotación de recompensas.
- Próxima fase: banda sonora original y efectos opcionales, ambiente de día/noche y transiciones suaves, con controles de volumen y sin audio automático.

## v2.0.0 — La radio del despacho
- Partitura instrumental original de ocho compases producida con Web Audio (sin archivos externos ni servicios), con efectos suaves al abrir un sobre, enlazar/escribir una nota y cerrar un expediente.
- Altavoz en la cabecera; volumen y controles de música, efectos y movimiento en Progreso. Silencio de inicio incluso al volver con sonido guardado: solo se activa con un gesto. Se suspende al ocultar la página; el silencio y los ajustes se guardan.
- Cielo, sol, luna, estrellas y luz de ventana cambian según hora local; los faroles y luz del despacho tienen animación sutil, desactivable también mediante la preferencia del dispositivo. La hora ambiental no altera los horarios de los expedientes.
- Pruebas de límites horarios, migración de ajustes y regresión de casos.
- Próxima fase: encargos complementarios del pueblo y variedad de deducciones, conectados al vecindario y al despacho, sin alterar los casos históricos.

## v2.1.0 — El tablón del pueblo
- Tres encargos escritos a mano, independientes de los expedientes: ordenar cuatro entregas para Arlo, identificar el paquete de semillas de Mabel y reconstruir la hora del reloj de la biblioteca. Dos declaraciones comprobables en cada uno; tienen solución única.
- Tablón ilustrado accesible desde inicio y oficina, sobres, bolsitas atadas y relojes manipulables por pulsación. Visitas reales a los cinco residentes; las indicaciones y los borradores se conservan al salir.
- Cada encargo concede 15 monedas y un sello visible en el despacho una sola vez. Sin límite de tiempo, castigo por errores, rachas ni influencia en la reputación de los expedientes.
- `errands.test.mjs` comprueba la solución lógica de cada encargo, borradores, recompensas únicas, las cinco visitas, migraciones y ausencia de efectos sobre el expediente activo.
- Próxima fase: mejorar la variedad de investigación con una segunda historia de varios capítulos y cambios narrativos visibles en los lugares del pueblo; ampliar la exploración sin alterar los casos anteriores.

## v2.2.0 — Un paseo por Bramblewick
- Mapa de paseo libre separado de los expedientes: seis destinos ilustrados (despacho y cinco establecimientos), interiores con mobiliario propio y personajes visitables.
- Rutinas por hora local: los cinco habitantes cambian de actividad y algunos de local; Arlo reparte, descansa en el café y recoge su reloj; Elara visita el vivero. Nunca se cierra un lugar ni se bloquea contenido por horario.
- Los tres encargos cambian físicamente y de forma persistente el café, correos, archivo, vivero y relojería. Las escenas incluyen sus objetos restaurados y una explicación al regresar.
- Se puede conversar o abrir un encargo desde el establecimiento sin modificar el expediente activo. Las rutinas actuales no constituyen pistas.
- `village.test.mjs` valida horarios completos, ubicaciones, movimientos, restauraciones persistentes y ausencia de efectos secundarios.
- Próxima fase: segunda historia conectada al pueblo, con nuevos capítulos y cambios de escenario al resolverlos; preservar todos los casos y guardados anteriores.

## v2.3.0 — El último tren de Bramblewick
- Segunda temporada independiente de La feria de invierno: El plano del viejo andén y La lista de la reapertura, con ilustración de la estación y un tren, diálogos propios y dos casos conectados. Los dos requieren cruzar tres pistas de identidad para identificar a una única persona; cada pareja deja dos posibilidades.
- Tras el primer capítulo aparece el plano histórico en el archivo; tras el segundo se expone el programa en correos. El progreso de la feria y su álbum sigue siendo independiente.
- Ambos relatos pueden empezarse desde el inicio. La historia de la estación también se abre desde el paseo libre. Repetir capítulos no da monedas extra.
- `rail.test.mjs` verifica lógica, progresión independiente, migraciones, recompensas y persistencia de escenas; comparación adicional de los cinco campos de progreso y los casos históricos con 2.2.0.
- Próxima fase: ampliar las herramientas del detective con una vista de comparación simultánea de indicios, y más acciones de exploración y diálogo dentro de los locales.

## v2.4.0 — La mesa de cotejo
- Dos fichas frente a frente: escoge dos sospechosos, fija un indicio abierto y compara objetos, accesos, rastros, cronología y declaraciones en la misma mesa. Accesible desde Personas, Tablero y el informe ampliado de cada prueba.
- Las fichas son hechos existentes; las declaraciones sólo se muestran tras entrevistar. La mesa no ve listas internas de coincidencias ni decide quién encaja. Se pueden alternar las personas y quitar el indicio.
- Marca hipótesis o escribe notas en cualquiera de las fichas: comparten los hilos y apuntes del tablero original. Tu selección se guarda junto al expediente sin efecto en puntuación o solución.
- `compare.test.mjs` prueba selecciones, intercambio, migración, rechazo de pistas ocultas, declaraciones, notas y ausencia de efectos secundarios en casos diarios y ambas historias.
- Próxima fase: pequeñas interacciones con objetos físicos de los establecimientos y conversaciones contextuales que recuerden los casos y el progreso sin convertir el paseo en otra lista de formularios.

## v2.5.0 — Pequeños recuerdos
- Cinco objetos interactivos en el paseo: preparar una taza de té, ordenar un casillero, pasar una página, regar una camelia y escuchar un reloj. Tres recuerdos adicionales aparecen tras los encargos y capítulos correspondientes: brote, plano y programa.
- Cada objeto tiene una ilustración e interacción propia. Los pequeños recuerdos quedan registrados en el cuaderno y pueden volver a visitarse; no dan monedas ni puntos, no caducan ni interfieren en el expediente.
- Los vecinos comentan hechos que realmente hayas completado. Sus comentarios no aportan nuevas pistas ni anticipan historias sin resolver.
- `discoveries.test.mjs` comprueba cinco objetos iniciales, tres desbloqueos, contexto, guardado, lugar correcto y ausencia de efectos en expedientes o monedas.
- Próxima fase: una actividad de deducción visual más exigente y original, con objetos manipulables, una secuencia de varios indicios y una historia que se resuelve en los locales del pueblo.

## v2.6.0 — El carillón de la plaza
- Miniaventura de deducción visual: Jasper necesita reconstruir un mecanismo de cuatro discos. Encuentra tres indicios en el archivo, café y vivero; quedan guardados y se pueden consultar en cualquier momento.
- Cuatro ruedas manipulables con símbolos giratorios y controles táctiles; cada símbolo se usa exactamente una vez. No hay comprobaciones parciales que revelen la solución. Puedes reiniciar el mecanismo sin penalización.
- Una única solución entre las 256 configuraciones posibles, y las tres pistas son necesarias para identificarla. La restauración hace aparecer el carillón en la plaza, con una recompensa única de 40 monedas.
- `carillon.test.mjs` prueba exhaustivamente el mecanismo, accesibilidad de indicios, guardado, recompensa y ausencia de efectos sobre el expediente activo.
- Próxima fase: mejorar la variedad de investigación real mediante una escena de búsqueda de objetos, pistas de observación y reconstrucción visual no basada solamente en leer textos, con dificultad gradual.

## v2.7.0 — La imagen perdida
- Una escena de búsqueda de objetos en la vitrina de Elara: cuatro marcas que distinguir entre doce objetos ilustrados. La ayuda opcional señala una forma sin penalizar.
- Los cuatro hallazgos descubren una imagen de la estación dividida en placas. Intercambia dos a la vez hasta unir las montañas, el edificio y las vías.
- Progreso guardado, recompensa única de 45 monedas y cuadro visitable en el archivo; no modifica el expediente ni los casos diarios.
- `mosaic.test.mjs` verifica las 24 permutaciones, objetos válidos, guardado y recompensa.
- Próxima fase: ampliar las variaciones de investigación cotidiana sin alterar las semillas existentes; incorporar una nueva clase de pistas visuales en expedientes futuros.

## v2.8.0 — La lupa del detective
- Opción de observar cada sobre con lupa: enfoca los fragmentos del informe y el sello de procedencia, guarda el avance y archiva el informe completo. Siempre está disponible la lectura directa, sin penalizaciones.
- Los fragmentos reproducen las palabras exactas de cada prueba. Las muestras ilustradas distinguen los doce rastros materiales, los relojes muestran la hora indicada y las escenas reproducen sus lugares; no se añade ninguna característica que deba influir en la deducción.
- El informe se conserva íntegro y las herramientas de cotejo y tablero siguen funcionando. No se muestran coincidencias internas ni se cambia el culpable, método, motivo, recompensa o semilla.
- `observations.test.mjs`: 4.425 informes probados, persistencia, validación y ausencia de modificaciones de los expedientes. Comparación adicional con V2.7: 600 expedientes procedurales y cinco capítulos idénticos.
- Próxima fase: reconstruir la cronología con un tablero manipulable que reúna los movimientos verificados sin confundir anotaciones propias con hechos.

## v2.9.0 — Los hilos del tiempo
- Tablero manipulable de dos personas: avanza por las horas con el reloj, compara lugares ilustrados y abre el registro correspondiente en el mapa. Si dos personas figuran en el mismo lugar, se muestran juntas (sin inferir culpabilidad).
- Los itinerarios completos quedan accesibles desde el tablero y se mantiene la tabla anterior. Fija movimientos con chinchetas, escribe apuntes y retíralos cuando quieras. Las anotaciones son personales, no nuevas pruebas.
- Selecciones, hora y notas persistentes por expediente. No hay cambios en las reglas, el generador ni la economía.
- `route-board.test.mjs`: prueba los registros de 600 casos procedurales y cinco capítulos, selecciones, movimientos, guardado y rechazo de referencias inválidas.
- Próxima fase: ampliar la variedad con un nuevo modo independiente de expedientes de deducción visual corta, reutilizando hechos comprobables y sin cambiar casos diarios históricos.

## v3.0.0 — El misterio del periódico
- Nuevo modo independiente de misterio breve diario, ilustrado como un periódico: paquetes, maletas o reservas. Cada edición tiene ocho fichas físicas y tres recortes con símbolos, colores y horarios (también pistas negativas y relativas).
- Cada combinación de tres indicios tiene una solución única; cualquier subconjunto de dos deja exactamente dos posibilidades. El motor usa una semilla propia por fecha, sin alterar los expedientes grandes.
- Puedes tachar y recuperar candidatos, conservar tu selección y tus indicios al salir, consultar cualquier fecha anterior o resolver la edición de hoy. No hay rachas ni pérdida de monedas por error. Cada fecha da 12 monedas una sola vez.
- `newspaper.test.mjs`: 731 fechas, tres temas, los ocho subconjuntos de indicios, generación reproducible, guardado y recompensa única. Comparación adicional de 605 casos anteriores idénticos.
- Próxima fase: ampliar las mecánicas de la gaceta con retos de estructura distinta (ordenación y reconstrucción espacial) y una colección visual de ediciones resueltas; que volver otro día aporte variedad real.

## v3.1.0 — La secuencia de la edición
- Segunda modalidad del periódico: cinco fichas ilustradas de entregas, vecinos o exposición. Toca dos para intercambiarlas y reconstruye su orden a partir de los recortes.
- Cada edición combina entre tres y seis pistas necesarias (posición exacta, antes, inmediatamente antes, un hueco, no adyacentes). El generador comprueba las 120 permutaciones posibles y elimina las pistas redundantes.
- Fecha, recortes y borrador independientes de los ocho objetos; ambas modalidades en la misma edición y accesibles por archivo. Recompensa única de 15 monedas, sin penalizar errores ni alterar casos históricos.
- `sequence.test.mjs`: 731 ediciones, tres temas, cinco tipos de pista, solución única, necesidad de cada pista, guardado y recompensa.
- Próxima fase: una colección visual de ediciones guardadas (sin rachas), progreso de la agencia y cambios visibles en el despacho conectados a los misterios resueltos.

## v3.2.0 — El archivador de Bramblewick
- Archivador físico en el despacho: crece a 1, 3, 7 y 15 ediciones distintas con alguna solución. Cuenta cada fecha una vez aunque se resuelvan los dos desafíos. Sin rachas ni pérdida de progreso.
- Colección por mes con filtros, ocho ediciones por página y acceso directo a ambos retos históricos. Sólo se generan los títulos de las fechas que se muestran.
- Siete recuerdos visuales de encargos, carillón, mural y campañas, conectados a los lugares y capítulos reales. Los vecinos reaccionan a los misterios del periódico de su tema cuando se han resuelto ese día.
- `collection.test.mjs`: límites de calendario, filtros, hitos por fecha única, compatibilidad de guardados, reacciones auténticas y ninguna recompensa adicional por abrir la colección.
- Próxima fase: ampliar la vida del pueblo con nuevos habitantes permanentes y escenas de conversación/acciones conectadas a rutinas reales, sin convertirlo en una lista de recados.

## v3.3.0 — El andén de Bramblewick
- La estación ya se puede visitar en el paseo: andén con vías, mostrador, reloj, cajas, banco y maletas. El plano de la campaña cambia los preparativos; después de la reapertura aparece el tren histórico con vapor animado.
- Nora Vale (encargada de la estación) y Tobias Reed (encuadernador de viaje) se incorporan al pueblo. Tienen retratos, sprites, amistades, conversaciones y rutinas por hora. Sus encuentros se conservan en el cuaderno.
- Dos recuerdos nuevos: billete antiguo de muestra y campana del andén después de la reapertura. El pueblo tiene ahora seis lugares visitables y siete vecinos permanentes, sin afectar a los casos anteriores.
- `station.test.mjs`: 24 horas completas, separación de personajes, encuentros, amistades, tres estados del andén y recuerdos. Las pruebas existentes conservan el reparto original de los cinco personajes de las historias; se amplía sólo el reparto del paseo.
- Próxima fase: mejorar las conversaciones y relaciones persistentes de los vecinos, con pequeñas escenas que suceden en el momento real de su rutina y cambios visibles que se recuerdan al volver.

## v3.3.1 — Consolidación (candidata local)
Sin añadir modos ni casos. Recompensas por investigar sin penalización de pistas, progreso claro desde el primer expediente hasta Leyenda de Bramblewick, navegación priorizada por acciones, debrief de deducción, tienda más visible, recuperación de guardado y navegación de modales con teclado. Se conservan semillas, casos anteriores y logros.
Prueba: descomprime y abre `index.html` sin instalar nada. Para probar PWA, `python3 -m http.server 8080` y navegador en localhost. Las pruebas `npm test` incluyen regresiones de guardado y economía. Si tienes una partida del sitio publicado, expórtala desde Progreso antes de probar la copia local e impórtala aquí; los orígenes de almacenamiento son independientes.
Esta candidata permanece local, no publicada.

## v3.3.2 — El despacho como hogar
Comienza en el despacho, no en la agenda. En la primera visita Mabel pide ayuda con las semillas del café: hablar, contrastar indicios, examinar los cuatro paquetes y entregar el correcto. Se reutiliza el encargo de las semillas y su premio único de 15 monedas, sin duplicar caso ni recompensa. Puede omitirse y recuperarse como encargo normal desde el tablón. Las partidas anteriores no reciben la introducción forzada.

Al volver, el despacho conserva sus muebles: un expediente abierto reanuda el mismo caso y las pistas anotadas; si no hay caso pendiente se presenta la carta diaria. Si el expediente diario está cerrado, ofrece un caso rápido, sin volver a pagar el mismo día. El día siguiente muestra el nuevo caso. La puerta conduce al pueblo y los accesos al archivo/agenda siguen disponibles.

Pruebas: `npm test` (23 scripts), juego real en navegador emulado 360×780, 393×852, 1280×900, reanudación a mitad del tutorial, error seguro, pago único, regreso con expediente pendiente, cambio de fecha y migración 3.3.1. No se ha probado un iPhone físico.

## v3.3.3 — Paseo por Bramblewick
La salida del despacho lleva al mapa con tu detective localizado. Al tocar un edificio se dibuja un recorrido corto por las calles y el personaje camina hasta la entrada. El mapa conserva la última ubicación del paseo; un encargo abierto desde un local devuelve a ese local. La navegación cuenta con acceso directo al Pueblo, escritorio, expediente y archivo. No cambian casos, economía ni guardado; con menos movimiento activado el recorrido es instantáneo.
Pruebas: las 49 parejas de destinos, seis locales y vuelta a casa, cambio de destino durante el paseo, navegación que interrumpe el paseo anterior sin volver a una pantalla por error, regreso desde encargo, reducción de movimiento, tres tamaños de viewport. 

## v3.3.4 — Charlas del pueblo
Cinco escenas breves y doce variantes: Nora y Tobias por la mañana o la noche, Mabel/Arlo/Nora durante el descanso del café, Elara/Briar en el jardín y Jasper/Arlo en el taller. Los participantes tienen que estar físicamente presentes conforme a sus rutinas; las versiones del diálogo respetan el estado de la estación y los encargos. Puedes intervenir o escuchar sin cambiar ningún expediente, moneda ni racha. Las escenas presenciadas quedan en el cuaderno y en la ficha de sus protagonistas; se pueden recordar cuando quieras, sin repetir premios. Una charla abierta se conserva hasta que tú decidas terminarla, incluso si cambia la hora.
Pruebas: 24 horas, variantes por fecha y progreso, ubicación, deduplicación, guardado y migración; navegación UI real en 360×780, 393×852, 1280×900. Las escenas son opcionales, no claves del caso.

## v3.3.5 — Mesa del detective
Desde el primer expediente aparecen tres objetos útiles: el siguiente informe (abre y revela el documento auténtico con un solo toque), el reloj exacto del incidente (consulta movimientos) y las personas verificadas que estaban en el lugar (consulta sus declaraciones). Todos los demás modos, el mapa, el cuaderno y la lupa siguen disponibles. En el informe puedes abrir el siguiente o cotejar dos personas; no se muestra ninguna coincidencia oculta ni solución ni se inventa una ubicación de la evidencia. La interacción mantiene las semillas, el historial y la recompensa sin penalizar el número de indicios.
Pruebas: 600 expedientes libres, 5 de historia y 731 diarios comparados sin cambios; flujo real en rápido, normal y campaña con teoría fallida, retomar, examinar todas las pruebas, reconstrucción y recompensa. 360×780, 393×852, 1280×900. No se ha desplegado.

## v3.3.6 — La última hipótesis
La reconstrucción ya no utiliza tres listas desplegables. Selecciona retratos, método y motivo en tres fichas del escritorio; cualquier orden, editables antes de confirmar. La selección se guarda en cada toque y se recupera al volver al expediente. El último intento muestra solo el número de aciertos, sin indicar cuál; los iconos representan la opción escrita, no su validez. El sello de cierre y el resumen visual destacan el logro sin alterar la puntuación.
Verificado: 605 casos en el ensayo de la hipótesis, 1336 datos de expedientes sin cambios, borrador existente, confirmación parcial bloqueada, error, recompensa, repetición sin duplicar, selección táctil/teclado (360×780,393×852,1280×900). No publicado.

## v3.3.7 — Expedientes coherentes
Auditoría sobre 6.000 expedientes procedurales reproducibles, 45 plantillas, 8 tipos y 2.485 combinaciones distintas de plantilla, método y motivo. En 2.333 expedientes (38,9 %) el culpable tenía frases exclusivas que podían delatarlo sin deducir. Ahora todas las entrevistas procedurales muestran movimientos documentados con el mismo criterio; las declaraciones de las historias escritas se conservan. De 1.859 casos de daño o sabotaje, 1.646 usaban un medio, acceso, oportunidad u ocultación, en lugar de una manipulación física documentada. El expediente distingue lo ocurrido, lo que está en juego, el procedimiento y sus límites, y el cierre no inventa detalles físicos. No se altera ningún caso ni semilla.
Pruebas: suite completa, comparación exacta de 1.336 casos anteriores y tres recorridos UI (rápido, diario, historia) en 360×780, 393×852 y 1280×900, hasta el cierre y cobro. Pruebas automatizadas, no partidas humanas ni iPhone físico. Candidata local, sin desplegar.

## v3.3.8 — El cuaderno de deducción
Se han auditado 6.000 expedientes procedurales (2.000 de cada tamaño) de las 45 plantillas. Todos tenían una solución única y en todos bastaban como mínimo dos informes de identidad, más los dos de procedimiento y motivo para reconstruir las tres piezas. En el orden de apertura, los dos primeros informes ya aislaban al responsable en 21,8 % de rápidos, 25,0 % de normales y 35,4 % de largos: más volumen no equivale a mayor dificultad. No es una medición de tiempo o dificultad humana.
Los modos se presentan por su tamaño real (4/5/7 personas, 6/7/9 informes), sin estimaciones de duración inventadas. En la reconstrucción final se puede desplegar un cuaderno opcional con los informes ya examinados, los contrastes propios y las contradicciones que el jugador marcó para su hipótesis. No selecciona personas, no lee coincidencias ni la solución oculta; tampoco exige abrir todos los informes ni cambia premios. Se aclara qué sucede al agotarse el margen.
Pruebas: suite completa, 6.005 expedientes (incluidos cinco de historia) comparados y equivalentes al motor anterior, prueba de independencia de datos ocultos y persistencia de notas. Flujo completo automatizado en rápido, largo e historia, con reapertura, revisión y cierre. Candidata local, sin desplegar.

## v3.3.9 — El detective frente al expediente
Al cerrar un caso se distingue entre lo que se tenía a disposición antes de resolver y los informes revelados retrospectivamente. Se muestra si los indicios disponibles aislaban al responsable, si el procedimiento y el motivo estaban documentados, y si se activó la apertura automática por falta de margen. No se afirma que el jugador leyera un informe ni que razonara de un modo concreto. La explicación incluye una cadena mínima de evidencias, priorizando las disponibles antes del cierre cuando es posible. El cuaderno revisa sólo enlaces de identidad que el propio jugador marcó, diferenciando los que encajan con los hechos y los que conviene repasar; no cambia monedas, reputación ni intentos.
Prueba: los 6.005 expedientes del motor previo permanecen equivalentes; en cada uno se verificó un conjunto mínimo, un cierre con indicios insuficientes, un cierre suficientemente documentado, anotaciones personales, apertura asistida y persistencia. Suite completa y recorridos UI rápido, largo e historia en tres tamaños, con cierre y reapertura. No es una partida humana ni un ensayo en iPhone físico. No publicado.

## v3.4.0 — La agencia de Bramblewick
Versión consolidada de las nueve revisiones 3.3.1–3.3.9: comienzo y regreso al despacho, encargo introductorio, paseo y conversaciones de vecinos, mesa de investigación, hipótesis gráfica, expedientes y entrevistas coherentes, cuaderno opcional, cierre que diferencia pruebas disponibles y explicación posterior.
La progresión ahora muestra el tramo hasta el siguiente reconocimiento y, tras resolver, una meta concreta: continuar el capítulo de una historia o ver una pieza del despacho accesible (o su coste pendiente). Las compras abren el despacho correctamente y actualizan el saldo y la navegación. No se modifican precios, premios ni partidas.
Auditoría: 900 casos simulados en nueve combinaciones de tamaño y errores. Los diez muebles cuestan 3.090 monedas; con 100 de inicio y compras óptimas, se consiguen en 55 rápidos, 36 normales o 23 largos sin errores; con un error, 70, 41 o 25. Con tres errores por caso rápido no se completa la colección en 100 casos. Son simulaciones de economía, no tiempo humano de juego; las historias y encargos aportan recursos adicionales. Los logros, compras, historias y encargos conservan sus condiciones sin repetir premios.
Pruebas: suite completa, 6.736 casos comparados con la versión publicada 3.3.0 sin cambio en sus datos, migración de saldo, evolución y decoración; tres recorridos automatizados en 360×780, 393×852 y 1280×900, guardado, revisión y compra o próximo capítulo. No probado en iPhone físico.

## v3.4.1 — Expediente de investigación
Rediseño visual: papel claro, tinta azul, sello burdeos, jerarquía tipográfica editorial, menos contenedores y una navegación con pestañas planas. Se conservan las ilustraciones del pueblo y los casos, el juego y los guardados. Aplicado también a pruebas, reconstrucción, despacho, agenda, archivo y progreso. QA: [informe](QA-341.md).

## v3.5.0 — Un Bramblewick en miniatura
Siete edificios originales modelados y renderizados en Blender (café, archivo, correos, estación, vivero, relojería y despacho). Materiales de madera, ladrillo, estuco y pizarra; detalles propios de cada oficio, césped con textura, calles adoquinadas, árboles y fuente de la plaza. Los nombres se integran en el mapa sin cajas oscuras. El mapa conserva las posiciones, recorridos y controles de 3.4.1.
Arte integrado en WebP, sin descargas de terceros: funciona en el bundle y sigue incluido en la caché PWA. La versión B aumenta la escala de las miniaturas y ajusta la luz nocturna para lectura en el móvil.
Prueba: 35 líneas PASS de `npm test` con nuevos controles de siete WebP y geometría; en Chrome 320×568, 393×852, 844×390 y 1280×900, seis locales y vuelta al despacho, encargo inicial +15, caso rápido resuelto por indicios reales (6/6) +55, recarga conserva 170 monedas y caso resuelto. Sin iPhone físico; la prueba aislada no ejecuta service worker de producción. Siguiente: despacho 3D y habitantes del pueblo.

### 3.5.1 — Despacho artesanal en 3D
Escena original Blender de día y noche, mobiliario con capas y diez coleccionables renderizados. El catálogo, los precios, los expedientes y la clave del guardado no cambian. Pruebas: `npm test`; el arte está embebido en WebP para que la experiencia no dependa de servidores de imágenes. Generadores `render_room_351.py`, `render_decor_351.py`.

### 3.5.2 — Personajes de Bramblewick en 3D
Siete vecinos, detective y doce variantes de sospechosos creados con Blender. Los retratos y las figuras comparten modelo; la identidad visual de cada expediente se asigna a partir de sus nombres visibles, sin pistas, estados ni soluciones, y no hay retratos duplicados dentro del elenco. La presentación no aporta hechos del expediente. Misma economía, reglas, rutas y clave local.

### 3.5.3 — Interiores y estación viva
Cinco interiores 3D con versiones normal/restaurada y un andén 3D que pasa de vacío a preparación y, tras dos expedientes, muestra tren, campana y vapor. Trece WebP originales generados en Blender. Los objetos, diálogos, recuerdos, economía y progresión conservan su lógica. Prueba real de los dos capítulos ferroviarios e interacciones, más `npm test`.

### 3.5.4 — Una agencia que cabe en el móvil
Cabecera compacta de una fila en teléfonos estrechos (58 px frente a 95 px a 320 de ancho en Chrome emulado), audio con objetivo de 44 px, mapa y vecinos en columnas al girar el móvil, escenas y contexto junto a ellos, charla fuera de la imagen, mejor contraste para recuerdos recogidos y portada ferroviaria 3D. Sin cambios en casos, semillas, economía ni guardado. Validado en 320×568, 393×852, 844×390 y 1280×900, además de la suite completa.

### 3.5.5 — Pruebas artesanales
23 imágenes 3D originales en Blender para sobres, informes, llaves, credenciales, herramientas y muestras; las doce muestras de los expedientes procedurales conservan el nombre y color indicados. El reloj frontal se dibuja sin agujas y la interfaz superpone las agujas calculadas a partir de la hora escrita. Los informes sin abrir y las observaciones ocultas no muestran datos de la prueba. Cinco edificios reutilizan la miniatura exacta del paseo. Contraste mejorado en la portada ferroviaria. Pruebas de 1.440 horas y 5.165 campos; no cambia ninguna solución, semilla, economía ni guardado.

### 3.5.6 — Veinte lugares reconocibles
Quince nuevas miniaturas originales en Blender completan las cinco ya reutilizadas del pueblo: cada uno de los veinte lugares del expediente tiene su representación diferente y consistente en las fichas, el mapa, el reloj de rutas y la lupa. El mapa continúa siendo un esquema, no un plano a escala. 17.954 registros de rutas auditados, pruebas de contraste y movimientos. Sin cambios en casos, semillas, recompensas ni guardado.

### 3.5.7
Animación original del detective: atlas Blender de 16 poses, orientación en cada tramo y duración según distancia. Acciones y partidas intactas; opción de menos movimiento. QA Chrome 393 y 320: ida a estación, dos destinos rápidos (último gana), llegada directa con movimiento reducido y recuerdo de tetera guardado.

### 3.5.8
Diez recuerdos originales modelados en Blender, integrados en escenas y cuaderno; nuevas poses de objetos con respuesta visual y menos movimiento. Revisados todos los escenarios; anclas ajustadas, dos objetos separados en correos y archivo a 320px. Jugados ambos casos del tren (5/5 cada uno, +220 a 320, nivel 2), mapa, campana y programa recogidos, cinco recuerdos persistentes al recargar. 44 suites aprobadas.

### 3.5.9
Panorama original de las calles, de día y de noche, y mercado de invierno construido en Blender. Agenda con título y acción reales: diario nuevo, reanudar, siguiente capítulo o paseo. Los modos libres y el archivo siguen disponibles. En 320px la acción diaria aparece 34.6px antes y los tres modos se ven sin bajar. Corrección contraste historia 8.55:1 y encuadre escritorio. QA diario completo +85, recarga, tres capítulos feria +330 a 515 y siguiente estación, 46 suites.

### 3.6.0
Mesa de detective modelada en Blender, informes, reloj exacto y fichas táctiles; contexto completo desplegable y cinco pestañas visibles sin desplazamiento horizontal en móvil. Primeros controles 174px antes (en 320, de y552–652 a y378–478). Capítulo directo desde agenda, sin paso de menú adicional. 47 suites, 120 mesas de casos sin filtración de solución, prueba real del diario completo +85 y capítulo siguiente con 1/5 tras recargar 393/1280.

### 3.6.1 — Hilos personales
El tablero muestra únicamente tus conexiones con pruebas examinadas, un resumen por sospechoso y acceso directo a cada ficha. Cambia o retira cualquier marca; se conserva el foco, las notas y el contraste de selección (6.54:1 o superior en la prueba). No se calcula un sospechoso ni se revelan pruebas. 48 suites; 360 tableros, 6480 conexiones, Chrome 320/393/1280, expediente diario 7/7 y largo 9/9, saldo tras resolución y recarga intacto.

### 3.6.2 — Reconstrucción ilustrada
Diez categorías de hipótesis con miniaturas físicas: seis modelos Blender originales (monedas, trofeo, colgante corazón, campanilla, bombilla, candado), cuatro objetos ya existentes. Sólo dependen del texto visible de cada opción, no de la solución. Etiquetas completas encima/debajo en móvil, botón de comprobar visible en pantalla corta. 49 suites, 2.920 opciones de casos comprobadas y las diez categorías; Chrome 320/393/1280, borrador 3/3 guardado, diario resuelto +85 y una sola anotación tras recarga.

### 3.6.3 — El sello de la agencia
El cierre sustituye el sello plano por un sello de lacre modelado en Blender y presenta monedas, medalla de reputación y expediente físico. No cambia ninguna recompensa ni se reduce el tamaño de las cifras en móvil. 50 suites; Chrome 320/393/1280: imágenes cargadas, cifras 21px en móvil y 24px en escritorio, acción siguiente visible, diario +85 a185, repetición completa sin otro premio ni incremento de casos.

### 3.6.4 — Dentro de los lugares
Cuatro escenas interiores originales en Blender (Ayuntamiento, Hotel Mirlo, Mercado Cubierto y Museo Local), más cinco escenarios existentes conectados a los lugares de los registros. Cada imagen es decorativa y depende únicamente del nombre visible. Las personas, horas, entrevistas y pruebas siguen siendo las del expediente. En escritorio la escena y las fichas van en paralelo; en móvil se mantienen objetivos de 44px. 51 suites; 3.629 conjuntos de lugares, 1.688 ilustrados; Chrome320/393/1280, los cuatro escenarios nuevos, diario resuelto +85 y expediente largo en el museo comprobado.

### 3.6.5 — Teatro, galería, biblioteca y casa del lago
Cuatro dioramas originales Blender: butacas orientadas hacia el escenario, arte abstracto de la galería, biblioteca con librerías y lámparas, salón del lago con ventana panorámica. Se conservan las imágenes anteriores; 13 de los 20 lugares tienen escena. En 2.000 casos muestreados, las escenas de incidente ilustradas pasan de 1.139 a 1.568 (78,4%). Sin inferencias sobre pistas, personas ni posiciones. 52 suites, 949 nuevos lugares ilustrados en 4.693 conjuntos de rutas. Chrome 320/393/1280: cuatro lugares y entrevistas, diario 7/7 +85, recarga y cambio de expediente sin perder saldo.

### 3.6.6 — Todos los lugares con escena propia
- Siete nuevos escenarios originales modelados y renderizados en Blender: Tienda de Antigüedades, Jardín de Invierno, Panadería, Parque de los Sauces, Plaza del Reloj, Puente Viejo y Salón de Té. Los 20 lugares de los registros de investigación tienen ilustración; la ambientación no añade pistas ni afirma ubicaciones físicas.
- Exteriores con fondo transparente sobre el papel del expediente, puente de piedra continuo y encuadres revisados. No cambia la lógica, el guardado ni la progresión.
- 53 suites aprobadas; 1.005 escenas y 7.233 combinaciones de lugares/horarios, además de pruebas en Chrome a 320/393/1280 px, cierre diario y persistencia de entrevista. No sustituye una prueba en iPhone físico.

### 3.6.7 — Testigos en miniatura
- Doce figuras originales de cuerpo completo producidas en Blender, más residentes existentes. Cada figura comparte la identidad visual del retrato y se toca entera para abrir la conversación o ficha. El registro conserva exactamente la hora y los ocupantes: no afirma posiciones físicas ni indica soluciones.
- Tres testigos caben a 320 px, botones de 83×144 px, imágenes mayores a 393 y escritorio, acciones alineadas y estado de entrevista persistente. Las fichas de casos cerrados no cuentan nuevas entrevistas.
- 54 suites, 2.690 identidades comprobadas; Chrome 320/393/1280, diario resuelto 7/7 +85, recarga 185 y apertura de expediente largo y dos grupos distintos. No iPhone físico.

### 3.6.8 — El fichero de personajes
- El apartado Personas muestra el elenco completo de miniaturas 3D y una ficha seleccionada. Cambia de personaje con un toque, vuelve al elenco, usa la lista completa opcional o compara dos fichas directamente. Seleccionar una figura no entrevista ni modifica el expediente. Las marcas son propias del jugador; las fichas cerradas no ofrecen entrevistas imposibles.
- Chrome 320×568, siete personajes visibles en dos filas en el primer vistazo a Personas. Objetivos 69×104 px; botón de entrevista del séptimo personaje tras un toque en y347 (antes y2646 sin desplazamiento). En 393 y escritorio se mantiene el reparto sin desbordamientos. Foco en la ficha, retorno y cambio de lista, cotejo, marca y entrevista conservada tras recarga.
- 55 suites, 505 elencos y 2.690 identidades; diario 7/7 correcto +85 a185, cierre preservado. Datos del caso, economía y guardado intactos. No iPhone físico.

### 3.6.9 — Las declaraciones ilustradas
- Viñeta original en Blender con lámpara, escritorio, tarima y figura del personaje. Es decorativa y no afirma dónde se produjo la conversación ni añade pistas. Se prioriza la declaración contrastada y se distinguen fichas archivadas sin entrevista.
- A 320 px el registro comienza en y212 frente a y317 anterior, botón de volver al mapa completo de 44px en diálogo corto, cierre de 44px, imágenes conservadas; 393/1280 también verificados. El elenco muestra simultáneamente marca personal y estado de entrevista.
- 56 suites; 2.690 identidades revisadas, diario 7/7 correcto +85 a185, recarga y ficha archivada sin sumar entrevistas. Sin cambios en la lógica del caso o guardado.

### 3.7.0 — Un lugar a distintas horas
- Reloj táctil dentro de cada escena: avanzar o retroceder un registro conserva el lugar, incluso cuando ninguno de los investigados figura allí. El plano retiene dicho lugar con el recuento real, y los límites del registro desactivan la flecha correspondiente. Sólo se usan itinerarios verificados, sin inventar personas, desplazamientos o pruebas.
- 320 px: reloj junto al título, flechas 44×44, tres testigos visibles completos (y333–477) y arte a su tamaño previo. 393/1280, teclado en límites y cambio de escena, entrevista guardada durante cambios de hora y al recargar.
- 57 suites, 18.119 combinaciones de lugares/horas, 9.696 vacías preservadas; diario completo 7/7 correcto +85 a185, recarga exacta. La transición respeta movimiento reducido del juego y del sistema. Sin cambios en casos, progresión o llaves de guardado.

### 3.7.1 — Adoquines de Bramblewick
- Dos paisajes originales de Blender para el paseo, mañana y noche; calles conectadas de 951 adoquines, fuente central, árboles y flores. Coinciden con las rutas del detective; se mantienen edificios, destino, acciones y guardado.
- 58 suites; 8.626 muestras de recorrido, 49 parejas de destinos. Chrome 320/393/1280: visita a los seis locales y vuelta a despacho, recorrido animado sobre el camino, recuerdo de tetera guardado y expediente diario 7/7 correcto +85 a185 tras recarga. Ambas imágenes se inspeccionaron; el navegador se probó de mañana.

### 3.7.2 — Caminos hasta las puertas
- El paseo del pueblo ahora conecta las fachadas inferiores por su acceso frontal. Tres calles, cruces, bancos y jardines, 1.505 adoquines renderizados en Blender. El personaje sigue el recorrido de calles más corto por la red de intersecciones, sin atravesar edificios ni la fuente.
- En móvil estrecho, los nombres no quedan tapados por el detective y la posición y «Volver a casa» caben antes de la navegación. Los nombres permiten entrar igual que los edificios.
- 59 suites; 12.192 muestras de ruta, 49 pares y huellas de edificio. Chrome 320/393/844/1280, movimiento reducido, seis locales y despacho, tetera guardada y diario 7/7 correcto +85 a185 tras recarga. Misma economía, expediente y clave de guardado; sólo cambia la geometría del paseo. 

### 3.7.3 — El banco del relojero
- Carillón de madera y metal modelado en Blender, dos estados (antiguo y restaurado) y disco de latón frontal. El dial mantiene los cuatro símbolos y su orden real; el arte no revela la solución.
- Ocho mandos de 44×44 px visibles en móvil estrecho, respuesta inmediata sin perder foco al girar, objetivo del próximo indicio y comprobación cuando ya están los tres. A 320 px la acción principal comienza en y450, antes y1027 en 3.7.2. Tras completar se muestran las cuatro placas y el premio, sin controles deshabilitados innecesarios.
- 60 suites, 1.024 presentaciones de los 256 estados de los discos, 3 indicios y recompensa única. Chrome 320/393/1280: tres visitas, giro por teclado con foco, hipótesis incorrecta sin penalización, resolución real +40 monedas a140 y carillón en plaza después de recargar. No se modifican la lógica del enigma, su recompensa ni los guardados.

### 3.7.4 — La vitrina del archivo
- Doce objetos originales modelados en Blender y siluetas derivadas de su canal alfa; vitrina de madera y cuadro de la estación, también renderizado en Blender. Las cuatro placas reconstruyen un diorama continuo. Sin cambiar las reglas, el guardado ni la recompensa.
- En Chrome a 320 px la acción de inicio aparece completa (y415–459, navegación y509); doce objetos de 66,75 px. Avance visible, foco en el siguiente control y retorno al principio al cambiar de fase. Ayuda opcional, sin penalizar errores.
- 61 suites. Chrome 320/393/1280: cuatro hallazgos, error sin coste, pista, recarga 2/4, tres intercambios, cuadro completo y +45 monedas a145; recarga y mural del archivo conservados sin duplicar premio. No iPhone físico.

### 3.7.5 — La Gaceta ilustrada
- Catorce modelos originales de Blender: paquetes, maletas y mesas de café con cuatro colores reales de cada tema, periódico y recorte. Cada símbolo conserva su dibujo y etiqueta exactos; el arte no utiliza los datos de solución. Las fichas de secuencia reutilizan las miniaturas del pueblo, vecinos y vitrina.
- Gaceta más compacta, calendario plegable, pestañas de edición, foco en siguiente nota o ficha y regreso a hoy sin perder progreso. A 320 px los recortes empiezan en y404 y terminan en y488 (antes y645–758), navegación y509.
- 62 suites, 5.848 fichas en 731 ediciones. Chrome 320/393/1280: tres recortes, tachar y recuperar, error sin coste y respuesta correcta +12; cuatro notas, orden incorrecto y resolución real +15. Dos marcas en colección y saldo127 tras recarga; fechas anteriores, los tres temas y retorno a hoy. Índice y precaché PWA apuntan a los mismos recursos versionados. No iPhone físico.

### 3.7.6 — Mi archivador
- Cinco estados de un mueble original de Blender desde vacío hasta cuatro volúmenes encuadernados. Se actualiza a partir del número de fechas diferentes con algún reto resuelto; los hitos de 1, 3, 7 y 15 ediciones no cambian.
- Acceso directo a los dos retos de hoy desde el archivador, con recortes/notas y estado real de resolución. El histórico, filtros, colección y recompensas se mantienen. En 320 px la primera acción aparece a y218–274, antes y804–858; navegación y509.
- 63 suites y 17 recuentos de hitos. Chrome 320/393/1280: dos retos actuales +27, fecha anterior +12 (sin segundo volumen), tercera fecha +12 (segundo volumen visible); saldo151 tras recargar, revisión sin premio duplicado, filtros y mes anterior. No iPhone físico.

### 3.7.7 — Los encargos del pueblo
- Tres nuevos modelos de Blender: sobres lacrados y dos bolsitas de semillas con cordón rojo y verde. Se reutilizan las cuatro fachadas auténticas del paseo y el reloj con agujas calculadas exactamente; las etiquetas y criterios de deducción no cambian.
- Tablón completo visible a 320 px: tercer encargo y349–426 (antes y597–709); navegación y509. Las declaraciones tienen nombre accesible, foco en siguiente testigo o mesa, selección persistente y sello/premio con regreso al local o tablón sin bajar la página.
- 64 suites. Chrome 320/393/1280: tres encargos reales, errores sin coste, borrador parcial recargado, tutorial desde el despacho sin doble pago, devolución al relojero, 3/3 sellos y saldo145 tras recarga. No iPhone físico.

### 3.7.8 — Conversaciones ilustradas
- Cinco nuevos escenarios originales de Blender (estación de día y noche, café, vivero y relojería) con los personajes reales del pueblo; se ilumina el interlocutor activo.
- Los recuerdos muestran la fecha de la conversación y conservan la decisión original. Se puede cerrar con Escape y volver al botón de origen.
- 65 suites, 126 instantáneas y 273 intervenciones verificadas. Chrome 320/393/1280, mañana, tarde y noche con reloj de pruebas aislado: conversación, elección, recuerdo y saldo intacto. No iPhone físico.

### 3.7.9 — Las medallas del pueblo
- Tres medallas originales de lacre y latón, con ocho estados del expositor de madera del despacho. Cada premio ocupa siempre su posición, aunque completes los encargos en otro orden.
- El tablón, el premio y el archivador muestran las medallas ganadas, sin sumar monedas ni cambiar el guardado. Se corrigió el recorte de las medallas en pantallas estrechas.
- 66 suites; los ocho estados comprobados y una partida real de Chrome en 320/393/1280: semillas, reloj, correo, error sin coste y premios 115→130→145; reapertura y recarga sin segundo pago. No iPhone físico.

### 3.8.0 — Tu vitrina de detective
- Ocho insignias originales de metal y esmalte modeladas en Blender: lupa, estrella, triple estrella, laurel, ojo, calendario, libro y casa. Los cuatro hitos de carrera muestran el reconocimiento correspondiente y las medallas pendientes no reducen la legibilidad del texto.
- El próximo objetivo muestra su propia insignia; la ya ganada queda a color. Las ocho fichas de progresión tienen estado explícito y aparecen antes de los ajustes de audio.
- 67 suites y nueve umbrales comprobados. Chrome 320/393/1280: caso diario completado con siete informes, +85 monedas/reputación, primera insignia y objetivo siguiente; recarga mantiene 185, 1/8, ningún desplazamiento horizontal en las ocho fichas. No iPhone físico.

### 3.8.1 — Postales de Bramblewick
- Siete dioramas originales de Blender para coleccionar: faroles, bollos de miel, flores, correspondencia, reloj, acta y merienda. La feria completada abre directamente el álbum; indica cuándo habrá una postal nueva, sin perder nada por faltar.
- El botón de guardar a 320 px ahora queda en y389–433, por encima de navegación y509 (primera propuesta y889–933). En escritorio la postal de hoy y el álbum aparecen juntos.
- 68 suites, 896 estados semanales, tres capítulos completos de Chrome, 15 informes, tres premios de 110 monedas; álbum 1/7, saldo430 y sin doble premio al recargar en 320/393/1280. No iPhone físico.

### 3.8.2 — Encuentros con los vecinos
- Tres nuevos escenarios originales de Blender: oficina de correos, archivo y una escena neutra del cuaderno. Los personajes de cuerpo entero aparecen en el local donde realmente están según la rutina; los contactos del cuaderno no se presentan como presentes en un local.
- Las visitas muestran qué hace el vecino en ese momento, sin añadir pistas. Cabecera y diálogo compactos, despedida accesible antes de los recuerdos y retorno del foco incluso si la visita actualiza la agenda.
- 69 suites; 2.016 contextos de presencia. Chrome 320/393/1280: agenda Elara, Arlo en correos, Elara en archivo y vivero según hora, contacto Briar fuera del local y Nora nocturna; saldo100 y cada encuentro contado una sola vez. No iPhone físico.

### 3.8.3 — Navegación ilustrada
- Seis miniaturas originales de Blender para Agenda, Caso, Pueblo, Archivo, Despacho y Progreso. Siluetas distintas y texto intacto, indicador activo y alternativa de alto contraste; áreas táctiles de al menos 44 px.
- 70 suites. Comparación Chrome de 320/393/1280 px: todos los accesos y el indicador activo correctos; CTA de caso diario y285–329 idéntica antes/después, barra y512,5. Caso diario real con siete informes, Jasper y reconstrucción correcta, +85 a 185, medalla y saldo persistentes tras cambiar tamaño y recargar. No iPhone físico.

### 3.8.4 — Objetos del misterio
- 50 elementos del expediente tienen una ilustración neutra: 24 nuevos objetos originales en Blender más ilustraciones originales anteriores. Se elige únicamente con la etiqueta pública del objeto, nunca con el responsable, método, móvil, escenario o pruebas; se indica que el dibujo no añade pistas.
- 71 suites y 2.005 expedientes generados/historias comprobados. Chrome 320/393/1280: mapa antiguo, gato, tarta y libreta; el primer informe del caso de hoy queda completamente accesible en 320 (y403–503, navegación y506). Caso diario completo 7/7, Jasper, +85 a185, una medalla y un caso guardados tras recarga. No iPhone físico.

### 3.8.5 — Archivo de investigaciones
- Expedientes diarios ilustrados, con selección de todos, pendientes o resueltos, contadores del periodo, estado en curso y acción directa Continuar/Repetir. Los periodos de 30, 90 y 365 días cargan primero 30 expedientes y ofrecen ver los siguientes, manteniendo el foco; cualquier fecha anterior sigue disponible.
- 72 suites, 567 estados de filtro, Chrome 320/393/1280: primera fila A desbordaba a x350; B ajustada a x295 con botón completo de 48×44px. Caso diario abierto desde archivo, 1/7 reanudado, 7/7 cierre y +85 a185, filtro pasa 29 pendientes/1 resuelto, repetición sin doble premio, 90/365 y 60 resultados con botones dentro, fecha 30 dic y saldo185 tras recarga. No iPhone físico.

### 3.8.6 — El museo de las pequeñas historias
- Tercera temporada independiente: tres misterios escritos y conectados, con Tobias, Nora y Briar. La exposición del museo cambia de preparación a abierta al concluir, con dos escenarios originales de Blender. El expediente se desbloquea por orden y la portada ofrece acceso directo al siguiente.
- 73 suites, 480 estados de agenda y 900 trayectorias; los tres casos tienen solución única, las cinco historias anteriores y 500 casos procedurales conservan el mismo SHA. Chrome 320/393/1280: primera acción y355–399 frente a y723–767 inicial, tres capítulos completados dos veces en QA, 15/15 informes cada recorrido, +330 a430, 3/8, museo abierto tras recarga y repetición sin duplicar recompensa. No iPhone físico.

### 3.9.1 — Un paseo con memoria
- El Museo Local vuelve al punto de entrada: calles, archivo o capítulos. El foco de teclado regresa al edificio correspondiente cuando sales de un local. El icono del jugador y la ubicación del mapa reflejan el último lugar visitado; ir al despacho devuelve la posición a casa.

### 3.9.2 — La vitrina sin etiquetas
- Encargo corto tras abrir el museo: cuatro donaciones 3D originales, tres notas de Elara y cuatro etiquetas seleccionables. La solución es única, todas las pistas son necesarias, el borrador se guarda y el premio de 35 monedas se recibe una sola vez. No toca los casos normales ni sus recompensas.

### 3.9.3 — Las luces de Bramblewick
- Los ocho edificios tienen dos nuevas variantes nocturnas originales de Blender: ocupada e iluminada, o tranquila con ventanas apagadas. Se elige según las rutinas reales de los vecinos o la ubicación del detective, sin cambiar sus horarios, el mapa o la economía.

### 3.9.4 — Una noche de bienvenida
- Cuarta temporada independiente con tres expedientes escritos y conectados: El farol de bienvenida, La lista que no llegó y El cartel del punto de encuentro. Nora coordina la historia, Jasper, Arlo y Mabel participan. 11 capítulos en total, progreso de historias y Gaceta actualizado. Dos nuevas escenas originales Blender muestran preparación y bienvenida completada.

### 3.9.5 — Un pueblo que recuerda la bienvenida
- La guirnalda de la plaza aparece solo tras concluir la cuarta temporada, con versión diurna/nocturna original de Blender. Nora, Tobias y Mabel cambian sus rutinas nocturnas; la conversación de la estación tiene una variante nueva que recuerda la bienvenida, sin duplicar encuentros o recompensas.

### 3.9.6 — El caso diario, primero
- Al abrir el juego aparece el expediente diario con fecha, pistas, recompensa y botón directo. Los casos en curso y resueltos se distinguen, las fechas anteriores siguen accesibles desde Archivo diario y las historias son opcionales. No existen castigos por saltarse días.

### 3.9.7 — Expedientes en pausa
- Cambia de una historia al diario sin perder pistas, notas ni reconstrucción. Hasta doce borradores inacabados se conservan; el caso diario indica si puede retomarse y el archivo muestra los expedientes en pausa. No se descarta ninguno al alcanzar el límite.

### 3.9.8 — Investiga sin perderte
- El caso diario muestra una acción principal en función del progreso: abrir el siguiente informe o reconstruir el caso. Las personas siguen accesibles en un toque; al resolver hay un botón directo para volver al diario. El sistema no revela respuestas ni altera reglas o premios.

### 3.9.9 — Sellos del diario
- Seis hitos acumulados (1, 3, 7, 14, 30 y 100 casos diarios) con sellos originales de Blender. El diario enseña el sello ganado y el siguiente objetivo. Los casos no tienen que ser consecutivos, no hay pérdida de progreso y no se modifica la economía.

### 4.0.0 — Un misterio distinto cada día
- A partir del 2 de enero de 2027, los 45 expedientes base se distribuyen en un calendario determinista con todos los títulos antes de repetir y sin repetir categoría consecutiva. Cada día conserva sus propios sospechosos, pistas y horarios. Se respetan los expedientes históricos, e incluso las fechas ya resueltas o en curso con reglas anteriores.

### 4.0.1 · Calendario jugable
Los siete días del diario abren casos directamente, con estado pendiente/en curso/en pausa/resuelto, acceso a la resolución actual y reanudación sin perder pistas.

### 4.0.2 · Estantería sin pérdida
Si los 12 expedientes en pausa y el actual ocupan toda la estantería, la portada indica cómo liberar sitio; cualquier entrada bloqueada abre un selector para continuar un expediente. Nada se borra ni se altera el límite.

### 4.0.3 · Mi práctica diaria
Historial real de primeras resoluciones, hipótesis revisadas y siete casos recientes. Los antiguos no inventan métricas, las repeticiones no cambian registros, no cronómetro ni penalización adicional.

### 4.0.4 · Acceso desde el móvil
Icono original Blender con cuaderno y lupa, versiones 192/512, manifiesto estable y ayuda opcional para añadir a pantalla de inicio, exportar copia antes de cambiar de navegador. Instrucciones iOS: https://support.apple.com/es-es/guide/iphone/iphea86e5236/27/ios/27. No se afirma prueba física.

### 4.0.5 · Disponibilidad local
La ayuda móvil comprueba el caché de la versión y los recursos imprescindibles antes de afirmar que están preparados para abrir sin conexión; el service worker utiliza únicamente su propio caché vigente. No promete almacenamiento permanente.

### 4.0.6 · Portada del expediente
Pequeña postal del lugar real y objeto del caso, categoría y ubicación visibles, sin añadir pistas ni cambiar la solución. CTA diario conservado.

### 4.0.7 · Copia portátil y restauración revisada
Código JSON local y descarga opcional, revisión de monedas/casos/pausas antes de sustituir la partida, importación de archivo pasa por la misma revisión. No se envían datos externamente.

### 4.0.8 · Navegación entre informes
Barra de informes numerados, progreso y selección; revisar anteriores o abrir cualquier informe sin cerrar el actual. No revela título ni contenido de pruebas cerradas antes de tocarlas, no cambia casos ni economía.

### 4.0.9 · Del indicio al registro
Las pruebas ya examinadas abren la cronología pertinente o las fichas para contrastar, con regreso al informe en un toque; no señala culpables, no interpreta pruebas sin examinar.

### 4.1.0 · Expediente especial semanal
Un caso largo opcional cada lunes con 9 informes y 7 sospechosos, 135 monedas de recompensa base una única vez, semanas recuperables desde el archivo, sin racha o penalización. El diario sigue independiente y no cambia su cadencia.

### 4.1.1 · Resoluciones archivadas
Abre resolución de expedientes diarios y semanales ya cerrados sin activar repetición ni perder el caso actual. Repetir explícito y sin premio. Los pendientes nunca muestran solución.
