/* Guía de redacción: ayuda para el campo del relato (Contravencional e Inspección ocular).
   Muestra qué describir en cada punto y permite agregar un esquema con "…" para completar. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const AMB = { t: "1. Condiciones ambientales",
    pistas: ["Tiempo: soleado, nublado, lluvioso, neblina, ventoso", "Iluminación: natural, artificial", "Visibilidad: buena / reducida por neblina o niebla"],
    frag: "Condiciones ambientales: tiempo …, iluminación …, visibilidad …." };

  // ---- Bloques compartidos ----
  const CIERRE_CONTRA = { t: "Cierre (texto fijo)", pistas: ["Va al final del relato"],
    frag: "De acuerdo a lo expuesto y creyendo que hay motivos suficientes para trasladarlo, se procede a la aprehensión de los ciudadanos como así también al secuestro de los elementos antes mencionados, trasladando el procedimiento hasta la sección U.C.A." };
  const CONTRA_COMUN = [
    { t: "Identificación de las personas", pistas: ["Apellido y nombre, edad, D.N.I. y domicilio", "Cómo vestían (para su identificación)"],
      frag: "Que se identifica a …, de … años de edad, D.N.I. …, con domicilio en …, quien vestía …." },
    { t: "Control por sistema policial", pistas: ["Consulta de D.N.I. y vehículo por sistema CAT / Integración / radial", "Resultado: sin novedad, pedido de captura, secuestro vigente"],
      frag: "Que se efectúa la consulta por sistema CAT / Integración / vía radial, arrojando …." },
    { t: "Palpado preventivo", pistas: ["A quién y quién lo realizó", "Resultado: negativo / positivo"],
      frag: "Que se realiza el palpado preventivo de seguridad a …, efectuado por …, con resultado …." },
    { t: "Secuestro de elementos", pistas: ["Cantidad, tipo, marca, calibre y color", "Dónde se encontraba"],
      frag: "Que en el mismo acto se procede al SECUESTRO de: … (cantidad, tipo, marca, color), hallado …." },
    { t: "Traslado y artículos", pistas: ["Dónde los trasladás (U.C.A. / Unidad Contravencional)", "Quién los recibe", "Artículos de la Ley 10.326 que se presumen infringidos"],
      frag: "Que son trasladados a …, siendo recibidos por …, por la supuesta infracción a los arts. … de la Ley N° 10.326." },
    CIERRE_CONTRA
  ];
  const SERV = { t: "Datos del servicio", pistas: ["Horario de ingreso o de guardia", "Móvil: n° o matrícula, denominación y dominio", "Con o sin sistema de cámaras", "Jefe de coche y chofer (dupla)"],
    frag: "Que el personal ingresó al servicio a las … horas, cumpliendo horario de guardia de … a … hs, a bordo del móvil N° … (denominado …), dominio …, con/sin sistema de cámaras, integrado por …, jefe de coche, y …, chofer." };

  const SECUESTRO_PERSONA = { t: "Persona en cuyo poder se secuestra", pistas: ["Apellido y nombre, edad y domicilio", "O que no había ocupantes / elemento abandonado"],
    frag: "Dicho elemento se encontraba en poder del ciudadano …, de … años de edad, domiciliado en …." };
  const SECUESTRO_FUND = { t: "Fundamento del secuestro", pistas: ["Por qué se secuestra: sin documentación, pedido vigente, sin autorización, hallazgo", "Consulta radial a Integración / CAT y su resultado", "Fecha y unidad judicial del pedido (si lo hay)"],
    frag: "La medida se fundamenta en que …; tras consultar vía radial con la sección Integración, se informa que …." };
  const SECUESTRO_DESTINO = { t: "Destino del elemento", pistas: ["A disposición de quién", "Dónde queda resguardado"],
    frag: "El elemento queda a disposición de …, siendo trasladado y resguardado en …." };

  // Anexos (descripción del hecho)
  const AX_SERV = { t: "1. Servicio y móvil", pistas: ["Hora aproximada del hecho", "Móvil: matrícula, marca, modelo y dominio", "Con o sin sistema de cámaras", "Jefe de coche y chofer con edad y D.N.I."],
    frag: "Que siendo aproximadamente las … hs, el móvil matrícula …, marca …, modelo …, dominio … (con/sin sistema de cámaras), a cargo del jefe de coche …, (… años) D.N.I. …, conjuntamente con el chofer …, (… años) D.N.I. …," };
  const AX_CONOC = { t: "2. Cómo toman conocimiento", pistas: ["Patrullaje preventivo por el sector …", "Comisionados por la Central 911 (n° de hecho) o aviso radial", "Entrevista con la víctima o el denunciante"],
    frag: "realizando patrullajes preventivos por el sector …, son comisionados por la Central de Emergencias 911 (hecho N° …) a …, donde entrevistan a …, quien manifiesta que …," };
  const AX_AGRESOR = { t: "3. Conducta del agresor", pistas: ["Qué hizo y con qué elemento (arma blanca, arma de fuego, otro)", "Descripción y vestimenta del sujeto", "Riesgo para la vida propia y de terceros"],
    frag: "momento en el cual el sujeto, … (vestimenta), armado con …, …, poniendo en riesgo la vida propia y de terceros," };
  const AX_VOCES = { t: "4. Voces previas y progresividad", pistas: ["Voz de «Policía» / voz de alto", "Órdenes verbales: que arroje el arma, que muestre las manos", "Si hizo caso omiso", "Niveles de fuerza usados antes del arma"],
    frag: "el personal impartió la voz de «Policía» y le ordenó …, a lo que hizo caso omiso, manteniendo la progresividad (presencia policial, órdenes verbales, control físico, …)," };
  const AX_LEGAL = { t: "5. Encuadre legal", pistas: ["Resistencia: pasiva, activa, agresiva o potencialmente letal", "Riesgo inminente, inmediato y grave", "Art. 34 del Código Penal", "Protocolo de Actuación Policial para el Uso Legal y Racional de la Fuerza (Córdoba), arts. 6, 7 y 8 (o 14)"],
    frag: "lo cual se corresponde con una resistencia … que implica riesgo inminente, inmediato y grave para la vida, por lo que, conforme al art. 34 del Código Penal y a los arts. … del Protocolo de Actuación Policial para el Uso Legal y Racional de la Fuerza en la Provincia de Córdoba," };
  const AX_DISPARO = { t: "6. Uso del arma", pistas: ["Quién dispara, con qué arma (tipo, marca, modelo, serie, calibre)", "Cartucho o proyectil (marca, tipo)", "Cantidad de disparos", "Distancia aproximada y zona de impacto"],
    frag: "el … realiza … (…) disparo/s con arma … marca … modelo … serie … calibre …, con cartucho …, a una distancia aproximada de … metros, impactando en …." };
  const AX_REDUCCION = { t: "7. Reducción e identificación", pistas: ["Quién lo reduce y con qué medios de sujeción", "Identificación del sujeto: nombre, edad, D.N.I., domicilio", "O que no fue identificado / se dio a la fuga / óbito"],
    frag: "Logrando la reducción y aprehensión por …, colocándole medios de sujeción; se lo identifica como …, de … años, D.N.I. …, domiciliado en … (o: el individuo no ha sido identificado)." };
  const AX_MEDICA = { t: "8. Asistencia médica", pistas: ["Servicio médico (Cardiomed, médico policial), móvil y médico a cargo con M.P.", "Certificado médico", "Traslado a …", "Alcoholemia al funcionario (si se realizó)"],
    frag: "Se solicita asistencia médica (107 / 911); se hace presente el móvil … de …, a cargo del Dr./Dra. … (M.P. …), quien asiste al sujeto, extiende certificado médico y lo traslada a …." };
  const AX_TRAMITE = { t: "9. Comunicaciones y trámite", pistas: ["Todo informado por frecuencia radial / 911", "Fiscalía interviniente: turno y doctor/a", "Unidad Judicial, sumariante y n° de actuaciones / SAC", "Imputación y dónde queda alojado"],
    frag: "Todo el procedimiento fue informado por frecuencia radial. Se comunica a la Fiscalía de … Turno, a cargo del Dr./Dra. …, y se entregan las actuaciones N° … en la Unidad Judicial N° …, sumariante …, donde se imputa …, quedando alojado en …." };
  const AX_SECUESTRO = { t: "10. Secuestro y resguardo", pistas: ["Arma, vainas u otros elementos secuestrados", "Resguardo del lugar y personal del Ministerio Público Fiscal / Policía Científica"],
    frag: "Se procede al secuestro de …, quedando a disposición de …, y al resguardo del lugar para la intervención del Ministerio Público Fiscal." };

  const GUIAS = {
    contravencional: {
      titulo: "Acta contravencional",
      destino: "relato",
      variantes: [
        { nombre: "Comisionados (911)", secs: [
          SERV,
          { t: "Cómo toman conocimiento del hecho", pistas: ["Comisionados por la Central de Emergencias 911 (n° de hecho)", "Motivo del llamado: denuncia, alerta vecinal, ruidos, disturbios"],
            frag: "Que son comisionados por la Central de Emergencias 911 (N° de hecho …) debido a …." },
          { t: "Llegada al lugar y descripción del hecho", pistas: ["Llegado al lugar, descripción del hecho: acción, elementos e instrumentos"],
            frag: "Que constituidos en el lugar se constata que …, utilizando …." },
          ...CONTRA_COMUN
        ] },
        { nombre: "Flagrancia en patrullaje", secs: [
          SERV,
          { t: "Cómo toman conocimiento del hecho", pistas: ["Qué observa el personal durante el patrullaje", "Dónde y a qué hora"],
            frag: "Que mientras realizaba patrullaje preventivo por …, el personal observa …." },
          { t: "Descripción del hecho", pistas: ["Acción, elementos e instrumentos de la contravención", "Manifestaciones espontáneas del infractor"],
            frag: "Que al interceptar a … se constata que …, quien manifiesta …." },
          ...CONTRA_COMUN
        ] }
      ]
    },
    inspeccion: {
      titulo: "Inspección ocular",
      destino: "relato",
      variantes: [
        { nombre: "Espacios cerrados", secs: [
          AMB,
          { t: "2. Vivienda", pistas: ["Fachada: material (revoque grueso, fino)", "Orientación de la fachada: con vista hacia el punto cardinal…", "Numeración catastral: visible o no", "Color", "Aberturas (material, color); si hay daño, ubicación y tipo", "Ingreso (por garaje, puerta principal, etc.)", "Con acceso a… (living, comedor, cocina comedor, etc.)", "Cantidad de habitaciones"],
            frag: "Vivienda de fachada de … (revoque …), color …, orientada hacia el …, numeración catastral …; aberturas de … color …; ingreso por …, con acceso a …; compuesta de … habitaciones." },
          { t: "3. Espacio donde se encuentra la víctima", pistas: ["Descripción de muebles: cama, mesa de luz, ropero, escritorio, etc."],
            frag: "En el espacio donde se encuentra la víctima se observan …." },
          { t: "4. Víctima", pistas: ["Persona: sexo masculino o femenino", "Posición cadavérica: sedente, decúbito dorsal o supino (boca arriba), decúbito ventral o prono (boca abajo), decúbito lateral derecho o izquierdo", "Suspensión completa / incompleta"],
            frag: "Persona de sexo …, en posición …." },
          { t: "5. Elemento constrictor", pistas: ["Cuerda, cable, sábanas, alambres, cadenas, etc."],
            frag: "Elemento constrictor: …." },
          { t: "6. Arma de fuego", pistas: ["Marca, tipo, número de serie"],
            frag: "Arma de fuego marca …, tipo …, número de serie …." },
          { t: "7. Punto de sujeción", pistas: ["Tirante de madera, tirante de hierro, cucheta, rama de árbol, gancho de iluminarias, etc."],
            frag: "Punto de sujeción: …." },
          { t: "8. Cámaras y preservación", pistas: ["Cámaras o domos cercanos: n°, distancia y orientación (o que no hay)", "Preservación del lugar: cordón de seguridad, no se manipulan superficies", "Aviso al Fiscal de Turno / intervención de Policía Científica"],
            frag: "Se hace constar la presencia de una videocámara (Domo) N° …, a … metros, orientada hacia …. Se hace constar que no se realiza manipulación de las superficies a los fines de preservar posibles rastros y se da intervención a …." }
        ] },
        { nombre: "Accidentes", secs: [
          AMB,
          { t: "2. Calles", pistas: ["Nombre: como lo describe el cartel nomenclador", "Capa de rodamiento: asfalto, hormigón, tierra, arena", "Estado de conservación: bueno, regular, malo (baches, pozos, deformaciones, serrucho en calle de tierra); seco, húmedo", "Sentido de circulación y orientación según puntos cardinales (de N a S, de E a O), doble mano o mano única. Ej.: calle Isabel la Católica de orientación E-O y doble sentido de circulación", "Pendiente: con o sin", "Cruce: perpendicular +, oblicuo, en forma de T, paralelas (autovía, avenida)", "Semáforo: tiene / no tiene, funciona / no funciona (ubicación en croquis)", "Señalización vial: PARE, CEDA EL PASO, rotonda, cartel, árbol próximo al ángulo de visión (ubicación en croquis)", "En ruta: ancho de banquina"],
            frag: "Calle … (según cartel nomenclador), capa de rodamiento de …, estado de conservación …, de orientación … y … sentido de circulación, con/sin pendiente, cruce …; semáforo …; señalización vial …." },
          { t: "3. Rodados involucrados", pistas: ["Ubicación de acuerdo a las medidas tomadas", "Vehículo: marca, modelo, patente, color. Moto sin patente: número de chasis y de motor", "Orientación: ej. su frente orientado hacia el Norte", "Daños: abolladura, rotura total, rotura de plásticos", "Ubicación del daño: lateral izquierdo/derecho, zona frontal, parte trasera, sector delantero derecho", "Al parecer o supuesto conductor (datos)"],
            frag: "Rodado marca …, modelo …, dominio …, color …, ubicado a … metros de …, con su frente orientado hacia el …, con daños (…) en …; al parecer conducido por …." },
          { t: "4. Lesionados / víctimas fatales", pistas: ["Persona: sexo masculino o femenino", "Ubicación: interior de vehículo, sobre qué arteria, sobre qué vereda", "Posición: sedente, decúbito dorsal o supino, decúbito ventral o prono, decúbito lateral derecho o izquierdo"],
            frag: "Persona de sexo …, ubicada …, en posición …." },
          { t: "5. Marcas en calles", pistas: ["Huellas de neumático, rozamiento metálico lineal, mancha color rojo posiblemente hemática, fluidos metálicos, tierra seca, etc.", "Ubicación de las marcas"],
            frag: "Marcas: … ubicadas …." },
          { t: "6. Elementos y cámaras", pistas: ["Elementos hallados (casco, calzado, fragmentos) y distancia al rodado", "Cámaras o domos cercanos: n°, distancia y orientación (o que no hay)"],
            frag: "A unos … metros se halla …. Se hace constar la presencia de una videocámara (Domo) N° …, a … metros, orientada hacia …." }
        ] },
        { nombre: "Inmuebles y comercios", secs: [
          AMB,
          { t: "2. Inmueble", pistas: ["Destino (local, taller, comercio), nombre o cartel", "Fachada: material y dimensiones aproximadas", "Orientación cardinal de la fachada principal", "Acceso: portón, puerta, persiana (abierto / cerrado / forzado)"],
            frag: "Inmueble destinado a …, identificado como …; fachada de … de aproximadamente … metros de alto por … de ancho, con orientación cardinal …; acceso por …." },
          { t: "3. Daños o rastros", pistas: ["Ubicación exacta del daño (sector, altura desde el suelo)", "Forma y medidas (ancho por alto)", "Estado de los bordes, desprendimiento de material"],
            frag: "Sobre …, en el sector …, a aproximadamente … m del suelo, se constata …, de … m de ancho por … m de alto, con …." },
          { t: "4. Preservación y aviso", pistas: ["Preservación del lugar mediante cordón de seguridad", "Intervención del Ministerio Público Fiscal / Policía Científica", "Conocimiento al Fiscal de Turno"],
            frag: "Se hace constar que se procede a la preservación del lugar mediante cordón de seguridad, se da intervención al personal de …, y se da conocimiento al Fiscal de Turno." }
        ] }
      ]
    },
    secuestro: {
      titulo: "Acta de secuestro",
      destino: "relato",
      variantes: [
        { nombre: "Vehículo / moto", secs: [
          { t: "Elemento secuestrado", pistas: ["Cantidad: Un (01)", "Marca, modelo, cilindrada", "Color", "Dominio colocado / sin dominio"],
            frag: "Un (01) motovehículo marca …, modelo … … c.c., de color …, con dominio …." },
          { t: "Identificación", pistas: ["Número de motor y de cuadro (si son legibles, no visibles o están borrados)"],
            frag: "con número de motor … y número de cuadro …, ambos grabados de forma …." },
          { t: "Estado y accesorios", pistas: ["Estado de conservación: bueno, regular, malo", "Daños y su ubicación", "Cubiertas, espejos, escape, asiento", "Llave de encendido colocada o no"],
            frag: "El rodado presenta un estado de conservación …, con …; cuenta con …; la llave de encendido se encuentra …." },
          SECUESTRO_PERSONA, SECUESTRO_FUND, SECUESTRO_DESTINO
        ] },
        { nombre: "Arma", secs: [
          { t: "Arma secuestrada", pistas: ["Cantidad, tipo (pistola, revólver, escopeta, rifle de aire comprimido)", "Marca, modelo y calibre", "N° de serie (o sin numeración visible)", "Color, largo de caño, culata"],
            frag: "Un (01) arma tipo …, marca …, modelo …, calibre …, N° de serie …, color …, de … cm de largo de caño, con culata …." },
          { t: "Municiones", pistas: ["Cantidad, calibre y marca de los cartuchos", "En el cargador o en el arma"],
            frag: "con … (…) cartuchos calibre … marca …, alojados en …." },
          SECUESTRO_PERSONA,
          { t: "Fundamento del secuestro", pistas: ["Sin la autorización o documentación correspondiente", "Cómo se detecta: palpado, requisa, hallazgo", "Consulta por sistema y su resultado"],
            frag: "La medida se fundamenta en que el ciudadano no acredita …; se la halló …; consultado el sistema …, se informa que …." },
          SECUESTRO_DESTINO
        ] },
        { nombre: "Otros elementos", secs: [
          { t: "Elementos secuestrados", pistas: ["Cantidad y descripción de cada elemento (casco, calzado, celular, dinero)", "Marca, color, talle, estado"],
            frag: "Un (01) elemento …, marca …, color …; una (01) …, marca …, color …, talle …." },
          { t: "Circunstancias del hallazgo", pistas: ["Dónde y cómo se encontraron", "Distancia respecto de otros elementos"],
            frag: "Los elementos fueron hallados en …, a … metros de …." },
          SECUESTRO_PERSONA, SECUESTRO_FUND, SECUESTRO_DESTINO
        ] }
      ]
    },
    anexo2: {
      titulo: "Anexo 2 · Uso de la fuerza / arma de fuego",
      destino: "anexo",
      variantes: [
        { nombre: "En servicio (móvil)", secs: [AX_SERV, AX_CONOC, AX_AGRESOR, AX_VOCES, AX_LEGAL, AX_DISPARO, AX_REDUCCION, AX_MEDICA, AX_TRAMITE, AX_SECUESTRO] },
        { nombre: "Funcionario de franco", secs: [
          { t: "1. Situación del funcionario", pistas: ["Hora aproximada del hecho", "De franco de servicio, con quién y dónde (sector y calles)"],
            frag: "Informa que siendo aproximadamente las … hs el funcionario policial se encontraba de franco de servicio junto a …, en …, momento en que son sorprendidos por …." },
          AX_AGRESOR,
          AX_LEGAL,
          AX_DISPARO,
          { t: "5. Aviso y arribo del personal", pistas: ["Cómo dio aviso: 911 (n° de hecho) y 107 para asistencia post intervención", "Móvil que se hace presente: matrícula, marca, modelo, dominio, cámaras, jefe de coche y chofer con D.N.I."],
            frag: "El funcionario se comunicó con la Central 911 (hecho N° …) y con la línea 107. Minutos después se hace presente el móvil matrícula …, marca …, modelo …, dominio … (con/sin sistema de cámaras), a cargo de …, D.N.I. …, junto a …." },
          AX_MEDICA, AX_TRAMITE, AX_SECUESTRO
        ] }
      ]
    },
    anexo2b: {
      titulo: "Anexo 2 B · Armas no letales (Byrna o similares)",
      destino: "anexo",
      variantes: [
        { nombre: "Intervención con Byrna", secs: [
          { t: "1. Servicio y comisión", pistas: ["Hora", "Móvil: nombre, matrícula, marca, modelo, dominio y cámaras", "Dotación con edad, D.N.I. y domicilio", "Comisionados por la central 911 (n° de hecho) a …"],
            frag: "Que siendo las … hs, personal policial a bordo del móvil …, matrícula …, marca …, modelo …, dominio … (con/sin sistema de cámaras), a cargo de … D.N.I. …, junto a … D.N.I. …, son comisionados por la central de emergencias 911 (hecho N° …) a …." },
          { t: "2. Entrevista y situación", pistas: ["Quién es el denunciante o testigo (edad, D.N.I.)", "Qué manifiesta"],
            frag: "Entrevistan a …, de … años, D.N.I. …, quien manifiesta que …." },
          { t: "3. Instancias previas", pistas: ["Diálogo y órdenes verbales", "Distancia con el sujeto", "Conducta del sujeto (armas en mano, amenazas)"],
            frag: "Siguiendo el Protocolo de Actuación Policial para el Uso Legal y Racional de la Fuerza, interactúan con el sujeto a través del diálogo e instrucciones verbales, a una distancia de … metros; el sujeto hace caso omiso, exhibiendo …." },
          { t: "4. Resistencia y progresividad", pistas: ["Nivel de resistencia: activa, agresiva", "Correlación entre nivel de conducta y nivel de fuerza", "Artículos del Protocolo aplicados"],
            frag: "Lo que constituye una resistencia … dado que …; manteniendo la progresividad y la correlación entre el nivel de conducta y el nivel de uso de la fuerza (art. … del Protocolo), se procede a utilizar recursos defensivos menos letales." },
          { t: "5. Uso del arma no letal", pistas: ["Quién la usa", "Marca, modelo (SD, Mission 4) y n° de serie", "Proyectil: Kinetic / Pepper, calibre .68", "Cantidad de lanzamientos, directos o indirectos, zona del cuerpo", "Distancia"],
            frag: "El … hace uso de la lanzadora marca Byrna, modelo …, N° de serie …, efectuando … (…) lanzamientos de proyectil … calibre .68 en forma … hacia …, a … metros." },
          { t: "6. Resultado", pistas: ["Si surtió efecto o no", "Reducción y medios de sujeción", "Identificación del aprehendido"],
            frag: "No surgiendo el efecto deseado / logrando reducir al sujeto, colocándole medidas de sujeción; se lo identifica como …, de … años, D.N.I. …, domiciliado en …." },
          AX_MEDICA, AX_TRAMITE,
          { t: "9. Secuestro del arma", pistas: ["El arma no letal queda secuestrada o a disposición de …"],
            frag: "El arma Byrna N° de serie … utilizada queda secuestrada en … para las pericias de rigor." }
        ] },
        { nombre: "Con escalada de fuerza", secs: [
          { t: "1. Relevo y cobertura", pistas: ["Quién efectúa el primer uso y cuántos lanzamientos", "Relevo con cobertura por otro efectivo", "Resultado de cada intento"],
            frag: "El … efectuó … lanzamientos con la Byrna N° de serie …; al no deponer su actitud el sujeto, el … realizó el relevo con cobertura y efectuó … lanzamientos hacia …, sin lograr neutralizar la acción." },
          { t: "2. Evacuación y unidades especiales", pistas: ["Evacuación preventiva del lugar", "Orden del Día activada y personal especializado (DUAR, Bomberos): jerarquía y nombre", "Apertura forzada u otras maniobras"],
            frag: "Se procedió a evacuar preventivamente el lugar y se activó la Orden del Día N° … solicitando personal especializado: …, a cargo de …." },
          { t: "3. Escalada a fuerza potencialmente letal", pistas: ["Conducta del sujeto ante las unidades especiales", "Quién usa el arma de fuego (jerarquía, D.N.I.), arma, serie, calibre", "Zona de impacto", "Encuadre: art. 34 del Código Penal y artículos del Protocolo"],
            frag: "Ante el peligro de muerte, el … (D.N.I. …) hizo uso de fuerza potencialmente letal con pistola … marca … N° de serie …, impactando en …, conforme al art. 34 del Código Penal y al art. … del Protocolo." },
          { t: "4. Reducción y asistencia", pistas: ["Reducción con medidas de sujeción", "Asistencia médica y traslado", "Consigna policial en el hospital"],
            frag: "Posteriormente se redujo al sujeto colocándole medidas de sujeción; se solicita servicio de emergencia, que asiste y traslada al aprehendido a …, con consigna policial." },
          AX_TRAMITE
        ] }
      ]
    }
  };

  const css = document.createElement("style");
  css.textContent = `
    dialog#dGuia{padding:0;border:0;background:var(--bg);color:var(--tx);width:min(100%,780px);max-width:100%;height:100dvh;max-height:100dvh;margin:0 auto}
    dialog#dGuia::backdrop{background:rgba(0,0,0,.7)}
    dialog#dGuia[open]{display:flex;flex-direction:column}
    #dGuia .gu-h{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid var(--bd)}
    #dGuia .gu-h h2{margin:0;font-size:var(--fs-l);font-weight:800}
    #dGuia .gu-b{flex:1;overflow-y:auto;padding:12px 14px 28px}
    #dGuia .gu-var{display:flex;gap:8px;margin-bottom:12px}
    #dGuia .gu-var button{flex:1}
    #dGuia .gu-var button[aria-pressed="true"]{background:var(--pri);color:#fff;border-color:var(--pri)}
    #dGuia .gu-nota{color:var(--mu);font-size:var(--fs-m);line-height:1.45;margin:0 0 12px}
    #dGuia .gu-sec{background:var(--sf);border:1px solid var(--bd);border-radius:var(--r);padding:12px 14px;margin-bottom:10px}
    #dGuia .gu-sec h3{margin:0 0 6px;font-size:var(--fs-b);font-weight:800}
    #dGuia .gu-sec ul{margin:0 0 10px;padding-left:20px;color:var(--mu);font-size:var(--fs-m);line-height:1.45}
    #dGuia .gu-sec button{width:100%}`;
  document.head.appendChild(css);

  const dlg = document.createElement("dialog");
  dlg.id = "dGuia";
  dlg.setAttribute("aria-labelledby", "guTit");
  dlg.innerHTML = `<div class="gu-h"><h2 id="guTit">Guía de redacción</h2><button type="button" class="sm" id="guCerrar">Listo</button></div><div class="gu-b" id="guCuerpo"></div>`;
  document.body.appendChild(dlg);

  let tipo = null, vi = 0;

  function insertar(txt) {
    const el = $(GUIAS[tipo] && GUIAS[tipo].destino === "anexo" ? "#ax_desc" : "#f_RELATO");
    if (!el) return false;
    const v = el.value, sep = v && !/\s$/.test(v) ? " " : "";
    el.value = v + sep + txt;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }

  function pintar() {
    const g = GUIAS[tipo], va = g.variantes[vi];
    $("#guTit").textContent = "Guía: " + g.titulo;
    $("#guCuerpo").innerHTML =
      (g.variantes.length > 1 ? `<div class="gu-var">${g.variantes.map((x, i) => `<button type="button" data-v="${i}" aria-pressed="${i === vi}">${esc(x.nombre)}</button>`).join("")}</div>` : "") +
      `<p class="gu-nota">Tocá <b>${GUIAS[tipo].destino === "anexo" ? "Agregar a la descripción" : "Agregar al relato"}</b> para sumar un esquema con “…” al final del texto. Completá los “…” y borrá lo que no corresponda.</p>` +
      `<div class="gu-sec"><button type="button" class="pri" data-todo="1">Agregar todo el esquema</button></div>` +
      va.secs.map((s, i) => `<div class="gu-sec"><h3>${esc(s.t)}</h3><ul>${s.pistas.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><button type="button" data-s="${i}">${GUIAS[tipo].destino === "anexo" ? "Agregar a la descripción" : "Agregar al relato"}</button></div>`).join("");
  }

  function marcar(b, ok) {
    const t = b.textContent;
    b.textContent = ok ? "Agregado ✓" : "No se pudo agregar";
    setTimeout(() => { b.textContent = t; }, 1400);
  }

  $("#guCuerpo").addEventListener("click", (e) => {
    const v = e.target.closest("[data-v]");
    if (v) { vi = +v.dataset.v; pintar(); return; }
    const va = GUIAS[tipo].variantes[vi];
    const t = e.target.closest("[data-todo]");
    if (t) { marcar(t, insertar(va.secs.map((s) => s.frag).join(" "))); return; }
    const s = e.target.closest("[data-s]");
    if (s) marcar(s, insertar(va.secs[+s.dataset.s].frag));
  });
  $("#guCerrar").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-guia]");
    if (!b || !GUIAS[b.dataset.guia]) return;
    tipo = b.dataset.guia; vi = 0;
    pintar();
    dlg.showModal();
  });

  // ---------------------------------------------------------------------------
  //  Inicio del relato (contravencional): formulario con casilleros que arma la primera oración
  // ---------------------------------------------------------------------------
  const LS_INI = "op_cba_inicio_v1", LS_CFG_INI = "op_cba_cfg_v1";
  const CAMPOS_INI = [
    ["barrio", "Sector / Barrio", "Ej: Fénix", "text"],
    ["desde", "Guardia desde", "", "time"], ["hasta", "Guardia hasta", "", "time"],
    ["movil", "Móvil N°", "Ej: 7705", "text"], ["denom", "Denominación del móvil", "Ej: Halcón-5", "text"],
    ["dominio", "Dominio del móvil", "Ej: AF803DA", "text"],
    ["agente", "Integrante de la dotación", "Ej: Agente Oliva Javier", "text"],
    ["chofer", "Chofer de coche", "Ej: Cabo Palma Santiago", "text"],
    ["central", "Comisionados por", "", "text"], ["nhecho", "N° de hecho (911)", "Ej: 083923897", "text"]
  ];
  const PERSISTE = ["barrio", "desde", "hasta", "movil", "denom", "dominio", "agente", "chofer", "central"]; // el n° de hecho cambia en cada intervención
  let ini = { central: "la Central de Emergencias" };
  try {
    const g0 = JSON.parse(localStorage.getItem(LS_INI));
    const cfg = JSON.parse(localStorage.getItem(LS_CFG_INI)) || { horas: 24 };
    const vencido = cfg.horas > 0 && g0 && g0.upd && Date.now() - g0.upd > cfg.horas * 3600000;
    if (g0 && g0.v && !vencido) ini = Object.assign(ini, g0.v);
  } catch {}
  const guardarIni = () => {
    const v = {}; PERSISTE.forEach((k) => { v[k] = ini[k] || ""; });
    try { localStorage.setItem(LS_INI, JSON.stringify({ upd: Date.now(), v })); } catch {}
  };

  const conArt = (t) => { t = (t || "").trim(); return /^(el|la|los|las)\s/i.test(t) ? t : "el " + t; };
  function componerInicio(d) {
    const x = (k, ph = "…") => ((d[k] || "").trim() || ph);
    const barrio = (d.barrio || "").trim().replace(/^barrio\s+/i, "") || "…";
    const den = (d.denom || "").trim() ? ` (${d.denom.trim()})` : "";
    const ag = (d.agente || "").trim() ? conArt(d.agente) : "el …";
    const ch = (d.chofer || "").trim() ? conArt(d.chofer) : "el …";
    return `Que mientras se realizaba patrullaje preventivo por el sector de Barrio ${barrio}, cumpliendo horario de guardia de ${x("desde")} a ${x("hasta")} hs, ` +
      `a bordo del móvil N° ${x("movil")}${den}, dominio ${x("dominio")}, integrado por la dotación ${ag} y ${ch} (chofer de coche), ` +
      `son comisionados por ${x("central")} 911 (N° de hecho ${x("nhecho")})`;
  }

  const cssI = document.createElement("style");
  cssI.textContent = `
    dialog#dInicio{padding:0;border:0;background:var(--bg);color:var(--tx);width:min(100%,780px);max-width:100%;height:100dvh;max-height:100dvh;margin:0 auto}
    dialog#dInicio::backdrop{background:rgba(0,0,0,.7)}
    dialog#dInicio[open]{display:flex;flex-direction:column}
    #dInicio .gu-h{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid var(--bd)}
    #dInicio .gu-h h2{margin:0;font-size:var(--fs-l);font-weight:800}
    #dInicio .gu-b{flex:1;overflow-y:auto;padding:12px 14px 28px}
    #dInicio .in-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    #dInicio .in-c{display:flex;flex-direction:column;gap:4px;margin-bottom:10px;min-width:0}
    #dInicio .in-c.ancho{grid-column:1/-1}
    #dInicio label{font-size:var(--fs-m);font-weight:700}
    #dInicio input{width:100%;min-height:48px;box-sizing:border-box}
    #dInicio .in-prev{background:var(--sf);border:1px solid var(--bd);border-radius:var(--r);padding:12px 14px;margin:6px 0 14px;font-size:var(--fs-m);line-height:1.5}
    #dInicio .in-prev b{display:block;margin-bottom:4px}
    #dInicio .in-acc{display:flex;gap:8px}#dInicio .in-acc button{flex:1}`;
  document.head.appendChild(cssI);

  const dI = document.createElement("dialog");
  dI.id = "dInicio";
  dI.setAttribute("aria-labelledby", "inTit");
  const ANCHOS = ["barrio", "denom", "agente", "chofer", "central", "nhecho"];
  dI.innerHTML = `<div class="gu-h"><h2 id="inTit">Inicio del relato</h2><button type="button" class="sm" id="inCerrar">Cancelar</button></div>
    <div class="gu-b"><div class="in-g">${CAMPOS_INI.map(([k, et, ph, ty]) =>
      `<div class="in-c${ANCHOS.includes(k) ? " ancho" : ""}"><label for="in_${k}">${et}</label><input id="in_${k}" data-k="${k}" type="${ty}" autocomplete="off" placeholder="${ph}"></div>`).join("")}</div>
      <div class="in-prev" aria-live="polite"><b>Así va a empezar el relato</b><span id="inPrev"></span></div>
      <div class="in-acc"><button type="button" class="pri" id="inIns">Insertar al inicio del relato</button></div></div>`;
  document.body.appendChild(dI);

  const pintarPrev = () => { $("#inPrev").textContent = componerInicio(ini); };
  dI.addEventListener("input", (e) => {
    const k = e.target && e.target.dataset && e.target.dataset.k; if (!k) return;
    ini[k] = e.target.value; pintarPrev();
  });
  $("#inCerrar").addEventListener("click", () => dI.close());
  dI.addEventListener("click", (e) => { if (e.target === dI) dI.close(); });
  $("#inIns").addEventListener("click", () => {
    const el = $("#f_RELATO"); if (!el) { dI.close(); return; }
    guardarIni();
    const nuevo = componerInicio(ini);
    const previo = el.value;
    // Si el relato ya empieza con un inicio armado antes, se reemplaza esa oración en lugar de duplicarla
    const re = /^\s*Que mientras se realizaba patrullaje preventivo[\s\S]*?\(N° de hecho[^)]*\)/i;
    el.value = re.test(previo) ? previo.replace(re, nuevo) : nuevo + (previo.trim() ? " " + previo.replace(/^\s+/, "") : " ");
    el.dispatchEvent(new Event("input", { bubbles: true }));
    dI.close();
    el.focus();
    const i = el.value.indexOf("…");
    try { if (i >= 0) el.setSelectionRange(i, i + 1); } catch {}
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-inicio]");
    if (!b) return;
    CAMPOS_INI.forEach(([k]) => { $("#in_" + k).value = ini[k] || ""; });
    pintarPrev();
    dI.showModal();
    const primero = CAMPOS_INI.map(([k]) => $("#in_" + k)).find((i) => !i.value);
    if (primero) primero.focus();
  });
})();
