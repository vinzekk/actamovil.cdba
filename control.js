/* CONTROL DE REDACCIÓN · detector en vivo de datos y frases clave por tipo de acta o anexo.
   - Evalúa el texto mientras se escribe, se dicta o se inserta desde la guía de redacción.
   - ✕ Falta (rojo) · ✎ Completar (ámbar: la frase está pero quedan "…") · ✓ (verde) · ⚠ Verificar (incoherencias).
   - Reglas organizadas en REGLAS_POR_TIPO: para sumar una regla o un tipo nuevo basta con agregar un objeto.
   Ver al final: window.ControlRedaccion.agregarTipo(...) y .agregarRegla(...). */
(() => {
  // ---------------------------------------------------------------------------
  //  Utilidades de texto (el texto se normaliza: minúsculas, sin acentos ni ñ)
  // ---------------------------------------------------------------------------
  const norm = (t) => String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const PH = /…|\.{3,}|_{3,}/; // marcas de "completar" que deja la guía de redacción
  const NUM = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 };
  const num = (s) => (/^\d+$/.test(s) ? parseInt(s, 10) : NUM[s]);

  // Corta el texto en oraciones (sin cortar "D.N.I.", "M.P.", "Of.") para saber cuáles tienen "…" pendientes.
  function segmentos(t) {
    return String(t || "")
      .replace(/(…[.;]|[a-záéíóúñ0-9)]{3}[.;])[ \t]+/gi, "$1\u0001")
      .split(/\u0001|\n+/);
  }

  // Cantidades "un disparo", "dos (2) disparos", "5 lanzamientos"
  function conteos(n, sust) {
    const re = new RegExp("\\b(un|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|\\d{1,2})\\b\\s*(?:\\(\\s*0?(\\d{1,2})\\s*\\)\\s*)?(?:" + sust + ")", "g");
    const out = []; let m;
    while ((m = re.exec(n))) out.push(m[2] ? parseInt(m[2], 10) : num(m[1]));
    return out.filter((x) => Number.isFinite(x));
  }
  const numeroDeCampo = (v) => {
    const n = norm(v).trim(); if (!n) return null;
    const m = /\b(\d{1,3}|un|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b/.exec(n);
    return m ? num(m[1]) : null;
  };
  const alnum = (s) => norm(s).replace(/[^a-z0-9]/g, "");

  // ---------------------------------------------------------------------------
  //  Expresiones reutilizables (sobre texto normalizado)
  // ---------------------------------------------------------------------------
  const DNI = /d\.?\s?n\.?\s?i\b/;
  const COMISION = /(comisionad|toman? conocimiento|central de (emergencias|comunicaciones)|\b911\b|\b101\b|\b107\b|via radial|frecuencia radial|requerimiento|llamado|denuncia|flagrancia|alertas? vecinal|solicitaba colaboracion)/;
  const MOVIL_ID = /((movil|coche)\s*(interno\s*)?(n[°º.o]*\s*|nro\.?\s*|numero\s*|matricula\s*(interna\s*)?)?\d{3,5}|matricula\s*(interna\s*)?\d{3,5}|dominio\s*[a-z]{1,2}\s?\d{3}\s?[a-z]{0,2})/;
  const CAMARAS = /(sin sistemas? de (camaras|domo)|con sistemas? de (camaras|domo)|sin camaras|con camaras|sistema de (camaras|video)|\bdomo\b|videocamara)/;
  const DOTACION = /(dotacion|dupla|chofer|jefe de (coche|movil)|integrado por|tripulado|a cargo (de|del) (la |el )?(agente|cabo|sargento|oficial|of\b|sgto|crio|subinsp))/;
  const HORA_HECHO = /((siendo|aproximadamente|alrededor de|a las|sobre las)\s*(las\s*)?\d{1,2}\s*[:.hH]\s*\d{0,2}|\d{1,2}[:.]\d{2}\s*(hs|horas))/;
  const ART34 = /art(iculo|\.|s\.)?\s*34\b/;
  const PROTOCOLO = /protocolo de actuacion policial/;
  const SISTEMA = /(sistema|\bcat\b|integracion|consult|radial|antecedente|pedido de (captura|secuestro|paradero))/;
  const RESULTADO = /(sin novedad|negativ|positiv|arroj|pedido de (captura|secuestro|paradero)|no registra|registra|resultado)/;
  const FISCAL = /(fiscal|fiscalia|ayte\.? fiscal|ministerio publico)/;
  const ENTREGA = /(se entreg|actuaciones|sumari|expediente|\bsac\b|unidad judicial)/;
  const ASISTENCIA = /(asistencia (medica|post)|medico|cardiomed|\b107\b|ambulancia|hospital|certificado medico|servicio medico|emergencias? medic|nosocomio|salud)/;
  const REDUCCION = /(reduc|aprehen|esposas|medios? de sujecion|medidas? de sujecion|detenid|custodia|inmoviliz|obito|fallec|a la fuga|huida|huy[oe])/;
  const PROGRESIVIDAD = /(progresividad|progresivamente|niveles? de (uso de la )?fuerza|presencia policial|control fisico|ultimo nivel|primera instancia|en primer(a)? (lugar|termino)|recursos defensivos)/;
  const ADVERTENCIA = /(voz de (alto|policia)|\"policia\"|impart|ordena|ordeno|orden(es)? verbal|instruccion(es)? verbal|dialogo|verbaliz|advert|desist|deponga|arroje|directivas? verbal)/;
  const RESISTENCIA = /(resistencia\s+(pasiva|activa|agresiva|potencialmente letal|letal)|conducta\s+(pasiva|activa|agresiva)|riesgo\s+(real|inminente|inmediato|grave)|agresion ilegitima|peligro inminente)/;
  const AGRESION = /(agresi|amenaz|cuchill|arma blanca|arma de fuego|abalanz|ataca|atac|embiste|embistio|armas? (blanca|de fuego)|intento (sustraer|agredir)|violencia|gesto de|tomar (algun tipo de )?arma|mano a la (cintura|altura de la cintura)|elemento (cortopunzante|corto punzante|contundente)|simula)/;
  const DISPARO = /(disparo|disparos|dispara|efectu\w+ (\w+ ){0,2}(disparo|lanzamiento)|lanzamiento)/;
  const SUST_DISP = "disparos?|tiros?|detonaciones?";
  const SUST_LANZ = "lanzamientos?|disparos?|tiros?";
  const DISTANCIA = /(\d+([.,]\d+)?\s*(m|mts?|metros|cm|centimetros)\b|distancia|metros)/;
  const IMPACTO = /(impact|zona|torax|pierna|rodilla|abdomen|gemelo|miembro|gluteo|region|torso|hombro|brazo|espalda|cabeza|rebote|hacia el suelo|sin impacto|no impact)/;

  // Auxiliares para armar reglas
  // R(id, grupo, etiqueta, ok, frag, extra)  → ok: RegExp o función (n, ctx) sobre el texto normalizado
  const R = (id, grupo, etiqueta, ok, frag, extra) => Object.assign({ id, grupo, etiqueta, ok, frag }, extra || {});
  const O = (id, grupo, etiqueta, ok, frag, extra) => R(id, grupo, etiqueta, ok, frag, Object.assign({ opcional: true }, extra || {}));
  const conCampo = (re, ...ids) => (n, c) => re.test(n) || ids.some((i) => !!c.campo(i));

  // Coherencia entre la descripción y los campos del anexo (devuelve true / null / mensaje)
  const chkDisparos = (campo, sust, nombre) => (n, c) => {
    const f = numeroDeCampo(c.campo(campo)); const d = conteos(n, sust);
    if (f == null || !d.length) return null;
    const suma = d.reduce((a, b) => a + b, 0);
    if (d.includes(f) || suma === f) return true;
    return `La cantidad cargada en "${nombre}" (${f}) no coincide con lo que dice la descripción (${d.join(", ")}). Revisá cuál es la correcta.`;
  };
  const chkSerie = (campo) => (n, c) => {
    const f = alnum(c.campo(campo));
    if (f.length < 4 || !/serie/.test(n)) return null;
    if (alnum(n).includes(f)) return true;
    return "El n° de serie cargado en el campo del arma no figura en la descripción, que menciona otro n° de serie. Verificá que sea el del arma que disparó.";
  };

  // ---------------------------------------------------------------------------
  //  REGLAS POR TIPO DE ACTA / ANEXO
  //  area: "acta" (campo RELATO) o "anexo" (campo Descripción del hecho)
  //  grupo: título del bloque · etiqueta: lo que falta · ok: cómo se detecta · frag: texto guía con "…"
  //  opcional: se muestra pero no cuenta como faltante · si(n, ctx): la regla aparece solo cuando se cumple
  // ---------------------------------------------------------------------------
  const REGLAS_POR_TIPO = {
    // ===== ACTA DE INICIO CONTRAVENCIONAL (Ley 10.326, arts. 130, 132, 133; CPP arts. 227 y 230) =====
    contravencional: {
      area: "acta",
      titulo: "Acta de inicio contravencional",
      nota: "Los derechos del art. 133 y 40/42 de la Constitución ya los agrega el modelo del acta.",
      reglas: [
        R("horario", "Servicio y móvil", "horario de servicio o de guardia", /(horario|guardia|ingres\w* al servicio|\d{1,2}[:.]\d{2}\s*(hs\.?|horas)?\s*(a|hasta)\s*\d{1,2}[:.]\d{2})/,
          "Que el personal ingresó al servicio a las … horas, cumpliendo horario de guardia de … a … hs,"),
        R("movil", "Servicio y móvil", "móvil (n° o matrícula, denominación y dominio) o modalidad a pie", (n) => MOVIL_ID.test(n) || /(pie tierra|\ba pie\b|patrullaje a pie)/.test(n),
          "a bordo del móvil N° … (denominado …), dominio …,"),
        O("camaras", "Servicio y móvil", "si el móvil tiene o no sistema de cámaras", CAMARAS, "(con / sin sistema de cámaras),"),
        R("dotacion", "Servicio y móvil", "dotación (jefe de coche, chofer o dupla)", DOTACION,
          "integrado por la dotación …, jefe de coche, y …, chofer,"),
        R("conocimiento", "Intervención", "cómo toman conocimiento del hecho (comisionados por 911, flagrancia, denuncia)", COMISION,
          "Que toman conocimiento del hecho por …, comisionados por la Central de Emergencias 911,"),
        O("nhecho", "Intervención", "N° de hecho asignado por el 911", /(n[°º.o]*\s*(de )?hecho|hecho\s*n[°º.o]*\s*\d)/, "(N° de hecho …)"),
        R("llegada", "Intervención", "llegada al lugar", /(constituid|llegad|arrib|al llegar|una vez (alli|en el lugar)|en el lugar)/,
          "Constituidos en el lugar, …"),
        R("hecho", "Intervención", "descripción del hecho: acción, elementos e instrumentos de la contravención",
          (n) => { // el inicio armado con el formulario no cuenta como descripción del hecho
            const r = n.replace(/^\s*que mientras se realizaba patrullaje preventivo[\s\S]*?\(n[°º.o]*\s*de hecho[^)]*\)/, "");
            return r.length >= 150 && /(manifest|observ|visualiz|constat|portaba|exig|agred|amenaz|sustra|ingiri|conduc|disparo|arma|ruido|molest|ejercia|realiz|cobr|ofrec|venta|consum)/.test(r);
          },
          "Que al llegar al lugar se constata que …, con …, utilizando …."),
        R("personas", "Intervención", "datos de las personas intervinientes (apellido y nombre, edad, D.N.I., domicilio)", (n) => DNI.test(n) || /(anos de edad|llamarse|identific)/.test(n),
          "identificándose como … , de … años de edad, D.N.I. N° …, con domicilio en …."),
        O("vestimenta", "Intervención", "vestimenta de los supuestos infractores", /(vest[ie]|vestimenta|campera|remera|pantalon|bermuda|zapatill|camisa|short|buzo|gorra)/,
          "quienes vestían …."),
        R("consulta", "Controles y medidas", "consulta por sistema policial (CAT, Integración o radial)", SISTEMA,
          "Acto seguido se consulta a … por sistema CAT / Integración,"),
        R("resultado", "Controles y medidas", "resultado de la consulta (sin novedad, pedido vigente, etc.)", RESULTADO, "arrojando …."),
        R("palpado", "Controles y medidas", "palpado preventivo de seguridad (a quién y quién lo realizó)", /(palpad|requisa)/,
          "Se realiza el palpado preventivo de seguridad a …, efectuado por …,"),
        R("palpado_res", "Controles y medidas", "resultado del palpado preventivo (negativo / positivo)", /(palpad[^.;]{0,160}(negativ|positiv|sin novedad|no (arroj|portaba|se hallo|se hallaron))|(negativ|positiv)[^.;]{0,80}(palpad|prendas)|resultado (negativo|positivo))/,
          "con resultado …."),
        O("secuestro", "Controles y medidas", "secuestro de elementos (cantidad, tipo, marca, calibre, color)", conCampo(/secuestr/, "SECUESTRO"),
          "Que en el mismo acto se procede al SECUESTRO de: …."),
        R("traslado", "Traslado y cierre", "traslado del supuesto infractor y a dónde (Unidad Contravencional / U.C.A.)", /(traslad|aprehen|conducid|llevad|u\.?c\.?a\b|unidad contravencional)/,
          "Que se traslada al supuesto infractor a …, siendo recibido por …."),
        R("articulos", "Traslado y cierre", "artículos infringidos de la Ley 10.326", conCampo(/(art(iculos?|s?\.)?\.?\s*\d{1,3}|ley\s*(n[°º.o]*\s*)?10\.?326)/, "ARTICULOS"),
          "por la supuesta infracción a los arts. … de la Ley N° 10.326."),
        O("cierre", "Traslado y cierre", "motivo de la aprehensión (motivos suficientes) y remisión a la sección", /(motivos suficientes|se procede a la aprehension|inmediata aprehension)/,
          "De acuerdo a lo expuesto y creyendo que hay motivos suficientes para trasladarlo, se procede a la aprehensión …, trasladando el procedimiento hasta la sección U.C.A.")
      ]
    },

    // ===== ACTA DE INSPECCIÓN OCULAR (CPP Córdoba, Ley 8.123) =====
    inspeccion: {
      area: "acta",
      titulo: "Acta de inspección ocular",
      nota: "Los puntos de vivienda, calle, rodado y víctima aparecen solos cuando el relato los menciona.",
      reglas: [
        R("ambiente", "Lugar y condiciones", "condiciones ambientales (tiempo, iluminación, visibilidad)", /(soleado|nublado|lluvi|neblina|niebla|ventoso|despejado|iluminacion|luz (natural|artificial)|visibilidad|condiciones (ambientales|climaticas)|clima|llovizna)/,
          "Condiciones ambientales: tiempo …, iluminación …, visibilidad …."),
        R("lugar", "Lugar y condiciones", "descripción del lugar (vivienda, local, calle, esquina)", /(fachada|vivienda|inmueble|casa|departamento|local|carpeta asfaltica|calzada|calle|esquina|ruta|avenida|predio|terreno|comercio)/,
          "Que constituido en el lugar, se observa …."),
        R("orientacion", "Lugar y condiciones", "orientación según punto cardinal", /(punto cardinal|orientad[oa]|orientacion|hacia el (norte|sur|este|oeste)|sentido\s+(norte|sur|este|oeste)|\b(norte|sur|oeste)\b|\b[nsoe]\s?-\s?[nsoe]\b)/,
          "con su frente orientado hacia el punto cardinal …."),
        R("numeracion", "Lugar y condiciones", "numeración catastral o nomenclatura visible (o que no es visible)", /(numeracion|nomenclat|cartel|altura|catastral|n[°º.o]\s*\d+|nro\.?\s*\d+|sin numeracion)/,
          "numeración catastral …, cartel nomenclador …."),
        R("fisico", "Lugar y condiciones", "características físicas (materiales y colores)", /(color|material|madera|hormigon|asfalt|ladrillo|metalic|revoque|vidrio|hierro|chapa|blanco|negro|marron|gris|azul|rojo|verde|celeste)/,
          "de material …, color …."),
        R("estado", "Hallazgos", "estado y daños observados (roturas, desorden, forzamiento, rastros)", /(dano|rotur|rota|roto|destruid|desorden|abolladur|fractur|forzad|violentad|sin dano|sin signos|no se observan|se observa)/,
          "Se observa …, con daños consistentes en …."),
        O("elementos", "Hallazgos", "elementos, manchas, huellas o rastros de interés", /(mancha|huella|vaina|proyectil|elemento|objeto|arma|casco|zapatilla|fragment|cristal|rastro|sangre|hematic)/,
          "Se visualiza …, ubicado a … metros de …."),
        R("medidas", "Hallazgos", "medidas o distancias aproximadas", DISTANCIA, "a una distancia aproximada de … metros hacia el …."),
        R("camaras", "Hallazgos", "cámaras o domos cercanos (n°, ubicación y orientación) o que no hay", /(camara|domo|videocamara)/,
          "Se hace constar la presencia de una videocámara (Domo) N° …, a … metros, orientada hacia …."),
        R("preservacion", "Cierre", "preservación del lugar / no manipulación de rastros", /(preserv|cordon|resguard|no se (realiza|efectua|manipula)|manipulacion|consigna|custodia del lugar)/,
          "Se hace constar que no se realiza manipulación de las superficies a los fines de preservar posibles rastros."),
        O("fiscal", "Cierre", "aviso a Fiscal de Turno / intervención de Policía Científica", /(fiscal|fiscalia|ministerio publico|cientifica|ayte\.? fiscal)/,
          "Se da intervención a la Policía Científica y se da conocimiento al Fiscal de Turno."),
        O("croquis", "Cierre", "referencia al croquis", /croquis/, "Se adjunta croquis ilustrativo del lugar."),
        // --- Vivienda / espacios cerrados (aparece si el relato habla de una vivienda) ---
        R("v_aberturas", "Vivienda", "aberturas (puertas, ventanas, portón: material, color y daños)", /(abertura|puerta|ventana|porton|reja|postigo|vidrio)/,
          "aberturas de … color …, con daños …,", { si: (n) => /(vivienda|casa|departamento|domicilio|habitacion|inmueble|planta)/.test(n) }),
        R("v_ingreso", "Vivienda", "por dónde se ingresa y a qué ambientes se accede", /(ingres|acceso|se accede|garage|garaje|porton)/,
          "ingreso por …, con acceso a …,", { si: (n) => /(vivienda|casa|departamento|domicilio|habitacion|inmueble|planta)/.test(n) }),
        R("v_ambientes", "Vivienda", "ambientes y cantidad de habitaciones", /(habitacion|dormitorio|living|comedor|cocina|bano|lavadero|patio|garage|planta (baja|alta))/,
          "compuesta de … habitaciones, …,", { si: (n) => /(vivienda|casa|departamento|domicilio|habitacion)/.test(n) }),
        // --- Calle / accidente (aparece si el relato habla de calzada o rodados) ---
        R("c_rodamiento", "Calle y accidente", "capa de rodamiento y estado de conservación", /(asfalt|hormigon|tierra|arena|ripio|adoquin|carpeta|bache|pozo|humed|mojad|seco|estado de conservacion)/,
          "capa de rodamiento de …, estado de conservación …,", { si: (n) => /(calzada|carpeta asfaltica|calle|ruta|avenida|rodado|accidente|colision|choque|siniestro)/.test(n) }),
        R("c_sentido", "Calle y accidente", "sentido de circulación (mano única o doble) y orientación", /(sentido|doble mano|mano unica|circulacion|doble sentido|unico sentido)/,
          "de orientación … y … sentido de circulación,", { si: (n) => /(calzada|calle|ruta|avenida|rodado|accidente|colision|choque|siniestro)/.test(n) }),
        O("c_senal", "Calle y accidente", "semáforo o señalización vial (pare, ceda el paso, cartel)", /(semaforo|senaliz|\bpare\b|ceda el paso|rotonda|cartel)/,
          "semáforo …; señalización vial …,", { si: (n) => /(cruce|esquina|interseccion|accidente|colision|choque|siniestro)/.test(n) }),
        R("r_datos", "Rodados", "rodado: marca, modelo, dominio y color", /(marca|modelo|dominio|patente|chasis)/,
          "Rodado marca …, modelo …, dominio …, color …,", { si: (n) => /(rodado|motocicleta|\bmoto\b|automovil|vehiculo|camioneta|\bauto\b|bicicleta|camion|colectivo)/.test(n) }),
        R("r_dano", "Rodados", "daños del rodado y su ubicación (lateral, frontal, trasera)", /(dano|abolladur|rotur|rotura|lateral|frontal|zona (delantera|trasera)|parte (delantera|trasera)|volcad)/,
          "con daños (…) en el sector …,", { si: (n) => /(rodado|motocicleta|\bmoto\b|automovil|vehiculo|camioneta|\bauto\b|bicicleta|camion|colectivo)/.test(n) }),
        // --- Víctima ---
        R("p_victima", "Víctima", "víctima: sexo, ubicación y posición (decúbito, sedente, etc.)", /(sexo|masculin|femenin|decubito|sedente|supin|prono|posicion|ubicad[oa])/,
          "Persona de sexo …, ubicada …, en posición …,", { si: (n) => /(victima|cadaver|occis|fallecid|lesionad|herid|persona de sexo|sin vida|obito)/.test(n) }),
        R("a_arma", "Armas", "arma: marca, tipo y n° de serie", /(marca|tipo|calibre|serie)/,
          "Arma de fuego marca …, tipo …, número de serie …,", { si: (n) => /(arma de fuego|pistola|revolver|escopeta|vaina|proyectil|casquillo)/.test(n) })
      ]
    },

    // ===== ACTA DE SECUESTRO (CPP Córdoba, Ley 8.123) =====
    secuestro: {
      area: "acta",
      titulo: "Acta de secuestro",
      nota: "Si hay varios elementos, describí cada uno con su cantidad, marca, modelo, color y números identificatorios.",
      reglas: [
        R("objeto", "Qué se secuestra", "cantidad y tipo de elemento (ej. Un (01) motovehículo)", /(\b(un|una|dos|tres|cuatro|cinco|\d{1,3})\b\s*(\(\s*\d+\s*\)\s*)?(moto|motovehiculo|automovil|auto\b|vehiculo|rodado|arma|celular|telefono|casco|bicicleta|cuchillo|pistola|revolver|escopeta|rifle|dinero|documentacion|llave|mochila|bolso|televisor|notebook|computadora|elemento|objeto|bolsa|envoltorio|paquete|equipo|herramienta))/,
          "Un (01) elemento (tipo …), marca …, modelo …."),
        R("marca", "Qué se secuestra", "marca y modelo", /(marca|modelo)/, "marca …, modelo …,"),
        R("color", "Qué se secuestra", "color", /color/, "de color …,"),
        R("ident", "Qué se secuestra", "identificación: dominio, n° de motor/cuadro, serie o IMEI (o que no hay numeración visible)",
          /(dominio|patente|motor|cuadro|chasis|serie|imei|sin (numeracion|dominio|patente)|ilegible|no visible|borrad)/,
          "dominio …, número de motor … y número de cuadro …."),
        R("estado", "Qué se secuestra", "estado de conservación y daños", /(estado de conservacion|dano|rotur|raspadur|rayadur|desgaste|buen estado|regular|mal estado|deterioro|oxid|sin dano|sin desperfecto)/,
          "El elemento presenta un estado de conservación …, con …."),
        O("accesorios", "Qué se secuestra", "accesorios o elementos agregados (llave colocada, cubiertas, espejo, funda)", /(llave|llanta|asiento|espejo|cubierta|escape|accesorio|funda|cargador|chip|bateria|casco)/,
          "Se deja constancia de que … (llave de encendido colocada / sin llave)."),
        R("arma_det", "Arma o municiones", "arma: tipo, marca, calibre y n° de serie", /(calibre|serie|cal\.|mm\b)/,
          "arma tipo …, marca …, calibre …, N° de serie …,", { si: (n) => /(arma|pistola|revolver|escopeta|rifle|cartucho|municion|vaina)/.test(n) }),
        R("persona", "Circunstancias", "persona en cuyo poder se secuestra o que conducía (nombre, edad, domicilio) o que no había ocupantes",
          /(conducid|conducia|en poder de|portaba|poseedor|tenedor|propietari|titular|duen|ciudadano|\bsr\.|\bsra\.|masculino|femenino|sin ocupantes|abandonad|sin persona|nadie)/,
          "Dicho elemento era conducido / se encontraba en poder del ciudadano …, de … años de edad, domiciliado en …."),
        R("fundamento", "Circunstancias", "motivo o fundamento del secuestro (por qué se secuestra)", /(se fundamenta|motivo|atento|toda vez|debido a|pedido de secuestro|no posee|manifiesta no|carece|sin documentacion|hallazgo|se hallo|abandonad|resulto|requerid|en infraccion|sin autorizacion)/,
          "La medida se fundamenta en que …."),
        R("consulta", "Circunstancias", "consulta por sistema (Integración / CAT / radial) y su resultado", /(sistema|integracion|\bcat\b|radial|consult)/,
          "Tras consultar vía radial con la sección Integración, se informa que …,", { si: (n) => /(dominio|patente|motor|cuadro|chasis|vehiculo|moto|rodado|automovil|serie|imei)/.test(n) }),
        O("documentacion", "Circunstancias", "documentación del vehículo (si la presentó o no)", /(documentacion|cedula|licencia|titulo|tarjeta verde|seguro)/,
          "al solicitar la documentación del rodado, el conductor manifiesta …,", { si: (n) => /(vehiculo|moto|rodado|automovil|conductor|conducia|conducid)/.test(n) }),
        O("destino", "Circunstancias", "destino del elemento secuestrado / a disposición de quién", /(resguard|deposit|traslad|a disposicion|playa|comisaria|unidad judicial|fiscalia|cadena de custodia|remit)/,
          "El elemento queda a disposición de …, siendo trasladado a …."),
        O("pedido", "Circunstancias", "fecha, sumario y unidad judicial del pedido de secuestro (si lo hay)", /(pedido de secuestro[^.;]{0,120}(\d{1,2}\/\d{1,2}|sumario|unidad judicial)|(sumario|unidad judicial)[^.;]{0,80}pedido)/,
          "arroja un pedido de secuestro vigente de fecha …, solicitado por la Unidad Judicial N° …,", { si: (n) => /pedido de secuestro/.test(n) })
      ]
    },

    // ===== ANEXO 2 · Informe de uso de la fuerza y/o del arma de fuego =====
    anexo2: {
      area: "anexo",
      titulo: "Anexo 2 · Uso de la fuerza / arma de fuego",
      nota: "Recordá: el informe se remite dentro de las 24 horas del hecho (ver pie del anexo).",
      reglas: [
        R("hora", "Antes del hecho", "horario aproximado del hecho", HORA_HECHO, "siendo aproximadamente las … hs,"),
        R("movil", "Antes del hecho", "móvil: matrícula, marca, modelo y dominio", (n) => (MOVIL_ID.test(n) || /(movil|a bordo)/.test(n)) && /(dominio|matricula)/.test(n),
          "el móvil matrícula …, marca …, modelo …, dominio …,"),
        R("camaras", "Antes del hecho", "si el móvil tiene o no sistema de cámaras", CAMARAS, "(con / sin sistema de cámaras)"),
        R("dotacion", "Antes del hecho", "dotación: jefe de coche y chofer", DOTACION, "a cargo de …, jefe de coche, conjuntamente con el chofer …,"),
        R("dni_pers", "Antes del hecho", "D.N.I. del personal interviniente", DNI, "(… años) D.N.I. …"),
        R("conocimiento", "Antes del hecho", "cómo toman conocimiento (patrullaje, 911, radial, flagrancia)", COMISION,
          "realizando patrullajes preventivos por …, toman conocimiento vía radial / son comisionados por la Central 911 (hecho N° …),"),
        R("agresion", "El hecho", "conducta del agresor y elemento con que agredía", AGRESION, "momento en el cual el sujeto, armado con …, …"),
        R("advertencia", "El hecho", "advertencia previa: voz de Policía, voz de alto u órdenes verbales", ADVERTENCIA,
          "se le impartió la voz de «Policía» y se le ordenó …, haciendo caso omiso,"),
        R("resistencia", "El hecho", "nivel de resistencia (pasiva, activa, agresiva o potencialmente letal) o riesgo inminente", RESISTENCIA,
          "lo narrado se corresponde con una resistencia … (riesgo inmediato, inminente y grave para la vida),"),
        R("progresividad", "El hecho", "progresividad: niveles de fuerza utilizados antes de llegar al arma", PROGRESIVIDAD,
          "manteniendo la progresividad (presencia policial, órdenes verbales, control físico, …),"),
        R("art34", "Encuadre legal", "art. 34 del Código Penal (legítima defensa propia o de terceros)", ART34,
          "conforme el art. 34 del Código Penal de la Nación,"),
        R("protocolo", "Encuadre legal", "Protocolo de Actuación Policial para el Uso Legal y Racional de la Fuerza (Córdoba)", PROTOCOLO,
          "siguiendo el Protocolo de Actuación Policial para el Uso Legal y Racional de la Fuerza en la Provincia de Córdoba,"),
        O("protocolo_art", "Encuadre legal", "artículos del Protocolo aplicados (ej. 6, 7, 8 o 14)", /(art(iculos?|s?\.)?\.?\s*(6|7|8|14)\b)/, "artículos … del Protocolo,"),
        R("disparo", "Uso del arma", "disparo: quién lo efectuó y con qué arma (tipo, marca, calibre)", (n) => DISPARO.test(n) && /(arma|pistola|escopeta|revolver|marca|calibre)/.test(n),
          "realiza un disparo con arma … marca … calibre …,"),
        R("cantidad", "Uso del arma", "cantidad de disparos efectuados", (n) => conteos(n, SUST_DISP).length > 0, "efectúa … (…) disparos,"),
        R("distancia", "Uso del arma", "distancia aproximada del disparo", DISTANCIA, "a una distancia aproximada de … metros,"),
        R("impacto", "Uso del arma", "zona de impacto o dirección del disparo", IMPACTO, "impactando en …,"),
        R("reduccion", "Después del hecho", "reducción y aprehensión del sujeto (quién y con qué medios) o su resultado (fuga, óbito)", REDUCCION, "logrando su reducción y aprehensión por …, colocándole medios de sujeción,"),
        R("identificacion", "Después del hecho", "identificación del sujeto o constancia de que no fue identificado", /(identific|d\.?n\.?i|anos de edad|\(\d{2}\)|no (ha sido|fue|se ha logrado) identificado)/,
          "identificado como …, de … años de edad, D.N.I. …, domiciliado en … / el individuo no ha sido identificado."),
        R("asistencia", "Después del hecho", "asistencia médica post intervención (servicio, médico y traslado)", ASISTENCIA,
          "Se solicitó asistencia médica; se hizo presente el móvil … de …, a cargo del Dr./Dra. … (M.P. …), quien … y extendió certificado médico."),
        O("lesionados", "Después del hecho", "lesiones del personal o de terceros (o que no las hubo)", /(lesion|herid|ileso|sin lesiones|no resulto|resultando|fallec|obito)/,
          "Personal policial … con lesiones …."),
        O("alcoholemia", "Después del hecho", "control de alcoholemia al funcionario (si se realizó)", /(alcoholemia|edecom|test de alcohol)/, "control de alcoholemia con resultado …."),
        R("aviso", "Comunicaciones y trámite", "aviso del hecho (frecuencia radial, 911 o superior)", /(frecuencia radial|via radial|se comunic|se informa|dio aviso|dio parte|informado|aviso|central de (comunicaciones|emergencias))/,
          "Todo el procedimiento fue informado por frecuencia radial a la Central de Comunicaciones."),
        R("fiscal", "Comunicaciones y trámite", "Fiscalía interviniente (turno y doctor/a), en la descripción o en el campo 9.d", conCampo(FISCAL, "j_fis"), "Se comunica a la Fiscalía de … Turno, a cargo del Dr./Dra. …."),
        R("entrega", "Comunicaciones y trámite", "entrega de actuaciones en la Unidad Judicial (en la descripción o con n° de sumario cargado en el campo 9.b)", (n, c) => ENTREGA.test(n) || !!c.campo("j_sum"),
          "Se entregan las actuaciones N° … en la Unidad Judicial N° …, sumariante …."),
        O("secuestro", "Comunicaciones y trámite", "secuestro del arma, vainas o elementos y a disposición de quién", /(secuestr|vaina|resguardo|ministerio publico|policia cientifica)/,
          "Se procede al secuestro de …, quedando a disposición de …."),
        // Coherencia entre descripción y campos
        { id: "chk_disp", grupo: "Coherencia con los campos", etiqueta: "cantidad de disparos de la descripción vs. campo 8.a", chk: chkDisparos("c_cant", SUST_DISP, "8.a Cantidad de disparos") },
        { id: "chk_serie", grupo: "Coherencia con los campos", etiqueta: "n° de serie del arma vs. campo 7.c", chk: chkSerie("a_serie") }
      ]
    },

    // ===== ANEXO 2 B · Armas no letales de lanzamiento tipo Byrna o similares =====
    anexo2b: {
      area: "anexo",
      titulo: "Anexo 2 B · Armas no letales (Byrna o similares)",
      nota: "El texto «En post de hacer cesar el delito…» ya va fijo arriba. Recordá remitir el informe dentro de las 24 horas del hecho.",
      reglas: [
        R("hora", "Antes del hecho", "horario del hecho", HORA_HECHO, "Que siendo las … hs,"),
        R("movil", "Antes del hecho", "móvil: nombre, matrícula, marca, modelo y dominio", (n) => (MOVIL_ID.test(n) || /(movil|a bordo)/.test(n)) && /(dominio|matricula)/.test(n),
          "a bordo del móvil …, matrícula …, marca …, modelo …, dominio …,"),
        R("camaras", "Antes del hecho", "si el móvil tiene o no sistema de cámaras", CAMARAS, "(con / sin sistema de cámaras),"),
        R("dotacion", "Antes del hecho", "dotación: jefe de coche, chofer y D.N.I.", (n) => DOTACION.test(n) && DNI.test(n), "a cargo de … (… años) D.N.I. …, domiciliado en …, junto a …,"),
        R("conocimiento", "Antes del hecho", "comisionados por 911 y n° de hecho", (n) => COMISION.test(n), "son comisionados por la central de emergencias 911 (hecho N° …) a …,"),
        R("entrevista", "Antes del hecho", "entrevista con el denunciante o testigo (nombre, edad, D.N.I.)", /(entrevist|manifiesta|manifesto|dio cuenta|daba cuenta|denunciante|damnificad)/,
          "entrevistan a …, de … años, D.N.I. …, quien manifiesta que …,"),
        R("verbal", "El hecho", "instancias previas: diálogo y órdenes verbales", ADVERTENCIA, "interactúan con el sujeto a través del diálogo, impartiendo directivas verbales claras,"),
        R("resistencia", "El hecho", "nivel de resistencia o conducta del sujeto (agresiva, con armas, riesgo para terceros)", (n) => RESISTENCIA.test(n) || /(resistencia|conducta (agresiva|violenta)|agresivo|hizo caso omiso|haciendo caso omiso|no depone|arma blanca)/.test(n),
          "resultando ser este nivel de conducta una resistencia … dado que …,"),
        R("progresividad", "El hecho", "progresividad y correlación entre nivel de conducta y nivel de fuerza", PROGRESIVIDAD,
          "manteniendo la progresividad y una correlación entre el nivel de conducta y el nivel de uso de la fuerza,"),
        R("protocolo", "Encuadre legal", "Protocolo de Actuación Policial para el Uso Legal y Racional de la Fuerza (Córdoba)", PROTOCOLO,
          "siguiendo el Protocolo de Actuación Policial para el Uso Legal y Racional de la Fuerza en la Provincia de Córdoba,"),
        O("protocolo_art", "Encuadre legal", "artículos del Protocolo aplicados (ej. art. 6 u 8)", /(art(iculos?|s?\.)?\.?\s*(6|7|8|14)\b)/, "conforme a los principios del artículo …,"),
        O("art34", "Encuadre legal", "art. 34 del Código Penal (solo si hubo fuerza potencialmente letal)", ART34, "conforme el art. 34 del Código Penal,"),
        R("arma", "Uso del arma no letal", "arma no letal: marca, modelo (SD, Mission 4) y n° de serie", (n) => /(byrna|lanzadora|arma (no|menos) letal)/.test(n) && /serie/.test(n),
          "hace uso de la lanzadora marca Byrna, modelo …, N° de serie …,"),
        R("proyectil", "Uso del arma no letal", "tipo de proyectil y calibre (Kinetic, Pepper, .68)", /(kinetic|kinetick|pepper|pimienta|agente quimico|proyectil|\.68|calibre)/,
          "con proyectil Byrna … calibre .68,"),
        R("cantidad", "Uso del arma no letal", "cantidad de lanzamientos o disparos", (n) => conteos(n, SUST_LANZ).length > 0, "efectuando … (…) lanzamientos,"),
        R("modalidad", "Uso del arma no letal", "forma de impacto (directa / indirecta) y zona del cuerpo", /(directa|directo|indirecta|indirecto|rebote|torso|miembro|pierna|brazo|zona)/,
          "en forma … (directa / indirecta) hacia el …,"),
        R("distancia", "Uso del arma no letal", "distancia aproximada", DISTANCIA, "a una distancia aproximada de … metros,"),
        R("resultado", "Uso del arma no letal", "resultado del uso del arma no letal (si surtió efecto o no)", /(no (logro|surgio|surtio|dio)|sin efecto|efecto (deseado|esperado)|neutraliz|ineficaz|no depone|redujo|reduc|logro)/,
          "no surgiendo el efecto deseado / logrando reducir al sujeto,"),
        O("escalada", "Uso del arma no letal", "relevo, cobertura o intervención de unidades especiales (DUAR, Bomberos)", /(relevo|cobertura|duar|bomberos|unidades especiales|orden del dia)/,
          "se procede al relevo con cobertura / se solicita personal especializado (…),"),
        R("reduccion", "Después del hecho", "reducción y aprehensión (quién y con qué medios de sujeción)", REDUCCION, "reduciendo y colocando medidas de sujeción …,"),
        R("identificacion", "Después del hecho", "identificación del aprehendido (nombre, edad, D.N.I., domicilio)", (n) => /(identific|anos de edad|\(\d{2}\)|llamarse)/.test(n) && DNI.test(n),
          "identificado como …, de … años, D.N.I. …, domiciliado en …,"),
        R("asistencia", "Después del hecho", "asistencia médica y traslado (servicio, médico, destino)", ASISTENCIA,
          "se hace presente el móvil … de …, a cargo del Dr./Dra. …, quien asiste y traslada al aprehendido a …,"),
        R("fiscal", "Comunicaciones y trámite", "Fiscalía interviniente (turno y doctor/a), en la descripción o en el campo 7.d", conCampo(FISCAL, "j_fis"), "quedando a disposición de la Fiscalía de … Turno, secretaría del Dr./Dra. …."),
        R("entrega", "Comunicaciones y trámite", "entrega de actuaciones en la Unidad Judicial (en la descripción o con n° de sumario cargado en el campo 7.b)", (n, c) => ENTREGA.test(n) || !!c.campo("j_sum"),
          "Se entregan actuaciones en la Unidad Judicial N° …, donde recibe …, expediente N° …."),
        O("secuestro", "Comunicaciones y trámite", "secuestro del arma no letal y a disposición de quién", /(secuestr|resguardo|pericia|a disposicion)/, "El arma utilizada queda secuestrada en …."),
        { id: "chk_cant", grupo: "Coherencia con los campos", etiqueta: "cantidad de lanzamientos de la descripción vs. campo 9.a", chk: chkDisparos("p_cant", SUST_LANZ, "9.a Cantidad de disparos") },
        { id: "chk_serie", grupo: "Coherencia con los campos", etiqueta: "n° de serie del arma vs. campo 8.b", chk: chkSerie("a_serie") }
      ]
    }
  };

  // ---------------------------------------------------------------------------
  //  Motor de evaluación (puro: no toca el DOM, se puede probar aparte)
  // ---------------------------------------------------------------------------
  function evaluar(def, texto, ctx) {
    const limpio = norm(segmentos(texto).filter((s) => !PH.test(s)).join(" "));
    const todo = norm(texto);
    const out = [];
    for (const r of def.reglas) {
      try {
        if (r.si && !r.si(todo, ctx)) continue;
        if (r.chk) {
          const m = r.chk(limpio, ctx);
          if (m === null || m === undefined) continue;
          out.push({ r, estado: m === true ? "ok" : "aviso", msg: m === true ? "" : m });
          continue;
        }
        const t = (n) => (r.ok instanceof RegExp ? r.ok.test(n) : !!r.ok(n, ctx));
        out.push({ r, estado: t(limpio) ? "ok" : t(todo) ? "pend" : "falta" });
      } catch (e) { /* una regla defectuosa no debe frenar al resto */ }
    }
    return out;
  }
  const resumen = (res) => {
    const req = res.filter((x) => !x.r.opcional && !x.r.chk);
    return { total: req.length, ok: req.filter((x) => x.estado === "ok").length, avisos: res.filter((x) => x.estado === "aviso").length };
  };

  // Para pruebas en Node: se exporta el motor y no se toca el DOM.
  if (typeof document === "undefined") {
    if (typeof module !== "undefined") module.exports = { REGLAS_POR_TIPO, evaluar, resumen, segmentos, norm, conteos };
    return;
  }

  // ---------------------------------------------------------------------------
  //  Interfaz
  // ---------------------------------------------------------------------------
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LS = "op_cba_ctl_v1";
  let ocultar = false;
  try { ocultar = !!(JSON.parse(localStorage.getItem(LS)) || {}).ocultar; } catch {}
  const guardarPref = () => { try { localStorage.setItem(LS, JSON.stringify({ ocultar })); } catch {} };

  const AREAS = {
    acta: {
      ta: "#f_RELATO", pref: "f_",
      tipo: () => { const b = $('#tipos [aria-checked="true"]'); return b ? b.dataset.tipo : null; },
      visible: () => !!$("#f_RELATO")
    },
    anexo: {
      ta: "#ax_desc", pref: "ax_",
      tipo: () => { const t = ($("#axTit") || {}).textContent || ""; return /2\s*-?\s*B\b/i.test(t) ? "anexo2b" : /2/.test(t) ? "anexo2" : null; },
      visible: () => !!$("#ax_desc")
    }
  };
  const ctxDe = (area) => ({ campo: (id) => { const e = document.getElementById(AREAS[area].pref + id); return e && e.value ? String(e.value).trim() : ""; } });

  const css = document.createElement("style");
  css.textContent = `
    .ctl{margin:8px 0 14px;border:1px solid var(--bd);border-radius:var(--r);background:var(--sf)}
    .ctl>summary{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;cursor:pointer;font-weight:800;font-size:var(--fs-b);list-style:none;min-height:48px}
    .ctl>summary::-webkit-details-marker{display:none}
    .ctl>summary .ctl-b{font-size:var(--fs-m);font-weight:800;padding:4px 10px;border-radius:99px;border:1px solid var(--bd);white-space:nowrap}
    .ctl>summary .ctl-b[data-s="ok"]{color:var(--ok-tx);background:var(--ok-bg);border-color:var(--ok-tx)}
    .ctl>summary .ctl-b[data-s="falta"]{color:var(--crit);background:var(--crit-bg);border-color:var(--crit)}
    .ctl-c{padding:0 12px 12px}
    .ctl-t{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:0 0 6px}
    .ctl-t span{color:var(--mu);font-size:var(--fs-m)}
    .ctl-g{margin:10px 2px 2px;font-size:var(--fs-m);font-weight:800;color:var(--mu);text-transform:uppercase;letter-spacing:.03em}
    .ctl-i{display:flex;align-items:flex-start;gap:8px;padding:8px 10px;margin:5px 0;border-radius:var(--r-sm,10px);border:1px solid var(--bd);border-left-width:5px;font-size:var(--fs-m);line-height:1.38;color:var(--tx)}
    .ctl-i .s{font-weight:800;white-space:nowrap}
    .ctl-i .m{flex:1;min-width:0;overflow-wrap:anywhere}
    .ctl-i button{flex:none}
    .ctl-i.falta{background:var(--crit-bg);border-color:var(--crit)}.ctl-i.falta .s{color:var(--crit)}
    .ctl-i.ok{background:var(--ok-bg);border-color:var(--ok-tx)}.ctl-i.ok .s{color:var(--ok-tx)}
    .ctl-i.pend,.ctl-i.aviso{background:var(--warn-bg);border-color:var(--warn)}.ctl-i.pend .s,.ctl-i.aviso .s{color:var(--warn)}
    .ctl-i.opc{border-style:dashed}
    .ctl-n{color:var(--mu);font-size:var(--fs-m);line-height:1.4;margin:10px 2px 0}
    .ctl-v{color:var(--mu);font-size:var(--fs-m);margin:6px 2px}`;
  document.head.appendChild(css);

  const paneles = {}; // area -> { el, firma }

  function montar(area) {
    const cfg = AREAS[area];
    const ta = $(cfg.ta);
    if (!ta) return null;
    let p = paneles[area];
    if (p && p.el.isConnected && p.ta === ta) return p;
    if (p && p.el.isConnected) p.el.remove();
    const el = document.createElement("details");
    el.className = "ctl"; el.open = true; el.dataset.area = area;
    el.innerHTML = `<summary><span>Control de redacción</span><span class="ctl-b" data-s="falta" role="status" aria-live="polite">…</span></summary>
      <div class="ctl-c"><div class="ctl-t"><span class="ctl-tt"></span><button type="button" class="sm" data-ctl="ocultar" aria-pressed="false"></button></div>
      <div class="ctl-l"></div><p class="ctl-n"></p></div>`;
    const host = ta.closest(".campo, .ax-c") || ta.parentElement;
    host.insertAdjacentElement("afterend", el);
    p = paneles[area] = { el, ta, firma: "" };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ctl]");
      if (!b) return;
      if (b.dataset.ctl === "ocultar") { ocultar = !ocultar; guardarPref(); Object.values(paneles).forEach((x) => (x.firma = "")); refrescar(); return; }
      if (b.dataset.ctl === "frag") insertar(area, b.dataset.id);
    });
    return p;
  }

  function insertar(area, id) {
    const p = paneles[area], tipo = AREAS[area].tipo(), def = REGLAS_POR_TIPO[tipo];
    if (!p || !def) return;
    const r = def.reglas.find((x) => x.id === id); if (!r || !r.frag) return;
    const ta = p.ta, v = ta.value, sep = v && !/\s$/.test(v) ? " " : "";
    const ini = v.length + sep.length;
    ta.value = v + sep + r.frag;
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.focus();
    const i = r.frag.indexOf("…");
    try { if (i >= 0) ta.setSelectionRange(ini + i, ini + i + 1); else ta.setSelectionRange(ta.value.length, ta.value.length); } catch {}
    refrescar();
  }

  const ROT = { falta: "✕ Falta:", ok: "✓", pend: "✎ Completar:", aviso: "⚠ Verificar:" };

  function pintar(area) {
    const cfg = AREAS[area];
    const tipo = cfg.tipo(), def = REGLAS_POR_TIPO[tipo];
    const p = paneles[area];
    if (!def || def.area !== area) { if (p) p.el.hidden = true; return; }
    const pn = montar(area); if (!pn) return;
    pn.el.hidden = false;
    const res = evaluar(def, pn.ta.value, ctxDe(area));
    const sm = resumen(res);
    const firma = tipo + "|" + ocultar + "|" + res.map((x) => x.r.id + ":" + x.estado + (x.msg || "")).join(",");
    if (firma === pn.firma) return;
    pn.firma = firma;

    const b = $(".ctl-b", pn.el);
    const completo = sm.ok === sm.total && !sm.avisos;
    b.dataset.s = completo ? "ok" : "falta";
    b.textContent = `${sm.ok}/${sm.total} ✓${sm.avisos ? ` · ${sm.avisos} ⚠` : ""}`;
    $(".ctl-tt", pn.el).textContent = def.titulo;
    const bt = $('[data-ctl="ocultar"]', pn.el);
    bt.textContent = ocultar ? "Mostrar verdes" : "Ocultar completos";
    bt.setAttribute("aria-pressed", String(ocultar));

    let html = "", g = "", visibles = 0, ocultos = 0;
    for (const x of res) {
      if (ocultar && x.estado === "ok") { ocultos++; continue; }
      visibles++;
      if (x.r.grupo !== g) { g = x.r.grupo; html += `<div class="ctl-g">${esc(g)}</div>`; }
      const cls = x.estado + (x.r.opcional && x.estado === "falta" ? " opc" : "");
      const rot = x.r.opcional && x.estado === "falta" ? "○ Opcional:" : ROT[x.estado];
      const texto = x.estado === "aviso" ? x.msg : x.r.etiqueta;
      const btn = x.r.frag && (x.estado === "falta") ? `<button type="button" class="sm" data-ctl="frag" data-id="${esc(x.r.id)}" aria-label="Agregar frase guía: ${esc(x.r.etiqueta)}">Agregar</button>` : "";
      html += `<div class="ctl-i ${cls}"><span class="s">${rot}</span><span class="m">${esc(texto)}</span>${btn}</div>`;
    }
    if (!visibles) html = `<p class="ctl-v">${completo ? "Todo completo ✓" : "Sin ítems para mostrar."}</p>`;
    else if (ocultos) html += `<p class="ctl-v">${ocultos} ${ocultos === 1 ? "ítem completo oculto" : "ítems completos ocultos"}.</p>`;
    $(".ctl-l", pn.el).innerHTML = html;
    $(".ctl-n", pn.el).textContent = def.nota || "";
  }

  let ultimo = "";
  function refrescar() { for (const a of Object.keys(AREAS)) { if (AREAS[a].visible()) pintar(a); else if (paneles[a]) paneles[a].firma = ""; } }

  // Escritura manual e inserción desde la guía (disparan "input")
  document.addEventListener("input", (e) => { const t = e.target; if (t && t.matches && t.matches("#f_RELATO,#ax_desc,#form input,#form textarea,#axForm input,#axForm textarea")) refrescar(); }, true);
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("#tipos,#axTiles,#axForm,#form")) setTimeout(refrescar, 60); }, true);
  // El dictado por voz asigna .value sin disparar eventos, y los formularios se vuelven a dibujar: se revisa cada 0,5 s
  setInterval(() => {
    const clave = ($("#f_RELATO") || {}).value + "¦" + ($("#ax_desc") || {}).value + "¦" + (AREAS.acta.tipo() || "") + "¦" + (AREAS.anexo.tipo() || "");
    const montado = Object.entries(paneles).every(([a, p]) => !AREAS[a].visible() || p.el.isConnected);
    if (clave !== ultimo || !montado) { ultimo = clave; refrescar(); }
  }, 500);
  refrescar();

  // ---------------------------------------------------------------------------
  //  API para ampliar el detector sin tocar el resto
  //    ControlRedaccion.agregarTipo("miActa", { area: "acta", titulo: "…", nota: "…", reglas: [ … ] })
  //    ControlRedaccion.agregarRegla("secuestro", { id, grupo, etiqueta, ok: /regex/, frag: "texto con …" })
  // ---------------------------------------------------------------------------
  window.REGLAS_POR_TIPO = REGLAS_POR_TIPO;
  window.ControlRedaccion = {
    agregarTipo(clave, def) { REGLAS_POR_TIPO[clave] = def; refrescar(); },
    agregarRegla(clave, regla) { if (REGLAS_POR_TIPO[clave]) { REGLAS_POR_TIPO[clave].reglas.push(regla); refrescar(); } },
    evaluar: (clave, texto, ctx) => evaluar(REGLAS_POR_TIPO[clave], texto, ctx || { campo: () => "" }),
    refrescar
  };
})();
