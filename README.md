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
