// Novedades: planilla para armar el mensaje del grupo de WhatsApp (control de objetivos / persona / vehicular)
// y ubicar la calle, entre qué calles estás y la esquina más cercana usando el GPS + OpenStreetMap.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const LS = "op_cba_nov_v1";
  const URLS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];

  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nombreCalle = (n) => String(n || "").replace(/^\s*calle\s+/i, "").trim();

  // ---------- Cálculo de calle / entre calles / esquina (función pura) ----------
  function calcular(j, lat, lon) {
    const k = Math.cos((lat * Math.PI) / 180);
    const P = (la, lo) => [(lo - lon) * k * 111320, (la - lat) * 110540];
    const nodes = new Map();
    const ways = [];
    (j.elements || []).forEach((e) => {
      if (e.type === "node") nodes.set(e.id, P(e.lat, e.lon));
      else if (e.type === "way" && e.tags && e.tags.name && e.nodes) { e.n = nombreCalle(e.tags.name); ways.push(e); }
    });
    if (!ways.length) return null;

    const porNodo = new Map();
    ways.forEach((w) => w.nodes.forEach((id) => {
      if (!porNodo.has(id)) porNodo.set(id, new Set());
      porNodo.get(id).add(w.n);
    }));

    // calle más cercana al punto (0,0) y su dirección en ese tramo
    let best = null;
    ways.forEach((w) => {
      for (let i = 0; i < w.nodes.length - 1; i++) {
        const a = nodes.get(w.nodes[i]), b = nodes.get(w.nodes[i + 1]);
        if (!a || !b) continue;
        const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
        let t = l2 ? -(a[0] * dx + a[1] * dy) / l2 : 0;
        t = Math.max(0, Math.min(1, t));
        const d = Math.hypot(a[0] + t * dx, a[1] + t * dy);
        if (!best || d < best.d) { const l = Math.sqrt(l2) || 1; best = { d, n: w.n, dir: [dx / l, dy / l] }; }
      }
    });
    if (!best) return null;

    const S = best.n;
    const cand = [];
    ways.filter((w) => w.n === S).forEach((w) => w.nodes.forEach((id) => {
      const nombres = porNodo.get(id);
      const pos = nodes.get(id);
      if (!pos || !nombres || nombres.size < 2) return;
      nombres.forEach((c) => {
        if (c === S) return;
        cand.push({ c, d: Math.hypot(pos[0], pos[1]), along: pos[0] * best.dir[0] + pos[1] * best.dir[1] });
      });
    }));
    cand.sort((a, b) => a.d - b.d);
    const adelante = cand.find((x) => x.along > 0) || null;
    const atras = cand.find((x) => x.along < 0) || null;
    const cerca = cand[0] || null;
    return { calle: S, distCalle: best.d, adelante, atras, esquina: cerca };
  }
  window.NOV_CALC = calcular;

  const sec = $("#novedades");
  if (!sec) return;

  // ---------- Estado ----------
  let cfg = { h1: "U.R.D RIO II", h2: "PATRULLA PREVENTIVA RÍO SEGUNDO-PILAR", ind: "CALANDRIA", movil: "", personal: "", tipo: "CONTROL DE OBJETIVOS", otro: "" };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem(LS)) || {}); } catch {}
  const guardarCfg = () => { try { localStorage.setItem(LS, JSON.stringify(cfg)); } catch {} };
  const vacia = () => ({ lugar: "", auto: true, res: "SIN NOVEDAD", det: "", pers: [{}], veh: [{}] });
  let est = vacia();

  const TIPOS = [["CONTROL DE OBJETIVOS", "Objetivos"], ["CONTROL DE PERSONA", "Persona"], ["CONTROL VEHICULAR", "Vehicular"], ["__otro", "Otro"]];

  // ---------- Armado del mensaje ----------
  const dniFmt = (v) => { const d = String(v || "").replace(/\D/g, ""); return d ? d.replace(/\B(?=(\d{3})+(?!\d))/g, ".") : ""; };
  function textoPersona(p) {
    return [p.nom, p.edad ? `(${p.edad})` : "", p.dni ? `DNI ${dniFmt(p.dni)}` : "", p.dom ? `s/c ${p.dom}` : ""].filter((x) => x && String(x).trim()).join(" ").trim();
  }
  function textoVehiculo(v) {
    return [v.veh, v.pat ? `dominio ${String(v.pat).toUpperCase()}` : "", v.cond ? `conducido por ${v.cond}` : "", v.dni ? `DNI ${dniFmt(v.dni)}` : ""].filter((x) => x && String(x).trim()).join(" ").trim();
  }
  function lugarTexto() {
    let t = est.lugar.trim();
    let extra = "";
    if (cfg.tipo === "CONTROL DE PERSONA") {
      const l = est.pers.map(textoPersona).filter(Boolean);
      if (l.length) extra = l.length === 1 ? `persona controlada ${l[0]}` : `personas controladas: ${l.join("; ")}`;
    } else if (cfg.tipo === "CONTROL VEHICULAR") {
      const l = est.veh.map(textoVehiculo).filter(Boolean);
      if (l.length) extra = l.length === 1 ? `vehículo controlado ${l[0]}` : `vehículos controlados: ${l.join("; ")}`;
    }
    if (extra) t = (t ? t + " " : "") + extra + ".";
    return t;
  }
  function mensaje() {
    const tipo = cfg.tipo === "__otro" ? (cfg.otro || "").trim().toUpperCase() : cfg.tipo;
    const L = [];
    if (cfg.h1.trim()) L.push(`*${cfg.h1.trim()}*`);
    if (cfg.h2.trim()) L.push(`*${cfg.h2.trim()}*`);
    L.push("");
    if (tipo) L.push(`*${tipo}*`, "");
    L.push(`*MOVIL:* ${cfg.movil.trim()}${cfg.ind.trim() ? ` *_${cfg.ind.trim()}_*` : ""}`, "");
    L.push("*PERSONAL:*");
    cfg.personal.split("\n").map((x) => x.trim()).filter(Boolean).forEach((x) => L.push(x));
    L.push("", `*LUGAR:* ${lugarTexto()}`, "");
    L.push(est.res === "CON NOVEDAD" ? "*CON NOVEDAD*" : "*SIN NOVEDAD*");
    if (est.res === "CON NOVEDAD" && est.det.trim()) L.push(est.det.trim());
    return L.join("\n");
  }

  // ---------- Interfaz ----------
  sec.innerHTML = `
    <div class="card">
      <h2>NOVEDADES</h2>
      <p class="sub">Completá la planilla y copiá el mensaje listo para el grupo de WhatsApp.</p>
      <label>Tipo de control</label>
      <div class="chips wrap" id="nvTipos"></div>
      <div class="an-camp" id="nvOtroW" hidden style="margin-top:10px"><label for="nvOtro">Nombre del control</label><input id="nvOtro" type="text" autocomplete="off" placeholder="Ej: Recorrida preventiva"></div>
      <div class="row" style="margin-top:12px">
        <div class="grow"><label for="nvMovil">Móvil N°</label><input id="nvMovil" type="text" inputmode="numeric" autocomplete="off" placeholder="Ej: 8525"></div>
        <div class="grow"><label for="nvInd">Indicativo</label><input id="nvInd" type="text" autocomplete="off" placeholder="Ej: CALANDRIA"></div>
      </div>
      <label for="nvPers" style="margin-top:12px">Personal (uno por renglón)</label>
      <textarea id="nvPers" rows="3" style="min-height:96px" placeholder="Subof. Ppal Reboyras Daniel&#10;Agte Becchis Rodrigo"></textarea>
      <button type="button" class="sm" id="nvYo" style="margin-top:8px">Agregarme (mis datos)</button>
      <details style="margin-top:12px"><summary style="min-height:44px;font-weight:700;color:var(--mu)">Encabezado del mensaje</summary>
        <label for="nvH1" style="margin-top:8px">Línea 1</label><input id="nvH1" type="text" autocomplete="off">
        <label for="nvH2" style="margin-top:8px">Línea 2</label><input id="nvH2" type="text" autocomplete="off">
      </details>
    </div>

    <div class="card">
      <h2>Lugar</h2>
      <div class="row">
        <button type="button" class="pri grow" id="nvGps">Ubicarme ahora</button>
      </div>
      <label class="ck"><input type="checkbox" id="nvSeguir"><span>Seguir mi ubicación (se actualiza al moverme)</span></label>
      <p class="nota" id="nvEst" aria-live="polite" style="margin:4px 0 8px"></p>
      <div class="chips wrap" id="nvSug"></div>
      <label for="nvLugar" style="margin-top:12px">Lugar (editable)</label>
      <textarea id="nvLugar" rows="2" style="min-height:76px" placeholder="Calle y entre qué calles"></textarea>
      <div id="nvExtra" style="margin-top:12px"></div>
    </div>

    <div class="card">
      <h2>Resultado</h2>
      <div class="chips wrap" id="nvRes"></div>
      <div id="nvDetW" hidden style="margin-top:10px"><label for="nvDet">Detalle de la novedad</label><textarea id="nvDet" rows="3" style="min-height:96px"></textarea></div>
    </div>

    <div class="card">
      <h2>Mensaje</h2>
      <pre class="nv-pre" id="nvMsg"></pre>
      <div class="row" style="margin-top:12px">
        <button type="button" class="pri grow" id="nvCopiar">Copiar mensaje</button>
        <button type="button" class="grow" id="nvWsp">Enviar por WhatsApp</button>
      </div>
      <button type="button" class="crit" id="nvNuevo" style="width:100%;margin-top:8px">Nuevo control (borrar lugar y resultado)</button>
    </div>`;

  const toast = (m) => {
    const el = $("#toast"); if (!el) return;
    $("#toastTx").textContent = m; $("#toastBtn").hidden = true;
    el.classList.add("ver"); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("ver"), 2200);
  };

  function pintarChips() {
    $("#nvTipos").innerHTML = TIPOS.map(([v, l]) => `<button type="button" class="chip" data-tipo="${esc(v)}" aria-pressed="${cfg.tipo === v}">${l}</button>`).join("");
    $("#nvRes").innerHTML = ["SIN NOVEDAD", "CON NOVEDAD"].map((v) => `<button type="button" class="chip" data-res="${v}" aria-pressed="${est.res === v}">${v}</button>`).join("");
    $("#nvOtroW").hidden = cfg.tipo !== "__otro";
    $("#nvDetW").hidden = est.res !== "CON NOVEDAD";
  }

  function pintarExtra() {
    const box = $("#nvExtra");
    if (cfg.tipo === "CONTROL DE PERSONA") {
      box.innerHTML = `<label>Persona/s controlada/s</label>` + est.pers.map((p, i) => `
        <div class="card" style="margin:8px 0;padding:10px">
          <input data-g="pers" data-i="${i}" data-k="nom" type="text" autocomplete="off" autocapitalize="words" placeholder="Apellido y nombre" value="${esc(p.nom)}">
          <div class="row" style="margin-top:8px">
            <input class="grow" data-g="pers" data-i="${i}" data-k="edad" type="text" inputmode="numeric" placeholder="Edad" value="${esc(p.edad)}" style="flex:1 1 80px">
            <input class="grow" data-g="pers" data-i="${i}" data-k="dni" data-dni="1" type="text" inputmode="numeric" placeholder="DNI" value="${esc(p.dni)}" style="flex:2 1 140px">
          </div>
          <input data-g="pers" data-i="${i}" data-k="dom" type="text" autocomplete="off" placeholder="Domicilio (calle y número)" value="${esc(p.dom)}" style="margin-top:8px">
          ${est.pers.length > 1 ? `<button type="button" class="crit sm" data-quitar="pers" data-i="${i}" style="margin-top:8px">Quitar</button>` : ""}
        </div>`).join("") + `<button type="button" class="sm" data-mas="pers">+ Otra persona</button>`;
    } else if (cfg.tipo === "CONTROL VEHICULAR") {
      box.innerHTML = `<label>Vehículo/s controlado/s</label>` + est.veh.map((v, i) => `
        <div class="card" style="margin:8px 0;padding:10px">
          <div class="row">
            <input data-g="veh" data-i="${i}" data-k="pat" type="text" autocapitalize="characters" autocomplete="off" placeholder="Dominio" value="${esc(v.pat)}" style="flex:1 1 110px">
            <input data-g="veh" data-i="${i}" data-k="veh" type="text" autocomplete="off" placeholder="Marca / modelo / color" value="${esc(v.veh)}" style="flex:2 1 160px">
          </div>
          <input data-g="veh" data-i="${i}" data-k="cond" type="text" autocomplete="off" autocapitalize="words" placeholder="Conductor (apellido y nombre)" value="${esc(v.cond)}" style="margin-top:8px">
          <input data-g="veh" data-i="${i}" data-k="dni" data-dni="1" type="text" inputmode="numeric" placeholder="DNI del conductor" value="${esc(v.dni)}" style="margin-top:8px">
          ${est.veh.length > 1 ? `<button type="button" class="crit sm" data-quitar="veh" data-i="${i}" style="margin-top:8px">Quitar</button>` : ""}
        </div>`).join("") + `<button type="button" class="sm" data-mas="veh">+ Otro vehículo</button>`;
    } else box.innerHTML = "";
  }

  const pintarMsg = () => { $("#nvMsg").textContent = mensaje(); };
  function cargarCampos() {
    $("#nvMovil").value = cfg.movil; $("#nvInd").value = cfg.ind; $("#nvPers").value = cfg.personal;
    $("#nvH1").value = cfg.h1; $("#nvH2").value = cfg.h2; $("#nvOtro").value = cfg.otro;
    $("#nvLugar").value = est.lugar; $("#nvDet").value = est.det;
  }

  // ---------- Eventos de la planilla ----------
  sec.addEventListener("input", (e) => {
    const el = e.target;
    const map = { nvMovil: "movil", nvInd: "ind", nvPers: "personal", nvH1: "h1", nvH2: "h2", nvOtro: "otro" };
    if (map[el.id]) { cfg[map[el.id]] = el.value; guardarCfg(); }
    else if (el.id === "nvLugar") { est.lugar = el.value; est.auto = false; }
    else if (el.id === "nvDet") est.det = el.value;
    else if (el.dataset.g) est[el.dataset.g][+el.dataset.i][el.dataset.k] = el.value;
    pintarMsg();
  });
  sec.addEventListener("focusout", (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.dni) { const v = dniFmt(el.value); el.value = v; est[el.dataset.g][+el.dataset.i].dni = v; pintarMsg(); }
  });
  sec.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.tipo) { cfg.tipo = b.dataset.tipo; guardarCfg(); pintarChips(); pintarExtra(); pintarMsg(); }
    else if (b.dataset.res) { est.res = b.dataset.res; pintarChips(); pintarMsg(); }
    else if (b.dataset.mas) { est[b.dataset.mas].push({}); pintarExtra(); pintarMsg(); }
    else if (b.dataset.quitar) { est[b.dataset.quitar].splice(+b.dataset.i, 1); pintarExtra(); pintarMsg(); }
    else if (b.dataset.sug != null) {
      est.lugar = b.dataset.sug; est.auto = false; $("#nvLugar").value = est.lugar; pintarMsg();
    }
  });
  $("#nvYo").addEventListener("click", () => {
    let yo = "";
    try { yo = (JSON.parse(localStorage.getItem("op_cba_perfil_v1")) || {}).FUNCIONARIO || ""; } catch {}
    if (!yo.trim()) { toast("Cargá tus datos en la pestaña Mis datos"); return; }
    const l = cfg.personal.split("\n").map((x) => x.trim()).filter(Boolean);
    if (!l.includes(yo.trim())) l.push(yo.trim());
    cfg.personal = l.join("\n"); guardarCfg(); $("#nvPers").value = cfg.personal; pintarMsg();
  });
  $("#nvNuevo").addEventListener("click", (e) => {
    const b = e.currentTarget;
    if (b.dataset.c !== "1") { b.dataset.c = "1"; b.textContent = "¿Seguro? Tocá de nuevo"; setTimeout(() => { b.dataset.c = ""; b.textContent = "Nuevo control (borrar lugar y resultado)"; }, 3500); return; }
    b.dataset.c = ""; b.textContent = "Nuevo control (borrar lugar y resultado)";
    est = vacia(); $("#nvSug").innerHTML = ""; $("#nvEst").textContent = "";
    cargarCampos(); pintarChips(); pintarExtra(); pintarMsg(); window.scrollTo(0, 0);
  });
  async function copiar(txt) {
    try { await navigator.clipboard.writeText(txt); return true; }
    catch {
      const ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch {}
      ta.remove(); return ok;
    }
  }
  $("#nvCopiar").addEventListener("click", async (e) => {
    const b = e.currentTarget;
    if (await copiar(mensaje())) {
      const t = b.textContent; b.classList.add("okfb"); b.textContent = "¡Copiado!";
      setTimeout(() => { b.classList.remove("okfb"); b.textContent = t; }, 1600);
    } else toast("No se pudo copiar");
  });
  $("#nvWsp").addEventListener("click", () => {
    window.open("https://wa.me/?text=" + encodeURIComponent(mensaje()), "_blank", "noopener");
  });

  // ---------- GPS + calles ----------
  let enCurso = false, watchId = null, ultimo = null, ultimoT = 0;
  const setEst = (t) => { $("#nvEst").textContent = t; };

  function mejorFix(ms) {
    return new Promise((ok, err) => {
      let best = null, fin = false, id;
      const cerrar = () => {
        if (fin) return; fin = true; clearTimeout(to); navigator.geolocation.clearWatch(id);
        best ? ok(best) : err({ code: 3 });
      };
      const to = setTimeout(cerrar, ms);
      id = navigator.geolocation.watchPosition((p) => {
        if (!best || p.coords.accuracy < best.coords.accuracy) best = p;
        if (p.coords.accuracy <= 8) cerrar();
      }, (e) => { if (!best) { if (!fin) { fin = true; clearTimeout(to); navigator.geolocation.clearWatch(id); err(e); } } else cerrar(); },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
    });
  }

  async function overpass(lat, lon, r) {
    const q = `[out:json][timeout:15];way(around:${r},${lat},${lon})["highway"]["name"]["highway"!~"^(footway|path|steps|cycleway|track|bridleway|corridor|proposed|construction|elevator|platform)$"];out body;>;out skel qt;`;
    for (const u of URLS) {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 12000);
      try {
        const r2 = await fetch(u, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent(q), signal: ctl.signal });
        clearTimeout(to);
        if (r2.ok) return await r2.json();
      } catch { clearTimeout(to); }
    }
    throw new Error("red");
  }

  async function barrioNro(lat, lon) {
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 7000);
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&accept-language=es&lat=${lat}&lon=${lon}`, { signal: ctl.signal });
      clearTimeout(to);
      const ad = (await r.json()).address || {};
      return { barrio: ad.suburb || ad.neighbourhood || "", ciudad: ad.city || ad.town || ad.village || ad.municipality || "", nro: ad.house_number || "" };
    } catch { return {}; }
  }

  function sugerencias(c, extra) {
    const S = [];
    const { calle, adelante, atras, esquina } = c;
    const barr = extra && extra.barrio ? `, B° ${extra.barrio}` : "";
    const enEsquina = esquina && esquina.d <= 25;
    if (enEsquina) S.push(`Esquina de ${calle} y ${esquina.c}`);
    if (atras && adelante && atras.c !== adelante.c) S.push(`${calle} entre ${atras.c} y ${adelante.c}`);
    else if (adelante || atras) { const o = adelante || atras; if (!enEsquina) S.push(`${calle} y ${o.c}`); }
    if (!enEsquina && esquina) S.push(`Esquina de ${calle} y ${esquina.c} (a ${Math.round(esquina.d)} m)`);
    if (!S.length) S.push(calle);
    if (barr) S.push(S[0] + barr);
    if (extra && extra.nro) S.push(`${calle} N° ${extra.nro} (aprox.)`);
    return [...new Set(S)];
  }

  async function consultar(lat, lon, acc) {
    setEst("Buscando calles cercanas…");
    let c = null;
    try {
      for (const r of [120, 260]) {
        const j = await overpass(lat, lon, r);
        c = calcular(j, lat, lon);
        if (c && (c.atras || c.adelante || c.esquina)) break;
      }
    } catch {
      setEst(`Sin internet: no se pudieron buscar las calles. Coordenadas ${lat.toFixed(5)}, ${lon.toFixed(5)}. Escribí el lugar a mano.`);
      $("#nvSug").innerHTML = "";
      return;
    }
    if (!c) { setEst(`No se encontraron calles cercanas. Coordenadas ${lat.toFixed(5)}, ${lon.toFixed(5)}.`); $("#nvSug").innerHTML = ""; return; }
    const ex = await barrioNro(lat, lon);
    const S = sugerencias(c, ex);
    $("#nvSug").innerHTML = S.map((s) => `<button type="button" class="chip tema" data-sug="${esc(s)}">${esc(s)}</button>`).join("");
    if (est.auto || !est.lugar.trim()) { est.lugar = S[0]; est.auto = true; $("#nvLugar").value = est.lugar; }
    const aviso = acc > 30 ? " · Precisión baja: salí a cielo abierto y tocá Ubicarme ahora" : "";
    setEst(`Precisión ±${Math.round(acc)} m · ${c.calle}${ex.ciudad ? " · " + ex.ciudad : ""}${aviso}`);
    pintarMsg();
  }

  async function ubicar() {
    if (!navigator.geolocation) { toast("Este dispositivo no permite geolocalización"); return; }
    if (enCurso) return;
    enCurso = true;
    const b = $("#nvGps"); b.disabled = true; b.textContent = "Buscando GPS…";
    setEst("Buscando señal GPS (hasta 12 s para mayor precisión)…");
    try {
      const p = await mejorFix(12000);
      ultimo = { lat: p.coords.latitude, lon: p.coords.longitude }; ultimoT = Date.now();
      await consultar(p.coords.latitude, p.coords.longitude, p.coords.accuracy);
    } catch (e) {
      setEst(e && e.code === 1 ? "Permiso de ubicación denegado. Habilitalo para esta app en el teléfono." : "No se pudo obtener la ubicación. Probá a cielo abierto.");
    } finally { enCurso = false; b.disabled = false; b.textContent = "Ubicarme ahora"; }
  }
  $("#nvGps").addEventListener("click", ubicar);

  const dist = (a, b) => Math.hypot((a.lon - b.lon) * Math.cos((a.lat * Math.PI) / 180) * 111320, (a.lat - b.lat) * 110540);
  function pararSeguir() { if (watchId != null) { navigator.geolocation.clearWatch(watchId); watchId = null; } $("#nvSeguir").checked = false; }
  $("#nvSeguir").addEventListener("change", (e) => {
    if (!e.target.checked) { pararSeguir(); return; }
    if (!navigator.geolocation) { e.target.checked = false; toast("Este dispositivo no permite geolocalización"); return; }
    setEst("Siguiendo tu ubicación…");
    watchId = navigator.geolocation.watchPosition((p) => {
      const q = { lat: p.coords.latitude, lon: p.coords.longitude };
      if (p.coords.accuracy > 50 || enCurso) return;
      if (ultimo && (dist(q, ultimo) < 20 || Date.now() - ultimoT < 12000)) return;
      ultimo = q; ultimoT = Date.now(); enCurso = true;
      consultar(q.lat, q.lon, p.coords.accuracy).finally(() => { enCurso = false; });
    }, () => setEst("No se pudo seguir la ubicación."), { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
  });
  // al salir de la pestaña se deja de seguir el GPS (ahorra batería)
  window.addEventListener("hashchange", () => { if (location.hash.slice(1) !== "novedades" && watchId != null) pararSeguir(); });

  cargarCampos(); pintarChips(); pintarExtra(); pintarMsg();
})();
