/* ANEXOS · plantillas para completar y copiar: Anexo 2 (uso de la fuerza / arma de fuego) y Anexo 2 B (armas no letales). */
(() => {
  const $ = (s) => document.querySelector(s);
  const LS = "op_cba_anexos_v1", LS_PERFIL = "op_cba_perfil_v1", LS_CFG = "op_cba_cfg_v1";
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const p2 = (n) => String(n).padStart(2, "0");
  const SINO = ["SÍ", "NO"], CL = ["Corta", "Larga"];
  const PRE12 = "En post de hacer cesar el delito, resguardar la integridad física del personal policial y la de terceros, proteger los bienes públicos y privados, con el fin de restablecer el orden público y la paz social, se procede a realizar una intervención controlada";

  // campo: [id, numeración, etiqueta, tipo, opciones/ayuda, opcional]
  // tipos: t texto · a área · f fecha · h hora · o opción única · m opción múltiple
  const ANEXOS = {
    anexo2: {
      nombre: "ANEXO 2", sub: "Informe de uso de la fuerza y/o del arma de fuego",
      titulo: "ANEXO 2 - INFORME DE USO DE LA FUERZA Y/O DEL ARMA DE FUEGO",
      pie: "(*) El presente informe deberá ser remitido al Tribunal de Conducta Policial y Penitenciario dentro de las 24 horas del hecho.",
      firma: "Firma del funcionario",
      secs: [
        { t: "Datos del hecho", ahora: true, campos: [
          ["fecha", "1.", "Fecha", "f"], ["hora", "2.", "Hora", "h"],
          ["informa", "3.", "Personal que informa", "t", "Jerarquía, apellido y nombre"],
          ["lugar", "4.", "Lugar del hecho", "t"],
          ["usofuerza", "5.", "Personal que utilizó la fuerza", "t"],
          ["desc", "6.", "Breve descripción del hecho", "a"] ] },
        { t: "7. Características del arma utilizada para efectuar disparos", campos: [
          ["a_cl", "a.", "Corta/Larga", "o", CL], ["a_clas", "b.", "Clasificación", "t", "Pistola, revólver, escopeta, etc."],
          ["a_serie", "c.", "Número de serie", "t"], ["a_marca", "d.", "Marca del arma", "t"],
          ["a_cal", "e.", "Calibre del arma", "t"], ["a_user", "f.", "Quién era el legítimo usuario del arma", "t"],
          ["a_poder", "g.", "En poder de quién se encuentra el arma actualmente", "t"], ["a_color", "h.", "Color del arma", "t"] ] },
        { t: "8. Características de los cartuchos", campos: [
          ["c_cant", "a.", "Cantidad de disparos efectuados", "t"],
          ["c_lugar", "b.", "Lugar en el que impactaron cada proyectil (puede anexar un croquis)", "a"],
          ["c_marca", "c.", "Marca de los proyectiles utilizados", "t"] ] },
        { t: "9. Procedimiento judicial", campos: [
          ["j_ent", "a.", "¿Se entregó el procedimiento en dependencia judicial?", "o", SINO],
          ["j_sum", "b.", "Número de sumario digital", "t"], ["j_uj", "c.", "Unidad Judicial", "t"], ["j_fis", "d.", "Fiscalía interviniente", "t"] ] }
      ]
    },
    anexo2b: {
      nombre: "ANEXO 2 B", sub: "Uso de armas no letales de lanzamiento tipo Byrna o similares",
      titulo: "ANEXO 2 B - USO DE ARMAS NO LETALES DE LANZAMIENTO TIPO BYRNA O SIMILARES",
      pie: "El presente informe deberá ser remitido a la Dirección General de Control de Conducta Policial, dentro de las 24 horas del hecho.",
      firma: "Firma del operador",
      secs: [
        { t: "Datos del hecho", ahora: true, campos: [
          ["fecha", "1.", "Fecha", "f"], ["hora", "2.", "Hora", "h"],
          ["informa", "3.", "Personal que informa", "t", "Jerarquía, apellido y nombre"],
          ["lugar", "4.", "Lugar del hecho", "t"] ] },
        { t: "5. Personal que utilizó el arma no letal", campos: [
          ["u_nom", "5.", "Personal que utilizó arma no letal", "t"], ["u_dni", "a.", "D.N.I. N°", "t"], ["u_rev", "b.", "Lugar de revista", "t"] ] },
        { t: "6. Procedimiento judicial", campos: [
          ["j_ent", "a.", "¿Se entregó el procedimiento en dependencia judicial?", "o", SINO],
          ["j_sum", "b.", "Número de sumario digital", "t"], ["j_uj", "c.", "Unidad Judicial", "t"], ["j_fis", "d.", "Fiscalía interviniente", "t"] ] },
        { t: "7. Características del arma no letal", campos: [
          ["a_cl", "a.", "Corta/Larga", "o", CL], ["a_serie", "b.", "Número de serie", "t"],
          ["a_marca", "c.", "Marca del arma", "t"], ["a_dep", "d.", "Dependencia que proveyó la misma", "t"] ] },
        { t: "8. Características de los proyectiles", campos: [
          ["p_tipo", "8.", "Tipo de proyectil", "m", ["SÓLIDO", "AGENTE QUÍMICO"]],
          ["p_cant", "a.", "Cantidad de disparos efectuados", "t"],
          ["p_imp", "b.", "Lugar en el que impactaron cada proyectil", "o", ["DIRECTO", "INDIRECTO", "AMBOS"]] ] },
        { t: "9. a 11. Lesionados y daños", campos: [
          ["l_pol", "9.", "Personal policial lesionado", "o", SINO], ["l_civ", "10.", "Civiles lesionados", "o", SINO],
          ["d_mat", "11.", "Daños materiales", "o", SINO], ["d_cuales", "", "¿Cuáles?", "a", "", true] ] },
        { t: "12. Descripción del hecho", campos: [
          ["desc", "12.", "Descripción del hecho (continúa el texto de arriba)", "a", PRE12] ] }
      ]
    }
  };

  // ---- estado guardado ----
  let datos = { upd: 0, v: {} };
  try { const g = JSON.parse(localStorage.getItem(LS)); if (g && g.v) datos = g; } catch {}
  try {
    const cfg = JSON.parse(localStorage.getItem(LS_CFG)) || { horas: 24 };
    if (cfg.horas > 0 && datos.upd && Date.now() - datos.upd > cfg.horas * 3600000) datos = { upd: 0, v: {} };
  } catch {}
  const guardar = () => { datos.upd = Date.now(); try { localStorage.setItem(LS, JSON.stringify(datos)); } catch {} };
  const toast = (m) => {
    const el = $("#toast"); if (!el) return;
    const dlg = document.querySelector("dialog[open]"); (dlg || document.body).appendChild(el);
    $("#toastTx").textContent = m; $("#toastBtn").hidden = true;
    el.classList.add("ver"); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("ver"), 2200);
  };

  let cur = null; // clave del anexo abierto
  const vals = () => (datos.v[cur] = datos.v[cur] || {});
  const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const ahoraH = () => { const d = new Date(); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  const fechaAR = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? `${m[3]}/${m[2]}/${m[1]}` : (iso || ""); };
  const perfil = () => { try { return JSON.parse(localStorage.getItem(LS_PERFIL)) || {}; } catch { return {}; } };
  const todos = (A) => A.secs.flatMap((s) => s.campos);

  function ponerAhora(forzar) {
    const v = vals();
    if (forzar || !v.fecha) v.fecha = hoy();
    if (forzar || !v.hora) v.hora = ahoraH();
  }
  function iniciar(k) {
    cur = k; const v = vals();
    ponerAhora(false);
    if (!v.informa) { const f = (perfil().FUNCIONARIO || "").trim(); if (f) v.informa = f; }
    guardar();
  }

  // ---- formulario ----
  function campoHtml(c) {
    const [id, n, et, tipo, ayuda] = c, v = vals()[id];
    const lab = `<label for="ax_${id}">${n ? `<b>${esc(n)}</b> ` : ""}${esc(et)}</label>`;
    if (tipo === "o" || tipo === "m") {
      const sel = tipo === "m" ? (Array.isArray(v) ? v : []) : v;
      return `<div class="ax-c"><div class="ax-l" id="ax_${id}">${n ? `<b>${esc(n)}</b> ` : ""}${esc(et)}</div>
        <div class="ax-opts" role="${tipo === "m" ? "group" : "radiogroup"}" aria-labelledby="ax_${id}">
        ${ayuda.map((o) => `<button type="button" class="chip" data-id="${id}" data-op="${esc(o)}" data-m="${tipo === "m" ? 1 : 0}" aria-pressed="${tipo === "m" ? sel.includes(o) : sel === o}">${esc(o)}</button>`).join("")}</div></div>`;
    }
    if (tipo === "a") return `<div class="ax-c">${lab}${id === "desc" ? `<button type="button" class="sm" data-guia="${cur}" style="margin:2px 0 8px">Guía de redacción</button>` : ""}${id === "desc" && cur === "anexo2b" ? `<div class="ax-pre">${esc(PRE12)}…</div>` : ""}<textarea id="ax_${id}" data-id="${id}" rows="4" autocomplete="off">${esc(v || "")}</textarea></div>`;
    const ty = tipo === "f" ? "date" : tipo === "h" ? "time" : "text";
    return `<div class="ax-c">${lab}<input id="ax_${id}" data-id="${id}" type="${ty}" autocomplete="off" ${tipo === "t" ? 'autocapitalize="sentences"' : ""} placeholder="${esc(tipo === "t" && ayuda ? ayuda : "")}" value="${esc(v || "")}"></div>`;
  }
  function pintarForm() {
    const A = ANEXOS[cur];
    $("#axTit").textContent = A.nombre; $("#axSub").textContent = A.sub;
    $("#axForm").innerHTML = A.secs.map((s) => `<div class="card ax-card"><h2>${esc(s.t)}</h2>
      ${s.ahora ? `<div class="ax-ahora"><button type="button" class="sm" id="axAhora">Usar fecha y hora del dispositivo</button></div>` : ""}
      <div class="ax-campos">${s.campos.map(campoHtml).join("")}</div></div>`).join("");
    pintarVista();
  }

  // ---- texto del anexo ----
  const vacioTxt = "..........";
  function valorTxt(c) {
    const v = vals()[c[0]], t = c[3];
    if (t === "f") return v ? fechaAR(v) : "";
    if (t === "m") return Array.isArray(v) ? v.join(" / ") : "";
    return (v || "").toString().trim();
  }
  function construirTexto() {
    const A = ANEXOS[cur], L = [A.titulo, ""];
    A.secs.forEach((s) => {
      const esTitulo = /^\d+\./.test(s.t) && s.campos.every((c) => /^[a-z]\.$/.test(c[1]));
      if (esTitulo) L.push(s.t + ":");
      s.campos.forEach((c) => {
        const [id, n, et, tipo] = c, val = valorTxt(c);
        if (id === "d_cuales") { if (vals().d_mat === "SÍ" || val) L.push(`   ¿Cuáles? ${val || vacioTxt}`); return; }
        if (id === "desc" && cur === "anexo2b") { L.push(`${n} Descripción del hecho: ${PRE12}${val ? " " + val : " " + vacioTxt}`); return; }
        const sangria = /^[a-z]\.$/.test(n) ? "   " : "";
        const num = n ? n + " " : "";
        L.push(`${sangria}${num}${et.replace(/ \(.*\)$/, "").replace(/ \(continúa.*$/, "")}: ${val || vacioTxt}`);
      });
    });
    L.push("", "", "...............................", A.firma, "", A.pie);
    return L.join("\n");
  }
  function faltan() {
    const A = ANEXOS[cur];
    return todos(A).filter((c) => !c[5] && !valorTxt(c)).length;
  }
  function pintarVista() {
    $("#axOut").textContent = construirTexto();
    const f = faltan(), e = $("#axEstado");
    e.textContent = f ? `Faltan ${f} ${f === 1 ? "dato" : "datos"}` : "Completo";
    e.dataset.s = f ? "falta" : "ok";
  }

  // ---- eventos ----
  const lista = $("#axLista"), ver = $("#axVer");
  function abrir(k) { iniciar(k); lista.hidden = true; ver.hidden = false; pintarForm(); window.scrollTo({ top: 0 }); }
  function volver() { ver.hidden = true; lista.hidden = false; window.scrollTo({ top: 0 }); }
  $("#axTiles").addEventListener("click", (e) => { const b = e.target.closest("[data-ax]"); if (b) abrir(b.dataset.ax); });
  $("#axVolver").addEventListener("click", volver);
  $("#axForm").addEventListener("input", (e) => {
    const el = e.target; if (!el.dataset || !el.dataset.id) return;
    vals()[el.dataset.id] = el.value; guardar(); pintarVista();
  });
  $("#axForm").addEventListener("click", (e) => {
    if (e.target.closest("#axAhora")) {
      ponerAhora(true); guardar();
      $("#ax_fecha").value = vals().fecha; $("#ax_hora").value = vals().hora; pintarVista(); toast("Fecha y hora actualizadas"); return;
    }
    const b = e.target.closest("[data-op]"); if (!b) return;
    const id = b.dataset.id, op = b.dataset.op, v = vals();
    if (b.dataset.m === "1") {
      const a = Array.isArray(v[id]) ? v[id] : []; v[id] = a.includes(op) ? a.filter((x) => x !== op) : [...a, op];
    } else v[id] = v[id] === op ? "" : op;
    guardar();
    b.parentElement.querySelectorAll("[data-op]").forEach((x) => x.setAttribute("aria-pressed", b.dataset.m === "1" ? String((v[id] || []).includes(x.dataset.op)) : String(v[id] === x.dataset.op)));
    pintarVista();
  });
  $("#axCopiar").addEventListener("click", async () => {
    const txt = construirTexto();
    try { await navigator.clipboard.writeText(txt); toast("Anexo copiado"); }
    catch {
      const ta = document.createElement("textarea"); ta.value = txt; ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch {}
      ta.remove(); toast(ok ? "Anexo copiado" : "No se pudo copiar");
    }
  });
  // ---- exportar: Word y PDF (formato del formulario oficial) ----
  ANEXOS.anexo2.tituloPdf = "Anexo 2 - Informe de Uso de la Fuerza y/o del Arma de Fuego";
  ANEXOS.anexo2b.tituloPdf = "Anexo 2- B - Uso de Armas No Letales de Lanzamiento tipo Byrna o similares";
  ANEXOS.anexo2b.quiebres = ["p_tipo", "desc"]; // campos que arrancan hoja nueva, como en el formulario
  const BOX = (on) => (on ? "&#9746;" : "&#9744;");
  const nb = (n) => "&nbsp;".repeat(n);
  const PUNTOS = 22;

  function cuerpoAnexo() {
    const A = ANEXOS[cur], v = vals();
    const raw = (c) => v[c[0]];
    const bloques = [];
    let filas = [];
    const cerrar = () => { if (filas.length) bloques.push(filas.join("")); filas = []; };
    const top = (n, html) => `<tr><td class="n">${n}</td><td colspan="2">${html}</td></tr>`;
    const sub = (n, html) => `<tr><td></td><td class="n">${n}</td><td>${html}</td></tr>`;
    const fila = (c, html) => (/^\d+\.$/.test(c[1]) ? top(c[1], html) : /^[a-z]\.$/.test(c[1]) ? sub(c[1], html) : `<tr><td></td><td></td><td>${html}</td></tr>`);
    const lineas = (n) => Array.from({ length: n }, () => `<tr><td colspan="3" class="dots">&nbsp;</td></tr>`).join("");
    const limpio = (t) => t.replace(/ \(.*\)$/, "").replace(/ \(continúa.*$/, "");

    A.secs.forEach((s) => {
      const num = (/^(\d+)\./.exec(s.t) || [])[1];
      const hayNum = s.campos.some((c) => c[1] === num + ".");
      if (num && !hayNum) filas.push(top(num + ".", `<b>${esc(s.t.replace(/^\d+\.\s*/, ""))}</b>`).replace('<tr>', '<tr class="h">'));
      s.campos.forEach((c) => {
        const [id, n, et, tipo, ayuda] = c, val = valorTxt(c);
        if ((A.quiebres || []).includes(id)) { cerrar(); }
        const sp = (x) => esc(x).replace(/\n/g, "<br>");
        if (tipo === "o" || tipo === "m") {
          if (ayuda === CL) { filas.push(fila(c, `<b>${esc(et)}:</b> ${sp(val)}`)); return; }
          const sel = tipo === "m" ? (Array.isArray(raw(c)) ? raw(c) : []) : [raw(c)];
          const titulo = (num && n === num + "." && !/^\d+\.\s*a\s*\d+/.test(s.t)) ? s.t.replace(/^\d+\.\s*/, "") : et;
          filas.push(fila(c, `<b>${esc(titulo)}</b>`));
          if (ayuda === SINO) {
            filas.push(`<tr class="o"><td></td><td colspan="2"><b><span class="bx">${BOX(sel.includes(ayuda[0]))}</span> ${esc(ayuda[0])}${nb(40)}<span class="bx">${BOX(sel.includes(ayuda[1]))}</span> ${esc(ayuda[1])}</b></td></tr>`);
          } else {
            ayuda.forEach((o) => filas.push(`<tr class="o"><td></td><td></td><td><b><span class="bx">${BOX(sel.includes(o))}</span> ${esc(o)}</b></td></tr>`));
          }
          return;
        }
        if (tipo === "a") {
          if (id === "d_cuales") {
            filas.push(`<tr><td></td><td colspan="2"><b>¿Cuáles?</b>${val ? " " + sp(val) : ""}</td></tr>`);
            if (!val) filas.push(lineas(3));
            return;
          }
          const pre = id === "desc" && cur === "anexo2b" ? ` <b>${esc(PRE12)}</b>` : "";
          filas.push(fila(c, `<div class="j"><b>${esc(limpio(et))}:</b>${pre}${val ? " " + sp(val) : ""}</div>`));
          if (!val) filas.push(lineas(id === "desc" && cur === "anexo2b" ? PUNTOS : 3));
          return;
        }
        filas.push(fila(c, `<b>${esc(limpio(et))}:</b>${val ? " " + sp(val) : ""}`));
      });
    });
    const firma = A.firma.replace(/(\S+)$/, (w) => w.charAt(0).toUpperCase() + w.slice(1));
    filas.push(`<tr class="fi"><td colspan="3"><div class="fp">...............................</div><b>${esc(firma)}</b></td></tr>`);
    cerrar();
    const tabla = (h) => `<table class="xa"><colgroup><col style="width:1.27cm"><col style="width:1.23cm"><col></colgroup>${h}</table>`;
    return `<div class="xa-t"><b>${esc(A.tituloPdf)}</b></div>` +
      bloques.map((b, i) => `<div${i ? ' class="xa-pg"' : ""}>${tabla(b)}</div>`).join("");
  }

  const CSS_XA = `.xa-t{text-align:center;font:bold 14pt "Arial Rounded MT Bold",Arial,Helvetica,sans-serif;margin:0 0 .8cm;line-height:1.15}
    .xa{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;font:bold 11.5pt Arial,Helvetica,sans-serif;color:#000}
    .xa td{padding:0 0 16pt;vertical-align:top;line-height:1.25;text-align:left;overflow-wrap:anywhere}
    .xa td b{font-weight:bold}.xa td.n{font-weight:bold}
    .xa .o td{padding-bottom:16pt}.xa .bx{font-size:17pt;line-height:1;vertical-align:-2pt}
    .xa .dots{border-bottom:1.6pt dotted #000;height:17pt;padding:0}
    .xa .fi td{text-align:center;padding-top:1.6cm}.xa .fp{font-weight:normal;margin-bottom:2pt}
    .xa .j{text-align:justify}.xa-pg{page-break-before:always;break-before:page;padding-top:1.7cm}
    .xa tr{page-break-inside:avoid;break-inside:avoid}
    .xa td{font-weight:normal}.xa b,.xa td.n{font-weight:bold}`;

  function htmlAnexoPdf() {
    const A = ANEXOS[cur];
    return `<style>${CSS_XA}
      .xa-hd{position:fixed;top:.46cm;left:0;right:0;text-align:center}.xa-hd img{width:1.6cm;height:auto}
      .xa-ft{position:fixed;bottom:2.1cm;left:4.5cm;right:1cm;text-align:center}
      .xa-ft i{display:block;border-top:3pt double #7a2230;margin-bottom:3pt}
      .xa-ft span{font:bold 6.6pt Calibri,Arial,Helvetica,sans-serif;color:#000}
      .xa-w{width:100%;border-collapse:collapse}.xa-w>tbody>tr>td,.xa-w>thead>tr>td,.xa-w>tfoot>tr>td{padding:0}
      .xa-w>tbody>tr>td{padding:0 1cm 0 4.5cm}</style>
      <div class="xa-hd"><img src="./logo-anexo.png" alt=""></div>
      <div class="xa-ft"><i></i><span>${esc(A.pie)}</span></div>
      <table class="xa-w"><thead><tr><td><div style="height:2.5cm"></div></td></tr></thead>
      <tfoot><tr><td><div style="height:3cm"></div></td></tr></tfoot>
      <tbody><tr><td>${cuerpoAnexo()}</td></tr></tbody></table>`;
  }

  $("#axWd").addEventListener("click", () => {
    const A = ANEXOS[cur];
    const htmlDoc = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><style>
      @page WordSection1 { size: 21.0cm 29.7cm; margin: 2.5cm 1cm 2.5cm 4.5cm; }
      div.WordSection1 { page: WordSection1; }
      ${CSS_XA}
      .xa-pie{text-align:center;font:bold 7pt Calibri,Arial,sans-serif;border-top:3pt double #7a2230;margin-top:1cm;padding-top:3pt}
    </style></head><body><div class="WordSection1">${cuerpoAnexo()}<p class="xa-pie">${esc(A.pie)}</p></div></body></html>`;
    const url = URL.createObjectURL(new Blob(["\ufeff", htmlDoc], { type: "application/msword" }));
    const a = document.createElement("a"), d = new Date();
    a.href = url;
    a.download = `${cur}_${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}_${p2(d.getHours())}${p2(d.getMinutes())}.doc`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast("Word descargado");
  });
  $("#axPdf").addEventListener("click", async () => {
    $("#pr").innerHTML = htmlAnexoPdf();
    const im = $("#pr img");
    if (im && !im.complete) await new Promise((r) => { im.onload = im.onerror = r; setTimeout(r, 1500); });
    window.print();
  });
  $("#axVaciar").addEventListener("click", (e) => {
    const b = e.currentTarget;
    if (b.dataset.c !== "1") { b.dataset.c = "1"; b.textContent = "¿Seguro? Tocá de nuevo"; setTimeout(() => { b.dataset.c = ""; b.textContent = "Vaciar"; }, 4000); return; }
    b.dataset.c = ""; b.textContent = "Vaciar";
    datos.v[cur] = {}; iniciar(cur); pintarForm(); toast("Anexo vaciado");
  });
  window.addEventListener("hashchange", () => { if (!/^#?\/?anexos/.test(location.hash) && !ver.hidden) volver(); });
})();
