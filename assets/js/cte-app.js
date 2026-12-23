/* =========================================================================
   cte-app.js — Interfaz de los calculadores CTE (montajes de pestañas)
   Conecta cte-engine.js + cte-data.js con el DOM generado por core.js.
   ========================================================================= */
"use strict";

(function () {
  const $ = (s, root) => (root || document).querySelector(s);
  const $$ = (s, root) => Array.from((root || document).querySelectorAll(s));

  function kv(pares) {
    return `<dl class="kv">${pares.map(([k, v]) => `<div class="kv-row"><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
  }
  function ul(items) {
    return `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
  }
  function seccion(titulo, contenido) {
    return `<h3>${titulo}</h3>${contenido}`;
  }

  /* =====================================================================
     Ruta de aplicación
     ===================================================================== */
  function mountRuta(panel) {
    panel.innerHTML = `<div class="card">
      <h2>Ruta de aplicación del CTE</h2>
      <p class="hint">Selecciona la situación de la obra para saber qué DB aplican y su transitoriedad.</p>
      <div class="field-grid">
        <label class="fld">
          <span>Tipo de actuación</span>
          <select id="rtTipo">
            <option value="nuevo">Edificio nuevo</option>
            <option value="ampliacion">Ampliación</option>
            <option value="reforma">Reforma</option>
            <option value="cambio">Cambio de uso</option>
          </select>
        </select>
      </label>
      <label class="fld">
        <span>Fecha solicitud licencia</span>
        <input id="rtFecha" type="date">
      </label>
      <label class="fld">
        <span>¿Interviene DB-SI?</span>
        <select id="rtSi">
          <option value="si">Sí</option>
          <option value="no">No</option>
        </select>
      </label>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcRuta">Determinar ruta</button>
    </div>
    <div class="card result" id="resRuta">
      <div class="result-placeholder"><strong>Resultado</strong><p>Rellena los datos y pulsa <strong>Determinar ruta</strong>.</p></div>
    </div>
    <div class="card">
      <h3>Transitoriedad RD 164/2025 (DB-SI / RSCIEI)</h3>
      <ul>
        <li>Publicado 10/04/2025; en vigor 10/05/2025.</li>
        <li>No aplica a obras con licencia pedida antes de 10/05/2025 (si comienzan dentro del plazo de la licencia o de 9 meses).</li>
        <li>Opcional para licencias pedidas hasta el 10/11/2025.</li>
        <li>Obligatorio a partir de entonces.</li>
      </ul>
    </div>`;
    $("#btnCalcRuta").addEventListener("click", () => {
      const fecha = $("#rtFecha").value;
      const tipo = $("#rtTipo").value;
      const si = $("#rtSi").value;
      let res = `<p><strong>Actuación:</strong> ${tipo}</p><p><strong>DB-SI interviene:</strong> ${si}</p>`;
      if (fecha) {
        const f = new Date(fecha);
        const vig = new Date("2025-05-10");
        const opcional = new Date("2025-11-10");
        if (f < vig) res += "<p class='case-success'>DB-SI modificado/RSCIEI: <strong>NO aplica</strong> (licencia previa a 10/05/2025).</p>";
        else if (f <= opcional) res += "<p class='case-warn'>DB-SI modificado/RSCIEI: <strong>Opcional</strong> (licencia entre 10/05/2025 y 10/11/2025).</p>";
        else res += "<p class='case-bad'>DB-SI modificado/RSCIEI: <strong>Obligatorio</strong>.</p>";
      }
      res += "<p>DB-HE6 (VE): en vigor desde 16/06/2022 — aplica si hay aparcamiento.</p>";
      $("#resRuta").innerHTML = res;
    });
  }

  /* =====================================================================
     DB-SI Incendios
     ===================================================================== */
  function mountSi(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formSiSector" class="card form-card" autocomplete="off">
    <h2>Superficie de sector (DB-SI SI1)</h2>
    <label class="fld">
      <span>Uso</span>
      <select id="siUso">
        <option value="Residencial vivienda">Residencial vivienda</option>
        <option value="Administrativo">Administrativo</option>
        <option value="Comercial general">Comercial general</option>
        <option value="Residencial Público">Residencial público</option>
        <option value="Docente (&gt;1 planta)">Docente (&gt; 1 planta)</option>
        <option value="Hospitalario hospitalización">Hospitalario hospitalización</option>
        <option value="Pública Concurrencia general">Pública concurrencia general</option>
      </select>
    </label>
    <label class="fld">
      <span>¿Extinción automática?</span>
      <input type="checkbox" id="siExt">
    </label>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcSiSector">Calcular sector</button>
    </div>
  </form>
  <div class="card result" id="resSiSector">
    <div class="result-placeholder"><strong>Resultado</strong><p>Selecciona uso y extinción, y pulsa <strong>Calcular sector</strong>.</p></div>
  </div>
</div>

<div class="calc-layout">
  <form id="formSiRiesgo" class="card form-card" autocomplete="off">
    <h2>Riesgo de local (DB-SI SI2 tabla 2.1)</h2>
    <label class="fld">
      <span>Tipo de local</span>
      <select id="srTipo">
        <option value="Talleres/almacenes combustibles">Talleres/almacenes combustibles</option>
        <option value="Cocinas (kW)">Cocinas (kW)</option>
      </select>
    </label>
    <div class="field-grid">
      <label class="fld">
        <span>Valor</span>
        <input id="srValor" type="number" min="0" step="1" placeholder="Ej. 250">
      </label>
      <label class="fld">
        <span>Unidad</span>
        <select id="srUni">
          <option value="m³">m³ (volumen)</option>
          <option value="m²">m² (superficie)</option>
          <option value="kW">kW (potencia)</option>
        </select>
      </label>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcSr">Calcular riesgo</button>
    </div>
  </form>
  <div class="card result" id="resSr">
    <div class="result-placeholder"><strong>Resultado</strong><p>Selecciona local, valor y unidad, y pulsa <strong>Calcular riesgo</strong>.</p></div>
  </div>
</div>`;

    $("#btnCalcSiSector").addEventListener("click", () => {
      const d = { uso: $("#siUso").value, extincion: $("#siExt").checked };
      const r = sectorCalc(d);
      if (r.error) { $("#resSiSector").innerHTML = `<div class="callout callout-danger">${r.error}</div>`; return; }
      $("#resSiSector").innerHTML = `<span class="pill accent">${r.maxS} m²</span>${kv([["Uso", r.uso], ["Superficie máx. sector", `${r.maxS} m²${r.extincion ? " (×2 con extinción automática)" : ""}`]])}<p class="hint">${r.notas.join(" ")}</p>`;
    });
    $("#btnCalcSr").addEventListener("click", () => {
      const d = { tipo: $("#srTipo").value, valor: $("#srValor").value, unidad: $("#srUni").value };
      const r = riesgoLocalCalc(d);
      if (r.error) { $("#resSr").innerHTML = `<div class="callout callout-danger">${r.error}</div>`; return; }
      const cls = r.riesgo === "Bajo" ? "ok" : (r.riesgo === "Medio" ? "warn" : "bad");
      $("#resSr").innerHTML = `<span class="pill ${cls}">${r.riesgo}</span>${kv([["Local", r.tipo], ["Valor", `${r.valor} ${r.unidad}`], ["Riesgo", r.riesgo]])}<p class="hint">${r.notas.join(" ")}</p>`;
    });
  }

  /* =====================================================================
     DB-SUA Accesibilidad
     ===================================================================== */
  function mountSua(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formSuaRampa" class="card form-card" autocomplete="off">
    <h2>Rampa (DB-SUA)</h2>
    <div class="field-grid">
      <label class="fld">
        <span>Longitud (m)</span>
        <input id="ruL" type="number" min="0" step="0,1" placeholder="Ej. 5">
      </label>
      <label class="fld">
        <span>Pendiente (%)</span>
        <input id="ruP" type="number" min="0" step="0,1" placeholder="Ej. 7">
      </label>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcRampa">Calcular rampa</button>
    </div>
  </form>
  <div class="card result" id="resRampa">
    <div class="result-placeholder"><strong>Resultado</strong><p>Introduce longitud y pendiente, y pulsa <strong>Calcular rampa</strong>.</p></div>
  </div>
</div>

<div class="card">
  <h2>Plazas accesibles (SUA9)</h2>
  <label class="fld">
    <span>Uso</span>
    <select id="suaUso">
      <option value="Residencial">Residencial (viviendas)</option>
      <option value="Aparcamiento">Aparcamiento (plazas)</option>
    </select>
  </label>
  <label class="fld">
    <span>N.º unidades / plazas</span>
    <input id="suaN" type="number" min="0" step="1" placeholder="Ej. 120">
  </label>
  <div class="btn-row">
    <button type="button" class="btn btn-primary" id="btnCalcSua">Calcular plazas accesibles</button>
  </div>
  <div class="card result" id="resSua">
    <div class="result-placeholder"><strong>Resultado</strong><p>Selecciona uso e introduce unidades/plazas.</p></div>
  </div>
</div>`;

    $("#btnCalcRampa").addEventListener("click", () => {
      const d = { pendiente: $("#ruP").value, longitud: $("#ruL").value };
      const r = rampaCalc(d);
      $("#resRampa").innerHTML = `<span class="pill accent">${r.tipo}</span>${kv([["Pendiente", `${r.pendiente} %`], ["Longitud", `${r.longitud} m`], ["Pendiente máx.", r.maxPend], ["Tramo máx.", r.maxLongitud], ["Ancho", r.ancho]])}<p class="hint">${r.notas.join(" ")}</p>`;
    });
    $("#btnCalcSua").addEventListener("click", () => {
      const d = { uso: $("#suaUso").value, unidades: $("#suaN").value };
      const r = suaCountCalc(d);
      $("#resSua").innerHTML = `<span class="pill accent">${r.plazasAcc} plazas accesibles</span>${kv([["Uso", r.uso], ["Unidades/plazas", r.unidades], ["Plazas accesibles", r.plazasAcc]])}<p class="hint">${r.notas.join(" ")}</p>`;
    });
  }

  /* =====================================================================
     DB-HE Ahorro energía
     ===================================================================== */
  function mountHe(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formHe0" class="card form-card" autocomplete="off">
    <h2>HE0 · Demanda energética Cep</h2>
    <div class="field-grid">
      <label class="fld">
        <span>Uso</span>
        <select id="h0Uso">
          <option value="residencial">Residencial</option>
          <option value="no-residencial">No residencial</option>
        </select>
      </label>
      <label class="fld">
        <span>Zona climática</span>
        <select id="h0Zona">
          <option value="α">α</option><option value="A">A</option><option value="B">B</option>
          <option value="C" selected>C</option><option value="D">D</option><option value="E">E</option>
        </select>
      </label>
    </div>
    <div class="field-grid">
      <label class="fld">
        <span>Tipo</span>
        <select id="h0Tipo">
          <option value="nuevo" selected>Nuevo / ampliación</option>
          <option value="reforma">Reforma / cambio de uso</option>
        </select>
      </label>
      <label class="fld">
        <span>CFI (no residencial, W/m²)</span>
        <input id="h0Cfi" type="number" min="0" step="1" placeholder="Ej. 6">
      </label>
    </div>
    <label class="fld"><input type="checkbox" id="h0Extra"> Extrapeninsular</label>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcHe0">Calcular Cep</button>
    </div>
  </form>
  <div class="card result" id="resHe0">
    <div class="result-placeholder"><strong>Resultado</strong><p>Selecciona uso, zona y tipo, y pulsa <strong>Calcular Cep</strong>.</p></div>
  </div>
</div>

<div class="calc-layout">
  <form id="formHe4" class="card form-card" autocomplete="off">
    <h2>HE4 · Renovable ACS</h2>
    <div class="field-grid">
      <label class="fld">
        <span>Demanda ACS (l/día)</span>
        <input id="h4Dem" type="number" min="0" step="10" placeholder="Ej. 200">
      </label>
      <label class="fld">
        <span>Tipo</span>
        <select id="h4Tipo">
          <option value="residencial">Residencial</option>
          <option value="no-residencial">No residencial</option>
        </select>
      </label>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcHe4">Calcular renovable</button>
    </div>
  </form>
  <div class="card result" id="resHe4">
    <div class="result-placeholder"><strong>Resultado</strong><p>Introduce demanda y tipo, y pulsa <strong>Calcular renovable</strong>.</p></div>
  </div>
</div>

<div class="calc-layout">
  <form id="formHe6" class="card form-card" autocomplete="off">
    <h2>HE6 · Estaciones recarga VE</h2>
    <div class="field-grid">
      <label class="fld">
        <span>Uso</span>
        <select id="h6Uso">
          <option value="residencial">Residencial</option>
          <option value="no-residencial">No residencial</option>
          <option value="mixto">Mixto</option>
        </select>
      </label>
      <label class="fld">
        <span>N.º plazas aparcamiento</span>
        <input id="h6P" type="number" min="0" step="1" placeholder="Ej. 120">
      </label>
    </div>
    <div class="field-grid">
      <label class="fld">
        <span>Plazas accesibles</span>
        <input id="h6Pa" type="number" min="0" step="1" placeholder="Ej. 6">
      </label>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcHe6">Calcular estaciones</button>
    </div>
  </form>
  <div class="card result" id="resHe6">
    <div class="result-placeholder"><strong>Resultado</strong><p>Introduce plazas y pulsa <strong>Calcular estaciones</strong>.</p></div>
  </div>
</div>`;

    $("#btnCalcHe0").addEventListener("click", () => {
      const d = { uso: $("#h0Uso").value, zona: $("#h0Zona").value, tipo: $("#h0Tipo").value, cfi: $("#h0Cfi").value, extra: $("#h0Extra").checked };
      const r = he0Calc(d);
      if (r.error) { $("#resHe0").innerHTML = `<div class="callout callout-danger">${r.error}</div>`; return; }
      $("#resHe0").innerHTML = `<span class="pill accent">Cep,nren ${r.cepNren} · Cep,tot ${r.cepTot}</span>${kv([["Uso", r.uso], ["Zona", r.zona], ["Tipo", r.tipo], ["CFI", r.cfi], ["Cep,nren", `${r.cepNren} kWh/m² año`], ["Cep,tot", `${r.cepTot} kWh/m² año`]])}<p class="hint">${r.notas.join(" ")}</p>`;
    });
    $("#btnCalcHe4").addEventListener("click", () => {
      const d = { demanda: $("#h4Dem").value, tipo: $("#h4Tipo").value };
      const r = he4Calc(d);
      $("#resHe4").innerHTML = `<span class="pill accent">${r.minPct} % renovable</span>${kv([["Demanda ACS", `${r.demanda} l/día`], ["Tipo", r.tipo], ["Mínimo renovable", `${r.minPct} %`]])}<p class="hint">${r.notas.join(" ")}</p>`;
    });
    $("#btnCalcHe6").addEventListener("click", () => {
      const d = { uso: $("#h6Uso").value, plazas: $("#h6P").value, plazasAcc: $("#h6Pa").value };
      const r = he6Calc(d);
      $("#resHe6").innerHTML = `<span class="pill accent">${r.totalReq} estaciones</span>${kv([["Uso", r.uso], ["Plazas", r.plazas], ["Plazas accesibles", r.plazasAcc], ["Requisito general", r.generalReq], ["Accesibles", r.accesibleReq], ["Total estaciones", r.totalReq]])}<p class="hint">${r.notas.join(" ")}</p>`;
    });
  }

  /* =====================================================================
     DB-HS Salubridad
     ===================================================================== */
  function mountHs(panel) {
    panel.innerHTML = `
<div class="calc-layout">
  <form id="formHs3" class="card form-card" autocomplete="off">
    <h2>HS3 · Ventilación</h2>
    <label class="fld">
      <span>N.º dormitorios</span>
      <select id="hs3Dorm">
        <option value="0-1">0–1</option><option value="2" selected>2</option><option value="≥3">≥ 3</option>
      </select>
    </label>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcHs3">Calcular caudal</button>
    </div>
  </form>
  <div class="card result" id="resHs3">
    <div class="result-placeholder"><strong>Resultado</strong><p>Selecciona dormitorios y pulsa <strong>Calcular caudal</strong>.</p></div>
  </div>
</div>

<div class="calc-layout">
  <form id="formHs6" class="card form-card" autocomplete="off">
    <h2>HS6 · Radón</h2>
    <div class="field-grid">
      <label class="fld">
        <span>Zona</span>
        <select id="hs6Zona">
          <option value="I" selected>Zona I</option><option value="II">Zona II</option>
        </select>
      </label>
      <label class="fld">
        <span>Nivel medido (Bq/m³)</span>
        <input id="hs6Nivel" type="number" min="0" step="1" placeholder="Ej. 350">
      </label>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="btnCalcHs6">Calcular medida</button>
    </div>
  </form>
  <div class="card result" id="resHs6">
    <div class="result-placeholder"><strong>Resultado</strong><p>Selecciona zona e introduce nivel, y pulsa <strong>Calcular medida</strong>.</p></div>
  </div>
</div>`;

    $("#btnCalcHs3").addEventListener("click", () => {
      const d = { dormitorios: $("#hs3Dorm").value };
      const r = hs3Calc(d);
      $("#resHs3").innerHTML = `<span class="pill accent">${r.fila.totalMin} l/s total</span>${kv([["Dormitorios", r.dorm], ["Total mínimo", `${r.fila.totalMin} l/s`], ["Principal", `${r.fila.principal} l/s`], ["Humeda", `${r.fila.humeda} l/s`]])}<p class="hint">${r.notas.join(" ")}</p>`;
    });
    $("#btnCalcHs6").addEventListener("click", () => {
      const d = { zona: $("#hs6Zona").value, nivel: $("#hs6Nivel").value };
      const r = hs6Calc(d);
      $("#resHs6").innerHTML = `<span class="pill accent">${r.zona}</span>${kv([["Zona", r.zona], ["Nivel", `${r.nivel} Bq/m³`], ["Medida", r.medida]])}<p class="hint">${r.notas.join(" ")}</p>`;
    });
  }

  const MOUNTES = {
    ruta: mountRuta,
    si: mountSi,
    sua: mountSua,
    he: mountHe,
    hs: mountHs
  };

  window.CTE_APP = { mount(panel, tabId) {
    const m = MOUNTES[tabId];
    if (m) m(panel);
  } };
})();
